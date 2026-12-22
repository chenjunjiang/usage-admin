以下为基于本材料包内容的独立对抗式评审结论。全文共检出 **P0 缺陷 6 项、P1 缺陷 11 项、P2 建议 5 项**，文末附「未能核实项」清单。

> **结论摘要**：当前实现**不满足**门控 3 放行标准。存在 6 项 P0 级缺陷，涵盖可永久瘫痪全局登录冷却的算法错误、Vercel `TZ=UTC` 环境下小时桶整体漂移 8 小时导致近 8 小时数据清零的时区缺陷、正常幂等重试被误判为 `429 daily_limit_reached`、`/api/track` 按 `env` 切库导致生产冒烟崩 500 且测试全线漏测 `prod` 通道、登录锁定错用客户端输入 `username` 落库等。

---

## 一、P0（必须修：正确性 / 安全 / 隐私）

### P0-1：全局登录冷却按 `min(ts) + 30min` 计算，攻击者可用单条旧失败记录永久瘫痪全局冷却（且测试将该漏洞固化）
- **文件:行**：`lib/login-guard.ts:33-43`；假绿测试：`集成测试 login`（全局冷却用例，倒数第 2 段 `UPDATE login_failures SET ts = now() - INTERVAL '31 minutes'`）
- **问题**：全局冷却查询近 `GLOBAL_WINDOW_MIN = 60` 分钟内的失败总数与最早时间 `min(ts)`，却用 `earliestMs + 30min > Date.now()` 判定是否处于冷却期。只要 60 分钟窗口内存在任意一条 **30～60 分钟前**的失败记录，则 `earliestMs + 30min <= now`，`retry <= 0`，冷却判定直接跳过并返回 `allowed: true`。攻击者只需在 `t=0` 制造 1 次失败，等到 `t=30m` 后即可在接下来 29 分钟内无限分布式爆破；若每隔 29 分钟维持 1 条新失败“锚点”，**全局冷却将永久失效**。集成测试甚至在 19 条刚产生的失败记录存在时，将最早 1 条回拨 31 分钟后断言返回 `200`，把漏洞本身写成了正向断言。
- **依据**：spec `usage-admin`（管理后台鉴权）：「另设全局失败速率上限（20 次/小时，触发全局冷却 **30 分钟**）」；Scenario「全局冷却可测」：「WHEN 多 IP 在 1 小时内累计失败超过全局上限（20 次）THEN 所有来源的登录尝试被临时拒绝 30 分钟」。
- **建议修法**：
  1. 改查 `max(ts) AS latest`（或按 `ts DESC` 取触发阈值的第 20 条记录时刻），冷却截止时间应为 `latestMs + COOLDOWN_MIN * 60_000`（当 `n >= GLOBAL_MAX` 且在 30 分钟内有最新失败即强制锁定，冷却期间因 423 拦截不再写入新失败行，30 分钟后自然解除）；
  2. 改写对应集成测试：构造「31 分钟前 1 条 + 当前 19 条」必须返回 `423`；「全部 20 条回拨 31 分钟」才返回 `200`；并补充「删除窗口内失败行（应急解锁）后立即返回 `200`」的断言。

### P0-2：`queryCurves` 返回无时区时间戳，在 Vercel `TZ=UTC` 下小时桶偏移 8 小时，导致最近 8 小时数据全部丢弃为 0
- **文件:行**：`lib/store.ts:59-71`、`site/src/fill.ts:56-88`；失效测试：`集成测试 stats`（`bucket=hour` 用例）
- **问题**：`events.ts` 为 `timestamptz`（`schema.sql:8`），`date_trunc('hour', ts AT TIME ZONE 'Asia/Shanghai')` 在 PostgreSQL 中产出 **`timestamp without time zone`**（无时区字面值，如上海 16:00 输出 `'2026-12-22 16:00:00'`）。Vercel Serverless 默认时区为 `UTC`，`@neondatabase/serverless` 按运行时本地时区（UTC）解析 OID 1114，将其序列化为 `"2026-12-22T16:00:00.000Z"`——比真实时刻（`08:00Z`）整整**快了 8 小时**。前端 `expectedHourBuckets()` 用真实 `Date.now()` 生成最近 24 小时的 UTC epoch 毫秒键（最大只到 `08:00Z`），`fillCurves` 匹配 `hKey` 时：
  1. **最近 8 小时的全部事件落到 `axis` 未来之外，被静默丢弃显示为 0**（且走 `else` 分支写进日期字符串键）；
  2. **8～24 小时前的事件整体向未来平移 8 小时显示**；
  3. 日桶仅因 `00:00Z` 转上海时间是同日 `08:00+08` 侥幸未跨天；而作者本机时区为 `Asia/Shanghai`，导致本地测试假绿。
  （对比 `lib/store.ts:138` `runCleanup` 正确写了第二次 `AT TIME ZONE 'Asia/Shanghai'` 转回 `timestamptz`，证明此处系遗漏。）
- **依据**：spec `usage-admin`（用量视图）与 `usage-telemetry`（存储与聚合查询）：按时/日桶（Asia/Shanghai）聚合。
- **建议修法**：
  1. `lib/store.ts:60-63` 改为返回精确 `timestamptz`：`date_trunc('hour', ts AT TIME ZONE 'Asia/Shanghai') AT TIME ZONE 'Asia/Shanghai'` 与 `date_trunc('day', ts AT TIME ZONE 'Asia/Shanghai') AT TIME ZONE 'Asia/Shanghai'`（或显式 `to_char(..., 'YYYY-MM-DD"T"HH24:00:00+08:00')`）；
  2. 集成测试在 `TZ=UTC` 下断言返回的 `bucket` 解析后的 epoch 与事件写入 `now()` 的差值 `< 3600_000`，并与 `fillCurves` 端到端联测。

### P0-3：`recordEvent` 混淆幂等重复与超日上限，正常重试事件被 `/api/track` 误返 `429 daily_limit_reached`
- **文件:行**：`lib/store.ts:18-50`、`api/track.ts:72`；测试盲区：`集成测试 track`（`deadline 重试不自翻` 用例）
- **问题**：`recordEvent` 中 `ins` CTE 的 `ON CONFLICT (event_id) DO UPDATE ... WHERE HEAL_PREDICATE RETURNING 1` 在**正常幂等重试**（同 `event_id` 的 `ok=true` 重复送达，或 `deadline` 重复送达）时不触发 UPDATE，返回 0 行（`touched === 0`）。`lib/store.ts:49` 返回 `{ accepted: rows[0]?.touched === 1, n }`，而 `api/track.ts:72` 对所有 `!outcome.accepted` 一律返回 **`429 { error: 'daily_limit_reached' }`**。`RecordOutcome.accepted` 注释自身声明「`false=超日上限被拒（429）`」，但集成测试绕过 `trackHandler` 直接调 `recordEvent` 且断言 `again.accepted === false`，掩盖了 HTTP 层误报 429 的缺陷。
- **依据**：spec `usage-telemetry`（事件摄取端点 / 幂等去重 / 日写入上限触顶）：日上限触顶才返 429；重复 `event_id` 应幂等去重返 2xx，不应伪报限额触顶。
- **建议修法**：`recordEvent` 区分 `rateLimited: n > dailyLimit` 与 `written: touched === 1`（`accepted: n <= dailyLimit`）；`api/track.ts` 仅在 `outcome.rateLimited` 时返回 `429 daily_limit_reached`，未超限的幂等重复返回 `200 { ok: true }`。并补充经 `trackHandler` 重复 POST 同一 `event_id` 的集成用例。

### P0-4：`/api/track` 按 `env` 切换生产/测试数据库连接，导致生产冒烟 500 崩溃或错落测试库，且测试全线漏测 `prod` 通道
- **文件:行**：`api/track.ts:60`、`lib/db.ts:18-26`；测试缺口：`集成测试 track` 全文
- **问题**：`stats.ts`、`login.ts`、`cleanup.ts` 均采用 `createXxxHandler(sql)` 工厂注入测试库，唯独 `api/track.ts` 无工厂，直接在第 60 行写 `const sql = ch.channel.env === 'prod' ? getProdSql() : getTestSql()`：
  1. **生产冒烟崩溃**：生产环境若未配置 `DATABASE_URL_TEST`，运维使用生产测试令牌做发布后冒烟自检时，`getTestSql()` 在 `try/catch` 之外直接抛出未捕获 `Error('missing_env:DATABASE_URL_TEST')` 返回 500；
  2. **若生产配置了 `DATABASE_URL_TEST`**：冒烟未验证生产库写入、测试分支凭据暴露于生产、生产库的 `env='test'` 桶与 `counters` 分桶及跨环境 `ON CONFLICT` 防改写形同虚设；
  3. **测试严重失明与误写风险**：`集成测试 track` 被迫全部只用 `*_TEST` 令牌与 `localhost` Origin 调 `trackHandler`，零用例经 HTTP 层测过生产令牌、令牌逗号轮换、`https://print-dock.snapdiff.app` Origin；若测试环境恰好存在 `DATABASE_URL`，误发 prod 请求将直接污染生产库。
- **依据**：spec `usage-telemetry`（事件摄取端点 / 存储与聚合查询）：「生产 env 保留测试令牌仅用于发布后冒烟自检，受 test 日上限约束」「`counters` 表按 env × 线 × 日记录写入量」「集成测试连本地 ingest 与 Neon 测试分支」。
- **建议修法**：为 `api/track.ts` 引入 `createTrackHandler(sql)`（默认导出惰性绑定 `getProdSql()`，且 `getProdSql()` 放入 `try/catch` 内避免未捕获 500），同一数据库内以 `events.env` / `counters.env` 隔离 `prod` 与 `test`；集成测试注入测试分支 `sql` 并补齐 `prod` 通道全量端到端用例。

### P0-5：登录失败锁定按客户端输入 `username` 计数与落库，违反「按固定管理员账号计数」且有明文凭证落库与大文本写库风险
- **文件:行**：`api/admin/login.ts:46-54, 70`、`lib/login-guard.ts:45-56`；假绿测试：`集成测试 login`（`rows[1]` 断言 `account: 'someone-else'`）
- **问题**：`checkLoginAllowed` 与 `recordLoginFailure` 传入的是客户端请求体提交的 `username`，而非环境变量中的固定管理员账号 `expectedUser`：
  1. 违反规格对锁定维度的硬性约束，同 IP 可对不同用户名各自获得独立 5 次试错额度；
  2. 管理员若将密码误填进用户名框，**密码原文将被持久化进 `login_failures.account` 保留 24 小时**；
  3. `/api/admin/login` 未限制请求体与 `username` 长度，攻击者可提交数 MB 字符串写入 `login_failures.account` 放大存储消耗。
- **依据**：spec `usage-admin`（管理后台鉴权）：「按 IP 假名 × **固定管理员账号**二元组计数，5 次/10 分钟」。
- **建议修法**：在 `credentialsReady()` 后取 `expectedUser = process.env.USAGE_ADMIN_USER`，锁定查询与失败落库统一以 `expectedUser`（固定管理员账号）作为 `account` 维度，绝不持久化客户端提交的原始 `username`；并对登录请求体增加长度上限校验。

### P0-6：登录端点未校验 `SESSION_SECRET`，缺失时以空密钥签发 200 Cookie 致登录死循环
- **文件:行**：`api/admin/login.ts:14-20, 77`、`lib/session.ts:22`
- **问题**：`credentialsReady()` 仅校验 `USAGE_ADMIN_USER` 与 `USAGE_ADMIN_PASSWORD`，完全未校验 `SESSION_SECRET`。若 `SESSION_SECRET` 缺失或为空，登录成功时第 77 行调用 `signSession('', ...)` 正常产出 HMAC 并返回 `200 + Set-Cookie`，随后前端访问 `/api/admin/stats` 时 `verifySession('', token)` 因第 22 行 `if (!secret)` 恒返 `null`（401），导致「登录成功→无法进后台」的静默故障；若误配弱密钥亦无熵检查。
- **依据**：spec `usage-admin`（管理后台鉴权）：「凭据 SHALL 经环境变量注入（固定管理员用户名、高熵密码〔≥20 位随机，启动时校验〕、会话 HMAC 签名密钥）」。
- **建议修法**：在 `credentialsReady()` 中同步校验 `SESSION_SECRET` 非空且长度达标（如 ≥32 字符），不合规时记录变量名并返回 `503 login_unavailable`；并在集成测试补充 `SESSION_SECRET: undefined` 与短密钥用例。

---

## 二、P1（应该修：规格偏离 / 中等缺陷 / 测试失效）

### P1-1：`/api/admin/logout` 完全缺失 `Origin` 白名单校验（规格偏离 + Logout CSRF）
- **文件:行**：`api/admin/logout.ts:5-13`；测试盲区：`集成测试 login` 登出用例
- **问题**：登出端点仅校验 `POST` 方法，未做任何 `Origin` 检查。`SameSite=Strict` 仅阻止跨站请求携带 Cookie，**无法阻止**浏览器接受跨站 `<form method="POST">` 响应中的 `Set-Cookie: __Host-usage_admin_session=; Max-Age=0`，恶意页面可借此强制清除管理员会话。
- **依据**：spec `usage-admin`（管理后台鉴权）：「**状态变更接口（登录/登出）SHALL 校验 Origin 白名单**」。
- **建议修法**：将 `originAllowed` 抽为公共工具供 `login.ts` 与 `logout.ts` 共用，陌生 Origin 返回 `403 origin_forbidden`，并补集成测试。

### P1-2：`lib/channel.ts` 令牌通道未排除 `print_dock` 浏览器线，且测试令牌参与了逗号拆分轮换
- **文件:行**：`lib/channel.ts:41-48`
- **问题**：
  1. 第 41 行遍历 `Object.keys(SCHEMA.lines)` 未过滤 `SCHEMA.lines[line].channel === 'server'`。若环境变量误配 `INGEST_TOKEN_PRINT_DOCK(_TEST)`，可通过令牌通道提交 `print_dock` 事件并**绕过** `lib/ingest.ts:91,97` 对 `channel.kind === 'origin'` 施加的 `subject_hash` 禁令；
  2. 第 42-43 行对 `env === 'test'` 同样调用 `parseTokenList` 按逗号切分，违反规格（若单值测试令牌碰巧含逗号还会被拆成短弱段）。
- **依据**：spec `usage-telemetry`（事件摄取端点）：「浏览器通道仅允许 `print_dock`」「**测试令牌为独立 env 键，不参与逗号轮换**」。
- **建议修法**：仅遍历 `spec.channel === 'server'` 的线；`env === 'prod'` 用 `parseTokenList`，`env === 'test'` 仅做整值 `.trim()` 非空校验。

### P1-3：浏览器通道提交 `{"subject_hash": null}` 可逃逸「出现即拒」校验
- **文件:行**：`lib/ingest.ts:88-100`；测试盲区：`集成测试 track`（仅测了 `subject_hash: ''`）
- **问题**：第 90 行 `if (rawSubject !== undefined && rawSubject !== null && rawSubject !== '')` 跳过 `null`，第 97 行 `else if (rawSubject === '' && channel.kind === 'origin')` 也跳过 `null`，导致浏览器通道携带 `"subject_hash": null` 时返回 200 入库。
- **依据**：spec `usage-telemetry`（事件摄取端点）：「**浏览器通道例外：`subject_hash` 出现即拒，含空串**」。
- **建议修法**：在第 88 行后前置 `if (channel.kind === 'origin' && Object.hasOwn(input, 'subject_hash')) return reject(400, 'subject_forbidden');`，并补充 `null` 用例。

### P1-4：`/api/track` 的 2KB「解析前置字节检查」在 `@vercel/node` 下可被绕过，且损坏 JSON 触发未捕获 500
- **文件:行**：`api/track.ts:13, 23-33, 44-53`、`api/admin/login.ts:46`；假绿测试：`集成测试 track`（2KB/非法 JSON 用例）
- **问题**：
  1. `export const config = { api: { bodyParser: { sizeLimit: '2kb' } } }` 是 Next.js 专属配置，`@vercel/node` Serverless Functions 并不解析该配置；
  2. `extractRawBody` 读取 `req.body` 时已触发 `@vercel/node` 内置 JSON 解析器（并非解析前置），随后对解析后的对象再 `JSON.stringify(body)` 测长——客户端发送含大量空白字符或重复键的超 2KB `application/json` 载荷可轻松绕过 2048 字节上限；
  3. 当 `Content-Type: application/json` 且请求体为非法 JSON（如 `{oops`）时，访问 `req.body` 会同步抛异常，而 `api/track.ts:25` 与 `api/admin/login.ts:46` 均无 `try/catch`，直接返回非受控 500（集成测试用 `fakeReq({ body: '{oops' })` 未模拟该行为）。
- **依据**：spec `usage-telemetry`（事件摄取端点）：「请求原始字节超过 2KB（解析前置检查，双通道一致）」「错误响应 SHALL NOT 回显请求体」。
- **建议修法**：在 `api/track.ts` 中避免直接触发 `req.body` 解析，优先检查 `content-length` 头并在流可读时按 chunk 累计原始字节（超 2048 立即截断返 413），再自行 `JSON.parse`（并保留对已注入测试对象的兼容兜底）；`api/admin/login.ts` 对 `req.body` 读取加 `try/catch` 返 400。

### P1-5：`/api/admin/stats` 使用 `in` 操作符校验 `line` 白名单，可被原型链键名绕过
- **文件:行**：`api/admin/stats.ts:34`（同类隐患：`lib/ingest.ts:36, 81`）
- **问题**：`!(lineRaw in SCHEMA.lines)` 会沿 `Object.prototype` 查找，传入 `line=toString`、`line=constructor` 或 `line=__proto__` 时返回 `true`，绕过 400 校验并返回 `200 { line: "toString", ... }`。
- **依据**：参数白名单封闭校验（非法 `line` 应返 `400 invalid_line`）。
- **建议修法**：改为 `Object.hasOwn(SCHEMA.lines, lineRaw)`；`lib/ingest.ts` 对 `SCHEMA.lines` 和 `spec.params` 键查找同步改用 `Object.hasOwn`。

### P1-6：管理后台完全缺失规格要求的「周视图（由日桶在前端聚合）」
- **文件:行**：`site/src/Dashboard.tsx:22, 46`、`site/src/fill.ts`
- **问题**：前端仅支持 `range === 1` 切小时桶、其余 `7/30/90` 天固定日桶，全前端不存在任何周桶聚合逻辑或切换入口。
- **依据**：spec `usage-admin`（用量视图）与 `usage-telemetry`（存储与聚合查询）两处 SHALL 明确要求：「时间维度（时/日，Asia/Shanghai；**周视图由日桶聚合**）」「周视图由日桶在前端聚合」。
- **建议修法**：在 `fill.ts` 实现基于上海自然周（周一为始）的日桶前端聚合函数，并在 `Dashboard.tsx`（如 30/90 天范围）提供「日 / 周」粒度切换，同时保持 CSV 导出与当前粒度一致。

### P1-7：前后端时间窗口起止边界不齐，曲线静默截断首桶致「事件总数」与「档位分布 / 活跃主体」口径打架
- **文件:行**：`lib/store.ts:67, 81, 107`、`site/src/fill.ts:46-65, 74-88`
- **问题**：后端所有查询统一用滚动窗口 `ts >= now() - ($1::int * INTERVAL '1 day')`，在上海非 00:00 时刻，`days=7` 会横跨 **8 个上海日历日**（首日为残缺半天），`days=1` 会横跨 **25 个小时桶**。但前端 `expectedDayBuckets(7)` 仅生成 7 个日桶、`expectedHourBuckets()` 仅生成 24 个时桶，`fillCurves` 将首日/首小时残缺桶静默丢弃；而后端返回的 `distribution` 与 `subjects` 仍包含该残缺桶事件，导致同页「事件总数」瓦片与档位/主体合计不一致。
- **依据**：spec `usage-admin`（用量视图）：时间维度按 Asia/Shanghai 切日，页面各聚合维度口径应自洽。
- **建议修法**：日桶查询（`bucket === 'day'`）的后端起点与前端对齐至上海当天 00:00 往前 `days - 1` 天（`((now() AT TIME ZONE 'Asia/Shanghai')::date - ($1::int - 1)) AT TIME ZONE 'Asia/Shanghai'`），且 `queryCurves`、`queryDistribution`、`querySubjects` 共享同一时间起点；时桶按整点对齐最近 24 个整点。

### P1-8：加载中或后端 503 故障时，请求量折线图误画全 0 实线，混淆「故障/加载态」与「真实零流量」
- **文件:行**：`site/src/Dashboard.tsx:67-76, 89-92`
- **问题**：当 `loading === true` 或 `loadErr !== null` 时，`current` 为 `null`，瓦片正确展示 `—`，但第 74 行 `fillCurves(current?.[l]?.curves ?? [], axis)` 仍把 `axis` 全量填成 `total: 0`，导致 `volSeries` 全为 `0`、`volHasData` 为 `true`，折线图直接渲染一条贴地 0 值折线，误导运维认为「全线流量真实归零」。
- **依据**：界面真实性（`Dashboard.tsx:70` 注释明确「零流量桶必须补 0 才是真实读数」，不应把未拉取成功伪装成真实 0）。
- **建议修法**：`current === null` 时 `seriesByLine` 返回空（各线 `points: []`），让 `LineChart` 在加载/错误态呈现空态或占位，而非全 0 折线。

### P1-9：触顶提示将 `counters.n` 误标为「今日已落库 N 条」；会话 401 过期不切回登录页
- **文件:行**：`site/src/Dashboard.tsx:57-61, 134-136`、`lib/store.ts:124`
- **问题**：
  1. `Dashboard.tsx:135` 展示「`今日已落库 ${fmt(h.n)} 条`」，但 `counters.n` 按规格「重复 `event_id` 与超限请求同样递增」，被灌流 10 万次（上限 1 万）时会谎报「已落库 100,000 条」；且 `lib/store.ts:124` 用 `r.n >= limit` 在刚好达上限尚未拒收任何事件时即宣称「超限事件被拒」；
  2. `Dashboard.tsx:57-61` 收到 `401/403` 时仅显示「查询失败（HTTP 401）+ 重试」而不触发 `onLogout()`，会话过期后管理员会被困在失效的仪表盘视图中。
- **依据**：spec `usage-telemetry`（存储与聚合查询）关于 `counters` 递增语义；spec `usage-admin` 未认证拒绝要求。
- **建议修法**：触顶文案改为明确区分「今日请求计数（含超限/重复）X 次，已触及日上限 Y 条」，并将触顶截断判定统一明确（如返回 `limit` 值供前端展示，或区分触顶与截断）；`Dashboard.tsx` 捕获 `ApiError` 且 `status === 401 || status === 403` 时调用 `onLogout()`。

### P1-10：登录锁定存在 XFF 首段可伪造风险、检查-写入 TOCTOU 并发竞态与双时钟混用
- **文件:行**：`lib/login-guard.ts:24-29, 31-62`、`api/admin/login.ts:51-75`
- **问题**：
  1. `ipHashOf` 取 `x-forwarded-for` 逗号首段（注释自注 `OQ ⑫：x-forwarded-for 可信度实施时核实`），若部署链路存在前端代理/CDN，客户端伪造 `X-Forwarded-For` 首段即可绕过 IP 锁定；
  2. `checkLoginAllowed`（SELECT）与 `recordLoginFailure`（INSERT）分离，并发发送 50 个登录请求可在首条失败落库前全部通过检查，单波穿透 5 次与 20 次上限；
  3. SQL 用数据库 `now()` 筛出 `n >= IP_MAX`，JS 侧用 `Date.now()` 计算 `retry` 且 `if (retry > 0)` 才拒绝——若 DB 时钟慢于 Serverless 实例时钟，`n >= IP_MAX` 时仍可能意外放行。
- **依据**：spec `usage-admin`（管理后台鉴权）锁定与限速安全要求。
- **建议修法**：核实 Vercel 网络边界并优先读取平台不可伪造头（如 `x-vercel-forwarded-for` / `x-real-ip`）；在 SQL 侧直接用 `EXTRACT(EPOCH FROM ...)` 计算 `retry_after_sec`，只要 `n >= IP_MAX` 就无条件 `allowed: false`（`Math.max(1, retry)`）；在登录失败高并发场景可考虑单语句原子检查或 advisory lock 收敛并发窗口。

### P1-11：集成测试存在多处假绿与规格核心场景漏测
- **文件:行**：
  - `集成测试 track`：「不持久化 Cookie/IP/UA/Referer」用例（仅查 `information_schema.columns`）、全文件无 `prod` 通道 HTTP 端到端用例、无经 `trackHandler` 的幂等去重用例、未测 `subject_hash: null`；
  - `集成测试 stats`：「按小时桶聚合」用例（两件 `now()` 事件未测不同小时分桶、未测非法 `bucket` 回退 `day`、未断言桶时刻接近 `now()`）；「当日触顶标记」仅测 `env='test'` 而前端过滤了非 `prod`；用例间缺 `beforeEach` 清理存在顺序耦合；
  - `集成测试 cleanup`：「92 天边界」用例使用 `93` 天与 `91` 天前记录——即便 SQL 错写成 UTC `now() - INTERVAL '92 days'`（不按上海日对齐），该用例仍 100% 通过，未能验证「上海日对齐滚动」；
  - `集成测试 login`：固化全局冷却漏洞、固化按客户端 `username` 落库、漏测 `SESSION_SECRET` 缺失、漏测应急解锁、漏测登出 Origin 校验。
- **依据**：spec `usage-telemetry`「以含哨兵字符串的事件实测断言」「上海日对齐滚动」「令牌与轮换」「幂等去重」及 spec `usage-admin` 各 Scenario。
- **建议修法**：
  1. `track` 哨兵测试实际发送携带含 `SENTINEL` 的 `Cookie`/`User-Agent`/`Referer`/`X-Forwarded-For` 头并 spy `console.*` 断言响应、库行与日志均无哨兵；补 `prod` 令牌、逗号双值轮换、尾逗号空段、生产 Origin 与 `localhost` 默认拒绝、HTTP 级幂等重放；
  2. `cleanup` 改为构造刚好卡在 `((now() AT TIME ZONE 'Asia/Shanghai')::date - 92 days) 00:00:00+08` 前后 1 分钟的两条记录，精确验证上海切日；
  3. `stats` 构造跨小时样本并在 `TZ=UTC` 下验证精确桶时刻与 `bucket=invalid` 回退。

---

## 三、P2（建议）

### P2-1：`Dashboard.tsx` 隐性边界与代码质量问题
- **文件:行**：`site/src/Dashboard.tsx:50, 71, 114, 120-122, 178, 194`
- **问题**：
  1. `Dashboard.tsx:114`：`if (last > prev.last) prev.last = last` 用格式化字符串比大小，若某条 `last_ts` 缺失返回 `'—'`（U+2014），`'—' > '2026-...'` 为 `true`，会用 `'—'` 覆盖真实最近活跃时间；
  2. `Dashboard.tsx:71`：`axis` 仅依赖 `[range]`，页面停留跨小时或跨午夜后点「重试」或切换产品线，基准 `Date.now()` 不刷新，新桶被 `fillCurves` 丢弃；
  3. `Dashboard.tsx:102-122`：全线视图按 5 条线各查 `LIMIT 100` 再合并（`lib/store.ts:108`），主体超过 100 时存在跨线漏累加且瓦片直接显示精确计数无「Top 100 / ≥100」提示；`useMemo` 依赖数组漏了 `line`；
  4. `Dashboard.tsx:178`：顶栏硬编码 `管理员：admin`（未反映实际 `USAGE_ADMIN_USER`）；
  5. `Dashboard.tsx:194`：`onClick={() => setLine(line === null ? null : null)}` 为死三元表达式；第 50 行缺 `AbortController` 取消在途请求。
- **建议修法**：合并主体时按原始 epoch 毫秒比较 `last_ts`；将请求批次时间戳/响应驱动纳入 `axis` 计算；超 100 主体或全线查询改为单次后端聚合或明确标出「前 100」；`/api/admin/stats` 返回 `user: session.u` 供顶栏展示；清理死代码并接入 `AbortController`。

### P2-2：`api/admin/login.ts` 对缺失 `Origin` 头的请求直接放行
- **文件:行**：`api/admin/login.ts:23-29`
- **问题**：第 25 行 `if (origin === undefined) return true;` 放行无 `Origin` 的 POST 请求。前端全部通过 `fetch` 提交 JSON，现代浏览器 POST 均携带 `Origin`；该分支降低了白名单严格度。
- **建议修法**：生产下要求 `Origin` 必须存在且命中白名单（与 `/api/track` 浏览器通道一致），或至少同时校验 `Content-Type: application/json`。

### P2-3：`lib/session.ts` 的 `parseCookieHeader` 注释与实现不符且丢弃多值头后续项
- **文件:行**：`lib/session.ts:41-54`
- **问题**：注释写「取首值」，实际 `out[k] = v` 为同名后值覆盖；若 `header` 为 `string[]`（HTTP/2 多 Cookie 头），仅取 `header[0]` 会丢失其余 Cookie。
- **建议修法**：`Array.isArray(header) ? header.join('; ') : header`，并在 `if (k && !(k in out))` 或 `Object.hasOwn` 下真正取首值。

### P2-4：`schema.sql` 缺少按 `ts` 前导的索引；`lib/channel.ts` 令牌循环早退
- **文件:行**：`schema.sql:19-20`、`lib/channel.ts:41-49`
- **问题**：
  1. `events` 仅有 `(product_line, ts)` 与 `(subject_hash, ts) WHERE env = 'prod'`，每日 `DELETE FROM events WHERE ts < ...` 及全线 90 天聚合均需全表扫描，在 92 天数百万行规模下易引发清理或查询超时；
  2. `lib/channel.ts:41-49` 命中候选令牌立即 `return`，存在极微弱的分支时序差。
- **建议修法**：为 `events` 增加 `(env, ts)`（或 `(ts)`）索引；令牌校验遍历全部候选并记录命中项后统一返回。

### P2-5：`site/src/csv.ts` 与 `site/src/charts.tsx` 边界防护
- **文件:行**：`site/src/csv.ts:6-9`、`site/src/charts.tsx:148-151, 183`
- **问题**：
  1. `csvCell` 转义正则 `/[",\n]/` 漏了 `\r`（RFC 4180 要求包含 CR 也需加引号），且未对 `= + - @` 开头单元格做 Excel 公式注入防御（针对未来可能扩展的档位值与解析失败回退原文的 `last_ts`）；
  2. `charts.tsx:149` 未检查 `rect.width === 0`（容器隐藏时除零产 `NaN` 写入 SVG 属性）；第 183 行 `useEffect` 依赖每次渲染重建的 `opts`/`seriesArr`，导致同页无关交互频繁销毁重建全部 SVG DOM。
- **建议修法**：转义正则改为 `/[",\r\n]/` 并按需防御公式前缀；`pointermove` 头部加 `if (!rect.width || n <= 0) return;` 并稳定化图表 props 引用。

---

## 四、未能核实项清单（材料包内无法判断）

1. **`lib/schema-constants.json` 全文**：未入包，无法核实各产品线 `actions`、`params` 键与档位值白名单、`topLevelAllowed`、`clientForbidden`、`hex16` 正则、`tenantKeyLines` 及 `channel` 标注是否与 spec 逐条一致。
2. **后端 52 个单元测试、7 个契约测试及 `tests/helpers.ts`、`scripts/init-test-db.mjs`**：未入包，无法核实测试库「否定式 + 肯定式」双重环境守卫、`contractScope` 跨仓字节一致性校验、以及各单元测试是否存在 mock 失真或断言空洞。
3. **site 13 个组件测试与构建/部署配置（`vercel.json`、`vite.config.*`、`package.json`、`site/index.html`）**：未入包，无法核实组件测试是否真实断言筛选与 CSV 导出逐字段一致、Vercel Cron 调度配置、函数区（`sin1`）与安全响应头（CSP / `X-Frame-Options` / HSTS）。
4. **线上部署环境与数据库真实配置**：无法核实 `admin.snapdiff.app` 网络链路是否存在上游代理（影响 `x-forwarded-for` 可信性）、生产环境变量实际设置（特别是 `DATABASE_URL_TEST` / `ALLOW_LOCALHOST_ORIGIN` / `SESSION_SECRET` / `USAGE_ADMIN_PASSWORD` / `CRON_SECRET`）、Neon 实例区域（`aws-ap-southeast-1`）、最小权限角色及测试分支是否确由 schema-only 空分支派生。
5. **第一层上报侧实现（qr / wm / compress 渲染服务与 `print_dock` 前端 beacon）**：材料包未包含任何渲染服务与 `print_dock` 前端代码及测试，故 spec `usage-telemetry` 中 `maxDuration`、看门狗安装与全路径取消、deadline 补发、`waitUntil` 先响应后上报、重试退避、`X-Event-Id`、`tk` 解析与 `sendBeacon` 均未在本次核实范围内。
6. **运维实施手册与线上真机验收原始记录**：材料包仅提供通过计数摘要，未附验收脚本、实测时间范围（尤其是否含真实流量下的「近 1 天」小时桶验收）与应急解锁/生产删行授权手册原文，无法复核真机验收覆盖度。
