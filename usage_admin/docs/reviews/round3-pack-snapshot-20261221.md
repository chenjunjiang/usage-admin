# 跨模型独立评审 · usage_admin 方案第三轮定点确认（清零收口）

你是独立评审方，与起草方不是同一个模型。这是**第三轮定点确认**：第二轮清零复核（材料六）给出 8×P1 / 8×P2 / 8×P3 新发现与 11 条「部分解决」判定，起草方已全部并入方案 v2.1（材料一至五）并给出第二轮处置表（材料七）。你的任务：

1. **对材料六的每一条**（含 11 条「部分解决」的补齐要求与全部新发现），判定 v2.1 是「已解决 / 部分解决 / 未解决」，并核对材料七理由是否站得住。
2. **找第三轮修补引入的新问题**（重点：独立 Neon 首选、整事件封闭 schema+越界剥离、env 由 ingest 派生、event_id 幂等、看门狗、两段式合规文案与门禁、固定用户名+全局冷却、任务重排与测试令牌窗口法）。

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
- **第二层插桩（随下一轮捷径提审；提审动作需项目方授权，不自动执行）**：三个写图捷径的渲染 URL 附加 `tk=SHA-256(pepper+tenantKey)` 前 16 位小写 hex（假名化非匿名，原文不出沙箱）；识别捷径（scan）经令牌通道发送匿名 beacon（外联合规性依据 M0-12 官方口径，最终以提审实检为准）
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
- **新依赖**：`@neondatabase/serverless`（HTTP 驱动）、`@vercel/functions`（waitUntil，渲染仓同样引入）；不引入第三方统计 SaaS
====材料一>>>>

## 材料二：specs/usage-telemetry/spec.md（v2.1）

<<<<材料二
# Spec Delta

## Purpose

定义 snapdiff 全家产品线使用事件的产生、摄取、存储与隐私约束：双通道鉴权（服务器令牌通道 / 浏览器 Origin 通道）、整事件封闭 schema 与假名化口径、幂等与重试、两层插桩路径（第一层无需飞书代码审核 / 第二层租户粒度随提审启用）、事件计数的双向偏差口径。**本管道为运营统计口径，SHALL NOT 作为限额或计费依据。**

## ADDED Requirements

### Requirement: 事件摄取端点（整事件封闭 schema）

系统 SHALL 提供 HTTP 摄取端点（ingest）：**顶层字段**白名单（`event_id`、`product_line`、`action`、`ok`、`err_kind`、`params`、`subject_hash`、`v`）之外一律 4xx 拒收（`ts` 由服务端生成，客户端提交即拒）；`action` 按线枚举（qr/wm/cmp：`render`；print_dock：`visit`/`receipt_preview`/`word_merge`/`word_writeback`；scan：`decode`）；`params` 按线键与**档位值**双重白名单（档位表与渲染/捷径侧常量同源，越界键值**剥离后入库**，顶层结构非法仍整事件拒）；`err_kind` 受控枚举（`upstream_timeout`/`invalid_src`/`decode`/`render`/`other`）；`subject_hash` MUST 匹配 16 位小写十六进制，非法整事件 4xx；`subject_kind` 由 ingest 按 product_line 派生（qr/wm/cmp/scan→`tenant_key`），客户端不可提交；`env` 由 ingest 依据通道凭据派生（测试令牌或 localhost Origin→`test`，否则 `prod`），客户端提交 `env` 即拒。

#### Scenario: 合法事件被接受入库
- **WHEN** 渲染服务以合法 schema POST 事件（product_line=qr、白名单内档位、成败、合法 event_id）
- **THEN** 端点返回 2xx，事件持久化，可被聚合查询检索

#### Scenario: 顶层与值域封闭
- **WHEN** 事件含白名单外顶层键、或客户端提交 `ts`/`env`/`subject_kind`、或 `action` 不在该线枚举、或 `params` 值不在档位表
- **THEN** 顶层违规、客户端越权字段：整事件 4xx 拒收不落存；params 越界键值：剥离后入库

#### Scenario: 服务器间上报需持有线路令牌
- **WHEN** 服务器间通道（qr/wm/cmp/scan 线）上报事件但未携带该线有效令牌
- **THEN** 返回 401 且不落存；令牌经环境变量注入，各线独立（split_merge 线 v1 仅预留键位、不下发）

#### Scenario: 请求体积与错误响应约束
- **WHEN** 请求原始字节超过 2KB（解析前置检查，双通道一致），或任意请求触发校验失败
- **THEN** 拒收；且错误响应与服务器日志 SHALL NOT 回显请求体，SHALL NOT 持久化或记录 Cookie/IP/UA/Referer 请求头（以含哨兵字符串的事件实测断言）

### Requirement: 隐私红线（不落原文、可还原衍生物与请求头）

系统 MUST NOT 持久化内容原文或可还原原文的衍生物，亦不持久化任何请求头：qr 的 `data`、wm 的水印文字 `text` 与 `src` 源图签名直链、compress 的 `src`、任何无盐内容哈希、以及 IP/UA/Referer/Cookie 头 SHALL 在摄取前被排除；仅保留参数档位/形状、时间戳（服务端）、`product_line`、成败与受控枚举的 `err_kind`。归属仅 `subject_kind` + `subject_hash`（加盐哈希假名）。

#### Scenario: 渲染事件不含原文
- **WHEN** qr 渲染服务上报某次出图事件（其 `data` 含哨兵字符串）
- **THEN** 库内该行所有字段均不含该哨兵字符串，`params` 仅含 type/size/ec 档位

#### Scenario: 水印文字与源图直链不落存
- **WHEN** wm 上报事件（其请求含水印文字 `text` 与签名 `src`，均含哨兵字符串）
- **THEN** 库内该行所有字段均不含任一哨兵字符串

### Requirement: 渲染服务响应后上报（第一层）

qr / wm / compress 渲染服务 SHALL 经 `waitUntil` 在**响应写出之后**上报（不阻塞响应），且 SHALL 挂**看门狗定时器**（渲染完成或函数上限 −6s 先到者触发上报，后者记 `err_kind=upstream_timeout`，单事件补超时盲区）；`event_id` 由渲染侧生成（每次渲染唯一），ingest 以唯一约束幂等（重复 `ON CONFLICT DO NOTHING`）；上报总预算 5s（每次尝试 2.5s），仅对超时/网络错误/5xx 重试 1 次；`tk` 查询参数**仅当存在且匹配 16 位小写 hex 时**附加（缺失或空串不发该键），ingest 侧缺键→`subject_hash` 空、有键非法→整事件 4xx；上报失败 SHALL NOT 影响出图主链路。事件语义为「成功记录的调用数」。

#### Scenario: 响应先于上报写出
- **WHEN** 一次出图请求完成（ingest 人为延迟 3 秒）
- **THEN** 图片响应结束早于上报发起（可断言），事件最终落库

#### Scenario: 上报失败不影响出图
- **WHEN** ingest 端点不可达或超时（总预算 5 秒含 1 次重试）
- **THEN** 图片响应早已正常返回，渲染函数无异常抛出

#### Scenario: 幂等去重
- **WHEN** 同一 `event_id` 因超时重试到达两次
- **THEN** 库内仅一行（`ON CONFLICT DO NOTHING`），计数不重复

#### Scenario: 边缘缓存命中不产生事件（已知偏差）
- **WHEN** 平台对同一渲染 URL 重复请求且命中 24h immutable 边缘缓存
- **THEN** 不产生函数调用、不产生事件；事件计数存在双向偏差（见「计数口径」Requirement），后台界面如实标注

### Requirement: print_dock 匿名 beacon（浏览器通道）

print_dock 前端 SHALL 在页面加载与关键功能使用（打印预览、Word 套打执行、写回）时向 ingest 发送匿名 beacon：仅含 product_line、action（按线枚举）、ok、event_id，SHALL NOT 含 `subject_hash`、页面 URL、referrer 或任何内容；beacon 经 `sendBeacon`（text/plain）发送，原始体积前置检查 2KB。

#### Scenario: 页面访问被记录
- **WHEN** 用户浏览器打开 print-dock.snapdiff.app
- **THEN** 产生 `product_line=print_dock` 的 visit 事件，仅含白名单字段

#### Scenario: 浏览器通道越权被拒
- **WHEN** 浏览器通道事件携带 `subject_hash` 或客户端 `env`/`ts`/`subject_kind`、Origin 不在白名单
- **THEN** ingest 返回 4xx 且不落存

### Requirement: 主体假名上报（第二层，随提审启用）

第二层版本中，三个写图捷径 SHALL 在拼渲染 URL 时附加 `tk`（`SHA-256(pepper+tenantKey)` 前 16 位**小写** hex；pepper 随捷径包公开，故 `subject_hash` 为**假名化**而非匿名）；识别捷径（scan）SHALL 经服务器令牌通道发送匿名 beacon（product_line=scan + action + ok；外联合规依据 M0-12 官方口径——不限域名、红线仅禁外发表格数据，最终以提审实检为准）。`tk` 缺失或空串的事件 SHALL 照常入库（`subject_hash` 为空）。

#### Scenario: 渲染 URL 携带租户假名
- **WHEN** 第二层捷径包在生产 execute 返回渲染 URL
- **THEN** URL 在既有渲染参数之外仅新增 `tk` 字段（16 位小写 hex），不含 tenantKey 原文或其他身份字段

#### Scenario: tk 四态
- **WHEN** 事件分别携带合法 `tk`、缺失或空串 `tk`、非法格式 `tk`（非 16 位小写 hex）
- **THEN** 依次为：入库（subject_hash=该值）；入库（subject_hash 为空）；整事件 4xx 拒收

#### Scenario: 第二层未上线前现网行为不变
- **WHEN** 第一层已部署而捷径包尚未更新提审
- **THEN** 现网渲染 URL 无 `tk` 参数，事件 `subject_hash` 为空，后台活跃主体视图为空态

### Requirement: 计数口径（运营口径，双向偏差如实标注）

系统 SHALL 以「成功记录的调用数」为事件唯一口径，SHALL NOT 将本管道数据作为限额或计费依据；后台 SHALL 标注双向偏差清单：边缘缓存致重复渲染少记（qr 确定性 URL 命中多，wm/cmp 带签名 tmp_url 命中少）、第二层 `tk` 拆分缓存键致台阶跳变、幂等重试残余重复、schema 漂移剥离、`/api/track` 被广告拦截致 beacon 少记、函数超时/终止与 Neon 冷启动丢失误记、伪造注入与平台重试多记；已捕获错误率 SHALL 标注「不含函数超时/终止类」（看门狗仅覆盖 wm/cmp 慢渲染场景）；日桶与保留期边界按 Asia/Shanghai 时区，每日清理致最左侧日桶残缺属已知；识别捷径在第二层上线前 SHALL 标注为盲区。

#### Scenario: 口径标注存在
- **WHEN** 打开后台任一用量视图
- **THEN** 界面呈现上述偏差与口径说明，无需查看文档即可知计数非精确值、且非计费口径

### Requirement: 存储与聚合查询

系统 SHALL 将事件持久化于**独立** Neon Postgres 项目（`@neondatabase/serverless` HTTP 驱动；函数区 sin1、库区 aws-ap-southeast-1 同新加坡），`event_id` 唯一约束；SHALL 提供按 `product_line` × 时间桶（时/日，Asia/Shanghai；周视图由日桶在前端聚合）的聚合查询，聚合承诺范围 SHALL 为近 90 天；原始事件保留 ≥90 天，超期由受 `CRON_SECRET` 保护的每日任务滚动删除（`login_failures` 一并清理，保留 24h）。测试流量 SHALL 落 `env=test`（由 ingest 依通道凭据派生，测试窗口用测试令牌）且聚合与后台默认过滤之。

#### Scenario: 按小时聚合查询
- **WHEN** 查询最近 7 天 qr 线用量（env=prod）
- **THEN** 返回按小时桶的计数与错误数，不含 env=test 行

#### Scenario: 保留期边界
- **WHEN** 原始事件超过 90 天被滚动删除
- **THEN** 近 90 天聚合不受影响，更早区间不可查（口径说明已标注）；未持 `CRON_SECRET` 的清理请求被 401 拒绝
====材料二>>>>

## 材料三：specs/usage-admin/spec.md（v2.1）

<<<<材料三
# Spec Delta

## Purpose

定义管理后台（admin.snapdiff.app）的鉴权、数据视图与聚合查询能力，以及 split_merge 经其自有服务端转发的接入边界（v1 不启用；按 `product_line` 分视图、`subject_kind` 分口径，不混列）。

## ADDED Requirements

### Requirement: 管理后台鉴权

admin.snapdiff.app MUST 要求鉴权后才能访问任何数据视图与聚合 API；凭据 SHALL 经环境变量注入（固定管理员用户名+密码、会话 HMAC 签名密钥），不得硬编码；登录失败锁定 SHALL 落库并保留 24h（按 IP × **固定管理员账号**二元组计数，5 次/10 分钟；另设全局失败速率上限，超限全局冷却），未认证访问 SHALL 被拒绝且响应体不含任何事件字段。

#### Scenario: 未登录访问被拒
- **WHEN** 未携带有效会话访问 admin 页面或聚合 API
- **THEN** 返回 401/403，响应体不含任何事件字段或聚合数值

#### Scenario: 登录锁定可测
- **WHEN** 同一 IP 对固定管理员账号连续 5 次密码错误
- **THEN** 第 6 次即使密码正确也被拒绝并提示锁定，锁定于 10 分钟后自动解除（可断言）

#### Scenario: 全局冷却可测
- **WHEN** 多 IP 在 1 小时内累计失败超过全局上限（20 次）
- **THEN** 所有来源的登录尝试被临时拒绝至冷却结束（可断言）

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

> v2.1（2026-12-21）：按第二轮清零复核（Claude Opus 5.5 High，处置判定 21 已解决 / 11 部分解决 + 新发现 8×P1 / 8×P2 / 8×P3）修补。第一轮处置见 `docs/reviews/round1-dispositions-20261221.md`，第二轮处置见 `docs/reviews/round2-dispositions-20261221.md`。动机见 proposal.md Why。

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
- **连接策略**：`@neondatabase/serverless` HTTP 驱动（每次查询走 HTTP，无 TCP 连接池管理）。
- **写入上限**：ingest 按线每日写入上限（防伪造灌爆；超限 429，阈值实施期按真实流量定，初始 10000/线/日）。
- **已知代价（官方核实）**：Neon Free 5 分钟不活动即挂起且不可关闭——事件到达多为冷启动（对策见 D6 预算/重试/幂等设计）。

### D2 ingest 双通道与请求纪律

- **服务器令牌通道**（qr/wm/cmp/scan）：各线独立 Bearer Token（ingest 侧 env `INGEST_TOKEN_QR/WM/CMP/SCAN`），不符 401。**测试令牌**为同一线配置的第二取值（env `INGEST_TOKEN_QR_TEST` 等）：持测试令牌的事件由 ingest 派生 `env=test`。split_merge 线 v1 仅预留键位（`INGEST_TOKEN_SPLITMERGE`）不下发。
- **浏览器 Origin 通道**（print_dock）：无 secret 可藏 → Origin 白名单（`print-dock.snapdiff.app` + localhost）+ 解析前原始字节 ≤2KB 检查（双通道一致）+ `sendBeacon` text/plain（服务端显式 `JSON.parse`）；该通道携带 `subject_hash` 或客户端 `env`/`ts`/`subject_kind` 一律 4xx；localhost Origin 派生 `env=test`。
- **`env` 派生（第二轮 P1-4）**：只由 ingest 依通道凭据/来源判定，客户端不可自报；Vercel Preview 部署默认停报（渲染仓 `USAGE_TELEMETRY` 仅在 production 环境配置为 on）。
- **请求纪律**：错误响应与服务器日志一律不回显请求体、不记录 Cookie/IP/UA/Referer 头（含哨兵实测）。

### D3 主体假名：捷径侧加盐哈希，原文不出沙箱；口径如实为「假名化」

`tk = SHA-256(pepper + tenantKey)` 前 16 位**小写** hex，pepper 内置于捷径包——**pepper 随包公开**，故 `subject_hash` 是假名化（任何持有包者可对已知 tenantKey 比对识别），不是匿名；后台不提供反识别工具，边界如实标注。**不在渲染 URL 上送 tenantKey 原文**（渲染 URL 会持久化进用户表格）。传输层字段名统一：URL 参数 `tk` → 渲染服务读 `req.query.tk`（取首值，数组拼接无效）→ 事件字段 `subject_hash`；**仅在存在且匹配 16 位小写 hex 时附加**（缺失/空串不发键），ingest 缺键→空、有键非法→整事件 4xx。「双端对齐」测试=捷径产出格式与 ingest 校验规则一致（同一份格式常量），ingest 不计算哈希。`subject_kind` 由 ingest 按 product_line 派生（qr/wm/cmp/scan→`tenant_key`；`base_id` 为 split_merge 预留），客户端不可提交。split_merge 将来经其自有服务端转发（其插件禁直连 admin 域），`base_id` 线哈希截断格式 v1 不定（不启用）。

### D4 事件 schema（v2.1）

表 `events`：`id bigserial`、`event_id text UNIQUE`（渲染侧生成，幂等键）、`ts timestamptz`（服务端接收，权威）、`env text`（ingest 派生：prod|test）、`product_line text`、`action text`（按线枚举）、`ok boolean`、`err_kind text?`（受控枚举 `upstream_timeout`/`invalid_src`/`decode`/`render`/`other`——调用侧映射，禁取异常 message；`upstream_timeout` 特指上游拉源超时，与「函数超时类不可观测」区分）、`params jsonb`（按线键+档位值双重白名单：qr `{type,size,ec}`、wm `{type,pos,size,color,opacity}`——不含 `text`、cmp `{edge,q,fmt}`、print_dock 无 params）、`subject_kind text?`、`subject_hash text?`、`reserved jsonb`（split_merge 形状预留，**v1 ingest 收到即拒**）。索引 `(product_line, ts)`、`(subject_hash, ts)` 部分索引 `env='prod'`。**v1 无内容哈希字段**。校验策略：顶层结构非法/未知顶层键/客户端越权字段→整事件 4xx；`params` 越界键值→**剥离后入库**（渲染侧先归一化，ingest 兜底剥离，避免错误事件被静默丢弃）。档位表与渲染/捷径两侧共享同一份常量快照文件（`lib/schema-constants.ts` 源 + JSON 快照，渲染仓测试对照快照做契约测试）。表 `login_failures`（ip、账号、失败时刻，保留 24h 随每日清理）。保留期：原始事件 ≥90 天，超期滚动删除；聚合承诺范围=近 90 天；日桶与边界按 Asia/Shanghai。

### D5 admin 站点形态与鉴权

Vite + React SPA + `/api`（`@vercel/node`）同项目单部署（与 print_dock 同家族技术栈）。登录=**固定管理员用户名 + 密码**（env `USAGE_ADMIN_USER`/`USAGE_ADMIN_PASSWORD`）→ `__Host-` 前缀（host-only）+ HttpOnly + Secure + SameSite=Strict + HMAC 签名 cookie（env `SESSION_SECRET`），有效期 7 天；失败锁定落库（IP × 固定账号 5 次/10 分钟；全局失败速率上限 20 次/小时触发全局冷却——单账号体系下「IP+账号」绕过与代理池绕过双防，第二轮 P1-8）；聚合 API 一律 SQL 现算。

### D6 渲染服务插桩（每仓 ≤2 个业务源码模块；waitUntil + 看门狗 + 幂等）

各渲染服务新增 `lib/telemetry.ts`（模块）+ handler 内行级接线（业务模块计数 ≤2；`@vercel/functions` 为新增依赖）：

- **响应后上报**：`waitUntil(report(event))`，响应结束早于上报发起（单测以注入的 mock waitUntil 断言顺序；`waitUntil` 在 `(req,res)` 风格 handler 的生效性列入实施首验，不通则退化为 `res.on('finish')` + 短预算同步触发）。
- **看门狗（第二轮 P2-1，补 wm/cmp 慢渲染盲区）**：handler 进入时启动 `waitUntil(看门狗)`，渲染完成或「函数上限 −6s」先到者触发上报；看门狗触发记 `err_kind=upstream_timeout`、`ok=false`——单事件，不翻倍事件量。qr（默认 300s）看门狗同理。
- **幂等与重试（第二轮 P1-3）**：`event_id` 渲染侧生成（随机 16hex）；总预算 5s = 每次尝试 2.5s；仅超时/网络错误/5xx 重试 1 次；ingest 唯一约束 `ON CONFLICT DO NOTHING`。
- **归一化（第二轮 P1-5）**：上报前按共享档位表过滤 `params`（越界键值丢弃），错误路径仅映射受控 `err_kind` 枚举（禁取异常 message）。
- **tk 透传**：`req.query.tk` 取首值，合法才附加（D3）。
- 开关：`USAGE_TELEMETRY`（production 环境显式 on；Preview 不配置即停报）；停报回滚=改 env + **重新部署**（演练任务覆盖）。
- 单测：响应先于上报、哨兵值（`data`/`src`/`text`）不出现在事件任何字段、失败不抛出、params 归一化、tk 三态。

### D7 部署、域名、区域与对账

新 Vercel 项目 `usage-admin`，**函数区域 `sin1`**（Vercel 区域名；Neon 区域名为 aws-ap-southeast-1，同新加坡），域名 `admin.snapdiff.app`（照抄项目专属 CNAME `8b5fe152724480f1.vercel-dns-017.com`，断代理直连验证——家族流程）。**域名、项目创建与 ingest 生产部署冒烟先于任何插桩部署**。保留期清理=每日 Vercel cron 调 `/api/cron/cleanup`（`CRON_SECRET` Bearer 保护，官方机制；`login_failures` 24h 一并清）。月度对账：Vercel 用量页函数调用数 vs 库行数——若用量页无项目级粒度，降级为全团队对账并在 `docs/` 记录口径。

### D8 第二层、提审与合规门禁

第二层捷径改动为各仓库轻量任务，统一随下一轮「编辑已有 listing」提审，两步发布法；**提审需项目方授权**。合规文案两段式（第二轮 P1-6）：对外表述区分「**匿名统计**（第一层，不含任何身份与内容）」与「**假名化主体标识**（第二层，含不可直接反推的哈希标识）」——不得将假名化表述为匿名；内容含：渲染 URL 进边缘缓存键的既有事实、第二层新增 `tk`、runtime 日志不含查询串（实测存档）。**门禁条件=listing 审核通过且线上可见**（非「已提交」），门禁同时挡住渲染服务插桩（组 4）与 print_dock beacon（组 5）。

## Risks / Trade-offs

- [Neon Free 冷启动丢失事件（5 分钟挂起不可关）] → 5s 预算 + 幂等重试大幅降低丢失且不重复计数；残余丢失为已知向下偏差，以「成功记录数」口径如实标注 + 月度对账观测；低峰丢失率高于高峰的密度相关性已写进口径
- [公开渲染端点可被灌伪造事件（含伪造 tk）] → tk 格式校验（16 位小写 hex）+ 通道字段隔离 + 按线日写入上限（429）+ 运营口径非计费口径；不涉资金，残余风险接受并记录
- [函数超时/OOM 类错误不可观测] → wm/cmp 慢渲染由看门狗覆盖（`err_kind=upstream_timeout`）；入口即 OOM/被 kill 仍不可观测，口径=「已捕获错误率」如实标注
- [捷径包 token/pepper 可被逆向] → 运营口径下接受；边界（假名化非匿名）已如实标注，合规文案两段式避免不实陈述
- [admin 单账号密码] → 数据仅为聚合与假名（无 PII）；落库锁定+全局冷却防爆破；cookie `__Host-` host-only 隔离；后续需要多人/审计再升级
- [Hobby 单团队连带暂停] → 本服务流量极小；独立 Neon 亦消除对 split_merge 的额度传染；家族硬限额+告警+熔断已覆盖
- [env 变更需重新部署才生效] → 回滚与演练任务写明（演练实证，不依赖转述）
- [`/api/track` 可能被广告拦截] → print_dock beacon 少记为已知偏差，已进口径清单

## Migration Plan

1. 独立 Neon 项目（Marketplace）→ `usage-admin` 项目创建（函数区 sin1）+ 域名绑定 + env 配置 → ingest 部署 + 生产冒烟（测试令牌哨兵事件落 test 桶→复核→清理）→ **listing 合规文案授权提交并等待审核通过**（门禁开启条件）→ 渲染服务插桩：先 qr 上线（生产 env 配置 TELEMETRY_URL/TOKEN）→ 真表端到端（测试令牌窗口法，事件落 test 桶，验证后恢复）→ **24h 试运行**（判定：库内 qr 事件持续产生、`ok=false`/`err_kind` 分布无异常、哨兵复查无原文；平台侧取证分开始/结束两次）→ 通过后 wm/cmp 并行插桩 → print_dock beacon → admin HTML 原型确认 → admin 实现 → 端到端复核（组 3 与组 4/5 可并行）。
2. 回滚：渲染服务 `USAGE_TELEMETRY=off` + 重新部署（单变量停报，演练覆盖）；ingest/admin 独立项目可整站下线，不影响产品线主链路；数据库仅追加与按保留期滚动删除，无破坏性 schema 变更。
3. 第二层随下一轮提审（两步发布法）；提审前四捷径真表验证。

## Open Questions / 已知未验证（不阻塞方案，实施期核实）

① 平台转存后渲染 URL 是否留存于用户表格；② tmp_url 生命周期与签名内容（现有证据：compress handler 注释「tmp_url 字节固定」）；③ 平台拉取是否重试/发 HEAD；④ tenantKey 熵与格式（影响假名化强度声明）；⑤ 沙箱对**非飞书域名**外联是否需 manifest 声明（M0-12 口径倾向不需要，提审实检）；⑥ 独立 Neon Marketplace 免费额度最终数值；⑦ `waitUntil` 在 `(req,res)` 风格 `@vercel/node` handler 的生效性（D6 实施首验，退化路径已备）；⑧ 三个渲染项目 Fluid 是否已开启（qr 300s 默认的前提）；⑨ Hobby 用量页的项目级粒度（D7 对账降级路径已备）；⑩ `@vercel/node` 请求体缓冲时机（2KB 前置检查的实际作用面）。
====材料四>>>>

## 材料五：tasks.md（v2.1）

<<<<材料五
# Tasks

> v2.1（2026-12-21）：按第二轮清零复核修补（补 ingest 冒烟与渲染 env 配置任务、4.x 顺序修正、组 3 与组 4/5 并行、合规门禁挡组 4+5、停报演练任务、测试走 test 桶）。插桩类任务（组 4、5、7）落在兄弟仓库，按家族归属规则以轻量任务实施（新增业务源码模块为主、行级接线与测试不计入）、不建各自 openspec；实施时在各仓库独立提交。标 [P] 的任务可并行；组内依赖按序号。

## 1. usage_admin 骨架与存储

- [ ] 1.1 初始化 npm 项目：TypeScript + vitest + `@vercel/node` + `@neondatabase/serverless`；目录 `api/`、`lib/`、`site/`；共享档位常量 `lib/schema-constants.ts` + JSON 快照（供渲染仓契约测试）；回填 CLAUDE.md §2 快速命令
- [ ] 1.2 Marketplace 安装**独立** Neon 项目；`schema.sql` 建 `events`（design D4 v2.1：`event_id UNIQUE`、`env`、`subject_kind/subject_hash`、无 content_hash）+ `login_failures`（保留 24h）+ 索引；`.env.example`（`DATABASE_URL`、`INGEST_TOKEN_QR/WM/CMP/SCAN` 与对应 `_TEST`、`INGEST_TOKEN_SPLITMERGE`〔v1 不下发〕、`USAGE_ADMIN_USER`、`USAGE_ADMIN_PASSWORD`、`SESSION_SECRET`、`CRON_SECRET`、按线日写入上限）
- [ ] 1.3 ingest 端点 `/api/track`：双通道（服务器令牌含测试令牌→env=test / 浏览器 Origin+localhost→test；2KB 原始字节前置，双通道一致）+ **整事件封闭 schema**（顶层白名单、客户端越权字段拒、action 按线枚举、params 键+档位值校验越界剥离、`err_kind` 枚举、`tk`/`subject_hash` 16 位小写 hex、`subject_kind`/`env`/`ts` ingest 派生、`event_id` 幂等 `ON CONFLICT DO NOTHING`）+ 哨兵值隐私测试（发送含 `PRIVACY-SENTINEL` 的 data/src/text，断言库内全字段、错误响应、日志均无该串；断言不持久化 Cookie/IP/UA/Referer）
- [ ] 1.4 聚合查询 `/api/admin/stats`：product_line × 时/日桶（Asia/Shanghai）GROUP BY、已捕获错误率、params 档位分布、活跃主体（按 `subject_kind` 分列）、`env='prod'` 过滤；集成测试连真实 Neon（原则 6 零 Mock）
- [ ] 1.5 保留期清理 `/api/cron/cleanup`：`CRON_SECRET` Bearer 校验、每日 Vercel cron 删超 90 天事件与超 24h 登录失败行；测试清理边界与未授权 401

## 2. 项目创建、域名、ingest 冒烟与合规门禁（插桩的前置）

- [ ] 2.1 Vercel 项目 `usage-admin` 创建（函数区 `sin1`）+ `admin.snapdiff.app` 绑定 + 项目专属 CNAME + 断代理直连 200（家族流程）+ env 配置核对
- [ ] 2.2 **ingest 生产部署冒烟**：生产链路 curl 测试令牌哨兵事件 → `events` 表 env=test 落行 → 哨兵全字段复查 → 删除该测试行
- [ ] 2.3 已上架 listing 合规自检清单补**两段式**口径（「匿名统计」第一层 /「假名化主体标识」第二层；含渲染 URL 进边缘缓存键既有事实、第二层 tk、runtime 日志不含查询串实测存档）——文案备好后【需项目方授权，不自动执行】按「编辑已有 listing」提交，**审核通过且线上可见**为组 4、组 5 的开工门禁

## 3. admin 站点 [P]（与组 4、组 5 并行；依赖组 1、2）

- [ ] 3.1 可交互 HTML 原型（登录 / 总览曲线 / 产品线过滤 / 档位分布 / 活跃主体空态 / 导出 / 双向偏差口径说明），B端视觉基线，**用户确认后定稿**（原则 10）
- [ ] 3.2 登录会话：固定管理员用户名+密码 POST → `__Host-`（host-only）+HttpOnly+Secure+SameSite=Strict+HMAC cookie（7 天）；失败锁定落库（IP×账号 5 次/10 分钟）+ 全局失败上限（20 次/小时冷却）；中间件守全部 `/api/admin/*`，未认证响应体不含事件字段
- [ ] 3.3 总览视图：近 1/7/30/90 天（上限 90 天，Asia/Shanghai）请求量与已捕获错误率曲线 + 双向偏差清单口径说明（缓存↓/tk 台阶/重试残余重复/schema 漂移剥离/广告拦截↓/超时终止与冷启动↓/伪造与平台重试↑；识别线第二层前为盲区；非计费口径声明）
- [ ] 3.4 产品线过滤 + 档位分布 + 活跃主体视图（含空态）+ CSV 导出
- [ ] 3.5 组件测试：过滤 / 空态 / 导出内容与过滤条件一致性 / 未登录拒显

## 4. 渲染服务插桩（合规门禁通过后；先 qr 单线试运行，通过后 wm/cmp [P]）

- [ ] 4.1 qr-render-api：`lib/telemetry.ts`（`waitUntil` 响应后上报 + **看门狗**（渲染完成或上限 −6s 先到，后者记 `upstream_timeout`）+ `event_id` 幂等键 + params 归一化 + `tk` 透传三态 + `USAGE_TELEMETRY` 开关）+ handler 行级接线 + 新增 `@vercel/functions` 依赖 + 单测（**实施首验 waitUntil 在 `@vercel/node` 下生效**，退化路径 `res.on('finish')` 备用；响应先于上报写出【ingest 延迟 3s 断言】/ 哨兵值不出现在事件任何字段 / params 归一化 / fetch stub 注入断言吞错——单元边界）
- [ ] 4.2 渲染项目 Vercel 生产 env 配置（`TELEMETRY_URL`/`TELEMETRY_TOKEN`/`USAGE_TELEMETRY=on`，仅 production 环境；Preview 不配置默认停报）+ qr 部署 + 真表端到端（**测试令牌窗口法**：临时切测试令牌 → 唯一参数〔含时间戳 data，绕 24h 缓存〕触发真渲染 → `events` 表 env=test 落行 → 哨兵与幂等抽查 → 恢复生产令牌）
- [ ] 4.3 **qr 24h 试运行**（独立门）：判定=库内 qr 事件持续产生（env=prod）、`ok=false`/`err_kind` 分布无异常（库侧取证）、哨兵复查无原文；平台侧取证在试运行开始与结束各一次（Hobby 窗口限制）；不通过则停报回滚（env off + 重新部署）排查后再放行
- [ ] 4.4 [P] wm-render-api / compress-render-api 同构（重点：`text`/`src` 哨兵断言、看门狗 `upstream_timeout`）+ 各自真表端到端（同 4.2 测试令牌窗口法）
- [ ] 4.5 **停报演练**：qr 上演练 `USAGE_TELEMETRY=off` + 重新部署 → 断言无新事件 → 恢复（实证 env 重新部署生效时延，回滚依据）

## 5. print_dock beacon（合规门禁通过后；浏览器通道）

- [ ] 5.1 beacon 模块（visit + 打印预览/Word 套打执行/写回三事件；`sendBeacon` text/plain；**不含 subject_hash/env/ts/subject_kind/URL/referrer/内容**；组件内行级接线不计模块数）+ 组件测试（字段白名单、触发）
- [ ] 5.2 部署后浏览器实测：访问页面 → `events` 表 visit 事件落库（env=prod）；无代理直连复核

## 6. 月度对账与观测

- [ ] 6.1 建立「月度对账」清单：Vercel 用量页函数调用数 vs `events` 库行数（若用量页无项目级粒度则降级全团队口径并记录）；首轮读数落 `docs/`

## 7. 第二层·租户粒度（随下一轮提审；四捷径仓各以新增模块为主）

- [ ] 7.1 qr/watermark/compress 三捷径：渲染 URL 附加 `tk=SHA-256(pepper+tenantKey)` 前 16 位**小写** hex（design D3）；单测：与共享格式常量一致（16 位小写 hex；缺失/空串不发键）
- [ ] 7.2 [P] 识别捷径：execute 结束匿名 beacon 经**令牌通道**（product_line=scan + action + ok；token 内置包内，边界已声明；外联域名声明按提审实检定）+ 单测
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
# usage_admin 第二轮清零复核报告

按要求没有调用工具，也没有读取文件。以下结论只依据消息里的材料一至十。

---

## 一、处置判定表

材料六实际有 32 条：P0 3 条、P1 11 条、P2 13 条、P3 5 条。design 头部和处置表都写"29 条"，计数有误（见专项 3）。

| 编号 | 判定 | 依据 |
|---|---|---|
| P0-1 | 已解决 | D6 改为 `waitUntil`，"在响应写出之后发起"，有六-7 原文支撑；4.2 的真表落库可以证明实例确实保活。残余问题见新 P2-1。 |
| P0-2 | 已解决 | D4 写明"v1 无内容哈希字段"，spec 红线也写了"任何无盐内容哈希 SHALL 在摄取前被排除"，三处一致。 |
| P0-3 | 部分解决 | 已改为 5s 预算加 1 次重试，并承认偏差，口径是诚实的。但重试没有幂等键，修补本身带来重复计数；两次尝试怎么分 5s、哪些情况触发重试都没写（新 P1-3）。月度对账的数据源能不能用也没核实。 |
| P1-1 | 已解决 | spec 红线和 Scenario 已纳入 `text`/`src`，1.3、4.4 有哨兵断言。 |
| P1-2 | 部分解决 | 只封闭了 `params`。顶层字段没封闭，`action` 没有枚举，数值键没有值域；整事件拒收还会把 schema 漂移变成静默丢失（新 P1-5）。 |
| P1-3 | 部分解决 | "运营口径加 tk 格式校验"在"只污染统计"这一层可以接受，但执行不到位，有四处缺口：①这个声明只写在 design，spec 和 proposal 里没有（新 P1-7）；②第一轮指出的"随机参数绕缓存造成配额放大"，处置表没有回应，而且复用 Neon 之后，影响会波及 split_merge（新 P1-2）；③`action` 和顶层字段仍是自由文本注入面；④16hex 只校验格式、不校验语义，`0000013812345678` 这样的值也能通过，可以塞进 11 位手机号。所以"强校验"不能算作隐私缓解。 |
| P1-4 | 已解决 | 白名单已加 `scan`，令牌通道覆盖到 scan。但"生产已实证可 fetch 外域"这句的证据可能不够（新 P2-7）。 |
| P1-5 | 已解决 | 第一版就包含 `tk` 读取和透传。但"缺失记空"和"整事件拒收"按字面会冲突（新 P1-1）。 |
| P1-6 | 已解决 | 5s 在 spec、D6、Risks、4.1 四处一致，内存指标已删除。 |
| P1-7 | 已解决 | 聚合只承诺近 90 天；Migration 改为"仅追加与按保留期滚动删除"。日桶时区没有定义（新 P2-5）。 |
| P1-8 | 部分解决 | 锁定已经落库。但单密码登录本来没有"账号"，"IP+账号二元组"会被绕过（新 P1-8）。 |
| P1-9 | 部分解决 | 域名已经前置，24h 试运行也成了独立门。但缺"ingest 生产部署+冒烟"和"渲染项目 env 配置"两个任务；4.5 排在 4.4 之后（新 P2-3）。 |
| P1-10 | 部分解决 | 授权已标注，合规也已前置。但门禁条件是"提交"而不是"生效"，第 5 组没被挡住，文案叫"匿名"（新 P1-6）。 |
| P1-11 | 部分解决 | **不采纳 start 事件的理由有一半站不住。**"仍救不了被 kill 的函数"对超时类不成立：入口发出的事件在 t≈0 发起，5s 内完成，远早于 30s 被 kill 的时刻，"有开始、无终态"正好能识别超时，只对早期 OOM 无效。以"事件量翻倍"为由不采纳可以成立。但还有更省的单事件方案：在入口挂一个 `waitUntil` 看门狗，渲染完成或到达 maxDuration−6s，哪个先到就按哪个上报，后者记 `err_kind=timeout`。这样事件量不翻倍，又能同时补上 wm/cmp 的主要盲区和慢渲染被截断的问题（新 P2-1）。"口径修正已覆盖"其实是降级接受，不是覆盖。 |
| P2-1 | 已解决 | D1 已改成建议用法的措辞，"无 append"标为节选批注，并补了"每事件一对象"的讨论。 |
| P2-2 | 已解决 | 退出条件已改为"家族 Neon→独立 Neon→Upstash（需重设计）"，"新增厂商"已删除。 |
| P2-3 | 已解决 | 已加 `SPLITMERGE` 令牌和 `subject_kind` 分列，同区部署。但 base_id 的哈希格式没定义，区域代码也写错了（P3）。 |
| P2-4 | 已解决 | proposal 和 Context 已改准确；admin spec 里还剩"30 分钟窗口"的说法（专项 3）。 |
| P2-5 | 已解决 | What Changes 已改为"三个写图捷径"；Impact 里的"四个捷径仓库"指 4 个仓库，表述正确。 |
| P2-6 | 已解决 | 双向偏差清单已进入 spec 和 3.3。还要补新增的几项：重试重复、整事件拒收、慢渲染截断、广告拦截。 |
| P2-7 | 部分解决 | 两侧清单已分开。但还缺：env 来源变量、print_dock 的 ingest 地址配置、渲染项目生产 env 的实际配置任务；Preview 部署范围和 `USAGE_TELEMETRY` 的默认值也没定义（新 P1-4、P2-3）。 |
| P2-8 | 部分解决 | 规则措辞已经对齐。但 err_kind 映射、print_dock 的多个调用点、scan 的外联声明，实际仍可能超出（新 P2-2）。 |
| P2-9 | 已解决 | THEN 已改为"在既有渲染参数之外仅新增 `tk`"，缓存键和日志也写进了合规口径。 |
| P2-10 | 已解决 | 周粒度、档位、导出、print_dock 功能清单都已补齐。但 1.3 没有把"tk 缺失/空串"列成测试项（新 P1-1）。 |
| P2-11 | 部分解决 | env 列加上了，但谁来赋值没定义；4.2、4.4、5.2 明确写入 env=prod，和 spec 冲突（新 P1-4）。 |
| P2-12 | 已解决 | **"部分成立"判错了。**原发现就是要求"把重新部署和生效时延写进回滚与演练"，v2 照做，应判"成立"。另外，"Vercel 既定行为"没有像六-7 到六-10 那样附原文摘录，证据标准不一致。Risks 说"演练含重新部署"，但没有对应的演练任务。 |
| P2-13 | 已解决 | 三处已改成可测的写法。"3 秒内先行返回"对 wm/cmp 定义不严（P3）。 |
| P3-1 | 已解决 | 已明确使用 HTTP 驱动、同区部署。 |
| P3-2 | 已解决 | 已加解析前 2KB 检查、显式 `JSON.parse`、`SameSite=Strict`。cookie 还缺 `Secure`（新 P2-8）。 |
| P3-3 | 已解决 | spec、admin spec、D3 三处都写明"假名化"。对外合规文案反向冲突，见新 P1-6。 |
| P3-4 | 已解决 | proposal 和 8.1 都改为"核对"。 |
| P3-5 | 部分解决 | "不回显请求体"已写入。但处置表所说的"轮换=重设 env+重新部署"没写进 v2，而且对 scan 行不通：token 内置在包里，轮换就要重新提审，已装旧包会立即断流。 |

---

## 二、新发现

### P0
无。P1-2 在条件成立时升为 P0。

### P1-1 `tk`"缺失记空"和"非法整事件拒收"按字面冲突，第一层事件可能全部被拒
- **位置**：材料二"渲染服务响应后上报"写"`tk` 查询参数 SHALL 被读取并透传（缺失记空、由 ingest 校验格式）"；D6 写"缺失→空"；第二层 Requirement 写"非法整事件 4xx 拒收"；Scenario 标题"tk 四态"下只列了三态。
- **问题**：第一层没有任何 `tk`。渲染侧发 `tk:""`，ingest 用 `^[0-9a-f]{16}$` 校验失败，整事件 4xx；渲染侧是 fire-and-forget、吞掉错误，完全察觉不到。"四态"里缺的正是空串这一态。另外，`req.query.tk` 可能是数组，`String()` 之后会变成 `"a,b"`。
- **修正**：契约写明"空串或缺省一律视为缺失，渲染侧不发这个键"；补上第四态 Scenario（空串→入库，subject_hash 为空）；1.3 把这条列为测试项。

### P1-2 复用 split_merge 的 Neon 实例，事件流（含伪造流）会消耗共享额度，"伪造只污统计"的前提不成立
- **位置**：D1"复用同实例另建独立库"；Non-Goals"伪造注入只会污染统计，不涉资金"；Risks"本服务流量极小"；Open Questions ⑥。
- **问题**：
  - 同一实例就是同一个 compute、同一份项目级额度。每条事件都会唤醒 compute 并让它保持 5 分钟。按 D1 自己给的"事件间隔约 6 分钟"，正常流量就能让 compute 接近常驻。
  - 公开渲染端点加随机参数就能绕过缓存、批量触发 INSERT（第一轮 P1-3 的配额放大，处置表没有回应）。额度一旦耗尽，停的是整个项目，split_merge 也一起停。
  - 如果沿用默认的 owner 角色，admin 站点的 `DATABASE_URL` 泄露后可以直接访问 split_merge 的库。
- **修正**：二选一。
  - 把独立 Neon 项目从退出条件改为首选。
  - 或者写明额度测算，使用专用角色并 `REVOKE CONNECT`，ingest 按线设置日写入上限，并把对 split_merge 的影响范围写进 Risks。
- 额度数值不在材料内。如果 split_merge 在同一个 Free 项目里，本条升为 P0。

### P1-3 超时重试没有幂等键，修补本身带来重复计数
- **位置**：D6"总预算 5s、超时重试 1 次（…重试即热）"；D4 没有事件 ID，也没有唯一约束；spec 的偏差清单只有"平台重试致多记"。
- **问题**：
  - 首次尝试是在客户端超时后中止的，但 ingest 和 Neon 唤醒会照常完成并写入（第一轮 P0-3 已经指出这一点）；重试会再写一行。
  - 冷启动恰好是触发重试的条件，所以重复集中在低峰，和冷启动丢失的方向相反、密度相关性相同，叠加后偏差方向判断不了。
  - 5s 怎么分给两次尝试、5xx/4xx 要不要重试，都没写，测不了。
- **修正**：渲染侧生成 `event_id`，加唯一约束，写入用 `ON CONFLICT DO NOTHING`；写明每次尝试的超时，以及只对"超时/网络错误/5xx"重试。

### P1-4 env 列由谁赋值没定义；4.2/4.4/5.2 写 env=prod，和 spec 直接冲突
- **位置**：材料二"测试事件 SHALL 写入 `env=test`"；任务 4.2"events 表见行（env=prod）"、4.4"同 4.2 判据"、5.2"visit 事件落库（env=prod）"；4.5 的 env 清单里没有相关变量；D2 的 Origin 白名单包含"本地开发"。
- **问题**：
  - 由事件体自报、由渲染侧 env 变量决定，还是由 ingest 推断，三处都没写。
  - 结果是以下数据全部进入 prod：真表端到端、24h 试运行的哨兵复查、print_dock 实测、localhost 开发，以及 Vercel Preview 部署（和生产用同一个 token，`USAGE_TELEMETRY` 的默认值也没定义）。
- **修正**：由 ingest 推断 env，客户端不能自报，例如测试专用令牌→test、localhost Origin→test。Preview 环境默认停报。4.2/5.2 的判据改为 env=test 或唯一标记行，验证后清理。

### P1-5 封闭 schema 只封了 params，整事件拒收会让漂移变成静默丢失
- **位置**：材料二"`params` 仅接受该线定义的键与枚举值"、"携带 URL/referrer 类字段"；D4 中 `action text` 没有枚举，"print_dock 仅 action"把 action 写进了 params 白名单，而 action 又是顶层列；材料十中 handler 对 `size`/`opacity`/`q`/`edge` 一律 `String()` 原样接收。
- **问题**：
  - **注入面**：scan token 随包公开，Origin 可以伪造，任何自由文本都能经 `action` 落库。"URL/referrer 类字段"是启发式描述，没法断言。
  - **值域**：D4 只列了键，没有值域。数值键做成枚举会误拒，做成自由值又等于没封。
  - **静默丢失**：渲染侧把非法参数原样透传，这类恰好是错误事件，会被整事件拒收，已捕获错误率因此被低估；渲染侧新增档位而 ingest 没同步时，该档事件会全部丢失。偏差清单里没有这两项。
- **修正**：顶层字段也做白名单（包括 `env`/`ts` 是否允许客户端提交）；`action` 按线枚举；数值键给范围或分桶；渲染侧先归一化（越界记 `other`）再上报；两侧共用一份 schema 常量，并加契约测试。

### P1-6 合规文案叫"匿名用量上报"，和"假名化非匿名"矛盾；门禁是"提交"而不是"生效"，也没挡住 print_dock
- **位置**：proposal 和 D8 都写"补「匿名用量上报」口径"，D8 还写"含…第二层新增 `tk`"；D8"（准备+授权提交）"；2.2"先于第 4 组上线"。
- **问题**：
  - 对外法律文本把假名化的 tk 也归为"匿名"，而 D3 自己承认"任何持有包者可对已知 tenantKey 比对识别"，这是对用户的不实陈述。
  - 提交不等于审核通过；如果审核被驳回，采集可能已经开始了。
  - 第 5 组的 print_dock beacon 也属于第一层，却不在门禁范围内。
- **修正**：文案分两段写："匿名统计（第一层）"和"假名化租户标识（第二层）"；门禁条件改为"审核通过且线上可见"；2.2 同时挡住第 4、5 组。

### P1-7 "运营口径非计费口径"只写在 design 里，proposal 却说 split_merge 的计量要复用这套管道
- **位置**：proposal Why"split_merge 的计量（usage_metered）将来要经其自有服务端复用同一套管道"；七-3 L42"限额、计量、隔离都按「归属标识」算"；spec 和 admin spec 全文没有"运营口径"或"非计费"。
- **问题**：
  - 这套管道会丢事件、会重复计数、90 天后删除、没有幂等，只适合做运营统计。proposal 却把会驱动限额的计量也放了进来。
  - 处置表说"全系统声明"，实际只有 design 一处，spec 没有约束下游的用途。
- **修正**：proposal 改为"运营统计副本经 split_merge 服务端转发，限额和计量以其自有库为准"；spec 的计数口径 Requirement 加一句"SHALL NOT 作为限额或计费依据"，后台文案同步。

### P1-8 登录锁定按"IP+账号"计数，但系统没有账号
- **位置**：材料三"按 IP+账号二元组"；D5"登录=密码（env `USAGE_ADMIN_PASSWORD`）"。
- **问题**：
  - 如果"账号"取请求里的用户名，攻击者每次换一个用户名，计数就永远不会累计。
  - 如果没有用户名字段，就退化成只按 IP，代理池可以绕过。
  - 而 Risks 把"锁定落库防爆破"当作单密码的主要缓解。
- **修正**：加一个固定的管理员用户名（env），只对它计数；再加全局失败速率上限，触发后全局冷却。

### P2-1 wm/cmp 慢渲染的成功事件会被截断，偏差清单没列
- **问题**：渲染用到 25–30s 时，`waitUntil` 和函数共用 30s 超时（六-7 原文"share the function's timeout and are cancelled"），5s 的上报预算会被截断。这和"大图"正相关。
- **修正**：P1-11 表格行里的看门狗方案可以一并解决。

### P2-2 "≤2 个业务源码文件"仍可能超出
- **err_kind 映射**：要求"调用侧映射，禁取 message"，但从材料十看，`RenderError` 只有 `status` 和 `message`。要映射到 timeout/invalid_src/decode/render，就得改 `lib/render.ts`，这是第 3 个业务文件。
- **print_dock**：visit 加三个功能点通常分散在多个组件里。
- **scan**：如果要声明外联域名，还得改 manifest。
- **依赖**：4.1 没列出给渲染仓加 `@vercel/functions` 依赖；1.1 反而给不用 `waitUntil` 的 usage_admin 引入了它。

### P2-3 任务依赖没有闭合
- 缺"ingest 生产部署+冒烟"任务。2.1 只覆盖项目、域名和 usage-admin 的 env。
- 渲染项目在 Vercel 上的 `TELEMETRY_URL`/`TOKEN` 实际配置没有任务；4.5 只管 `.env.example`，而且排在 4.2 部署之后。
- 跨组顺序：tasks 只写了"组内依赖按序号"，Migration 却把 admin 原型排在插桩之后，两边对不上。
- Risks 说"停报开关演练含重新部署"，没有任何任务做这个演练。

### P2-4 4.3 的 24h 判据在 Hobby 的查询窗口下没法一次取证
- **问题**：Observability 回看 12h、日志 1h、CLI 30min。"无 5xx"和"函数无新增报错"至少要间隔 12h 内取证两次。
- **修正**：要么写明分两次取证，要么改为看库内 `ok=false` 和 `err_kind` 的分布。

### P2-5 日桶时区没定义
- **问题**：用 UTC 还是 Asia/Shanghai，"近 N 天"和 90 天边界会相差 8 小时；每天 cleanup 的执行时刻会让最左侧的日桶残缺。spec 里的"保留期边界"Scenario 因此没法精确断言。

### P2-6 浏览器通道的 IP/UA/Referer 没有禁止持久化
- **问题**：
  - spec 的红线只覆盖请求体，没禁止持久化或记录 IP、UA、Referer 请求头，而 print_dock beacon 来自用户浏览器，IP 是个人信息。
  - `login_failures` 存 IP，但不在 cron 的清理范围内，没有保留期。

### P2-7 "识别捷径生产已实证可 fetch 外域"的证据可能只是飞书自家域名
- **问题**：七-1 的原文是"识别 v5 走 tmp_url 直拉"。拉取飞书的 tmp_url 不能证明可以访问 `admin.snapdiff.app`。第一轮未验证项 7（要不要声明域名白名单）在 Open Questions ⑤ 里被缩成了只问 Origin。

### P2-8 会话 cookie 的属性不全
- **问题**：
  - 三处都没写 `Secure`、过期时间、host-only/`__Host-` 前缀。
  - ingest 和 admin 在同一个域上，print-dock 和 admin 属于同一站点（snapdiff.app）。`sendBeacon` 带凭据，`SameSite=Strict` 的 cookie 会随 beacon 发出；兄弟子域发起的请求也不受 Strict 约束。
- **修正**：状态变更接口加 Origin 校验，或者把 ingest 拆到单独的 host。

### P3
- **区域代码**：D7/1.x 写的是函数区域"aws-ap-southeast-1"，这是 Neon 的区域名，Vercel 应写 `sin1`。渲染服务所在区域没写；"免跨洋"只对 ingest→Neon 这一段成立。
- **2KB 适用范围不一**：spec 写在通用 Requirement 里（全通道），D2 和 1.3 只用于浏览器通道。
- **tk 大小写**：D3 和 7.1 限定小写，spec 只写"16 位十六进制"。
- **base_id 格式与 subject_kind 来源**：`subject_kind=base_id` 的 `subject_hash` 格式没定义（SHA-256 全长 64hex，列定义是 16hex，由谁截断？）。`subject_kind` 应由 ingest 按 product_line 派生；spec 没写，scan 事件就可能自带 base_id。
- **timeout 枚举歧义**：`err_kind` 枚举里有 `timeout`，和 proposal 的"超时类不可观测"字面冲突，要定义为"上游拉源超时"。
- **签退可能被无限期阻塞**：8.2 门控 3 要不要等第 7 组的外部审核和 6.1 的首月读数没写，archive 可能一直卡住。
- **路径会被拦截**：`/api/track` 命中常见的广告拦截规则，print_dock 会少记，偏差清单没列。
- **split_merge 线**：已在白名单里、已有令牌，但 v1 没有可接受的业务字段。建议 v1 先不下发这个令牌。
- **测试断言**：4.1 的单测环境里 `waitUntil` 没有请求上下文，只能靠 mock 证明顺序。"3 秒内先行返回"对本身就可能超过 3s 的 wm/cmp 定义不严，建议改为"响应结束早于上报发起"。

---

## 三、专项结论

**专项 1：处置落实**

- **总体**：32 条里，已解决 21 条，部分解决 11 条（P0-3、P1-2、P1-3、P1-8、P1-9、P1-10、P1-11、P2-7、P2-8、P2-11、P3-5），没有未解决的。
- **站不住的处置理由**：
  - **P1-11**："仍救不了被 kill 的函数"对超时类不成立；单事件看门狗方案没有被讨论。
  - **P2-12**："部分成立"判错了，应判"成立"；所引事实没有原文摘录。
  - **P1-3**："校验+声明"不能覆盖配额放大和自由文本注入。声明本身只在 design 落地。
- **P1-8**：修补本身引入了"账号维度不存在"的新问题。

**专项 2：修补引入的新问题**

- **封闭 schema 与 D4**：键白名单和 D4 一致（qr 去掉 `data`，wm 去掉 `text`/`src`，cmp 去掉 `src`，和材料十对得上）。但值域没定义，print_dock 的 `action` 放在 params 还是顶层不一致，顶层也没封闭（P1-5）。
- **waitUntil**：用法本身成立。新漏洞有四个：重试重复（P1-3）、5s 分配和重试条件没写（P1-3）、慢渲染被截断（P2-1）、单测证明不了保活（P3）。
- **subject_kind/subject_hash/env**：列定义三处一致，但传输语义不一致：
  - 字段名上，D3 和 1.3 校验的是 `tk`，浏览器通道禁的是 `subject_hash`，传输层到底用哪个名字没统一；
  - `subject_kind` 由谁派生没写；
  - env 由谁赋值没写，tasks 还反向写入 prod（P1-4）。
- **任务重排**：组 2 前置、4.3 独立门的方向是对的，但缺 ingest 部署和渲染项目 env 配置两个任务，4.5 顺序颠倒，第 5 组不受合规门约束（P2-3、P1-6）。
- **env 清单**：usage_admin 侧完整。渲染侧缺 env 来源变量和 Preview 范围。捷径包里的 scan token 和"重设 env 轮换"互相矛盾（P3-5）。print_dock 的 ingest 地址没有配置项。

**专项 3：数字与措辞一致性**

- **数字**：
  - 5s、90 天、16hex、300s/30s 在全文一致；
  - 2KB 的适用范围不一致（P3）；
  - 16hex 的大小写只在 D3 和 7.1 限定。
- **口径措辞**：
  - "假名化非匿名"在 spec、admin、D3 一致，但被 proposal、D8、2.2 里的"匿名用量上报"推翻（P1-6）。
  - "运营口径"只出现在 design，而且和 proposal 的"usage_metered"冲突（P1-7）。
  - "已捕获错误率"四处一致，但和 `err_kind=timeout` 字面冲突（P3）。
  - proposal 和 Goals 里"第一层零审核"的说法，和"合规文案编辑可能触发审核、且先于采集"的前置条件矛盾。
- **旧数字**：
  - 1s/2s 已经清干净；
  - "30 分钟"在 proposal 和 Context 里已改准，admin spec"用量视图"里还剩"Vercel 平台 30 分钟窗口"，应改为泛称"平台短窗口"；
  - "四个捷径"已改净。
- **处置表自身**：
  - "29 条"和 3+11+13+5=32 不符，design 头部同样写错；
  - 处置表 P1-3 行还写着旧字段名 `tenant_hash`；
  - P2-11 行引用的是旧任务编号"3.4"（现为 4.2）。

---

## 四、未能验证项

1. `waitUntil` 在 `(req, res)` 签名的 `@vercel/node` handler 里能否正常工作；现有三个项目是否真的开启了 Fluid。qr 如果没开 Fluid，默认上限不是 300s，处置表只说"qr 未导出 maxDuration"。
2. Neon Free 的计算时和存储额度；split_merge 是否在同一个 Free 项目；同实例下的角色隔离现状（P1-2 能否升 P0 取决于这三点）。
3. 客户端中止后，ingest 的写入是否仍会完成（P1-3 的前提）。
4. Hobby 用量页能否按项目给出月度函数调用数，以及粒度如何（6.1 能否执行取决于这点）。
5. "env 变更需要重新部署"在材料八里没有原文摘录。
6. 飞书沙箱能否访问非飞书域名、是否需要声明外联域名（P2-7、P2-2）。
7. 编辑已上架 listing 的隐私文案是否触发审核，以及审核周期。
8. `lib/render` 里的 `RenderError` 是否带有可直接映射的错误码。
9. print_dock 的源码结构（调用点分布）、它是否有独立 listing 或隐私说明。
10. "runtime 日志 `requestPath` 不含查询串"只有转述，没有原始输出。
11. tenantKey 的熵（决定假名化强度）；租户是否会自动更新到新捷径包（影响第二层覆盖率和 scan token 轮换）。
12. `@vercel/node` 是否在进入 handler 前就把请求体全部缓冲完（影响"解析前 2KB 检查"的实际作用）。
13. `/api/track` 是否被主流广告拦截列表命中。
====材料六>>>>

## 材料七：第二轮处置表

<<<<材料七
# 第二轮清零复核处置表（2026-12-21）

评审方同第一轮（Claude Opus 5.5 High 单次调用，8 分 08 秒，Claude 周额度读数不变）。结论：第一轮 32 条处置判定 **21 已解决 / 11 部分解决 / 0 未解决**；新发现 **8×P1 / 8×P2 / 8×P3，0×P0**（P1-2 条件性升 P0）。评审方同时勘正起草方三处笔误：第一轮实为 32 条（非 29）；P2-12 应判「成立」非「部分成立」；处置表残留旧字段名 `tenant_hash` 与旧任务号 3.4——均已勘正。以下为逐条处置（全部并入四件套 v2.1）：

## 第一轮「部分解决」的 11 条补齐

| 编号 | 补齐动作 |
|---|---|
| P0-3 残余 | 重试加幂等：`event_id` 唯一约束 + `ON CONFLICT DO NOTHING`（新 D4/D6）；预算分配 2×2.5s、重试条件=超时/网络错误/5xx |
| P1-2 残余 | 顶层字段封闭 + `action` 按线枚举 + params 档位值白名单（spec/D4）；渲染侧先归一化，ingest 兜底剥离（避免错误事件被整事件拒收而静默丢失） |
| P1-3 残余 | 四处缺口：①「运营口径非计费口径」进 proposal/spec/后台文案（SHALL NOT 作为限额或计费依据）；②伪造流额度消耗 → 独立 Neon 首选 + ingest 按线日写入上限（429）；③action/顶层封闭（见上）；④tk 仅校验格式不承诺语义 → 合规文案两段式 + 假名化边界如实标注 |
| P1-8 残余 | 固定管理员用户名（env `USAGE_ADMIN_USER`）+ 全局失败上限 20 次/小时冷却（D5/spec） |
| P1-9 残余 | 补 2.2「ingest 生产部署冒烟」与 4.2「渲染项目生产 env 配置」任务；4.5（现 4.2 前置）顺序修正；Migration 与 tasks 组 3 并行关系对齐 |
| P1-10 残余 | 门禁改「审核通过且线上可见」；同时挡组 4 与组 5；文案两段式（匿名统计 / 假名化标识） |
| P1-11 残余 | 评审看门狗方案采纳：单事件（渲染完成 ∨ 上限−6s 先到），后者记 `err_kind=upstream_timeout`——不翻倍事件量补 wm/cmp 慢渲染盲区（D6）；qr 300s 前提列实施首验（Fluid 是否开启） |
| P2-7 残余 | 补渲染项目生产 env 配置任务（4.2）；Preview 默认停报（`USAGE_TELEMETRY` 仅 production 配置）；print_dock ingest 地址为其 beacon 模块常量（无 env 面） |
| P2-8 残余 | 归属规则措辞再修：以新增业务源码模块为主、行级接线与测试不计（根 CLAUDE.md 已同步）；err_kind 映射不改 `lib/render.ts`（枚举精简，调用侧按 RenderError 类型映射） |
| P2-11 残余 | `env` 由 ingest 派生（测试令牌/localhost→test），客户端不可自报；4.2/4.4/5.2 改测试令牌窗口法（事件落 test 桶，验证后恢复生产令牌） |
| P3-5 残余 | 令牌轮换=重设 env+重新部署（渲染线，4.5 演练覆盖）；scan 线轮换需重提审的约束如实写入（token 随包，同 t3 边界） |

## 第二轮新发现 8×P1

| 编号 | 判定 | 处置 |
|---|---|---|
| P1-1 tk 空串态 | 成立 | 契约改「缺失/空串不发键」（渲染侧）；ingest 缺键→空、有键非法→4xx；spec「tk 四态」补空串态；1.3 列测试项；`req.query.tk` 取首值防数组拼接 |
| P1-2 共享 Neon 额度传染 | 成立（条件性 P0） | **独立 Neon 项目改为首选**（D1 重写）；复用降级为备选（须专用角色+REVOKE+日上限）；ingest 按线日写入上限；额度传染写进 Risks |
| P1-3 重试无幂等键 | 成立 | `event_id` + UNIQUE + ON CONFLICT DO NOTHING；预算 2×2.5s；重试条件限定 |
| P1-4 env 赋值冲突 | 成立 | env 只由 ingest 派生；客户端提交即拒；Preview 默认停报；任务判据改 test 桶（4.2/4.4/5.2） |
| P1-5 顶层未封闭/静默丢失 | 成立 | 整事件顶层白名单（ts/env/subject_kind 客户端不可提交）；action 按线枚举；params 键+档位值白名单（共享常量+契约测试）；越界剥离而非拒收（错误事件不丢）；偏差清单补「schema 漂移剥离」 |
| P1-6 合规文案「匿名」矛盾 | 成立 | 文案两段式（匿名统计/假名化标识）；门禁=审核通过且线上可见、挡组 4+5；proposal「零审核」措辞改「无需飞书代码审核」 |
| P1-7 计量措辞冲突 | 成立 | proposal 改「运营统计副本转发，限额计量以 split_merge 自有库为准」；spec 加 SHALL NOT 作为限额或计费依据；后台文案同步 |
| P1-8 IP+账号不存在账号 | 成立 | 固定管理员用户名 + 全局失败上限（D5/spec 两 Scenario 可断言） |

## 第二轮新发现 8×P2

| 编号 | 判定 | 处置 |
|---|---|---|
| P2-1 慢渲染截断 | 成立 | 看门狗方案采纳（同 P1-11） |
| P2-2 ≤2 文件仍超 | 部分成立 | 规则措辞改「新增业务源码模块为主、行级接线与测试不计」；err_kind 枚举精简不改 render.ts；scan 外联声明列提审实检 |
| P2-3 任务依赖缺口 | 成立 | 补 2.2 冒烟、4.2 前置 env 配置、4.5 停报演练；组 3 标 [P] 与 4/5 并行、Migration 对齐 |
| P2-4 24h 取证窗口 | 成立 | 判据改库侧 `ok=false`/`err_kind` 分布为主；平台取证开始/结束各一次 |
| P2-5 日桶时区 | 成立 | Asia/Shanghai 统一（spec/D4/D7）；清理致左桶残缺进口径 |
| P2-6 请求头持久化 | 成立 | 红线补「不持久化 Cookie/IP/UA/Referer」（spec+1.3 断言）；login_failures 24h 随每日清理 |
| P2-7 scan 外联证据 | 成立（部分） | Open Questions ⑤ 改如实（生产实证仅为飞书域名外联）；外联合规依据 M0-12 官方口径（不限域名、红线仅禁外发表格数据，摘录入六-12），最终提审实检 |
| P2-8 cookie 属性不全 | 成立 | `__Host-`（host-only）+Secure+7 天；ingest 不记录 Cookie 头（D2 请求纪律）；SameSite 语义在两段式合规文案与 `__Host-` host-only 下风险收敛 |

## 第二轮 P3 采纳情况

区域措辞（函数 `sin1` / Neon aws-ap-southeast-1）、2KB 双通道一致、tk 小写统一、`subject_kind` ingest 派生 + split_merge 线 v1 不下发令牌、`err_kind` 的 `timeout` 改名 `upstream_timeout`、门控 3 范围限定（第二层与首月对账不阻塞 archive）、`/api/track` 广告拦截进偏差清单、「3 秒内先行返回」改「响应结束早于上报发起」+ mock waitUntil 断言——全部采纳；base_id 截断格式 v1 不定（不启用）。

## 对评审方两处判定的回应

- **P2-12 判「起草方判错」**：接受，第一轮处置表已勘正为「成立」；「env 重新部署」以 4.5 演练实证替代原文摘录（评审指证据标准不一致，以实证补强）。
- **P1-11「看门狗」方案**：采纳。起草方原以「事件量翻倍」为由不采纳 start 事件（该理由成立），但未讨论单事件看门狗变体——评审正确，已并入 D6。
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
