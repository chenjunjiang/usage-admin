# 跨模型独立评审 · usage_admin 方案定点确认（清零收口）

你是独立评审方，与起草方不是同一个模型。这是**本轮定点确认**：上一轮评审（材料六）给出了各条判定与新发现，起草方已全部并入方案最新版（材料一至五）并给出本轮处置表（材料七）。你的任务：

1. **对材料六的每一条**（含全部「部分解决/未解决」判定与新发现），判定当前版本是「已解决 / 部分解决 / 未解决」，并核对材料七理由是否站得住。
2. **找本轮修补引入的新问题**（重点核查上一轮点名的修补面：看门狗取消语义、deadline 枚举、event_id/subject_hash 格式校验、日写入上限、令牌轮换、契约快照同步、合规文案边界句、测试分支隔离）。

你只有这一条消息：不要调用任何工具、不要读取任何文件，通读后直接输出报告。

## 阅读顺序

1. 先读材料六（第二轮发现清单）与材料七（第二轮处置表）；
2. 通读材料一至五（v2.1 全文）；
3. 材料八、九为事实依据（含六-11 实测原始输出、六-12 M0-12 官方口径），材料十为渲染服务源码，按需核对。

## 材料起止标记

每个材料用 `<<<<材料X` 一行开始、`====材料X>>>>` 一行结束，标记行本身不是材料内容。

## 评审边界（不要建议推翻）

- 不碰 split_merge 实现（v1 连令牌都不下发）；不引入第三方统计 SaaS；不做用户个体身份；运营口径非计费口径（已进 spec，为既定边界）；提审与 listing 编辑需项目方授权。
- Asia/Shanghai 日桶、独立 Neon 首选、看门狗单事件方案均为已定决策，审查执行一致性，不重开路线。

## 输出格式

- 逐条判定表（编号 / 已解决或部分解决或未解决 / 一句依据）。
- 新发现：P0/P1/P2/P3 编号 + 位置 + 问题 + 依据（引用材料原文）。
- 末尾「未能验证项」。
- 不要复述方案，不要客套话。若全部已解决且无新 P0/P1，明确写「**清零确认：0 P0 / 0 P1**」。

## 材料一：proposal.md（v2.1）

<<<<材料一
# Proposal

> v2.3（2026-12-21）：历经四轮跨模型独立评审（3×P0/32 条 → 逐轮清零），处置表见 `docs/reviews/round{1..4}-dispositions-20261221.md`。

## Why

已上架的四条产品线（二维码/水印/压缩捷径、print_dock）全线零埋点，Vercel Hobby 平台侧的可查窗口——metrics 30 分钟（CLI 实测）、runtime 日志 1 小时、Observability 回看 12 小时（官方文档）——均无法回答「最近有没有人用、哪些租户在用、用量趋势」。管理后台与用量统计是 B端 体系的标配部件；split_merge 将来经其自有服务端转发**运营统计副本**复用本管道，其限额与计量（usage_metered）以自有库为准、不以本管道为依据。

## What Changes

- 新建 usage_admin 系统（本仓库）：事件摄取端点（ingest，整事件封闭 schema 校验+越界值剥离）+ **独立 Neon Postgres 项目**（Vercel Marketplace，与 split_merge 实例隔离）+ 管理后台站点（`admin.snapdiff.app`，自建鉴权）
- 统一事件 schema：`product_line` 白名单 qr / wm / cmp / print_dock / scan / split_merge（split_merge 线 v1 仅预留令牌键位、不下发、不启用）；归属字段 `subject_kind`（由 ingest 按 product_line 派生）+ `subject_hash`（16 位小写十六进制假名）；幂等键 `event_id`（渲染侧生成，库内唯一约束防重试重复）
- **不落内容原文及其可还原衍生物，亦不持久化请求头**（IP/UA/Referer/Cookie）：qr `data`、wm `text` 与源图签名 `tmp_url` 一律不存，v1 无内容哈希字段
- **第一层插桩（无需飞书代码审核，Vercel 部署即生效；上线前置 listing 合规文案经审核）**：三个渲染服务（qr/wm/cmp）经 `waitUntil` 在响应写出后上报（含看门狗定时器补慢渲染/截断盲区、`tk` 参数读取与透传为第二层预留）；print_dock 前端加匿名 beacon（无后端改动）
- **第二层插桩（随下一轮捷径提审；提审动作需项目方授权，不自动执行）**：三个写图捷径的渲染 URL 附加 `tk=SHA-256(pepper+tenantKey)` 前 16 位小写 hex（假名化非匿名，原文不出沙箱）；识别捷径（scan）经令牌通道发送匿名 beacon（外联合规：注册代码以 `basekit.addDomainList` 声明 `admin.snapdiff.app` 并提审申报——SDK 实测含该机制，六-13 修正版；实施时先查现有注册代码、实测兜底）
- 上线前置：已上架 listing 的合规自检清单补两段式口径——「匿名统计（第一层）」与「假名化主体标识（第二层）」，**须审核通过且线上可见后才开启第一层采集**（含 print_dock）
- 管理后台：按日/时用量曲线、产品线对比、已捕获错误率、（第二层起）活跃主体假名列表与用量排行、CSV 导出；实现前出可交互 HTML 原型确认（原则 10）
- 家族根 CLAUDE.md 的目录索引与归属规则已于 2026-12-21 项目方确认落盘，本 change 实施时核对目录索引含 usage_admin

## Capabilities

### New Capabilities

- `usage-telemetry`: 使用事件的产生、摄取、存储与隐私约束——双通道鉴权（服务器令牌通道含 scan、浏览器 Origin 通道限 print_dock）、整事件封闭 schema 与假名化口径、幂等与重试、两层插桩、双向偏差口径；本管道 SHALL NOT 作为限额或计费依据
- `usage-admin`: 管理后台的鉴权、数据视图与聚合查询——admin.snapdiff.app 的访问控制、按产品线/时间维度的视图、split_merge 经其服务端转发的接入边界（v1 不启用）

### Modified Capabilities

（无——既有产品线的对外功能行为不变，仅新增旁路上报；上报行为本身归 `usage-telemetry` 能力）

## Impact

- **新系统**：usage_admin（Vercel GUMU Hobby 团队新项目，函数区域 sin1；存储为**独立** Neon Postgres 项目（区域 aws-ap-southeast-1，与家族既有实例隔离，防伪造流与故障传染 split_merge），HTTP 驱动无长连接）
- **qr-render-api / wm-render-api / compress-render-api**：各新增 1 个 telemetry 模块（含看门狗、`tk` 透传、幂等键、params 归一化）+ handler 数行（`waitUntil` 响应后上报，失败不影响出图；env 开关一键停报）
- **feishu_print_dock**：前端 beacon 模块 + 组件内行级接线（无后端改动）
- **四个捷径仓库**（feishu_qr_shortcut / feishu_qr_scan_shortcut / feishu_img_watermark_shortcut / feishu_img_compress_shortcut）：第二层 URL 参数/beacon 小改，随下一轮「编辑已有 listing」通道提审
- **不触碰**：feishu_split_merge 实现（仅 schema 预留 `subject_kind=base_id` 形状；其计量以自有库为准）；既有渲染出图链路与识别主流程
- **新依赖**：`@neondatabase/serverless`（HTTP 驱动）；`@vercel/functions`（waitUntil，渲染仓引入）；不引入第三方统计 SaaS
====材料一>>>>

## 材料二：specs/usage-telemetry/spec.md（v2.1）

<<<<材料二
# Spec Delta

## Purpose

定义 snapdiff 全家产品线使用事件的产生、摄取、存储与隐私约束：双通道鉴权（服务器令牌通道 / 浏览器 Origin 通道，令牌与线绑定）、整事件封闭 schema 与假名化口径、幂等与重试、看门狗（含定时器取消语义）、两层插桩路径、事件计数的双向偏差口径。**本管道为运营统计口径，SHALL NOT 作为限额或计费依据。**

## ADDED Requirements

### Requirement: 事件摄取端点（整事件封闭 schema，令牌与线绑定）

系统 SHALL 提供 HTTP 摄取端点（ingest）：**顶层字段**白名单（`event_id`、`product_line`、`action`、`ok`、`err_kind`、`params`、`subject_hash`）之外一律 4xx 拒收（`ts`、`env`、`subject_kind` 由服务端生成或派生，客户端提交即拒）；通道判定=**有 `Authorization` 头即令牌通道（忽略 Origin），否则按浏览器 Origin 通道**；`product_line` MUST 与所持令牌的线一致（令牌即线身份，跨线 4xx；浏览器通道仅允许 `print_dock`；**scan 线提交非空 `subject_hash` 整事件 4xx**——scan beacon 为匿名上报）；`action` 按线枚举（qr/wm/cmp：`render`；print_dock：`visit`/`receipt_preview`/`word_merge`/`word_writeback`；scan：`decode`）；`event_id` MUST 匹配 16 位小写十六进制（三类生成端统一），非法整事件 4xx；`params` 按线键与档位值双重白名单（越界键值剥离后入库）；`err_kind` 受控枚举（`render`/`upstream_timeout`/`deadline`/`other`），非法值剥离为 `other`，`ok=true` 时携带 `err_kind` 一律剥弃；`subject_hash` MUST 匹配 16 位小写 hex（空串等同缺失，入库为空），有值非法整事件 4xx；`subject_kind` 由 ingest 仅在 `subject_hash` 非空时派生（qr/wm/cmp→`tenant_key`）；`env` 由 ingest 依通道凭据派生（测试令牌→`test`；**生产 ingest 不接受 localhost Origin**——本地开发连本地 ingest 与测试分支；否则 `prod`；**测试令牌为独立 env 键，不参与逗号轮换**）。ingest 按线设**每日写入上限**（prod 与 test 各自计量，test 上限另设较小值），触顶返回 429（计数与判定为**单条 CTE 语句**完成——HTTP 驱动仅支持非交互式事务），后台 SHALL 标注「当日触顶截断」。

#### Scenario: 合法事件被接受入库
- **WHEN** 渲染服务以合法 schema POST 事件（product_line=qr 且与令牌线一致、白名单内档位、合法 event_id）
- **THEN** 端点返回 2xx，事件持久化，可被聚合查询检索

#### Scenario: 封闭校验与越权拒绝
- **WHEN** 事件含白名单外顶层键、或客户端提交 `ts`/`env`/`subject_kind`、或 `action`/`product_line` 与令牌线不符、或 `event_id`/`subject_hash` 格式非法、或 `params` 值不在档位表
- **THEN** 顶层违规与格式非法：整事件 4xx；params 越界键值与 `err_kind` 非法值：剥离（`other`）后入库

#### Scenario: 令牌与轮换
- **WHEN** 上报未携带令牌、令牌不符、或携带已轮换下线的旧令牌
- **THEN** 返回 401 不落存；各线令牌支持逗号分隔双值（新旧并存平滑轮换）

#### Scenario: 请求体积与错误响应约束
- **WHEN** 请求原始字节超过 2KB（解析前置检查，双通道一致），或任意请求触发校验失败
- **THEN** 拒收；且错误响应与服务器日志 SHALL NOT 回显请求体，SHALL NOT 持久化或记录 Cookie/IP/UA/Referer 请求头（以含哨兵字符串的事件实测断言）

#### Scenario: 日写入上限触顶
- **WHEN** 某线当日写入达到上限（伪造灌流或异常重放）
- **THEN** 后续该线事件返回 429 且不落存，上报侧收到 429 不重试；后台呈现「当日触顶」标记，偏差清单可解释当日缺口

### Requirement: 隐私红线（不落原文、可还原衍生物与请求头）

系统 MUST NOT 持久化内容原文或可还原原文的衍生物，亦不持久化任何请求头原文：qr 的 `data`、wm 的水印文字 `text` 与 `src` 源图签名直链、compress 的 `src`、任何无盐内容哈希、以及 Cookie/UA/Referer 头与明文 IP SHALL 在摄取前被排除（登录锁定所需 IP 以 SHA-256 前 16 位小写 hex 假名落库）；仅保留参数档位/形状、时间戳（服务端）、`product_line`、成败与受控枚举的 `err_kind`。归属仅 `subject_kind` + `subject_hash`（加盐哈希假名）。

#### Scenario: 渲染事件不含原文
- **WHEN** qr 渲染服务上报某次出图事件（其 `data` 含哨兵字符串）
- **THEN** 库内该行所有字段均不含该哨兵字符串，`params` 仅含 type/size/ec 档位

#### Scenario: 水印文字与源图直链不落存
- **WHEN** wm 上报事件（其请求含水印文字 `text` 与签名 `src`，均含哨兵字符串）
- **THEN** 库内该行所有字段均不含任一哨兵字符串

### Requirement: 渲染服务响应后上报（第一层；看门狗全路径取消与误记自愈）

qr / wm / compress 渲染服务 SHALL 显式导出 `maxDuration`（qr=60、wm/cmp=30，与看门狗同一常量；启动断言 `maxDuration − 8 > 5` 上报预算），经 `waitUntil` 在**响应写出之后**上报（不阻塞响应）。看门狗在 method 检查后、进入渲染 try 前安装（405 早退发生在安装前，无看门狗需要清理），与完成路径共享**同一 `event_id`**：**任一渲染退出路径**（成功 / `RenderError` / 其他异常）都 MUST 清除定时器并 settle 看门狗 promise（错误流量不得拖长调用）；看门狗先到（上限 −8s）时上报 `ok=false`、`err_kind=deadline`。**误记自愈**：deadline 已报后渲染实际完成，完成路径以同一 `event_id` 补发 `ok=true`（不受上报 once 限制——once 只约束正常上报路径）；ingest 以 `ON CONFLICT (event_id) DO UPDATE SET ok=true, err_kind=NULL WHERE events.err_kind='deadline' AND EXCLUDED.ok = true AND EXCLUDED.err_kind IS NULL AND events.product_line = EXCLUDED.product_line` 修正（**谓词限定来件为 ok=true 且同线**——deadline 事件自身的超时重试不得翻成成功，跨线同 event_id 不得改写，第五轮 P1-1）。补发共享函数超时：deadline 后越晚完成的渲染补发越可能被取消（未自愈即保留 deadline 记录，偏差方向=错误略多记，如实标注）。渲染响应 SHALL 附 `X-Event-Id` 响应头（不含身份信息，供测试定位）。`event_id` 由渲染侧生成（16 位小写 hex），ingest 以唯一约束幂等（重复不新增）；上报总预算 5s（每次尝试 2.5s），仅对超时/网络错误/5xx 重试 1 次，收到 429 不重试；错误类别由调用侧判定（`RenderError`→`render`——口径注明其含用户输入非法（4xx）与渲染失败（5xx）两类、fetch 中止（AbortError）→`upstream_timeout`、看门狗→`deadline`、其余→`other`，不取异常 message；`lib/render` 对上游中止的包装方式实施首验，若 AbortError 被包装进 `RenderError` 则该映射如实调整）；`tk` 查询参数取首值，仅当匹配 16 位小写 hex 时附加；上报失败 SHALL NOT 影响出图主链路。事件语义为「成功记录的调用数」。

#### Scenario: 响应先于上报写出
- **WHEN** 一次出图请求完成（ingest 人为延迟 3 秒）
- **THEN** 图片响应结束早于上报发起（可断言），事件最终落库

#### Scenario: 上报失败不影响出图
- **WHEN** ingest 端点不可达或超时（总预算 5 秒含 1 次重试）
- **THEN** 图片响应早已正常返回，渲染函数无异常抛出

#### Scenario: 幂等去重
- **WHEN** 同一 `event_id` 因超时重试到达两次
- **THEN** 库内仅一行，计数不重复

#### Scenario: deadline 自愈不自翻（可断言）
- **WHEN** 同一 `event_id` 的 `ok=false, err_kind=deadline` 事件因超时重试到达两次，且随后到达同 `event_id` 的 `ok=true` 补发
- **THEN** 重试不去动已有行（仍为 `ok=false/deadline`）；仅 `ok=true` 补发将其修正为成功

#### Scenario: 跨线同 event_id 不改写
- **WHEN** 持 print_dock 通道者以已知 `event_id` 提交跨线补发（product_line 不一致）
- **THEN** `DO UPDATE` 谓词不成立，已有行不被改写

#### Scenario: 看门狗触发与取消（可断言）
- **WHEN** 渲染在时限内正常完成
- **THEN** 定时器被清除、看门狗 promise 已 settle（无挂起定时器，调用时长不被拉长），事件为 `ok=true`；当渲染临近上限未完成时，看门狗上报 `ok=false`、`err_kind=deadline`

#### Scenario: 全退出路径均不拖长调用
- **WHEN** 请求分别命中 405 早退、参数非法（`RenderError`）、渲染异常三类路径
- **THEN** 每条路径下定时器均被清除、看门狗 promise 均 settle（fake timers 断言，无挂起定时器）

#### Scenario: 边缘缓存命中不产生事件（已知偏差）
- **WHEN** 平台对同一渲染 URL 重复请求且命中 24h immutable 边缘缓存
- **THEN** 不产生函数调用、不产生事件；事件计数存在双向偏差（见「计数口径」Requirement），后台界面如实标注

### Requirement: print_dock 匿名 beacon（浏览器通道）

print_dock 前端 SHALL 在页面加载与关键功能使用（打印预览、Word 套打执行、写回）时向 ingest 发送匿名 beacon：仅含 product_line、action（按线枚举）、ok、event_id（16 位小写 hex），SHALL NOT 含 `subject_hash`、页面 URL、referrer 或任何内容；beacon 经 `sendBeacon`（text/plain）发送，原始体积前置检查 2KB。

#### Scenario: 页面访问被记录
- **WHEN** 用户浏览器打开 print-dock.snapdiff.app
- **THEN** 产生 `product_line=print_dock` 的 visit 事件，仅含白名单字段

#### Scenario: 浏览器通道越权被拒
- **WHEN** 浏览器通道事件携带 `subject_hash` 或客户端 `env`/`ts`/`subject_kind`、Origin 不在白名单、或 `product_line` 非 print_dock
- **THEN** ingest 返回 4xx 且不落存

### Requirement: 主体假名上报（第二层，随提审启用）

第二层版本中，三个写图捷径 SHALL 在拼渲染 URL 时附加 `tk`（`SHA-256(pepper+tenantKey)` 前 16 位**小写** hex；pepper 随捷径包公开，`subject_hash` 为**假名化**而非匿名——任何持有包者可对已知 tenantKey 比对识别，该边界照抄后台口径对外呈现）；识别捷径（scan）SHALL 经服务器令牌通道发送匿名 beacon（product_line=scan + action + ok，**不含 `subject_hash`**；beacon 上报 SHALL 短超时、不重试、吞错、不影响 execute 返回值；外联合规：**SHALL 在捷径注册代码以 `basekit.addDomainList` 声明 `admin.snapdiff.app` 并于提审申报**（SDK 实测含该机制与白名单包装，六-13 修正版；实施时先查现有注册代码——已有声明则只追加、无则实测枚举 tmp_url 全部 host 族，配识别主流程多租户多 host 回归），最终以提审实检为准）。URL `tk` 缺失或空串时渲染侧不发键，事件 `subject_hash` 为空照常入库。

#### Scenario: 渲染 URL 携带租户假名
- **WHEN** 第二层捷径包在生产 execute 返回渲染 URL
- **THEN** URL 在既有渲染参数之外仅新增 `tk` 字段（16 位小写 hex），不含 tenantKey 原文或其他身份字段

#### Scenario: tk 四态（ingest 仅认 subject_hash，空串等同缺失）
- **WHEN** URL 分别携带合法 `tk`、缺失或空串 `tk`、非法格式 `tk`
- **THEN** 前两者事件 `subject_hash` 依次为该值与空（均入库）；非法格式时渲染侧不发键（等同缺失入库），伪造通道直接提交非法 `subject_hash` 则整事件 4xx

#### Scenario: 第二层未上线前现网行为不变
- **WHEN** 第一层已部署而捷径包尚未更新提审
- **THEN** 现网渲染 URL 无 `tk` 参数，事件 `subject_hash` 为空（`subject_kind` 亦为空），后台活跃主体视图为空态

### Requirement: 计数口径（运营口径，双向偏差如实标注）

系统 SHALL 以「成功记录的调用数」为事件唯一口径，SHALL NOT 将本管道数据作为限额或计费依据；后台 SHALL 标注双向偏差清单：边缘缓存致重复渲染少记（qr 确定性 URL 命中多，wm/cmp 带签名 tmp_url 命中少）、第二层 `tk` 拆分缓存键致台阶跳变、幂等重试残余重复、schema 漂移剥离、`/api/track` 被广告拦截致 beacon 少记、deadline 误记经 `event_id` 补发自愈（残余窗口极小）、已捕获错误率中 `render` 类含用户输入非法（4xx）致占比偏高、函数被 kill/OOM 不可观测、Neon 冷启动丢失、伪造注入与平台重试多记、**按线日上限触顶截断**；已捕获错误率 SHALL 标注「含 deadline 与 `render`（含非法输入），不含被 kill/OOM」；日桶与保留期边界按 Asia/Shanghai；识别捷径在第二层上线前 SHALL 标注为盲区。

#### Scenario: 口径标注存在
- **WHEN** 打开后台任一用量视图
- **THEN** 界面呈现上述偏差与口径说明，无需查看文档即可知计数非精确值、且非计费口径

### Requirement: 存储与聚合查询

系统 SHALL 将事件持久化于**独立** Neon Postgres 项目（`@neondatabase/serverless` HTTP 驱动；函数区 sin1、库区 aws-ap-southeast-1 同新加坡），`event_id` 唯一约束（deadline 补发经 `DO UPDATE` 修正），`counters` 表按 **env × 线 × 日**（Asia/Shanghai 切日）记录写入量——test 流量不占用 prod 上限，重复 `event_id` 与超限请求同样递增（如实）；上限语义=收敛存储与 INSERT，超限请求仍会访问库并唤醒 Neon（独立项目下可接受，如实声明）；SHALL 提供按 `product_line` × 时间桶（时/日，Asia/Shanghai；周视图由日桶在前端聚合）的聚合查询，聚合承诺范围 SHALL 为近 90 天；原始事件保留 **92 天**（按上海日对齐滚动删除，保证任意时刻近 90 个完整日桶可查），超期由受 `CRON_SECRET` 保护的每日任务删除（`login_failures` 保留 24h 一并清）。集成与哨兵测试 SHALL 使用独立测试分支（`DATABASE_URL_TEST`，环境守卫：未设置或与生产库相同则直接失败、不回退；**派生用 schema-only/空分支，不从生产分支派生**〔支持性 OQ ⑬〕，测试前后按原则 7 清空），清理只作用于测试分支。生产验证流量 SHALL 落 prod 桶，以 `X-Event-Id` 响应头 + ts 窗口定位测试行，验证后删除该行（**生产删行需项目方授权**）。

#### Scenario: 按小时聚合查询
- **WHEN** 查询最近 7 天 qr 线用量（env=prod）
- **THEN** 返回按小时桶的计数与错误数，不含 env=test 行

#### Scenario: 保留期边界
- **WHEN** 原始事件超过 92 天被按上海日滚动删除
- **THEN** 任意时刻近 90 个完整日桶可查，更早区间不可查（口径说明已标注）；未持 `CRON_SECRET` 的清理请求被 401 拒绝
====材料二>>>>

## 材料三：specs/usage-admin/spec.md（v2.1）

<<<<材料三
# Spec Delta

## Purpose

定义管理后台（admin.snapdiff.app）的鉴权、数据视图与聚合查询能力，以及 split_merge 经其自有服务端转发的接入边界（v1 不启用；按 `product_line` 分视图、`subject_kind` 分口径，不混列）。

## ADDED Requirements

### Requirement: 管理后台鉴权

admin.snapdiff.app MUST 要求鉴权后才能访问任何数据视图与聚合 API；凭据 SHALL 经环境变量注入（固定管理员用户名、高熵密码〔≥20 位随机，启动时校验〕、会话 HMAC 签名密钥），不得硬编码；**状态变更接口（登录/登出）SHALL 校验 Origin 白名单**；登录失败锁定 SHALL 落库并保留 24h（IP 以 SHA-256 前 16 位小写 hex 假名存储；按 IP 假名 × **固定管理员账号**二元组计数，5 次/10 分钟）；另设全局失败速率上限（20 次/小时，触发全局冷却 **30 分钟**），应急解锁=清理锁定窗口内全部失败行的运维步骤（实施手册记载）；未认证访问 SHALL 被拒绝且响应体不含任何事件字段。

#### Scenario: 未登录访问被拒
- **WHEN** 未携带有效会话访问 admin 页面或聚合 API
- **THEN** 返回 401/403，响应体不含任何事件字段或聚合数值

#### Scenario: 登录锁定可测
- **WHEN** 同一 IP 假名对固定管理员账号连续 5 次密码错误
- **THEN** 第 6 次即使密码正确也被拒绝并提示锁定，锁定于 10 分钟后自动解除（可断言）

#### Scenario: 全局冷却可测
- **WHEN** 多 IP 在 1 小时内累计失败超过全局上限（20 次）
- **THEN** 所有来源的登录尝试被临时拒绝 30 分钟（可断言）；应急解锁流程执行后立即恢复

#### Scenario: 会话 cookie 属性
- **WHEN** 登录成功下发会话 cookie
- **THEN** cookie 为 `__Host-` 前缀（host-only）+ HttpOnly + Secure + SameSite=Strict + HMAC 签名，有效期 7 天

### Requirement: 用量视图

管理后台 SHALL 提供按 `product_line` 与时间维度（时/日，Asia/Shanghai；周视图由日桶聚合）的用量视图：请求量、已捕获错误率、参数档位分布；数据 SHALL 全部来自 ingest 存储（`env=prod`，不依赖 Vercel 平台短窗口）；时间范围 SHALL 上限 90 天；界面 SHALL 标注「计数口径」Requirement 定义的双向偏差清单、已捕获错误率口径与「非计费口径」声明。

#### Scenario: 总览趋势
- **WHEN** 管理员打开后台总览
- **THEN** 展示各产品线按日的请求量与已捕获错误率曲线，可切换近 1/7/30/90 天（上限 90 天）

#### Scenario: 产品线过滤
- **WHEN** 选择 `product_line=wm`
- **THEN** 视图仅展示水印线数据

#### Scenario: 档位分布与导出一致性
- **WHEN** 管理员查看某线的参数档位分布并导出当前视图为 CSV
- **THEN** CSV 内容与当前过滤条件（产品线、时间范围）一致，逐字段可断言

### Requirement: 活跃主体视图（第二层启用后）

第二层事件启用后，管理后台 SHALL 提供活跃主体视图：近 7/30 天活跃 `subject_hash`（按 `subject_kind` 分列）及各产品线用量排行；后台 MUST NOT 展示可反推主体身份原文的信息，SHALL 标注假名化边界（持有 pepper 者可对已知 tenantKey 比对识别，pepper 随捷径包公开）。

#### Scenario: 活跃主体列表
- **WHEN** 存在含 `subject_hash` 的事件且管理员打开活跃主体页
- **THEN** 展示主体假名列表与各自事件数，可按产品线过滤、按时间范围切换

#### Scenario: 无第二层数据时的空态
- **WHEN** 尚无含 `subject_hash` 的事件（第二层未提审上线）
- **THEN** 视图展示空态与说明文案，不报错

### Requirement: 数据导出

管理后台 SHALL 支持当前视图聚合结果的 CSV 导出，供项目方离线分析。

#### Scenario: 导出当前视图
- **WHEN** 管理员在任一视图点击导出
- **THEN** 下载与当前过滤条件一致的 CSV 文件
====材料三>>>>

## 材料四：design.md（v2.1）

<<<<材料四
# Design

> v2.3（2026-12-21）：按第四轮定点确认修补（0 P0 / 1 P1：契约测试「镜像仓跳过」违反原则 6；另 6 部分解决 + 12×P2/P3）。四轮处置见 `docs/reviews/round{1..4}-dispositions-20261221.md`。动机见 proposal.md Why。

## Context

四条产品线现状：qr/wm/cmp 为 Vercel Node 函数（GET handler，出图带 `Cache-Control: public, max-age=86400, immutable`；wm/cmp 自设 `maxDuration=30`，qr 未导出——Fluid 下默认 300s，**实施首验 Fluid 是否开启**）；print_dock 为**边栏插件**（浏览器端 Vite React 站，有独立 listing——外联合规的 M0-12 口径（边栏插件开发指南：不限域名、红线仅禁外发表格数据）适用于它）；四个捷径跑飞书沙箱（context 含 `tenantKey` 等，官方 faas.md 字段表，CONTEXT.md:21；识别捷径生产实证的是**飞书域名**外联；**字段捷径服务端 SDK 实测含 `addDomainList` 白名单机制**（dist 检索，六-13 修正版），生产 `context.fetch` 是否强制未实证——scan beacon SHALL 在注册代码以 `basekit.addDomainList` 声明 `admin.snapdiff.app`（一行〔不增模块数〕）并提审申报；实施先查现有注册代码——已有声明则只追加、无则实测枚举 tmp_url 全部 host 族并配识别主流程多租户多 host 回归（第五轮 P2-2）；**M0-12 口径（边栏插件开发指南）适用于 print_dock（组 5），2.3 覆盖其 listing**）。Vercel Hobby 平台可查窗口：metrics 30 分钟（CLI 实测）、runtime 日志 1 小时、Observability 12 小时（官方）。已核实平台能力（官方文档，摘录见 `docs/reviews/external-facts-20261221.md`）：`@vercel/functions` 的 `waitUntil` 支持 Node 运行时且不阻塞响应（共享函数超时，**在 `(req,res)` 风格 `@vercel/node` handler 下实施首验**；**`lib/render` 对上游中止是否包装成 `RenderError` 亦需首验**——若包装则 `upstream_timeout` 映射如实调整）；Vercel cron 以 `Authorization: Bearer $CRON_SECRET` 调用任务端点；Neon Free 挂起阈值 5 分钟不可关闭；Node 函数 Fluid 默认 maxDuration 300s；runtime 日志 `requestPath` 不含查询串（CLI 原始输出存档，qr 线样本）。目录归属规则（2026-12-21 家族层确认，根 CLAUDE.md）：本仓库拥有管道/存储/后台，其余仓库做插桩（以新增业务源码模块为主、≤2 个模块文件，行级接线与测试不计入）。

## Goals / Non-Goals

**Goals:**
- 第一层（无需飞书代码审核）在合规文案审核通过后开始积累用量数据；第二层（租户粒度）随下一轮提审启用
- 管理后台回答：有没有人用、量与已捕获错误率趋势、哪些主体在用（第二层后，假名粒度）
- 隐私红线机制化：原文、可还原衍生物与请求头不落库（整事件封闭 schema + 哨兵值语义测试），落库内容可公开审计
- split_merge 将来经其自有服务端转发接入：schema 预留 `subject_kind=base_id` 形状，v1 不下发其令牌

**Non-Goals:**
- 不做实时看板与告警链路（Vercel 平台侧家族既定告警已覆盖资源维度）
- **本管道为运营统计口径，不做计费/限额依据**（split_merge 的 usage_metered 以其自有库为准）；伪造注入只会污染统计，不涉资金
- 不做用户个体身份（只到假名哈希；不做反识别工具）
- 不引入第三方统计 SaaS

## Decisions

### D1 存储：独立 Neon Postgres 项目（经 Vercel Marketplace），连接用官方 HTTP 驱动

- **隔离优先（第二轮复核 P1-2）**：新建**独立 Neon 项目**（不与 split_merge 共实例）——共享实例意味着共享 compute、共享额度与爆炸半径：伪造流可批量唤醒 compute 消耗额度，极端情况影响 split_merge；同实例下 `DATABASE_URL` 泄露还会跨库访问。独立项目从根上消除，故为**首选**；「复用家族实例」降级为备选（若采用，必须专用角色 + `REVOKE CONNECT` + ingest 按线日写入上限 + Risks 写明影响范围）。区域 aws-ap-southeast-1（新加坡）。
- **选型理由**：单行 INSERT 原生（并发正确性零成本）；聚合=SQL GROUP BY（后台视图零自造聚合层）；split_merge 计量字段天然是数值列。
- **对 Blob 的否决（证据链按原文校准）**：Vercel Blob 官方对「多进程并发更新同一 blob」给出 ETag 条件写机制（`put + ifMatch`，冲突抛 `BlobPreconditionFailedError`）——原文为建议用法；SDK 参数表（2026-12-21 抓取节选）未见原子 append 语义（**节选批注，以官方完整文档复核为准**）。根本否决理由：**聚合成本**——Blob 无 SQL，任何视图都要全量列举+读取+代码聚合；「每事件一个对象」虽无并发冲突，列举与聚合成本更高，一并否决。
- **退出条件**：Marketplace 独立安装受阻 → 评估复用家族 Neon 实例（附上述强制隔离措施）→ 再受阻 → Upstash Redis（接受需自写聚合层的成本）。
- **隔离前提待核（第三轮 P2-6）**：「独立项目消除传染」以 Marketplace Neon 的额度/项目数按**项目**计量为前提；若按组织计量则传染仍在——实施 1.2 前核实（OQ ⑥），组织级则 Risks 如实降级。独立 Neon 不消除 **Vercel 团队函数额度**的共享（伪造流仍消耗团队函数调用配额，Risks 已单列）。
- **连接策略**：`@neondatabase/serverless` HTTP 驱动（每次查询走 HTTP，无 TCP 连接池管理）。
- **写入上限（第三轮 P2-5，第四轮 P3-4 细化）**：ingest 按线每日写入上限（初始 10000/线/日，实施期按真实流量调），超限 429；`counters` 按 **env × 线 × 日**（Asia/Shanghai 切日）同事务 upsert 递增（**单条 CTE**：`WITH bump AS (INSERT … ON CONFLICT DO UPDATE SET n=n+1 RETURNING n) …`——HTTP 驱动仅支持非交互式事务，递增/判限/插入一条语句完成，第五轮 P3-6）——test 流量不占 prod 上限；重复 `event_id` 与超限请求同样递增（如实）。上限语义=**收敛存储与 INSERT**；超限请求仍会访问库并唤醒 Neon（独立项目下可接受，如实声明，不夸大为「不查库」）；触顶标记由后台读取 counters 呈现「当日触顶截断」。
- **已知代价（官方核实）**：Neon Free 5 分钟不活动即挂起且不可关闭——事件到达多为冷启动（对策见 D6 预算/重试/幂等设计）。

### D2 ingest 双通道与请求纪律

- **服务器令牌通道**（qr/wm/cmp/scan）：各线独立 Bearer Token（ingest 侧 env `INGEST_TOKEN_QR/WM/CMP/SCAN`），**令牌即线身份**——`product_line` 必须与令牌线一致，跨线 4xx；**scan 线提交非空 `subject_hash` 整事件 4xx**（匿名上报，第四轮 P3-3）；**通道判定=有 `Authorization` 头即令牌通道（忽略 Origin），否则浏览器 Origin 通道**（第四轮 P3-3）。令牌值支持逗号分隔双值（新旧并存平滑轮换，第三轮 P3-9；scan 线轮换伴随包发布，旧包在旧令牌下线后事件丢失的约束如实写进轮换说明）。**测试令牌为独立 env 键**（`INGEST_TOKEN_*_TEST`，不参与逗号轮换——第四轮 P3-8，防轮换期真实事件被误归 test 桶）：持测试令牌的事件由 ingest 派生 `env=test`（仅本地与集成测试使用；生产真表验证走低峰+X-Event-Id 定位删行，见 D7/Migration）。split_merge 线 v1 仅预留键位不下发。
- **浏览器 Origin 通道**（print_dock）：无 secret 可藏 → Origin 白名单（`print-dock.snapdiff.app` + localhost）+ 解析前原始字节 ≤2KB 检查（双通道一致）+ `sendBeacon` text/plain（服务端显式 `JSON.parse`）；该通道携带 `subject_hash` 或客户端 `env`/`ts`/`subject_kind` 一律 4xx；localhost Origin 派生 `env=test`。
- **`env` 派生（第二轮 P1-4）**：只由 ingest 依通道凭据/来源判定，客户端不可自报；Vercel Preview 部署默认停报（渲染仓 `USAGE_TELEMETRY` 仅在 production 环境配置为 on）。
- **请求纪律**：错误响应与服务器日志一律不回显请求体、不记录 Cookie/IP/UA/Referer 头（含哨兵实测）。

### D3 主体假名：捷径侧加盐哈希，原文不出沙箱；口径如实为「假名化」

`tk = SHA-256(pepper + tenantKey)` 前 16 位**小写** hex，pepper 内置于捷径包——**pepper 随包公开**，故 `subject_hash` 是假名化（任何持有包者可对已知 tenantKey 比对识别），不是匿名；后台不提供反识别工具，对外文案**照抄本边界句**（OQ ④ tenantKey 熵核实前不得写「不可反推」，第三轮 P2-9）。**不在渲染 URL 上送 tenantKey 原文**（渲染 URL 会持久化进用户表格）。传输层字段名统一：URL 参数 `tk` → 渲染服务读 `req.query.tk`（取首值）→ 事件字段 `subject_hash`；ingest 层只认 `subject_hash`，**空串等同缺失**（入库为空），非 16 位小写 hex 的有值提交→整事件 4xx（渲染侧已先行过滤，非法值只可能来自伪造通道）。「双端对齐」测试=捷径产出格式与 ingest 校验规则一致（同一份格式常量），ingest 不计算哈希。`subject_kind` 由 ingest 仅在 `subject_hash` 非空时派生（qr/wm/cmp→`tenant_key`；scan beacon 不含 `subject_hash`，`subject_kind` 为空；`base_id` 为 split_merge 预留），客户端不可提交。split_merge 将来经其自有服务端转发（其插件禁直连 admin 域），`base_id` 线哈希截断格式 v1 不定（不启用）。

### D4 事件 schema

表 `events`：`id bigserial`、`event_id text UNIQUE`（渲染侧生成，**16 位小写 hex，摄取端校验**，第三轮 P2-3）、`ts timestamptz`（服务端接收，权威）、`env text`（ingest 派生：prod|test）、`product_line text`（与令牌线绑定）、`action text`（按线枚举）、`ok boolean`、`err_kind text?`（受控枚举 **`render`/`upstream_timeout`/`deadline`/`other`**——调用侧可判定来源：`RenderError`→`render`、fetch 中止（AbortError）→`upstream_timeout`、看门狗→`deadline`、其余→`other`，禁取异常 message；非法值剥离为 `other`，`ok=true` 时携带即剥弃，第三轮 P3-3）、`params jsonb`（按线键+档位值双重白名单：qr `{type,size,ec}`、wm `{type,pos,size,color,opacity}`——不含 `text`、cmp `{edge,q,fmt}`、print_dock 无 params）、`subject_kind text?`、`subject_hash text?`、`reserved jsonb`（split_merge 形状预留，**v1 ingest 收到即拒**）。索引 `(product_line, ts)`、`(subject_hash, ts)` 部分索引 `env='prod'`。表 `counters`（line、day、n，日上限判定，第三轮 P2-5）。**v1 无内容哈希字段、无 `v` 字段**（第三轮 P2-3：无语义即从白名单删除）。校验策略：顶层结构非法/未知顶层键/客户端越权字段/格式非法→整事件 4xx；`params` 越界键值与 `err_kind` 非法值→剥离后入库。档位表与渲染/捷径两侧共享同一份常量：**每仓各自携带一份档位表拷贝（JSON 快照 + SHA-256 校验和），本仓测试只拿本仓实现比本仓拷贝，不设任何跳过**（原则 6 零跳过，第四轮 P1-1）；**usage_admin 的测试套件硬断言各兄弟仓拷贝的校验和与 `lib/schema-constants.ts` 生成的快照一致——兄弟目录缺失即失败（不是跳过）**，纳入门控 3。渲染仓运行时的 params 归一化使用本仓拷贝（运行时本就依赖一份档位表，拷贝必然存在，由上述校验和断言保证与权威源一致）。发布顺序=ingest 先上线、渲染侧后上线（第三轮 P2-4）。表 `login_failures`（ip_hash〔SHA-256 前 16 位小写 hex，第三轮 P3-10〕、账号、失败时刻，保留 24h 随每日清理）。保留期：原始事件 **92 天**、按上海日对齐滚动删除（保证近 90 个完整日桶可查，第三轮 P3-1）；聚合承诺范围=近 90 天；日桶与边界按 Asia/Shanghai。

### D5 admin 站点形态与鉴权

Vite + React SPA + `/api`（`@vercel/node`）同项目单部署（与 print_dock 同家族技术栈）。登录=**固定管理员用户名 + 高熵密码**（env `USAGE_ADMIN_USER`/`USAGE_ADMIN_PASSWORD`，密码 ≥20 位随机、启动校验）→ `__Host-` 前缀（host-only）+ HttpOnly + Secure + SameSite=Strict + HMAC 签名 cookie（env `SESSION_SECRET`），有效期 7 天；失败锁定落库（ip_hash × 固定账号 5 次/10 分钟；全局失败上限 20 次/小时，触发全局冷却 **30 分钟**；应急解锁=清理锁定窗口内全部失败行，运维手册记载——防「唯一管理员被锁死」第三轮 P2-10）；聚合 API 一律 SQL 现算。残余风险如实记录：同站点子域请求会携带 `__Host-` cookie（host-only 限定仅 admin.snapdiff.app 接收），ingest 不记录 Cookie 头；状态变更接口加 Origin 校验。

### D6 渲染服务插桩（每仓 ≤2 个业务源码模块；waitUntil + 看门狗 + 幂等）

各渲染服务新增 `lib/telemetry.ts`（模块）+ handler 内行级接线（业务模块计数 ≤2；`@vercel/functions` 为新增依赖）：

- **响应后上报**：`waitUntil(report(event))`，响应结束早于上报发起（单测以注入的 mock waitUntil 断言顺序；`waitUntil` 在 `(req,res)` 风格 handler 的生效性列入实施首验，不通则退化为 `res.on('finish')` + 短预算同步触发）。
- **看门狗（全路径取消 + 误记自愈，第三轮 P1-1/P2-1，第四轮 P2-2/P3-10/P3-12）**：渲染服务**显式导出 `maxDuration`（qr=60、wm/cmp=30）**，看门狗从同一常量读「上限 **−8s**」，模块加载时断言 `maxDuration − 8 > 5`（上报预算）；看门狗在 method 检查后、渲染 try 前安装，与完成路径**共享 once 标志与同一 `event_id`**——**任一退出路径**（成功 / `RenderError` / 其他异常 / 405）都经 `finally` 清除定时器并 settle 看门狗 promise（错误流量不得拖长调用，第四轮 P2-2）；看门狗先到才触发上报，记 `ok=false`、`err_kind=deadline`；**deadline 已报后渲染实际完成 → 完成路径以同一 `event_id` 补发 `ok=true`，ingest `ON CONFLICT (event_id) DO UPDATE SET ok=true, err_kind=NULL WHERE err_kind='deadline'` 修正**（第四轮 P3-12 采纳，偏差清单该项删除）。qr/wm/cmp 统一安装。
- **幂等与重试（第二轮 P1-3）**：`event_id` 渲染侧生成（16 位小写 hex）；总预算 5s = 每次尝试 2.5s；仅超时/网络错误/5xx 重试 1 次；ingest 唯一约束；收到 429 不重试。
- **测试定位（第四轮 P3-5）**：handler 经 telemetry 模块取 `event_id` 并附 `X-Event-Id` 响应头（不含身份信息）——生产验证以 `X-Event-Id` + ts 窗口定位测试行（渲染侧 `event_id` 随机，测试方原拿不到；data 不落库不能作指纹），删行为生产操作需项目方授权；print_dock beacon 的 event_id 可从 DevTools 请求体读取，按 event_id 精确定位（第五轮 P3-5）。
- **归一化（第二轮 P1-5）**：上报前按共享档位表过滤 `params`（越界键值丢弃），错误路径按「`RenderError`→`render`、AbortError→`upstream_timeout`、其余→`other`」判定（无需改 `lib/render.ts`——`RenderError` 有独立类型可判、AbortError 有 `name` 可判，第三轮勘正落实）。
- **tk 透传**：`req.query.tk` 取首值，合法才附加（D3）。
- 开关：`USAGE_TELEMETRY`（production 环境显式 on；Preview 不配置即停报）；停报回滚=改 env + **重新部署**（4.3 演练前置于扩线）。
- 单测：响应先于上报、**fake timers 断言四类退出路径（成功/RenderError/异常/405）均无挂起定时器、waitUntil 收到的 promise 全部 settle**（第三轮 P1-1 + 第四轮 P2-2）、哨兵值（`data`/`src`/`text`）不出现在事件任何字段、失败不抛出、params 归一化、tk 三态、deadline 补发修正。

### D7 部署、域名、区域与对账

新 Vercel 项目 `usage-admin`，**函数区域 `sin1`**（Vercel 区域名；Neon 区域名为 aws-ap-southeast-1，同新加坡），域名 `admin.snapdiff.app`（照抄项目专属 CNAME `8b5fe152724480f1.vercel-dns-017.com`，断代理直连验证——家族流程）。**域名、项目创建与 ingest 生产部署冒烟先于任何插桩部署**。保留期清理=每日 Vercel cron 调 `/api/cron/cleanup`（`CRON_SECRET` Bearer 保护，官方机制；`login_failures` 24h 一并清）。月度对账：Vercel 用量页函数调用数 vs 库行数——若用量页无项目级粒度，降级为全团队对账并在 `docs/` 记录口径。生产真表验证不用切换令牌窗口（第三轮 P2-2）——改「低峰时段 + **X-Event-Id 响应头**+ts 窗口定位 + 验证后删除该行〔**生产删行需项目方授权**；`X-Event-Id` 会被 24h 边缘缓存连带缓存——测试 URL 用唯一 data 哨兵，删行前核对 ts 窗口与档位组合，第五轮 P3-4〕」。

### D8 第二层、提审与合规门禁

第二层捷径改动为各仓库轻量任务，统一随下一轮「编辑已有 listing」提审，两步发布法；**提审需项目方授权**。合规文案两段式（第二轮 P1-6）：对外表述区分「**匿名统计**（第一层，不含任何身份与内容）」与「**假名化主体标识**（第二层）」——第二段**照抄 D3 边界句**（「哈希标识在捷径包公开 pepper 前提下，持有包者可对已知租户标识比对识别」，第三轮 P2-9：OQ ④ 核实前不得写「不可反推」）；内容含：渲染 URL 进边缘缓存键的既有事实、第二层新增 `tk`、平台日志不含查询串（**qr 线 2026-12-21 实测样本；wm/cmp 未复测，文案按保守表述**，第三轮 P3-8）。**门禁条件=listing 审核通过且线上可见**（非「已提交」），门禁同时挡住渲染服务插桩（组 4）与 print_dock beacon（组 5）。令牌轮换流程：渲染线=双值并存→切换→下线旧值（env 重设+重新部署，4.3 演练覆盖同类操作）；scan 线=随包发布轮替，旧包在旧令牌下线后事件丢失的约束如实写进轮换说明（第三轮 P3-5 未解决项的落点）。

## Risks / Trade-offs

- [Neon Free 冷启动丢失事件（5 分钟挂起不可关）] → 5s 预算 + 幂等重试大幅降低丢失且不重复计数；残余丢失为已知向下偏差，以「成功记录数」口径如实标注 + 月度对账观测；低峰丢失率高于高峰的密度相关性已写进口径
- [公开渲染端点可被灌伪造事件（含伪造 tk）] → tk 格式校验（16 位小写 hex）+ 通道字段隔离 + 按线日写入上限（429，触顶在后台标注）+ 运营口径非计费口径；不涉资金，残余风险接受并记录
- [伪造流消耗 Vercel 团队函数额度（独立 Neon 不消除这一层）] → 日写入上限收敛 INSERT 侧；函数调用侧依赖家族硬限额+告警+熔断；数据库与函数两层额度如实分列
- [函数超时/OOM 类错误部分不可观测] → 临近超时由看门狗覆盖（`err_kind=deadline`，含定时器取消防调用拖长）；**deadline 后越晚完成的渲染补发越可能被取消（未自愈即保留 deadline 记录，偏差=错误略多记）**——补发共享函数超时，如实标注；入口即 OOM/被 kill 仍不可观测，口径=「已捕获错误率含 deadline、不含被 kill/OOM」
- [捷径包 token/pepper 可被逆向] → 运营口径下接受；边界（假名化非匿名）已如实标注并照抄进对外文案，合规文案两段式避免不实陈述
- [admin 单账号密码] → 数据仅为聚合与假名（无 PII）；落库锁定+全局冷却（30 分钟+应急解锁）防爆破；密码高熵下限让冷却降为兜底；全局冷却被滥用锁死管理员的残余风险记录在案
- [Hobby 单团队连带暂停] → 本服务流量极小；独立 Neon 消除数据库额度传染（以项目级计量为前提，OQ ⑥ 核实），函数额度共享由家族硬限额+告警+熔断覆盖
- [env 变更需重新部署才生效] → 回滚与演练任务写明，4.3 演练前置于扩线并实证生效时延（不依赖转述）
- [`/api/track` 可能被广告拦截] → print_dock beacon 少记为已知偏差，已进口径清单

## Migration Plan

1. 独立 Neon 项目（Marketplace；实施前核 ⑥ 计量层级）→ `usage-admin` 项目创建（函数区 sin1）+ 域名绑定 + env 配置 → ingest 部署 + 生产冒烟（测试令牌哨兵事件落 test 桶→复核→清理）→ **listing 合规文案授权提交并等待审核通过**（门禁开启条件）→ 渲染服务插桩：先 qr 上线（生产 env 配置 TELEMETRY_URL/TOKEN）→ **停报演练（4.3：回滚手段实证，部署前采函数时长基线，第四轮 P3-7）** → 真表端到端（低峰 + **X-Event-Id 响应头**+ts 窗口定位 + 验证后删行〔生产删行需项目方授权〕）→ **24h 试运行**（判定：库侧 `ok=false`/`err_kind` 分布无异常、哨兵复查无原文、函数时长增量 ≤ 上报耗时（对部署前基线）；试运行结束时在 CLI 30 分钟窗口内对照平台调用数与库行数）→ 通过后 wm/cmp 并行插桩 → print_dock beacon → admin HTML 原型确认 → admin 实现 → 端到端复核（admin 组依赖组 1、2.1、2.2，**不依赖 2.3 审核**，与组 4/5 并行）。
2. 回滚：渲染服务 `USAGE_TELEMETRY=off` + 重新部署（单变量停报，4.3 已实证）；ingest/admin 独立项目可整站下线，不影响产品线主链路；数据库仅追加与按保留期滚动删除，无破坏性 schema 变更。
3. 第二层随下一轮提审（两步发布法）；提审前四捷径真表验证。

## Open Questions / 已知未验证（不阻塞方案，实施期核实）

① 平台转存后渲染 URL 是否留存于用户表格；② tmp_url 生命周期与签名内容（现有证据：compress handler 注释「tmp_url 字节固定」）；③ 平台拉取是否重试/发 HEAD；④ tenantKey 熵与格式（核实前对外文案不写「不可反推」）；⑤ 字段捷径外联：SDK 实测含 `addDomainList` 与白名单包装（六-13 修正版）；**未调 addDomainList 时 fetch 全放行还是全拦截、生产 `context.fetch` 是否经白名单包装、现有识别注册代码是否已有声明**——7.2 前实测；⑥ **独立 Neon 经 Marketplace 安装后的额度/项目数计量层级（项目/组织/安装）**——1.2 前核实，组织级则 D1 隔离声明如实降级；⑦ `waitUntil` 在 `(req,res)` 风格 `@vercel/node` handler 的生效性与 Fluid 计费面（D6 实施首验，退化路径已备）；**`lib/render` 是否把上游 AbortError 包装成 `RenderError`**（包装则 `upstream_timeout` 映射如实调整）；maxDuration 是否含冷启动初始化时间（决定 −8s 余量）；⑧ 三个渲染项目 Fluid 是否已开启（显式导出 maxDuration 后此风险收窄）；⑨ Hobby 用量页的项目级粒度（D7 对账降级路径已备）；⑩ `@vercel/node` 请求体缓冲时机（2KB 前置检查的实际作用面）；⑪ Vercel request 类日志条目与 wm/cmp 线日志是否同样不含查询串（合规文案已按保守表述）；⑫ `x-forwarded-for` 作为锁定依据的可信度（Vercel 平台注入头，实施时核实）；⑬ Neon 分支是否支持 schema-only/空分支派生（1.2 测试分支选型）。
====材料四>>>>

## 材料五：tasks.md（v2.1）

<<<<材料五
# Tasks

> v2.3（2026-12-21）：按第三、四轮定点确认修补（看门狗全路径取消+误记自愈、契约测试零跳过改造、counters 按 env×线×日、X-Event-Id 测试定位、外联 addDomainList 预案、92 天对齐、编译号勘正）。插桩类任务（组 4、5、7）落在兄弟仓库，按家族归属规则以轻量任务实施（新增业务源码模块为主、行级接线与测试不计入）、不建各自 openspec；实施时在各仓库独立提交。标 [P] 的任务可并行；组内依赖按序号。

## 1. usage_admin 骨架与存储

- [ ] 1.1 初始化 npm 项目：TypeScript + vitest + `@vercel/node` + `@neondatabase/serverless`；目录 `api/`、`lib/`、`site/`；共享档位常量 `lib/schema-constants.ts` + JSON 快照；**契约测试零跳过改造（第四轮 P1-1）**：各兄弟仓携带本仓拷贝（JSON+校验和），本仓测试只比本仓拷贝；**usage_admin 测试套件硬断言兄弟仓拷贝校验和与权威快照一致，缺失即失败（不是跳过）**，断言为命名套件 `test:contract`，**须在家族 monorepo 检出下执行，进门控 3 命令清单**；兄弟仓修改拷贝提交前必跑；镜像仓 CI 如存在以拉取兄弟目录检出方式运行，不靠跳过（第五轮 P2-4）；回填 CLAUDE.md §2 快速命令
- [ ] 1.2 Marketplace 安装**独立** Neon 项目（**前置核实 OQ ⑥ 计量层级**：项目/组织/安装，组织级则 D1 隔离声明降级）；`schema.sql` 建 `events`（design D4 v2.2：`event_id UNIQUE`、`env`、`subject_kind/subject_hash`、无 content_hash/`v`）+ `counters`（日上限）+ `login_failures`（保留 24h）+ 索引；`.env.example`（`DATABASE_URL` + `DATABASE_URL_TEST`〔Neon 测试分支：schema-only/空分支派生，不从生产分支派生〔支持性 OQ ⑬〕；测试前后按原则 7 清空〕、`INGEST_TOKEN_QR/WM/CMP/SCAN`（支持逗号分隔双值轮换）及独立的 `_TEST` 键（不参与轮换）、`INGEST_TOKEN_SPLITMERGE`〔v1 不下发〕、`USAGE_ADMIN_USER`、`USAGE_ADMIN_PASSWORD`〔≥20 位随机〕、`SESSION_SECRET`、`CRON_SECRET`、按线日写入上限）
- [ ] 1.3 ingest 端点 `/api/track`：双通道（**有 Authorization 即令牌通道忽略 Origin**；测试令牌独立 env 键→env=test、不参与轮换；浏览器 Origin+localhost→test；**令牌即线身份**，product_line 跨线 4xx、**scan 线非空 subject_hash 整事件 4xx**；2KB 原始字节前置，双通道一致）+ **整事件封闭 schema**（顶层白名单无 `v`、客户端越权字段拒、action 按线枚举、params 键+档位值校验越界剥离、`err_kind` 枚举〔非法值剥离为 `other`、`ok=true` 带即剥弃，deadline 补发更新除外〕、`event_id`/`subject_hash` 16 位小写 hex〔空串=缺失〕、`subject_kind`/`env`/`ts` ingest 派生、`event_id` 幂等〔deadline 补发 `DO UPDATE` 修正〕）+ 按线日写入上限（prod/test 各自计量；**单条 CTE** 递增/判限/插入，超限 429；**生产 ingest 不接受 localhost Origin**——本地开发连本地 ingest 与测试分支）+ 哨兵值隐私测试（发送含 `PRIVACY-SENTINEL` 的 data/src/text，断言库内全字段、错误响应、日志均无该串；断言不持久化 Cookie/IP/UA/Referer）
- [ ] 1.4 聚合查询 `/api/admin/stats`：product_line × 时/日桶（Asia/Shanghai）GROUP BY、已捕获错误率（口径=含 deadline 与 render 含非法输入、不含被 kill/OOM）、params 档位分布、活跃主体（按 `subject_kind` 分列）、`env='prod'` 过滤、当日触顶标记；集成与哨兵测试连真实 Neon **测试分支**（`DATABASE_URL_TEST` + **环境守卫**：未设置或等于生产库则失败、不回退；清理只作用测试分支；原则 6 零 Mock）
- [ ] 1.5 保留期清理 `/api/cron/cleanup`：`CRON_SECRET` Bearer 校验、每日 Vercel cron 删超 **92 天**事件（Asia/Shanghai 对齐，保证近 90 完整日桶可查）与超 24h 登录失败行；测试清理边界与未授权 401

## 2. 项目创建、域名、ingest 冒烟与合规门禁（插桩的前置）

- [ ] 2.1 Vercel 项目 `usage-admin` 创建（函数区 `sin1`）+ `admin.snapdiff.app` 绑定 + 项目专属 CNAME + 断代理直连 200（家族流程）+ env 配置核对
- [ ] 2.2 **ingest 生产部署冒烟**：生产链路 curl 测试令牌哨兵事件 → `events` 表 env=test 落行 → 哨兵全字段复查 → 删除该测试行【生产删行需项目方授权】
- [ ] 2.3 已上架 listing 合规自检清单补**两段式**口径（「匿名统计」第一层 /「假名化主体标识」第二层——**第二段照抄 D3 边界句，OQ ④ 核实前不写「不可反推」**；含渲染 URL 进边缘缓存键既有事实、第二层 tk、runtime 日志不含查询串〔**qr 线 2026-12-21 实测样本，wm/cmp 未复测按保守表述**〕；**覆盖对象含 print_dock 的边栏插件 listing**〔M0-12 口径适用对象〕）——文案备好后【需项目方授权，不自动执行】按「编辑已有 listing」提交，**审核通过且线上可见**为组 4、组 5 的开工门禁

## 3. admin 站点 [P]（与组 4、组 5 并行；依赖组 1、2.1、2.2，**不依赖 2.3 审核**）

- [ ] 3.1 可交互 HTML 原型（登录 / 总览曲线 / 产品线过滤 / 档位分布 / 活跃主体空态 / 导出 / 双向偏差口径说明），B端视觉基线，**用户确认后定稿**（原则 10）
- [ ] 3.2 登录会话：固定管理员用户名+**高熵密码（≥20 位随机，启动校验）** POST → `__Host-`（host-only）+HttpOnly+Secure+SameSite=Strict+HMAC cookie（7 天）；失败锁定落库（**IP 哈希**×账号 5 次/10 分钟）+ 全局失败上限（20 次/小时→**冷却 30 分钟**，**应急解锁=清理窗口内全部失败行**〔运维手册记载〕）；**状态变更接口 Origin 校验**；中间件守全部 `/api/admin/*`，未认证响应体不含事件字段
- [ ] 3.3 总览视图：近 1/7/30/90 天（上限 90 天，Asia/Shanghai）请求量与已捕获错误率曲线 + 双向偏差清单口径说明（缓存↓/tk 台阶/重试残余重复/schema 漂移剥离/广告拦截↓/**deadline 误记经补发自愈（残余极小）**/**render 类含用户输入非法致占比偏高**/被 kill 与 OOM 不可观测↓/冷启动丢失↓/伪造与平台重试↑/**按线日上限触顶截断**；识别线第二层前为盲区；非计费口径声明）
- [ ] 3.4 产品线过滤 + 档位分布 + 活跃主体视图（含空态）+ CSV 导出
- [ ] 3.5 组件测试：过滤 / 空态 / 导出内容与过滤条件一致性 / 未登录拒显

## 4. 渲染服务插桩（合规门禁通过后；先 qr 单线试运行，通过后 wm/cmp [P]）

- [ ] 4.1 qr-render-api：**显式导出 `maxDuration`（qr=60、wm/cmp=30；模块加载断言 `maxDuration−8 > 5`）** + `lib/telemetry.ts`（`waitUntil` 响应后上报 + **看门狗**〔method 检查后安装、上限 −8s 先到记 `deadline`；once 标志 + **finally 全退出路径（成功/RenderError/异常/405）clearTimeout + settle**〕+ **deadline 补发自愈**（同 event_id 补发 ok=true）+ `event_id` 幂等键 + params 归一化 + err_kind 调用侧判定（`RenderError`→`render`、AbortError→`upstream_timeout`〔**首验 `lib/render` 是否包装上游中止**，包装则映射如实调整〕）+ `tk` 透传三态 + `X-Event-Id` 响应头 + `USAGE_TELEMETRY` 开关）+ handler 行级接线 + 新增 `@vercel/functions` 依赖 + 单测（**实施首验 waitUntil 在 `@vercel/node` 下生效**，退化路径 `res.on('finish')` 备用；响应先于上报写出【ingest 延迟 3s 断言】；**fake timers 断言四类退出路径均无挂起定时器、waitUntil 收到的 promise 全部 settle**；哨兵值不出现在事件任何字段 / params 归一化 / deadline 补发 / fetch stub 注入断言吞错——单元边界）
- [ ] 4.2 渲染项目 Vercel 生产 env 配置（`TELEMETRY_URL`/`TELEMETRY_TOKEN`/`USAGE_TELEMETRY=on`，仅 production 环境；Preview 不配置默认停报）+ qr 部署 + **部署前采函数时长基线** + 真表端到端（**打 prod 桶：低峰 + `X-Event-Id` 响应头+ts 窗口定位测试行〔`X-Event-Id` 会被边缘缓存连带缓存：测试 URL 用唯一 data 哨兵，删行前核对 ts 与档位组合〕，验证后删除该行【生产删行需项目方授权】**）
- [ ] 4.3 **停报演练**（回滚手段实证，前置于试运行与扩线）：qr 上演练 `USAGE_TELEMETRY=off` + 重新部署 → 断言无新事件 → 恢复（实证 env 重新部署生效时延，回滚依据）
- [ ] 4.4 **qr 24h 试运行**（独立门）：判定=库侧 `ok=false`/`err_kind` 分布无异常（含 `deadline` 占比与补发修正生效）、哨兵复查无原文、**函数时长增量 ≤ 上报耗时（对部署前基线）**；试运行结束时在 CLI 30 分钟窗口内对照平台调用数与库行数（Hobby 窗口限制）；不通过则停报回滚排查后再放行
- [ ] 4.5 [P] wm-render-api / compress-render-api 同构（重点：`text`/`src` 哨兵断言、看门狗 `deadline`）+ 各自真表端到端（同 4.2 低峰窗口法）

## 5. print_dock beacon（合规门禁通过后；浏览器通道）

- [ ] 5.1 beacon 模块（visit + 打印预览/Word 套打执行/写回三事件；`sendBeacon` text/plain；**不含 subject_hash/env/ts/subject_kind/URL/referrer/内容**；组件内行级接线不计模块数）+ 组件测试（字段白名单、触发）
- [ ] 5.2 部署后浏览器实测：访问页面 → `events` 表 visit 事件落库（beacon 的 event_id 可从 DevTools 请求体读取，**按 event_id 精确定位**删除该行【生产删行需项目方授权】）；无代理直连复核

## 6. 月度对账与观测

- [ ] 6.1 建立「月度对账」清单：Vercel 用量页函数调用数 vs `events` 库行数（若用量页无项目级粒度则降级全团队口径并记录）；首轮读数落 `docs/`

## 7. 第二层·租户粒度（随下一轮提审；四捷径仓各以新增模块为主）

- [ ] 7.1 qr/watermark/compress 三捷径：渲染 URL 附加 `tk=SHA-256(pepper+tenantKey)` 前 16 位**小写** hex（design D3）；单测：与共享格式常量一致（16 位小写 hex；缺失/空串不发键）
- [ ] 7.2 [P] 识别捷径：execute 结束匿名 beacon 经**令牌通道**（product_line=scan + action + ok，不含 subject_hash；token 内置包内，边界已声明；**注册代码以 `basekit.addDomainList` 声明 `admin.snapdiff.app`〔SDK 实测含该机制，六-13 修正版；一行不增模块数〕：先查现有注册代码——已有声明只追加、无则实测枚举 tmp_url 全部 host 族；调试助手实测外联 + 提审申报**）+ 单测
- [ ] 7.3 四包真表验证（调试助手/真表）+ `npm run pack` 打包；**识别捷径主流程回归：多租户、多 host 族样本**（验证 addDomainList 未破坏 tmp_url 拉取，第五轮 P2-2）
- [ ] 7.4 【需项目方授权，不自动执行】按两步发布法提审（先 metadata 验证管道、再换代码包，CONTEXT.md:15 既定策略）

## 8. 文档同步与签退

- [ ] 8.1 usage_admin/CLAUDE.md §2–§7 回填实测命令；家族根 CLAUDE.md 目录索引核对含 usage_admin（已落盘，核对即可）
- [ ] 8.2 建 `docs/e2e-test-cases.md` 基线（B端合并后 e2e 对账要求）；全量测试绿 + `/opsx:verify`（门控3）+ 独立 Review；**门控 3 范围=第一层+admin**（第二层提审与首月对账为 follow-up，不阻塞 archive）

## Workflow follow-up

- 合并 master 后按门控清单跑完整 e2e 全通过才 push（原则 11）
- 授权 archive 后做架构回顾与文档同步
- 第二层提审（7.4，需项目方授权）与首月对账（6.1 首轮读数复核）不阻塞 archive
====材料五>>>>

## 材料六：第二轮清零复核报告（原文）

<<<<材料六
由于你要求不调用工具、不读取文件，`/plan` 要求的计划文档没有生成，下面直接给出报告。

# usage_admin 第五轮定点确认报告

## 一、逐条判定（对材料六）

| 编号 | 判定 | 依据 |
|---|---|---|
| 材料六 A 表 5 条、B 表 21 条，C、D 表中已判「已解决」的各条，E 表 1–4 | 已解决（没有回退） | 例外是 P1-11、P2-10、P3-7 在 design 里有残留，见下方 P2-1、P3-7、P3-9 三行。 |
| C 表 P2-7、D 表 P2-8、E 表 #5、新 P3-2（外联依据，同源） | **部分解决** | 已改的部分：design Context 撤掉了 M0-12，7.2 加了 `addDomainList` 预案，2.3 覆盖了 print_dock 的 listing。没改的部分：proposal 仍写「字段捷径官方文档检索无域名声明要求〔六-13〕」，spec 第二层仍写「官方文档无域名声明要求（六-13 检索）」，OQ ⑤ 仍写「评审所记 `addDomainList` 属边栏插件 SDK」。这三处正是六-13 修正版已经划掉的结论。见新 P2-1。 |
| D 表 P2-4 → 新 P1-1（契约快照） | 已解决 | 每仓自带拷贝，本仓测试只比本仓，usage_admin 硬断言兄弟仓拷贝，缺失即失败，不再有跳过。在哪个环境执行没写清，见新 P2-4。 |
| D 表 P2-5（日上限措辞） | 已解决 | 原文已改为「收敛存储与 INSERT；超限仍访问库并唤醒」。按 env 分开计数引入了新漏洞，见新 P2-3。 |
| D 表 P3-1（保留期） | 已解决 | tasks 1.5 已改为 92 天、按 Asia/Shanghai 对齐。 |
| D 表 P3-4（scan 逐线策略） | 已解决 | spec、D2、1.3 都写了「scan 线提交非空 `subject_hash` 整事件 4xx」；D3 也补了 scan 的 `subject_kind` 为空。 |
| 新 P2-1（tasks 与版本头同步） | **部分解决** | tasks 1.5、2.3、3.2、3.3 已同步，proposal、design、tasks 的版本头已改为 v2.3。仍有残留：D5 原文「应急解锁=清理 `login_failures` **当日行**」；Migration 的 24h 判据仍是「函数平均时长未被看门狗拉长」；Risks 仍写「看门狗先报后成功完成的渲染会被误记为失败（已进偏差清单）」，和自愈方案矛盾；D4 标题标「v2.1」，tasks 1.2 却引用「D4 v2.2」。 |
| 新 P2-2（看门狗全路径） | 已解决 | 已改为 method 检查后再安装、`finally` 覆盖全部退出路径，4.1 用 fake timers 断言四条路径。405 的措辞和 once 标志冲突，见新 P3-1。 |
| P3-1（编号陈旧） | 已解决 | D6、D8、Risks、Migration 都已改为 4.3。 |
| P3-3（通道判定） | 已解决 | spec、D2、1.3 都写了「有 Authorization 即走令牌通道，忽略 Origin」。 |
| P3-5（测试行定位与授权） | **部分解决** | `X-Event-Id` 已加，4.2 和 5.2 已标授权。但 tasks 2.2「删除该测试行」没有标【需项目方授权】；D7 仍写「ts/event_id 窗口定位 + 验证后删除该行」，没有 `X-Event-Id`，也没有授权标注。 |
| P3-6（render 口径） | 已解决 | spec 的计数口径和 3.3 都已注明 `render` 含用户输入非法（4xx）。 |
| P3-7（24h 判据） | **部分解决** | 4.4 已改为「增量 ≤ 上报耗时（对部署前基线）」，design Migration 还是旧判据。 |
| P3-8（测试令牌） | 已解决 | D2 和 spec 已改为独立 env 键。tasks 1.2 的括注有歧义，见新 P3-8。 |
| P3-9（admin 细节） | **部分解决** | admin spec 和 3.2 已改为「窗口内全部失败行」，D5 仍是「当日行」。 |
| P3-10（maxDuration 与余量） | 已解决 | qr=60，wm/cmp=30，看门狗 −8s，有启动断言。 |
| P3-11（测试分支守卫） | 已解决 | spec 存储 Requirement 和 1.4 都写了：未设置或等于生产库就失败，不回退。 |
| P3-12（deadline 自愈） | **部分解决** | 已采纳，但 SQL 谓词有缺陷，见新 P1-1。 |
| 「未能验证项并入 OQ ⑦」 | 部分解决 | OQ ⑦ 原文仍只有 waitUntil 和 Fluid 两项，没有补「`lib/render` 是否包装上游中止」。这一项只出现在 Context、spec 和 4.1 里。 |

### 材料七中本轮站不住的理由

1. **P2-1「全部同步」**：D5、Migration、Risks、D7 都没跟着改（见上表）。
2. **P2-7/P2-8**：「Context 撤 M0-12」属实，但被推翻的那条「官方文档无域名声明要求」仍留在 proposal、spec 和 OQ ⑤。其中 spec 是规范性文件。
3. **P2-5**：措辞改对了。但「test 不占 prod 上限」的落法让 test 桶完全没有上限（新 P2-3）。
4. **P3-5**：材料七称「2.2/4.2/5.2 生产删行标授权」，实际 2.2 没有标。
5. **P3-12**：材料七称「偏差清单该项删除」，Risks 里仍保留着；SQL 本身也有缺陷（新 P1-1）。
6. **「OQ ⑦ 补 lib/render」**：没有落盘。

---

## 二、新发现

### P0
无。

### P1-1 deadline 自愈的 upsert 谓词没有限定「来件为 ok=true」，deadline 事件自己的重试会把它翻成成功
- **位置**：spec 渲染 Requirement「ingest 以 `ON CONFLICT (event_id) DO UPDATE SET ok=true, err_kind=NULL WHERE events.err_kind='deadline'` 修正」，D6 的同一句，以及 1.3「deadline 补发 `DO UPDATE` 修正」。
- **问题**：这个 WHERE 只看已有行，不看来件（`EXCLUDED`）。重试规则是「仅对超时/网络错误/5xx 重试 1 次」「每次尝试 2.5s」，D1 又写了「事件到达多为冷启动」。会出现这样的序列：
  1. deadline 上报第一次尝试在服务端已经提交，但客户端 2.5s 超时；
  2. 客户端重试，来件是 `ok=false, err_kind=deadline`，与已有行冲突；
  3. 已有行 `err_kind='deadline'`，WHERE 成立，这一行被改成 `ok=true`。
- **后果**：
  - 真实的 deadline 在低峰期、冷启动时会被系统性抹掉。这正是看门狗要捕获的那类错误（第一轮 P1-11）。
  - 4.4 判据「`deadline` 占比与补发修正生效」也会因此误判。
  - 「幂等去重」Scenario 只断言行数，测不出这个问题。
- **附带风险**：event_id 全局唯一。print_dock 通道没有 secret，scan 令牌随包公开，持有者拿到已知 event_id 就能跨线改写别线的行。
- **修正**：
  - 谓词改为 `WHERE events.err_kind='deadline' AND EXCLUDED.ok AND EXCLUDED.err_kind IS NULL AND events.product_line = EXCLUDED.product_line`；
  - 或者 ingest 分支处理：只有 `ok=true` 的来件走 DO UPDATE，其余走 DO NOTHING；
  - 补两条 Scenario：「deadline 事件重试到达两次，仍为 `ok=false/deadline`」「跨线同 event_id 不改写」。

### P2-1 规范文件里仍写着六-13 已撤回的结论，spec 也没有写 `addDomainList` 的义务
- **位置**：
  - proposal What Changes：「外联合规：字段捷径官方文档检索无域名声明要求〔六-13〕」；
  - spec 第二层 Requirement：「字段捷径官方文档无域名声明要求（六-13 检索）」；
  - OQ ⑤：「评审所记 `addDomainList` 属边栏插件 SDK」。
- **依据**：六-13 修正版写的是「外联域名声明机制在字段捷径服务端 SDK 中确实存在」，原推断已划线作废。spec 才是实现依据，照 spec 实现会漏掉 7.2 那一行。
- **修正**：三处都改为引用六-13 修正版。spec 第二层补一句：「SHALL 在注册代码以 `addDomainList` 声明 `admin.snapdiff.app` 并于提审申报」。

### P2-2 调用 `addDomainList` 可能启用白名单拦截，波及识别主流程
- **位置**：7.2 和 design Context 的「注册代码加 `basekit.addDomainList([…飞书域, 'admin.snapdiff.app'])` 一行」。
- **问题**：
  - 六-13 写明「SDK 自带 fetch 包装按 domainList 白名单拦截」。
  - 七-1 写明「识别 v5 走 tmp_url 直拉」，proposal 又说「不触碰…识别主流程」。
  - 如果现有识别包没调用过 `addDomainList`，新增这一行可能把白名单从「未启用」变成「仅放行列出的域」。tmp_url 实际用到的 host 族（CDN 和区域域名）只要漏列一个，解码主流程就会在部分租户上失败。
  - 「…飞书域」是个占位符。
- **修正**：
  - 7.2 先查现有注册代码。已有 `addDomainList` 就只追加；没有就先实测并枚举 tmp_url 的全部 host 族。
  - 7.3 增加识别主流程回归，用多租户、多 host 样本。

### P2-3 test 桶不设上限，伪造 localhost Origin 就能绕过日写入上限
- **位置**：spec「按线设**每日写入上限**（prod 计量）」「test 流量不占用 prod 上限」；D2「localhost Origin 派生 `env=test`」。
- **问题**：非浏览器客户端可以任意设置 Origin（材料六 P3-4 原话：「后者任何人都能伪造」）。上一轮的「单一上限」至少给灌流设了边界；本轮按 env 拆开后，test 桶完全不受限，可以无限写入，只有 92 天保留期能清掉。
- **修正**：生产 ingest 不接受 localhost Origin（本地开发连本地 ingest 和测试分支）；测试令牌和 test env 另设一个较小的日上限。

### P2-4 契约校验和断言没写在哪里执行，也有漂移窗口
- **位置**：D4、1.1「usage_admin 的测试套件硬断言各兄弟仓拷贝……兄弟目录缺失即失败」。
- **问题**：
  - usage_admin 单独检出时（材料六 P1-1 提到的 GitHub 镜像仓 CI），这条断言永远是红的，会诱使有人重新加回跳过。
  - 兄弟仓在 archive 之后同时改了拷贝和实现，本仓测试仍然是绿的，要等到下一次有人跑 usage_admin 套件才会暴露。
- **修正**：
  - 明确这是一个命名套件（如 `test:contract`），必须在家族 monorepo 检出下执行，写进门控 3 的命令清单；
  - 兄弟仓修改档位拷贝时，提交前钩子或 checklist 必须跑这套断言；
  - 镜像仓 CI 若存在，用拉取兄弟目录的检出方式运行，不靠跳过。

### P3
1. **once 标志与补发语义互相矛盾**：
   - spec 写「共享 once 标志」，又要求「deadline 已报后……完成路径补发」。按字面实现，once 标志会把补发拦掉。
   - 看门狗在 method 检查**之后**才安装，所以「405 早退必须清除定时器并 settle 看门狗 promise」没有作用对象。
   - 「`ok=true` 携带 err_kind 剥弃（deadline 补发更新除外）」里的「除外」没有对象，补发本身不带 err_kind。
   - 「残余窗口极小」说过头了：补发共享函数超时（六-7「share the function's timeout」）。渲染完成时间落在 (max−8, max) 内时，越晚完成，补发越可能被取消，并不是「极小」。
2. **design 残留**（同上表 P2-1、P3-7、P3-9）：D5「当日行」、Migration 判据、Risks「误记」、D7 窗口定位、D4 标题与 tasks 1.2 版本号不一致。
3. **tasks 2.2** 生产库删行（即使是 env=test 行）没有标【需项目方授权】。
4. **`X-Event-Id` 会被 24h immutable 边缘缓存一起缓存**：缓存命中时返回的是旧 event_id，测试方可能按这个头删掉别人的行。应要求测试 URL 用唯一的 `data` 哨兵（qr）或唯一组合，删行前同时核对 ts 窗口和档位组合。
5. **tasks 5.2 仍按 ts 窗口删行**，可能误删真实的 visit 行。beacon 的 event_id 由前端生成，可以从 DevTools 请求体读到，应按 event_id 精确定位。
6. **「同事务递增 counters」在 HTTP 驱动下的写法要写明**：`@neondatabase/serverless` 的 HTTP 模式只支持非交互式事务，「递增 → 判上限 → 插入」应写成单条 CTE 语句。否则实现成两次往返，会有超额竞态，还会多一次往返。
7. **scan beacon 没有超时和失败隔离约束**：spec 第二层只约束了字段。在 execute 里同步 await，会把 ingest 冷启动的数秒叠加到捷径执行时长上。应补：短超时、不重试、吞错、不影响返回值，并加单测。
8. **tasks 1.2** 的「`_TEST`〔支持逗号分隔双值轮换〕」括注，可以读成测试令牌也参与轮换，和 D2「不参与逗号轮换」冲突。
9. **Neon 测试分支的派生来源**：如果从生产分支派生，会带入生产数据（`subject_hash`、`login_failures.ip_hash`）。建议用 schema-only 分支或空的根分支，同时在测试前后按原则 7 清空。

---

## 结论

**未清零：0 P0 / 1 P1**。这个 P1 是本轮修补 P3-12 引入的 deadline 自愈 upsert 谓词缺陷，改一个谓词、补两条 Scenario 即可收口。另有 6 条部分解决：外联依据（同源 3 条合并计）、P2-1、P3-5、P3-7、P3-9、P3-12。新增 4×P2、9×P3。

## 未能验证项

1. `lib/render` 是否把上游 AbortError 包装成 `RenderError`（材料十没有提供 `lib/render`）。
2. 字段捷径在没有调用 `addDomainList` 时，SDK fetch 是全部放行还是全部拦截；生产沙箱的 `context.fetch` 是否经过白名单包装；现有识别捷径的注册代码里是否已经有 `addDomainList`。
3. 客户端中止后，Vercel 上的 ingest 请求在服务端是否仍会完成提交。这决定新 P1-1 的触发频率，但不影响修正的必要性。
4. 经 Marketplace 安装的 Neon，额度按项目、组织还是安装计量（OQ ⑥）。
5. `waitUntil` 在 `(req,res)` 风格 handler 下是否生效，以及补发能否在函数超时前完成（OQ ⑦）。
6. maxDuration 是否把冷启动初始化时间算进去。
7. print_dock 是否属于边栏插件、是否有独立 listing（目前只有 design Context 的断言）。
8. Hobby 档能否取到部署前的函数时长基线（CLI 只有 30 分钟窗口）。
9. 在 Vercel 上 `x-forwarded-for` 能否作为锁定依据（OQ ⑫）。
10. 修改 env 后需重新部署才生效，以及生效时延（依赖 4.3 实证）。
11. tenantKey 的熵与格式（OQ ④）。
12. Neon 是否支持 schema-only 分支或空根分支。
====材料六>>>>

## 材料七：第二轮处置表

<<<<材料七
# 第五轮定点确认处置表（2026-12-21）

评审方同前四轮（Claude Opus 5.5 High 单次调用）。结论：**未清零——0 P0 / 1 P1（新，为上一轮 P3-12 自愈方案的谓词缺陷）** + 6 部分解决 + 4×P2 + 9×P3。全部并入 v2.4：

| 发现 | 判定 | 处置（v2.4 落点） |
|---|---|---|
| **P1-1 deadline 自愈 upsert 谓词缺陷**（不看来件，deadline 自身重试会把真实错误翻成成功；跨线同 event_id 可改写） | 成立 | 谓词改 `WHERE events.err_kind='deadline' AND EXCLUDED.ok AND EXCLUDED.err_kind IS NULL AND events.product_line = EXCLUDED.product_line`；补两条 Scenario（deadline 重试不自翻 / 跨线不改写） |
| P2-1 六-13 已撤回结论残留（proposal/spec/OQ⑤） | 成立 | 三处改引六-13 修正版；spec 第二层补 SHALL「注册代码以 addDomainList 声明 admin.snapdiff.app 并提审申报」 |
| P2-2 addDomainList 可能波及识别主流程 | 成立 | 7.2 先查现有注册代码（已有则只追加、无则实测枚举 tmp_url host 族）；7.3 补识别主流程多租户多 host 回归 |
| P2-3 test 桶无上限可被 localhost Origin 绕过 | 成立 | 生产 ingest 不接受 localhost Origin（本地开发连本地 ingest+测试分支）；test 上限另设较小值，prod/test 各自计量 |
| P2-4 契约断言执行环境未定义 | 成立 | 命名套件 `test:contract`，须家族 monorepo 检出执行、进门控 3 命令清单；兄弟仓改拷贝提交前必跑；镜像仓 CI 以拉取检出方式运行不靠跳过 |
| P3-1 once 与补发矛盾/405 无作用对象/「除外」无对象/「残余极小」过头 | 采纳 | once 只约束正常上报路径（补发为修正动作不受限）；405 在安装前无看门狗（表述改）；删「除外」括注；改「补发共享函数超时，越晚完成越可能未自愈（偏差=错误略多记）」 |
| P3-2 design 残留（D5/Migration/Risks/D7/D4 标题） | 采纳 | 五处逐一回填 |
| P3-3 tasks 2.2 删行授权 | 采纳 | 2.2 标【生产删行需项目方授权】 |
| P3-4 X-Event-Id 被缓存连带 | 采纳 | 测试 URL 用唯一 data 哨兵；删行前核对 ts 窗口与档位组合（4.2/D7） |
| P3-5 5.2 ts 窗口可能误删真实行 | 采纳 | 改按 event_id 精确定位（DevTools 读 beacon 请求体） |
| P3-6 counters CTE 写法 | 采纳 | 单条 CTE（HTTP 驱动仅支持非交互式事务）——递增/判限/插入一条语句（D1/spec/1.3） |
| P3-7 scan beacon 无超时约束 | 采纳 | spec 补「短超时、不重试、吞错、不影响 execute 返回值」 |
| P3-8 tasks 1.2 括注歧义 | 采纳 | 改「独立的 _TEST 键（不参与轮换）」 |
| P3-9 测试分支派生带入生产数据 | 采纳 | schema-only/空分支派生（支持性 OQ ⑬），测试前后按原则 7 清空 |
| OQ ⑦ 补 lib/render 包装项 | 采纳 | 已落 OQ ⑦ |

起草方同步修正第五轮材料七两处「说了没做」：Risks 的 deadline 误记句改为自愈表述；「偏差清单该项删除」实况=Risks 已删、spec 偏差清单保留「deadline 误记经补发自愈（残余窗口）」条目（如实呈现残余）。
====材料七>>>>

## 材料八：外部事实原文摘录（含六-11 实测原始输出、六-12 M0-12 口径）

<<<<材料八
# 外部事实原文摘录（usage_admin 方案评审依据）

抓取/执行日期：2026-12-21。来源均为官方文档（经 Context7 取自 vercel.com 原文）或本机 CLI 实际执行返回。供跨模型评审核对 design.md ADR 与 proposal 的外部论断。

## 六-1 Vercel Runtime Logs 各档保留时长

来源：https://vercel.com/docs/logs/runtime （2026-12-21 抓取）

> Runtime logs are stored with the following observability limits:
>
> | Plan                                   | Retention time  |
> | -------------------------------------- | --------------- |
> | **Hobby**                              | 1 hour of logs  |
> | **Pro**                                | 1 day of logs   |
> | **Pro** with Observability Plus        | 30 days of logs |
> | **Enterprise**                         | 3 days of logs  |
> | **Enterprise** with Observability Plus | 30 days of logs |

## 六-2 Observability 回看窗口（无 Plus 时）

来源：https://vercel.com/docs/functions/usage-and-pricing （2026-12-21 抓取）

> Choose two periods of equal length within your project's Observability retention window. Without Observability Plus, you can look back 12 hours on Hobby, 1 day on Pro, or 3 days on Enterprise. With Observability Plus, you can look back 30 days and compare the same hours a week apart.

## 六-3 metrics CLI 超过 30 分钟需要 Plus（本机 CLI 实际返回）

来源：本机 `vercel metrics vercel.function_invocation.count --since 24h --project qr-render-api --scope gumu1`（Vercel CLI 64.2.0，2026-12-21 执行）

```json
{
  "error": {
    "code": "payment_required",
    "message": "Observability Plus is required for function invocations that start more than 30 minutes ago.",
    "hint": "Observability Plus is available on Pro and Enterprise. Upgrade with `vercel buy pro --scope gumu1`. The add-on cannot be purchased on Hobby.",
    "retryable": false,
    "userActionRequired": true,
    "scope": "gumu1"
  }
}
```

同日实测 `vercel logs --deployment … --since 1h` 返回：`"message":"The requested time range is outside the available retention.","hint":"Use a later --since, or omit it to search the last 30m."`（Hobby 档 runtime 日志 CLI 实测仅 30 分钟可查）

## 六-4 Vercel Blob 并发写需 ETag 条件写

来源：https://vercel.com/docs/vercel-blob 与 https://vercel.com/docs/vercel-blob/using-blob-sdk （2026-12-21 抓取）

> Use when multiple processes may update the same blob concurrently. Pass the ETag from a previous head request as ifMatch; the write only succeeds if the blob is unchanged, otherwise BlobPreconditionFailedError is thrown.

> ### Conditional writes
> Use conditional writes when multiple processes or users may update the same blob concurrently, such as shared configuration files or collaborative documents.

SDK `put` 参数表节选（原文表格）：`access`、`addRandomSuffix`、`allowOverwrite`、`cacheControlMaxAge`、`ttlDays`（1–730 天，到期自动删除）、`contentType`、`ifMatch`（"An ETag value. The operation only succeeds if the blob's current ETag matches this value. Use this for conditional writes to prevent overwriting changes made by others. Throws BlobPreconditionFailedError if the ETag doesn't match."）等；**参数表中无原子 append 语义的参数**。

## 六-5 Vercel Postgres 已并入 Neon（Marketplace）

来源：https://vercel.com/docs/postgres （2026-12-21 抓取）

> **Note:** Vercel Postgres is no longer available. If you had an existing Vercel Postgres database, we automatically moved it to [Neon](https://vercel.com/marketplace/neon) in December 2024. For new projects, install a Postgres integration from the Marketplace.

## 六-6 日志导出（Drains）仅 Pro/Enterprise

来源：https://vercel.com/docs/frameworks/frontend/create-react-app 页 Observability 节（2026-12-21 抓取）

> **[Drains](/docs/drains)**: Available on Pro and Enterprise to export logs and other observability data for debugging and analysis

## 六-7 waitUntil 支持 Node 运行时（第一轮评审后补核）

来源：https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package （2026-12-21 抓取）

> Use waitUntil() in a standalone Node.js or Edge Runtime function to run a task without blocking the response. Promises passed to waitUntil() share the function's timeout and are cancelled if the function times out.

## 六-8 Vercel cron 的 CRON_SECRET 机制

来源：https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs （2026-12-21 抓取）

> Vercel sends `CRON_SECRET` as a bearer token in the `Authorization` header when it invokes the job. In your handler, reject requests if `CRON_SECRET` is missing or the header doesn't match.

## 六-9 函数 maxDuration（Fluid 默认 300s，各档一致）

来源：https://vercel.com/docs/functions/configuring-functions/duration （2026-12-21 抓取）

> The default duration for Node.js, Bun, and Python functions with Fluid compute is 300 seconds on every plan. Vercel enables Fluid compute by default. If a function reaches its limit before it responds, Vercel returns 504 FUNCTION_INVOCATION_TIMEOUT.

## 六-10 Neon Free 挂起阈值 5 分钟且不可关闭

来源：https://neon.com/docs/introduction/plans （2026-12-21 抓取）

> Scale to zero — Suspends computes after inactivity. **Free**: 5 min inactivity; cannot disable

同页（neon.com/docs/guides/benchmarking-latency）：> Databases on the Free plan suspend after 5 minutes of inactivity. Paid plans allow you to disable the auto-suspend timeout to eliminate cold starts entirely.

## 六-11 runtime 日志 requestPath 不含查询串（本机原始输出）

来源：`vercel logs --deployment qr-render-api.vercel.app --scope gumu1 --project qr-render-api`（Vercel CLI 64.2.0，2026-12-21 执行，JSON 行节选）

```json
{"type":"log","data":{"timestamp":"2026-12-21T10:07:22.368Z","projectId":"prj_0gBARpXNHGFpTAEgkYFYN6Vqu3Xt","requestId":"wsj2t-1797847641691-dfe3dafb6c57","deploymentId":"dpl_5Z8KsitroExTdAvCpdpRSm9rZXaW","domain":"qr.snapdiff.app","environment":"production","requestPath":"/api/code","requestMethod":"GET","source":"function","region":"sin1","runtime":"nodejs24.x","level":"error","message":"(node:7) [DEP0169] DeprecationWarning: `url.parse()` behavior is not standardized...","stream":"stderr","truncated":false}}
```

`requestPath:"/api/code"` 为完整字段落档：平台日志不含 `?data=...` 查询串。区域字段同时实证 qr 函数区域为 `sin1`、runtime `nodejs24.x`。

## 六-12 飞书插件外联域名的官方口径（兄弟项目既定核对结论）

来源：feishu_split_merge CLAUDE.md §5（M0-12，2026-12-14 核对本地官方开发指南《多维表格 - 边栏插件 - 开发指南.docx》）

> 插件因此不是「零外部请求」，审核对申报域名的要求已在 **M0-12** 核对本地官方开发指南（不限 HTTPS 合法域名、红线仅禁外发表格数据），最终以公开提审实检为准。

即：官方指南不限制插件/捷径外联的域名白名单，红线仅禁外发表格数据；匿名用量上报（不含表格内容）方向与其一致，最终以提审实检为准。

## 六-13 字段捷径外联域名声明：SDK 实测含 addDomainList 机制（第四轮评审后修正）

来源：本机 `feishu_qr_shortcut/node_modules/@lark-opdev/block-basekit-server-api/dist/`（2026-12-21 直接检索）

- `dist/index.d.ts:690`：`addDomainList(domainList: string[]): void;`（basekit API）
- `dist/index.js`：SDK 自带 fetch 包装按 domainList 白名单拦截，拒绝时抛 `"... is not in request whitelist, please config the domainList"`

~~初版此节据官方文档采集文本 grep 零命中得出「无域名声明要求」——**该推断过度**（自采文本没找到 ≠ 没有要求），第四轮评审以其对 SDK 的记忆反驳，经本地 dist 实测评审方正确。~~ 现结论：**外联域名声明机制在字段捷径服务端 SDK 中确实存在**；生产沙箱的 `context.fetch` 是否强制白名单未实证（本会话已实证的生产外联仅为飞书域名 tmp_url）。处置：第二层 scan beacon 在捷径注册代码加 `basekit.addDomainList([…飞书域, 'admin.snapdiff.app'])`（一行，不增模块数），调试助手实测外联，提审时申报；最终以提审实检为准。
====材料八>>>>

## 材料九：既定事实机械截取

<<<<材料九
### 七-1 CONTEXT.md 第 21 行（官方 faas.md 捷径 context 字段表，2026-10 记录）
L21:   4. **生产 context 无 token/baseToken/baseURL**（官方 faas.md context 字段表仅有 fetch/baseSignature/baseID/logID/tableID/packID/tenantKey/timeZone/baseOwnerID；baseID 是数字内部 id「无法定位具体表格」）。2026-10-12 云端全行 1254500 事故根因：context.token 为空走 no_credential。**附件输出正确架构（2026-10-15 v4 定稿）**：官方 faas.md「返回附件字段」= attachment/url 的 content 给「公共资源直链」，平台服务端拉取转存——沙箱不生成不上传，图片由自有渲染服务 qr-render-api（`qr.snapdiff.app`，Vercel）即时出图，零凭据零授权零贴链接。v3 凭据注入架构（feishu_user OAuth + 粘贴链接提取 app_token）已废弃：配置重，且个人开发者模式下授权「关联失败」根因未查。水印 v5 同构（wm-render-api 拉源图 tmp_url 加水印）；识别 v5 走 tmp_url 直拉（附件运行时形态自带该直链，faas.md 附件字段字段表）

### 七-2 CONTEXT.md 第 24 行（捷径生产沙箱日志查询限制）
L24:   6. 云端执行日志查询：字段捷径开发助手，参数（捷径id，tableID），限制 6h 内 500 条，console.log 输出可查（debugLog 带 logID）

### 七-3 feishu_split_merge/CLAUDE.md 命中行（使用统计上报内容、存储组合、计量口径）
L14: - **前端**：5 个飞书多维表格插件（合并、三个拆分、批量删除），**React + 轻量标准组件库**（M0-11 已淘汰 UIBuilder），hash 路由，i18n 中英日。手动模式（一次性合并、三个拆分、批量删除手动模式）在浏览器里直接读写多维表格，表格数据不出浏览器；参数模式（合并参数模式、「拆分多行」自动化模式、批量删除自动化模式——2026-12-14 M-1 源码实测确认批量删除亦含自动化）由插件生成参数、服务端执行；「最近的执行」页携带服务端验有效授权码签发的「任务管理凭据」向服务端查询、下发终止（PRD 第 5 节 D-2，M0-01③ 定案，90 天过期、支持同表最多 5 枚并存与一键重置）。插件向我们自己的服务端上报使用统计（项目方 2026-12-11 确认），内容只有事件类型、计数和归属标识（`SHA-256(baseId)`）的哈希；除飞书接口和这个自有服务端之外，插件不请求别的域名。
L15: - **服务端**：纯 Node.js 接口服务（**Hono + Nitro + `workflow >= 5.0.0`**，无 Next.js），部署在现有 Vercel Hobby 团队、香港区域 `hkg1`，后面根据情况切 Pro（切 Pro 时可评估为本项目单建独立 Pro 团队恢复物理隔离）；以薄封装原生 `fetch` 直连 `https://base-api.feishu.cn`（支持 20 QPS `POST /records/search`，M0-07 定案）；承接合并、拆分多行、批量删除三者的自动化模式、查询/终止与使用统计上报；超长任务用 Vercel Workflows（锁定 `>= 5.0.0` + `region: 'hkg1'` + `experimental_retention: 0` + `maxRetries = 0`）；外部存储组合 Neon Postgres（AWS 新加坡 `aws-ap-southeast-1`）+ Upstash Redis（亚太新加坡 `ap-southeast-1`）+ Cloudflare R2（`APAC` Location Hint，官方定位为尽力而为、非保证的亚太区域提示；主动 `DeleteObject` + 1 天生命周期兜底，M0-10，Day 1 `$0`）。
L42: - 所有企业共用一套服务端。限额、计量、隔离都按「归属标识」算，由服务端从请求本体解析并正式按「目标多维表格（`app_token`）」一级计量（M0-05 实测无企业级 `tenant_key`、两端 `SHA-256` 100% 一致）。

### 七-4 家族根 CLAUDE.md「目录与项目归属规则」整节（2026-12-21 项目方确认）
L20: ## 目录与项目归属规则（2026-12-21 项目方确认）
L21: 
L22: 1. **一个独立产品/系统 = 一个一级子目录**，自带 CLAUDE.md（AGENTS.md 软链），形态声明写各自首部（全体系 B端）
L23: 2. **OpenSpec root 跟项目走，不建在家族层**：需要完整 B端闭环的项目才建自己的 `openspec/`（split_merge、usage_admin 为先例）
L24: 3. **跨仓库 change 归「拥有这套系统」的项目**：其他仓库的配套插桩（以新增业务源码模块为主、≤2 个模块文件，行级接线与测试文档不计入）按轻量任务实施、不建 openspec，由该 change 的 tasks 索引
L25: 4. **本文件懒拆分瘦身**：产品细节在各产品实际动到时迁移至其目录 CLAUDE.md；下方 QR 线细节为待迁移内容，迁移前仍然有效
====材料九>>>>

## 材料十：渲染服务入口源码现状

<<<<材料十
### qr-render-api/api/code.ts
```typescript
// Vercel Node 函数：GET /api/code -> 码图 PNG
// 飞书字段捷径 attachment/url 的数据源（官方规范：content 必须是公共资源直链，
// 平台服务端 GET 本接口后转存为持久附件）。无鉴权、无状态、确定性输出
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { renderCode, RenderError } from '../lib/render';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 平台侧只会 GET；其他方法直接拒绝
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'method not allowed' });
    return;
  }
  try {
    const png = await renderCode({
      type: String(req.query.type ?? 'qr'),
      data: String(req.query.data ?? ''),
      size: String(req.query.size ?? '400'),
      ec: String(req.query.ec ?? 'M'),
    });
    res.status(200);
    res.setHeader('Content-Type', 'image/png');
    // URL 确定性（同参数恒同图）可放心缓存；平台转存后即不再依赖本 URL
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    res.send(png);
  } catch (e) {
    if (e instanceof RenderError) {
      res.status(e.status).json({ error: e.message });
    } else {
      res.status(500).json({ error: 'render failed' });
    }
  }
}
```

### wm-render-api/api/watermark.ts
```typescript
// Vercel Node 函数：GET /api/watermark -> 加水印后的图片（PNG/JPG，保留源格式）
// 飞书水印捷径 attachment/url 的数据源：平台服务端 GET 本接口后转存为持久附件。
// 源图来自飞书附件 tmp_url 签名直链（仅飞书系域名白名单），瞬时处理、不落盘
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { renderWatermark, RenderError } from '../lib/render';

// 图片拉取+解码+渲染+编码，放宽到 30s（hobby fluid 上限内）
export const maxDuration = 30;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'method not allowed' });
    return;
  }
  try {
    const out = await renderWatermark({
      src: String(req.query.src ?? ''),
      type: String(req.query.type ?? 'text'),
      text: String(req.query.text ?? ''),
      pos: String(req.query.pos ?? 'br'),
      size: String(req.query.size ?? 'm'),
      color: String(req.query.color ?? 'white'),
      opacity: String(req.query.opacity ?? '70'),
    });
    res.status(200);
    res.setHeader('Content-Type', out.mime);
    // URL 确定性（同参数恒同图）可放心缓存；平台转存后即不再依赖本 URL
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    res.send(out.buffer);
  } catch (e) {
    if (e instanceof RenderError) {
      res.status(e.status).json({ error: e.message });
    } else {
      res.status(500).json({ error: 'render failed' });
    }
  }
}
```

### compress-render-api/api/compress.ts
```typescript
// Vercel Node 函数：GET /api/compress -> 压缩图或原样回源（PNG/JPG）
// 飞书压缩捷径 attachment/url 的数据源：平台服务端 GET 本接口后转存为持久附件。
// 源图来自飞书附件 tmp_url 签名直链（仅飞书系域名白名单），瞬时处理、不落盘
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { compressImage, RenderError } from '../lib/render';

// 图片拉取+解码+压缩+编码，放宽到 30s（hobby fluid 上限内，水印服务同款）
export const maxDuration = 30;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'method not allowed' });
    return;
  }
  try {
    const out = await compressImage({
      src: String(req.query.src ?? ''),
      edge: String(req.query.edge ?? '1920'),
      q: String(req.query.q ?? '75'),
      fmt: String(req.query.fmt ?? 'keep'),
    });
    res.status(200);
    res.setHeader('Content-Type', out.mime);
    // URL 确定性（同参数恒同输出：tmp_url 字节固定 + 参数纯函数）可放心缓存；平台转存后即不再依赖本 URL
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    res.send(out.buffer);
  } catch (e) {
    if (e instanceof RenderError) {
      res.status(e.status).json({ error: e.message });
    } else {
      res.status(500).json({ error: 'compress failed' });
    }
  }
}
```
====材料十>>>>
