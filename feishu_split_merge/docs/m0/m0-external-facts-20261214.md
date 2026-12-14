# M0 外部官方事实原文摘录（2026-12-14）

> 本文档为 M0 可行性验证（`PRD.md` §14.1 `M0-01`～`M0-23`）期间抓取与查证的一手外部官方原文归档，供独立评审、M0.8 架构设计及后续复查回溯。所有飞书系文档均通过真实浏览器（`/browse`）抓取；Vercel / Neon / Upstash / Cloudflare 文档通过 Context7 / `WebFetch` 抓取；SDK 源码取自本机实装包版本。

---

## 1. Vercel 平台与 Workflows 官方事实（抓取日期：2026-12-14）

### 1.1 同账号 Hobby 团队数量限制（M0-04①）
- **来源**：`https://vercel.com/docs/plans/pro-plan`（Downgrading to Hobby）
- **原文摘录**：
  > "Each account is limited to one team on the Hobby plan. If you attempt to downgrade a Pro team while already having a Hobby team, the platform will either require one team to be deleted or the two teams to be merged."

### 1.2 Vercel Workflows 区域、版本要求与运行时（M0-03①②③）
- **来源**：`https://vercel.com/docs/workflows`（last_updated: 2026-09-04）
- **原文摘录**：
  > "Workflows runs in every Vercel Function region. When a run starts, Workflows pins it to a single region and keeps its state, queue dispatch, and streams there for the run's lifetime."
  > "Multi-region requires `workflow` version `5.0.0-beta.33` or later. Runs created by the 4.x release line always live in `iad1`."
  > "The `region` option controls where the run's data is stored and where its queue messages are dispatched from. It does not deploy your code to that region. For step execution to happen in the selected region, deploy your app there."
  > "It has setup guides for Next.js, Vite, React Router, Astro, Express, Fastify, Hono, Nitro, Nuxt, SvelteKit, and TanStack Start... The same code runs locally on the SDK's Local World, which needs no setup, and you can run it on other infrastructure with a World adapter, such as the Postgres World."

### 1.3 Vercel Workflows 重试控制与禁用默认重试（M0-03②）
- **来源**：`https://github.com/vercel/workflow/blob/main/skills/migrating-to-workflow-sdk/references/retries.md` 及 `packages/core/src/runtime/spec9/README.md`
- **原文摘录**：
  > "Default is `3` retries (4 attempts in total). Set an explicit value when the source framework specified one; `maxRetries = 0` runs the step once. The API does not accept an options object. `stepFn.maxRetries = N` is the only supported syntax."
  > "Throws `FatalError` to immediately stop retries for non-recoverable errors like validation failures or 4xx responses. Bypasses `maxRetries` and surfaces to the workflow caller."
  > "Setting `maxRetries` to 0 ensures that on redelivery after a crash, the step fails instead of running the body again, but only if the redelivery reads the log before the first delivery's `step_started` lands."

### 1.4 Vercel Workflows 数据保留与 `experimental_retention: 0`（M0-03③）
- **来源**：`https://vercel.com/docs/workflows/retention`、`https://vercel.com/docs/workflows/pricing`
- **原文摘录**：
  > "Hobby: Retention period = 1 day after the run finishes, Kept for up to = 66 days after the run finishes. Pro: 7 days / 96 days. Enterprise: 30 days / 126 days."
  > "Run metadata (IDs, workflow and step names, statuses, timestamps, error codes, sizes, deployment and region, attributes you set on the run, and hook tokens) — Encrypted: No. Don't put personal or sensitive data in run metadata, such as attributes or hook tokens. Metadata isn't encrypted, and Vercel can keep it longer than run payloads."
  > "Observability metadata: Vercel processes run metadata, including attributes, in its observability systems, which aren't pinned to the run's region. These systems never receive run payloads."
  > "Pass `experimental_retention: 0` when starting a run to delete its payloads as soon as it finishes. Requires `workflow` 5.0.0 or later; the option is experimental and its name and accepted values can change. The run's return value becomes unreadable (`RunExpiredError`), so write any needed result to your own storage from a step before the run finishes. Vercel doesn't bill Workflow Data Retained for the run's payloads."
  > "Hobby includes: Workflow Events = 50,000 events/month included ($0.02/1K on-demand); Workflow Data Written = 1 GB ($0.50/GB); Workflow Data Retained = — ($0.50/GB-month on Pro)."

### 1.5 Vercel Functions 限制、香港区报价与 Cron 限制（M0-03④⑤）
- **来源**：
  - `https://vercel.com/docs/functions/limitations`（last_updated: 2026-08-24）
  - `https://vercel.com/docs/pricing/regional-pricing/hkg1`（last_updated: 2026-09-14）
  - `https://vercel.com/docs/functions/usage-and-pricing`
  - `https://vercel.com/docs/schedules/cron-jobs/usage-and-pricing`（last_updated: 2026-07-15）
- **原文摘录**：
  - **Fluid Compute 限制**：Hobby 最大内存 `2 GB / 1 vCPU`（Pro `4 GB / 2 vCPU`）；最大单次时长 Hobby `300s`（Pro `800s`，Beta `1800s`）；请求体/响应体上限 `4.5 MB`（流式响应不限）；标准包体 `250 MB`；文件描述符 `1,024`。
  - **Hobby 免费档月度包含量**：Fluid Active CPU `4 hours`、Fluid Provisioned Memory `360 GB-hrs`、Function Invocations `1 million`。
  - **香港区 `hkg1` 价格完整表头**（`Resource | On-demand (Billing Cycle)`）：
    - `Fluid Active CPU`: **`$0.176 per Hour`**
    - `Fluid Provisioned Memory`: **`$0.0146 per GB-hr`**
    - `Fast Data Transfer`: `$0.16 per 1 GB`；`Fast Origin Transfer`: `$0.27 per 1 GB`；`Queue API Operations`: `$0.84 per 1,000,000 Operations`
    - **Function Invocations（不列于分区域定价表）**：全区统一 **`$0.60 per million`**（`https://vercel.com/docs/functions/usage-and-pricing`）。
  - **Cron 限制**：Hobby 最多 100 个 Cron Job，最低间隔 **Once per day**，调度精度 **Per-hour (±59 min)**。

---

## 2. 飞书开放平台、多维表格帮助中心与 SDK 事实（抓取日期：2026-12-14）

### 2.1 多维表格表容量与行数扩容（M0-02③ / Q8）
- **来源**：
  - 飞书帮助中心《多维表格行数扩容》`https://www.feishu.cn/hc/zh-CN/articles/389918352455`（最后更新：2026/10/28）
  - 飞书帮助中心《多维表格常见上限》`https://www.feishu.cn/hc/zh-CN/articles/485779748873`（最后更新：2026/03/31）
  - 飞书帮助中心《多维表格支持 100 万行归档表》`https://www.feishu.cn/hc/zh-CN/articles/899737788817`（最后更新：2026/12/14）
- **原文摘录**：
  - 各版本单个数据表默认行数上限：**基础版免费 2,000 行**（可免费额外领取 1.8 万行权益 → 合计 **20,000 行**，且**基础版无法自助扩容**；若接口/表单/自动化写入超 2,000 行系统会自动领取这 1.8 万行）；商业标准版 2,000 行（可领 1.8 万 + 买扩容包）；商业专业版 **20,000 行**；商业旗舰版及企业版标准/专业/旗舰 **50,000 行**。
  - 购买扩容包升级为「新版多维表格数据库」后：**单张数据表最大 200 万行，单个多维表格文件总行数上限 1,000 万行**。
  - 其他上限：单多维表格数据表+仪表盘+文档总和 300 个（开放平台概览写数据表+仪表盘 100，以帮助中心 2026/03/31 为准并按保守 100 预警）；单表字段 300 列（公式+查找引用合计 ≤ 100 列）；视图 200 个；单表附件 20,000 个；单选/多选选项上限 10,000 个（记录数据结构文档写 20,000，以保守 10,000 提示）。
  - 归档表：支持 100 万行归档，但明文写明 **OpenAPI 不支持读写归档后的数据**，且不支持触发工作流/自动化。

### 2.2 服务端 OpenAPI 限制、QPS 与批量原子性（M0-02 / M0-09 / M0-23）
- **来源**：
  - 《多维表格概述》`https://open.feishu.cn/document/server-docs/docs/bitable-v1/bitable-overview`（2025-05-07）
  - 《查询记录 `records/search`》`https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/bitable-v1/app-table-record/search`（2025-05-08）
  - 《新增多条记录 `batch_create`》`https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/bitable-v1/app-table-record/batch_create`（2025-07-21）
  - 《删除多条记录 `batch_delete`》`https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/bitable-v1/app-table-record/batch_delete`（2026-02-02）
  - 《多维表格中添加子记录》`https://open.feishu.cn/document/docs/bitable-v1/app-table-record/add-a-sub-record-in-a-base-table`（2024-12-24）
- **原文摘录**：
  - **批量原子性**：「对于接口的批量操作，单次最高为 1,000 条记录，且响应状态是全部成功或者失败，不存在部分成功或失败的结果。为保证稳定性，建议对单一多维表格同时只请求一次 API 写操作。」
  - **并发写冲突与版本串行**（错误码 `1254291` / `1254607`）：「多维表格底层对数据表的处理基于版本维度的串行方式，不支持并发。因此，并发请求时容易出现此类错误，不建议开发者对单个数据表进行并发请求。」「对于写接口，可以将接口中的查询参数 `ignore_consistency_check` 设置为 `true`。」
  - **QPS 与单批上限**：`records/search`（20 QPS，最大 500 条/页，支持 `field_names`、`filter`、`automatic_fields`）；`records/list`（10 QPS / 1000 QPM，最大 500 条/页）；`batch_create`（50 QPS，单次最多 1,000 条，支持 `client_token` UUIDv4 幂等）；`batch_delete`（50 QPS，单次最多 500 条）；`app-table-field/create`（10 QPS）。
  - **父子记录底层机制**：通过同表自关联单向/双向关联字段（type 18/21）+ 视图 `property.hierarchy_config.field_id` 实现。

### 2.3 字段类型写接口限制（M0-06 / M0-15）
- **来源**：
  - 《字段编辑指南》`https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/bitable-v1/app-table-field/guide`（2025-06-30）
  - 《新增字段》`https://open.feishu.cn/document/uAjLw4CM/ukTMukTMukTM/reference/bitable-v1/app-table-field/create`
- **原文摘录**：
  - 首列（`is_primary: true`，即「初始索引字段」）仅支持 **7 种**类型。官方《新增字段》错误码 `1254012 NotSupportFieldOrView` 说明原文（2026-12-14 经真实浏览器与 `WebFetch` 双通道核对）：「注意数据表的初始索引字段仅支持以下类型：1：文本；2：数字；5：日期；13：电话号码；15：超链接；20：公式；22：地理位置」。（v2.10 首次摘录误写「8 种」但只列了 7 个，第八轮评审核出，v2.11 更正为 7 种。）
  - 写接口明确不支持新增或编辑：`19 查找引用`（「不支持新增 19 查找引用字段类型」）、`24 流程`（「不支持通过写接口新增或编辑，仅支持读接口」）、`3001 按钮`（「不支持通过写接口新增或编辑，仅支持读接口」）。

### 2.4 边栏插件官方开发指南与新版开发者中心（M0-07③ / M0-11 / M0-12 / M0-14）
- **来源**：
  - 工作区本地官方《多维表格 - 边栏插件 - 开发指南.docx》
  - 飞书帮助中心《使用多维表格插件》`https://www.feishu.cn/hc/zh-CN/articles/948392023042`（2026/06/11）
  - 工作区 `../CONTEXT.md` L15（2026-11-17 核实迁移说明）及 2026-12-14 实测新版开发者中心后台（企业租户 `/base/developer` 入口，通用 `https://feishu.feishu.cn/base/developer`）
- **原文摘录**：
  - P56：「实现一个服务端插件（上架需自备服务）」；
  - P88/P96：「多维表格在新域名独立部署了一套 Base 业务的 OpenAPI，接口路径、接口定义和飞书开放平台完全一致... 域名 `https://base-api.feishu.cn` / `https://base-api.larksuite.com`」；
  - P125-126：「合法域名：我们没有对域名进行限制，只要是 HTTPS 协议连接都可以正常运行。」；
  - P258-259：「数据安全：为确保数据安全，除插件功能必要的 API 请求外，禁止将多维表格数据向外部发送。」；
  - P205：「对于主要由表单按钮等简单 ui 组成的插件，我们强烈建议开发者使用 UIBuilder 来搭建，如无法满足插件功能而需要自定义样式，也应符合基础的设计规范」；
  - 新版开发者中心审核分级：个人可见=系统自动过审（30 分钟内部署）、企业可见=企业多维表格管理员审批、公开可见=平台审核（无按比例灰度功能）。

### 2.5 飞书消息发送接口跨企业限制（M0-13）
- **来源**：《发送消息 `im/v1/messages`》`https://open.feishu.cn/document/server-docs/im-v1/message/create`
- **原文摘录**：
  - 前提条件：「应用需要开启机器人能力... 给用户发送消息时，用户需要在机器人的可用范围内。给群组发送消息时，机器人需要在该群组中，且在群组内拥有发言权限。」
  - 错误码 `230038`：**「`Cross tenant p2p chat operate forbid.` 跨租户的单聊不允许通过本接口发送消息。」**
  - 错误码 `230013`：「`Bot has NO availability to this user.` 目标用户不在应用机器人的可用范围内。」

---

## 3. 外部托管存储候选官方定价与行为（M0-10，抓取日期：2026-12-14）

| 服务 | 来源 URL | 关键官方原文事实 |
|---|---|---|
| **Neon Postgres** | `https://neon.com/pricing`、`https://neon.com/docs/introduction/regions` | Free 永久免费（非试用、免信用卡）：100 CU-hours/月、1 GB/项目、5 GB 流量、10,000 连接池 + HTTP Data API；**不休眠停机/不删项目**，闲置 5 分钟计算 scale-to-zero（下次查询几百 ms 自动唤醒）；支持 AWS 新加坡 `aws-ap-southeast-1`（无香港节点）。Launch 按量无最低月费（$0.106/CU-hr，典型小库 ~$15/月，可关闭 5 分钟 scale-to-zero）。 |
| **Upstash Redis** | `https://upstash.com/pricing/redis`、`https://upstash.com/docs/redis/features/globaldatabase` | Free `$0`：250 MB 数据、10 GB 带宽、500K 命令/月；Pay-As-You-Go `$0.2 / 100K` 命令、`$0.25 / GB`；原生支持 HTTP REST API（适配 Serverless）与 `EXPIRE` 秒级 TTL 过期。**区域**（官方文档「Here the list of regions currently supported」AWS 列表逐字）：`Mumbai, India — ap-south-1`、`Singapore — ap-southeast-1`、`Tokyo, Japan — ap-northeast-1`、`Sydney, Australia — ap-southeast-2` 等（AWS 侧无香港节点），故亚太区选 `ap-southeast-1` 新加坡（2026-12-14 核实，M0.8 实配时以控制台可选区域为准）。 |
| **Cloudflare R2** | `https://developers.cloudflare.com/r2/pricing/`、`https://developers.cloudflare.com/r2/buckets/object-lifecycles/`、`https://developers.cloudflare.com/r2/buckets/data-location/` | Free 每月 10 GB-month 存储、100 万 Class A、1,000 万 Class B、**零 egress 流量费**、`DeleteObject` 免费。超额 Standard 存储 `$0.0185 / GB-month`（2027-01 起新客）。生命周期清理说明："Objects will typically be removed from a bucket within 24 hours of the `x-amz-expiration` value"（故 1 天规则实际可能延迟至 24–48h，须配合业务主动 `DeleteObject` 确保 24h 内删除）。**数据位置**（`buckets/data-location/`，2026-12-14 抓取）：建桶默认 "Automatic"；Location Hint 可选值 `wnam`（Western North America）、`enam`（Eastern North America）、`weur`（Western Europe）、`eeur`（Eastern Europe）、`apac`（Asia-Pacific）、`oc`（Oceania）；原文 "Location Hints are a best effort and not a guarantee"（尽力而为、非保证），且 "Location Hints are only honored the first time a bucket with a given name is created"；`apac` 仅定义为 "Asia-Pacific"，官方未给出具体国家/地区，故对外说明只能写「亚太区域提示」，不得断言具体落地区域。 |
