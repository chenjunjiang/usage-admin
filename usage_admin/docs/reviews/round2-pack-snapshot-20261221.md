# 跨模型独立评审 · usage_admin 方案清零复核（第二轮）

你是独立评审方，与起草方不是同一个模型。这是**清零复核**：起草方按第一轮评审报告（材料六）修补了方案（材料一至五为 v2 修订版），并给出了逐条处置表（材料七）。你的任务有两个，缺一不可：

1. **逐条判定处置落实**：对材料六的每一条发现（P0-1…P3-5），判定 v2 是「已解决 / 部分解决 / 未解决」，并核对材料七处置表给出的理由是否站得住——特别核查：P1-11 不采纳「start 事件」的方案是否成立；P1-3 的「运营口径非计费口径」+ 校验缓解是否足以覆盖伪造注入；P2-12「部分成立」的判定本身对不对。
2. **找修补引入的新问题**：v2 相对 v1 有大量新增（封闭 schema、waitUntil 语义、subject_kind/subject_hash、env 列、任务重排、双通道重定义、假名化声明）。对照材料六的发现清单，专门找：新增内容与原有内容的新矛盾、新引入的隐私缺口、任务依赖重排后的新冲突。

你只有这一条消息：不要调用任何工具、不要读取任何文件，通读后直接输出报告。

## 阅读顺序

1. 先读材料六（第一轮发现清单）与材料七（处置表）；
2. 通读材料一至五（v2 全文，评审对象）；
3. 材料八、九是事实依据（官方文档原文摘录含第一轮后补核的四条、既定事实机械截取），材料十为渲染服务源码现状，按需核对。

## 材料起止标记

每个材料用 `<<<<材料X` 一行开始、`====材料X>>>>` 一行结束，标记行本身不是材料内容。

## 评审边界（不要建议推翻）

- 不碰 split_merge 实现；不引入第三方统计 SaaS；不做用户个体身份；不做实时告警与计费；提审与 listing 编辑需项目方授权。
- 「运营口径非计费口径」是项目方知情后的既定缓解路线（伪造只污统计不涉资金），审查其**执行是否到位**，不重开路线本身。

## 专项（每个专项单独给结论；没有发现写「专项N：未发现」）

1. **处置落实判定**：29 条逐条给「已解决/部分解决/未解决」+ 依据；处置理由站不住的点名。
2. **修补引入的新问题**：封闭 schema 键白名单与 design D4 是否一致；waitUntil 用法（预算 5s+重试 1 次、共享函数超时）有没有新的漏洞；`subject_kind/subject_hash` 与 `env` 列在 specs/design/tasks 三处是否一致；任务重排（组 2 前置、4.3 独立试运行门）后依赖是否闭合；env 清单（usage_admin 侧 vs 渲染仓侧 vs 捷径包）是否自洽。
3. **数字与措辞一致性**：5s 预算、90 天、16hex、2KB、300s/30s maxDuration 在 v2 全文是否一致；「假名化非匿名」「运营口径」「已捕获错误率」三处口径表述是否统一；第一轮报告里被点名的旧数字（1s/2s 矛盾、30 分钟表述、「四个捷径」）是否全部改净。

## 输出格式

- 处置判定表：每条一行（编号 / 已解决或部分解决或未解决 / 一句依据）。
- 新发现：P0-1、P1-1…编号，位置+问题+依据（引用材料原文）。
- 三个专项各一段结论（没有发现写「专项N：未发现」）。
- 末尾「未能验证项」。
- 不要复述方案，不要客套话。

## 材料一：proposal.md（v2）

<<<<材料一
# Proposal

## Why

已上架的四条产品线（二维码/水印/压缩捷径、print_dock）全线零埋点，Vercel Hobby 平台侧的可查窗口——metrics 30 分钟（CLI 实测）、runtime 日志 1 小时、Observability 回看 12 小时（官方文档）——均无法回答「最近有没有人用、哪些租户在用、用量趋势」。管理后台与用量计量是 B端 体系的标配部件，且 split_merge 的计量（usage_metered）将来要经其自有服务端复用同一套管道，需要现在把管道与 schema 立起来开始攒数据。

## What Changes

- 新建 usage_admin 系统（本仓库）：事件摄取端点（ingest，封闭 schema 校验）+ Neon Postgres 存储（Vercel Marketplace）+ 管理后台站点（`admin.snapdiff.app`，自建鉴权）
- 统一事件 schema：`product_line` 白名单 qr / wm / cmp / print_dock / scan / split_merge；归属字段为 `subject_kind`（tenant_key / base_id）+ `subject_hash`（假名化哈希，两线口径不混列）；**不落内容原文及其可还原衍生物**（qr `data`、wm `text` 与源图签名 `tmp_url` 一律不存，v1 无内容哈希字段）
- **第一层插桩（零审核，Vercel 部署即生效）**：三个渲染服务（qr/wm/cmp）经 `waitUntil` 在响应写出后 fire-and-forget 上报（含 `tk` 参数读取与透传，为第二层预留）；print_dock 前端加匿名 beacon（print_dock 无后端改动）
- **第二层插桩（随下一轮捷径提审；提审动作需项目方授权，不自动执行）**：三个写图捷径的渲染 URL 附加 `tk=SHA-256(pepper+tenantKey)` 前 16 hex（假名化，原文不出沙箱）；识别捷径（scan）经令牌通道发送匿名 beacon（其使用全程不经过现有任何后端）
- 上线前置：已上架 listing 的隐私协议/合规自检清单补「匿名用量上报」口径（**需项目方授权编辑发布，先于第一层采集**）
- 管理后台：按日/时用量曲线、产品线对比、已捕获错误率、（第二层起）活跃主体假名列表与用量排行、CSV 导出；实现前出可交互 HTML 原型确认（原则 10）
- 家族根 CLAUDE.md 的目录索引与归属规则已于 2026-12-21 项目方确认落盘，本 change 实施时核对目录索引含 usage_admin

## Capabilities

### New Capabilities

- `usage-telemetry`: 使用事件的产生、摄取、存储与隐私约束——双通道鉴权（服务器令牌通道含 scan/split_merge、浏览器 Origin 通道限 print_dock）、封闭 schema 与假名化口径、两层插桩、已知偏差（边缘缓存、冷启动、超时类不可观测等）的双向口径
- `usage-admin`: 管理后台的鉴权、数据视图与聚合查询——admin.snapdiff.app 的访问控制、按产品线/时间维度的视图、split_merge 经其服务端转发的接入边界

### Modified Capabilities

（无——既有产品线的对外功能行为不变，仅新增旁路上报；上报行为本身归 `usage-telemetry` 能力）

## Impact

- **新系统**：usage_admin（Vercel GUMU Hobby 团队新项目，域名 admin.snapdiff.app；存储 Neon Postgres 经 Marketplace，函数与库同区 aws-ap-southeast-1）
- **qr-render-api / wm-render-api / compress-render-api**：各新增 1 个 telemetry 模块（含 `tk` 透传）+ handler 数行（`waitUntil` 响应后上报，失败不影响出图；env 开关一键停报）
- **feishu_print_dock**：前端 beacon 数行（指向 ingest），无后端改动
- **四个捷径仓库**（feishu_qr_shortcut / feishu_qr_scan_shortcut / feishu_img_watermark_shortcut / feishu_img_compress_shortcut）：第二层 URL 参数/beacon 小改，随下一轮「编辑已有 listing」通道提审
- **不触碰**：feishu_split_merge 实现（仅 schema 预留 `subject_kind=base_id` 形状与其转发通道令牌）；既有渲染出图链路与识别主流程
- **新依赖**：`@neondatabase/serverless`（HTTP 驱动，无长连接）、`@vercel/functions`（waitUntil）；不引入第三方统计 SaaS
====材料一>>>>

## 材料二：specs/usage-telemetry/spec.md（v2）

<<<<材料二
# Spec Delta

## Purpose

定义 snapdiff 全家产品线使用事件的产生、摄取、存储与隐私约束：双通道鉴权（服务器令牌通道 / 浏览器 Origin 通道）、封闭 schema 与假名化口径、两层插桩路径（第一层零审核 / 第二层租户粒度随提审启用），以及事件计数的双向偏差口径。

## ADDED Requirements

### Requirement: 事件摄取端点（封闭 schema）

系统 SHALL 提供 HTTP 摄取端点（ingest），按 `product_line` 白名单与**按线封闭 schema** 校验事件（`params` 仅接受该线定义的键与枚举值，未知键、`reserved` 字段、白名单外 `product_line`、非法枚举一律 4xx 拒收且不落存）；校验 SHALL 基于解析前后的语义断言，而非仅字段名存在性。

#### Scenario: 合法事件被接受入库
- **WHEN** 渲染服务以合法 schema POST 事件（product_line=qr、时间戳、该线白名单内的参数档位、成败）
- **THEN** 端点返回 2xx，事件持久化，可被聚合查询检索

#### Scenario: 封闭 schema 拒收越界字段
- **WHEN** 事件 `params` 含该线白名单外的键，或携带 `reserved` 字段，或 `err_kind` 不在枚举内，或 `product_line` 不在白名单
- **THEN** 返回 4xx 且不写入存储

#### Scenario: 服务器间上报需持有线路令牌
- **WHEN** 服务器间通道（qr/wm/cmp/scan/split_merge 线）上报事件但未携带该线有效令牌
- **THEN** 返回 401 且不落存；令牌经环境变量注入，各线独立

#### Scenario: 请求体积与错误响应约束
- **WHEN** 请求原始字节超过 2KB（解析前置检查），或任意请求触发校验失败
- **THEN** 拒收；且错误响应与服务器日志 SHALL NOT 回显请求体任何内容（以含哨兵字符串的事件实测断言）

### Requirement: 隐私红线（不落原文及其可还原衍生物）

系统 MUST NOT 持久化内容原文或可还原原文的衍生物：qr 的 `data`、wm 的水印文字 `text` 与 `src` 源图签名直链、compress 的 `src`，以及任何无盐内容哈希 SHALL 在摄取前被排除；仅保留参数档位/形状、时间戳、`product_line`、成败与受控枚举的 `err_kind`。归属字段仅 `subject_kind` + `subject_hash`（加盐哈希假名）。

#### Scenario: 渲染事件不含原文
- **WHEN** qr 渲染服务上报某次出图事件（其 `data` 含哨兵字符串）
- **THEN** 库内该行所有字段均不含该哨兵字符串，`params` 仅含 type/size/ec 档位

#### Scenario: 水印文字与源图直链不落存
- **WHEN** wm 上报事件（其请求含水印文字 `text` 与签名 `src`，均含哨兵字符串）
- **THEN** 库内该行所有字段均不含任一哨兵字符串

### Requirement: 渲染服务响应后上报（第一层）

qr / wm / compress 渲染服务 SHALL 经 `waitUntil` 在**响应写出之后**上报事件（不阻塞响应），`tk` 查询参数 SHALL 被读取并透传（缺失记空、由 ingest 校验格式）；上报含 1 次重试的总预算 5 秒；上报失败 SHALL NOT 影响出图主链路。事件语义为「成功记录的调用数」。

#### Scenario: 响应先于上报写出
- **WHEN** 一次出图请求完成（ingest 人为延迟 3 秒）
- **THEN** 图片响应在 3 秒内先行返回（上报不阻塞响应），事件最终落库

#### Scenario: 上报失败不影响出图
- **WHEN** ingest 端点不可达或超时（总预算 5 秒含 1 次重试）
- **THEN** 图片响应早已正常返回，渲染函数无异常抛出

#### Scenario: 边缘缓存命中不产生事件（已知偏差）
- **WHEN** 平台对同一渲染 URL 重复请求且命中 24h immutable 边缘缓存
- **THEN** 不产生函数调用、不产生事件；事件计数存在双向偏差（见「计数口径」Requirement），后台界面如实标注

### Requirement: print_dock 匿名 beacon（浏览器通道）

print_dock 前端 SHALL 在页面加载与关键功能使用（打印预览、Word 套打执行、写回）时向 ingest 发送匿名 beacon：仅含 product_line、action、ok，SHALL NOT 含 `subject_hash`、页面 URL、referrer 或任何内容；beacon 经 `sendBeacon`（text/plain）发送，原始体积前置检查 2KB。

#### Scenario: 页面访问被记录
- **WHEN** 用户浏览器打开 print-dock.snapdiff.app
- **THEN** 产生 `product_line=print_dock` 的 visit 事件，仅含白名单字段

#### Scenario: 浏览器通道越权被拒
- **WHEN** 浏览器通道事件携带 `subject_hash` 字段、Origin 不在白名单、或请求携带 URL/referrer 类字段
- **THEN** ingest 返回 4xx 且不落存

### Requirement: 租户粒度上报（第二层，随提审启用）

第二层版本中，三个写图捷径 SHALL 在拼渲染 URL 时附加 `tk`（`SHA-256(pepper+tenantKey)` 前 16 hex；pepper 随捷径包公开，故 `subject_hash` 为**假名化**而非匿名）；识别捷径（scan）SHALL 经服务器令牌通道发送匿名 beacon（product_line=scan + action + ok）。ingest SHALL 校验 `tk` 为 16 位十六进制（非法整事件 4xx 拒收）；`tk` 缺失的事件 SHALL 照常入库。

#### Scenario: 渲染 URL 携带租户假名
- **WHEN** 第二层捷径包在生产 execute 返回渲染 URL
- **THEN** URL 在既有渲染参数之外仅新增 `tk` 字段，不含 tenantKey 原文或其他身份字段

#### Scenario: tk 四态
- **WHEN** 事件分别携带合法 `tk`、缺失 `tk`、非法格式 `tk`（非 16hex）
- **THEN** 依次为：入库（subject_hash=该值）；入库（subject_hash 为空）；整事件 4xx 拒收

#### Scenario: 第二层未上线前现网行为不变
- **WHEN** 第一层已部署而捷径包尚未更新提审
- **THEN** 现网渲染 URL 无 `tk` 参数，事件 `subject_hash` 为空，后台活跃主体视图为空态

### Requirement: 计数口径（双向偏差如实标注）

系统 SHALL 以「成功记录的调用数」为事件唯一口径，且 SHALL 在后台界面标注双向偏差清单：边缘缓存致重复渲染少记（qr 确定性 URL 命中多，wm/cmp 带签名 tmp_url 命中少）；伪造注入与平台重试致多记；函数超时/终止与 Neon 冷启动丢失误记；第二层 `tk` 拆分缓存键致计数台阶。已捕获错误率的口径 SHALL 标注「不含函数超时/终止类」。识别捷径在第二层上线前 SHALL 标注为盲区。

#### Scenario: 口径标注存在
- **WHEN** 打开后台任一用量视图
- **THEN** 界面呈现上述偏差与口径说明，无需查看文档即可知计数非精确值

### Requirement: 存储与聚合查询

系统 SHALL 将事件持久化于 Neon Postgres（`@neondatabase/serverless` HTTP 驱动，函数与库同区 aws-ap-southeast-1），SHALL 提供按 `product_line` × 时间桶（时/日；周视图由日桶在前端聚合）的聚合查询，聚合承诺范围 SHALL 为近 90 天；原始事件保留 ≥90 天，超期由受 `CRON_SECRET` 保护的每日任务滚动删除。测试事件 SHALL 写入 `env=test` 且聚合与后台默认过滤之。

#### Scenario: 按小时聚合查询
- **WHEN** 查询最近 7 天 qr 线用量（env=prod）
- **THEN** 返回按小时桶的计数与错误数，不含 env=test 行

#### Scenario: 保留期边界
- **WHEN** 原始事件超过 90 天被滚动删除
- **THEN** 近 90 天聚合不受影响，更早区间不可查（口径说明已标注）；未持 `CRON_SECRET` 的清理请求被 401 拒绝
====材料二>>>>

## 材料三：specs/usage-admin/spec.md（v2）

<<<<材料三
# Spec Delta

## Purpose

定义管理后台（admin.snapdiff.app）的鉴权、数据视图与聚合查询能力，以及 split_merge 经其自有服务端转发的接入边界（按 `product_line` 分视图、`subject_kind` 分口径，不混列）。

## ADDED Requirements

### Requirement: 管理后台鉴权

admin.snapdiff.app MUST 要求鉴权后才能访问任何数据视图与聚合 API；凭据 SHALL 经环境变量注入（管理员密码、会话 HMAC 签名密钥），不得硬编码；登录失败锁定 SHALL 落库（按 IP+账号二元组，10 分钟 TTL），未认证访问 SHALL 被拒绝且响应体不含任何事件字段。

#### Scenario: 未登录访问被拒
- **WHEN** 未携带有效会话访问 admin 页面或聚合 API
- **THEN** 返回 401/403，响应体不含任何事件字段或聚合数值

#### Scenario: 登录锁定可测
- **WHEN** 同一 IP 对同一账号连续 5 次密码错误
- **THEN** 第 6 次即使密码正确也被拒绝并提示锁定，锁定于 10 分钟后自动解除（可断言）

#### Scenario: 会话 cookie 属性
- **WHEN** 登录成功下发会话 cookie
- **THEN** cookie 为 HttpOnly + SameSite=Strict + HMAC 签名

### Requirement: 用量视图

管理后台 SHALL 提供按 `product_line` 与时间维度（时/日；周视图由日桶聚合）的用量视图：请求量、已捕获错误率、参数档位分布；数据 SHALL 全部来自 ingest 存储（`env=prod`，不依赖 Vercel 平台 30 分钟窗口）；时间范围 SHALL 上限 90 天；界面 SHALL 标注「计数口径」Requirement 定义的双向偏差清单与错误率口径。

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

## 材料四：design.md（v2）

<<<<材料四
# Design

> v2（2026-12-21）：按第一轮跨模型评审（Claude Opus 5.5 High，29 条发现，处置表见 `docs/reviews/round1-dispositions-20261221.md`）重写。动机见 proposal.md Why。

## Context

四条产品线现状：qr/wm/cmp 为 Vercel Node 函数（GET handler，出图带 `Cache-Control: public, max-age=86400, immutable`；wm/cmp 自设 `maxDuration=30`，qr 未导出→Fluid 默认 300s）；print_dock 为纯静态 Vite React 站；四个捷径跑飞书沙箱（context 含 `tenantKey` 等，官方 faas.md 字段表，CONTEXT.md:21；识别捷径生产已实证可 fetch 外域）。Vercel Hobby 平台可查窗口：metrics 30 分钟（CLI 实测）、runtime 日志 1 小时、Observability 12 小时（官方）。已核实平台能力（官方文档，摘录见 `docs/reviews/external-facts-20261221.md`）：`@vercel/functions` 的 `waitUntil` 支持 Node 运行时且不阻塞响应（共享函数超时）；Vercel cron 以 `Authorization: Bearer $CRON_SECRET` 调用任务端点；Neon Free 挂起阈值 5 分钟不可关闭；Node 函数 Fluid 默认 maxDuration 300s。目录归属规则（2026-12-21 家族层确认，根 CLAUDE.md）：本仓库拥有管道/存储/后台，其余仓库做插桩（≤2 个业务源码文件，测试与文档不计入）。

## Goals / Non-Goals

**Goals:**
- 第一层（零审核）部署当天开始积累用量数据；第二层（租户粒度）随下一轮提审启用
- 管理后台回答：有没有人用、量与已捕获错误率趋势、哪些主体在用（第二层后，假名粒度）
- 隐私红线机制化：原文及其可还原衍生物不落库（封闭 schema + 哨兵值语义测试），落库内容可公开审计
- split_merge 将来经其自有服务端转发接入：schema 预留 `subject_kind=base_id` 形状与线路令牌，不改其实现

**Non-Goals:**
- 不做实时看板与告警链路（Vercel 平台侧家族既定告警已覆盖资源维度）
- 不做计费/配额：本系统为**运营口径非计费口径**（伪造注入只会污染统计，不涉资金）；split_merge 计费口径归其 PRD
- 不做用户个体身份（只到假名哈希；不做反识别工具）
- 不引入第三方统计 SaaS

## Decisions

### D1 存储：Neon Postgres（经 Vercel Marketplace），连接用官方 HTTP 驱动

- **选型理由**：单行 INSERT 原生（并发正确性零成本）；聚合=SQL GROUP BY（后台视图零自造聚合层）；split_merge 计量字段天然是数值列。家族已有 Neon（split_merge 在用，区域 aws-ap-southeast-1），usage_admin **复用同实例另建独立库**，函数同区部署（免跨洋）。
- **对 Blob 的否决（证据链按原文校准）**：Vercel Blob 官方对「多进程并发更新同一 blob」给出的是 ETag 条件写机制（`put + ifMatch`，冲突抛 `BlobPreconditionFailedError`）——原文为建议用法；SDK 参数表（2026-12-21 抓取节选）未见原子 append 语义（**节选批注，以官方完整文档复核为准**）。更根本的否决理由：**聚合成本**——Blob 无 SQL，任何视图都要全量列举+读取+代码聚合；「每事件一个对象」（`addRandomSuffix`）虽无并发冲突，列举与聚合成本更高，一并否决。
- **退出条件**：复用家族 Neon 受阻（如实例配额）→ Marketplace 新装独立 Neon；再受阻 → 评估 Upstash Redis（接受需自写聚合层的成本，Redis 无 GROUP BY/jsonb，与 D5 的现算聚合不兼容需重设计）。
- **连接策略**：`@neondatabase/serverless` HTTP 驱动（每次查询走 HTTP，无 TCP 长连接池管理，适配 Serverless）。
- **已知代价（官方核实）**：Neon Free 5 分钟不活动即挂起且不可关闭——事件到达多为冷启动（见 Risks 与 D6 的预算/重试设计）。

### D2 ingest 鉴权双通道

- **服务器令牌通道**（qr/wm/cmp/scan/split_merge）：各线独立 Bearer Token（ingest 侧 env `INGEST_TOKEN_QR/WM/CMP/SCAN/SPLITMERGE`），不符 401。捷径沙箱藏不住机密是事实，token 随包可被逆向——在「运营口径非计费口径」下接受（伪造只污统计），写进 Risks。
- **浏览器 Origin 通道**（print_dock）：无 secret 可藏 → Origin 白名单（`print-dock.snapdiff.app` + 本地开发）+ **解析前原始字节 ≤2KB 检查** + `sendBeacon` text/plain（免预检，服务端显式 `JSON.parse`）；该通道 schema 不含 `subject_hash` 字段（收到即 4xx）。
- **错误纪律**：错误响应与服务器日志一律不回显请求体（含测试）。

### D3 主体假名：捷径侧加盐哈希，原文不出沙箱；口径如实为「假名化」

`tk = SHA-256(pepper + tenantKey)` 前 16 hex，pepper 内置于捷径包——**pepper 随包公开**，故 `subject_hash` 是假名化（任何持有包者可对已知 tenantKey 比对识别），不是匿名；后台不提供反识别工具，边界如实标注（spec/admin spec 已写）。**不在渲染 URL 上送 tenantKey 原文**——渲染 URL 会作为 `attachment/url` content 持久化进用户表格。ingest 对 `tk` 强校验 `^[0-9a-f]{16}$`（非法整事件 4xx）；「双端对齐」测试=捷径产出的 tk 格式与 ingest 校验规则一致（ingest 不计算哈希）。split_merge 线将来经其自有服务端转发（其插件禁直连 admin 域，见其 CLAUDE.md 域名白名单约束），归属用 `subject_kind=base_id`（其既定 `SHA-256(baseId)` 口径），与本线 `subject_kind=tenant_key` 分列不混。

### D4 事件 schema（v2）

表 `events`：`id bigserial`、`ts timestamptz`（服务端接收，权威）、`env text`（prod|test，测试一律 test）、`product_line text`、`action text`、`ok boolean`、`err_kind text?`（受控枚举：timeout/invalid_src/decode/render/other，由调用侧映射，**禁止取异常 message**）、`params jsonb`（按线封闭键白名单：qr `{type,size,ec}`、wm `{type,pos,size,color,opacity}`——**不含水印文字 `text`**、cmp `{edge,q,fmt}`、print_dock 仅 action）、`subject_kind text?`（tenant_key|base_id）、`subject_hash text?`（16 hex）、`reserved jsonb`（split_merge 字段形状预留，**v1 ingest 收到即拒**）。索引 `(product_line, ts)`、`(subject_hash, ts)`、部分索引 `env='prod'`。**v1 无内容哈希字段**（第一轮评审 P0-2：低熵内容 12hex 无盐哈希可穷举还原且无消费方，删除；去重需求如出现以渲染侧密钥 HMAC 重新评估）。保留期：原始事件 ≥90 天，超期滚动删除；聚合承诺范围=近 90 天。

### D5 admin 站点形态与鉴权

Vite + React SPA + `/api`（`@vercel/node`）同项目单部署（与 print_dock 同家族技术栈）。登录=密码（env `USAGE_ADMIN_PASSWORD`）→ HttpOnly + **SameSite=Strict** + HMAC 签名 cookie（env `SESSION_SECRET`）；失败锁定**落库**（`login_failures` 表：IP+账号二元组，5 次/10 分钟 TTL——内存锁在 Serverless 多实例下无效，评审 P1-8）。聚合 API 一律 SQL 现算（日几百~几千事件量级不需要物化）。

### D6 渲染服务插桩（每仓 ≤2 个业务源码文件；waitUntil 语义）

各渲染服务新增 `lib/telemetry.ts` + handler 内调用：`waitUntil(report(event))` 在**响应写出之后**发起（官方确认 Node 运行时支持、不阻塞响应、共享函数超时）；事件含 `req.query.tk` 透传（缺失→空）；**总预算 5s、超时重试 1 次**（Neon 冷启动首试唤醒库，重试即热，对策 P0-3）；全量 catch 吞错；env 开关 `USAGE_TELEMETRY=off` 停报（变更需重新部署生效）。单测断言：响应先于上报发起、schema 合法、哨兵值（`data`/`src`/`text` 含哨兵串）不出现在事件任何字段、上报失败不抛出。

### D7 部署、域名与区域

新 Vercel 项目 `usage-admin`，函数区域设 aws-ap-southeast-1（与 Neon 同区），域名 `admin.snapdiff.app`（照抄项目专属 CNAME `8b5fe152724480f1.vercel-dns-017.com`，发链接前断代理直连验证——家族流程）。**域名与项目创建先于任何插桩部署**（插桩指向该域名）。保留期清理=每日 Vercel cron 调 `/api/cron/cleanup`，以 `CRON_SECRET` Bearer 保护（官方机制）。月度对账：Vercel 用量页函数调用总数 vs 库内行数（粗对账，覆盖冷启动/超时丢失的量级观测）。

### D8 第二层与提审、合规前置

第二层捷径改动为各仓库轻量任务，统一随下一轮「编辑已有 listing」提审，两步发布法；**提审需项目方授权**。合规前置：已上架 listing 的隐私协议/合规自检清单补「匿名用量上报」口径（含：渲染 URL 本身含 `data`/`text`/签名 `src` 会进边缘缓存键的既有事实、第二层新增 `tk`、runtime 日志 `requestPath` 实测不含查询串），**先于第一层采集上线**完成（准备+授权提交）。

## Risks / Trade-offs

- [Neon Free 冷启动丢失事件（5 分钟挂起不可关，事件间隔约 6 分钟 → 多数事件撞冷启动）] → 5s 预算 + 1 次重试大幅降低丢失；残余丢失为已知向下偏差，以「成功记录数」口径如实标注 + 月度对账观测；不自欺「趋势不受影响」——低峰丢失率高于高峰的密度相关性已写进口径
- [公开渲染端点可被灌伪造事件（含伪造 tk）] → tk 格式校验 + 通道字段隔离 + 运营口径非计费口径声明；伪造不涉资金，残余风险接受并记录
- [函数超时/OOM 类错误不可观测（waitUntil 救不了被 kill 的函数）] → 错误率口径=「已捕获错误率」如实标注；qr 实际 300s 默认上限宽裕，wm/cmp 30s 自设值是主要盲区
- [捷径包 token/pepper 可被逆向] → 运营口径下接受；边界（假名化非匿名）已如实标注
- [admin 单密码] → 数据仅为聚合与假名（无 PII）；锁定落库防爆破；后续需要多人/审计再升级
- [Hobby 单团队连带暂停] → 本服务流量极小；家族硬限额+告警+熔断已覆盖
- [env 变更需重新部署才生效] → 回滚步骤写明，停报开关演练含重新部署

## Migration Plan

1. Neon（复用家族实例另建库）→ `usage-admin` 项目创建 + 域名绑定 + env 配置 → ingest 上线 → **listing 隐私口径授权提交**（先于采集）→ 渲染服务插桩：先 qr 上线 → 真表端到端验证 → **24h 试运行**（判定：库内出现 qr 事件、无 5xx、哨兵检查无原文）→ 通过后 wm/cmp 并行插桩 → print_dock beacon → admin HTML 原型确认 → admin 实现 → 端到端复核。
2. 回滚：渲染服务 `USAGE_TELEMETRY=off` + 重新部署（单变量停报）；ingest/admin 独立项目可整站下线，不影响产品线主链路；数据库仅追加与按保留期滚动删除，无破坏性 schema 变更。
3. 第二层随下一轮提审（两步发布法）；提审前四捷径真表验证。

## Open Questions / 已知未验证（不阻塞方案，实施期核实）

① 平台转存后渲染 URL 是否留存于用户表格（影响 D3 前提的精确表述）；② tmp_url 生命周期与签名内容（现有证据：compress handler 注释「tmp_url 字节固定」）；③ 平台拉取是否重试/发 HEAD；④ tenantKey 熵与格式（影响假名化强度声明）；⑤ 沙箱 fetch 的 Origin 头取值（不影响令牌通道可行性，生产已实证可外联）；⑥ Neon Marketplace 安装页免费额度最终数值（schema 与接口不受影响）。
====材料四>>>>

## 材料五：tasks.md（v2）

<<<<材料五
# Tasks

> v2（2026-12-21）：按第一轮评审 29 条处置重排。插桩类任务（第 4、5、7 组）落在兄弟仓库，按家族归属规则以轻量任务实施（≤2 个业务源码文件，测试与文档不计入）、不建各自 openspec；实施时在各仓库独立提交。标 [P] 的任务可并行；组内依赖按序号。

## 1. usage_admin 骨架与存储

- [ ] 1.1 初始化 npm 项目：TypeScript + vitest + `@vercel/node` + `@vercel/functions` + `@neondatabase/serverless`；目录 `api/`、`lib/`、`site/`；回填 CLAUDE.md §2 快速命令
- [ ] 1.2 复用家族 Neon 实例另建库；`schema.sql` 建 `events`（design D4 v2：含 `env`/`subject_kind`/`subject_hash`，无 content_hash）+ `login_failures` + 三索引；`.env.example`（`DATABASE_URL`、`INGEST_TOKEN_QR/WM/CMP/SCAN/SPLITMERGE`、`USAGE_ADMIN_PASSWORD`、`SESSION_SECRET`、`CRON_SECRET`）
- [ ] 1.3 ingest 端点 `/api/track`：双通道（服务器令牌 / 浏览器 Origin+2KB 原始字节前置+显式 JSON.parse）+ **按线封闭 schema**（params 键白名单+枚举、`reserved` 拒收、`err_kind` 枚举、`tk` 16hex 校验、浏览器通道禁 `subject_hash`）+ 哨兵值隐私测试（发送含 `PRIVACY-SENTINEL` 的 data/src/text，断言库内全字段与错误响应、日志均无该串）
- [ ] 1.4 聚合查询 `/api/admin/stats`：product_line × 时/日桶 GROUP BY、已捕获错误率、params 档位分布、活跃主体（按 `subject_kind` 分列）、`env='prod'` 过滤；集成测试连真实 Neon（原则 6 零 Mock）
- [ ] 1.5 保留期清理 `/api/cron/cleanup`：`CRON_SECRET` Bearer 校验（官方机制）、每日 Vercel cron 删超 90 天行；测试清理边界与未授权 401

## 2. 项目创建、域名与合规前置（插桩的前置，先于一切采集上线）

- [ ] 2.1 Vercel 项目 `usage-admin` 创建（函数区域 aws-ap-southeast-1）+ `admin.snapdiff.app` 绑定 + 项目专属 CNAME + 断代理直连 200（家族流程）+ env 配置核对
- [ ] 2.2 已上架 listing 隐私协议/合规自检清单补「匿名用量上报」口径（含双向偏差、渲染 URL 进边缘缓存键的既有事实、第二层 tk、runtime 日志不含查询串的实测）——文案备好后【需项目方授权，不自动执行】按「编辑已有 listing」通道提交发布，先于第 4 组上线

## 3. admin 站点

- [ ] 3.1 可交互 HTML 原型（登录 / 总览曲线 / 产品线过滤 / 档位分布 / 活跃主体空态 / 导出 / 口径说明文案），B端视觉基线，**用户确认后定稿**（原则 10）
- [ ] 3.2 登录会话：密码 POST → HttpOnly+SameSite=Strict+HMAC cookie；失败锁定**落库**（IP+账号 5 次/10 分钟，可断言场景：第 5 次失败后正确密码也被拒，10 分钟后解除）；中间件守全部 `/api/admin/*`，未认证响应体不含事件字段
- [ ] 3.3 总览视图：近 1/7/30/90 天（上限 90 天）请求量与已捕获错误率曲线 + 双向偏差清单口径说明（缓存↓/伪造与重试↑/超时终止与冷启动↓/第二层 tk 台阶；识别线第二层前为盲区）
- [ ] 3.4 产品线过滤 + 档位分布 + 活跃主体视图（含空态）+ CSV 导出
- [ ] 3.5 组件测试：过滤 / 空态 / 导出内容与过滤条件一致性 / 未登录拒显

## 4. 渲染服务插桩（先 qr 单线试运行，通过后 wm/cmp [P]）

- [ ] 4.1 qr-render-api：`lib/telemetry.ts`（`waitUntil` 响应后上报、总预算 5s+重试 1 次、`tk` 读取透传、`USAGE_TELEMETRY` 开关）+ handler 调用 + 单测（响应先于上报写出【ingest 延迟 3s 断言】/ 哨兵值不出现在事件任何字段 / fetch stub 注入断言吞错——单元边界）
- [ ] 4.2 qr 部署 + 真表端到端：唯一参数（含时间戳的 data，绕 24h 缓存）触发真渲染 → `events` 表见行（env=prod）→ SQL 抽查无原文
- [ ] 4.3 **qr 24h 试运行**（独立门）：判定=库内 qr 事件持续产生、无 5xx、哨兵复查无原文、Vercel 函数无新增报错；不通过则停报回滚（env off + 重新部署）排查后再放行
- [ ] 4.4 [P] wm-render-api / compress-render-api 同构（重点：`text`/`src` 哨兵断言）+ 各自真表端到端（同 4.2 判据）
- [ ] 4.5 渲染仓 `.env.example` 补 `TELEMETRY_URL`/`TELEMETRY_TOKEN`/`USAGE_TELEMETRY`（各仓自持，与 ingest 侧 `INGEST_TOKEN_*` 配对核对）

## 5. print_dock beacon（浏览器通道）

- [ ] 5.1 beacon 模块（visit + 打印预览/Word 套打执行/写回三个关键功能事件；`sendBeacon` text/plain；**不含 subject_hash/URL/referrer/内容**）+ 组件测试（字段白名单、触发）
- [ ] 5.2 部署后浏览器实测：访问页面 → `events` 表 visit 事件落库（env=prod）；无代理直连复核

## 6. 月度对账与观测

- [ ] 6.1 建立「月度对账」清单：Vercel 用量页各项目函数调用总数 vs `events` 库行数（量化冷启动/超时丢失量级，验证口径标注是否充分）；首轮读数落 `docs/`

## 7. 第二层·租户粒度（随下一轮提审；四捷径仓各 ≤2 个业务源码文件）

- [ ] 7.1 qr/watermark/compress 三捷径：渲染 URL 附加 `tk=SHA-256(pepper+tenantKey)` 前 16 hex（design D3）；单测：tk 格式与 ingest 校验规则一致（16hex、小写）
- [ ] 7.2 [P] 识别捷径：execute 结束匿名 beacon 经**令牌通道**（product_line=scan + action + ok；token 内置包内，边界已声明）+ 单测
- [ ] 7.3 四包真表验证（调试助手/真表）+ `npm run pack` 打包
- [ ] 7.4 【需项目方授权，不自动执行】按两步发布法提审（先 metadata 验证管道、再换代码包，CONTEXT.md:15 既定策略）

## 8. 文档同步与签退

- [ ] 8.1 usage_admin/CLAUDE.md §2–§7 回填实测命令；家族根 CLAUDE.md 目录索引核对含 usage_admin（已落盘，核对即可）
- [ ] 8.2 建 `docs/e2e-test-cases.md` 基线（B端合并后 e2e 对账要求）；全量测试绿 + `/opsx:verify`（门控3）+ 独立 Review

## Workflow follow-up

- 合并 master 后按门控清单跑完整 e2e 全通过才 push（原则 11）
- 授权 archive 后做架构回顾与文档同步
====材料五>>>>

## 材料六：第一轮评审发现清单（原文）

<<<<材料六
# 跨模型独立评审报告 · usage_admin（第一轮）

> 按要求没有调用工具，也没有读取文件，以下结论只依据消息里的材料一至材料八。

## 发现清单

### P0（会丢数据 / 泄露隐私 / 方案不成立）

**P0-1 「fire-and-forget」和「不增加延迟」两个承诺不能同时成立：要么事件系统性丢失，要么出图变慢**
- 位置：材料四 D6；材料二「渲染服务旁路上报」及其 Scenario「上报失败不影响出图」；材料八三个 handler 的 `res.send(...)` 后直接结束。
- 问题：D6 写的是「事件在渲染完成后发送，故不增加用户可感延迟」，但没说明调用放在 `res.send` 之前还是之后，也没说是否 `await`。
  - 如果 `await` 上报再 `send`：超时时每次出图最多多等 1s（按 Risks 是 2s），直接违背 Scenario 里的「无额外延迟用户可感」。
  - 如果不 `await`、或放在 `send` 之后：Serverless 实例在响应结束后可能被冻结或回收，还在路上的 fetch 不保证发完。这是系统性丢事件，丢多少不可知。
  - D6 计划的单测只断言「上报失败不抛出」（stub fetch），这类丢失测不出来。
- 依据：D6 原文「事件在**渲染完成后**发送，故不增加用户可感延迟」；材料二「无额外延迟用户可感」；材料八 `res.send(png);` 之后 handler 返回。design 和 tasks 全文都没有出现响应后继续执行的机制（例如平台的 `waitUntil` 类能力），这个机制是否可用见「未能验证项」。

**P0-2 `content_hash`（未加盐 SHA-256 前 12 hex）对低熵内容可以穷举还原，等于变相落了原文**
- 位置：材料四 D4 `content_hash text?（SHA-256 前 12 hex）`；材料二「隐私红线」只保留「内容 SHA-256 前缀（去重用）」；材料四 Goals「落库即可公开审计」。
- 问题：
  - qr 的 `data` 常见内容是手机号、工号、身份证号、短链。以手机号为例，11 位号段空间约 10^10（≈2^33），远小于 2^48，截断前缀几乎一一对应，离线字典攻击几秒就能还原。
  - Goals 还要求「落库即可公开审计」，这会把可还原的哈希暴露给更多人。
  - 整个 spec 没有任何视图或查询使用 `content_hash`（材料三的用量视图、活跃租户、导出都不用），收集它没有对应需求，违背最小必要原则。
- 依据：D4、材料二原文；材料三各 Requirement 都没有引用 content_hash。
- 修正方向：删掉这个字段；或者改成 HMAC，密钥只放在渲染服务端（不能放进捷径包），并在 spec 写明用途。

**P0-3 按现网流量密度，Neon 冷启动加 1s 客户端超时，丢的可能是大多数事件，不是「少量」，而且会扭曲趋势**
- 位置：材料四 Risks 第 2 条；D6 `AbortSignal.timeout(1000)`；评审说明专项 6 给出的「当前 30 分钟 5 次调用」。
- 问题：
  - Risks 自己承认冷启动「首次延迟可超 1s 预算」。按 30 分钟 5 次估算，平均间隔约 6 分钟。如果 autosuspend 阈值不超过这个间隔，大部分事件都会撞上冷启动，被 1s 超时中止。
  - 丢失比例和流量密度负相关：低峰丢得多，高峰丢得少。这直接推翻「趋势/有无使用判断不受影响」。
  - 客户端中止后，服务端 INSERT 可能仍然完成，所以「失败计数」也不等于「丢失数」。
- 依据：Risks 原文「冷启动窗口丢少量事件」「趋势/有无使用判断不受影响」；D6 `AbortSignal.timeout(1000)`。autosuspend 阈值不在材料内，本条成立的前提已列入「未能验证项」。

### P1（执行会出错 / 明显前后矛盾）

**P1-1 水印文字 `text` 不在隐私红线和测试断言里；各产品线 `content_hash` 的输入没有定义**
- 位置：材料二「隐私红线」只列了「qr 的 `data` 参数、wm/compress 的源图 URL」；D6 单测只断言「不含 `data`/`src` 原文」；任务 3.2 只「重点断言 `src`」。
- 问题：
  - 材料八 wm handler 读取 `text: String(req.query.text ?? '')`，这是用户输入的水印文字（公司名、人名、密级标识），属于内容原文。D4 的 wm params 白名单没收它，但 spec 红线和测试都没覆盖，后续改代码很容易漏进 params 或 `content_hash`。
  - wm/cmp 的 `content_hash` 到底对谁算（src URL、图片字节，还是 text）没有定义。对带签名的 tmp_url 算哈希，去重没有意义。
- 依据：材料八 `text:` 参数；材料二、D6、任务 3.2 原文。

**P1-2 红线只靠客户端自觉，ingest 没有按产品线的封闭 schema**
- 位置：材料四 Goals「原文在摄取前被排除」；D4 `params jsonb`、`reserved jsonb`、`err_kind text?`；任务 1.3 隐私断言只查「库内无 `data`、`src` 原文」。
- 问题：
  - `params` 和 `reserved` 是任意 jsonb，ingest 侧没有写明 key 白名单、枚举值、`additionalProperties` 关闭。`reserved` 号称「v1 不写」，但没有规定 ingest 必须拒收或剥离。
  - `err_kind` 没有限定为枚举。如果实现成取 `e.message`，RenderError 的消息可能带上 src 或 data 片段（render.ts 不在材料内）。
  - 任务 1.3 只按字段名查，同样内容换个字段名就绕过去了。
- 依据：上述原文；材料八 `res.status(e.status).json({ error: e.message })` 说明 RenderError 的 message 会被原样外抛，内容不受约束。

**P1-3 渲染端点公开，令牌通道会替任何人转发事件（混淆代理），D3「令牌通道隔离」不成立**
- 位置：材料四 D3 残余风险「ingest 有令牌通道隔离，浏览器事件无 `tenant_hash` 写权限」；Risks「令牌通道隔离」；D2 Origin 白名单。
- 问题：
  - 材料八注明渲染接口「无鉴权」。任何人都能请求 `qr.snapdiff.app/api/code?data=<随机>&tk=<任意串>`，渲染服务会带着合法的 `LINE_TOKEN` 把伪造事件和伪造 `tk` 转发给 ingest。不需要 pepper 就能注入任意 tenant_hash；拿到 pepper 再知道某个 tenantKey，还能冒充指定租户。
  - spec 和任务都没有对 `tk` 做格式校验（16 hex）。攻击者可以把任意字符串（包括别人的个人信息）塞进 `tenant_hash` 并落库。
  - Origin 头对非浏览器客户端可以随意伪造，白名单只能挡跨站浏览器。D2 也没限定浏览器通道只能写 `product_line=print_dock`、不能写 `tenant_hash`。
  - 每次加随机参数的请求都会绕过缓存、触发一次 Neon INSERT，形成配额放大，风险会传导到 Risks 里的「Hobby 单团队连带暂停」。
- 依据：材料八「无鉴权、无状态」；D2、D3 原文；材料二「租户粒度上报」没有任何 tk 校验要求。

**P1-4 识别捷径的 beacon 既没有可用的 ingest 鉴权通道，也没有合法的 `product_line`**
- 位置：材料二「租户粒度上报」中识别捷径 beacon；任务 6.2；D2 双通道；材料二白名单 Scenario。
- 问题：
  - 识别捷径跑在飞书沙箱服务端：藏不住 token，也不会带 `print-dock.snapdiff.app` 的 Origin。D2 两个通道它都过不了。
  - 白名单是「qr/wm/cmp/print_dock/split_merge」，没有识别线。按 spec 自己的 Scenario「product_line 不在白名单 → 4xx 且不写入」，6.2 的事件会全部被拒。
- 依据：D2「Origin 白名单（`print-dock.snapdiff.app` + 本地开发）」；材料二白名单原文；材料七-1「识别 v5 走 tmp_url 直拉」。

**P1-5 渲染服务不会转发 `tk`，第二层上线后 tenant_hash 仍然永远为空**
- 位置：材料四 D6；任务 3.1–3.3、6.1。
- 问题：
  - 第二层的 `tk` 挂在渲染 URL 上，必须由渲染服务读 `req.query.tk` 并放进事件。D6 和 3.x 都没有这一项，6.1 只改捷径侧。
  - 照现在的任务执行，第二层提审上线后 tenant_hash 也采不到。
  - 事后补就要再动三个渲染仓，还会和 ≤2 文件规则冲突（见 P2-8）。
- 依据：D6 的事件组装描述不含 tk；任务 6.1 只写「渲染 URL 附加 `tk`」。

**P1-6 上报超时预算三处数字互相矛盾；「内存指标」根本没法观测**
- 位置：材料二「上报预算 ≤1s」；D6 `AbortSignal.timeout(1000)`；Risks「ingest 预算放宽至 2s 且失败计数进内存指标」；任务 3.1 引用 D6，任务 5.2「观察一周后复核」。
- 问题：
  - 1s 和 2s 并存，「ingest 预算」说的是客户端超时还是服务端处理时间也不清楚。
  - 失败计数如果放在渲染函数内存里，按实例分散、重启即清零；也没有任何读取端点或落库。Hobby 运行日志只留 1 小时，CLI 实测只能查 30 分钟。任务 5.2 的「观察一周」没有数据来源，执行不了。
- 依据：上述原文；材料六-1「Hobby 1 hour of logs」、六-3「search the last 30m」。

**P1-7 保留期清理和「聚合视图不受影响」矛盾，和回滚节「只追加不删改」也矛盾**
- 位置：材料二 Scenario「保留期清理……聚合视图不受影响」；D5「聚合 API 一律 `GROUP BY` 现算……远不需要物化」；Migration 第 2 条「数据库只追加不删改」；任务 1.5 每日 DELETE。
- 问题：
  - 聚合是从原始行现算的，删了原始行，覆盖该区间的聚合必然变化，超过 90 天的趋势永久丢失。按这个设计，这个 Scenario 不可能通过。
  - 「只追加不删改」和每日 DELETE 直接冲突。
- 依据：上述原文；任务 1.5 没有汇总表。

**P1-8 内存级登录锁在 Serverless 上实际无效，而且和 spec 要求冲突**
- 位置：材料三「防爆破」Scenario「正常凭据不受历史失败影响」；D5「失败 5 次锁 10 分钟（内存级，重启失效）」；任务 2.2。
- 问题：
  - 函数多实例、冷启动都不共享内存，攻击者并发请求就能绕过计数，残余风险远大于 D5 写的「重启失效」。
  - 反过来，如果按来源或全局锁定，正常管理员会被同一来源或攻击者的失败次数锁住，和「正常凭据不受历史失败影响」冲突。
  - 这个 Scenario 写不出稳定的测试。已经有 Neon，计数应该落库。
- 依据：上述原文。

**P1-9 任务顺序不成立：域名排在最后，但插桩依赖这个域名；第 3 组的 [P] 和「先 qr 试运行 24h」互相打架**
- 位置：Migration 第 1 条把「域名绑定 + 断代理直连验证」放在最后；D6 写死 `https://admin.snapdiff.app/api/track`；第 3 组标题「[P]……先 qr 后 wm/cmp」；任务 3.4「三服务部署后」；第 5 组排在第 3、4 组之后。
- 问题：
  - 渲染服务和 print_dock beacon 上线时，ingest 域名还没绑定，插桩是对着一个不存在的地址上报。
  - [P] 意味着组内可以并行，标题却要求串行；24h 试运行既没有单独任务，也没有「验证无误」的判定标准。3.4 把三个服务打包验收，进一步抹掉了这个顺序。
  - 第 6 组 [P] 和组内 6.1→6.3→6.4 的依赖同样矛盾。
- 依据：上述原文。

**P1-10 合规披露晚于数据采集；修改 listing 隐私口径这一步没有标授权**
- 位置：Goals「第一层（零审核）部署当天开始积累」；任务 7.2 放在最后一组。
- 问题：
  - 第一层一部署，已上架的三个捷径就开始把使用数据发往一个新服务，而隐私协议和合规自检的补充（7.2）排在签退阶段。
  - 修改已上架 listing 的隐私口径本身属于开发者中心的 listing 编辑操作，可能触发审核，但 7.2 没像 6.4 那样标「需项目方授权，不自动执行」。
- 依据：任务 7.2 原文「对应新版开发者中心 6 必填项」；D8 和任务 6.4 的授权标注作为对照。

**P1-11 函数超时或崩溃类错误一条事件都不会产生，错误率会被系统性低估**
- 位置：D6「handler 内 2 行调用」；材料八 wm/cmp `export const maxDuration = 30`。
- 问题：
  - 大图拉取或解码超过 30s 时函数被平台直接终止，内存溢出同理，handler 里的上报代码执行不到。而这恰恰是 wm/cmp 最重要的一类错误。
  - 上报本身也占用 `maxDuration`：渲染跑到约 29s 时，无论同步等上报还是响应后继续上报，都会被截断。上报超时预算和 30s 上限的关系没有写。
- 依据：材料八注释「放宽到 30s（hobby fluid 上限内）」；材料四全文没有出现 maxDuration。

### P2（应当修改）

**P2-1 D1 的 Blob 证据链超出了原文能支持的范围**
- 位置：D1「证据」句。
- 问题：
  - 原文是「Use when multiple processes may update the same blob」，属于建议用法，D1 写成了「需」。
  - 原文没有提到「后重试」，也没有提到 append。材料六-4 的参数表注明是「节选」，「参数表中无原子 append 语义的参数」是摘录者的批注，不是官方原文。用节选里没有来推出没有 append，这一步越界。
  - 「静默丢事件」取决于 `allowOverwrite` 的默认行为，原文没给出语义。如果默认禁止覆盖，朴素追加会显式报错而不是静默丢失。
  - `ifMatch` 是官方文档推荐的机制，称之为「自造脆弱方案」和原文相悖。
  - 每事件一个对象（`addRandomSuffix`，参数表里就有）完全没有并发冲突，ADR 没有讨论。否决 Blob 真正站得住的理由是聚合成本（列举加全量读取），应改用这一条。
- 依据：材料六-4 原文和参数表。

**P2-2 退出条件和否决理由自相矛盾；「新增厂商」与既定事实不符**
- 位置：D1 否决项和退出条件。
- 问题：
  - Upstash 被否决的理由是「聚合仍要代码」，退出时却切到 Upstash 并声称「schema 兼容」。这和 D5「一律 GROUP BY 现算」不兼容：Redis 没有 jsonb 和 GROUP BY。
  - 「新增厂商」不成立：材料七-3 写明 split_merge 已经在用 Upstash Redis。
  - 退出条件没考虑「复用家族已有 Neon（另建库）」这个更自然的选项。
- 依据：D1 原文；材料七-3 L15。

**P2-3 split_merge 接入边界和既定事实存在冲突**
- 位置：proposal「将来要复用同一套基础设施」；D4 `reserved jsonb`；D2 只有 `LINE_TOKEN_QR/WM/CMP`。
- 问题：
  - 材料七-3 L14 规定插件「除飞书接口和这个自有服务端之外……不请求别的域名」，L15 规定使用统计上报由 split_merge 自己的服务端承接。所以将来只能走「split_merge 服务端 → ingest」这条服务器间链路，需要单独的线路令牌，D2 没有预留，spec 也没写明「插件不得直连 admin 域」。
  - split_merge 的归属标识是 `SHA-256(baseId)` / `app_token` 一级，L42 写明「无企业级 `tenant_key`」，和本方案 `tenant_hash`（加盐的 tenantKey）口径不同。如果将来写进同一列，「活跃租户」视图会混用两种口径，违背材料三自己说的「不混口径」。
  - split_merge 的 Neon 在 `aws-ap-southeast-1`、函数在 `hkg1`；本方案没写 Neon 区域和函数区域。跨洋 INSERT 会进一步挤占 1s 预算。
- 依据：材料七-3 L14、L15、L42。

**P2-4 proposal 和 design 的「30 分钟」说法与官方文档不一致**
- 位置：proposal Why「仅保留 30 分钟……之外历史完全不可查」；design Context。
- 问题：官方文档写的是 Hobby 运行日志保留 1 小时、Observability 可回看 12 小时。30 分钟只是 CLI 对 metrics 和 logs 查询的限制。动机本身仍然成立（12 小时同样不够），但事实表述应该改正。
- 依据：材料六-1「Hobby | 1 hour of logs」；六-2「look back 12 hours on Hobby」；六-3。

**P2-5 proposal 写「四个捷径的渲染 URL 附加 tk」，但识别捷径没有渲染 URL**
- 位置：材料一 What Changes 第二层。
- 依据：同一句后半段写识别捷径「使用全程不经过现有任何后端」；任务 6.1 也只改三个捷径。

**P2-6 「保守下界」并不是一个下界，而且各产品线、各阶段的偏差程度不同**
- 位置：proposal、材料二边缘缓存 Scenario、材料三、Risks 第 1 条。
- 问题：
  - 存在向上的偏差：P1-3 的伪造注入，以及平台拉取可能重试导致一次执行产生多条事件。事件的实际含义是「函数调用」，不是「用户执行」。
  - 存在缓存以外的向下偏差：P0-1、P0-3、P1-11。界面口径说明只提缓存。
  - qr URL 是确定性的，缓存命中多；wm/cmp 带签名 tmp_url，命中可能少。产品线之间的对比因此有偏。
  - 第二层加上 `tk` 后缓存键按租户拆分，命中率下降，计数会出现台阶式跳变，后台应该标出这个分界点。
  - 识别捷径第一层看不到，这一点在 proposal 能力描述里有，但 spec 里没有对应条款，材料三的界面说明也没有。
- 依据：上述各处原文；材料八 compress 注释「tmp_url 字节固定」。

**P2-7 环境变量和密钥清单错位**
- 位置：D3、任务 1.2、任务 6.1。
- 问题：
  - ingest 不计算 tk，也没有 tenantKey 可供校验，在 ingest 配置 `USAGE_PEPPER` 没有任何作用；6.1 的「双端单测对齐（捷径与 ingest 同输入同哈希）」也就无从谈起。
  - pepper 本来就会随捷径包公开，放进 `.env.example` 当密钥管理只是形式。
  - `USAGE_TELEMETRY` 属于渲染服务的变量，却列进 usage_admin 的 `.env.example`。
  - 缺少会话 HMAC 签名密钥（D5 需要）和 cron 端点保护密钥。每日 DELETE 端点如果不受保护，会是公开可触发的删除入口。
  - 三个渲染项目自己的 `LINE_TOKEN_*`、ingest 地址没有配置任务。
- 依据：D3、D5、任务 1.2、6.1 原文。

**P2-8 「每仓 ≤2 文件」和任务描述实际不符**
- 位置：第 3 组标题；任务 3.1「`lib/telemetry.ts` + handler 2 行 + 单测」；任务 4.1「beacon 模块 + 组件测试」。
- 问题：每仓至少要动 3 个文件（模块、调用点、测试）。如果再按家族规则同步 README 和 `.env.example`，还会更多。规则和任务需要二选一明确：要么改写规则口径（例如测试不计入），要么改写任务。
- 依据：材料七-4 L24「配套插桩（≤2 文件）」。

**P2-9 第二层 Scenario 的 THEN 条件和现网 URL 本身就冲突**
- 位置：材料二「渲染 URL 携带租户哈希」THEN「不含 tenantKey 原文与其他表格/用户身份信息」。
- 问题：qr URL 里本来就有 `data`（表格单元格内容），wm URL 里有 `text` 和签名 `src`，按字面这条 THEN 必然失败。应该改成「除既有渲染参数外不新增身份信息」。另外，这些 URL 会出现在 Vercel 请求日志（Hobby 保留 1 小时）和边缘缓存键里，现在第二层又加上 `tk`，这些都应该写进 7.2 的合规口径。
- 依据：材料八各 handler 的 query 参数；材料六-1。

**P2-10 spec 和任务之间有覆盖缺口**
- 材料三要求「时/日/周」，材料二和任务 1.4 只有「时/日」桶。
- 材料三的「参数档位分布」视图在第 2 组没有对应任务（1.4 只做了 API）。
- CSV「与当前过滤条件一致」只测了「导出触发」（2.5）。
- `tk` 透传、`tk` 缺失照常入库、浏览器通道禁写 `tenant_hash`，在 1.3 都没有测试。
- print_dock 的「关键功能」没有定义清单；beacon 没写明不得带 `location.href`/`referrer`。如果页面 URL 带表格或 base 参数，就会泄露。

**P2-11 测试会污染生产数据，而且被缓存命中时会误判失败**
- 位置：任务 1.4「连真实 Neon」、3.4、4.2。
- 问题：
  - 没有区分测试库/分支，也没有给测试事件打标记，测试事件会混进正式统计。
  - 3.4 如果复用已经请求过的参数，会命中 24h 缓存、不产生事件，测试会被误判为失败。必须用唯一参数绕过缓存。

**P2-12 「单变量停报」可能不是即时生效的**
- 位置：Migration 第 2 条、任务 3.4。
- 问题：环境变量改完是否需要重新部署才生效，材料里没有依据（见「未能验证项」）。回滚步骤和 3.4 的演练应把「重新部署」和生效时延写进去。

**P2-13 有 SHALL 不可测**
- 位置：材料二「无额外延迟用户可感」「趋势与有无使用判断有效」；材料三「不泄露数据」「正常凭据不受历史失败影响」。
- 问题：应改成可以断言的形式，例如「响应在上报发起前已写出」「p95 增量 ≤ X ms」「锁定按 IP 加账号维度、上限为 N」。

### P3（改进建议）

- **P3-1**：D1 没有写连接方式。Serverless 环境下逐次建 TCP 连接容易耗尽连接数，建议明确驱动和连接池策略，并把 Neon 和函数放在同一区域。
- **P3-2**：2KB 上限要在 JSON 解析前对原始字节判断，否则平台自动解析请求体后才检查，起不到限流作用；`text/plain` 请求体要显式 `JSON.parse`。会话 cookie 建议加 `SameSite=Strict`，防登录 CSRF。
- **P3-3**：Goals 写「哪些租户在用」，但后台只展示哈希，只能回答「有多少租户在用」。如果项目方要用 pepper 回查特定租户，应该在 spec 里如实写明这种重识别能力及其边界。
- **P3-4**：proposal 把根 CLAUDE.md 增补归属规则列为本 change 的产出，但材料七-4 显示该节已经由项目方确认写入，应改为「核对」。
- **P3-5**：线路令牌没有轮换流程；ingest 应明确不得在日志或错误响应里回显请求体。

## 专项结论

**专项1：存储选型 ADR 的证据链。** 选 Neon 的结论可以成立，但证据链有缺陷：
- 「需」「后重试」「追加不是原子操作」「静默丢」「自造脆弱」这几处都超出了材料六-4 原文的支持范围。「无 append」只能依据一份节选表加摘录者批注，推不出来。每事件一个对象的方案没有讨论（P2-1）。
- 退出条件切回已否决的 Upstash，和 D5 冲突；「新增厂商」和材料七-3 不符（P2-2）。
- 和 split_merge 的存储组合在厂商上一致，但区域、归属口径、接入链路都没有对齐（P2-3）。
- 「Vercel Postgres 并入 Neon」和材料六-5 一致。
- 另外，冷启动风险是选择 Neon 后带来的新增丢数风险，ADR 没有计入（P0-3）。

**专项2：隐私红线闭环。** 没有闭环：
- 可还原的 content_hash（P0-2）。
- wm `text` 遗漏（P1-1）。
- ingest 没有封闭 schema，`params`/`reserved`/`err_kind`/`tk` 都可以被写入任意内容（P1-2）。
- 公开渲染端点和可伪造的 Origin 让注入成为可能（P1-3）。
- URL 本身已经带着 `data`/`text`/签名 `src`，会进入 Vercel 日志和缓存键（P2-9）。
- print_dock 的 beacon 可能带出页面 URL 参数（P2-10）。
- 错误响应只要不回显请求体就不会带回原文，但 spec 没有规定（P3-5）。

**专项3：spec、design、tasks 三向一致性。**
- spec 有要求、任务没覆盖：tk 透传（P1-5）、识别线 product_line 和通道（P1-4）、周粒度/档位分布视图/导出一致性/tk 测试（P2-10）。
- 三者说法冲突：「聚合不受影响」「只追加不删改」与每日 DELETE（P1-7）；1s 和 2s 预算（P1-6）；pepper 放在 ingest 端（P2-7）；proposal 的「四个捷径」（P2-5）。
- 能力名、域名、路径 `/api/track` 三处一致。

**专项4：已知偏差与预算口径。**
- 上报超时预算互相矛盾：spec 和 D6 是 1s，Risks 是 2s（P1-6）。
- 「保守下界」不是真正的下界，偏差程度因产品线和是否上第二层而不同；界面说明里没有冷启动丢失，也没有识别线盲区（P2-6）。
- 冷启动丢失和流量密度相关，这一点推翻了「趋势有效」（P0-3）。
- 和 90 天保留期没有直接冲突，但保留期清理本身和聚合承诺冲突（P1-7）。

**专项5：任务可执行性。**
- 域名排在插桩之后（P1-9）。
- [P] 和「先 qr 试运行 24h」矛盾，24h 试运行没有单独任务（P1-9）。
- ≤2 文件和任务描述不符（P2-8）。
- 5.2 的观测执行不了（P1-6）。
- 第二层提审授权（6.4）写得清楚，但 7.2 的 listing 编辑漏标授权，而且排在采集开始之后（P1-10）。
- 回滚需要补上重新部署这一步（P2-12）；整站下线不影响主链路这一点成立。

**专项6：验收可测性与数字核对。**
- 12 hex = 48 bit。90 天内最多约 27 万行（按日约 3000 条估算），碰撞概率 ≈ n²/2^49 ≈ 1.6×10⁻⁴，去重够用，问题在可还原（P0-2）而不在碰撞。
- `tk` 16 hex = 64 bit，按 1 万个租户算碰撞可以忽略，但缺格式校验（P1-3）。
- 单条事件 JSON 估计 300–400 字节，2KB 上限余量充足。
- 每天跑一次 DELETE 超过 90 天的行，实际保留 90–91 天，满足「≥90」。
- 30s 的 `maxDuration` 没有给上报预留空间，超时类错误观测不到（P1-11）。
- 量级估算：30 分钟 5 次约合每天 240 次，「日几百」成立；「几千」属于增长假设。
- 不可测的 SHALL 见 P2-13。

## 未能验证项

1. 飞书平台转存附件后，用户表格里是否还保留渲染 URL 这个字符串。D3 的前提是保留，而材料七-1 只写了「平台服务端拉取转存」。
2. tmp_url 是每次执行都变还是每个附件固定，以及签名里是否带文件或租户标识。这决定 wm/cmp 的缓存命中率和 P2-6 的偏差程度。
3. Vercel（Hobby + fluid）在响应结束后是否冻结实例、是否有响应后继续执行的能力（如 `waitUntil`），以及客户端中止后服务端 INSERT 是否仍然完成。P0-1 和 P0-3 的严重程度取决于这几点。
4. Neon 免费档的 autosuspend 阈值、冷启动时长、额度，以及同一团队和 split_merge 共用时的项目数上限。
5. Vercel 改环境变量是否需要重新部署；cron 端点的官方保护机制；Hobby cron 的触发精度。
6. Blob `allowOverwrite` 的默认语义（静默覆盖还是报错）；完整参数表是否真的没有 append。
7. 飞书 FaaS 沙箱对外 fetch 是否需要声明域名白名单、请求带什么 Origin。这影响 P1-4，以及 6.x 可能还要再动的文件数。
8. 飞书平台拉取渲染 URL 时是否会重试、发 HEAD 请求、超时多久（handler 对非 GET 返回 405）。
9. qr 服务没有导出 `maxDuration` 时的默认上限；`lib/render` 里 RenderError 的消息是否包含 src 或 data 片段。
10. Vercel 请求日志是否记录完整查询串；边缘缓存键和缓存对象的留存细节。
11. tenantKey 的熵和格式（是否可被枚举）。这决定 D3 里「不可反推」能否成立。
12. Upstash「免费档出口带宽受限」的说法；新捷径包发布后是否所有租户都会自动更新（第二层过渡期的覆盖率）。
13. CONTEXT.md:15 的「两步发布法」原文没有收进材料七，只能沿用方案里的转述。
14. 「30 分钟 5 次调用」出自评审说明，不在材料一至八里，所以 P0-3 的流量密度推算建立在这个转述上。
====材料六>>>>

## 材料七：处置表（起草方逐条处置）

<<<<材料七
# 第一轮评审处置表（2026-12-21）

评审方：Claude Opus 5.5 High（Antigravity 单次调用，5 分 48 秒，额度读数不变）；报告 29 条（P0×3 / P1×11 / P2×13 / P3×5，部分编号含多条子项）。逐条核实分三档；「成立/部分成立」均已在四件套 v2 落实，不成立/不采纳的写明理由。核实补做的外部事实核查（均有官方出处，2026-12-21）：

- `@vercel/functions` 的 `waitUntil` 支持 Node 运行时，不阻塞响应、共享函数超时（vercel.com/docs/functions/functions-api-reference/vercel-functions-package）
- Neon Free：5 分钟不活动即挂起，**不可关闭**（neon.com/docs/introduction/plans：Free "5 min inactivity; cannot disable"）——坐实 P0-3 前提
- Vercel cron 官方以 `Authorization: Bearer $CRON_SECRET` 调用任务端点（vercel.com/docs/schedules/cron-jobs/manage-cron-jobs）
- Node 函数 maxDuration：Fluid 下各档默认 300s（vercel.com/docs/functions/configuring-functions/duration）；wm/cmp 现网自设 30s
- 本会话实测（第一轮材料外补充）：Vercel runtime 日志 `requestPath` 不含查询串；qr 未导出 maxDuration

| 编号 | 判定 | 处置 |
|---|---|---|
| P0-1 | 成立 | 改用 `waitUntil`（响应先写出、上报不阻塞响应、共享函数超时）；spec 措辞改可测式 |
| P0-2 | 成立 | v1 删除 `content_hash`（无消费方，最小必要；去重需求如出现以渲染侧密钥 HMAC 重新评估）；wm `text` 并入红线 |
| P0-3 | 成立 | 预算改 5s+超时重试 1 次（首试唤醒库）；口径改「事件=成功记录数，冷启动丢失为已知向下偏差」；对账=Vercel 用量页月度调用数 vs 库行数；删内存指标 |
| P1-1 | 成立 | wm `text` 进 spec 红线与两处断言；`content_hash` 输入未定义问题随删除消失 |
| P1-2 | 成立 | ingest 封闭 schema：按线 params 键白名单+枚举、未知键拒、`reserved` 收到即拒、`err_kind` 枚举白名单（调用侧映射，禁 e.message）；测试改哨兵值语义断言 |
| P1-3 | 成立（缓解非根除） | `tk` 强校验 16hex；通道字段隔离（浏览器通道限 print_dock 且禁 tenant_hash）；全系统声明运营口径非计费口径；伪造注入残余风险入 Risks |
| P1-4 | 成立 | 通道重定义：服务器令牌通道覆盖 qr/wm/cmp/**scan**/split_merge（各线独立 token），浏览器 Origin 通道限 print_dock；白名单加 `scan` |
| P1-5 | 成立（关键缺口） | 渲染服务 telemetry 第一版即含 `tk` 读取+透传（缺失→空、非法→ingest 拒）；第二层只改捷径仓 |
| P1-6 | 成立 | 统一「waitUntil 内总预算 5s（含 1 次重试）」；观测改月度对账；删内存指标 |
| P1-7 | 成立 | 保留期语义重写：聚合只承诺近 90 天、后台范围上限 90 天并标注；「只追加不删改」改「无破坏性 schema 变更+原始事件滚动删除」 |
| P1-8 | 成立 | 锁定落库（IP+账号 5 次/10 分钟）；Scenario 重写可测式 |
| P1-9 | 成立 | 任务重排：项目创建+域名提前到插桩前；24h 试运行独立任务+判定标准；组级 [P] 修正 |
| P1-10 | 成立 | 隐私协议/合规口径补录提前至第一层采集上线前，标「需项目方授权」 |
| P1-11 | 部分成立 | 超时/OOM 不可观测属实；但 qr 实际默认 300s（fluid，已核），wm/cmp 30s 为自设；口径改「错误率=已捕获错误率」写进 spec 与界面说明 |
| P2-1 | 成立 | D1 证据链重写：核心理由=聚合成本+并发需官方条件写机制（建议用法措辞）；「无 append」标注为节选批注待完整文档复核；补「每事件一对象」讨论 |
| P2-2 | 成立 | 退出条件改「复用家族已有 Neon 另建库（首选）→ Upstash（需自写聚合层）」；删「新增厂商」理由 |
| P2-3 | 成立 | 预留 split_merge 线路令牌；插件禁直连 admin 域（经其自有服务端转发）；字段改 `subject_kind`+`subject_hash` 两线不混列；函数与库同区 aws-ap-southeast-1 |
| P2-4 | 成立 | 措辞改准确：metrics 30 分钟（CLI 实测）/runtime 日志 1 小时/Observability 12 小时，均不足以支撑趋势 |
| P2-5 | 成立 | 改「三个写图捷径」 |
| P2-6 | 成立 | 口径改双向偏差清单（缓存↓/伪造与重试↑/超时与终止↓/冷启动↓/第二层 tk 台阶）；qr 与 wm/cmp 偏差不同写明；识别线盲区进 spec |
| P2-7 | 成立 | env 清单重排：usage_admin 侧 DATABASE_URL/INGEST_TOKEN_*/SESSION_SECRET/CRON_SECRET；渲染仓侧 TELEMETRY_URL/TOKEN/USAGE_TELEMETRY；捷径包 pepper+scan token 写明随包公开边界；「双端同哈希」测试改「格式校验一致性」 |
| P2-8 | 成立 | 家族规则措辞改「≤2 个业务源码文件（测试与文档不计入）」，与全局轻量判据一致（根 CLAUDE.md 已同步） |
| P2-9 | 成立 | THEN 改「除既有渲染参数外不新增身份字段（仅 tk）」；日志实测补充（requestPath 不含查询串、缓存键含完整 URL）进合规口径 |
| P2-10 | 成立 | 聚合桶改「时/日（周由日桶前端聚合）」；档位分布/导出一致性/tk 四态测试补齐；print_dock 关键功能=打印预览、Word 套打执行、写回；beacon 禁 location.href/referrer |
| P2-11 | 成立 | events 加 `env` 列（prod/test）；测试一律 test 桶且后台默认过滤；3.4 用含时间戳唯一 data 绕缓存 |
| P2-12 | 部分成立 | 回滚步骤写明 env 变更需重新部署生效（Vercel 既定行为） |
| P2-13 | 成立 | 三处 SHALL 改可测措辞（响应先于上报写出/锁定落库可断言/未认证响应体不含事件字段） |
| P3-1 | 采纳 | 连接策略：@neondatabase/serverless HTTP 驱动（无长连接），函数与库同区 |
| P3-2 | 采纳 | 2KB 原始字节前置检查、text/plain 显式 JSON.parse、cookie SameSite=Strict |
| P3-3 | 采纳 | 措辞如实化：pepper 随捷径包公开→租户哈希为假名化（非匿名），后台不展示重识别手段 |
| P3-4 | 采纳 | proposal 改「核对家族根目录索引」 |
| P3-5 | 采纳 | ingest 错误响应与日志禁回显请求体（含测试）；令牌轮换=重设 env+重新部署 |

不采纳/未照搬说明：无整条不成立项。P1-11 与 P2-12 判「部分成立」的理由见上表；P1-11 未采纳「start 事件」方案（事件量翻倍、仍救不了被 kill 的函数，口径修正已覆盖）。

遗留给实施期核实的未验证项（不阻塞方案，出处见评审报告「未能验证项」）：①平台转存后渲染 URL 是否留存于表格；②tmp_url 生命周期与签名内容（compress handler 注释「tmp_url 字节固定」为现有证据）；③平台拉取是否重试/发 HEAD；④tenantKey 熵与格式（影响假名化强度声明）；⑤沙箱 fetch 的 Origin 头取值（识别捷径生产已实证可 fetch 外域，通道可行性不受影响）。
====材料七>>>>

## 材料八：外部事实原文摘录（含第一轮后补核的六-7～六-10）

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
L24: 3. **跨仓库 change 归「拥有这套系统」的项目**：其他仓库的配套插桩（≤2 个业务源码文件，测试与文档不计入）按轻量任务实施、不建 openspec，由该 change 的 tasks 索引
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
