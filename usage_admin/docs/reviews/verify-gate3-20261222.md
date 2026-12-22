# Verification Report: add-usage-analytics-admin（门控 3 · 2026-12-22）

- verify 时点：组 1–3 完成并线上验收（14/14+导出三断言）；组 4/5/6/7 计划分期（依赖 2.3 审核门禁与提审授权）
- 证据源：OpenSpec 四件套（proposal/specs×2/design/tasks）、后端 86 例 + site 13 例全绿、
  线上真机验收（docs/evidence/live-acceptance-20261222.md）、时机 C 覆盖矩阵（28 Scenario）、
  契约测试 test:contract（门控 3 命令清单，三渲染仓+print_dock 拷贝校验和）

## Summary

| 维度 | 状态 |
|---|---|
| Completeness | 任务 12/27（8.1 本轮勾选）；ADDED requirements 11 条全部有第一层实现映射；组 4–8 共 15 项未完成（显式分期） |
| Correctness | Requirement 映射 11/11 符合意图；Scenario 语义覆盖 25/28 ✓，3 项归组 4/5（分期 WIP）；时机 C 两处 ⚠️ 已本轮补齐（hour 桶用例+真机导出断言） |
| Coherence | design D1–D5/D7 决策全部遵循（四件隔离/单 CTE/双通道/封闭 schema/工厂注入/sin1）；代码模式与家族一致（CJS、中文注释、集成零 Mock）；D6/D8 属分期范围 |

## Issues by Priority

### CRITICAL（archive 前必须完成——均为显式分期任务，非实施缺陷）

阻塞 archive（第一层范围）：
1. **2.2** ingest 生产冒烟收尾：测试行删除【需项目方授权】——冒烟四项已过，仅删行悬置；另注：当日核查 prod 近 7 天查无该行，删行前先定位其实际 env 归属
2. **2.3** listing 两段式文案提交（组 4/5 开工门禁）【需项目方授权】
3. **4.1–4.5** 三渲染仓插桩+真表端到端+停报演练+24h 试运行（依赖 2.3）
4. **5.1–5.2** print_dock beacon+浏览器实测（依赖 2.3）
5. **8.2** e2e 基线已建（docs/e2e-test-cases.md）；剩余 verify 收尾+独立 Review

不阻塞 archive（design D8/tasks 8.2 定义为 follow-up）：
6. **6.1** 首月对账（Vercel 30min 窗口限制，上线满月才有意义）
7. **7.1–7.4** 第二层捷径与提审【提审需项目方授权】

### WARNING

- 无新增。线上验收遗留观感项降级为 SUGGESTION。

### SUGGESTION（P3，择机）

1. 加载期 vol 曲线渲染全 0 平线，与零流量终态同形（区分线索=「加载中」条+瓦片「—」）
2. loading 中点击导出被守卫静默拦截，无用户反馈

## Spec Coverage 明细（11 ADDED requirements）

| Requirement | 实现映射 | 测试承载 |
|---|---|---|
| 事件摄取端点（封闭 schema） | api/track + lib/ingest/channel/store/config | track 16+ingest 28+channel 10 集成/单元 |
| 隐私红线 | ingest 剥离+库结构封闭 | 哨兵全字段/信息_schema 断言 |
| 渲染服务响应后上报 | **归组 4**（兄弟仓）；deadline 自愈 ingest 侧已实现 | 自愈四场景点名集成测试 |
| print_dock 匿名 beacon | 端点侧已实现；beacon 发送侧**归组 5** | track 浏览器通道集成 |
| 主体假名上报（第二层） | ingest 侧 tk→subject_hash 已实现；捷径侧**归组 7** | ingest subject 系列测试 |
| 计数口径 | site 口径卡 12 条 | 线上验收+组件渲染 |
| 存储与聚合查询 | lib/store + schema.sql + cron cleanup | stats 7+cleanup 3 集成 |
| 管理后台鉴权 | api/admin/login+logout + lib/login-guard/session | login 8 集成 + 线上真机 |
| 用量视图 | site Dashboard + api/admin/stats | 组件 13 + 线上真机 |
| 活跃主体视图 | site SubjectsCard + querySubjects | 组件 + 线上真机 |
| 数据导出 | site/csv.ts 纯构建器 | 组件断言 + 真机三断言 |

## Final Assessment

15 个 CRITICAL issue(s)（全部为显式分期任务：4 阻塞 archive，其余为授权悬置或 follow-up）。
Fix before archiving：完成组 2.2 删行（授权）、2.3 提交（授权）、组 4、组 5、8.2 独立 Review 后方可 archive。
门控 3 范围（第一层+admin）的验证与语义覆盖已完成，无实施缺陷项。
