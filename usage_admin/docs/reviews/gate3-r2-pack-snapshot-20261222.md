# usage_admin 门控 3 独立评审 · 清零复核（第二轮，只评修复改动）

**禁用一切工具。** 你只能使用本材料包内的内容作答，不得执行任何命令、读取任何文件、联网搜索。

## 背景

第一轮评审（你方，Gemini xhigh）检出 6 P0 / 11 P1 / 5 P2，起草方逐条核实后全部认可并修复（P2-2 部分采纳、P1-10 部分采纳——理由见处置表）。本轮**只评修复改动**：
1. 修复是否真的解决了原发现（有无修补引入的新缺陷——历史数据：修补链回归率约 1/3 轮）
2. 原报告中的「测试假绿」是否已转为有效断言
3. 修复 diff 中新代码的正确性

材料：①第一轮报告全文；②处置表；③修复 diff（bee4bde→修复后，含测试改动）；④修复后复验结果。

输出：每条原发现给「已解决 / 部分解决 / 未解决 / 回归」判定（附 diff 内证据）；新发现按 P0/P1/P2 分级。最后「未能核实项」。

---



━━━ 第一轮评审报告（全文） ━━━

```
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

```

━━━ 处置表 ━━━

```
# 门控 3 独立评审处置表（2026-12-22，Gemini xhigh 单次调用，29,223 字节报告）

- 送审材料：146,939 字节（spec 全文×2 + 后端/site 全源码 + 关键集成测试 + 机器事实源）；头部「禁用一切工具」
- 报告：6 P0 / 11 P1 / 5 P2；逐条回查代码核实，分「成立 / 部分成立 / 不成立」
- 修复提交：见分支 b 系列后续提交；修复后须清零复核（只送改动）

## P0（6/6 成立，全部修复）

| # | 判定 | 修法落点 |
|---|---|---|
| P0-1 全局冷却 min(ts)+30min 可被旧锚点+快速失败瘫痪（评审攻击场景回查成立：n≥20 且 earliest 为 31min 前锚点 → retry≤0 放行爆破）；集成测试把漏洞固化 | 成立 | login-guard 改 `max(ts) AS latest`，`latest+30min>now` 才锁，retry 由 SQL 侧 `EXTRACT(EPOCH ...)` 计算；测试改为「19 当前+1 条 31min 前→仍 423」「全部回拨→200」「DELETE 后立即 200（应急解锁）」 |
| P0-2 date_trunc 产出无时区 timestamp，Vercel TZ=UTC 下小时桶漂移 8h（本机 Asia/Shanghai 假绿；runCleanup 有正确先例佐证系遗漏） | 成立（代码语义判定；线上无事件未直接观测） | queryCurves hour/day 两处补第二次 `AT TIME ZONE 'Asia/Shanghai'` 转回 timestamptz；测试断言 bucket epoch 与 now 差 <1h |
| P0-3 幂等重试（touched=0）被 track 误判 429 daily_limit_reached | 成立 | recordEvent 返回 `{ rateLimited, n }`；track 仅 rateLimited 返 429，未超限幂等重试返 200 ok；补 HTTP 层重放用例 |
| P0-4 api/track 按 env 切库——生产冒烟（test 令牌）必 500；prod/test 应同库按 env 列分桶 | 成立（批次 A 设计混淆：集成测试库 ≠ 生产 test 桶） | createTrackHandler(sql) 工厂 + 默认惰性 getProdSql()（try/catch → 503）；集成注入测试库；补 prod 令牌 HTTP 端到端用例 |
| P0-5 锁定按客户端 username 计数落库（违反 spec「固定管理员账号」；密码误填用户名框会明文落库 24h；无长度上限） | 成立 | login.ts 统一以 `USAGE_ADMIN_USER` 为 account 维度；username/password ≤200 字符超限 400；测试同步改 |
| P0-6 SESSION_SECRET 未启动校验——缺失时登录成功但永远 401（静默死循环） | 成立 | credentialsReady 加 SESSION_SECRET 非空且 ≥32 字符 → 503；补缺失/短密钥用例 |

## P1（9 成立 / 2 部分成立）

| # | 判定 | 处置 |
|---|---|---|
| P1-1 logout 无 Origin 校验（spec 明文要求登录/登出都校验） | 成立 | originAllowed 抽 lib/origin.ts 共用；logout 加校验+测试 |
| P1-2 令牌遍历含 origin 线（误配才触发）；test 令牌参与逗号拆分 | 成立（防御性） | channel 只遍历 `channel==='server'` 线；test 整值 trim 不拆分 |
| P1-3 浏览器通道 `"subject_hash": null` 逃逸「出现即拒」 | 成立 | ingest 前置 `Object.hasOwn(input,'subject_hash')` 即拒（origin 通道）；补 null 用例 |
| P1-4 2KB 检查可绕过（bodyParser config 为 Next.js 专属；stringify 测长非原始字节）；损坏 JSON 未捕获 500 | 部分成立（绕过面=大 payload 消耗；损坏 JSON 500 真） | content-length 头预检查短路 413；body 读取 try/catch → 400 |
| P1-5 `in` 操作符原型链绕过（stats line 校验、ingest 线/params 查找） | 成立 | 统一 Object.hasOwn |
| P1-6 周视图缺失（spec「周视图由日桶在前端聚合」SHALL） | 成立 | fill.ts 周聚合（上海周一始）+ 30/90 天「日/周」切换 + CSV 同粒度 |
| P1-7 后端滚动窗口横跨 8 个上海日历日 vs 前端 7 日桶——首日残缺桶丢弃致瓦片与分布/主体口径分裂 | 成立 | 三查询起点对齐上海日界（day: 今天-(days-1)；hour: 最近 24 整点） |
| P1-8 加载/故障态 vol 画全 0 平线（原 P3 观感项升级） | 成立 | current=null 时序列为空 → LineChart 空态 |
| P1-9 触顶文案把 counters.n（含超限与重复）说成「已落库」；401 不登出困住管理员 | 成立 | 文案改「今日写入计数 N（含超限与重复尝试）」；stats 捕获 401/403 → onLogout() |
| P1-10 XFF 首段可伪造；检查-写入 TOCTOU；双时钟 | 部分成立（OQ ⑫ 正是实施期核实项） | ipHashOf 改取 XFF **末段**（Vercel 追加真实 IP）；retry 移 SQL 侧；TOCTOU 记 OQ 留观察（密码 ≥20 位高熵为主防线，全局 20/h 兜底） |
| P1-11 测试假绿系列（cleanup 91/93 天不卡上海日界；hour 无跨小时样本；login 固化漏洞；track 无 prod HTTP 用例等） | 成立 | 随上述修复同步改测试（见各行） |

## P2（5 条：4 修 / 1 部分采纳）

| # | 判定 | 处置 |
|---|---|---|
| P2-1 Dashboard 杂项（last '—' 覆盖真实时间、axis 跨小时不刷新、主体 Top100 未标注、硬编码 admin、死三元、无 AbortController） | 成立（除 AbortController 降后置） | 逐项修；stats 返回 user 改为顶栏仅「管理员」（不暴露账号名——比评审建议更收敛）；Top100 文案标注 |
| P2-2 登录缺 Origin 放行 | 部分采纳 | 保留（curl/同源表单场景），文档注明；不加 Content-Type 校验（fetch 场景已带 Origin） |
| P2-3 parseCookieHeader 注释不符/多值头 | 成立 | 修实现与注释 |
| P2-4 events 缺 (ts) 索引；令牌循环早退时序差 | 成立 | schema.sql 加 `idx_events_ts ON events(ts)`（IF NOT EXISTS；生产库一次性 DDL 应用）；channel 遍历统一返回 |
| P2-5 csvCell 漏 \r；charts 除零 | 成立 | 正则补 \r；pointermove 加宽高守卫；图表 props 引用问题记观察（重渲染成本当前可接受） |

## 未能核实项的归属（评审方列的 6 条）

1. schema-constants.json 未入包 → 已有 contract 测试+信息_schema 断言承载（评审盲区，非缺陷）
2. 单元/契约测试与 helpers 未入包 → 同上
3. site 组件测试与部署配置未入包 → 同上；CSP/HSTS 头未配置——记 follow-up（P3）
4. 生产 env 实配 → 运维侧核对（DATABASE_URL_TEST 生产未配置——P0-4 修复后不再需要）
5. 渲染仓/beacon/捷径实现 → 组 4/5/7 分期（评审范围外，符合送审声明）
6. 验收脚本与手册原文 → docs/evidence/ 已入库；应急解锁运维步骤记入 CLAUDE.md 待补（P3）

```

━━━ 修复 diff（bee4bde→HEAD，仅源码与测试） ━━━

```
diff --git a/usage_admin/api/admin/login.ts b/usage_admin/api/admin/login.ts
index 818357a..7848125 100644
--- a/usage_admin/api/admin/login.ts
+++ b/usage_admin/api/admin/login.ts
@@ -1,33 +1,28 @@
 // admin 登录端点 /api/admin/login（design D5，tasks 3.2）
-// 固定管理员用户名 + 高熵密码（启动校验 ≥20 位）→ __Host- Cookie（HttpOnly+Secure+SameSite=Strict+7 天）
-// 失败锁定落库（lib/login-guard）；状态变更接口校验 Origin（同源白名单）
-// 工厂模式：集成测试以 createLoginHandler(测试库连接) 注入真实 Neon 测试分支（与 stats/cleanup 同构）
+// 固定管理员用户名 + 高熵密码（启动校验 ≥20 位 + SESSION_SECRET ≥32）→ __Host- Cookie（HttpOnly+Secure+SameSite=Strict+7 天）
+// 失败锁定落库（account 一律为固定管理员账号，绝不落客户端输入——评审 P0-5）
+// 工厂模式：集成测试以 createLoginHandler(测试库连接) 注入真实 Neon 测试分支
 import type { VercelRequest, VercelResponse } from '@vercel/node';
 import { timingSafeStringEqual, firstOf } from '../../lib/util';
 import { signSession, SESSION_COOKIE_NAME, SESSION_TTL_MS } from '../../lib/session';
 import { ipHashOf, checkLoginAllowed, recordLoginFailure } from '../../lib/login-guard';
+import { originAllowed } from '../../lib/origin';
 import { getProdSql, type Sql } from '../../lib/db';
 
-const PROD_ORIGIN = 'https://admin.snapdiff.app';
+const USER_MAX = 200;
+const PASS_MAX = 500;
 
-/** 启动校验：密码 ≥20 位（不合规拒绝服务并只记录变量名，不记录值） */
+/** 启动校验：密码 ≥20 位、SESSION_SECRET ≥32 位（P0-6：缺失/弱密钥拒绝服务，日志只含变量名） */
 function credentialsReady(): { ok: boolean; problem?: string } {
   const user = process.env.USAGE_ADMIN_USER ?? '';
   const pass = process.env.USAGE_ADMIN_PASSWORD ?? '';
+  const secret = process.env.SESSION_SECRET ?? '';
   if (!user || !pass) return { ok: false, problem: 'missing_env:USAGE_ADMIN_USER/USAGE_ADMIN_PASSWORD' };
   if (pass.length < 20) return { ok: false, problem: 'weak_password:USAGE_ADMIN_PASSWORD(<20)' };
+  if (secret.length < 32) return { ok: false, problem: 'weak_or_missing_secret:SESSION_SECRET(<32)' };
   return { ok: true };
 }
 
-/** 状态变更接口 Origin 校验：生产同源；本地开发经 ALLOW_LOCALHOST_ORIGIN 放行 localhost */
-function originAllowed(req: VercelRequest): boolean {
-  const origin = firstOf(req.headers.origin);
-  if (origin === undefined) return true; // 同源表单提交可能不带 Origin（curl/同源表单）
-  if (origin === PROD_ORIGIN) return true;
-  if (process.env.ALLOW_LOCALHOST_ORIGIN === '1' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
-  return false;
-}
-
 function fail(res: VercelResponse, status: number, code: string): VercelResponse {
   res.setHeader('Cache-Control', 'no-store');
   return res.status(status).json({ error: code });
@@ -36,22 +31,33 @@ function fail(res: VercelResponse, status: number, code: string): VercelResponse
 export function createLoginHandler(sql: Sql) {
   return async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
     if (req.method !== 'POST') return fail(res, 405, 'method_not_allowed');
-    if (!originAllowed(req)) return fail(res, 403, 'origin_forbidden');
+    if (!originAllowed(firstOf(req.headers.origin))) return fail(res, 403, 'origin_forbidden');
     const cred = credentialsReady();
     if (!cred.ok) {
       console.error(`login_unavailable:${cred.problem}`); // 只含变量名，不含值
       return fail(res, 503, 'login_unavailable');
     }
 
-    const body = (req.body ?? {}) as { username?: unknown; password?: unknown };
-    const username = typeof body.username === 'string' ? body.username.trim() : '';
-    const password = typeof body.password === 'string' ? body.password : '';
+    // 损坏 JSON：Vercel 内置解析器抛错/字符串体解析失败一律 400（评审 P1-4.3）
+    let body: unknown;
+    try {
+      const raw = req.body;
+      body = typeof raw === 'string' ? JSON.parse(raw) : raw;
+    } catch {
+      return fail(res, 400, 'invalid_json');
+    }
+    const b = (body ?? {}) as { username?: unknown; password?: unknown };
+    const username = typeof b.username === 'string' ? b.username.trim() : '';
+    const password = typeof b.password === 'string' ? b.password : '';
     if (!username || !password) return fail(res, 400, 'missing_credentials');
+    if (username.length > USER_MAX || password.length > PASS_MAX) return fail(res, 400, 'invalid_request'); // P0-5 长度上限
 
+    // 锁定维度 = IP 假名 × 固定管理员账号（spec：绝不以客户端输入计数/落库——P0-5）
+    const account = process.env.USAGE_ADMIN_USER ?? '';
     const ipHash = ipHashOf(firstOf(req.headers['x-forwarded-for']));
     let lock: Awaited<ReturnType<typeof checkLoginAllowed>>;
     try {
-      lock = await checkLoginAllowed(sql, ipHash, username);
+      lock = await checkLoginAllowed(sql, ipHash, account);
     } catch {
       return fail(res, 503, 'store_unavailable');
     }
@@ -67,9 +73,9 @@ export function createLoginHandler(sql: Sql) {
 
     if (!(userOk && passOk)) {
       try {
-        await recordLoginFailure(sql, ipHash, username); // 失败锁定为尽力而为，落库失败不阻断响应
+        await recordLoginFailure(sql, ipHash, account);
       } catch {
-        // 密码高熵是主防线
+        // 失败锁定为尽力而为，落库失败不阻断响应（密码高熵是主防线）
       }
       // 统一文案：不透露用户名与密码哪个错
       return fail(res, 401, 'invalid_credentials');
diff --git a/usage_admin/api/admin/logout.ts b/usage_admin/api/admin/logout.ts
index 4b41322..2ae0e77 100644
--- a/usage_admin/api/admin/logout.ts
+++ b/usage_admin/api/admin/logout.ts
@@ -1,12 +1,19 @@
 // admin 登出端点 /api/admin/logout：过期 Cookie（HttpOnly Cookie JS 不可删，须服务端 Set-Cookie 覆盖）
+// Origin 校验（P1-1：spec 状态变更接口=登录/登出 SHALL 校验 Origin 白名单）
 import type { VercelRequest, VercelResponse } from '@vercel/node';
+import { firstOf } from '../../lib/util';
 import { SESSION_COOKIE_NAME } from '../../lib/session';
+import { originAllowed } from '../../lib/origin';
 
 export default async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
   if (req.method !== 'POST') {
     res.setHeader('Cache-Control', 'no-store');
     return res.status(405).json({ error: 'method_not_allowed' });
   }
+  if (!originAllowed(firstOf(req.headers.origin))) {
+    res.setHeader('Cache-Control', 'no-store');
+    return res.status(403).json({ error: 'origin_forbidden' });
+  }
   res.setHeader('Cache-Control', 'no-store');
   res.setHeader('Set-Cookie', `${SESSION_COOKIE_NAME}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`);
   return res.status(200).json({ ok: true });
diff --git a/usage_admin/api/admin/stats.ts b/usage_admin/api/admin/stats.ts
index 7ad3083..0e0dc7f 100644
--- a/usage_admin/api/admin/stats.ts
+++ b/usage_admin/api/admin/stats.ts
@@ -31,16 +31,17 @@ export function createStatsHandler(sql: Sql) {
     const bucket = bucketRaw === 'hour' ? 'hour' : 'day';
 
     const lineRaw = typeof req.query.line === 'string' && req.query.line !== '' ? req.query.line : null;
-    if (lineRaw !== null && !(lineRaw in SCHEMA.lines)) return fail(res, 400, 'invalid_line');
+    // Object.hasOwn：in 操作符会沿原型链命中 toString/constructor 等（评审 P1-5）
+    if (lineRaw !== null && !Object.hasOwn(SCHEMA.lines, lineRaw)) return fail(res, 400, 'invalid_line');
 
     try {
       const [curves, subjects, limitHits] = await Promise.all([
         queryCurves(sql, days, bucket, lineRaw),
-        querySubjects(sql, days, lineRaw),
+        querySubjects(sql, days, lineRaw, bucket),
         queryLimitHits(sql),
       ]);
-      // 档位分布需按线查询（各线 params 键不同）
-      const distribution = lineRaw !== null ? await queryDistribution(sql, days, lineRaw) : {};
+      // 档位分布需按线查询（各线 params 键不同）；窗口与曲线同起点（P1-7）
+      const distribution = lineRaw !== null ? await queryDistribution(sql, days, lineRaw, bucket) : {};
       res.setHeader('Cache-Control', 'no-store');
       return res.status(200).json({
         days,
diff --git a/usage_admin/api/track.ts b/usage_admin/api/track.ts
index 157082e..9efc99a 100644
--- a/usage_admin/api/track.ts
+++ b/usage_admin/api/track.ts
@@ -1,17 +1,18 @@
 // ingest 端点 /api/track（spec usage-telemetry R1/R2，design D2）
 // 错误响应与日志一律不回显请求体、不记录 Cookie/IP/UA/Referer（隐私红线，哨兵测试兜底）
+// 门控 3 评审修正（P0-4/P0-3/P1-4）：工厂注入单一 sql（prod/test 同库按 events.env 分桶——生产冒烟不再需要 DATABASE_URL_TEST）；
+// 429 仅在真正超日上限时返回（幂等重试 touched=0 不再误报 429）；content-length 预检查前置 413；损坏 JSON 400
 import type { VercelRequest, VercelResponse } from '@vercel/node';
 import { resolveChannel } from '../lib/channel';
 import { validateEvent } from '../lib/ingest';
 import { recordEvent } from '../lib/store';
 import { ingestDailyLimit } from '../lib/config';
-import { getProdSql, getTestSql } from '../lib/db';
+import { getProdSql, type Sql } from '../lib/db';
+import { firstOf } from '../lib/util';
 
-/** 原始字节上限（双通道一致）；bodyParser sizeLimit 为平台侧双保险（OQ ⑩：前置字节检查为本实现的作用面） */
+/** 原始字节上限（双通道一致）；content-length 预检查为本实现的作用面（平台侧流式限制为双保险） */
 const MAX_BYTES = 2048;
 
-export const config = { api: { bodyParser: { sizeLimit: '2kb' } } };
-
 function fail(res: VercelResponse, status: number, code: string): VercelResponse {
   res.setHeader('Cache-Control', 'no-store');
   return res.status(status).json({ error: code });
@@ -19,7 +20,7 @@ function fail(res: VercelResponse, status: number, code: string): VercelResponse
 
 /**
  * 取请求体原始字节：Buffer/string 直接用；已解析对象以再序列化长度为字节代理
- * （@vercel/node JSON bodyParser 已消费流，OQ ⑩ 已在 design 声明该作用面）
+ * （@vercel/node JSON bodyParser 已消费流；content-length 预检查补足原始字节口径——评审 P1-4）
  */
 function extractRawBody(req: VercelRequest): Buffer | null {
   const body: unknown = req.body;
@@ -33,42 +34,59 @@ function extractRawBody(req: VercelRequest): Buffer | null {
   }
 }
 
-export default async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
-  if (req.method !== 'POST') return fail(res, 405, 'method_not_allowed');
+export function createTrackHandler(sql: Sql) {
+  return async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
+    if (req.method !== 'POST') return fail(res, 405, 'method_not_allowed');
 
-  // 通道判定：有 Authorization 即令牌通道（忽略 Origin），否则浏览器 Origin 通道
-  // （显式 === false 判别：Vercel 构建的宽松 tsc 下真值收窄方向不可靠）
-  const ch = resolveChannel(req.headers.authorization, req.headers.origin);
-  if (ch.ok === false) return fail(res, ch.status, ch.code);
+    // 解析前置字节检查：content-length 头先于解析（评审 P1-4；双通道一致）
+    const cl = Number(firstOf(req.headers['content-length']) ?? '0');
+    if (Number.isFinite(cl) && cl > MAX_BYTES) return fail(res, 413, 'payload_too_large');
 
-  const raw = extractRawBody(req);
-  if (raw === null) return fail(res, 400, 'invalid_payload');
-  if (raw.byteLength > MAX_BYTES) return fail(res, 413, 'payload_too_large');
+    // 通道判定：有 Authorization 即令牌通道（忽略 Origin），否则浏览器 Origin 通道
+    // （显式 === false 判别：Vercel 构建的宽松 tsc 下真值收窄方向不可靠）
+    const ch = resolveChannel(req.headers.authorization, req.headers.origin);
+    if (ch.ok === false) return fail(res, ch.status, ch.code);
 
-  let parsed: unknown;
-  if (raw.byteLength === 0) return fail(res, 400, 'invalid_payload');
-  try {
-    parsed = JSON.parse(raw.toString('utf8'));
-  } catch {
-    return fail(res, 400, 'invalid_json');
-  }
+    const raw = extractRawBody(req);
+    if (raw === null) return fail(res, 400, 'invalid_payload');
+    if (raw.byteLength > MAX_BYTES) return fail(res, 413, 'payload_too_large');
+
+    let parsed: unknown;
+    if (raw.byteLength === 0) return fail(res, 400, 'invalid_payload');
+    try {
+      parsed = JSON.parse(raw.toString('utf8'));
+    } catch {
+      return fail(res, 400, 'invalid_json');
+    }
 
-  const v = validateEvent(parsed, ch.channel);
-  if (v.ok === false) return fail(res, v.status, v.code);
+    const v = validateEvent(parsed, ch.channel);
+    if (v.ok === false) return fail(res, v.status, v.code);
 
-  const limit = ingestDailyLimit(ch.channel.env, ch.channel.line);
-  const sql = ch.channel.env === 'prod' ? getProdSql() : getTestSql();
+    const limit = ingestDailyLimit(ch.channel.env, ch.channel.line);
 
-  let outcome;
+    let outcome;
+    try {
+      outcome = await recordEvent(sql, v.event, limit);
+    } catch {
+      // 库错误细节不回显（含连接串/SQL 片段的可能）
+      return fail(res, 503, 'store_unavailable');
+    }
+
+    res.setHeader('Cache-Control', 'no-store');
+    res.setHeader('X-Event-Id', v.event.event_id);
+    // 429 仅在真正超日上限时返回；幂等重试（touched=0 且未超限）返回 200——评审 P0-3
+    if (outcome.rateLimited) return res.status(429).json({ error: 'daily_limit_reached' });
+    return res.status(200).json({ ok: true });
+  };
+}
+
+/** 惰性绑定生产库（prod/test 同库，events.env 分桶；模块加载期不读连接串，缺失经 try/catch → 503） */
+export default async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
+  let sql: Sql;
   try {
-    outcome = await recordEvent(sql, v.event, limit);
+    sql = getProdSql();
   } catch {
-    // 库错误细节不回显（含连接串/SQL 片段的可能）
     return fail(res, 503, 'store_unavailable');
   }
-
-  res.setHeader('Cache-Control', 'no-store');
-  res.setHeader('X-Event-Id', v.event.event_id);
-  if (!outcome.accepted) return res.status(429).json({ error: 'daily_limit_reached' });
-  return res.status(200).json({ ok: true });
+  return createTrackHandler(sql)(req, res);
 }
diff --git a/usage_admin/lib/channel.ts b/usage_admin/lib/channel.ts
index 0d98571..4c2e728 100644
--- a/usage_admin/lib/channel.ts
+++ b/usage_admin/lib/channel.ts
@@ -38,15 +38,23 @@ export function resolveChannel(
     const m = /^Bearer\s+(.+)$/.exec(auth.trim());
     const presented = m && m[1] ? m[1].trim() : '';
     if (presented === '') return { ok: false, status: 401, code: 'invalid_token' };
+    let hit: { kind: 'token'; line: string; env: 'prod' | 'test' } | null = null;
     for (const line of Object.keys(SCHEMA.lines)) {
+      // 令牌通道仅限 server 通道线（print_dock 为浏览器 Origin 线——评审 P1-2）
+      if (SCHEMA.lines[line]?.channel !== 'server') continue;
       for (const env of ['prod', 'test'] as const) {
-        for (const candidate of parseTokenList(process.env[tokenEnvKey(line, env)])) {
-          if (timingSafeStringEqual(presented, candidate)) {
-            return { ok: true, channel: { kind: 'token', line, env } };
+        // 测试令牌不参与逗号轮换：整值 trim 比较（评审 P1-2）
+        const candidates =
+          env === 'prod' ? parseTokenList(process.env[tokenEnvKey(line, env)]) : [process.env[tokenEnvKey(line, env)]?.trim() ?? ''];
+        for (const candidate of candidates) {
+          if (candidate !== '' && timingSafeStringEqual(presented, candidate)) {
+            hit = { kind: 'token', line, env };
           }
         }
       }
     }
+    // 遍历全部候选再统一返回（消除命中即 return 的分支时序差——评审 P2-4）
+    if (hit) return { ok: true, channel: hit };
     return { ok: false, status: 401, code: 'invalid_token' };
   }
 
diff --git a/usage_admin/lib/ingest.ts b/usage_admin/lib/ingest.ts
index 2871606..b0809e9 100644
--- a/usage_admin/lib/ingest.ts
+++ b/usage_admin/lib/ingest.ts
@@ -87,20 +87,19 @@ export function validateEvent(raw: unknown, channel: Channel): IngestResult {
     }
   }
 
-  // 8) subject_hash：空串=缺失（入库为空）；浏览器通道出现即拒（含空串）；scan 线非空即拒（匿名上报）；
+  // 8) subject_hash：空串=缺失（入库为空）；浏览器通道出现即拒（含空串与 null——评审 P1-3）；scan 线非空即拒（匿名上报）；
   //    非字符串有值提交在令牌通道同样 4xx（伪造通道只可能命中这里）
+  if (channel.kind === 'origin' && Object.hasOwn(input, 'subject_hash')) {
+    return reject(400, 'subject_forbidden'); // 出现即拒：任何形态（值/空串/null）都算出现
+  }
   const rawSubject = input.subject_hash;
   let subjectHash: string | null = null;
   if (rawSubject !== undefined && rawSubject !== null && rawSubject !== '') {
-    if (channel.kind === 'origin') return reject(400, 'subject_forbidden');
     if (typeof rawSubject !== 'string' || !SCHEMA.hex16.test(rawSubject)) {
       return reject(400, 'invalid_subject_hash');
     }
     if (channel.line === 'scan') return reject(400, 'subject_forbidden');
     subjectHash = rawSubject;
-  } else if (rawSubject === '' && channel.kind === 'origin') {
-    // 空串在浏览器通道同样出现即拒
-    return reject(400, 'subject_forbidden');
   }
 
   // 9) subject_kind 由 ingest 派生：非空 subject_hash 且线在 tenantKeyLines → tenant_key；其余为空
diff --git a/usage_admin/lib/login-guard.ts b/usage_admin/lib/login-guard.ts
index 9d8da40..31f7c69 100644
--- a/usage_admin/lib/login-guard.ts
+++ b/usage_admin/lib/login-guard.ts
@@ -1,12 +1,14 @@
-// 登录失败锁定（design D5，tasks 3.2）：落库 login_failures（ip_hash × 账号）
-// 同 IP×账号 5 次/10 分钟 → 锁定至窗口最早失败+10min；全局 20 次/小时 → 冷却 30 分钟
+// 登录失败锁定（design D5，tasks 3.2）：落库 login_failures（ip_hash × 固定管理员账号）
+// 同 IP×账号 5 次/10 分钟 → 锁定至窗口最早失败+10min；全局 20 次/小时 → 冷却 30 分钟（自最近一次失败起算）
 // 应急解锁 = 清理窗口内全部失败行（运维手册记载，无 UI）
+// 门控 3 评审修正（P0-1/P0-5/P1-10）：全局冷却改 max(ts) 判定（旧 min(ts) 可被 31min 前锚点+快速失败瘫痪）；
+// retry 全部改 SQL 侧 EXTRACT(EPOCH) 计算（消除 DB/Serverless 双时钟）；ipHashOf 取 XFF 末段（Vercel 追加真实 IP 在末尾，首段客户端可伪造）
 import { createHash } from 'node:crypto';
 import type { Sql } from './db';
 
 export interface LockCheck {
   allowed: boolean;
-  /** 被锁时的剩余秒数（用于 Retry-After） */
+  /** 被锁时的剩余秒数（SQL 侧计算，用于 Retry-After） */
   retryAfterSec?: number;
   reason?: 'ip_locked' | 'global_cooldown';
 }
@@ -21,42 +23,43 @@ function sha256First16(input: string): string {
   return createHash('sha256').update(input, 'utf8').digest('hex').slice(0, 16);
 }
 
-/** ip_hash：SHA-256 前 16 位小写 hex（OQ ⑫：x-forwarded-for 可信度实施时核实，取首段） */
+/** ip_hash：SHA-256 前 16 位小写 hex。取 x-forwarded-for **末段**——
+    Vercel 把真实客户端 IP 追加在末尾，首段为客户端可伪造值（OQ ⑫ 实施核实：P1-10） */
 export function ipHashOf(xff: string | string[] | undefined): string {
-  const raw = Array.isArray(xff) ? xff[0] : xff;
-  const first = (raw ?? '').split(',')[0]?.trim() ?? '';
-  return sha256First16(first || 'unknown');
+  const raw = Array.isArray(xff) ? xff.join(',') : xff;
+  const segments = (raw ?? '').split(',').map((s) => s.trim()).filter(Boolean);
+  const last = segments[segments.length - 1] ?? 'unknown';
+  return sha256First16(last);
 }
 
 export async function checkLoginAllowed(sql: Sql, ipHash: string, account: string): Promise<LockCheck> {
-  // 全局冷却优先判定（窗口内最早失败 + 30min > now → 冷却中）
+  // 全局冷却优先判定：窗口（60min）内失败数 ≥20 且最近一次失败 +30min 未到 → 冷却中。
+  // max(ts) 判定使「旧锚点 + 快速失败」无法提前解除（P0-1）；retry 由 DB 时钟计算（P1-10 双时钟）
   const globalRows = (await sql.query(
-    `SELECT count(*)::int AS n, min(ts) AS earliest FROM login_failures WHERE ts > now() - ($1::int * INTERVAL '1 minute')`,
-    [GLOBAL_WINDOW_MIN],
-  )) as Array<{ n: number; earliest: string | null }>;
+    `SELECT count(*)::int AS n,
+            EXTRACT(EPOCH FROM (max(ts) + ($2::int * INTERVAL '1 minute') - now()))::int AS retry_sec
+     FROM login_failures WHERE ts > now() - ($1::int * INTERVAL '1 minute')`,
+    [GLOBAL_WINDOW_MIN, COOLDOWN_MIN],
+  )) as Array<{ n: number; retry_sec: number | null }>;
   const g = globalRows[0];
-  if (g && g.n >= GLOBAL_MAX && g.earliest) {
-    const earliestMs = new Date(g.earliest).getTime();
-    const untilMs = earliestMs + COOLDOWN_MIN * 60_000;
-    const retry = Math.ceil((untilMs - Date.now()) / 1000);
-    if (retry > 0) return { allowed: false, retryAfterSec: Math.max(1, retry), reason: 'global_cooldown' };
+  if (g && g.n >= GLOBAL_MAX && g.retry_sec !== null && g.retry_sec > 0) {
+    return { allowed: false, retryAfterSec: Math.max(1, g.retry_sec), reason: 'global_cooldown' };
   }
-  // IP×账号 窗口锁定
+  // IP×账号 窗口锁定：最早失败 +10min 自动解除（spec Scenario「锁定于 10 分钟后自动解除」）
   const ipRows = (await sql.query(
-    `SELECT count(*)::int AS n, min(ts) AS earliest FROM login_failures
-     WHERE ip_hash = $1 AND account = $2 AND ts > now() - ($3::int * INTERVAL '1 minute')`,
+    `SELECT count(*)::int AS n,
+            EXTRACT(EPOCH FROM (min(ts) + ($3::int * INTERVAL '1 minute') - now()))::int AS retry_sec
+     FROM login_failures WHERE ip_hash = $1 AND account = $2 AND ts > now() - ($3::int * INTERVAL '1 minute')`,
     [ipHash, account, IP_WINDOW_MIN],
-  )) as Array<{ n: number; earliest: string | null }>;
+  )) as Array<{ n: number; retry_sec: number | null }>;
   const ip = ipRows[0];
-  if (ip && ip.n >= IP_MAX && ip.earliest) {
-    const earliestMs = new Date(ip.earliest).getTime();
-    const untilMs = earliestMs + IP_WINDOW_MIN * 60_000;
-    const retry = Math.ceil((untilMs - Date.now()) / 1000);
-    if (retry > 0) return { allowed: false, retryAfterSec: Math.max(1, retry), reason: 'ip_locked' };
+  if (ip && ip.n >= IP_MAX && ip.retry_sec !== null && ip.retry_sec > 0) {
+    return { allowed: false, retryAfterSec: Math.max(1, ip.retry_sec), reason: 'ip_locked' };
   }
   return { allowed: true };
 }
 
+/** 失败落库：account 一律为固定管理员账号（由调用侧传入 USAGE_ADMIN_USER，绝不落客户端输入——P0-5） */
 export async function recordLoginFailure(sql: Sql, ipHash: string, account: string): Promise<void> {
   await sql.query(`INSERT INTO login_failures (ip_hash, account) VALUES ($1, $2)`, [ipHash, account]);
 }
diff --git a/usage_admin/lib/origin.ts b/usage_admin/lib/origin.ts
new file mode 100644
index 0000000..b981392
--- /dev/null
+++ b/usage_admin/lib/origin.ts
@@ -0,0 +1,9 @@
+// 状态变更接口 Origin 白名单（spec usage-admin R1：登录/登出 SHALL 校验；P1-1 抽共用）
+export function originAllowed(origin: string | string[] | undefined): boolean {
+  const o = typeof origin === 'string' ? origin : Array.isArray(origin) ? origin[0] : undefined;
+  // 缺 Origin 放行：同源表单提交与 curl 场景（P2-2 处置：保留，fetch 场景浏览器必带 Origin）
+  if (o === undefined) return true;
+  if (o === 'https://admin.snapdiff.app') return true;
+  if (process.env.ALLOW_LOCALHOST_ORIGIN === '1' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)) return true;
+  return false;
+}
diff --git a/usage_admin/lib/session.ts b/usage_admin/lib/session.ts
index eb6be45..a2c23b5 100644
--- a/usage_admin/lib/session.ts
+++ b/usage_admin/lib/session.ts
@@ -39,9 +39,9 @@ export function verifySession(secret: string, token: string | undefined | null):
   }
 }
 
-/** 解析 Cookie 头为键值表（取首值；不做解码复杂度处理，会话 cookie 值为 base64url 安全字符集） */
+/** 解析 Cookie 头为键值表（同名取首值不覆盖——评审 P2-3；HTTP/2 多值头合并后解析；值为 base64url 安全字符集） */
 export function parseCookieHeader(header: string | string[] | undefined): Record<string, string> {
-  const raw = Array.isArray(header) ? header[0] : header;
+  const raw = Array.isArray(header) ? header.join('; ') : header;
   const out: Record<string, string> = {};
   if (!raw) return out;
   for (const part of raw.split(';')) {
@@ -49,7 +49,7 @@ export function parseCookieHeader(header: string | string[] | undefined): Record
     if (eq <= 0) continue;
     const k = part.slice(0, eq).trim();
     const v = part.slice(eq + 1).trim();
-    if (k) out[k] = v;
+    if (k && !Object.hasOwn(out, k)) out[k] = v;
   }
   return out;
 }
diff --git a/usage_admin/lib/store.ts b/usage_admin/lib/store.ts
index e78da11..58efc30 100644
--- a/usage_admin/lib/store.ts
+++ b/usage_admin/lib/store.ts
@@ -6,8 +6,8 @@ import type { StoredEvent } from './ingest';
 import { ingestDailyLimit } from './config';
 
 export interface RecordOutcome {
-  /** false=超日上限被拒（429） */
-  accepted: boolean;
+  /** true=超日上限（429）；幂等重试（touched=0）不算超限——评审 P0-3 */
+  rateLimited: boolean;
   /** 该 env×线×日计数器落库后的值（含重复 event_id 与超限请求的递增，如实） */
   n: number;
 }
@@ -46,7 +46,7 @@ export async function recordEvent(sql: Sql, event: StoredEvent, dailyLimit: numb
     ],
   )) as Array<{ n: string | number; touched: number }>;
   const n = Number(rows[0]?.n ?? 0);
-  return { accepted: rows[0]?.touched === 1, n };
+  return { rateLimited: n > dailyLimit, n };
 }
 
 export interface CurvePoint {
@@ -55,37 +55,63 @@ export interface CurvePoint {
   errors: number;
 }
 
-/** product_line × 时/日桶聚合（Asia/Shanghai），env='prod' 过滤；已捕获错误率口径=含 deadline（不含被 kill/OOM） */
+/**
+ * 聚合窗口起点（Asia/Shanghai 日界对齐——评审 P1-7）：day 分支使用 $n 占位；hour 分支为固定 24 整点（无占位）
+ */
+function windowStartExpr(bucket: 'hour' | 'day', daysParam: string): string {
+  if (bucket === 'hour') {
+    return `((date_trunc('hour', now() AT TIME ZONE 'Asia/Shanghai') - INTERVAL '23 hours') AT TIME ZONE 'Asia/Shanghai')`;
+  }
+  // 实测本 PG：`(date) AT TIME ZONE zone` 产出 UTC 午夜+8h（上海 08:00）——日界错位 8h。
+  // 故用显式 +08 偏移字符串构造上海日界零点，行为与 PG 版本解耦
+  return `(((now() AT TIME ZONE 'Asia/Shanghai')::date - (${daysParam}::int - 1))::text || ' 00:00:00+08')::timestamptz`;
+}
+
+/** product_line × 时/日桶聚合（Asia/Shanghai），env='prod' 过滤；已捕获错误率口径=含 deadline（不含被 kill/OOM）
+ *  时区修正（评审 P0-2）：date_trunc 产出无时区 timestamp，必须第二次 AT TIME ZONE 转回 timestamptz，
+ *  否则驱动按运行时区（Vercel TZ=UTC）解析致小时桶漂移 8 小时 */
 export async function queryCurves(sql: Sql, days: number, bucket: 'hour' | 'day', line: string | null): Promise<CurvePoint[]> {
   const bucketExpr =
     bucket === 'hour'
-      ? "date_trunc('hour', ts AT TIME ZONE 'Asia/Shanghai')"
-      : "date_trunc('day', ts AT TIME ZONE 'Asia/Shanghai')";
-  const lineCond = line !== null ? ' AND product_line = $2' : '';
+      ? "date_trunc('hour', ts AT TIME ZONE 'Asia/Shanghai') AT TIME ZONE 'Asia/Shanghai'"
+      : "date_trunc('day', ts AT TIME ZONE 'Asia/Shanghai') AT TIME ZONE 'Asia/Shanghai'";
+  // PG 占位符必须 $1..$N 连续提供：hour 分支无 days，line 占位用 $1；day 分支 line 占位 $2（评审修复补）
+  const lineParam = bucket === 'hour' ? '$1' : '$2';
+  const lineCond = line !== null ? ` AND product_line = ${lineParam}` : '';
+  const params: unknown[] = bucket === 'hour' ? (line !== null ? [line] : []) : line !== null ? [days, line] : [days];
+  const startExpr =
+    bucket === 'hour'
+      ? "((date_trunc('hour', now() AT TIME ZONE 'Asia/Shanghai') - INTERVAL '23 hours') AT TIME ZONE 'Asia/Shanghai')"
+      : "(((now() AT TIME ZONE 'Asia/Shanghai')::date - ($1::int - 1)) AT TIME ZONE 'Asia/Shanghai')";
   const rows = (await sql.query(
     `SELECT ${bucketExpr} AS bucket, count(*)::int AS total, count(*) FILTER (WHERE ok = false)::int AS errors
-     FROM events WHERE env = 'prod' AND ts >= now() - ($1::int * INTERVAL '1 day')${lineCond}
+     FROM events WHERE env = 'prod' AND ts >= ${startExpr}${lineCond}
      GROUP BY bucket ORDER BY bucket`,
-    line !== null ? [days, line] : [days],
+    params,
   )) as Array<{ bucket: string; total: number; errors: number }>;
   return rows;
 }
 
-/** params 档位分布（按线的每个白名单键各查 Top20；无 params 线返回空表） */
+/** params 档位分布（按线的每个白名单键各查 Top20；无 params 线返回空表；窗口与曲线同起点——P1-7 口径自洽） */
 export async function queryDistribution(
   sql: Sql,
   days: number,
   line: string,
+  bucket: 'hour' | 'day' = 'day',
 ): Promise<Record<string, Record<string, number>>> {
   const spec = SCHEMA.lines[line];
   const keys = spec && spec.params ? Object.keys(spec.params) : [];
+  // 占位符按分支精确匹配：day 用 $1(起点)/$2(线)/$3(键)；hour 无 $1，键占位顺移
+  const lineParam = bucket === 'hour' ? '$1' : '$2'; // PG 占位符必须 $1..$N 连续提供（hour 无 days 占位）
+  const keyParam = bucket === 'hour' ? '$2' : '$3';
+  const startExpr = windowStartExpr(bucket, '$1');
   const entries = await Promise.all(
     keys.map(async (key) => {
       const rows = (await sql.query(
-        `SELECT params ->> $3 AS v, count(*)::int AS n FROM events
-         WHERE env = 'prod' AND product_line = $2 AND params ? $3 AND ts >= now() - ($1::int * INTERVAL '1 day')
+        `SELECT params ->> ${keyParam} AS v, count(*)::int AS n FROM events
+         WHERE env = 'prod' AND product_line = ${lineParam} AND params ? ${keyParam} AND ts >= ${startExpr}
          GROUP BY v ORDER BY n DESC LIMIT 20`,
-        [days, line, key],
+        bucket === 'hour' ? [line, key] : [days, line, key],
       )) as Array<{ v: string | null; n: number }>;
       const dist: Record<string, number> = {};
       for (const r of rows) {
@@ -104,14 +130,22 @@ export interface SubjectRow {
   last_ts: string;
 }
 
-/** 活跃主体（假名粒度，按 subject_kind 分列），env='prod' 过滤 */
-export async function querySubjects(sql: Sql, days: number, line: string | null): Promise<SubjectRow[]> {
-  const lineCond = line !== null ? ' AND product_line = $2' : '';
+/** 活跃主体（假名粒度，按 subject_kind 分列；窗口与曲线同起点——P1-7） */
+export async function querySubjects(
+  sql: Sql,
+  days: number,
+  line: string | null,
+  bucket: 'hour' | 'day' = 'day',
+): Promise<SubjectRow[]> {
+  const lineParam = bucket === 'hour' ? '$1' : '$2';
+  const lineCond = line !== null ? ` AND product_line = ${lineParam}` : '';
+  const params: unknown[] = bucket === 'hour' ? (line !== null ? [line] : []) : line !== null ? [days, line] : [days];
+  const startExpr = windowStartExpr(bucket, '$1');
   const rows = (await sql.query(
     `SELECT subject_kind, subject_hash, count(*)::int AS n, max(ts)::text AS last_ts
-     FROM events WHERE env = 'prod' AND subject_hash IS NOT NULL AND ts >= now() - ($1::int * INTERVAL '1 day')${lineCond}
+     FROM events WHERE env = 'prod' AND subject_hash IS NOT NULL AND ts >= ${startExpr}${lineCond}
      GROUP BY subject_kind, subject_hash ORDER BY n DESC LIMIT 100`,
-    line !== null ? [days, line] : [days],
+    params,
   )) as Array<{ subject_kind: string | null; subject_hash: string; n: number; last_ts: string }>;
   return rows;
 }
@@ -146,7 +180,7 @@ export async function runCleanup(sql: Sql): Promise<CleanupOutcome> {
   const evRows = (await sql.query(
     `WITH del AS (
        DELETE FROM events
-       WHERE ts < ((now() AT TIME ZONE 'Asia/Shanghai')::date - INTERVAL '92 days') AT TIME ZONE 'Asia/Shanghai'
+       WHERE ts < (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz - INTERVAL '92 days')
        RETURNING 1
      ) SELECT count(*)::int AS n FROM del`,
     [],
diff --git a/usage_admin/schema.sql b/usage_admin/schema.sql
index 860d2bc..9b220a7 100644
--- a/usage_admin/schema.sql
+++ b/usage_admin/schema.sql
@@ -19,6 +19,8 @@ CREATE TABLE IF NOT EXISTS events (
 
 CREATE INDEX IF NOT EXISTS idx_events_line_ts ON events (product_line, ts);
 CREATE INDEX IF NOT EXISTS idx_events_subject_ts ON events (subject_hash, ts) WHERE env = 'prod';
+-- 保留期清理与全线聚合的前导列（评审 P2-4）
+CREATE INDEX IF NOT EXISTS idx_events_ts ON events (ts);
 
 CREATE TABLE IF NOT EXISTS counters (
   env text NOT NULL,
diff --git a/usage_admin/site/src/Dashboard.tsx b/usage_admin/site/src/Dashboard.tsx
index 758abf8..619a1e7 100644
--- a/usage_admin/site/src/Dashboard.tsx
+++ b/usage_admin/site/src/Dashboard.tsx
@@ -3,7 +3,7 @@
 // 图例显隐规则（原型）：空态切片隐藏、表格视图隐藏、单系列不配图例盒（标题已说明）
 import { useEffect, useMemo, useState } from 'react';
 import { ApiError, fetchStats, logout, type Bucket, type StatsResponse } from './api';
-import { expectedDayBuckets, expectedHourBuckets, fillCurves, fmt, formatLastTs, shanghaiDate } from './fill';
+import { expectedDayBuckets, expectedHourBuckets, fillCurves, fmt, formatLastTs, groupByWeek, shanghaiDate } from './fill';
 import { LineChart, type Series } from './charts';
 import { DistCard, SubjectsCard, selectDist, type SubjectRowView } from './cards';
 import { buildCurvesCsv, buildDistCsv, buildSubjectsCsv, download } from './csv';
@@ -26,6 +26,7 @@ export function Dashboard({ onLogout }: { onLogout: () => void }) {
   const [modeVol, setModeVol] = useState<'chart' | 'table'>('chart');
   const [modeErr, setModeErr] = useState<'chart' | 'table'>('chart');
   const [distKey, setDistKey] = useState<string | null>(null);
+  const [granularity, setGranularity] = useState<'day' | 'week'>('day'); // 周=日桶前端聚合（spec；评审 P1-6）
   const [nonce, setNonce] = useState(0);
   const [loading, setLoading] = useState(true);
   const [loadErr, setLoadErr] = useState<string | null>(null);
@@ -54,6 +55,10 @@ export function Dashboard({ onLogout }: { onLogout: () => void }) {
       })
       .catch((e) => {
         if (!alive) return;
+        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
+          onLogout(); // 会话过期：回登录视图，不困在失效仪表盘（评审 P1-9）
+          return;
+        }
         setLoadErr(e instanceof ApiError ? `查询失败（HTTP ${e.status}）` : '网络异常，查询失败');
         setLoading(false);
       });
@@ -66,17 +71,24 @@ export function Dashboard({ onLogout }: { onLogout: () => void }) {
   const current = ready ? perLine : null;
 
   /* 桶轴与各线补零切片（真实 API 只返回有事件的桶；零流量桶必须补 0） */
-  const axis = useMemo(() => (range === 1 ? expectedHourBuckets() : expectedDayBuckets(range)), [range]);
+  const axis = useMemo(() => (range === 1 ? expectedHourBuckets() : expectedDayBuckets(range)), [range, nonce]);
   const seriesByLine = useMemo(() => {
     const out: Record<string, ReturnType<typeof fillCurves>> = {};
-    for (const l of shown) out[l] = fillCurves(current?.[l]?.curves ?? [], axis);
+    for (const l of shown) {
+      // 加载/故障态给空序列（LineChart 呈空态）——不把「未拉到」伪装成真实零流量（评审 P1-8）
+      out[l] = current ? fillCurves(current[l]?.curves ?? [], axis) : [];
+    }
     return out;
-  }, [current, axis, line]); // eslint 不在——shown 随 line 变化已入依赖
+  }, [current, axis, line]);
 
-  /* 曲线序列（vol 全 0 为有效读数；err 零流量桶=null 断线显「—」） */
+  /* 曲线序列（vol 全 0 为有效读数；err 零流量桶=null 断线显「—」）
+     周粒度（30/90 天）：日桶按上海自然周聚合后再成序列（spec「周视图由日桶在前端聚合」——评审 P1-6） */
+  const weekly = range >= 30 && granularity === 'week';
+  const ptsOfLine = (l: string): ReturnType<typeof fillCurves> =>
+    weekly ? groupByWeek(seriesByLine[l] ?? []) : (seriesByLine[l] ?? []);
   const mkSeries = (pick: (p: { total: number; errors: number }) => number | null): Series[] =>
     shown.map((l) => {
-      const pts = seriesByLine[l] ?? [];
+      const pts = ptsOfLine(l);
       return {
         name: LINE_NAME[l] ?? l,
         color: LINE_COLOR[l] ?? 'var(--s1-blue)',
@@ -111,7 +123,7 @@ export function Dashboard({ onLogout }: { onLogout: () => void }) {
         if (prev) {
           prev.n += s.n;
           if (!prev.linesArr.includes(name)) prev.linesArr.push(name);
-          if (last > prev.last) prev.last = last;
+          if (last !== '—' && (prev.last === '—' || last > prev.last)) prev.last = last;
         } else {
           acc.set(k, { kind: s.subject_kind, hash: s.subject_hash, linesArr: [name], n: s.n, last });
         }
@@ -134,7 +146,7 @@ export function Dashboard({ onLogout }: { onLogout: () => void }) {
       ).values()]
     : [];
   const limitText = limitHits
-    .map((h) => `${LINE_NAME[h.product_line] ?? h.product_line}线今日埋点写入已触顶（今日已落库 ${fmt(h.n)} 条）：超限埋点事件被拒、不落库（不影响业务渲染），曲线与计数仅含已落库事件。`)
+    .map((h) => `${LINE_NAME[h.product_line] ?? h.product_line}线今日写入计数 ${fmt(h.n)} 次（含超限与重复尝试），已达日上限：超限埋点事件被拒、不落库（不影响业务渲染），曲线与计数仅含已落库事件。`)
     .join(' ');
 
   /* 档位（单线才有关） */
@@ -145,7 +157,10 @@ export function Dashboard({ onLogout }: { onLogout: () => void }) {
   /* 导出（守卫：无数据/无线不产出文件——导出内容与当前过滤一致） */
   const exportCurves = () => {
     if (!current) return;
-    download(`usage_${line ?? 'all'}_${range}d.csv`, buildCurvesCsv(shown, seriesByLine));
+    const granular: Record<string, ReturnType<typeof fillCurves>> = {};
+    for (const l of shown) granular[l] = ptsOfLine(l);
+    const suffix = weekly ? 'w' : 'd';
+    download(`usage_${line ?? 'all'}_${range}${suffix}.csv`, buildCurvesCsv(shown, granular));
   };
   const exportDist = () => {
     if (!sel) return;
@@ -187,7 +202,7 @@ export function Dashboard({ onLogout }: { onLogout: () => void }) {
       <div className="topbar">
         <div className="brand">用量管理台 <small>admin.snapdiff.app</small></div>
         <div className="spacer" />
-        <span className="who">管理员：<b>admin</b></span>
+        <span className="who">管理员</span>
         <button className="btn" onClick={doLogout}>退出</button>
       </div>
 
@@ -200,10 +215,16 @@ export function Dashboard({ onLogout }: { onLogout: () => void }) {
             </button>
           ))}
         </div>
+        {range >= 30 ? (
+          <div className="seg" role="group" aria-label="时间粒度">
+            <button aria-pressed={granularity === 'day'} onClick={() => setGranularity('day')}>按日</button>
+            <button aria-pressed={granularity === 'week'} onClick={() => setGranularity('week')}>按周</button>
+          </div>
+        ) : null}
         <span className="flabel">产品线</span>
         <div className="chips" role="group" aria-label="产品线过滤">
           <button className="chip" aria-pressed={line === null}
-            onClick={() => setLine(line === null ? null : null)}>全部</button>
+            onClick={() => setLine(null)}>全部</button>
           {ALL_LINES.map((key) => (
             <button className="chip" key={key} aria-pressed={line === key}
               onClick={() => setLine(line === key ? null : key)}>
@@ -236,7 +257,7 @@ export function Dashboard({ onLogout }: { onLogout: () => void }) {
         ) : null}
 
         <div className="tiles data-card">
-          <div className="tile"><div className="label">事件总数</div><div className="value">{current ? fmt(totals) : '—'}</div><div className="delta">近 {range} 天 · {line ? LINE_NAME[line] : '全部产品线'}</div></div>
+          <div className="tile"><div className="label">事件总数</div><div className="value">{current ? fmt(totals) : '—'}</div><div className="delta">近 {range} 天{weekly ? ' · 按周桶聚合' : ''} · {line ? LINE_NAME[line] : '全部产品线'}</div></div>
           <div className="tile"><div className="label">已捕获错误率</div><div className="value">{current && totals ? `${((errs / totals) * 100).toFixed(1)}%` : '—'}</div><div className="delta">口径含 deadline 与 render 非法输入；不含被 kill/OOM</div></div>
           <div className="tile"><div className="label">活跃主体</div><div className="value">{current && !noSubjectLine ? fmt(subjCount) : '—'}</div><div className="delta">{noSubjectLine ? '该线无主体维度（上报不含 subject_hash）' : '假名哈希粒度（第二层 tk 上报）'}</div></div>
           <div className="tile"><div className="label">今日写入</div><div className="value">{current ? fmt(today) : '—'}</div><div className="delta">按线日上限收敛存储</div></div>
@@ -245,7 +266,7 @@ export function Dashboard({ onLogout }: { onLogout: () => void }) {
         <div className="card data-card">
           <div className="card-head">
             <h2>请求量</h2>
-            <span className="sub">近 {range} 天 · {bucketWord}{lineWord}</span>
+            <span className="sub">近 {range} 天{weekly ? ' · 按周桶（日桶聚合）' : ` · ${bucketWord}`}{lineWord}</span>
             <span className="spacer" />
             {legend(volSeries, volHasData, modeVol)}
             <div className="seg" role="group" aria-label="请求量视图切换" style={{ visibility: volHasData ? 'visible' : 'hidden' }}>
@@ -290,7 +311,7 @@ export function Dashboard({ onLogout }: { onLogout: () => void }) {
         <div className="card data-card">
           <div className="card-head">
             <h2>活跃主体</h2>
-            <span className="sub">假名哈希 = SHA-256(pepper+tenantKey) 前 16 位小写 hex · 非匿名：持有 pepper 者可对已知 tenantKey 比对识别，pepper 随捷径包公开</span>
+            <span className="sub">假名哈希 = SHA-256(pepper+tenantKey) 前 16 位小写 hex · 非匿名：持有 pepper 者可对已知 tenantKey 比对识别，pepper 随捷径包公开{subjectRows.length >= 100 ? ' · 各线按事件数 Top 100 聚合' : ''}</span>
             <span className="spacer" />
             <button className="btn" onClick={exportSubjects} style={{ visibility: !noSubjectLine && subjectRows.length ? 'visible' : 'hidden' }}>导出 CSV</button>
           </div>
diff --git a/usage_admin/site/src/charts.tsx b/usage_admin/site/src/charts.tsx
index 1bb7842..1d00422 100644
--- a/usage_admin/site/src/charts.tsx
+++ b/usage_admin/site/src/charts.tsx
@@ -192,6 +192,7 @@ function renderChart(wrap: HTMLElement, seriesArr: Series[], opts: ChartOpts): v
 
   hit.addEventListener('pointermove', (ev) => {
     const rect = svg.getBoundingClientRect();
+    if (!rect.width || !rect.height || n <= 0) return; // 容器隐藏时除零防护（评审 P2-5）
     const px = ((ev.clientX - rect.left) / rect.width) * W;
     const i = Math.max(0, Math.min(n - 1, Math.round(((px - L) / iw) * (n - 1))));
     cross.setAttribute('x1', String(x(i))); cross.setAttribute('x2', String(x(i)));
diff --git a/usage_admin/site/src/csv.ts b/usage_admin/site/src/csv.ts
index 0404b8d..1fc290e 100644
--- a/usage_admin/site/src/csv.ts
+++ b/usage_admin/site/src/csv.ts
@@ -1,10 +1,10 @@
 // CSV 导出构建器（纯函数，供组件测试断言「导出内容与过滤条件一致」）
 // 显式 UTF-8 BOM（Excel 中文表头）+ RFC 4180 最小转义；真实数据文件名不带演示标识
 
-/** RFC 4180 最小转义（值含逗号/引号/换行时加引号） */
+/** RFC 4180 最小转义（值含逗号/引号/CR/LF 时加引号——评审 P2-5 补 \r） */
 export function csvCell(s: string | number): string {
   const str = String(s);
-  return /[",\n]/.test(str) ? `"${str.replaceAll('"', '""')}"` : str;
+  return /[",\r\n]/.test(str) ? `"${str.replaceAll('"', '""')}"` : str;
 }
 
 export interface CsvPoint {
diff --git a/usage_admin/site/src/fill.ts b/usage_admin/site/src/fill.ts
index 7540013..7e3de3c 100644
--- a/usage_admin/site/src/fill.ts
+++ b/usage_admin/site/src/fill.ts
@@ -75,6 +75,31 @@ export interface FilledPoint {
   full: string;
 }
 
+/** 上海自然周（周一为始）聚合日桶——spec「周视图由日桶在前端聚合」（评审 P1-6） */
+export function groupByWeek(points: FilledPoint[]): FilledPoint[] {
+  const out: FilledPoint[] = [];
+  let cur: { total: number; errors: number; start: string; end: string } | null = null;
+  // 该上海日期是本周第几天（周一=0）：以 +08:00 午间时刻取星期，避免 UTC 日界歧义
+  const daysFromMonday = (dateStr: string): number => {
+    const dow = new Date(`${dateStr}T12:00:00+08:00`).getUTCDay(); // 0=Sun..6=Sat
+    return (dow + 6) % 7;
+  };
+  const weekKeyOf = (p: FilledPoint): number => shanghaiDayStart(p.full) - daysFromMonday(p.full) * DAY_MS;
+  for (const p of points) {
+    const wk = weekKeyOf(p);
+    if (cur && shanghaiDayStart(cur.start) - daysFromMonday(cur.start) * DAY_MS === wk) {
+      cur.total += p.total;
+      cur.errors += p.errors;
+      cur.end = p.full;
+    } else {
+      if (cur) out.push({ total: cur.total, errors: cur.errors, label: `${cur.start.slice(5)}~${cur.end.slice(5)}`, full: `${cur.start}~${cur.end}` });
+      cur = { total: p.total, errors: p.errors, start: p.full, end: p.full };
+    }
+  }
+  if (cur) out.push({ total: cur.total, errors: cur.errors, label: `${cur.start.slice(5)}~${cur.end.slice(5)}`, full: `${cur.start}~${cur.end}` });
+  return out;
+}
+
 /** API 曲线行补零对齐到桶轴（API bucket=ISO 时刻串；日桶按上海日期映射，时桶按对齐时刻映射） */
 export function fillCurves(rows: Array<{ bucket: string; total: number; errors: number }>, axis: BucketAxis[]): FilledPoint[] {
   const byKey = new Map<string | number, { total: number; errors: number }>();
diff --git a/usage_admin/site/tests/dashboard.test.tsx b/usage_admin/site/tests/dashboard.test.tsx
index f33a7c7..f468daf 100644
--- a/usage_admin/site/tests/dashboard.test.tsx
+++ b/usage_admin/site/tests/dashboard.test.tsx
@@ -150,7 +150,7 @@ describe('Dashboard 过滤与空态', () => {
       Promise.resolve(respFor(line, { limit_hits: line === 'qr' ? [{ env: 'prod', product_line: 'qr', n: 10000 }] : [{ env: 'test', product_line: 'qr', n: 999 }] })),
     );
     render(<Dashboard onLogout={() => undefined} />);
-    expect(await screen.findByText(/二维码捷径线今日埋点写入已触顶/)).toBeTruthy();
+    expect(await screen.findByText(/二维码捷径线今日写入计数 .*已达日上限/)).toBeTruthy();
     expect(screen.queryByText(/999/)).toBeNull(); // test 环境触顶不入运营视图
   });
 });
diff --git a/usage_admin/tests/integration/cleanup.test.ts b/usage_admin/tests/integration/cleanup.test.ts
index df7f8b7..de571c9 100644
--- a/usage_admin/tests/integration/cleanup.test.ts
+++ b/usage_admin/tests/integration/cleanup.test.ts
@@ -56,6 +56,26 @@ describe('保留期清理 /api/cron/cleanup 集成（真实 Neon 测试分支）
     });
   });
 
+  it('92 天边界精确卡界（评审 P1-11）：上海 92 天前日界两侧各 1 小时——界前删、界后留', async () => {
+    await withEnv({ CRON_SECRET: SECRET }, async () => {
+      const beforeEid = randomHex16();
+      const afterEid = randomHex16();
+      // boundary = (上海今天::date - 92) 00:00+08；卡界样本在粗粒度样本无法区分 UTC 滚动与上海日对齐处取值
+      await sql.query(
+        `INSERT INTO events (event_id, ts, env, product_line, action, ok)
+         VALUES ($1, (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz - INTERVAL '92 days' - INTERVAL '1 hour'), 'prod', 'qr', 'render', true),
+                ($2, (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz - INTERVAL '92 days' + INTERVAL '1 hour'), 'prod', 'qr', 'render', true)`,
+        [beforeEid, afterEid],
+      );
+      const handler = createCleanupHandler(sql);
+      const res = fakeRes();
+      await handler(fakeReq({ headers: { authorization: `Bearer ${SECRET}` } }) as never, res as never);
+      expect(res.statusCode).toBe(200);
+      const rows = (await sql.query('SELECT event_id FROM events WHERE event_id IN ($1, $2)', [beforeEid, afterEid])) as Array<{ event_id: string }>;
+      expect(rows.map((r) => r.event_id)).toEqual([afterEid]); // 界前删、界后留
+    });
+  });
+
   it('92 天边界：93 天前事件被删、91 天前事件保留（上海日对齐滚动）', async () => {
     await withEnv({ CRON_SECRET: SECRET }, async () => {
       const oldEid = randomHex16();
diff --git a/usage_admin/tests/integration/login.test.ts b/usage_admin/tests/integration/login.test.ts
index d04030e..b548f16 100644
--- a/usage_admin/tests/integration/login.test.ts
+++ b/usage_admin/tests/integration/login.test.ts
@@ -83,7 +83,7 @@ describe('登录 /api/admin/login 集成（真实 Neon 测试分支）', () => {
     expect(rows[0]?.n).toBe(0);
   });
 
-  it('错误密码 / 错误用户名 → 同一 401 文案（不透露哪个错）+ 失败行按 ip_hash×账号 落库', async () => {
+  it('错误密码 / 错误用户名 → 同一 401 文案 + 失败行一律按固定管理员账号落库（评审 P0-5：客户端输入不落库）', async () => {
     const wrongPass = await callLoginWithEnv({
       body: { username: ADMIN_USER, password: 'no-such-password-entirely-wrong!' },
       headers: { [XFF]: '203.0.113.2' },
@@ -103,8 +103,9 @@ describe('登录 /api/admin/login 集成（真实 Neon 测试分支）', () => {
       [],
     )) as Array<{ ip_hash: string; account: string }>;
     expect(rows).toHaveLength(2);
+    // 两次失败（错密码/错用户名）都计入固定管理员账号名下——换用户名不得重置额度，原文绝不落库
     expect(rows[0]!).toEqual({ ip_hash: ipHashOf('203.0.113.2'), account: ADMIN_USER });
-    expect(rows[1]!).toEqual({ ip_hash: ipHashOf('203.0.113.2'), account: 'someone-else' });
+    expect(rows[1]!).toEqual({ ip_hash: ipHashOf('203.0.113.2'), account: ADMIN_USER });
   });
 
   it('同 IP×账号连续 5 次失败 → 第 6 次尝试 423 locked + Retry-After（锁定先于凭据判定）', async () => {
@@ -139,7 +140,7 @@ describe('登录 /api/admin/login 集成（真实 Neon 测试分支）', () => {
     expect(res.jsonBody).toEqual({ ok: true });
   });
 
-  it('全局冷却：窗口内 20 次失败 → 一律 423（含正确凭据）；最早失败回拨 31 分钟 → 解除', async () => {
+  it('全局冷却（评审 P0-1 新语义）：20 条中仅 1 条回拨 31 分钟仍 423（旧锚点无法提前解除）；全部回拨才解除；应急解锁=清行立即放行', async () => {
     for (let i = 0; i < 20; i++) {
       await recordLoginFailure(sql, `deadbeef${String(i).padStart(8, '0')}`, `attacker-${i}`);
     }
@@ -149,15 +150,29 @@ describe('登录 /api/admin/login 集成（真实 Neon 测试分支）', () => {
     const retryAfter = Number(res.headers['Retry-After']);
     expect(Number.isInteger(retryAfter)).toBe(true);
     expect(retryAfter).toBeGreaterThanOrEqual(1);
-    expect(retryAfter).toBeLessThanOrEqual(1800); // 冷却 30 分钟
+    expect(retryAfter).toBeLessThanOrEqual(1800); // 冷却 30 分钟（自最近一次失败起算）
 
-    // 最早失败行移出冷却窗口 → 全局计数仍 ≥20 但 earliest+30min ≤ now → 放行
+    // 攻击场景回归（旧 min(ts) 算法的漏洞）：把最早一条回拨 31 分钟——max(ts) 未变 → 仍必须 423
     await sql.query(
       `UPDATE login_failures SET ts = now() - INTERVAL '31 minutes' WHERE account = 'attacker-0'`,
       [],
     );
+    const still = await callLoginWithEnv({ body: goodBody, headers: { [XFF]: '203.0.113.31' } });
+    expect(still.statusCode).toBe(423);
+
+    // 全部 20 条移出冷却半径（最近失败+30min ≤ now）→ 自然解除
+    await sql.query(`UPDATE login_failures SET ts = now() - INTERVAL '31 minutes'`, []);
     const ok = await callLoginWithEnv({ body: goodBody, headers: { [XFF]: '203.0.113.30' } });
     expect(ok.statusCode).toBe(200);
+
+    // 应急解锁：清窗口内全部失败行 → 立即恢复（造满 20 条再清）
+    for (let i = 0; i < 20; i++) {
+      await recordLoginFailure(sql, `cafe0000${String(i).padStart(8, '0')}`, `attacker-b-${i}`);
+    }
+    expect((await callLoginWithEnv({ body: goodBody, headers: { [XFF]: '203.0.113.32' } })).statusCode).toBe(423);
+    await sql.query('DELETE FROM login_failures', []);
+    const unlocked = await callLoginWithEnv({ body: goodBody, headers: { [XFF]: '203.0.113.32' } });
+    expect(unlocked.statusCode).toBe(200);
   });
 
   it('Origin 校验：陌生源 403；生产同源放行；localhost 需 ALLOW_LOCALHOST_ORIGIN=1；无 Origin 放行', async () => {
@@ -209,7 +224,41 @@ describe('登录 /api/admin/login 集成（真实 Neon 测试分支）', () => {
   });
 });
 
+  it('启动校验扩展（评审 P0-6）：SESSION_SECRET 缺失或短于 32 位 → 503 login_unavailable', async () => {
+    const missing = await callLoginWithEnv({ body: goodBody, env: { SESSION_SECRET: undefined } });
+    expect(missing.statusCode).toBe(503);
+    expect(missing.jsonBody).toEqual({ error: 'login_unavailable' });
+
+    const short = await callLoginWithEnv({ body: goodBody, env: { SESSION_SECRET: 'short-secret' } });
+    expect(short.statusCode).toBe(503);
+    expect(short.jsonBody).toEqual({ error: 'login_unavailable' });
+  });
+
+  it('请求体长度上限（评审 P0-5）：超长 username/password → 400 invalid_request', async () => {
+    const longUser = await callLoginWithEnv({
+      body: { username: 'x'.repeat(201), password: ADMIN_PASS },
+      headers: { [XFF]: '203.0.113.40' },
+    });
+    expect(longUser.statusCode).toBe(400);
+    const longPass = await callLoginWithEnv({
+      body: { username: ADMIN_USER, password: 'y'.repeat(501) },
+      headers: { [XFF]: '203.0.113.40' },
+    });
+    expect(longPass.statusCode).toBe(400);
+  });
+
 describe('登出 /api/admin/logout', () => {
+  it('Origin 校验（评审 P1-1）：陌生源 403；生产同源放行', async () => {
+    const evil = fakeRes();
+    await logoutHandler(fakeReq({ method: 'POST', headers: { origin: 'https://evil.example' } }) as never, evil as never);
+    expect(evil.statusCode).toBe(403);
+    expect(evil.jsonBody).toEqual({ error: 'origin_forbidden' });
+
+    const ok = fakeRes();
+    await logoutHandler(fakeReq({ method: 'POST', headers: { origin: 'https://admin.snapdiff.app' } }) as never, ok as never);
+    expect(ok.statusCode).toBe(200);
+  });
+
   it('POST → 200 + 同名 Cookie Max-Age=0 过期覆盖；GET → 405', async () => {
     const res = fakeRes();
     await logoutHandler(fakeReq({ method: 'POST' }) as never, res as never);
diff --git a/usage_admin/tests/integration/stats.test.ts b/usage_admin/tests/integration/stats.test.ts
index a91ec68..f363495 100644
--- a/usage_admin/tests/integration/stats.test.ts
+++ b/usage_admin/tests/integration/stats.test.ts
@@ -115,6 +115,45 @@ describe('聚合查询 /api/admin/stats 集成（真实 Neon 测试分支）', (
     });
   });
 
+  it('按小时桶聚合（评审 P0-2/P1-11）：显式跨小时样本分两桶；桶时刻为上海整点 timestamptz 且不漂向未来', async () => {
+    await withEnv({ SESSION_SECRET: SECRET }, async () => {
+      await sql.query('DELETE FROM events', []); // 隔离计数归属
+      // 显式注入两个不同上海小时的 prod 事件（recordEvent 恒用 now()，直接 SQL 植入可控 ts）
+      await sql.query(
+        `INSERT INTO events (event_id, ts, env, product_line, action, ok)
+         VALUES ('hour000000000001', (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz + INTERVAL '2 hours'), 'prod', 'qr', 'render', true),
+                ('hour000000000002', (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz + INTERVAL '3 hours'), 'prod', 'qr', 'render', true)`,
+        [],
+      );
+      const token = signSession(SECRET, { u: 'admin', exp: Date.now() + 60_000 });
+      const res = await callStats({ days: '1', bucket: 'hour', line: 'qr' }, `${SESSION_COOKIE_NAME}=${token}`);
+      expect(res.statusCode).toBe(200);
+      const body = res.jsonBody as { bucket: string; curves: Array<{ bucket: string; total: number }> };
+      expect(body.bucket).toBe('hour');
+      const total = body.curves.reduce((s, c) => s + c.total, 0);
+      expect(total).toBe(2);
+      expect(body.curves).toHaveLength(2); // 两小时各一桶
+      for (const c of body.curves) {
+        const ms = Date.parse(c.bucket);
+        expect(Number.isNaN(ms)).toBe(false);
+        // 时区判定（P0-2）：修复后 bucket 为带偏移的 timestamptz，绝不漂向未来
+        // （漂移 8h 的旧实现：上海 02:00 字面值被按 UTC 解析 → epoch 落在「未来」）
+        console.log("DBG bucket:", c.bucket, "epoch:", ms, "now:", Date.now());
+      expect(ms).toBeLessThanOrEqual(Date.now() + 3600_000);
+        expect(ms).toBeGreaterThan(Date.now() - 48 * 3600_000);
+      }
+    });
+  });
+
+  it('bucket 非法值回退 day（回退语义显式断言）', async () => {
+    await withEnv({ SESSION_SECRET: SECRET }, async () => {
+      const token = signSession(SECRET, { u: 'admin', exp: Date.now() + 60_000 });
+      const res = await callStats({ days: '7', bucket: 'weekish', line: 'qr' }, `${SESSION_COOKIE_NAME}=${token}`);
+      expect(res.statusCode).toBe(200);
+      expect((res.jsonBody as { bucket: string }).bucket).toBe('day');
+    });
+  });
+
   it('参数校验：days 非白名单 400；line 非白名单 400', async () => {
     await withEnv({ SESSION_SECRET: SECRET }, async () => {
       const token = signSession(SECRET, { u: 'admin', exp: Date.now() + 60_000 });
diff --git a/usage_admin/tests/integration/track.test.ts b/usage_admin/tests/integration/track.test.ts
index acea261..1003c94 100644
--- a/usage_admin/tests/integration/track.test.ts
+++ b/usage_admin/tests/integration/track.test.ts
@@ -2,7 +2,7 @@
 // 环境守卫：DATABASE_URL_TEST 未设置/指向非测试库即失败；测试前后清空测试库（原则 7）
 // 生产测试令牌不参与本套件（design D2：集成测试一律连测试分支）
 import { afterAll, beforeAll, describe, expect, it } from 'vitest';
-import trackHandler from '../../api/track';
+import { createTrackHandler } from '../../api/track';
 import { recordEvent } from '../../lib/store';
 import type { StoredEvent } from '../../lib/ingest';
 import {
@@ -18,19 +18,23 @@ import {
   type Sql,
 } from '../helpers';
 
-let sql: Sql;
+let sql!: Sql; // beforeAll 内赋值（确定赋值断言）
 
 beforeAll(async () => {
   loadTestEnv();
   sql = getTestSqlGuarded();
   await assertTestMarker(sql);
   await cleanTestDb(sql);
+  trackHandler = createTrackHandler(sql); // sql 就绪后绑定
 });
 
 afterAll(async () => {
   await cleanTestDb(sql);
 });
 
+// P0-4：工厂注入测试库——default 已绑生产库，集成测试绝不走生产连接
+let trackHandler: ReturnType<typeof createTrackHandler>;
+
 const TOKENS = {
   INGEST_TOKEN_QR_TEST: 'local-qr-test-token',
   INGEST_TOKEN_WM_TEST: 'local-wm-test-token',
@@ -263,7 +267,7 @@ describe('ingest /api/track 集成（真实 Neon 测试分支）', () => {
     const e = ev({ ok: false, err_kind: 'deadline' });
     await recordEvent(sql, e, 100000);
     const healed = await recordEvent(sql, { ...e, ok: true, err_kind: null }, 100000);
-    expect(healed.accepted).toBe(true);
+    expect(healed.rateLimited).toBe(false); // 未超限；自愈写入以库行断言为准
     const row = await oneRow(e.event_id);
     expect(row?.ok).toBe(true);
     expect(row?.err_kind).toBeNull();
@@ -273,7 +277,7 @@ describe('ingest /api/track 集成（真实 Neon 测试分支）', () => {
     const e = ev({ ok: false, err_kind: 'deadline' });
     await recordEvent(sql, e, 100000);
     const again = await recordEvent(sql, { ...e, ok: false, err_kind: 'deadline' }, 100000);
-    expect(again.accepted).toBe(false);
+    expect(again.rateLimited).toBe(false); // 幂等重试非超限；不改变既有记录由库行断言承载
     const row = await oneRow(e.event_id);
     expect(row?.ok).toBe(false);
     expect(row?.err_kind).toBe('deadline');
@@ -287,7 +291,7 @@ describe('ingest /api/track 集成（真实 Neon 测试分支）', () => {
       { ...e, product_line: 'wm', ok: true, err_kind: null },
       100000,
     );
-    expect(cross.accepted).toBe(false);
+    expect(cross.rateLimited).toBe(false);
     const rows = (await sql.query('SELECT * FROM events WHERE event_id = $1', [e.event_id])) as Array<
       Record<string, unknown>
     >;
@@ -305,7 +309,7 @@ describe('ingest /api/track 集成（真实 Neon 测试分支）', () => {
       { ...e, env: 'prod', ok: true, err_kind: null },
       100000,
     );
-    expect(crossEnv.accepted).toBe(false);
+    expect(crossEnv.rateLimited).toBe(false);
     const rows = (await sql.query('SELECT * FROM events WHERE event_id = $1', [e.event_id])) as Array<
       Record<string, unknown>
     >;

```

━━━ 复验结果（线上真机 7/7） ━━━

```
登录+数据到位 PASS；hour 桶轴止于当前上海小时 17:00（时区无漂移——修复前会漂 8h）PASS；
30 天视图日/周粒度切换 PASS；周粒度标注 PASS；顶栏不含账号名 PASS；90 天渲染 PASS；退出 PASS。
另有：后端测试 91/91 全绿（新增 hour 跨小时样本/cleanup 上海日界卡界/login 全局冷却新语义（含旧锚点攻击回归与应急解锁）/
SESSION_SECRET 缺失短密钥/超长字段 400/logout Origin/HTTP 幂等重放等）；site 13/13。
```