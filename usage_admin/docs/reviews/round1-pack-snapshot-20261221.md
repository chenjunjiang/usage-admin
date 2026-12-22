# 跨模型独立评审 · usage_admin 埋点管道与管理后台方案（第一轮）

你是独立评审方，与起草方不是同一个模型。请对下面这套 OpenSpec change 四件套（proposal / specs / design / tasks）做**对抗式评审，偏向证伪**：优先找会丢数据、泄露隐私、前后矛盾、执行不下去的问题，而不是泛泛的最佳实践建议。

你只有这一条消息：不要尝试调用任何工具、不要尝试读取任何文件，通读后直接输出报告。

## 阅读顺序

1. 先读完本节「评审规则与专项」；
2. 按顺序**通读**材料一至材料五（评审对象全文）；
3. 材料六至材料八是事实依据与上下文摘录（官方文档原文、既定事实机械截取、渲染服务源码现状），用于核对材料一至五中的外部论断与转述，按需查阅。

## 材料起止标记

每个材料用 `<<<<材料X` 一行开始、`====材料X>>>>` 一行结束，标记行本身不是材料内容。

## 评审边界（项目方已定，不要建议推翻）

- 本 change 不碰 `feishu_split_merge` 的实现（只在 schema 预留字段形状）；split_merge 自己的计量口径保留在其 PRD。
- 不引入第三方统计 SaaS（大陆可达性 + 隐私口径自持）；不做用户个体身份（只到租户哈希）；不做实时告警与计费。
- 提审动作需项目方授权，任务中标明「不自动执行」。
- 全体系 B端；目录归属规则见材料七（管道归 usage_admin，他仓插桩 ≤2 文件不建 openspec）。

## 专项（每个专项单独给结论；没有发现也必须写「专项N：未发现」）

1. **存储选型 ADR 的证据链**：design D1 论证「Vercel Blob 并发追加会丢事件、需 ETag 条件写防丢」——对照材料六的官方原文逐句核对是否成立；Neon 的选择理由、退出条件是否自洽；与材料七中 split_merge 既定存储组合（Neon Postgres + Upstash Redis + Cloudflare R2）是否一致、有无冲突；「对象存储无原子 append」这一步推理有没有越过原文支持的边界。
2. **隐私红线闭环**：specs 的「不落原文」与 design D2/D3/D4/D6 是否真闭环。专门找漏掉的泄露路径：渲染 URL 本身（含第二层的 `tk` 参数）会作为 `attachment/url` 持久化进用户表格，`tk` 之外 URL 上还有别的参数吗；`params` jsonb、`reserved` jsonb、`err_kind`、`content_len_bucket`、`content_hash` 各字段有没有间接泄露可能；上报失败/校验失败的错误响应与日志会不会带回原文；Vercel 平台侧日志与边缘缓存对 URL 的记录；浏览器 beacon 通道能否被滥用注入伪造事件。
3. **spec ↔ design ↔ tasks 三向一致性**：specs 每条 Requirement/Scenario 在 tasks 里有没有对应任务；每条任务能不能回溯到 spec 或 design 依据；能力名、字段名、文件路径、域名、数字在三者之间是否一致。
4. **已知偏差与预算口径自洽**：边缘缓存「保守下界」的表述在各处是否一致；识别捷径第一层盲区表述；**上报超时预算（design D6 与 Risks 节的数值）是否互相矛盾**；Neon 冷启动丢事件的处理与「保留期 ≥90 天」「计数口径」是否冲突。
5. **任务可执行性**：任务组依赖顺序是否成立；[P] 并行标注与依赖是否矛盾（特别核对「先 qr 试运行 24h 再 wm/cmp」与第 3 组 [P] 标注）；插桩「≤2 文件」与任务描述是否一致；第二层提审授权边界是否清晰；回滚设计（env 开关、独立项目下线）是否真的可执行。
6. **验收可测性与数字核对**：Scenario 的 WHEN/THEN 是否可断言，SHALL 有没有不可测的；数字核对：SHA-256 前 12 hex 做内容去重的碰撞风险与量级估算（当前 30 分钟 5 次调用 → 日几百到几千事件）是否匹配、`tk` 取 16 hex、2KB 上限与 schema 最大行的余量、90 天保留与每日 cron 的配合、`maxDuration` 与上报预算的关系（渲染服务为 30s 上限的函数）。

## 输出格式

- 每条发现单独编号：P0-1、P1-1…；分级 P0=会丢数据/泄隐私/方案不成立，P1=执行会出错或明显前后矛盾，P2=应当修改，P3=改进建议。
- 每条给：位置（材料X + 小节或行）、问题、依据（引用材料或摘录的原文短语，不得凭空引据）。
- 六个专项各有一段结论；没有发现的专项写「专项N：未发现」。
- 报告末尾单列「**未能验证项**」：你无法用所给材料核实、只能标记存疑的点。
- 不要复述方案内容，不要写客套话。

## 材料一：proposal.md（评审对象）

<<<<材料一
# Proposal

## Why

已上架的四条产品线（二维码/水印/压缩捷径、print_dock）全线零埋点，Vercel Hobby 平台侧 metrics 与 runtime 日志仅保留 30 分钟，无法回答「最近有没有人用、哪些租户在用、用量趋势」——2026-12-21 实测确认该窗口之外历史完全不可查。管理后台与用量计量是 B端 体系的标配部件，且 split_merge 的计量（usage_metered）将来要复用同一套基础设施，需要现在把管道与 schema 立起来开始攒数据。

## What Changes

- 新建 usage_admin 系统（本仓库）：事件摄取端点（ingest）+ 存储 + 管理后台站点（`admin.snapdiff.app`，自建鉴权）
- 统一事件 schema：`product_line` 预留 qr / wm / cmp / print_dock / split_merge；隐私红线——不落内容原文（qr `data`、wm 源图签名 `tmp_url` 不存），只记参数形状/档位 + 内容 SHA-256 前缀 + 时间戳 + 成败 + 租户哈希（第二层起）
- **第一层插桩（零审核，Vercel 部署即生效）**：三个渲染服务（qr/wm/cmp）在 handler 内 fire-and-forget 上报；print_dock 前端加匿名 beacon（print_dock 无后端改动）
- **第二层插桩（随下一轮捷径提审；提审动作需项目方授权，不自动执行）**：四个捷径的渲染 URL 附加 `tk=hash(tenantKey)`（faas.md context 字段表已核实的身份字段）；识别捷径（scan）增加匿名 beacon（其使用全程不经过现有任何后端）
- 管理后台：按日/时用量曲线、产品线对比、错误率、（第二层起）活跃租户列表与用量排行；实现前出可交互 HTML 原型确认（原则 10）
- 根 `feishu_table/CLAUDE.md` 增补目录索引与项目归属规则（家族层瘦身第一步，懒拆分）

## Capabilities

### New Capabilities

- `usage-telemetry`: 使用事件的产生、摄取、存储与隐私约束——覆盖两层插桩口径（第一层零审核 / 第二层租户粒度）、事件 schema 与 `product_line` 预留、已知偏差（24h 边缘缓存致计数偏保守、识别捷径第一层不可见）
- `usage-admin`: 管理后台的鉴权、数据视图与聚合查询——admin.snapdiff.app 的访问控制、按产品线/时间维度的视图、split_merge 未来的接入边界

### Modified Capabilities

（无——既有产品线的对外功能行为不变，仅新增旁路上报；上报行为本身归 `usage-telemetry` 能力）

## Impact

- **新系统**：usage_admin（Vercel GUMU Hobby 团队新项目，域名 admin.snapdiff.app；存储选型见 design ADR）
- **qr-render-api / wm-render-api / compress-render-api**：各新增 1 个 telemetry 模块 + handler 数行（fire-and-forget，上报失败不影响出图主链路）
- **feishu_print_dock**：前端 beacon 数行（指向 ingest 端点），无后端改动
- **四个捷径仓库**（feishu_qr_shortcut / feishu_qr_scan_shortcut / feishu_img_watermark_shortcut / feishu_img_compress_shortcut）：第二层 URL 参数/beacon 小改，随下一轮「编辑已有 listing」通道提审
- **不触碰**：feishu_split_merge 实现（仅 schema 预留字段形状）；既有渲染出图链路与识别主流程
- **新依赖**：存储客户端 SDK（ADR 定）；不引入第三方统计 SaaS（大陆可达性 + 隐私口径自持）
====材料一>>>>

## 材料二：specs/usage-telemetry/spec.md（评审对象）

<<<<材料二
# Spec Delta

## Purpose

定义 snapdiff 全家产品线使用事件的产生、摄取、存储与隐私约束：两条产品线插桩路径（第一层零审核 / 第二层租户粒度随提审启用）、统一事件 schema 与 `product_line` 预留，以及已知的计数偏差验收口径。

## ADDED Requirements

### Requirement: 事件摄取端点

系统 SHALL 提供 HTTP 摄取端点（ingest），接受产品线上报的使用事件（JSON），完成轻量校验后持久化并返回 2xx；聚合计算 SHALL 留在查询侧，摄取路径保持轻量。

#### Scenario: 合法事件被接受入库
- **WHEN** 渲染服务以合法 schema POST 事件（product_line=qr、时间戳、参数档位、内容 SHA-256 前缀、成败）
- **THEN** 端点返回 2xx，事件持久化，可被后续聚合查询检索

#### Scenario: 非法事件被拒且不落存
- **WHEN** 事件缺少必填字段，或 `product_line` 不在白名单（qr/wm/cmp/print_dock/split_merge）
- **THEN** 返回 4xx 且不写入存储

#### Scenario: 服务器间上报需持有线路令牌
- **WHEN** 渲染服务（服务器间调用）上报事件但未携带有效线路令牌
- **THEN** 返回 401 且不落存（令牌经环境变量注入各渲染服务，不得硬编码）

### Requirement: 隐私红线（不落原文）

系统 MUST NOT 持久化任何内容原文：qr 的 `data` 参数、wm/compress 的源图 URL（含签名 `tmp_url`）与用户附件内容 SHALL 在摄取前被排除，仅保留参数形状/档位、内容 SHA-256 前缀（去重用）、时间戳、`product_line`、成败与错误类别。

#### Scenario: 渲染事件不含原文
- **WHEN** qr 渲染服务上报某次出图事件
- **THEN** 存储记录不包含 `data` 参数原文，仅含其 SHA-256 前缀与参数档位

#### Scenario: 源图签名直链不落存
- **WHEN** wm/compress 上报事件（其请求含 `src` 签名直链）
- **THEN** 存储记录不含 `src` 的任何形式原文或签名片段

### Requirement: 渲染服务旁路上报（第一层）

qr / wm / compress 渲染服务 SHALL 在每次渲染请求完成后 fire-and-forget 上报事件；上报失败或超时 SHALL NOT 影响出图主链路的响应与结果。

#### Scenario: 上报失败不影响出图
- **WHEN** ingest 端点不可达或超时（上报预算 ≤1s）
- **THEN** 渲染响应仍正常返回图片，渲染函数无异常抛出、无额外延迟用户可感

#### Scenario: 边缘缓存命中不产生事件（已知偏差验收口径）
- **WHEN** 平台对同一渲染 URL 重复请求且命中 24h immutable 边缘缓存
- **THEN** 不产生函数调用、不产生事件；总量口径为「保守下界」——趋势与有无使用判断有效，精确计数低估，此偏差写入后台界面说明而非修正

### Requirement: print_dock 匿名 beacon（第一层）

print_dock 前端 SHALL 在页面加载与关键功能使用时向 ingest 发送匿名 beacon（无用户身份、无表格内容）；ingest SHALL 以 Origin 白名单与体积上限约束浏览器来源事件。

#### Scenario: 页面访问被记录
- **WHEN** 用户浏览器打开 print-dock.snapdiff.app
- **THEN** 产生 `product_line=print_dock` 的 visit 事件，不含用户身份与内容

#### Scenario: 跨站 beacon 被拒
- **WHEN** beacon 请求的 Origin 不在白名单
- **THEN** ingest 返回 4xx 且不落存

### Requirement: 租户粒度上报（第二层，随提审启用）

第二层版本中，写图捷径 SHALL 在拼渲染 URL 时附加 `tk`（tenantKey 加盐哈希，不可反推原文）；识别捷径 SHALL 在 execute 结束时发送匿名 beacon（仅产品线 + 动作 + 成败）。ingest SHALL 记录租户哈希并与其余事件字段关联；`tk` 缺失的事件 SHALL 照常入库。

#### Scenario: 渲染 URL 携带租户哈希
- **WHEN** 第二层捷径包在生产 execute 返回渲染 URL
- **THEN** URL 附加 `tk` 参数，且不含 tenantKey 原文与其他表格/用户身份信息

#### Scenario: 第二层未上线前现网行为不变
- **WHEN** 第一层已部署而捷径包尚未更新提审
- **THEN** 现网渲染 URL 无 `tk` 参数，ingest 对缺失 `tk` 的事件照常入库（tenant_hash 为空）

### Requirement: 存储与聚合查询

系统 SHALL 将事件按可聚合结构持久化（选型见 design ADR），SHALL 提供按 `product_line` × 时间桶（时/日）聚合的查询能力，原始事件保留期 SHALL ≥ 90 天且到期按策略清理。

#### Scenario: 按小时聚合查询
- **WHEN** 查询最近 7 天 qr 线用量
- **THEN** 返回按小时桶的计数与错误数

#### Scenario: 保留期清理
- **WHEN** 原始事件超过保留期（≥90 天）
- **THEN** 按既定策略清理，聚合视图不受影响
====材料二>>>>

## 材料三：specs/usage-admin/spec.md（评审对象）

<<<<材料三
# Spec Delta

## Purpose

定义管理后台（admin.snapdiff.app）的鉴权、数据视图与聚合查询能力，以及 split_merge 未来接入时的展示边界（按 product_line 分视图，不混口径）。

## ADDED Requirements

### Requirement: 管理后台鉴权

admin.snapdiff.app MUST 要求鉴权后才能访问任何数据视图与聚合 API；凭据 SHALL 经环境变量/密钥注入，不得硬编码；未认证访问 SHALL 被拒绝且不泄露数据。

#### Scenario: 未登录访问被拒
- **WHEN** 未携带有效会话访问 admin 页面或聚合 API
- **THEN** 返回 401/403，响应不包含任何事件数据

#### Scenario: 防爆破
- **WHEN** 同一来源连续多次登录失败
- **THEN** 触发限速/临时锁定，正常凭据不受历史失败影响

### Requirement: 用量视图

管理后台 SHALL 提供按 `product_line` 与时间维度（时/日/周）的用量视图：请求量、错误率、参数档位分布；数据 SHALL 全部来自 ingest 存储（不依赖 Vercel 平台 30 分钟窗口）；界面 SHALL 标注「边缘缓存致计数偏保守」的口径说明。

#### Scenario: 总览趋势
- **WHEN** 管理员打开后台总览
- **THEN** 展示各产品线按日的请求量与错误率曲线，可切换时间范围（近 1/7/30/90 天）

#### Scenario: 产品线过滤
- **WHEN** 选择 `product_line=wm`
- **THEN** 视图仅展示水印线数据

### Requirement: 活跃租户视图（第二层启用后）

第二层事件启用后，管理后台 SHALL 提供活跃租户视图：最近 7/30 天活跃租户列表（仅展示租户哈希）及各产品线用量排行；后台 MUST NOT 展示任何可反推租户身份原文的信息。

#### Scenario: 活跃租户列表
- **WHEN** 存在含 `tk` 的事件且管理员打开活跃租户页
- **THEN** 展示租户哈希列表与各自事件数，可按产品线过滤、按时间范围切换

#### Scenario: 无第二层数据时的空态
- **WHEN** 尚无含 `tk` 的事件（第二层未提审上线）
- **THEN** 视图展示空态与说明文案，不报错

### Requirement: 数据导出

管理后台 SHALL 支持当前视图聚合结果的 CSV 导出，供项目方离线分析。

#### Scenario: 导出当前视图
- **WHEN** 管理员在任一视图点击导出
- **THEN** 下载与当前过滤条件一致的 CSV 文件
====材料三>>>>

## 材料四：design.md（评审对象）

<<<<材料四
# Design

## Context

四条产品线现状：qr/wm/cmp 为 Vercel Node 函数（GET handler，出图带 `Cache-Control: public, max-age=86400, immutable`）；print_dock 为纯静态 Vite React 站；四个捷径跑飞书沙箱（context 含 `tenantKey`/`baseOwnerID`/`packID`，官方 faas.md 字段表，CONTEXT.md:21 已核实）；提审通道=新版开发者中心「编辑已有 listing」（两步发布法，CONTEXT.md:15）。Vercel Hobby 平台侧 metrics/runtime 日志仅 30 分钟（2026-12-21 实测）。目录归属规则（2026-12-21 家族层确认）：本仓库拥有管道/存储/后台，其余仓库只做 ≤2 文件插桩。动机见 proposal.md Why。

## Goals / Non-Goals

**Goals:**
- 第一层（零审核）部署当天开始积累用量数据；第二层（租户粒度）随下一轮提审启用
- 管理后台回答：有没有人用、量与错误率趋势、哪些租户在用（第二层后）
- 隐私红线机制化：原文在摄取前被排除，落库即可公开审计
- split_merge 未来计量可接入：schema 预留，不改其实现

**Non-Goals:**
- 不做实时看板与告警链路（现量级不需要；Vercel 平台侧 50/70% 告警已有家族既定机制）
- 不做计费/配额（split_merge 计费口径归其 PRD）
- 不做用户个体身份（只到租户哈希；对 PIPL 是收敛而非扩张）
- 不引入第三方统计 SaaS（大陆可达性 + 隐私口径自持）

## Decisions

### D1 存储：Neon Postgres（经 Vercel Marketplace 安装）

- **证据（2026-12-21 官方文档核实）**：Vercel Blob 多进程并发写需 ETag 条件写（`put + ifMatch`，冲突抛 `BlobPreconditionFailedError` 后重试）——即对象存储上的追加**不是原子操作**，多实例并发渲染下 NDJSON 朴素追加会静默丢事件，补 ETag 重试环属于自造脆弱方案。Vercel Postgres 产品已并入 Marketplace（2024-12 起 Neon 承接）。
- **选择理由**：单行 INSERT 原子（并发正确性零成本成立）；聚合=SQL GROUP BY（后台视图零自造聚合层）；split_merge 将来计量（读写行数/CPU 时间/额度查询）天然是数值列+SQL。
- **否决项**：Blob NDJSON（并发丢事件 + 聚合靠全量扫描代码）；Upstash Redis（LPUSH 原子但聚合仍要代码、新增厂商、免费档出口带宽受限）。
- **退出条件**：Marketplace 安装受阻或免费档不足 → 切 Upstash Redis（数据层抽象成单模块，schema 兼容）；Blob 仅可作导出冷备。

### D2 ingest 鉴权双通道

- 服务器间（渲染服务）：每线 Bearer Token 环境变量注入（`LINE_TOKEN_QR/WM/CMP`），`Authorization` 不符 → 401 不落存。
- 浏览器（print_dock beacon）：浏览器藏不住 secret → Origin 白名单（`print-dock.snapdiff.app` + 本地开发）+ 体积上限 2KB + `navigator.sendBeacon`（`text/plain` 免 CORS 预检）；服务端校验 Origin 头。

### D3 租户哈希：捷径侧加盐哈希，原文不出沙箱

`tk = SHA-256(pepper + tenantKey)` 前 16 hex，pepper 内置于捷径包与 ingest 两侧（env `USAGE_PEPPER`）。**不在渲染 URL 上送 tenantKey 原文**——渲染 URL 会作为 `attachment/url` content 持久化进用户表格附件字段，原文进用户数据不可接受。残余风险：捷径包可被逆向出 pepper → 影响仅限统计粒度可被第三方构造混淆事件（ingest 有令牌通道隔离，浏览器事件无 `tenant_hash` 写权限），接受并记录。

### D4 事件 schema（v1）

表 `events`：`id bigserial`、`ts timestamptz`（服务端接收时刻，权威）、`product_line text`、`action text`、`ok boolean`、`err_kind text?`、`params jsonb`（仅档位/形状，如 qr `{type,size,ec}`、wm `{type,pos,size,color,opacity}`、cmp `{edge,q,fmt}`）、`content_hash text?`（SHA-256 前 12 hex）、`content_len_bucket text?`、`tenant_hash text?`（第二层）、`reserved jsonb`（split_merge 字段形状预留，v1 不写）。索引 `(product_line, ts)`、`(tenant_hash, ts)`。保留期 ≥90 天，每日 Vercel cron 清理（Hobby 档 cron 每日粒度足够）。

### D5 admin 站点形态

Vite + React SPA + `/api` 聚合函数（`@vercel/node`）同项目单部署——与 print_dock 同家族技术栈，无新框架。登录=密码（env `USAGE_ADMIN_PASSWORD`）→ HttpOnly HMAC 签名 cookie 会话；失败 5 次锁 10 分钟（内存级，重启失效，残余风险记录在案）。聚合 API 一律 `GROUP BY` 现算（量级：日几百~几千事件，远不需要物化）。

### D6 渲染服务插桩形态（每仓库 ≤2 文件）

各渲染服务新增 `lib/telemetry.ts`（组事件 → `fetch POST https://admin.snapdiff.app/api/track`，`AbortSignal.timeout(1000)` + 全量 catch 吞错 + env 开关 `USAGE_TELEMETRY=off` 一键停报）+ handler 内 2 行调用。事件在**渲染完成后**发送，故不增加用户可感延迟。单测断言三件事：schema 合法、不含 `data`/`src` 原文（隐私）、上报失败不抛出。

### D7 部署与域名

新 Vercel 项目 `usage-admin` → `admin.snapdiff.app`（照抄项目专属 CNAME `8b5fe152724480f1.vercel-dns-017.com`，发链接前断代理直连验证——家族既定流程）。ingest 与 admin 同域：`/api/track` + `/api/admin/*`。

### D8 第二层与提审的关系

四捷径改动为各仓库轻量任务（不建 openspec，按 2026-12-21 归属规则），统一随下一轮「编辑已有 listing」提审，走两步发布法（先 metadata 验证管道、再换代码包）；**提审动作需项目方授权，任何自动化不得代为提交**。

## Risks / Trade-offs

- [边缘缓存吞掉同参数重复渲染 → 计数为保守下界] → 不修正，写进后台界面口径说明与 spec 验收场景；趋势/有无使用判断不受影响
- [Neon 免费档 autosuspend 冷启动 → ingest INSERT 首次延迟可超 1s 预算] → fire-and-forget 吞错=冷启动窗口丢少量事件；ingest 预算放宽至 2s 且失败计数进内存指标，运行一周后复核量级
- [admin 单密码 + 内存限速（重启失效）] → 后台数据仅为聚合与哈希（无 PII），可接受；后续需要多人/审计再升级 OAuth
- [捷径包 pepper 可被逆向] → 只威胁统计口径不被伪造认证边界；令牌通道隔离 + 接受并记录（见 D3）
- [Hobby 单团队连带暂停风险] → 本服务流量极小；家族已有硬限额+告警+熔断机制覆盖
- [识别捷径 beacon 无服务端回执，失败不可观测] → 接受采样损失；beacon 仅统计动作成败，丢事件不损功能

## Migration Plan

1. Neon（Marketplace）→ `usage-admin` Vercel 项目骨架 + `events` 表 → ingest 上线（令牌通道先启）→ 渲染服务插桩逐仓部署（**先 qr 试运行 24h**，验证无误再 wm/cmp）→ print_dock beacon → admin HTML 原型确认 → admin 实现 → 域名绑定 + 断代理直连验证。
2. 回滚：渲染服务 `USAGE_TELEMETRY=off` 单变量停报；ingest/admin 为独立项目，整站下线不影响任何产品线主链路；数据库只追加不删改，无迁移风险。
3. 第二层随下一轮提审（两步发布法）；提审前四捷径先在调试助手/真表验证。

## Open Questions

- Neon Marketplace 免费档具体额度：实施 D1 时在安装面板核实，不影响 schema 与接口设计。
- admin 是否需要多账号/操作审计：现量级不需要，单密码起步；将来有协作需求再升级（不阻塞本 change）。
====材料四>>>>

## 材料五：tasks.md（评审对象）

<<<<材料五
# Tasks

> 插桩类任务（第 3、4、6 组）落在兄弟仓库，按家族归属规则（2026-12-21）以轻量任务实施、不建各自 openspec；实施时在各仓库独立提交。标 [P] 的组/任务可并行。

## 1. usage_admin 骨架与存储

- [ ] 1.1 初始化 npm 项目：TypeScript + vitest + `@vercel/node`；目录 `api/`、`lib/`、`site/`；回填 CLAUDE.md §2 快速命令
- [ ] 1.2 Vercel Marketplace 安装 Neon；`schema.sql` 建 `events` 表 + 两索引（design D4）；`.env.example`（`DATABASE_URL`、`USAGE_PEPPER`、`LINE_TOKEN_QR/WM/CMP`、`USAGE_ADMIN_PASSWORD`、`USAGE_TELEMETRY`）
- [ ] 1.3 ingest 端点 `/api/track`：Bearer 令牌通道 + Origin 白名单通道（beacon）+ schema 校验 + 2KB 上限 + 插入；vitest 单测：合法入库 / 缺字段拒 / product_line 白名单外拒 / 无令牌 401 / Origin 白名单外拒 / **隐私断言（库内无 `data`、`src` 原文）**
- [ ] 1.4 聚合查询 `/api/admin/stats`：product_line × 时/日桶 GROUP BY、错误率、params 档位分布、活跃租户（`tenant_hash` 非空时）；集成测试连真实 Neon（原则 6 零 Mock）
- [ ] 1.5 保留期清理：每日 Vercel cron DELETE 超 90 天行；测试清理边界

## 2. admin 站点

- [ ] 2.1 可交互 HTML 原型（登录页 / 总览曲线 / 产品线过滤 / 活跃租户空态 / 导出），B端视觉基线，**用户确认后定稿**（原则 10）
- [ ] 2.2 登录会话：密码 POST → HttpOnly HMAC cookie；5 次失败锁 10 分钟；中间件守全部 `/api/admin/*`
- [ ] 2.3 总览视图：近 1/7/30/90 天请求量与错误率曲线 + 「边缘缓存致计数偏保守」口径说明文案
- [ ] 2.4 产品线过滤 + 活跃租户视图（含第二层未启用空态）+ CSV 导出
- [ ] 2.5 组件测试（vitest + testing-library）：过滤 / 空态 / 导出触发 / 未登录拒显

## 3. 渲染服务插桩 [P]（每仓 ≤2 文件，先 qr 后 wm/cmp）

- [ ] 3.1 qr-render-api：`lib/telemetry.ts`（design D6，含 `USAGE_TELEMETRY` 开关）+ handler 2 行 + 单测（schema / 不含 `data` 原文 / fetch stub 注入断言吞错——单元边界；真实链路在 3.4）
- [ ] 3.2 wm-render-api 同构（重点断言 `src` 签名直链不落存）
- [ ] 3.3 compress-render-api 同构
- [ ] 3.4 三服务部署后连真实 ingest 端到端：各触发 1 次真渲染 → `events` 表见行 → SQL 抽查无原文字段；演练 `USAGE_TELEMETRY=off` 回滚

## 4. print_dock beacon（≤2 文件）

- [ ] 4.1 beacon 模块（visit + 关键功能事件，`sendBeacon` `text/plain` 免预检）+ 组件测试（触发与字段、不含用户身份）
- [ ] 4.2 部署后浏览器实测：访问页面 → `events` 表 visit 事件落库；无代理直连复核

## 5. 部署与域名

- [ ] 5.1 Vercel 项目 `usage-admin` 创建 + `admin.snapdiff.app` 绑定 + 项目专属 CNAME + 断代理直连 200（家族既定流程）
- [ ] 5.2 环境变量 Vercel 配置与 `.env.example` 对齐核对；ingest 失败计数指标观察一周后复核 Neon 冷启动丢事件量级（design Risks）

## 6. 第二层·租户粒度 [P]（随下一轮提审；四捷径仓各 ≤2 文件）

- [ ] 6.1 qr/watermark/compress 三捷径：渲染 URL 附加 `tk=SHA-256(pepper+tenantKey)` 前 16 hex（design D3）；双端单测对齐（捷径与 ingest 同输入同哈希）
- [ ] 6.2 识别捷径：execute 结束匿名 beacon（product_line+action+ok，无身份无内容）+ 单测
- [ ] 6.3 四包真表验证（调试助手/真表）+ `npm run pack` 打包
- [ ] 6.4 【需项目方授权，不自动执行】按两步发布法提审（先 metadata 验证管道、再换代码包，CONTEXT.md:15 既定策略）

## 7. 文档同步与签退

- [ ] 7.1 usage_admin/CLAUDE.md §2–§7 回填实测命令；家族根 CLAUDE.md 目录索引核对含 usage_admin
- [ ] 7.2 已上架 listing 隐私协议/合规自检清单补「匿名用量上报」口径（对应新版开发者中心 6 必填项）
- [ ] 7.3 建 `docs/e2e-test-cases.md` 基线（B端合并后 e2e 对账要求）；全量测试绿 + `/opsx:verify`（门控3）+ 独立 Review

## Workflow follow-up

- 合并 master 后按门控清单跑完整 e2e 全通过才 push（原则 11）
- 授权 archive 后做架构回顾与文档同步
====材料五>>>>

## 材料六：外部事实原文摘录（官方文档/CLI 实测，2026-12-21）

<<<<材料六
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
====材料六>>>>

## 材料七：既定事实机械截取（家族工作区与兄弟项目，2026-12-21 由脚本截取）

<<<<材料七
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
L24: 3. **跨仓库 change 归「拥有这套系统」的项目**：其他仓库的配套插桩（≤2 文件）按轻量任务实施、不建 openspec，由该 change 的 tasks 索引
L25: 4. **本文件懒拆分瘦身**：产品细节在各产品实际动到时迁移至其目录 CLAUDE.md；下方 QR 线细节为待迁移内容，迁移前仍然有效
====材料七>>>>

## 材料八：渲染服务入口源码现状（三个 api/*.ts 全文）

<<<<材料八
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
====材料八>>>>
