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

> v2.1（2026-12-21）：并入第二轮清零复核 8×P1 / 8×P2 处置。v1→v2 见第一轮处置表。

## Why

已上架的四条产品线（二维码/水印/压缩捷径、print_dock）全线零埋点，Vercel Hobby 平台侧的可查窗口——metrics 30 分钟（CLI 实测）、runtime 日志 1 小时、Observability 回看 12 小时（官方文档）——均无法回答「最近有没有人用、哪些租户在用、用量趋势」。管理后台与用量统计是 B端 体系的标配部件；split_merge 将来经其自有服务端转发**运营统计副本**复用本管道，其限额与计量（usage_metered）以自有库为准、不以本管道为依据。

## What Changes

- 新建 usage_admin 系统（本仓库）：事件摄取端点（ingest，整事件封闭 schema 校验+越界值剥离）+ **独立 Neon Postgres 项目**（Vercel Marketplace，与 split_merge 实例隔离）+ 管理后台站点（`admin.snapdiff.app`，自建鉴权）
- 统一事件 schema：`product_line` 白名单 qr / wm / cmp / print_dock / scan / split_merge（split_merge 线 v1 仅预留令牌键位、不下发、不启用）；归属字段 `subject_kind`（由 ingest 按 product_line 派生）+ `subject_hash`（16 位小写十六进制假名）；幂等键 `event_id`（渲染侧生成，库内唯一约束防重试重复）
- **不落内容原文及其可还原衍生物，亦不持久化请求头**（IP/UA/Referer/Cookie）：qr `data`、wm `text` 与源图签名 `tmp_url` 一律不存，v1 无内容哈希字段
- **第一层插桩（无需飞书代码审核，Vercel 部署即生效；上线前置 listing 合规文案经审核）**：三个渲染服务（qr/wm/cmp）经 `waitUntil` 在响应写出后上报（含看门狗定时器补慢渲染/截断盲区、`tk` 参数读取与透传为第二层预留）；print_dock 前端加匿名 beacon（无后端改动）
- **第二层插桩（随下一轮捷径提审；提审动作需项目方授权，不自动执行）**：三个写图捷径的渲染 URL 附加 `tk=SHA-256(pepper+tenantKey)` 前 16 位小写 hex（假名化非匿名，原文不出沙箱）；识别捷径（scan）经令牌通道发送匿名 beacon（外联合规：字段捷径官方文档检索无域名声明要求〔六-13〕，实施前调试助手实测、提审实检兜底）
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

系统 SHALL 提供 HTTP 摄取端点（ingest）：**顶层字段**白名单（`event_id`、`product_line`、`action`、`ok`、`err_kind`、`params`、`subject_hash`）之外一律 4xx 拒收（`ts`、`env`、`subject_kind` 由服务端生成或派生，客户端提交即拒）；`product_line` MUST 与所持令牌的线一致（令牌即线身份，跨线 4xx；浏览器通道仅允许 `print_dock`）；`action` 按线枚举（qr/wm/cmp：`render`；print_dock：`visit`/`receipt_preview`/`word_merge`/`word_writeback`；scan：`decode`）；`event_id` MUST 匹配 16 位小写十六进制（三类生成端统一），非法整事件 4xx；`params` 按线键与档位值双重白名单（越界键值剥离后入库）；`err_kind` 受控枚举（`render`/`upstream_timeout`/`deadline`/`other`），非法值剥离为 `other`，`ok=true` 时携带 `err_kind` 一律剥弃；`subject_hash` MUST 匹配 16 位小写 hex（空串等同缺失，入库为空），有值非法整事件 4xx；`subject_kind` 由 ingest 仅在 `subject_hash` 非空时派生（qr/wm/cmp→`tenant_key`）；`env` 由 ingest 依通道凭据派生（测试令牌或 localhost Origin→`test`，否则 `prod`）。ingest 按线设**每日写入上限**，触顶返回 429（计数走同事务 `counters` 表递增，不额外查库），后台 SHALL 标注「当日触顶截断」。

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

### Requirement: 渲染服务响应后上报（第一层；看门狗含取消语义）

qr / wm / compress 渲染服务 SHALL 显式导出 `maxDuration`（与看门狗同一常量），经 `waitUntil` 在**响应写出之后**上报（不阻塞响应）。看门狗与完成路径**共享 once 标志与同一 `event_id`**：渲染完成时 MUST 清除定时器并 settle 看门狗 promise（调用不被拖长）；看门狗先到（函数上限 −6s）时上报 `ok=false`、`err_kind=deadline`。`event_id` 由渲染侧生成（16 位小写 hex），ingest 以唯一约束幂等（`ON CONFLICT DO NOTHING`）；上报总预算 5s（每次尝试 2.5s），仅对超时/网络错误/5xx 重试 1 次，收到 429 不重试；错误类别由调用侧判定（`RenderError`→`render`、fetch 中止（AbortError）→`upstream_timeout`、看门狗→`deadline`、其余→`other`，不取异常 message）；`tk` 查询参数取首值，仅当匹配 16 位小写 hex 时附加；上报失败 SHALL NOT 影响出图主链路。事件语义为「成功记录的调用数」。

#### Scenario: 响应先于上报写出
- **WHEN** 一次出图请求完成（ingest 人为延迟 3 秒）
- **THEN** 图片响应结束早于上报发起（可断言），事件最终落库

#### Scenario: 上报失败不影响出图
- **WHEN** ingest 端点不可达或超时（总预算 5 秒含 1 次重试）
- **THEN** 图片响应早已正常返回，渲染函数无异常抛出

#### Scenario: 幂等去重
- **WHEN** 同一 `event_id` 因超时重试到达两次
- **THEN** 库内仅一行，计数不重复

#### Scenario: 看门狗触发与取消（可断言）
- **WHEN** 渲染在时限内正常完成
- **THEN** 定时器被清除、看门狗 promise 已 settle（无挂起定时器，调用时长不被拉长），事件为 `ok=true`；当渲染临近上限未完成时，看门狗上报 `ok=false`、`err_kind=deadline`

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

第二层版本中，三个写图捷径 SHALL 在拼渲染 URL 时附加 `tk`（`SHA-256(pepper+tenantKey)` 前 16 位**小写** hex；pepper 随捷径包公开，`subject_hash` 为**假名化**而非匿名——任何持有包者可对已知 tenantKey 比对识别，该边界照抄后台口径对外呈现）；识别捷径（scan）SHALL 经服务器令牌通道发送匿名 beacon（product_line=scan + action + ok，**不含 `subject_hash`**；外联合规：字段捷径官方文档无域名声明要求（六-13 检索），实施前经调试助手实测外联，最终以提审实检为准）。URL `tk` 缺失或空串时渲染侧不发键，事件 `subject_hash` 为空照常入库。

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

系统 SHALL 以「成功记录的调用数」为事件唯一口径，SHALL NOT 将本管道数据作为限额或计费依据；后台 SHALL 标注双向偏差清单：边缘缓存致重复渲染少记（qr 确定性 URL 命中多，wm/cmp 带签名 tmp_url 命中少）、第二层 `tk` 拆分缓存键致台阶跳变、幂等重试残余重复、schema 漂移剥离、`/api/track` 被广告拦截致 beacon 少记、**临近超时（deadline）后实际成功被记为失败**、函数被 kill/OOM 不可观测、Neon 冷启动丢失、伪造注入与平台重试多记、**按线日上限触顶截断**；已捕获错误率 SHALL 标注「含临近超时（deadline），不含被 kill/OOM」；日桶与保留期边界按 Asia/Shanghai；识别捷径在第二层上线前 SHALL 标注为盲区。

#### Scenario: 口径标注存在
- **WHEN** 打开后台任一用量视图
- **THEN** 界面呈现上述偏差与口径说明，无需查看文档即可知计数非精确值、且非计费口径

### Requirement: 存储与聚合查询

系统 SHALL 将事件持久化于**独立** Neon Postgres 项目（`@neondatabase/serverless` HTTP 驱动；函数区 sin1、库区 aws-ap-southeast-1 同新加坡），`event_id` 唯一约束，`counters` 表记录各线当日写入量（上限判定不额外查库）；SHALL 提供按 `product_line` × 时间桶（时/日，Asia/Shanghai；周视图由日桶在前端聚合）的聚合查询，聚合承诺范围 SHALL 为近 90 天；原始事件保留 **92 天**（按上海日对齐滚动删除，保证任意时刻近 90 个完整日桶可查），超期由受 `CRON_SECRET` 保护的每日任务删除（`login_failures` 保留 24h 一并清）。集成与哨兵测试 SHALL 使用独立测试分支（`DATABASE_URL_TEST`），清理只作用于测试分支。生产验证流量 SHALL 以「低峰时段 + ts/event_id 窗口定位 + 验证后删除该行」方式落 prod 桶，不使用切换令牌窗口。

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

admin.snapdiff.app MUST 要求鉴权后才能访问任何数据视图与聚合 API；凭据 SHALL 经环境变量注入（固定管理员用户名、高熵密码〔≥20 位随机，启动时校验〕、会话 HMAC 签名密钥），不得硬编码；登录失败锁定 SHALL 落库并保留 24h（IP 以 SHA-256 前 16 位小写 hex 假名存储；按 IP 假名 × **固定管理员账号**二元组计数，5 次/10 分钟）；另设全局失败速率上限（20 次/小时，触发全局冷却 **30 分钟**），应急解锁=清理 `login_failures` 当日行的运维步骤（实施手册记载）；未认证访问 SHALL 被拒绝且响应体不含任何事件字段。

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

> v2.2（2026-12-21）：按第三轮定点确认修补（0 P0 / 1 P1：看门狗定时器取消；6 部分解决 + 11×P2 + 11×P3）。第三轮处置见 `docs/reviews/round3-dispositions-20261221.md`。前两轮处置见 round1/round2-dispositions。动机见 proposal.md Why。

## Context

四条产品线现状：qr/wm/cmp 为 Vercel Node 函数（GET handler，出图带 `Cache-Control: public, max-age=86400, immutable`；wm/cmp 自设 `maxDuration=30`，qr 未导出——Fluid 下默认 300s，**实施首验 Fluid 是否开启**）；print_dock 为纯静态 Vite React 站；四个捷径跑飞书沙箱（context 含 `tenantKey` 等，官方 faas.md 字段表，CONTEXT.md:21；识别捷径生产实证的是**飞书域名**外联，非飞书域外联未实证——外联合规依据 M0-12 官方口径「不限域名、红线仅禁外发表格数据」，最终以提审实检为准）。Vercel Hobby 平台可查窗口：metrics 30 分钟（CLI 实测）、runtime 日志 1 小时、Observability 12 小时（官方）。已核实平台能力（官方文档，摘录见 `docs/reviews/external-facts-20261221.md`）：`@vercel/functions` 的 `waitUntil` 支持 Node 运行时且不阻塞响应（共享函数超时，**在 `(req,res)` 风格 `@vercel/node` handler 下实施首验**）；Vercel cron 以 `Authorization: Bearer $CRON_SECRET` 调用任务端点；Neon Free 挂起阈值 5 分钟不可关闭；Node 函数 Fluid 默认 maxDuration 300s；runtime 日志 `requestPath` 不含查询串（CLI 原始输出存档）。目录归属规则（2026-12-21 家族层确认，根 CLAUDE.md）：本仓库拥有管道/存储/后台，其余仓库做插桩（以新增业务源码模块为主、≤2 个模块文件，行级接线与测试不计入）。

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
- **写入上限（第三轮 P2-5）**：ingest 按线每日写入上限（初始 10000/线/日，实施期按真实流量调），超限 429；判定走 `counters` 表同事务 upsert 递增（`INSERT … ON CONFLICT (line, day) DO UPDATE SET n=n+1 RETURNING n`），不额外查库；触顶标记由后台读取 counters 呈现「当日触顶截断」。
- **已知代价（官方核实）**：Neon Free 5 分钟不活动即挂起且不可关闭——事件到达多为冷启动（对策见 D6 预算/重试/幂等设计）。

### D2 ingest 双通道与请求纪律

- **服务器令牌通道**（qr/wm/cmp/scan）：各线独立 Bearer Token（ingest 侧 env `INGEST_TOKEN_QR/WM/CMP/SCAN`），**令牌即线身份**——`product_line` 必须与令牌线一致，跨线 4xx；令牌值支持逗号分隔双值（新旧并存平滑轮换，第三轮 P3-9；scan 线轮换伴随包发布，旧包在旧令牌下线后事件丢失的约束如实写进轮换说明）。**测试令牌**为同一线的第二取值（env `INGEST_TOKEN_QR_TEST` 等）：持测试令牌的事件由 ingest 派生 `env=test`（仅本地与集成测试使用；生产真表验证不用切换窗口法，见 D7/Migration）。split_merge 线 v1 仅预留键位不下发。
- **浏览器 Origin 通道**（print_dock）：无 secret 可藏 → Origin 白名单（`print-dock.snapdiff.app` + localhost）+ 解析前原始字节 ≤2KB 检查（双通道一致）+ `sendBeacon` text/plain（服务端显式 `JSON.parse`）；该通道携带 `subject_hash` 或客户端 `env`/`ts`/`subject_kind` 一律 4xx；localhost Origin 派生 `env=test`。
- **`env` 派生（第二轮 P1-4）**：只由 ingest 依通道凭据/来源判定，客户端不可自报；Vercel Preview 部署默认停报（渲染仓 `USAGE_TELEMETRY` 仅在 production 环境配置为 on）。
- **请求纪律**：错误响应与服务器日志一律不回显请求体、不记录 Cookie/IP/UA/Referer 头（含哨兵实测）。

### D3 主体假名：捷径侧加盐哈希，原文不出沙箱；口径如实为「假名化」

`tk = SHA-256(pepper + tenantKey)` 前 16 位**小写** hex，pepper 内置于捷径包——**pepper 随包公开**，故 `subject_hash` 是假名化（任何持有包者可对已知 tenantKey 比对识别），不是匿名；后台不提供反识别工具，对外文案**照抄本边界句**（OQ ④ tenantKey 熵核实前不得写「不可反推」，第三轮 P2-9）。**不在渲染 URL 上送 tenantKey 原文**（渲染 URL 会持久化进用户表格）。传输层字段名统一：URL 参数 `tk` → 渲染服务读 `req.query.tk`（取首值）→ 事件字段 `subject_hash`；ingest 层只认 `subject_hash`，**空串等同缺失**（入库为空），非 16 位小写 hex 的有值提交→整事件 4xx（渲染侧已先行过滤，非法值只可能来自伪造通道）。「双端对齐」测试=捷径产出格式与 ingest 校验规则一致（同一份格式常量），ingest 不计算哈希。`subject_kind` 由 ingest 仅在 `subject_hash` 非空时派生（qr/wm/cmp→`tenant_key`；scan beacon 不含 `subject_hash`，`subject_kind` 为空；`base_id` 为 split_merge 预留），客户端不可提交。split_merge 将来经其自有服务端转发（其插件禁直连 admin 域），`base_id` 线哈希截断格式 v1 不定（不启用）。

### D4 事件 schema（v2.1）

表 `events`：`id bigserial`、`event_id text UNIQUE`（渲染侧生成，**16 位小写 hex，摄取端校验**，第三轮 P2-3）、`ts timestamptz`（服务端接收，权威）、`env text`（ingest 派生：prod|test）、`product_line text`（与令牌线绑定）、`action text`（按线枚举）、`ok boolean`、`err_kind text?`（受控枚举 **`render`/`upstream_timeout`/`deadline`/`other`**——调用侧可判定来源：`RenderError`→`render`、fetch 中止（AbortError）→`upstream_timeout`、看门狗→`deadline`、其余→`other`，禁取异常 message；非法值剥离为 `other`，`ok=true` 时携带即剥弃，第三轮 P3-3）、`params jsonb`（按线键+档位值双重白名单：qr `{type,size,ec}`、wm `{type,pos,size,color,opacity}`——不含 `text`、cmp `{edge,q,fmt}`、print_dock 无 params）、`subject_kind text?`、`subject_hash text?`、`reserved jsonb`（split_merge 形状预留，**v1 ingest 收到即拒**）。索引 `(product_line, ts)`、`(subject_hash, ts)` 部分索引 `env='prod'`。表 `counters`（line、day、n，日上限判定，第三轮 P2-5）。**v1 无内容哈希字段、无 `v` 字段**（第三轮 P2-3：无语义即从白名单删除）。校验策略：顶层结构非法/未知顶层键/客户端越权字段/格式非法→整事件 4xx；`params` 越界键值与 `err_kind` 非法值→剥离后入库。档位表与渲染/捷径两侧共享同一份常量：**权威源=usage_admin 仓 `lib/schema-constants.ts` 及其生成的 JSON 快照，渲染/捷径仓契约测试经兄弟目录相对路径直接读取该文件**（仅在家族 monorepo 检出内可跑，GitHub 镜像仓跳过；发布顺序=ingest 先上线、渲染侧后上线，第三轮 P2-4）。表 `login_failures`（ip_hash〔SHA-256 前 16 位小写 hex，第三轮 P3-10〕、账号、失败时刻，保留 24h 随每日清理）。保留期：原始事件 **92 天**、按上海日对齐滚动删除（保证近 90 个完整日桶可查，第三轮 P3-1）；聚合承诺范围=近 90 天；日桶与边界按 Asia/Shanghai。

### D5 admin 站点形态与鉴权

Vite + React SPA + `/api`（`@vercel/node`）同项目单部署（与 print_dock 同家族技术栈）。登录=**固定管理员用户名 + 高熵密码**（env `USAGE_ADMIN_USER`/`USAGE_ADMIN_PASSWORD`，密码 ≥20 位随机、启动校验）→ `__Host-` 前缀（host-only）+ HttpOnly + Secure + SameSite=Strict + HMAC 签名 cookie（env `SESSION_SECRET`），有效期 7 天；失败锁定落库（ip_hash × 固定账号 5 次/10 分钟；全局失败上限 20 次/小时，触发全局冷却 **30 分钟**；应急解锁=清理 `login_failures` 当日行，运维手册记载——防「唯一管理员被锁死」第三轮 P2-10）；聚合 API 一律 SQL 现算。残余风险如实记录：同站点子域请求会携带 `__Host-` cookie（host-only 限定仅 admin.snapdiff.app 接收），ingest 不记录 Cookie 头；状态变更接口加 Origin 校验。

### D6 渲染服务插桩（每仓 ≤2 个业务源码模块；waitUntil + 看门狗 + 幂等）

各渲染服务新增 `lib/telemetry.ts`（模块）+ handler 内行级接线（业务模块计数 ≤2；`@vercel/functions` 为新增依赖）：

- **响应后上报**：`waitUntil(report(event))`，响应结束早于上报发起（单测以注入的 mock waitUntil 断言顺序；`waitUntil` 在 `(req,res)` 风格 handler 的生效性列入实施首验，不通则退化为 `res.on('finish')` + 短预算同步触发）。
- **看门狗（含取消语义，第三轮 P1-1/P2-1）**：渲染服务**显式导出 `maxDuration`**（qr 亦导出，第三轮 P3-5），看门狗从同一常量读「上限 −6s」；看门狗与完成路径**共享 once 标志与同一 `event_id`**——渲染完成时 `clearTimeout` 并 settle 看门狗 promise（调用时长不被拉长，不烧 Fluid 时长额度）；看门狗先到才触发上报，记 `ok=false`、`err_kind=deadline`（临近函数超时，与上游拉源超时 `upstream_timeout` 分列）。qr/wm/cmp 统一安装（口径同步：已捕获错误率**含 deadline**、不含被 kill/OOM）。
- **幂等与重试（第二轮 P1-3）**：`event_id` 渲染侧生成（16 位小写 hex）；总预算 5s = 每次尝试 2.5s；仅超时/网络错误/5xx 重试 1 次；ingest 唯一约束 `ON CONFLICT DO NOTHING`；收到 429 不重试。
- **归一化（第二轮 P1-5）**：上报前按共享档位表过滤 `params`（越界键值丢弃），错误路径按「`RenderError`→`render`、AbortError→`upstream_timeout`、其余→`other`」判定（无需改 `lib/render.ts`——`RenderError` 有独立类型可判、AbortError 有 `name` 可判，第三轮勘正落实）。
- **tk 透传**：`req.query.tk` 取首值，合法才附加（D3）。
- 开关：`USAGE_TELEMETRY`（production 环境显式 on；Preview 不配置即停报）；停报回滚=改 env + **重新部署**（4.5 演练前置于扩线）。
- 单测：响应先于上报、**fake timers 断言上报后无挂起定时器且 waitUntil 收到的 promise 全部 settle**（第三轮 P1-1）、哨兵值（`data`/`src`/`text`）不出现在事件任何字段、失败不抛出、params 归一化、tk 三态。

### D7 部署、域名、区域与对账

新 Vercel 项目 `usage-admin`，**函数区域 `sin1`**（Vercel 区域名；Neon 区域名为 aws-ap-southeast-1，同新加坡），域名 `admin.snapdiff.app`（照抄项目专属 CNAME `8b5fe152724480f1.vercel-dns-017.com`，断代理直连验证——家族流程）。**域名、项目创建与 ingest 生产部署冒烟先于任何插桩部署**。保留期清理=每日 Vercel cron 调 `/api/cron/cleanup`（`CRON_SECRET` Bearer 保护，官方机制；`login_failures` 24h 一并清）。月度对账：Vercel 用量页函数调用数 vs 库行数——若用量页无项目级粒度，降级为全团队对账并在 `docs/` 记录口径。生产真表验证不用切换令牌窗口（第三轮 P2-2：会把真实流量误归 test 桶且无法定位测试行）——改「低峰时段 + ts/event_id 窗口定位 + 验证后删除该行」。

### D8 第二层、提审与合规门禁

第二层捷径改动为各仓库轻量任务，统一随下一轮「编辑已有 listing」提审，两步发布法；**提审需项目方授权**。合规文案两段式（第二轮 P1-6）：对外表述区分「**匿名统计**（第一层，不含任何身份与内容）」与「**假名化主体标识**（第二层）」——第二段**照抄 D3 边界句**（「哈希标识在捷径包公开 pepper 前提下，持有包者可对已知租户标识比对识别」，第三轮 P2-9：OQ ④ 核实前不得写「不可反推」）；内容含：渲染 URL 进边缘缓存键的既有事实、第二层新增 `tk`、平台日志不含查询串（**qr 线 2026-12-21 实测样本；wm/cmp 未复测，文案按保守表述**，第三轮 P3-8）。**门禁条件=listing 审核通过且线上可见**（非「已提交」），门禁同时挡住渲染服务插桩（组 4）与 print_dock beacon（组 5）。令牌轮换流程：渲染线=双值并存→切换→下线旧值（env 重设+重新部署，4.5 演练覆盖同类操作）；scan 线=随包发布轮替，旧包在旧令牌下线后事件丢失的约束如实写进轮换说明（第三轮 P3-5 未解决项的落点）。

## Risks / Trade-offs

- [Neon Free 冷启动丢失事件（5 分钟挂起不可关）] → 5s 预算 + 幂等重试大幅降低丢失且不重复计数；残余丢失为已知向下偏差，以「成功记录数」口径如实标注 + 月度对账观测；低峰丢失率高于高峰的密度相关性已写进口径
- [公开渲染端点可被灌伪造事件（含伪造 tk）] → tk 格式校验（16 位小写 hex）+ 通道字段隔离 + 按线日写入上限（429，触顶在后台标注）+ 运营口径非计费口径；不涉资金，残余风险接受并记录
- [伪造流消耗 Vercel 团队函数额度（独立 Neon 不消除这一层）] → 日写入上限收敛 INSERT 侧；函数调用侧依赖家族硬限额+告警+熔断；数据库与函数两层额度如实分列
- [函数超时/OOM 类错误部分不可观测] → 临近超时由看门狗覆盖（`err_kind=deadline`，含定时器取消防调用拖长）；**看门狗先报后成功完成的渲染会被误记为失败**（已进偏差清单）；入口即 OOM/被 kill 仍不可观测，口径=「已捕获错误率含 deadline、不含被 kill/OOM」
- [捷径包 token/pepper 可被逆向] → 运营口径下接受；边界（假名化非匿名）已如实标注并照抄进对外文案，合规文案两段式避免不实陈述
- [admin 单账号密码] → 数据仅为聚合与假名（无 PII）；落库锁定+全局冷却（30 分钟+应急解锁）防爆破；密码高熵下限让冷却降为兜底；全局冷却被滥用锁死管理员的残余风险记录在案
- [Hobby 单团队连带暂停] → 本服务流量极小；独立 Neon 消除数据库额度传染（以项目级计量为前提，OQ ⑥ 核实），函数额度共享由家族硬限额+告警+熔断覆盖
- [env 变更需重新部署才生效] → 回滚与演练任务写明，4.5 演练前置于扩线并实证生效时延（不依赖转述）
- [`/api/track` 可能被广告拦截] → print_dock beacon 少记为已知偏差，已进口径清单

## Migration Plan

1. 独立 Neon 项目（Marketplace；实施前核 ⑥ 计量层级）→ `usage-admin` 项目创建（函数区 sin1）+ 域名绑定 + env 配置 → ingest 部署 + 生产冒烟（测试令牌哨兵事件落 test 桶→复核→清理）→ **listing 合规文案授权提交并等待审核通过**（门禁开启条件）→ 渲染服务插桩：先 qr 上线（生产 env 配置 TELEMETRY_URL/TOKEN）→ **停报演练（4.5：回滚手段实证）** → 真表端到端（低峰 + ts/event_id 窗口定位 + 验证后删行）→ **24h 试运行**（判定：库侧 `ok=false`/`err_kind` 分布无异常、哨兵复查无原文、函数平均时长未被看门狗拉长；试运行结束时在 CLI 30 分钟窗口内对照平台调用数与库行数）→ 通过后 wm/cmp 并行插桩 → print_dock beacon → admin HTML 原型确认 → admin 实现 → 端到端复核（admin 组依赖组 1、2.1、2.2，**不依赖 2.3 审核**，与组 4/5 并行）。
2. 回滚：渲染服务 `USAGE_TELEMETRY=off` + 重新部署（单变量停报，4.5 已实证）；ingest/admin 独立项目可整站下线，不影响产品线主链路；数据库仅追加与按保留期滚动删除，无破坏性 schema 变更。
3. 第二层随下一轮提审（两步发布法）；提审前四捷径真表验证。

## Open Questions / 已知未验证（不阻塞方案，实施期核实）

① 平台转存后渲染 URL 是否留存于用户表格；② tmp_url 生命周期与签名内容（现有证据：compress handler 注释「tmp_url 字节固定」）；③ 平台拉取是否重试/发 HEAD；④ tenantKey 熵与格式（核实前对外文案不写「不可反推」）；⑤ 字段捷径外联：官方文档检索无域名声明要求（六-13），评审所记 `addDomainList` 属边栏插件 SDK——7.2 前调试助手实测外联 + 提审实检；⑥ **独立 Neon 经 Marketplace 安装后的额度/项目数计量层级（项目/组织/安装）**——1.2 前核实，组织级则 D1 隔离声明如实降级；⑦ `waitUntil` 在 `(req,res)` 风格 `@vercel/node` handler 的生效性与 Fluid 计费面（D6 实施首验，退化路径已备）；⑧ 三个渲染项目 Fluid 是否已开启（显式导出 maxDuration 后此风险收窄）；⑨ Hobby 用量页的项目级粒度（D7 对账降级路径已备）；⑩ `@vercel/node` 请求体缓冲时机（2KB 前置检查的实际作用面）；⑪ Vercel request 类日志条目与 wm/cmp 线日志是否同样不含查询串（合规文案已按保守表述）；⑫ `x-forwarded-for` 作为锁定依据的可信度（Vercel 平台注入头，实施时核实）。
====材料四>>>>

## 材料五：tasks.md（v2.1）

<<<<材料五
# Tasks

> v2.1（2026-12-21）：按第二轮清零复核修补（补 ingest 冒烟与渲染 env 配置任务、4.x 顺序修正、组 3 与组 4/5 并行、合规门禁挡组 4+5、停报演练任务、测试走 test 桶）。插桩类任务（组 4、5、7）落在兄弟仓库，按家族归属规则以轻量任务实施（新增业务源码模块为主、行级接线与测试不计入）、不建各自 openspec；实施时在各仓库独立提交。标 [P] 的任务可并行；组内依赖按序号。

## 1. usage_admin 骨架与存储

- [ ] 1.1 初始化 npm 项目：TypeScript + vitest + `@vercel/node` + `@neondatabase/serverless`；目录 `api/`、`lib/`、`site/`；共享档位常量 `lib/schema-constants.ts` + JSON 快照（供渲染仓契约测试）；回填 CLAUDE.md §2 快速命令
- [ ] 1.2 Marketplace 安装**独立** Neon 项目（**前置核实 OQ ⑥ 计量层级**：项目/组织/安装，组织级则 D1 隔离声明降级）；`schema.sql` 建 `events`（design D4 v2.2：`event_id UNIQUE`、`env`、`subject_kind/subject_hash`、无 content_hash/`v`）+ `counters`（日上限）+ `login_failures`（保留 24h）+ 索引；`.env.example`（`DATABASE_URL` + `DATABASE_URL_TEST`〔Neon 测试分支〕、`INGEST_TOKEN_QR/WM/CMP/SCAN` 及 `_TEST`〔支持逗号分隔双值轮换〕、`INGEST_TOKEN_SPLITMERGE`〔v1 不下发〕、`USAGE_ADMIN_USER`、`USAGE_ADMIN_PASSWORD`〔≥20 位随机〕、`SESSION_SECRET`、`CRON_SECRET`、按线日写入上限）
- [ ] 1.3 ingest 端点 `/api/track`：双通道（服务器令牌含测试令牌→env=test / 浏览器 Origin+localhost→test；**令牌即线身份**，product_line 跨线 4xx；2KB 原始字节前置，双通道一致）+ **整事件封闭 schema**（顶层白名单无 `v`、客户端越权字段拒、action 按线枚举、params 键+档位值校验越界剥离、`err_kind` 枚举〔非法值剥离为 `other`、`ok=true` 带即剥弃〕、`event_id`/`subject_hash` 16 位小写 hex〔`subject_hash` 空串=缺失〕、`subject_kind`/`env`/`ts` ingest 派生、`event_id` 幂等 `ON CONFLICT DO NOTHING`）+ 按线日写入上限（counters 同事务递增，超限 429）+ 哨兵值隐私测试（发送含 `PRIVACY-SENTINEL` 的 data/src/text，断言库内全字段、错误响应、日志均无该串；断言不持久化 Cookie/IP/UA/Referer）
- [ ] 1.4 聚合查询 `/api/admin/stats`：product_line × 时/日桶（Asia/Shanghai）GROUP BY、已捕获错误率、params 档位分布、活跃主体（按 `subject_kind` 分列）、`env='prod'` 过滤、当日触顶标记；集成与哨兵测试连真实 Neon **测试分支**（`DATABASE_URL_TEST`，清理只作用测试分支；原则 6 零 Mock）
- [ ] 1.5 保留期清理 `/api/cron/cleanup`：`CRON_SECRET` Bearer 校验、每日 Vercel cron 删超 90 天事件与超 24h 登录失败行；测试清理边界与未授权 401

## 2. 项目创建、域名、ingest 冒烟与合规门禁（插桩的前置）

- [ ] 2.1 Vercel 项目 `usage-admin` 创建（函数区 `sin1`）+ `admin.snapdiff.app` 绑定 + 项目专属 CNAME + 断代理直连 200（家族流程）+ env 配置核对
- [ ] 2.2 **ingest 生产部署冒烟**：生产链路 curl 测试令牌哨兵事件 → `events` 表 env=test 落行 → 哨兵全字段复查 → 删除该测试行
- [ ] 2.3 已上架 listing 合规自检清单补**两段式**口径（「匿名统计」第一层 /「假名化主体标识」第二层；含渲染 URL 进边缘缓存键既有事实、第二层 tk、runtime 日志不含查询串实测存档）——文案备好后【需项目方授权，不自动执行】按「编辑已有 listing」提交，**审核通过且线上可见**为组 4、组 5 的开工门禁

## 3. admin 站点 [P]（与组 4、组 5 并行；依赖组 1、2.1、2.2，**不依赖 2.3 审核**）

- [ ] 3.1 可交互 HTML 原型（登录 / 总览曲线 / 产品线过滤 / 档位分布 / 活跃主体空态 / 导出 / 双向偏差口径说明），B端视觉基线，**用户确认后定稿**（原则 10）
- [ ] 3.2 登录会话：固定管理员用户名+密码 POST → `__Host-`（host-only）+HttpOnly+Secure+SameSite=Strict+HMAC cookie（7 天）；失败锁定落库（IP×账号 5 次/10 分钟）+ 全局失败上限（20 次/小时冷却）；中间件守全部 `/api/admin/*`，未认证响应体不含事件字段
- [ ] 3.3 总览视图：近 1/7/30/90 天（上限 90 天，Asia/Shanghai）请求量与已捕获错误率曲线 + 双向偏差清单口径说明（缓存↓/tk 台阶/重试残余重复/schema 漂移剥离/广告拦截↓/超时终止与冷启动↓/伪造与平台重试↑；识别线第二层前为盲区；非计费口径声明）
- [ ] 3.4 产品线过滤 + 档位分布 + 活跃主体视图（含空态）+ CSV 导出
- [ ] 3.5 组件测试：过滤 / 空态 / 导出内容与过滤条件一致性 / 未登录拒显

## 4. 渲染服务插桩（合规门禁通过后；先 qr 单线试运行，通过后 wm/cmp [P]）

- [ ] 4.1 qr-render-api：**显式导出 `maxDuration`（qr 亦导出，看门狗同一常量）** + `lib/telemetry.ts`（`waitUntil` 响应后上报 + **看门狗**〔渲染完成或上限 −6s 先到，后者记 `deadline`；**once 标志 + 完成时 clearTimeout + settle 看门狗 promise**〕+ `event_id` 幂等键 + params 归一化 + err_kind 调用侧判定（`RenderError`→`render`、AbortError→`upstream_timeout`）+ `tk` 透传三态 + `USAGE_TELEMETRY` 开关）+ handler 行级接线 + 新增 `@vercel/functions` 依赖 + 单测（**实施首验 waitUntil 在 `@vercel/node` 下生效**，退化路径 `res.on('finish')` 备用；响应先于上报写出【ingest 延迟 3s 断言】；**fake timers 断言上报后无挂起定时器、waitUntil 收到的 promise 全部 settle**；哨兵值不出现在事件任何字段 / params 归一化 / fetch stub 注入断言吞错——单元边界）
- [ ] 4.2 渲染项目 Vercel 生产 env 配置（`TELEMETRY_URL`/`TELEMETRY_TOKEN`/`USAGE_TELEMETRY=on`，仅 production 环境；Preview 不配置默认停报）+ qr 部署 + 真表端到端（**打 prod 桶：低峰时段 + 唯一参数〔含时间戳 data，绕 24h 缓存〕+ ts/event_id 窗口定位测试行，验证后删除该行**；不切令牌窗口）
- [ ] 4.3 **停报演练**（回滚手段实证，前置于试运行与扩线）：qr 上演练 `USAGE_TELEMETRY=off` + 重新部署 → 断言无新事件 → 恢复（实证 env 重新部署生效时延，回滚依据）
- [ ] 4.4 **qr 24h 试运行**（独立门）：判定=库侧 `ok=false`/`err_kind` 分布无异常（含 `deadline` 占比）、哨兵复查无原文、**函数平均时长未被看门狗拉长**；试运行结束时在 CLI 30 分钟窗口内对照平台调用数与库行数（Hobby 窗口限制，不要求全程可观测）；不通过则停报回滚排查后再放行
- [ ] 4.5 [P] wm-render-api / compress-render-api 同构（重点：`text`/`src` 哨兵断言、看门狗 `deadline`）+ 各自真表端到端（同 4.2 低峰窗口法）

## 5. print_dock beacon（合规门禁通过后；浏览器通道）

- [ ] 5.1 beacon 模块（visit + 打印预览/Word 套打执行/写回三事件；`sendBeacon` text/plain；**不含 subject_hash/env/ts/subject_kind/URL/referrer/内容**；组件内行级接线不计模块数）+ 组件测试（字段白名单、触发）
- [ ] 5.2 部署后浏览器实测：访问页面 → `events` 表 visit 事件落库（低峰 ts/event_id 窗口定位，验证后删除该行）；无代理直连复核

## 6. 月度对账与观测

- [ ] 6.1 建立「月度对账」清单：Vercel 用量页函数调用数 vs `events` 库行数（若用量页无项目级粒度则降级全团队口径并记录）；首轮读数落 `docs/`

## 7. 第二层·租户粒度（随下一轮提审；四捷径仓各以新增模块为主）

- [ ] 7.1 qr/watermark/compress 三捷径：渲染 URL 附加 `tk=SHA-256(pepper+tenantKey)` 前 16 位**小写** hex（design D3）；单测：与共享格式常量一致（16 位小写 hex；缺失/空串不发键）
- [ ] 7.2 [P] 识别捷径：execute 结束匿名 beacon 经**令牌通道**（product_line=scan + action + ok，不含 subject_hash；token 内置包内，边界已声明；**官方文档检索无域名声明要求（六-13），实施前调试助手实测外联，提审实检兜底**）+ 单测
- [ ] 7.3 四包真表验证（调试助手/真表）+ `npm run pack` 打包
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
按你的要求，我没有调用任何工具，也没有读取文件。因此 /plan 要求的计划文档没有生成，下面直接给出报告。

# usage_admin 第三轮定点确认报告

## 一、逐条判定

### A. 第一轮「部分解决」的 11 条，补齐情况

| 编号 | 判定 | 依据 |
|---|---|---|
| P0-3 | 已解决 | D4/D6 已写：`event_id UNIQUE` + `ON CONFLICT DO NOTHING`；预算 2×2.5s；只对超时、网络错误、5xx 重试；对账给了降级路径（D7、⑨）。 |
| P1-2 | 已解决 | 顶层字段白名单、`action` 按线枚举、params 键与档位双重白名单、越界剥离，四项都已进入 spec 和 D4。但 `event_id`、`v` 没有格式约束，见新 P2-3。 |
| P1-3 | 已解决 | 四个缺口都有落点：SHALL NOT 计费、独立 Neon 加日上限、顶层封闭、两段式文案。日上限本身带来新问题，见新 P2-5。 |
| P1-8 | 已解决 | 固定用户名加全局冷却，两个 Scenario 都能断言。全局冷却引入了新问题，见新 P2-10。 |
| P1-9 | 部分解决 | 2.2 冒烟、4.2 env 配置已补。但组 3 标的是「依赖组 1、2」，组 2 含 2.3 的外部审核门禁，这和「与组 4、5 并行」矛盾（新 P2-7）。4.5 演练没有进 Migration。 |
| P1-10 | 已解决 | 门禁已改为「审核通过且线上可见」，同时挡住组 4 和组 5，文案已分两段。print_dock 有没有 listing 无法验证。 |
| P1-11 | 部分解决 | 看门狗已采纳，但有三处缺口：定时器取消没定义（新 P1-1）；渲染晚于看门狗完成时会被误记为失败；看门狗复用 `upstream_timeout`，违反 D4 自己写的「特指上游拉源超时」（新 P2-1）。 |
| P2-7 | 已解决 | 4.2 只在 production 配置；Preview 默认停报；print_dock 的 ingest 地址用模块常量。 |
| P2-8 | 部分解决 | 材料七说「调用侧按 RenderError 类型映射、不改 render.ts」，但材料十里只有一个 `RenderError` 类，只暴露 `status` 和 `message`，没有类型可以区分 `upstream_timeout`/`invalid_src`/`decode`/`render`。「枚举精简」也没发生，仍是 5 值。 |
| P2-11 | 部分解决 | env 已改由 ingest 派生。但材料七说「4.2/4.4/5.2 改测试令牌窗口法」，tasks 5.2 原文仍是「visit 事件落库（env=prod）」。窗口法本身有新问题（新 P2-2）。 |
| P3-5 | 未解决 | 材料七说「轮换=重设 env+重新部署……scan 线需重提审的约束如实写入」，但材料一至五都找不到轮换流程。4.5 演练的是停报，不是轮换。 |

### B. 第一轮其余 21 条

全部仍为「已解决」，v2.1 没有回退：
- P2-12 的演练任务已补成 4.5。
- P3-2 的 `Secure` 已补。
- P0-1 的保活结论成立，但看门狗接入方式带来新 P1-1。

### C. 第二轮新发现

| 编号 | 判定 | 依据 |
|---|---|---|
| P1-1 tk 空串 | 已解决 | 渲染侧「仅当存在且匹配才附加」，首值读取，补了四态。字段命名还有残余，见 P3-2。 |
| P1-2 共享 Neon | 已解决 | D1 首选独立项目；复用降级为备选，并附强制隔离措施。但「从根上消除」的前提没核实，见新 P2-6。 |
| P1-3 幂等 | 已解决 | 同 P0-3。 |
| P1-4 env 赋值 | 部分解决 | 派生规则已定。5.2 仍落 prod，和处置表说法不符；窗口法会误归档真实流量（新 P2-2）。 |
| P1-5 封闭 schema | 已解决 | 顶层、action、params 都已封闭，剥离不拒收，偏差清单含「schema 漂移剥离」。残余见新 P2-3、P2-4、P3-3。 |
| P1-6 合规文案 | 已解决 | 文案两段式，门禁、范围、「无需飞书代码审核」措辞都已改。第二段措辞有新问题（新 P2-9）。 |
| P1-7 计量措辞 | 已解决 | proposal Why、spec Purpose、计数口径（SHALL NOT）、admin 用量视图四处一致。 |
| P1-8 账号维度 | 已解决 | 同 A 表。 |
| P2-1 慢渲染截断 | 已解决 | 看门狗在上限 −6s 触发，加 5s 预算仍在 30s 内。但机制本身有新问题。 |
| P2-2 ≤2 文件 | 部分解决 | 同 A 表 P2-8。scan 外联声明可能要改代码（新 P2-8）。 |
| P2-3 任务依赖 | 部分解决 | 冒烟、env 配置、演练已补；组 3 的依赖写法仍和并行矛盾。 |
| P2-4 24h 取证 | 已解决 | 改为以库侧为主，平台侧取证分开始、结束两次。判据可测性见 P3-7。 |
| P2-5 日桶时区 | 已解决 | Asia/Shanghai 在 spec、D4、D7、3.3 一致。边界矛盾见 P3-1。 |
| P2-6 请求头 | 已解决 | 红线、1.3 断言、login_failures 24h 清理都已写入。 |
| P2-7 scan 外联证据 | 部分解决 | Open Questions ⑤ 已如实改写。但新引用的 M0-12 来源是《**边栏插件**开发指南》，被套用到**字段捷径** FaaS 沙箱上，不是同一运行时（新 P2-8）。 |
| P2-8 cookie | 部分解决 | 属性已补齐。但处置理由「SameSite 语义在两段式合规文案与 `__Host-` 下风险收敛」不成立：合规文案和 CSRF 无关；`__Host-` 强制 Path=/，cookie 仍会随 print-dock 发往同一 host 的请求一起发出；兄弟子域属于同站点，Strict 拦不住。原修正建议（Origin 校验或拆 host）没有采纳，严重度 P3。 |
| P3 区域 / 2KB / tk 小写 / 签退范围 / 广告拦截 / split_merge 令牌 / 测试断言 | 已解决 | 各处措辞已统一。 |
| P3 base_id 与 subject_kind | 已解决 | 改为 ingest 派生，v1 不启用。逐线字段策略还有残余，见 P3-4。 |
| P3 timeout 改名 | 部分解决 | 已改名 `upstream_timeout`，但看门狗把函数临近超时也记成它，原来的歧义又回来了（新 P2-1）。 |

### 材料七中站不住的处置理由

1. **P2-8 cookie**：合规文案和 `__Host-` 都不能收敛同站点 CSRF。
2. **P2-2 / P2-8 err_kind**：「按 RenderError 类型映射」没有类型可映射。
3. **P2-11 / P1-4**：说「5.2 改 test 桶」，但 tasks 5.2 原文没改。
4. **P3-5**：说「如实写入」，但正文里没有。
5. **P2-7**：M0-12 的来源对象是边栏插件，不是字段捷径。

---

## 二、新发现

### P0
无。

### P1-1 看门狗定时器没有规定取消，每次调用都会被拖到「上限 −6s」
- **位置**：D6「handler 进入时启动 `waitUntil(看门狗)`，渲染完成或「函数上限 −6s」先到者触发上报」；4.1 的单测清单。
- **问题**：交给 `waitUntil` 的 promise 会让调用一直存活到它 settle。如果渲染完成后不 `clearTimeout` 并 resolve 看门狗 promise，wm/cmp 每次调用都会撑到约 24s，qr 撑到约 294s（「qr 看门狗同理」）。这样等于把每次调用都拉到上限 −6s，按 Fluid 内存时长计费会消耗 Hobby 团队额度。而 Risks 自己写了「Hobby 单团队连带暂停」，暂停时 split_merge 也会受影响。spec、D6、4.1 都没要求取消，也没有对应测试。
- **修正**：
  - spec 写明：看门狗与完成路径共享一个 once 标志和同一个 `event_id`；完成时必须清除定时器并 settle 看门狗 promise。
  - 4.1 用 fake timers 断言：上报后没有挂起的定时器，`waitUntil` 收到的所有 promise 都已 settle。
  - 4.3 加一项：取证一次函数平均时长，确认没有被拉长。

### P2-1 看门狗的语义与 D4、spec 自相矛盾，且会误记晚到的成功
- **位置**：D4「`upstream_timeout` 特指上游拉源超时，与「函数超时类不可观测」区分」；D6「看门狗触发记 `err_kind=upstream_timeout`」；spec 计数口径「已捕获错误率 SHALL 标注「不含函数超时/终止类」（看门狗仅覆盖 wm/cmp 慢渲染场景）」，而 D6 和 4.1 给 qr 也装了看门狗。
- **问题**：
  - 看门狗捕获的正是「函数临近超时」，原因可能是解码或编码慢，不一定是拉源超时。它和真正的上游超时共用一个枚举值，口径又被搅混了。
  - 渲染在 24s 到 30s 之间成功时，事件已经以 `ok=false` 先写入，响应却是 200，属于误记。偏差清单没有这一项。
  - 看门狗覆盖范围，spec 写「仅 wm/cmp」，D6 写「qr 同理」，不一致。
- **修正**：新增枚举 `deadline`，和 `upstream_timeout` 分开；口径改为「已捕获错误率含临近超时（deadline），不含被 kill/OOM」；偏差清单补「临近超时后成功被记为失败」；统一看门狗覆盖范围。

### P2-2 测试令牌窗口法会把真实流量归入 test 桶，而且找不到测试行
- **位置**：4.2「临时切测试令牌 → 唯一参数〔含时间戳 data，绕 24h 缓存〕触发真渲染 → `events` 表 env=test 落行 → … → 恢复生产令牌」；4.4「同 4.2」；Risks「env 变更需重新部署才生效」。
- **问题**：
  - 窗口期间，该线的**全部真实生产调用**都会被派生为 `env=test`，被默认过滤，偏差清单里没有这一项。
  - 切换和恢复各要重新部署一次，4.2 没写。
  - `data` 按红线不落库，「唯一 data」只能绕开缓存，**不能用来定位测试行**。窗口内如果混入真实调用，就无法区分哪行是测试行，「哨兵与幂等抽查」也就做不了。
  - 生产环境下其实无法强制触发重试，「幂等抽查」不可执行。
- **修正**：二选一。
  - 改用 Preview 部署专配测试令牌，并用 `curl` 走真实渲染代码路径。真表端到端仍打 prod，但用「库侧 ts 窗口 + 低峰时段 + 事后按 ts 删除」的判据。
  - 或者把窗口期误归档写进偏差清单，同时写明两次重新部署。
- 另外两处：幂等改由 1.3 的集成测试覆盖；5.2 同步写明「验证后按 ts 删除」。

### P2-3 `event_id` 和 `v` 没有格式约束，自由文本注入面又打开了
- **位置**：spec 顶层白名单含 `event_id`、`v`；D4「`event_id text UNIQUE`」；D6「随机 16hex」只是生成侧的约定；D4 表结构里没有 `v`。
- **问题**：scan 令牌随包公开，Origin 可以伪造，攻击者可以经 `event_id` 写入最长约 2KB 的任意文本，包括个人信息。这正是第二轮 P1-3③ 要关掉的面。`v` 既没有列，也没有语义。
- **修正**：`event_id` 校验 `^[0-9a-f]{16}$`（三类生成端统一，包括浏览器和沙箱），非法就整事件 4xx；`v` 定义为枚举的 schema 版本号并落列，或者从白名单删除。

### P2-4 契约测试的快照同步机制没定义，测试可能是自证
- **位置**：D4「`lib/schema-constants.ts` 源 + JSON 快照，渲染仓测试对照快照做契约测试」；1.1。
- **问题**：渲染仓和捷径仓都是独立仓库。如果快照是拷贝进去的，测试只是拿本仓常量去比本仓拷贝，发现不了 ingest 侧的变更，漂移照样发生，只是变成被静默剥离。
- **修正**：写明权威来源的获取方式，例如测试时从 usage_admin 仓的固定 raw 路径拉取，或由 ingest 暴露只读 `/api/schema`，渲染仓 CI 去拉。同时写明档位变更的发布顺序：ingest 先上线，渲染侧后上线。

### P2-5 按线日写入上限：没进 spec，会被耗尽，偏差清单也没列
- **位置**：D1「ingest 按线每日写入上限……超限 429……初始 10000/线/日」；spec 和 1.3 都没有这个 Requirement、Scenario 或测试；1.2 只列了配置项。
- **问题**：
  - 公开的 scan 令牌或绕开缓存的渲染 URL，都可以在当天把上限打满，之后真实事件全部 429 丢失，形成统计层面的 DoS。偏差清单和后台都没有标注「当日触顶」。
  - 如果上限靠每次查库计数来实现，超限请求照样会唤醒 Neon。
  - 「独立 Neon 消除额度传染」只覆盖数据库。ingest 的函数调用仍然消耗同一个 Hobby 团队的额度（Risks 原文「独立 Neon 亦消除对 split_merge 的额度传染」说得过宽）。
- **修正**：spec 加 Requirement 和 Scenario（429、不重试、可断言）；1.3 加实现和测试；计数用不查库的廉价路径；偏差清单和后台加「当日触顶截断」标记；Risks 把 Vercel 团队额度单独列出来。

### P2-6 独立 Neon「从根上消除」传染，前提没有核实
- **位置**：D1「独立项目从根上消除」；Open Questions ⑥ 只问额度数值。
- **问题**：经 Vercel Marketplace 安装的 Neon，项目会落在同一个由 Vercel 托管的 Neon 组织下。免费额度和项目数是按项目算还是按组织算，材料里没有证据。如果按组织算，额度传染依旧存在。
- **修正**：⑥ 扩成「额度和项目数的计量层级（项目、组织、Vercel 安装）」；在 1.2 之前核实；如果是组织级，Risks 如实降级。

### P2-7 组 3 的依赖写法把外部审核卡进了 admin 开发
- **位置**：tasks 组 3 标题「与组 4、组 5 并行；依赖组 1、2」；2.3 是「审核通过且线上可见」的门禁；Migration 写「组 3 与组 4/5 可并行」。
- **问题**：按字面理解，admin 要等飞书审核结束才能开工，和并行声明矛盾，也会把关键路径无谓拉长。
- **修正**：改为「依赖组 1、2.1、2.2；不依赖 2.3」。

### P2-8 scan 外联依据套错了对象
- **位置**：proposal 与 spec「外联合规依据 M0-12 官方口径」；材料八六-12 的来源是「《多维表格 - 边栏插件 - 开发指南.docx》」。
- **问题**：
  - 边栏插件是浏览器前端，字段捷径是 FaaS 沙箱，审核和运行时都不同。
  - 据我所知，字段捷径的服务端 SDK 要求用 `basekit.addDomainList([...])` 声明外联域名（未能验证）。如果属实，7.2 需要改代码并在提审时申报，不是「最终以提审实检为准」就能兜住的；同时会影响第二轮 P2-2 的模块计数。
- **修正**：⑤ 改为「字段捷径 SDK 是否要求 addDomainList」，在 7.2 之前用调试助手实测；依据引用改为字段捷径官方 faas 文档。

### P2-9 第二段合规文案「不可直接反推」轻描淡写了可识别性
- **位置**：D8「「**假名化主体标识**（第二层，含不可直接反推的哈希标识）」」；D3「pepper 随包公开……任何持有包者可对已知 tenantKey 比对识别」；Open Questions ④ tenantKey 熵未知。
- **问题**：对外法律文本只写「不可直接反推」，没写「持包者可以拿已知 tenantKey 比对识别」。如果 tenantKey 熵低、可以枚举，「不可反推」本身就不成立。这和第二轮 P1-6 是同一类不实陈述风险，只是程度轻一些。
- **修正**：文案照抄 admin spec 的边界句；④ 核实之前，不写「不可反推」。

### P2-10 全局冷却可以被任何人用来长期锁死唯一管理员，冷却时长也没定义
- **位置**：admin spec「被临时拒绝至冷却结束」；D5「20 次/小时触发全局冷却」。
- **问题**：
  - 任何人每小时发 21 次错误登录，就能让单人后台持续不可用。
  - 「冷却结束」没有时长，Scenario 无法断言。
  - 没有应急解锁路径。
- **修正**：写明冷却时长；写明应急解锁（清空 login_failures 的运维步骤，或解锁用的 env 开关）；要求 `USAGE_ADMIN_PASSWORD` 满足高熵下限（例如 ≥20 位随机），让全局冷却降为兜底；Risks 记录锁死风险。

### P2-11 「集成测试连真实 Neon」的目标库没定义，和原则 7 的状态清理冲突
- **位置**：1.4「集成测试连真实 Neon」；1.3 哨兵测试；1.2 只装了一个独立项目。
- **问题**：如果测试打的是生产库，测试行会混入，而且原则 7 要求「前后清空共享有状态服务残留」，在生产表上执行清空是破坏性操作。
- **修正**：用 Neon 测试分支，单独一个 `DATABASE_URL_TEST`，清理只作用于测试分支，并写进 `.env.example`。

### P3
1. **保留期与视图边界矛盾**：原始事件保留「≥90 天」，视图「上限 90 天」，Scenario 却断言「近 90 天聚合不受影响」，同时又承认「最左侧日桶残缺」，两者不能同时成立。保留期改为 92 天，按上海日对齐删除。
2. **tk 命名与空串**：spec「tk 四态」写「事件分别携带……tk」，但事件顶层白名单里只有 `subject_hash`。ingest 层的 `subject_hash:""`：按 D3「有键非法→4xx」应拒收，按 Scenario「空串→入库」应接受，互相矛盾。改为统一用 `subject_hash`，并写明 ingest 对空串的处理。
3. **`err_kind` 非法值的处理没写**：拒收还是剥离为 `other`？不写的话，新增枚举会被静默丢失。另外缺 `ok` 与 `err_kind` 一致性规则：`ok=true` 时禁止带 `err_kind`。
4. **逐线字段策略不完整**：scan 是「匿名 beacon」，但令牌通道没禁止 scan 携带 `subject_hash`；`subject_hash` 为空时是否仍派生 `subject_kind=tenant_key` 没写；令牌通道能不能提交 `product_line=print_dock` 也没写。
5. **qr 没导出 `maxDuration`**：看门狗的上限取决于平台默认值和 Fluid 是否开启（⑧）。建议 qr 显式导出（一行代码），看门狗从同一个常量读取。
6. **4.5 停报演练排在 wm/cmp 推广之后**，也不在 Migration 里。应该在回滚手段实证之后再扩线，建议移到 4.3 之前或之中。
7. **4.3「库内 qr 事件持续产生」不可判定**：低流量时 24h 内零事件也是正常的。建议在 CLI 30 分钟窗口内对照平台调用数和库行数。
8. **合规文案「runtime 日志不含查询串」证据面偏窄**：六-11 只有 qr 的一条 stderr `log` 行，没覆盖 request 类日志条目，也没覆盖 wm/cmp。文案应限定范围，或者补样本。
9. **令牌轮换**：每线只有一个生产令牌键位，无法双值并存平滑轮换；scan 轮换会让已安装的旧包立即断流。建议支持逗号分隔的多值令牌（承接 P3-5）。
10. **措辞与登录细节**：
    - proposal「`@vercel/functions`（waitUntil，渲染仓同样引入）」里的「同样」暗示 usage_admin 也引入，但 1.1 已经去掉了。
    - 登录锁定的 IP 取自哪个请求头没定义（`x-forwarded-for` 的可信性）。
    - proposal「亦不持久化请求头（IP…）」和 login_failures 存 IP 的范围没说清，可改为存 IP 哈希。
11. **spec 缺看门狗 Scenario**：「渲染服务响应后上报」Requirement 的正文写了看门狗，但没有对应 Scenario。

---

## 结论

**未清零：0 P0 / 1 P1（新，P1-1 看门狗定时器取消）**。另有 6 条部分解决（P1-9、P1-11、P2-8、P2-11，以及第二轮 P2-7、P2-8），1 条未解决（P3-5）。

## 未能验证项

1. 在 `(req,res)` 风格的 `@vercel/node` handler 里，`waitUntil` 是否生效；挂起的 `waitUntil` 定时器在 Fluid 下按什么计费（P1-1 的量级取决于这一点）。
2. 经 Vercel Marketplace 安装的 Neon，免费额度和项目数按项目、组织还是安装计量（P2-6）。
3. 字段捷径 SDK 是否要求 `basekit.addDomainList` 声明外联域名（P2-8，凭记忆提出）。
4. `lib/render` 里 `RenderError` 的实际结构，能不能区分错误类别。
5. print_dock 有没有独立 listing 或隐私说明，可以作为门禁载体。
6. tenantKey 的熵与格式（影响 P2-9 的措辞）。
7. Vercel request 类日志条目，以及 wm/cmp 的日志是否同样不含查询串。
8. Vercel 上 `x-forwarded-for` 能否作为锁定依据的可信度。
9. Hobby 档是否能用 Vercel Firewall 限速，来缓解 ingest 被灌流。
10. `@vercel/node` 请求体缓冲时机（⑩，2KB 前置检查的实际作用）。
11. 修改 env 后是否必须重新部署才生效，以及生效时延（依赖 4.5 实证）。
====材料六>>>>

## 材料七：第二轮处置表

<<<<材料七
# 第三轮定点确认处置表（2026-12-21）

评审方同前两轮（Claude Opus 5.5 High 单次调用）。结论：**未清零——0 P0 / 1 P1（新）**，第一轮「部分解决」11 条中 7 条补齐确认、4 条仍部分（P1-9/P1-11/P2-8/P2-11）、1 条未解决（P3-5 轮换）；第二轮新发现全部判定完毕；另有 11×P2、11×P3。以下全部并入四件套 v2.2：

| 发现 | 判定 | 处置（v2.2 落点） |
|---|---|---|
| **P1-1 看门狗定时器无取消**（唯一新 P1：调用被拖到上限−6s 烧 Fluid 额度） | 成立 | D6/spec：once 标志共享同一 `event_id`、完成时 `clearTimeout`+settle 看门狗 promise；4.1 fake timers 断言无挂起定时器；4.4 试运行取证函数平均时长 |
| P2-1 看门狗语义矛盾+误记晚到成功 | 成立 | 新枚举 `deadline` 与 `upstream_timeout` 分列；口径改「含 deadline、不含被 kill/OOM」；偏差清单补「临近超时后成功被记为失败」；qr/wm/cmp 统一安装看门狗 |
| P2-2 测试令牌窗口法误归档真实流量 | 成立 | 废弃窗口法；生产真表验证打 prod（低峰+ts/event_id 窗口定位+验证后删行，5.2 同）；幂等抽查移 1.3 集成测试（测试分支可构造重试） |
| P2-3 event_id/v 无格式约束 | 成立 | `event_id` 16 位小写 hex 摄取端校验（三类生成端统一），非法 4xx；`v` 从白名单删除（无语义） |
| P2-4 契约快照自证 | 成立 | 权威源=usage_admin 仓文件，渲染/捷径仓经兄弟目录相对路径读取；仅家族 monorepo 检出可跑（GitHub 镜像跳过）；发布顺序 ingest 先行 |
| P2-5 日上限缺 spec+计数廉价路径 | 成立 | spec 加 Requirement+Scenario（429/不重试/触顶标记）；`counters` 表同事务递增不额外查库；Risks 分列数据库与函数两层额度 |
| P2-6 Neon 组织级计量前提未核 | 成立 | OQ ⑥ 扩为计量层级核实（1.2 前置），组织级则 D1 隔离声明降级；Risks 措辞改「以项目级计量为前提」 |
| P2-7 组 3 依赖把审核卡进 admin | 成立 | 组 3 依赖改「组 1、2.1、2.2，不依赖 2.3」 |
| P2-8 scan 外联依据套错对象 | 成立（部分） | 评审所记 `addDomainList` 属边栏插件 SDK；本地官方字段捷径文档全文检索零命中（六-13 机械检索存档）；7.2 前调试助手实测+提审实检兜底；M0-12 引用已从 proposal/spec 撤下 |
| P2-9 第二段文案轻描淡写 | 成立 | 对外第二段照抄 D3 边界句；OQ ④ 核实前不写「不可反推」 |
| P2-10 全局冷却锁死唯一管理员 | 成立 | 冷却 30 分钟+应急解锁运维步骤；密码高熵下限（≥20 位随机，启动校验）使冷却降为兜底；Risks 记录 |
| P2-11 集成测试目标库+原则 7 | 成立 | `DATABASE_URL_TEST` 指向 Neon 测试分支，清理只作用测试分支 |
| P3-1 保留期 92 天对齐 | 采纳 | 92 天按上海日对齐删除，近 90 完整日桶可查 |
| P3-2 tk 命名/空串 | 采纳 | ingest 层只认 `subject_hash`，空串=缺失；四态重写 |
| P3-3 err_kind 非法+一致性 | 采纳 | 非法剥离为 `other`；`ok=true` 带 `err_kind` 即剥弃 |
| P3-4 逐线字段策略 | 采纳 | 令牌即线身份（product_line 跨线 4xx、浏览器通道限 print_dock）；scan beacon 不含 subject_hash；subject_kind 仅在非空时派生 |
| P3-5 轮换流程（上轮未解决） | 采纳 | 令牌支持逗号分隔双值平滑轮换；scan 线随包轮替的断流约束如实写进 D8 |
| P3-6 4.5 前置 | 采纳 | 停报演练移至试运行之前（4.3），进 Migration |
| P3-7 24h 判据不可判定 | 采纳 | 改库侧分布+结束时刻 CLI 30 分钟窗口对账+函数平均时长取证 |
| P3-8 日志证据面窄 | 采纳 | 合规文案限定「qr 线实测样本，wm/cmp 未复测按保守表述」 |
| P3-10 措辞/登录细节 | 采纳 | proposal 删「同样」；login_failures 存 IP 哈希（SHA-256 前 16）；x-forwarded-for 列 OQ ⑫ |
| P3-11 看门狗 Scenario 缺 | 采纳 | spec 补「看门狗触发与取消」Scenario |
| A 表 P1-11 三处缺口 | 采纳 | 即 P1-1/P2-1 处置 |
| A 表 P2-8 err_kind「没有类型可映射」 | 成立（部分） | 枚举改四值，全部可调用侧判定（RenderError 类型 / AbortError name / 看门狗标志），不改 `lib/render.ts` |
| A 表 P1-9 组3 依赖 | 采纳 | 同 P2-7 |

评审方两处「凭记忆」的主张处置：`addDomainList`（P2-8）经本地官方资料机械检索证伪其适用面（六-13）；「经 Marketplace 安装 Neon 项目落同一组织」（P2-6 前提）无法本地核实，转 OQ ⑥ 实施前核实。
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

## 六-13 字段捷径官方文档无外联域名声明要求（grep 机械检索）

来源：`jinchiyi-research/section-字段捷径.txt`（官方字段捷径文档采集全文，2026-12-21 检索）

对全文 grep `addDomainList|域名|domain` 零命中。即：字段捷径（FaaS）官方文档无 `basekit.addDomainList` 类外联域名声明要求；`addDomainList` 属边栏插件 basekit SDK API（浏览器前端运行时），不适用于字段捷径 FaaS 沙箱。兜底：7.2 实施前用调试助手实测外联 `admin.snapdiff.app`，并以提审实检为准。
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
