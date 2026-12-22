> **复核结论：不通过（暂缓清零放行）。**
>
> 原 22 项发现中：**已解决 11 项、部分解决 10 项、未解决 0 项、回归 1 项**；修复 diff 本身检出**新发现 1 项 P0（回归）、3 项 P1、5 项 P2**。
>
> 最核心阻断项：
> 1. **新 P0-1（P1-7 回归）**：[lib/store.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/store.ts#L82-L85) 的 `queryCurves` 日桶分支漏用新建的 `windowStartExpr`，仍内联保留了作者自己刚刚证伪的 `(date) AT TIME ZONE 'Asia/Shanghai'`，在 Neon 默认 `TimeZone=UTC` 下导致曲线起始日静默丢失 8～16 小时数据，且继续与 `queryDistribution`/`querySubjects` 口径分裂；
> 2. **多处漏修与测试声明不符（新 P1-1 / P1-2）**：[api/track.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/api/track.ts#L25-L35) 的 `req.body` 损坏 JSON 未捕获 500 漏修、[lib/ingest.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/ingest.ts#L87-L105) 第 36/81 行 `in` 原型链绕过漏修；[stats.test.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/tests/integration/stats.test.ts#L118-L145) 小时桶测试仍为假绿且 00:00–01:59+08 必挂并遗留 `console.log`；[track.test.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/tests/integration/track.test.ts) 与 [dashboard.test.tsx](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/site/tests/dashboard.test.tsx) 均未新增任何用例，与处置表及复验摘要不符。

---

## 一、第一轮 22 项发现逐条复核判定

### P0（6 项：3 已解决 / 3 部分解决）

| 编号 | 判定 | diff 内证据与缺口说明 |
|---|---|---|
| **P0-1** 全局冷却 `min(ts)` 漏洞 | **已解决** | [lib/login-guard.ts:39-47](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/login-guard.ts#L39-L47) 改查 `max(ts)` 并在 SQL 侧算 `retry_sec`；[login.test.ts:143-176](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/tests/integration/login.test.ts#L143-L176) 已将原假绿反转，验证「1 条回拨 31min 仍 423」「全部回拨 200」「`DELETE` 应急解锁 200」。（`::int` 0.5s 取整边界见新 P2-1） |
| **P0-2** `queryCurves` 8 小时时区漂移 | **部分解决** | **生产代码已修**：[lib/store.ts:74-77](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/store.ts#L74-L77) `hour`/`day` 均补第二次 `AT TIME ZONE 'Asia/Shanghai'` 转回 `timestamptz`。<br>**测试仍假绿且夜间必挂**：[stats.test.ts:118-145](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/tests/integration/stats.test.ts#L118-L145) 植入上海 `02:00/03:00` 却用 49 小时宽窗口断言，10:00+08 后对旧 8h 漂移 bug 仍假绿，00:00–01:59+08 必误报失败（见新 P1-1）。 |
| **P0-3** 幂等重试误返 429 | **部分解决** | **生产代码已修**：[lib/store.ts:9-10, 49](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/store.ts#L9-L49) 返回 `rateLimited: n > dailyLimit`，[api/track.ts:78-79](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/api/track.ts#L78-L79) 仅 `rateLimited` 返 429。<br>**测试缺失**：[track.test.ts:270-312](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/tests/integration/track.test.ts#L270-L312) 仅改 4 处直调 `recordEvent` 的字段名，**无处置表与复验摘要声称的 HTTP 层重放用例**（见新 P1-2）。 |
| **P0-4** `/api/track` 按 `env` 切库致冒烟 500 | **部分解决** | **生产代码已修**：[api/track.ts:37-92](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/api/track.ts#L37-L92) 改为 `createTrackHandler(sql)` 工厂 + 默认惰性 `getProdSql()`（带 `try/catch → 503`），[track.test.ts:5, 28, 36](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/tests/integration/track.test.ts#L5-L36) 改注入测试分支。<br>**测试缺失**：`track.test.ts` 未新增任何 `prod` 令牌、逗号轮换或生产 Origin HTTP 端到端用例（第 3 行注释仍写「生产测试令牌不参与本套件」）。 |
| **P0-5** 登录锁定用客户端 `username` 落库 | **已解决** | [api/admin/login.ts:12-13, 53-60, 76](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/api/admin/login.ts#L12-L76) 统一传 `USAGE_ADMIN_USER` 作为 `account` 并限制 `USER_MAX=200`/`PASS_MAX=500`；[login.test.ts:106-108, 237-248](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/tests/integration/login.test.ts#L106-L248) 修正假绿断言并补长度上限用例（用例误置 `describe` 外，见新 P1-3）。 |
| **P0-6** 未校验 `SESSION_SECRET` | **已解决** | [api/admin/login.ts:16-24](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/api/admin/login.ts#L16-L24) 校验 `secret.length < 32` 返 `503` 且仅日志变量名；[login.test.ts:227-235](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/tests/integration/login.test.ts#L227-L235) 补缺失与短密钥用例（误置 `describe` 外，见新 P1-3）。 |

### P1（11 项：5 已解决 / 5 部分解决 / 1 回归）

| 编号 | 判定 | diff 内证据与缺口说明 |
|---|---|---|
| **P1-1** `/api/admin/logout` 缺 Origin 校验 | **已解决** | 抽出 [lib/origin.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/origin.ts#L1-L9)，[api/admin/logout.ts:13-16](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/api/admin/logout.ts#L13-L16) 接入校验；[login.test.ts:251-260](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/tests/integration/login.test.ts#L251-L260) 补齐陌生源 403 与生产同源 200 用例。 |
| **P1-2** `channel.ts` 未排 `print_dock` 且 test 令牌拆逗号 | **已解决** | [lib/channel.ts:44, 47-48](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/channel.ts#L44-L48) 过滤 `channel !== 'server'`，且仅 `env === 'prod'` 调用 `parseTokenList`、`test` 整值 `.trim()`。（diff 未见对应单测更新） |
| **P1-3** 浏览器通道 `subject_hash: null` 逃逸 | **部分解决** | **代码已修**：[lib/ingest.ts:92-94](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/ingest.ts#L92-L94) 前置 `channel.kind === 'origin' && Object.hasOwn(input, 'subject_hash')` 即拒。<br>**测试缺失**：diff 中未见处置表承诺的 `null` 用例。 |
| **P1-4** 2KB 检查可绕过 & 损坏 JSON 500 | **部分解决** | 已删无效 Next.js `config`、在 [api/track.ts:42-43](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/api/track.ts#L42-L43) 加 `content-length` 预检、并在 [api/admin/login.ts:41-48](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/api/admin/login.ts#L41-L48) 给 `req.body` 加了 `try/catch → 400`。<br>**未修两处**：① [api/track.ts:25-35](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/api/track.ts#L25-L35) `extractRawBody` 中 `req.body` 读取**漏加 `try/catch`**，`@vercel/node` 下 `Content-Type: application/json` + 损坏 JSON 仍未捕获抛 500（与第 4 行注释及处置表不符）；② `Transfer-Encoding: chunked` 无 `Content-Length` 头时仍绕过解析前置 2KB 限制。 |
| **P1-5** `in` 原型链绕过 | **部分解决** | [api/admin/stats.ts:35](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/api/admin/stats.ts#L35) 已改为 `Object.hasOwn`；但 [lib/ingest.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/ingest.ts#L87-L105) 第 36、81 行（`SCHEMA.lines` 与 `spec.params`）**完全漏修**（与处置表「统一 Object.hasOwn」不符），且未补 `line=toString` 测试。 |
| **P1-6** 缺失前端周视图 | **已解决** | [site/src/fill.ts:79-101](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/site/src/fill.ts#L79-L101) 实现上海周一始自然周聚合 `groupByWeek`；[Dashboard.tsx:29, 86-91, 160-163, 218-223, 260, 269](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/site/src/Dashboard.tsx#L29-L269) 在 30/90 天提供日/周切换并联动导出。（文件名 `30w/90w`、缺前端测试及错误率卡片副标题未见同步，见新 P2-2 与未能核实项） |
| **P1-7** 时间窗口不齐致口径打架 | **回归** | [lib/store.ts:61-68, 107, 143](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/store.ts#L61-L143) 在 `queryDistribution` / `querySubjects` 用 `windowStartExpr` 对齐上海日界，但 **`queryCurves`（第 82-85 行）漏调 `windowStartExpr`**，继续内联错误的 `(date) AT TIME ZONE 'Asia/Shanghai'`——导致 `day` 桶曲线起始日静默丢 8～16 小时数据（比修复前滚动窗口还多丢数据），且曲线与分布/主体继续分裂（升级为**新 P0-1**）。 |
| **P1-8** 加载/故障态画全 0 平线 | **已解决** | [Dashboard.tsx:78-79](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/site/src/Dashboard.tsx#L78-L79) `current === null` 时给空数组，呈现图表空态。（无对应新增组件测试） |
| **P1-9** 触顶误标「已落库」& 401 不登出 | **已解决** | [Dashboard.tsx:58-61, 149](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/site/src/Dashboard.tsx#L58-L149) 捕获 401/403 调 `onLogout()`，触顶文案改称「今日写入计数…（含超限与重复尝试），已达日上限」；[dashboard.test.tsx:153](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/site/tests/dashboard.test.tsx#L153) 更新正则。（无 401 登出组件测试） |
| **P1-10** XFF 伪造 / TOCTOU / 双时钟 | **部分解决** | 双时钟已迁 SQL 侧（[lib/login-guard.ts:40, 51](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/login-guard.ts#L40-L51)）；`ipHashOf` 改为取 XFF 末段（[lib/login-guard.ts:28-33](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/login-guard.ts#L28-L33)），但 [api/admin/login.ts:57](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/api/admin/login.ts#L57) 仍套 `firstOf(...)` 与数组合并意图冲突；TOCTOU 经处置表记 OQ 留观察。 |
| **P1-11** 集成测试假绿与漏测 | **部分解决** | 已转绿：[cleanup.test.ts:59-77](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/tests/integration/cleanup.test.ts#L59-L77) 补 `±1h` 上海日界卡界、[login.test.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/tests/integration/login.test.ts) 补全局冷却/应急解锁等、[stats.test.ts:148-155](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/tests/integration/stats.test.ts#L148-L155) 补 `bucket` 非法回退。<br>仍假绿/漏测：`stats` 小时桶测试仍假绿且未测三查询口径对齐；`track.test.ts` 零新增用例（原 `information_schema.columns` 哨兵假绿、prod 通道、HTTP 幂等重放、`subject_hash: null`、损坏 JSON 均未补）；`site` 零新增用例（仍 13/13）。 |

### P2（5 项：3 已解决 / 2 部分解决）

| 编号 | 判定 | diff 内证据与缺口说明 |
|---|---|---|
| **P2-1** `Dashboard.tsx` 边界杂项 | **部分解决** | 已修：排除 `'—'` 覆盖（[Dashboard.tsx:126](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/site/src/Dashboard.tsx#L126)）、顶栏去硬编码 `admin`（第 205 行）、去死三元（第 227 行）、卡片副标题 Top 100 提示（第 314 行）。<br>未修完：`axis` 仅依赖 `[range, nonce]`（第 74 行）切产品线不刷新；`subjectRows` 的 `useMemo` 漏 `line` 未动；`last > prev.last` 仍按格式化字符串比较；`AbortController` 按处置表后置。 |
| **P2-2** 缺 `Origin` 放行 | **部分解决** | 按处置表部分采纳保留，[lib/origin.ts:5](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/origin.ts#L5) 已注明，随共用一并作用于 `logout.ts`。 |
| **P2-3** `parseCookieHeader` 首值与多值头 | **已解决** | [lib/session.ts:44, 52](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/session.ts#L44-L52) 改为 `header.join('; ')` 与 `!Object.hasOwn(out, k)` 真正取首值。 |
| **P2-4** `events(ts)` 索引与令牌早退 | **已解决** | [schema.sql:23](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/schema.sql#L23) 增 `idx_events_ts`；[lib/channel.ts:41-57](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/channel.ts#L41-L57) 改为全遍历后统一返回。（小瑕疵见新 P2-3；生产 DDL 应用待核实） |
| **P2-5** `csvCell` `\r` 与图表除零 | **已解决** | [csv.ts:7](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/site/src/csv.ts#L7) 补 `\r`；[charts.tsx:195](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/site/src/charts.tsx#L195) 补 `!rect.width \|\| !rect.height \|\| n <= 0` 守卫；props 稳定化按处置表留观察。 |

---

## 二、修复 diff 引入的新发现与残留缺陷

### P0（1 项）

#### 新 P0-1（回归）：`queryCurves` 日桶分支漏用 `windowStartExpr`，仍保留错误的 `(date) AT TIME ZONE 'Asia/Shanghai'`，导致首日曲线静默丢 8～16 小时数据且与分布/主体口径分裂
- **文件:行**：[lib/store.ts:61-68, 82-85](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/store.ts#L61-L85)
- **问题**：作者在 `windowStartExpr`（第 65-67 行）明确注记实测本 PG 下 `(date) AT TIME ZONE zone` 日界错位 8h，并已改用显式 `+08` 字符串拼接构造上海日界零点；`queryDistribution`（第 107 行）与 `querySubjects`（第 143 行）均已调用该函数，但 **`queryCurves`（第 82-85 行）漏调 `windowStartExpr`**，仍内联保留：
  ```sql
  (((now() AT TIME ZONE 'Asia/Shanghai')::date - ($1::int - 1)) AT TIME ZONE 'Asia/Shanghai')
  ```
- **因果链与回归危害**：
  1. PostgreSQL 中 `date - int` 返回 `date` 类型，无 `timezone(text, date)` 重载，按偏好类型隐式选 `timezone(text, timestamptz)`。在 Neon 默认 `TimeZone=UTC` 下，`'2026-12-16'::date` 先转 `'2026-12-16 00:00:00+00'`（上海 08:00），经 `AT TIME ZONE 'Asia/Shanghai'` 产出无时区 `timestamp` `'2026-12-16 08:00:00'`，再与 `events.ts`（`timestamptz`）比较时按 `UTC` 转回 `'2026-12-16 08:00:00+00'` = **上海 `2026-12-16 16:00:00+08`**（按作者自测口径亦至少前移 8 小时）；
  2. **属于数据丢失回归**：修复前 `now() - 7 days` 滚动窗口完整覆盖了第 1 日（`day-6`）的全天 24 小时；修复后 `queryCurves` 对所有 `7/30/90` 天日桶查询都会静默丢弃起始日 `00:00–16:00+08` 的真实事件（若接口传 `days=1` 走默认 `bucket=day`，更会丢失**今日**前 16 小时）；
  3. 同时 `queryDistribution` / `querySubjects` 已从 `00:00:00+08` 起算，P1-7 的跨卡片口径分裂未被消除。
- **修法**：将 [lib/store.ts:82-85](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/store.ts#L82-L85) 替换为 `const startExpr = windowStartExpr(bucket, '$1');`，并在 `stats.test.ts` 新增覆盖起始日 `00:30+08` 与前一日 `23:30+08` 样本的三查询（curves/distribution/subjects）口径一致断言。

### P1（3 项）

#### 新 P1-1：`stats.test.ts` 新增小时桶测试仍为假绿、00:00–01:59+08 必挂，且提交了调试 `console.log`
- **文件:行**：[tests/integration/stats.test.ts:118-145](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/tests/integration/stats.test.ts#L118-L145)
- **问题**：
  1. **仍为假绿**：样本写死在上海当日 `02:00+08` 与 `03:00+08`，却断言 `Date.now() - 48h < ms <= Date.now() + 1h`（49 小时宽窗口）。只要在 **10:00+08 之后**跑测（如本次 17:21 复验），即便回退旧 bug（`TZ=UTC` 下漂移 8 小时至 `02:00Z`/`03:00Z` = 上海 `10:00`/`11:00`），仍满足 `ms <= now + 1h`，**无法捕获 P0-2 回归**；
  2. **夜间必挂**：在上海 **00:00–01:59** 跑测时，`03:00+08` 超出 `Date.now() + 1h`，正确代码直接失败；
  3. 第 141 行遗留调试日志 `console.log("DBG bucket:", c.bucket, "epoch:", ms, "now:", Date.now());` 且第 142 行缩进错位。
- **修法**：按相对 `now()` 的前 2 小时与前 1 小时整点植入样本，精确断言返回的 `Date.parse(c.bucket)` 与对应整点 epoch 毫秒完全相等（误差 `0`），并在 `TZ=UTC` 下执行；清理 `console.log`。

#### 新 P1-2：多处代码漏修及声称新增的测试在 diff 中缺失（与处置表、注释、复验摘要不一致）
- **文件:行**：[api/track.ts:4, 25-35](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/api/track.ts#L4-L35)、[lib/ingest.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/ingest.ts#L87-L105)、[track.test.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/tests/integration/track.test.ts)、[dashboard.test.tsx](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/site/tests/dashboard.test.tsx)
- **问题**：
  1. [api/track.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/api/track.ts#L25-L35) 头注释与处置表 P1-4 声称「损坏 JSON 400」，但 `extractRawBody` 中 `const body: unknown = req.body;` 未加 `try/catch`，`@vercel/node` 下损坏 JSON 仍抛未捕获 500；
  2. 处置表 P1-5 声称「统一 `Object.hasOwn`」，但 [lib/ingest.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/ingest.ts#L87-L105) 第 36、81 行完全未改，`params` 含 `toString`/`constructor` 仍可穿透 `in` 校验；
  3. 处置表与复验摘要声称新增「HTTP 幂等重放」「prod 令牌 HTTP 端到端」「`subject_hash: null`」等用例，但本 diff 中 `track.test.ts` 新增 `it` 数为 **0**，`site/tests/dashboard.test.tsx` 仍为 **13/13**（周视图/空态/401 登出/`'—'` 合并/`csvCell` 全无新增测试），且 diff 中无任何 `tests/unit/` 变更。
- **修法**：补全 `api/track.ts` `try/catch`（及流式 2KB 防护或明确登记 chunked 作用面）与 `lib/ingest.ts:36, 81` 的 `Object.hasOwn`；在 `track.test.ts`、`stats.test.ts`、`dashboard.test.tsx` 及单测中真实落盘上述用例。

#### 新 P1-3：`login.test.ts` 两条新增用例误置于 `describe` 闭合括号之外
- **文件:行**：[tests/integration/login.test.ts:224-249](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/tests/integration/login.test.ts#L224-L249)
- **问题**：第 225 行 `});` 已结束 `describe('登录 /api/admin/login 集成（真实 Neon 测试分支）')`，其后第 227 行（P0-6）与第 237 行（P0-5）虽缩进 2 格但已落在文件顶层，既脱离该 `describe` 的生命周期钩子（若 `beforeEach` 定义在 `describe` 内则会漏清理），也会在按 `describe` 名称过滤跑测时被跳过。
- **修法**：将第 227-248 行移回第 225 行 `});` 之前。

### P2（5 项）

1. **新 P2-1（[lib/login-guard.ts:40, 51](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/login-guard.ts#L40-L51) / [api/admin/login.ts:57](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/api/admin/login.ts#L57)）**：SQL `EXTRACT(EPOCH FROM ...)::int` 为四舍五入，剩余 `<0.5s` 时取 `0` 致 `retry_sec > 0` 为假提前解封（应改 `CEIL(...)::int`）；`login.ts:57` 仍传 `firstOf(req.headers['x-forwarded-for'])`，与 `ipHashOf` 内 `Array.isArray(xff) ? xff.join(',') : xff` 矛盾，应直接传 `req.headers['x-forwarded-for']`。
2. **新 P2-2（[site/src/Dashboard.tsx:74, 162-163](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/site/src/Dashboard.tsx#L74-L163)）**：周粒度 CSV 文件名拼为 `usage_all_30w.csv` / `usage_all_90w.csv`（语义误读为「30/90 周」，宜改 `30d_week`）；`axis` 依赖 `[range, nonce]`，跨整点/午夜后切换产品线 chip 刷新数据时不更新 `axis`，新桶仍会被丢弃（应随拉取成功响应刷新）。
3. **新 P2-3（[lib/channel.ts:50-52](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/lib/channel.ts#L50-L52)）**：全遍历统一返回将重复令牌的匹配优先级由「首个命中（`prod` 优先）」改为「最后命中（`test` 覆盖 `prod`）」，建议改为 `if (!hit) hit = ...`。
4. **新 P2-4（[tests/integration/cleanup.test.ts:65-67](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/tests/integration/cleanup.test.ts#L65-L67)）**：卡界样本为 `±1 小时`，在上海午夜 `23:00–01:00` 跑测时仍无法区分上海日对齐与滚动 `now() - 92 days`；收紧至 `±1 分钟` 可基本消除盲区。
5. **新 P2-5（[site/src/Dashboard.tsx:126](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/site/src/Dashboard.tsx#L126) / [site/src/fill.ts:95, 99](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/usage_admin/site/src/fill.ts#L95-L99)）**：主体合并 `last > prev.last` 仍比较格式化字符串而非原始 epoch（若 `formatLastTs` 不含年份，跨 12 月→1 月年界会误覆盖）；`groupByWeek` 单日残缺周输出 `12-21~12-21` 略显冗余。

---

## 三、未能核实项

1. **`tests/unit/` 全文与 91/91 完整测试清单**：本次 diff 未包含任何 `tests/unit/` 文件，亦未附 vitest 逐条用例清单；无法核实复验摘要声称新增的「HTTP 幂等重放」是否落在 diff 外文件，以及 `lib/channel.ts`、`lib/origin.ts`、`lib/login-guard.ts`（XFF 末段）、`lib/session.ts`（`parseCookieHeader`）是否已有对应单测。
2. **`Dashboard.tsx` 未变动区段（第 270–310 行）及 `formatLastTs` 实现**：diff 仅改了「请求量」卡片副标题（第 269 行）而未动 `bucketWord` 与后续区段，无法核实周视图下「已捕获错误率」卡片副标题是否仍错误显示 `按日桶`、表格视图是否读取 `ptsOfLine` 而非 `seriesByLine`，以及 `formatLastTs` 是否含年份（决定跨年字符串比较是否出错）。
3. **`lib/ingest.ts` 第 36、81 行源码全文**：未出现在本次 diff 中，仅据第一轮记录与处置表确认未改，无法直接核实 `spec.params` 命中原型链属性时的具体运行时错误形态。
4. **`tests/integration/login.test.ts` 第 1–82 行钩子位置**：未入 diff，无法确认 `beforeEach` 位于文件顶层还是 `describe` 内部（影响新 P1-3 是否引发用例间脏数据耦合）。
5. **线上数据库 DDL 与真实网络链路**：无法核实 `idx_events_ts` 是否已在生产 Neon 库实际执行；无法核实 `admin.snapdiff.app` 真实 `x-forwarded-for` 链路是否存在上游代理（决定取末段是否确为客户端 IP）；无法核实线上 7/7 真机复验是否覆盖了 `days=7/30` 起始日 `00:00–16:00+08` 的真实事件（未覆盖则暴露不出新 P0-1）。
6. **第一轮既有的包外项**：`lib/schema-constants.json` 全文、部署安全头（CSP/HSTS，已记 P3）、应急解锁运维手册（已记 P3）及第一层上报侧实现（范围外）。
