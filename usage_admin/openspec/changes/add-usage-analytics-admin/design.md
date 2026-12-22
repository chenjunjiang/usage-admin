# Design

> v2.9（2026-12-22）：十轮跨模型评审清零（第十轮「清零确认：0 P0 / 0 P1」）；v2.9 按项目方拍板将存储改回「复用家族 Neon 实例」（D1 既定备选路径落地，不重开评审）。十轮处置见 `docs/reviews/round{1..9}-dispositions-20261221.md`。动机见 proposal.md Why。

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

### D1 存储：复用家族 Neon 实例 + 独立库与专用角色（项目方 2026-12-22 拍板），连接用官方 HTTP 驱动

- **决策记录（v2.9，项目方拍板）**：不新建 Neon 项目，**复用 split_merge 既用实例**（aws-ap-southeast-1，M0 探针时创建，连接信息 `feishu_split_merge/secrets/storage.env`）内新建 usage_admin 独立 database。理由：Neon Free 计量层级为**账号级**（PRD M0-10：100 CU-hr/月、1 GB、10 项目/账号）——「独立项目消除额度传染」在 Free 档不成立（OQ ⑥ 据此关闭），独立项目只剩多占一个名额；复用零新增账号面。**强制隔离四件（缺一不可）**：① 独立 database；② 专用角色仅授本库并 `REVOKE` 对 split_merge 库 CONNECT（`DATABASE_URL` 泄露不得跨库，第七轮 P1-2③）；③ ingest 按线日写入上限；④ Risks 如实声明共享 compute 池传染范围。区域 aws-ap-southeast-1（新加坡）。
- **选型理由**：单行 INSERT 原生（并发正确性零成本）；聚合=SQL GROUP BY（后台视图零自造聚合层）；split_merge 计量字段天然是数值列。
- **对 Blob 的否决（证据链按原文校准）**：Vercel Blob 官方对「多进程并发更新同一 blob」给出 ETag 条件写机制（`put + ifMatch`，冲突抛 `BlobPreconditionFailedError`）——原文为建议用法；SDK 参数表（2026-12-21 抓取节选）未见原子 append 语义（**节选批注，以官方完整文档复核为准**）。根本否决理由：**聚合成本**——Blob 无 SQL，任何视图都要全量列举+读取+代码聚合；「每事件一个对象」虽无并发冲突，列举与聚合成本更高，一并否决。
- **退出条件**：共享池实际冲突（split_merge 上线后计算时长吃紧）→ 迁独立 Neon 项目（schema/代码零改动，仅换连接串）→ 再受阻 → Upstash Redis（接受需自写聚合层的成本）。
- **隔离前提待核（第三轮 P2-6）**：「独立项目消除传染」以 Marketplace Neon 的额度/项目数按**项目**计量为前提；若按组织计量则传染仍在——实施 1.2 前核实（OQ ⑥），组织级则 Risks 如实降级。独立 Neon 不消除 **Vercel 团队函数额度**的共享（伪造流仍消耗团队函数调用配额，Risks 已单列）。
- **连接策略**：`@neondatabase/serverless` HTTP 驱动（每次查询走 HTTP，无 TCP 连接池管理）。
- **写入上限（第三轮 P2-5，第四轮 P3-4 细化）**：ingest 按线每日写入上限（prod 初始 10000/线/日、test 初始 500/线/日，env 键 `INGEST_DAILY_LIMIT_PROD/TEST_*`，实施期按真实流量调），超限 429；`counters` 按 **env × 线 × 日**（Asia/Shanghai 切日）同事务 upsert 递增（**单条 CTE**：`WITH bump AS (INSERT … ON CONFLICT DO UPDATE SET n=n+1 RETURNING n) …`——HTTP 驱动仅支持非交互式事务，递增/判限/插入一条语句完成，第五轮 P3-6）——test 流量不占 prod 上限；重复 `event_id` 与超限请求同样递增（如实）。上限语义=**收敛存储与 INSERT**；超限请求仍会访问库并唤醒 Neon（独立项目下可接受，如实声明，不夸大为「不查库」）；触顶标记由后台读取 counters 呈现「当日触顶截断」。
- **已知代价（官方核实）**：Neon Free 5 分钟不活动即挂起且不可关闭——事件到达多为冷启动（对策见 D6 预算/重试/幂等设计）。

### D2 ingest 双通道与请求纪律

- **服务器令牌通道**（qr/wm/cmp/scan）：各线独立 Bearer Token（ingest 侧 env `INGEST_TOKEN_QR/WM/CMP/SCAN`），**令牌即线身份**——`product_line` 必须与令牌线一致，跨线 4xx；**scan 线提交非空 `subject_hash` 整事件 4xx**（匿名上报，第四轮 P3-3）；**通道判定=有 `Authorization` 头即令牌通道（忽略 Origin），否则浏览器 Origin 通道**（第四轮 P3-3）。令牌值支持逗号分隔双值（解析 trim、丢弃空段、常量时间比较，第七轮 P3-3；新旧并存平滑轮换，第三轮 P3-9；scan 线轮换伴随包发布，旧包在旧令牌下线后事件丢失的约束如实写进轮换说明）。**测试令牌为独立 env 键**（`INGEST_TOKEN_*_TEST`，不参与逗号轮换——第四轮 P3-8）：持测试令牌的事件由 ingest 派生 `env=test`。角色写实（第七轮 P2-2）：**生产 env 保留该键仅用于发布后冒烟自检**（2.2 与 7.x 发布后各一次，受 test 日上限约束）；**集成测试一律连本地 ingest + Neon 测试分支**，不使用生产测试令牌；生产真表验证走低峰+X-Event-Id 定位删行（见 D7/Migration）。split_merge 线 v1 仅预留键位不下发。
- **浏览器 Origin 通道**（print_dock）：无 secret 可藏 → Origin 白名单（**仅** `print-dock.snapdiff.app`；localhost 经显式开关 `ALLOW_LOCALHOST_ORIGIN`〔仅本地 `.env` 配置，默认拒绝〕放行并派生 `env=test`，生产与 Preview 均不开——第五轮 P2-3/第六轮 P2-1）+ 解析前原始字节 ≤2KB 检查（双通道一致）+ `sendBeacon` text/plain（服务端显式 `JSON.parse`）；该通道 `subject_hash` 出现即拒（含空串）或客户端 `env`/`ts`/`subject_kind` 一律 4xx。**Preview 不绑定生产 `DATABASE_URL`、不配置 ingest 令牌与库**（Neon 集成若向 Preview 注入则显式覆盖为空，第六轮 P2-1）。
- **`env` 派生（第二轮 P1-4）**：只由 ingest 依通道凭据/来源判定，客户端不可自报；Vercel Preview 部署默认停报（渲染仓 `USAGE_TELEMETRY` 仅在 production 环境配置为 on）。
- **请求纪律**：错误响应与服务器日志一律不回显请求体、不记录 Cookie/IP/UA/Referer 头（含哨兵实测）。

### D3 主体假名：捷径侧加盐哈希，原文不出沙箱；口径如实为「假名化」

`tk = SHA-256(pepper + tenantKey)` 前 16 位**小写** hex，pepper 内置于捷径包——**pepper 随包公开**，故 `subject_hash` 是假名化（任何持有包者可对已知 tenantKey 比对识别），不是匿名；后台不提供反识别工具，对外文案**照抄本边界句**（OQ ④ tenantKey 熵核实前不得写「不可反推」，第三轮 P2-9）。**不在渲染 URL 上送 tenantKey 原文**（渲染 URL 会持久化进用户表格）。传输层字段名统一：URL 参数 `tk` → 渲染服务读 `req.query.tk`（取首值）→ 事件字段 `subject_hash`；ingest 层只认 `subject_hash`，**空串等同缺失**（入库为空），非 16 位小写 hex 的有值提交→整事件 4xx（渲染侧已先行过滤，非法值只可能来自伪造通道）。「双端对齐」测试=捷径产出格式与 ingest 校验规则一致（同一份格式常量），ingest 不计算哈希。`subject_kind` 由 ingest 仅在 `subject_hash` 非空时派生（qr/wm/cmp→`tenant_key`；scan beacon 不含 `subject_hash`，`subject_kind` 为空；`base_id` 为 split_merge 预留），客户端不可提交。split_merge 将来经其自有服务端转发（其插件禁直连 admin 域），`base_id` 线哈希截断格式 v1 不定（不启用）。

### D4 事件 schema

表 `events`：`id bigserial`、`event_id text UNIQUE`（上报侧生成，渲染/print_dock/scan 三类生成端统一，**16 位小写 hex，摄取端校验**，第三轮 P2-3 + 第九轮 P3-2）、`ts timestamptz`（服务端接收，权威）、`env text`（ingest 派生：prod|test）、`product_line text`（与令牌线绑定）、`action text`（按线枚举）、`ok boolean`、`err_kind text?`（受控枚举 **`render`/`upstream_timeout`/`deadline`/`other`**——调用侧可判定来源：`RenderError`→`render`、fetch 中止（AbortError）→`upstream_timeout`、看门狗→`deadline`、其余→`other`，禁取异常 message；非法值剥离为 `other`，`ok=true` 时携带即剥弃，第三轮 P3-3）、`params jsonb`（按线键+档位值双重白名单：qr `{type,size,ec}`、wm `{type,pos,size,color,opacity}`——不含 `text`、cmp `{edge,q,fmt}`、print_dock 无 params、scan 无 params）、`subject_kind text?`、`subject_hash text?`、`reserved jsonb`（split_merge 形状预留，**v1 ingest 收到即拒**）。索引 `(product_line, ts)`、`(subject_hash, ts)` 部分索引 `env='prod'`。表 `counters`（**env、product_line、day、n**——按 env×线×日，列名与 `events.product_line` 对齐，日上限判定，第三轮 P2-5 + 第七轮 P2-1）。**v1 无内容哈希字段、无 `v` 字段**（第三轮 P2-3：无语义即从白名单删除）。校验策略：顶层结构非法/未知顶层键/客户端越权字段/格式非法→整事件 4xx；`params` 越界键值与 `err_kind` 非法值→剥离后入库。schema 常量（档位表、各线 action 枚举、`event_id` 格式、`subject_hash`/`tk` 格式——print_dock 与 scan 无 params，仅消费枚举与格式）与渲染/捷径/print_dock 各侧共享：**由 `lib/schema-constants.ts` 生成唯一一份权威 `schema-constants.json`，所有兄弟仓字节一致地全量拷贝该文件（各仓实现与单测只消费本仓所需字段，不做子集拆分——三种子集不可能同校验和，第九轮 P2-1）**，本仓测试只拿本仓实现比本仓拷贝，不设任何跳过（原则 6 零跳过，第四轮 P1-1）；**usage_admin 的命名套件 `test:contract` 硬断言各兄弟仓拷贝的校验和与 `lib/schema-constants.ts` 生成的快照一致——兄弟目录缺失即失败（不是跳过）**，须在家族 monorepo 检出下执行、进门控 3 命令清单；**校验仓清单分期：门控 3（第一层+admin）时=三渲染仓 + print_dock 拷贝；组 7 全部捷径仓（含识别捷径 7.2）拷贝在 7.1–7.3 全部完成后由 7.3 统一更新清单纳入**（缺失即失败按当期清单判，第七轮 P3-2 + 第九轮 P3-1）；兄弟仓改动常量拷贝的提交以「usage_admin `test:contract` 通过」为 checklist 项并由门控 3 复核（跨仓 hook 不可行，如实代码化到 checklist+门控，第六轮 P3-5）。渲染仓运行时的 params 归一化使用本仓拷贝（运行时本就依赖一份档位表，拷贝必然存在，由上述校验和断言保证与权威源一致）。发布顺序=ingest 先上线、渲染侧后上线（第三轮 P2-4）。表 `login_failures`（ip_hash〔SHA-256 前 16 位小写 hex，第三轮 P3-10〕、账号、失败时刻，保留 24h 随每日清理）。保留期：原始事件 **92 天**、按上海日对齐滚动删除（保证近 90 个完整日桶可查，第三轮 P3-1）；聚合承诺范围=近 90 天；日桶与边界按 Asia/Shanghai。

### D5 admin 站点形态与鉴权

Vite + React SPA + `/api`（`@vercel/node`）同项目单部署（与 print_dock 同家族技术栈）。登录=**固定管理员用户名 + 高熵密码**（env `USAGE_ADMIN_USER`/`USAGE_ADMIN_PASSWORD`，密码 ≥20 位随机、启动校验）→ `__Host-` 前缀（host-only）+ HttpOnly + Secure + SameSite=Strict + HMAC 签名 cookie（env `SESSION_SECRET`），有效期 7 天；失败锁定落库（ip_hash × 固定账号 5 次/10 分钟；全局失败上限 20 次/小时，触发全局冷却 **30 分钟**；应急解锁=清理锁定窗口内全部失败行，运维手册记载——防「唯一管理员被锁死」第三轮 P2-10）；聚合 API 一律 SQL 现算。残余风险如实记录：同站点子域请求会携带 `__Host-` cookie（host-only 限定仅 admin.snapdiff.app 接收），ingest 不记录 Cookie 头；状态变更接口加 Origin 校验。

### D6 渲染服务插桩（每仓 ≤2 个业务源码模块；waitUntil + 看门狗 + 幂等）

各渲染服务新增 `lib/telemetry.ts`（模块）+ handler 内行级接线（业务模块计数 ≤2；`@vercel/functions` 为新增依赖）：

- **响应后上报**：`waitUntil(report(event))`，响应结束早于上报发起（单测以注入的 mock waitUntil 断言顺序；`waitUntil` 在 `(req,res)` 风格 handler 的生效性列入实施首验，不通则退化为 `res.on('finish')` + 短预算同步触发）。
- **看门狗（全路径取消 + 误记自愈，第三轮 P1-1/P2-1，第四轮 P2-2/P3-10/P3-12）**：渲染服务**显式导出 `maxDuration`（qr=60、wm/cmp=30）**，看门狗从同一常量读「上限 **−8s**」，模块加载时断言 `maxDuration − 8 > 5`（上报预算）；看门狗在 method 检查后、渲染 try 前安装（405 早退在安装前，无定时器可清），与完成路径共享同一 `event_id`——**任一渲染退出路径**（成功 / `RenderError` / 其他异常）都经 `finally` 清除定时器并 settle 看门狗 promise（once 只约束正常上报路径，deadline 补发为修正动作不受限，第五轮 P3-1/第六轮 P3-1）；看门狗先到才触发上报，记 `ok=false`、`err_kind=deadline`；**deadline 已报后渲染实际完成 → 完成路径以同一 `event_id` 补发 `ok=true`，ingest 以与 spec 逐字一致的谓词修正：`ON CONFLICT (event_id) DO UPDATE SET ok=true, err_kind=NULL WHERE events.err_kind='deadline' AND EXCLUDED.ok = true AND EXCLUDED.err_kind IS NULL AND events.product_line = EXCLUDED.product_line AND events.env = EXCLUDED.env`（限定来件 ok=true、同线、同 env——deadline 自身重试不得翻成功、跨线不得改写，第五轮 P1-1/第六轮 P1-R；偏差清单保留「自愈（残余窗口）」条目如实呈现）**。qr/wm/cmp 统一安装。
- **幂等与重试（第二轮 P1-3）**：`event_id` 渲染侧生成（16 位小写 hex）；总预算 5s = 每次尝试 2.5s；仅超时/网络错误/5xx 重试 1 次；ingest 唯一约束；收到 429 不重试。
- **测试定位（第四轮 P3-5）**：handler 经 telemetry 模块取 `event_id` 并附 `X-Event-Id` 响应头（不含身份信息）——生产验证以 `X-Event-Id` + ts 窗口定位测试行（渲染侧 `event_id` 随机，测试方原拿不到；data 不落库不能作指纹），删行为生产操作需项目方授权；print_dock beacon 的 event_id 可从 DevTools 请求体读取，按 event_id 精确定位（第五轮 P3-5）。
- **归一化（第二轮 P1-5）**：上报前按共享档位表过滤 `params`（越界键值丢弃），错误路径按「`RenderError`→`render`、AbortError→`upstream_timeout`、其余→`other`」判定（无需改 `lib/render.ts`——`RenderError` 有独立类型可判、AbortError 有 `name` 可判，第三轮勘正落实）。
- **tk 透传**：`req.query.tk` 取首值，合法才附加（D3）。
- 开关：`USAGE_TELEMETRY`（production 环境显式 on；Preview 不配置即停报）；停报回滚=改 env + **重新部署**（4.3 演练前置于扩线）。
- 单测：响应先于上报、**fake timers 断言渲染退出路径（成功/RenderError/异常；405 在看门狗安装前，无定时器可清）均无挂起定时器、waitUntil 收到的 promise 全部 settle**（第三轮 P1-1 + 第四轮 P2-2 + 第七轮 P3-1 残余①）、哨兵值（`data`/`src`/`text`）不出现在事件任何字段、失败不抛出、params 归一化、tk 三态、deadline 补发修正。

### D7 部署、域名、区域与对账

新 Vercel 项目 `usage-admin`，**函数区域 `sin1`**（Vercel 区域名；Neon 区域名为 aws-ap-southeast-1，同新加坡），域名 `admin.snapdiff.app`（照抄项目专属 CNAME `8b5fe152724480f1.vercel-dns-017.com`，断代理直连验证——家族流程）。**域名、项目创建与 ingest 生产部署冒烟先于任何插桩部署**。保留期清理=每日 Vercel cron 调 `/api/cron/cleanup`（`CRON_SECRET` Bearer 保护，官方机制；`login_failures` 24h 一并清）。月度对账：Vercel 用量页函数调用数 vs 库行数——若用量页无项目级粒度，降级为全团队对账并在 `docs/` 记录口径。生产真表验证不用切换令牌窗口（第三轮 P2-2）——改「低峰时段 + **X-Event-Id 响应头**+ts 窗口定位 + 验证后删除该行〔**cmp 无自由文本参数不能造唯一 data：用新拉源的 tmp_url 或加 nonce 查询参数**（渲染侧归一化剥离，不进 params），第六轮 P3-1〕〔**生产删行需项目方授权**；`X-Event-Id` 会被 24h 边缘缓存连带缓存——测试 URL 用唯一 data 哨兵，删行前核对 ts 窗口与档位组合，第五轮 P3-4〕」。

### D8 第二层、提审与合规门禁

第二层捷径改动为各仓库轻量任务，统一随下一轮「编辑已有 listing」提审，两步发布法；**提审需项目方授权**。合规文案两段式（第二轮 P1-6）：对外表述区分「**匿名统计**（第一层，不含任何身份与内容）」与「**假名化主体标识**（第二层）」——第二段**照抄 D3 边界句**（「哈希标识在捷径包公开 pepper 前提下，持有包者可对已知租户标识比对识别」，第三轮 P2-9：OQ ④ 核实前不得写「不可反推」）；内容含：渲染 URL 进边缘缓存键的既有事实、第二层新增 `tk`、平台日志不含查询串（**qr 线 2026-12-21 实测样本；wm/cmp 未复测，文案按保守表述**，第三轮 P3-8）。**门禁条件（项目方 2026-12-22 拍板「选项 A：并行走」调整）=组 4/5 插桩代码先行，部署上线（开始收集）当日 listing 提交同步发出（提交在先即可，不等审核通过；原「审核通过且线上可见」的串联等待取消）**，挡住的是渲染服务插桩（组 4）与 print_dock beacon（组 5）的**生产部署**，不挡其代码与测试。listing 提交最迟不得晚于组 4 首次生产部署。令牌轮换流程：渲染线=双值并存→切换→下线旧值（env 重设+重新部署，4.3 演练覆盖同类操作）；scan 线=随包发布轮替，旧包在旧令牌下线后事件丢失的约束如实写进轮换说明（第三轮 P3-5 未解决项的落点）。

## Risks / Trade-offs

- [Neon Free 冷启动丢失事件（5 分钟挂起不可关）] → 5s 预算 + 幂等重试大幅降低丢失且不重复计数；残余丢失为已知向下偏差，以「成功记录数」口径如实标注 + 月度对账观测；低峰丢失率高于高峰的密度相关性已写进口径
- [公开渲染端点可被灌伪造事件（含伪造 tk）] → tk 格式校验（16 位小写 hex）+ 通道字段隔离 + 按线日写入上限（429，触顶在后台标注）+ 运营口径非计费口径；不涉资金，残余风险接受并记录
- [伪造流消耗 Vercel 团队函数额度（独立 Neon 不消除这一层）] → 日写入上限收敛 INSERT 侧；函数调用侧依赖家族硬限额+告警+熔断；数据库与函数两层额度如实分列
- [函数超时/OOM 类错误部分不可观测] → 临近超时由看门狗覆盖（`err_kind=deadline`，含定时器取消防调用拖长）；**deadline 后越晚完成的渲染补发越可能被取消（未自愈即保留 deadline 记录，偏差=错误略多记）**——补发共享函数超时，如实标注；入口即 OOM/被 kill 仍不可观测，口径=「已捕获错误率含 deadline、不含被 kill/OOM」
- [捷径包 token/pepper 可被逆向] → 运营口径下接受；边界（假名化非匿名）已如实标注并照抄进对外文案，合规文案两段式避免不实陈述
- [admin 单账号密码] → 数据仅为聚合与假名（无 PII）；落库锁定+全局冷却（30 分钟+应急解锁）防爆破；密码高熵下限让冷却降为兜底；全局冷却被滥用锁死管理员的残余风险记录在案
- [Hobby 单团队连带暂停 / Neon 共享池传染（项目方知情拍板复用）] → 本服务流量极小且写入有日上限；数据库 compute 池与 split_merge 共享（Free 100 CU-hr/月，账号级）——伪造流唤醒 compute 的消耗由日写入上限收敛，split_merge 上线后月度对账纳入「Neon CU-hr 余量」观察项；函数额度共享由家族硬限额+告警+熔断覆盖
- [env 变更需重新部署才生效] → 回滚与演练任务写明，4.3 演练前置于扩线并实证生效时延（不依赖转述）
- [`/api/track` 可能被广告拦截] → print_dock beacon 少记为已知偏差，已进口径清单

## Migration Plan

1. 独立 Neon 项目（Marketplace；实施前核 ⑥ 计量层级）→ `usage-admin` 项目创建（函数区 sin1）+ 域名绑定 + env 配置 → ingest 部署 + 生产冒烟（测试令牌哨兵事件落 test 桶→复核→清理）→ **listing 合规文案授权提交并等待审核通过**（门禁开启条件）→ 渲染服务插桩：先 qr 上线（生产 env 配置 TELEMETRY_URL/TOKEN）→ **停报演练（4.3：回滚手段实证，部署前采函数时长基线，第四轮 P3-7）** → 真表端到端（低峰 + **X-Event-Id 响应头**+ts 窗口定位 + 验证后删行〔生产删行需项目方授权〕）→ **24h 试运行**（判定：库侧 `ok=false`/`err_kind` 分布无异常、哨兵复查无原文、函数时长增量 ≤ 上报耗时（对部署前基线）；试运行结束时在 CLI 30 分钟窗口内对照平台调用数与库行数）→ 通过后 wm/cmp 并行插桩 → print_dock beacon → admin HTML 原型确认 → admin 实现 → 端到端复核（admin 组依赖组 1、2.1、2.2，**不依赖 2.3 审核**，与组 4/5 并行）。
2. 回滚：渲染服务 `USAGE_TELEMETRY=off` + 重新部署（单变量停报，4.3 已实证）；ingest/admin 独立项目可整站下线，不影响产品线主链路；数据库仅追加与按保留期滚动删除，无破坏性 schema 变更。
3. 第二层随下一轮提审（两步发布法）；提审前四捷径真表验证。

## Open Questions / 已知未验证（不阻塞方案，实施期核实）

① 平台转存后渲染 URL 是否留存于用户表格；② tmp_url 生命周期与签名内容（现有证据：compress handler 注释「tmp_url 字节固定」）；③ 平台拉取是否重试/发 HEAD；④ tenantKey 熵与格式（核实前对外文案不写「不可反推」）；⑤ 字段捷径外联：SDK 实测含 `addDomainList` 与白名单包装（六-13 修正版）；**未调 addDomainList 时 fetch 全放行还是全拦截、生产 `context.fetch` 是否经白名单包装、现有识别注册代码是否已有声明**——7.2 前实测；⑥（已关闭 2026-12-22）Neon Free 计量层级=**账号级**（PRD M0-10：100 CU-hr/月、1 GB、10 项目/账号）——复用路径按 D1 四件隔离落地；⑦ `waitUntil` 在 `(req,res)` 风格 `@vercel/node` handler 的生效性与 Fluid 计费面（D6 实施首验，退化路径已备）；**`lib/render` 是否把上游 AbortError 包装成 `RenderError`**（包装则 `upstream_timeout` 映射如实调整）；maxDuration 是否含冷启动初始化时间（决定 −8s 余量）；⑧ 三个渲染项目 Fluid 是否已开启（显式导出 maxDuration 后此风险收窄）；⑨ Hobby 用量页的项目级粒度（D7 对账降级路径已备）；⑩ `@vercel/node` 请求体缓冲时机（2KB 前置检查的实际作用面）；⑪ Vercel request 类日志条目与 wm/cmp 线日志是否同样不含查询串（合规文案已按保守表述）；⑫ `x-forwarded-for` 作为锁定依据的可信度（Vercel 平台注入头，实施时核实）；⑬ Neon 分支是否支持 schema-only/空分支派生（1.2 测试分支选型）。
