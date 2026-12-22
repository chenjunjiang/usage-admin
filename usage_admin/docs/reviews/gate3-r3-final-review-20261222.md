> **最终放行建议：有条件放行（P0/P1 阻断项已全部闭环；但本轮 P2 修补新引入 2 处 1 行确定性回归，建议在最终版线上真机复验前顺手修正并重跑单测，修后免第四轮评审直接放行）。**

---

## 一、本轮 8 项修复清单逐条定点确认

| 清单编号 | 对应问题 | 结论 | 核查依据与说明 |
|---|---|---|---|
| **1** | **新 P0-1**：`queryCurves` 日桶起点改 `windowStartExpr` + 回归测试 | **已确认闭环**（附非阻断保留意见） | [lib/store.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/.claude/worktrees/usage-analytics-impl/usage_admin/lib/store.ts#L61-L91) 中 `queryCurves` 已切到 `windowStartExpr(bucket, '$1')`，`$1`/`$2` 占位与 `params` 在 `hour`/`day` 及 `line` 开关组合下全部对齐，与 `queryDistribution`/`querySubjects` 口径统一，原首日丢 8～16h 数据回归彻底消除。<br>**保留意见（非阻断）**：`stats.test.ts` 本轮仅重写了 `hour` 用例，仍未补充 `day` 桶起始日 `00:30+08` / 前一日 `23:30+08` 的三查询口径对齐防回归测试。 |
| **2** | **新 P1-1**：`stats.test.ts` hour 用例重写 + 删 `console.log` | **已确认闭环** | [stats.test.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/.claude/worktrees/usage-analytics-impl/usage_admin/tests/integration/stats.test.ts#L118-L142) 已删 `console.log` 并改为相对 `now()` 植入前 2h/1h 整点 + `Date.parse(c.bucket)` epoch 精确相等断言，彻底消除旧 8h 漂移假绿与 00:00–01:59+08 夜间必挂。<br>**轻微提示**：SQL 用 DB `now()` 而断言基准 `baseHour` 用客户端 `Date.now()`，整点跨秒处存在极低概率 flake（后续可改为从 `INSERT ... RETURNING ts` 取基准）。 |
| **3** | **新 P1-2①**：`track.ts` `extractRawBody` `req.body` 加 `try/catch` | **已确认闭环**（附轻微测试缺口） | [api/track.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/.claude/worktrees/usage-analytics-impl/usage_admin/api/track.ts#L25-L33) 已用 `try { body = req.body; } catch { return null; }` 兜住 `@vercel/node` 同步解析异常并统一返 `400 invalid_payload`；第 13 行注释亦已明确登记 `content-length` 作用面。<br>**轻微提示**：`track.test.ts` 新增的损坏 JSON 用例传的是字符串 `{oops`，走的是下游 `JSON.parse → 400 invalid_json`，未用抛错 getter 实际命中该 `catch → invalid_payload` 分支。 |
| **4** | **新 P1-2②**：`ingest.ts` 原型链绕过 | **已确认闭环** | [lib/ingest.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/.claude/worktrees/usage-analytics-impl/usage_admin/lib/ingest.ts#L84-L85) 已将 `spec.params` 访问改为 `Object.hasOwn(spec.params, k)`，[tests/ingest.test.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/.claude/worktrees/usage-analytics-impl/usage_admin/tests/ingest.test.ts#L107-L116) 已补充 `toString`/`constructor` 剥离断言。第 36 行 `SCHEMA.lines[channel.line]` 经全文核实仅消费 `channel.ts` 白名单产出，生产链路无越权风险，不改理由成立。 |
| **5** | **新 P1-2③**：`track.test` 新增 5 用例 + `site` 新增 2 用例 | **已确认闭环**（附轻微保留意见） | [track.test.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/.claude/worktrees/usage-analytics-impl/usage_admin/tests/integration/track.test.ts#L211-L291) 5 条真实集成用例（HTTP 幂等重放 200、prod 令牌端到端 `env=prod`、损坏 JSON 400、浏览器 `subject_hash: null` 400、`content-length` 413）及 [dashboard.test.tsx](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/.claude/worktrees/usage-analytics-impl/usage_admin/site/tests/dashboard.test.tsx#L158-L177) 2 条用例（`groupByWeek` 2026-12-21 周一跨周聚合、`csvCell` CR/LF）均已真实落盘，后端 97/97、前端 15/15 事实一致。<br>**轻微提示**：`dashboard.test.tsx:158` `describe` 标题写含 `P1-8` 但实际未测 P1-8 空态（亦无 P1-9 401 登出用例），且含无用语句 `void shanghaiDayStart;`。 |
| **6** | **新 P1-3**：`login.test` 两条用例移回 `describe` 内 | **已确认闭环** | [login.test.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/.claude/worktrees/usage-analytics-impl/usage_admin/tests/integration/login.test.ts#L225-L247) 已将原第 225 行过早闭合的 `});` 下移至两条新增用例之后，生命周期作用域恢复正确。 |
| **7** | **新 P2 系列**（6 小项） | **未闭环（2 处引入回归，4 处已闭环）** | **已闭环（4 项）**：① [lib/login-guard.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/.claude/worktrees/usage-analytics-impl/usage_admin/lib/login-guard.ts#L40-L51) `CEIL(EXTRACT(...))::int` 消除 `<0.5s` 提前解封；② [cleanup.test.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/.claude/worktrees/usage-analytics-impl/usage_admin/tests/integration/cleanup.test.ts#L66-L67) 卡界收紧至 `±1 minute`；③ [api/admin/login.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/.claude/worktrees/usage-analytics-impl/usage_admin/api/admin/login.ts#L57) 直传 `req.headers['x-forwarded-for']`；④ [Dashboard.tsx](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/.claude/worktrees/usage-analytics-impl/usage_admin/site/src/Dashboard.tsx#L74) `axis` 依赖补齐 `fetchedKey`。<br>**未闭环 / 引入回归（2 项）**：`Dashboard.tsx:163` CSV 文件名拼接逻辑写反、`lib/channel.ts:50` `!hit` 置前短路破坏全遍历防早退（详见第二节）。 |
| **8** | **未采纳项**：`last` 比较 & `groupByWeek` 单日标签 | **已确认闭环（接受说明）** | 若 `formatLastTs` 确恒输出零补齐 24 小时制 `YYYY-MM-DD HH:mm`（注：材料未附其源码，按起草方陈述采信）且已排除 `'—'`，跨年字典序与时间序一致；单日残缺周 `MM-DD~MM-DD` 属信息展示风格，无歧义，接受不改。 |

---

## 二、本轮修补回归检查结论（检出 2 处新 P2 回归）

除下方 2 处外，本轮 diff 其余修改（含 `store.ts`、`track.ts`、`ingest.ts`、`login-guard.ts`、`login.ts` 及全部测试）未引入新回归。

### 回归 1（P2，确定性 bug）：CSV 文件名拼接写反，导致日粒度丢失单位 `d`、周粒度拼成 `_weekd`
- **位置**：[site/src/Dashboard.tsx](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/.claude/worktrees/usage-analytics-impl/usage_admin/site/src/Dashboard.tsx#L162-L163)
- **当前代码**：
  ```ts
  const suffix = weekly ? 'w' : 'd';
  download(`usage_${line ?? 'all'}_${range}${granularity === 'week' ? '_week' : ''}${suffix === 'w' ? 'd' : ''}.csv`, buildCurvesCsv(shown, granular));
  ```
- **实际输出缺陷**：
  1. **日粒度退化**：`weekly === false`（`suffix === 'd'`）时，`${suffix === 'w' ? 'd' : ''}` 求值为空串，原 `usage_all_7d.csv` / `usage_all_30d.csv` 退化为 **`usage_all_7.csv` / `usage_all_30.csv`**（丢失 `d`）；
  2. **周粒度错拼**：`weekly === true`（`suffix === 'w'`）时，`d` 被拼在 `_week` 之后，产出 **`usage_all_30_weekd.csv`**（而非 `usage_all_30d_week.csv`）；
  3. **状态混用隐患**：未统一使用 `weekly` 而混用了 `granularity === 'week'`，若切回 `range=1/7` 时未重置 `granularity`，将把日/小时数据错标为 `_week.csv`。
- **一行修法**（同时可删除多余变量 `suffix`）：
  ```ts
  download(`usage_${line ?? 'all'}_${range}d${weekly ? '_week' : ''}.csv`, buildCurvesCsv(shown, granular));
  ```

### 回归 2（P2，安全加固退化）：`!hit` 放在 `timingSafeStringEqual` 之前，短路求值抵消了 P2-4 全遍历防早退
- **位置**：[lib/channel.ts](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/.claude/worktrees/usage-analytics-impl/usage_admin/lib/channel.ts#L50-L51)
- **当前代码**：
  ```ts
  if (candidate !== '' && !hit && timingSafeStringEqual(presented, candidate)) {
    hit = { kind: 'token', line, env };
  }
  ```
- **问题**：JS `&&` 为短路求值，一旦首个候选命中令 `!hit` 变假，后续循环的 `timingSafeStringEqual` 全部被跳过，实质退化回早退，抵消了上一轮 P2-4 消除令牌匹配时序差的改造意图。
- **一行修法**：将常量时间比较前置、`!hit` 后置：
  ```ts
  if (candidate !== '' && timingSafeStringEqual(presented, candidate) && !hit) {
    hit = { kind: 'token', line, env };
  }
  ```

---

## 三、最终放行建议与上线前核对清单

- **放行判定**：**有条件放行（P0 = 0、P1 = 0，全部阻断项已闭环）**。
- **进入最终版线上真机复验前的 2 项必做微修（共 2 行，改完自测全绿即可直接推进，无需第四轮评审）**：
  1. 修正 [Dashboard.tsx:163](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/.claude/worktrees/usage-analytics-impl/usage_admin/site/src/Dashboard.tsx#L163) CSV 文件名为 `usage_${line ?? 'all'}_${range}d${weekly ? '_week' : ''}.csv`；
  2. 修正 [lib/channel.ts:50](file:///Users/chenjunjiang/workspace/feishu_pro/feishu_table/.claude/worktrees/usage-analytics-impl/usage_admin/lib/channel.ts#L50) 为 `candidate !== '' && timingSafeStringEqual(presented, candidate) && !hit`。
- **线上最终版真机复验时建议顺带确认的既有包外项**（与第二轮一致）：
  - 生产 Neon 库已实际执行 `idx_events_ts` 索引 DDL；
  - 线上实测 30/90 天切「按周」视图时，确认「已捕获错误率」卡片副标题与数据表格口径同随周粒度切换，且导出 CSV 文件名为 `usage_*_30d_week.csv` / `usage_*_7d.csv`。
