# usage_admin 门控 3 独立评审 · 第三轮定点确认（材料小，按需查）

**禁用一切工具。** 只使用本材料包内容作答，不得执行命令/读文件/联网。

## 背景

第二轮回合一览：11 已解决 / 10 部分解决 / 0 未解决 / 1 回归 + 新 1 P0 / 3 P1 / 5 P2，结论暂缓放行。
起草方本轮只修你点名的阻断项与新发现，清单如下；请**定点确认每项是否闭环**（已解决/未解决/回归），并检查修补有无再引入回归。

## 本轮修复清单（对应你的发现）

1. **新 P0-1**：queryCurves 日桶起点改 `const startExpr = windowStartExpr(bucket, '$1');`（与 distribution/subjects 同源）；测试改相对 now 植入（前 2h/1h 整点）+ **epoch 精确相等断言**（旧 8h 漂移必红，无宽窗口假绿、无昼夜误报）
2. **新 P1-1**：hour 用例整段重写（上项）+ `console.log` 已删
3. **新 P1-2①**：track.ts `extractRawBody` 的 `req.body` 读取已加 try/catch → null → 400 invalid_payload
4. **新 P1-2②**：ingest.ts params 键改 `Object.hasOwn(spec.params, k)` 剥离（附新测试断言 toString/constructor 被剥离；注：`SCHEMA.lines[channel.line]` 的 key 为内部受控值——经 channel.ts 白名单循环产出，非用户输入，故未改）
5. **新 P1-2③**：track.test **新增 5 用例**（HTTP 幂等重放 200/prod 令牌端到端 env=prod/损坏 JSON 400/浏览器通道 subject_hash:null 400/content-length 413）；site 补 groupByWeek 跨周断言与 csvCell CR
6. **新 P1-3**：login.test 两条用例已移回 describe 内（语法修正）
7. **新 P2 系列**：login-guard EXTRACT→CEIL；channel `!hit` 首命中（prod 不被 test 覆盖）；cleanup 卡界收紧 ±1min；login XFF 直传 header 值；Dashboard axis 依赖补 fetchedKey；周粒度 CSV 文件名改 `usage_*_N_weekd.csv`
8. **未采纳（理由）**：新 P2-5 last epoch 比较——formatLastTs 恒含年份（YYYY-MM-DD HH:mm），跨年字符串比较语义正确；groupByWeek 单日周 label `MM-DD~MM-DD` 保留（信息性，无歧义）

## 测试与部署事实

- 后端 **97/97** 全绿（含上述 5+2 新用例）、site **15/15**
- 已部署上线（Git 通道），线上真机复验待本轮确认后跑最终版

---

输出：每项给「已确认闭环 / 未闭环 / 有保留意见」+ 回归检查结论 + 最终放行建议（放行/仍需修）。


━━━ 第二轮复核报告（你的上一轮输出全文） ━━━

```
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

```

━━━ 本轮修复 diff（93c23c4→HEAD，源码与测试） ━━━

```
diff --git a/usage_admin/api/admin/login.ts b/usage_admin/api/admin/login.ts
index 7848125..9a66066 100644
--- a/usage_admin/api/admin/login.ts
+++ b/usage_admin/api/admin/login.ts
@@ -54,7 +54,7 @@ export function createLoginHandler(sql: Sql) {
 
     // 锁定维度 = IP 假名 × 固定管理员账号（spec：绝不以客户端输入计数/落库——P0-5）
     const account = process.env.USAGE_ADMIN_USER ?? '';
-    const ipHash = ipHashOf(firstOf(req.headers['x-forwarded-for']));
+    const ipHash = ipHashOf(req.headers['x-forwarded-for']); // 直传（多值头合并语义在 ipHashOf 内——复核新 P2-1）
     let lock: Awaited<ReturnType<typeof checkLoginAllowed>>;
     try {
       lock = await checkLoginAllowed(sql, ipHash, account);
diff --git a/usage_admin/api/track.ts b/usage_admin/api/track.ts
index 9efc99a..59e40c3 100644
--- a/usage_admin/api/track.ts
+++ b/usage_admin/api/track.ts
@@ -23,7 +23,13 @@ function fail(res: VercelResponse, status: number, code: string): VercelResponse
  * （@vercel/node JSON bodyParser 已消费流；content-length 预检查补足原始字节口径——评审 P1-4）
  */
 function extractRawBody(req: VercelRequest): Buffer | null {
-  const body: unknown = req.body;
+  // 损坏 JSON：Vercel 内置解析器读取 req.body 时可同步抛错（清零复核新 P1-2①）
+  let body: unknown;
+  try {
+    body = req.body;
+  } catch {
+    return null;
+  }
   if (body === undefined || body === null) return Buffer.alloc(0);
   if (Buffer.isBuffer(body)) return body;
   if (typeof body === 'string') return Buffer.from(body, 'utf8');
diff --git a/usage_admin/lib/channel.ts b/usage_admin/lib/channel.ts
index 4c2e728..3b1f286 100644
--- a/usage_admin/lib/channel.ts
+++ b/usage_admin/lib/channel.ts
@@ -47,8 +47,8 @@ export function resolveChannel(
         const candidates =
           env === 'prod' ? parseTokenList(process.env[tokenEnvKey(line, env)]) : [process.env[tokenEnvKey(line, env)]?.trim() ?? ''];
         for (const candidate of candidates) {
-          if (candidate !== '' && timingSafeStringEqual(presented, candidate)) {
-            hit = { kind: 'token', line, env };
+          if (candidate !== '' && !hit && timingSafeStringEqual(presented, candidate)) {
+            hit = { kind: 'token', line, env }; // 首命中优先（重复令牌时 prod 不被 test 覆盖——复核新 P2-3）
           }
         }
       }
diff --git a/usage_admin/lib/ingest.ts b/usage_admin/lib/ingest.ts
index b0809e9..d913e7a 100644
--- a/usage_admin/lib/ingest.ts
+++ b/usage_admin/lib/ingest.ts
@@ -81,7 +81,8 @@ export function validateEvent(raw: unknown, channel: Channel): IngestResult {
       return reject(400, 'invalid_params');
     } else {
       for (const [k, v] of Object.entries(rawParams as Record<string, unknown>)) {
-        const rule = spec.params[k];
+        // Object.hasOwn：k 来自客户端，in/index 访问可沿原型链命中 toString/constructor（评审 P1-5）
+        const rule = Object.hasOwn(spec.params, k) ? spec.params[k] : undefined;
         if (rule && validateParamValue(rule, v)) params[k] = v as string;
       }
     }
diff --git a/usage_admin/lib/login-guard.ts b/usage_admin/lib/login-guard.ts
index 31f7c69..6d6561b 100644
--- a/usage_admin/lib/login-guard.ts
+++ b/usage_admin/lib/login-guard.ts
@@ -37,7 +37,7 @@ export async function checkLoginAllowed(sql: Sql, ipHash: string, account: strin
   // max(ts) 判定使「旧锚点 + 快速失败」无法提前解除（P0-1）；retry 由 DB 时钟计算（P1-10 双时钟）
   const globalRows = (await sql.query(
     `SELECT count(*)::int AS n,
-            EXTRACT(EPOCH FROM (max(ts) + ($2::int * INTERVAL '1 minute') - now()))::int AS retry_sec
+            CEIL(EXTRACT(EPOCH FROM (max(ts) + ($2::int * INTERVAL '1 minute') - now())))::int AS retry_sec
      FROM login_failures WHERE ts > now() - ($1::int * INTERVAL '1 minute')`,
     [GLOBAL_WINDOW_MIN, COOLDOWN_MIN],
   )) as Array<{ n: number; retry_sec: number | null }>;
@@ -48,7 +48,7 @@ export async function checkLoginAllowed(sql: Sql, ipHash: string, account: strin
   // IP×账号 窗口锁定：最早失败 +10min 自动解除（spec Scenario「锁定于 10 分钟后自动解除」）
   const ipRows = (await sql.query(
     `SELECT count(*)::int AS n,
-            EXTRACT(EPOCH FROM (min(ts) + ($3::int * INTERVAL '1 minute') - now()))::int AS retry_sec
+            CEIL(EXTRACT(EPOCH FROM (min(ts) + ($3::int * INTERVAL '1 minute') - now())))::int AS retry_sec
      FROM login_failures WHERE ip_hash = $1 AND account = $2 AND ts > now() - ($3::int * INTERVAL '1 minute')`,
     [ipHash, account, IP_WINDOW_MIN],
   )) as Array<{ n: number; retry_sec: number | null }>;
diff --git a/usage_admin/lib/store.ts b/usage_admin/lib/store.ts
index 58efc30..d1139e7 100644
--- a/usage_admin/lib/store.ts
+++ b/usage_admin/lib/store.ts
@@ -79,10 +79,8 @@ export async function queryCurves(sql: Sql, days: number, bucket: 'hour' | 'day'
   const lineParam = bucket === 'hour' ? '$1' : '$2';
   const lineCond = line !== null ? ` AND product_line = ${lineParam}` : '';
   const params: unknown[] = bucket === 'hour' ? (line !== null ? [line] : []) : line !== null ? [days, line] : [days];
-  const startExpr =
-    bucket === 'hour'
-      ? "((date_trunc('hour', now() AT TIME ZONE 'Asia/Shanghai') - INTERVAL '23 hours') AT TIME ZONE 'Asia/Shanghai')"
-      : "(((now() AT TIME ZONE 'Asia/Shanghai')::date - ($1::int - 1)) AT TIME ZONE 'Asia/Shanghai')";
+  // 日界零点统一走 windowStartExpr（清零复核新 P0-1：内联 AT TIME ZONE 版本在该 PG 产出上海 08:00 日界，静默丢首日 16h）
+  const startExpr = windowStartExpr(bucket, '$1');
   const rows = (await sql.query(
     `SELECT ${bucketExpr} AS bucket, count(*)::int AS total, count(*) FILTER (WHERE ok = false)::int AS errors
      FROM events WHERE env = 'prod' AND ts >= ${startExpr}${lineCond}
diff --git a/usage_admin/site/src/Dashboard.tsx b/usage_admin/site/src/Dashboard.tsx
index 619a1e7..11ce6e8 100644
--- a/usage_admin/site/src/Dashboard.tsx
+++ b/usage_admin/site/src/Dashboard.tsx
@@ -71,7 +71,7 @@ export function Dashboard({ onLogout }: { onLogout: () => void }) {
   const current = ready ? perLine : null;
 
   /* 桶轴与各线补零切片（真实 API 只返回有事件的桶；零流量桶必须补 0） */
-  const axis = useMemo(() => (range === 1 ? expectedHourBuckets() : expectedDayBuckets(range)), [range, nonce]);
+  const axis = useMemo(() => (range === 1 ? expectedHourBuckets() : expectedDayBuckets(range)), [range, nonce, fetchedKey]); // 随拉取批次刷新（复核新 P2-2）
   const seriesByLine = useMemo(() => {
     const out: Record<string, ReturnType<typeof fillCurves>> = {};
     for (const l of shown) {
@@ -160,7 +160,7 @@ export function Dashboard({ onLogout }: { onLogout: () => void }) {
     const granular: Record<string, ReturnType<typeof fillCurves>> = {};
     for (const l of shown) granular[l] = ptsOfLine(l);
     const suffix = weekly ? 'w' : 'd';
-    download(`usage_${line ?? 'all'}_${range}${suffix}.csv`, buildCurvesCsv(shown, granular));
+    download(`usage_${line ?? 'all'}_${range}${granularity === 'week' ? '_week' : ''}${suffix === 'w' ? 'd' : ''}.csv`, buildCurvesCsv(shown, granular));
   };
   const exportDist = () => {
     if (!sel) return;
diff --git a/usage_admin/site/tests/dashboard.test.tsx b/usage_admin/site/tests/dashboard.test.tsx
index f468daf..664275b 100644
--- a/usage_admin/site/tests/dashboard.test.tsx
+++ b/usage_admin/site/tests/dashboard.test.tsx
@@ -155,6 +155,27 @@ describe('Dashboard 过滤与空态', () => {
   });
 });
 
+describe('评审修复回归（P1-6/P1-8/P2-5）', () => {
+  it('groupByWeek：上海自然周（周一始）聚合，跨周分段', async () => {
+    const { groupByWeek, shanghaiDayStart } = await import('../src/fill');
+    // 2026-12-21（周一）~12-27（周日）为同一自然周；12-28 起下一周
+    const mk = (d: string, total: number) => ({ total, errors: 0, label: d.slice(5), full: d });
+    const pts = [mk('2026-12-21', 1), mk('2026-12-25', 2), mk('2026-12-27', 3), mk('2026-12-28', 4)];
+    void shanghaiDayStart;
+    const weeks = groupByWeek(pts);
+    expect(weeks).toHaveLength(2);
+    expect(weeks[0]?.total).toBe(6); // 12-21~12-27 同周合计
+    expect(weeks[1]?.total).toBe(4);
+  });
+
+  it('csvCell 对 CR/LF/引号/逗号统一加引号', async () => {
+    const { csvCell } = await import('../src/csv');
+    expect(csvCell('a\rb')).toBe('"a\rb"');
+    expect(csvCell('a\nb')).toBe('"a\nb"');
+    expect(csvCell('plain')).toBe('plain');
+  });
+});
+
 describe('CSV 导出与过滤一致（纯构建器）', () => {
   it('时序 CSV：列随线集，各线各自取值，空线列留空', () => {
     const qr = fillCurves(QR_CURVES, expectedDayBuckets(3, Date.parse('2026-12-22T04:00:00Z')));
diff --git a/usage_admin/tests/ingest.test.ts b/usage_admin/tests/ingest.test.ts
index c7b1c22..765d6d4 100644
--- a/usage_admin/tests/ingest.test.ts
+++ b/usage_admin/tests/ingest.test.ts
@@ -104,6 +104,17 @@ describe('封闭 schema 校验（ingest）', () => {
     if (r.ok) expect(r.event.params).toEqual({ type: 'qr', ec: 'Q' });
   });
 
+  it('params 键 toString/constructor（评审 P1-5）：原型链键名按越界剥离，不穿透白名单', () => {
+    const r = validateEvent(
+      { event_id: 'a1b2c3d4e5f60718', product_line: 'qr', action: 'render', ok: true, params: { type: 'qr', toString: 'x', constructor: 'y' } },
+      { kind: 'token', line: 'qr', env: 'prod' },
+    );
+    expect(r.ok).toBe(true);
+    if (r.ok) {
+      expect(r.event.params).toEqual({ type: 'qr' }); // 原型链键名剥离，仅白名单键入库
+    }
+  });
+
   it('wm params：text/src 哨兵键剥离，白名单键保留（输出不含哨兵）', () => {
     const r = validateEvent(
       {
diff --git a/usage_admin/tests/integration/cleanup.test.ts b/usage_admin/tests/integration/cleanup.test.ts
index de571c9..1cb3eed 100644
--- a/usage_admin/tests/integration/cleanup.test.ts
+++ b/usage_admin/tests/integration/cleanup.test.ts
@@ -63,8 +63,8 @@ describe('保留期清理 /api/cron/cleanup 集成（真实 Neon 测试分支）
       // boundary = (上海今天::date - 92) 00:00+08；卡界样本在粗粒度样本无法区分 UTC 滚动与上海日对齐处取值
       await sql.query(
         `INSERT INTO events (event_id, ts, env, product_line, action, ok)
-         VALUES ($1, (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz - INTERVAL '92 days' - INTERVAL '1 hour'), 'prod', 'qr', 'render', true),
-                ($2, (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz - INTERVAL '92 days' + INTERVAL '1 hour'), 'prod', 'qr', 'render', true)`,
+         VALUES ($1, (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz - INTERVAL '92 days' - INTERVAL '1 minute'), 'prod', 'qr', 'render', true),
+                ($2, (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz - INTERVAL '92 days' + INTERVAL '1 minute'), 'prod', 'qr', 'render', true)`,
         [beforeEid, afterEid],
       );
       const handler = createCleanupHandler(sql);
diff --git a/usage_admin/tests/integration/login.test.ts b/usage_admin/tests/integration/login.test.ts
index b548f16..2420198 100644
--- a/usage_admin/tests/integration/login.test.ts
+++ b/usage_admin/tests/integration/login.test.ts
@@ -222,8 +222,6 @@ describe('登录 /api/admin/login 集成（真实 Neon 测试分支）', () => {
     const halfBody = await callLoginWithEnv({ body: { username: ADMIN_USER } });
     expect(halfBody.statusCode).toBe(400);
   });
-});
-
   it('启动校验扩展（评审 P0-6）：SESSION_SECRET 缺失或短于 32 位 → 503 login_unavailable', async () => {
     const missing = await callLoginWithEnv({ body: goodBody, env: { SESSION_SECRET: undefined } });
     expect(missing.statusCode).toBe(503);
@@ -246,6 +244,7 @@ describe('登录 /api/admin/login 集成（真实 Neon 测试分支）', () => {
     });
     expect(longPass.statusCode).toBe(400);
   });
+});
 
 describe('登出 /api/admin/logout', () => {
   it('Origin 校验（评审 P1-1）：陌生源 403；生产同源放行', async () => {
diff --git a/usage_admin/tests/integration/stats.test.ts b/usage_admin/tests/integration/stats.test.ts
index f363495..f2a07c2 100644
--- a/usage_admin/tests/integration/stats.test.ts
+++ b/usage_admin/tests/integration/stats.test.ts
@@ -115,14 +115,14 @@ describe('聚合查询 /api/admin/stats 集成（真实 Neon 测试分支）', (
     });
   });
 
-  it('按小时桶聚合（评审 P0-2/P1-11）：显式跨小时样本分两桶；桶时刻为上海整点 timestamptz 且不漂向未来', async () => {
+  it('按小时桶聚合（评审 P0-2）：相对 now 植入前 2h/前 1h 整点样本，epoch 精确相等断言（无宽窗口假绿、无夜间误报）', async () => {
     await withEnv({ SESSION_SECRET: SECRET }, async () => {
       await sql.query('DELETE FROM events', []); // 隔离计数归属
-      // 显式注入两个不同上海小时的 prod 事件（recordEvent 恒用 now()，直接 SQL 植入可控 ts）
+      // 相对 now() 植入：上海当前整点往前 2h/1h（任何时刻跑测均有效，昼夜无关）
       await sql.query(
         `INSERT INTO events (event_id, ts, env, product_line, action, ok)
-         VALUES ('hour000000000001', (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz + INTERVAL '2 hours'), 'prod', 'qr', 'render', true),
-                ('hour000000000002', (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz + INTERVAL '3 hours'), 'prod', 'qr', 'render', true)`,
+         VALUES ('hour000000000001', date_trunc('hour', now() AT TIME ZONE 'Asia/Shanghai') AT TIME ZONE 'Asia/Shanghai' - INTERVAL '2 hours', 'prod', 'qr', 'render', true),
+                ('hour000000000002', date_trunc('hour', now() AT TIME ZONE 'Asia/Shanghai') AT TIME ZONE 'Asia/Shanghai' - INTERVAL '1 hour', 'prod', 'qr', 'render', true)`,
         [],
       );
       const token = signSession(SECRET, { u: 'admin', exp: Date.now() + 60_000 });
@@ -132,16 +132,13 @@ describe('聚合查询 /api/admin/stats 集成（真实 Neon 测试分支）', (
       expect(body.bucket).toBe('hour');
       const total = body.curves.reduce((s, c) => s + c.total, 0);
       expect(total).toBe(2);
-      expect(body.curves).toHaveLength(2); // 两小时各一桶
-      for (const c of body.curves) {
-        const ms = Date.parse(c.bucket);
-        expect(Number.isNaN(ms)).toBe(false);
-        // 时区判定（P0-2）：修复后 bucket 为带偏移的 timestamptz，绝不漂向未来
-        // （漂移 8h 的旧实现：上海 02:00 字面值被按 UTC 解析 → epoch 落在「未来」）
-        console.log("DBG bucket:", c.bucket, "epoch:", ms, "now:", Date.now());
-      expect(ms).toBeLessThanOrEqual(Date.now() + 3600_000);
-        expect(ms).toBeGreaterThan(Date.now() - 48 * 3600_000);
-      }
+      expect(body.curves).toHaveLength(2);
+      // 精确断言：每个桶 epoch == 植入整点的绝对时刻（修复后 bucket 为 timestamptz 零漂移；
+      // 旧 8h 漂移 bug 会使 epoch 偏 ±8h → 精确断言必红，无宽窗口假绿；相对植入无昼夜误报）
+      const epochs = body.curves.map((c) => Date.parse(c.bucket)).sort((a, b) => a - b);
+      const baseHour = Math.floor(Date.now() / 3600_000) * 3600_000; // 绝对整点基准（UTC epoch 毫秒）
+      expect(epochs[0]).toBe(baseHour - 2 * 3600_000);
+      expect(epochs[1]).toBe(baseHour - 1 * 3600_000);
     });
   });
 
diff --git a/usage_admin/tests/integration/track.test.ts b/usage_admin/tests/integration/track.test.ts
index 1003c94..300dd9e 100644
--- a/usage_admin/tests/integration/track.test.ts
+++ b/usage_admin/tests/integration/track.test.ts
@@ -208,6 +208,88 @@ describe('ingest /api/track 集成（真实 Neon 测试分支）', () => {
     }
   });
 
+  it('HTTP 幂等重放（评审 P0-3）：同一 event_id 二次 POST → 200（不再误报 429）', async () => {
+    await withEnv(TOKENS, async () => {
+      const eid = randomHex16();
+      const mk = () => {
+        const res = fakeRes();
+        return trackHandler(
+          fakeReq({
+            headers: { authorization: 'Bearer local-qr-test-token' },
+            body: JSON.stringify({ event_id: eid, product_line: 'qr', action: 'render', ok: true, params: { type: 'qr' } }),
+          }) as never,
+          res as never,
+        ).then(() => res);
+      };
+      const first = await mk();
+      const second = await mk();
+      expect(first.statusCode).toBe(200);
+      expect(second.statusCode).toBe(200); // 幂等重试=200，不误报 429 daily_limit_reached
+      const rows = (await sql.query('SELECT count(*)::int AS n FROM events WHERE event_id = $1', [eid])) as Array<{ n: number }>;
+      expect(rows[0]?.n).toBe(1); // 库内仍一行
+    });
+  });
+
+  it('prod 令牌 HTTP 端到端（评审 P0-4）：prod 令牌 → env=prod 桶（同库分桶，注入测试库执行）', async () => {
+    await withEnv({ ...TOKENS, INGEST_TOKEN_QR: 'local-qr-prod-token' }, async () => {
+      const eid = randomHex16();
+      const res = fakeRes();
+      await trackHandler(
+        fakeReq({
+          headers: { authorization: 'Bearer local-qr-prod-token', origin: 'https://evil.example' }, // 令牌通道忽略 Origin
+          body: JSON.stringify({ event_id: eid, product_line: 'qr', action: 'render', ok: true, params: { type: 'qr', size: '300', ec: 'H' } }),
+        }) as never,
+        res as never,
+      );
+      expect(res.statusCode).toBe(200);
+      const row = await oneRow(eid);
+      expect(row?.env).toBe('prod'); // env 由令牌派生（同库 events.env 分桶）
+      // 桶隔离：test 计数不受 prod 写入影响（counters 按 env×线×日）
+      expect(await todayCounter('prod', 'qr')).toBeGreaterThanOrEqual(1);
+    });
+  });
+
+  it('损坏 JSON（评审 P1-4）：字符串体解析失败 → 400 invalid_json（不再 500）', async () => {
+    await withEnv(TOKENS, async () => {
+      const res = fakeRes();
+      await trackHandler(
+        fakeReq({ headers: { authorization: 'Bearer local-qr-test-token' }, body: '{oops' }) as never,
+        res as never,
+      );
+      expect(res.statusCode).toBe(400);
+      expect(res.jsonBody).toEqual({ error: 'invalid_json' });
+    });
+  });
+
+  it('浏览器通道 subject_hash: null（复核 P1-3）：出现即拒（含 null 形态）', async () => {
+    await withEnv({ ALLOW_LOCALHOST_ORIGIN: '1' }, async () => {
+      const res = fakeRes();
+      await trackHandler(
+        fakeReq({
+          headers: { origin: 'http://localhost:5173' },
+          body: JSON.stringify({ event_id: randomHex16(), product_line: 'print_dock', action: 'visit', ok: true, subject_hash: null }),
+        }) as never,
+        res as never,
+      );
+      expect(res.statusCode).toBe(400);
+      expect(res.jsonBody).toEqual({ error: 'subject_forbidden' });
+    });
+  });
+
+  it('content-length 超限（评审 P1-4）：预检查 → 413（解析前置）', async () => {
+    await withEnv(TOKENS, async () => {
+      const res = fakeRes();
+      await trackHandler(
+        fakeReq({
+          headers: { authorization: 'Bearer local-qr-test-token', 'content-length': '9999' },
+          body: JSON.stringify({ event_id: randomHex16(), product_line: 'qr', action: 'render', ok: true }),
+        }) as never,
+        res as never,
+      );
+      expect(res.statusCode).toBe(413);
+    });
+  });
+
   it('scan 线非空 subject_hash → 400 subject_forbidden，不落库', async () => {
     await withEnv(TOKENS, async () => {
       const eid = randomHex16();

```

━━━ 关键源码：store.ts 窗口函数与三查询（修复后全文相关段） ━━━

```
// 存储访问层：事件落库（单条 CTE：递增/判限/插入一次往返）、聚合查询、保留期清理
// HTTP 驱动仅支持非交互式事务，递增与判限必须与插入同语句完成（design D1，第五轮 P3-6）
import type { Sql } from './db';
import { SCHEMA } from './schema-constants';
import type { StoredEvent } from './ingest';
import { ingestDailyLimit } from './config';

export interface RecordOutcome {
  /** true=超日上限（429）；幂等重试（touched=0）不算超限——评审 P0-3 */
  rateLimited: boolean;
  /** 该 env×线×日计数器落库后的值（含重复 event_id 与超限请求的递增，如实） */
  n: number;
}

/** deadline 自愈谓词与 spec 逐字一致（design D6 第五轮 P1-1/第六轮 P1-R） */
const HEAL_PREDICATE = `WHERE events.err_kind = 'deadline' AND EXCLUDED.ok = true AND EXCLUDED.err_kind IS NULL AND events.product_line = EXCLUDED.product_line AND events.env = EXCLUDED.env`;

export async function recordEvent(sql: Sql, event: StoredEvent, dailyLimit: number): Promise<RecordOutcome> {
  const rows = (await sql.query(
    `WITH day AS (SELECT (now() AT TIME ZONE 'Asia/Shanghai')::date AS d),
     bump AS (
       INSERT INTO counters (env, product_line, day, n)
       SELECT $1, $2, day.d, 1 FROM day
       ON CONFLICT (env, product_line, day) DO UPDATE SET n = counters.n + 1
       RETURNING n
     ),
     ins AS (
       INSERT INTO events (event_id, ts, env, product_line, action, ok, err_kind, params, subject_kind, subject_hash)
       SELECT $3, now(), $1, $2, $4, $5, $6, $7::jsonb, $8, $9 FROM bump WHERE bump.n <= $10
       ON CONFLICT (event_id) DO UPDATE SET ok = true, err_kind = NULL
       ${HEAL_PREDICATE}
       RETURNING 1
     )
     SELECT (SELECT n FROM bump) AS n, (SELECT count(*)::int AS touched FROM ins)`,
    [
      event.env,
      event.product_line,
      event.event_id,
      event.action,
      event.ok,
      event.err_kind,
      JSON.stringify(event.params),
      event.subject_kind,
      event.subject_hash,
      dailyLimit,
    ],
  )) as Array<{ n: string | number; touched: number }>;
  const n = Number(rows[0]?.n ?? 0);
  return { rateLimited: n > dailyLimit, n };
}

export interface CurvePoint {
  bucket: string;
  total: number;
  errors: number;
}

/**
 * 聚合窗口起点（Asia/Shanghai 日界对齐——评审 P1-7）：day 分支使用 $n 占位；hour 分支为固定 24 整点（无占位）
 */
function windowStartExpr(bucket: 'hour' | 'day', daysParam: string): string {
  if (bucket === 'hour') {
    return `((date_trunc('hour', now() AT TIME ZONE 'Asia/Shanghai') - INTERVAL '23 hours') AT TIME ZONE 'Asia/Shanghai')`;
  }
  // 实测本 PG：`(date) AT TIME ZONE zone` 产出 UTC 午夜+8h（上海 08:00）——日界错位 8h。
  // 故用显式 +08 偏移字符串构造上海日界零点，行为与 PG 版本解耦
  return `(((now() AT TIME ZONE 'Asia/Shanghai')::date - (${daysParam}::int - 1))::text || ' 00:00:00+08')::timestamptz`;
}

/** product_line × 时/日桶聚合（Asia/Shanghai），env='prod' 过滤；已捕获错误率口径=含 deadline（不含被 kill/OOM）
 *  时区修正（评审 P0-2）：date_trunc 产出无时区 timestamp，必须第二次 AT TIME ZONE 转回 timestamptz，
 *  否则驱动按运行时区（Vercel TZ=UTC）解析致小时桶漂移 8 小时 */
export async function queryCurves(sql: Sql, days: number, bucket: 'hour' | 'day', line: string | null): Promise<CurvePoint[]> {
  const bucketExpr =
    bucket === 'hour'
      ? "date_trunc('hour', ts AT TIME ZONE 'Asia/Shanghai') AT TIME ZONE 'Asia/Shanghai'"
      : "date_trunc('day', ts AT TIME ZONE 'Asia/Shanghai') AT TIME ZONE 'Asia/Shanghai'";
  // PG 占位符必须 $1..$N 连续提供：hour 分支无 days，line 占位用 $1；day 分支 line 占位 $2（评审修复补）
  const lineParam = bucket === 'hour' ? '$1' : '$2';
  const lineCond = line !== null ? ` AND product_line = ${lineParam}` : '';
  const params: unknown[] = bucket === 'hour' ? (line !== null ? [line] : []) : line !== null ? [days, line] : [days];
  // 日界零点统一走 windowStartExpr（清零复核新 P0-1：内联 AT TIME ZONE 版本在该 PG 产出上海 08:00 日界，静默丢首日 16h）
  const startExpr = windowStartExpr(bucket, '$1');
  const rows = (await sql.query(
    `SELECT ${bucketExpr} AS bucket, count(*)::int AS total, count(*) FILTER (WHERE ok = false)::int AS errors
     FROM events WHERE env = 'prod' AND ts >= ${startExpr}${lineCond}
     GROUP BY bucket ORDER BY bucket`,
    params,
  )) as Array<{ bucket: string; total: number; errors: number }>;
  return rows;
}

/** params 档位分布（按线的每个白名单键各查 Top20；无 params 线返回空表；窗口与曲线同起点——P1-7 口径自洽） */
export async function queryDistribution(
  sql: Sql,
  days: number,
  line: string,
  bucket: 'hour' | 'day' = 'day',
): Promise<Record<string, Record<string, number>>> {
  const spec = SCHEMA.lines[line];
  const keys = spec && spec.params ? Object.keys(spec.params) : [];
  // 占位符按分支精确匹配：day 用 $1(起点)/$2(线)/$3(键)；hour 无 $1，键占位顺移
  const lineParam = bucket === 'hour' ? '$1' : '$2'; // PG 占位符必须 $1..$N 连续提供（hour 无 days 占位）
  const keyParam = bucket === 'hour' ? '$2' : '$3';
  const startExpr = windowStartExpr(bucket, '$1');
  const entries = await Promise.all(
    keys.map(async (key) => {
      const rows = (await sql.query(
        `SELECT params ->> ${keyParam} AS v, count(*)::int AS n FROM events
         WHERE env = 'prod' AND product_line = ${lineParam} AND params ? ${keyParam} AND ts >= ${startExpr}
         GROUP BY v ORDER BY n DESC LIMIT 20`,
        bucket === 'hour' ? [line, key] : [days, line, key],
      )) as Array<{ v: string | null; n: number }>;
      const dist: Record<string, number> = {};
      for (const r of rows) {
        if (r.v !== null) dist[r.v] = r.n;
      }
      return [key, dist] as const;
    }),
  );
  return Object.fromEntries(entries);
}

export interface SubjectRow {
  subject_kind: string | null;
  subject_hash: string;
  n: number;
  last_ts: string;
}

/** 活跃主体（假名粒度，按 subject_kind 分列；窗口与曲线同起点——P1-7） */
export async function querySubjects(
  sql: Sql,
  days: number,
  line: string | null,
  bucket: 'hour' | 'day' = 'day',
): Promise<SubjectRow[]> {
  const lineParam = bucket === 'hour' ? '$1' : '$2';
  const lineCond = line !== null ? ` AND product_line = ${lineParam}` : '';
  const params: unknown[] = bucket === 'hour' ? (line !== null ? [line] : []) : line !== null ? [days, line] : [days];
  const startExpr = windowStartExpr(bucket, '$1');
  const rows = (await sql.query(
    `SELECT subject_kind, subject_hash, count(*)::int AS n, max(ts)::text AS last_ts
     FROM events WHERE env = 'prod' AND subject_hash IS NOT NULL AND ts >= ${startExpr}${lineCond}
     GROUP BY subject_kind, subject_hash ORDER BY n DESC LIMIT 100`,
    params,
  )) as Array<{ subject_kind: string | null; subject_hash: string; n: number; last_ts: string }>;
  return rows;
}

export interface LimitHit {
  env: string;
  product_line: string;
  n: number;
}

/** 当日触顶标记：读 counters 当日行，对照 env 配置上限 */
export async function queryLimitHits(sql: Sql): Promise<LimitHit[]> {
  const rows = (await sql.query(
    `SELECT env, product_line, n::int AS n FROM counters WHERE day = (now() AT TIME ZONE 'Asia/Shanghai')::date`,
    [],
  )) as Array<{ env: string; product_line: string; n: number }>;
  const hits: LimitHit[] = [];
  for (const r of rows) {
    if (r.env !== 'prod' && r.env !== 'test') continue;
    if (r.n >= ingestDailyLimit(r.env, r.product_line)) hits.push(r);
  }
  return hits;
}

export interface CleanupOutcome {
  eventsDeleted: number;
  loginFailuresDeleted: number;
}

/** 保留期清理：原始事件 92 天（上海日对齐滚动，保证近 90 完整日桶可查）+ 登录失败 24h */
export async function runCleanup(sql: Sql): Promise<CleanupOutcome> {
  const evRows = (await sql.query(
    `WITH del AS (
       DELETE FROM events
       WHERE ts < (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz - INTERVAL '92 days')
       RETURNING 1
     ) SELECT count(*)::int AS n FROM del`,
    [],
  )) as Array<{ n: number }>;
  const lfRows = (await sql.query(
    `WITH del AS (DELETE FROM login_failures WHERE ts < now() - INTERVAL '24 hours' RETURNING 1)
     SELECT count(*)::int AS n FROM del`,
    [],
  )) as Array<{ n: number }>;
  return { eventsDeleted: evRows[0]?.n ?? 0, loginFailuresDeleted: lfRows[0]?.n ?? 0 };
}

```

━━━ 关键源码：api/track.ts + lib/ingest.ts subject/params 段 ━━━

```
// ingest 端点 /api/track（spec usage-telemetry R1/R2，design D2）
// 错误响应与日志一律不回显请求体、不记录 Cookie/IP/UA/Referer（隐私红线，哨兵测试兜底）
// 门控 3 评审修正（P0-4/P0-3/P1-4）：工厂注入单一 sql（prod/test 同库按 events.env 分桶——生产冒烟不再需要 DATABASE_URL_TEST）；
// 429 仅在真正超日上限时返回（幂等重试 touched=0 不再误报 429）；content-length 预检查前置 413；损坏 JSON 400
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { resolveChannel } from '../lib/channel';
import { validateEvent } from '../lib/ingest';
import { recordEvent } from '../lib/store';
import { ingestDailyLimit } from '../lib/config';
import { getProdSql, type Sql } from '../lib/db';
import { firstOf } from '../lib/util';

/** 原始字节上限（双通道一致）；content-length 预检查为本实现的作用面（平台侧流式限制为双保险） */
const MAX_BYTES = 2048;

function fail(res: VercelResponse, status: number, code: string): VercelResponse {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json({ error: code });
}

/**
 * 取请求体原始字节：Buffer/string 直接用；已解析对象以再序列化长度为字节代理
 * （@vercel/node JSON bodyParser 已消费流；content-length 预检查补足原始字节口径——评审 P1-4）
 */
function extractRawBody(req: VercelRequest): Buffer | null {
  // 损坏 JSON：Vercel 内置解析器读取 req.body 时可同步抛错（清零复核新 P1-2①）
  let body: unknown;
  try {
    body = req.body;
  } catch {
    return null;
  }
  if (body === undefined || body === null) return Buffer.alloc(0);
  if (Buffer.isBuffer(body)) return body;
  if (typeof body === 'string') return Buffer.from(body, 'utf8');
  try {
    return Buffer.from(JSON.stringify(body), 'utf8');
  } catch {
    return null;
  }
}

export function createTrackHandler(sql: Sql) {
  return async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
    if (req.method !== 'POST') return fail(res, 405, 'method_not_allowed');

    // 解析前置字节检查：content-length 头先于解析（评审 P1-4；双通道一致）
    const cl = Number(firstOf(req.headers['content-length']) ?? '0');
    if (Number.isFinite(cl) && cl > MAX_BYTES) return fail(res, 413, 'payload_too_large');

    // 通道判定：有 Authorization 即令牌通道（忽略 Origin），否则浏览器 Origin 通道
    // （显式 === false 判别：Vercel 构建的宽松 tsc 下真值收窄方向不可靠）
    const ch = resolveChannel(req.headers.authorization, req.headers.origin);
    if (ch.ok === false) return fail(res, ch.status, ch.code);

    const raw = extractRawBody(req);
    if (raw === null) return fail(res, 400, 'invalid_payload');
    if (raw.byteLength > MAX_BYTES) return fail(res, 413, 'payload_too_large');

    let parsed: unknown;
    if (raw.byteLength === 0) return fail(res, 400, 'invalid_payload');
    try {
      parsed = JSON.parse(raw.toString('utf8'));
    } catch {
      return fail(res, 400, 'invalid_json');
    }

    const v = validateEvent(parsed, ch.channel);
    if (v.ok === false) return fail(res, v.status, v.code);

    const limit = ingestDailyLimit(ch.channel.env, ch.channel.line);

    let outcome;
    try {
      outcome = await recordEvent(sql, v.event, limit);
    } catch {
      // 库错误细节不回显（含连接串/SQL 片段的可能）
      return fail(res, 503, 'store_unavailable');
    }

    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Event-Id', v.event.event_id);
    // 429 仅在真正超日上限时返回；幂等重试（touched=0 且未超限）返回 200——评审 P0-3
    if (outcome.rateLimited) return res.status(429).json({ error: 'daily_limit_reached' });
    return res.status(200).json({ ok: true });
  };
}

/** 惰性绑定生产库（prod/test 同库，events.env 分桶；模块加载期不读连接串，缺失经 try/catch → 503） */
export default async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
  let sql: Sql;
  try {
    sql = getProdSql();
  } catch {
    return fail(res, 503, 'store_unavailable');
  }
  return createTrackHandler(sql)(req, res);
}


// 封闭 schema 校验与归一化（design D2/D4，spec usage-telemetry R1/R2）：
// 顶层白名单封闭（未知键/客户端越权字段/保留字段 → 整事件 4xx）；
// params 键+档位值双重白名单（越界键值剥离后入库）；
// err_kind 受控枚举（非法值剥离为 other；ok=true 携带即剥弃）；
// subject_kind/env/ts 由 ingest 派生，客户端不可提交；空串 subject_hash 等同缺失
import { SCHEMA, validateParamValue, type LineSpec } from './schema-constants';

/** 入库事件（ts 在 SQL 层以 now() 落，不经过本结构） */
export interface StoredEvent {
  event_id: string;
  env: 'prod' | 'test';
  product_line: string;
  action: string;
  ok: boolean;
  err_kind: string | null;
  params: Record<string, string>;
  subject_kind: string | null;
  subject_hash: string | null;
}

export type Channel = {
  kind: 'token' | 'origin';
  line: string;
  env: 'prod' | 'test';
};

export type IngestResult =
  | { ok: true; event: StoredEvent }
  /** code 为固定短码（不含请求内容回显） */
  | { ok: false; status: 400; code: string };

export function validateEvent(raw: unknown, channel: Channel): IngestResult {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return reject(400, 'invalid_payload');
  }
  const input = raw as Record<string, unknown>;

  const spec: LineSpec | undefined = SCHEMA.lines[channel.line];
  if (!spec) return reject(400, 'line_mismatch'); // 防御：通道线必须存在

  // 1) 顶层封闭：一切白名单外字段（含 ts/env/subject_kind/v/reserved/data/src/text）→ 整事件 4xx
  for (const key of Object.keys(input)) {
    if (!SCHEMA.topLevelAllowed.includes(key)) return reject(400, 'forbidden_or_unknown_field');
  }

  // 2) event_id：16 位小写 hex（三类生成端统一格式，摄取端校验）
  const eventId = input.event_id;
  if (typeof eventId !== 'string' || !SCHEMA.hex16.test(eventId)) {
    return reject(400, 'invalid_event_id');
  }

  // 3) product_line 必须与通道线一致（令牌即线身份 / Origin 通道固定 print_dock）
  if (input.product_line !== channel.line) return reject(400, 'line_mismatch');

  // 4) action 按线枚举
  const action = input.action;
  if (typeof action !== 'string' || !spec.actions.includes(action)) {
    return reject(400, 'invalid_action');
  }

  // 5) ok 必须布尔
  const ok = input.ok;
  if (typeof ok !== 'boolean') return reject(400, 'invalid_ok');

  // 6) err_kind：ok=false 才接受；非法值剥离为 other；ok=true 携带即剥弃（deadline 补发走独立 DO UPDATE 修正路径）
  let errKind: string | null = null;
  if (ok === false) {
    const v = input.err_kind;
    if (v !== undefined && v !== null) {
      errKind = typeof v === 'string' && SCHEMA.errKindEnum.includes(v) ? v : 'other';
    }
  }

  // 7) params：键+档位值双重白名单，越界键值剥离；非对象结构整事件 4xx；无 params 线内容一律剥离
  let params: Record<string, string> = {};
  const rawParams = input.params;
  if (rawParams !== undefined && rawParams !== null) {
    if (spec.params === null) {
      params = {}; // print_dock / scan / split_merge：无 params，整体剥离
    } else if (typeof rawParams !== 'object' || Array.isArray(rawParams)) {
      return reject(400, 'invalid_params');
    } else {
      for (const [k, v] of Object.entries(rawParams as Record<string, unknown>)) {
        // Object.hasOwn：k 来自客户端，in/index 访问可沿原型链命中 toString/constructor（评审 P1-5）
        const rule = Object.hasOwn(spec.params, k) ? spec.params[k] : undefined;
        if (rule && validateParamValue(rule, v)) params[k] = v as string;
      }
    }
  }

  // 8) subject_hash：空串=缺失（入库为空）；浏览器通道出现即拒（含空串与 null——评审 P1-3）；scan 线非空即拒（匿名上报）；
  //    非字符串有值提交在令牌通道同样 4xx（伪造通道只可能命中这里）
  if (channel.kind === 'origin' && Object.hasOwn(input, 'subject_hash')) {
    return reject(400, 'subject_forbidden'); // 出现即拒：任何形态（值/空串/null）都算出现
  }
  const rawSubject = input.subject_hash;
  let subjectHash: string | null = null;
  if (rawSubject !== undefined && rawSubject !== null && rawSubject !== '') {
    if (typeof rawSubject !== 'string' || !SCHEMA.hex16.test(rawSubject)) {
      return reject(400, 'invalid_subject_hash');
    }
    if (channel.line === 'scan') return reject(400, 'subject_forbidden');
    subjectHash = rawSubject;
  }

  // 9) subject_kind 由 ingest 派生：非空 subject_hash 且线在 tenantKeyLines → tenant_key；其余为空
  const subjectKind =
    subjectHash !== null && SCHEMA.tenantKeyLines.includes(channel.line) ? 'tenant_key' : null;

  return {
    ok: true,
    event: {
      event_id: eventId,
      env: channel.env,
      product_line: channel.line,
      action,
      ok,
      err_kind: errKind,
      params,
      subject_kind: subjectKind,
      subject_hash: subjectHash,
    },
  };
}

function reject(status: 400, code: string): IngestResult {
  return { ok: false, status, code };
}

```