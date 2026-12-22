# R7 · admin 原型清零复核第六轮（Gemini 4 Neon xhigh 单次调用）

- 日期：2026-12-22；送审包 `/tmp/usage-proto-r7/pack.md`
- 结果：**9 条新发现（4 P1 / 5 P2）**，逐条核实**全部属实**，全部修复。P0 连续第 5 轮为 0
- 注：本轮修复中我们自己又撞出一个回归（1 天视图小时截断用 `Intl.format()` 取时——输出「13时」带字面后缀，`Number()` 得 NaN → 0 桶 → 误显「暂无数据」），已改 `formatToParts` 取数值 + 兜底全天，探针实测恢复（这正是历轮「未能核实项 3：Intl 兼容性」的实例命中）

## 处置表

| # | 级别 | 摘要 | 核实 | 处置 |
|---|---|---|---|---|
| 1 | P1 | 触顶下 1 天→7 天主体事件数倒退；停用主体（back=4）分得今日触顶流量 | 属实（R6 固定 back 后 pool 仍按窗口重算） | 主体造数改**按日拆分再累加**：每主体只在 back≤daysAgo 的日子分摊当日 coverage 池——窗口扩大只增日子，n 单调不减；停用日不分摊。实测 1 天 [4405,2795] ≤ 7 天 [4972,3155,87] |
| 2 | P1 | cmp 无 back=0 主体 → 1 天+cmp 空表误报「提审后积累」；空态文案硬编码 | 属实 | cmp 补 back=0 主体；空态文案区分（非 pre-layer2=「当前时间范围内无活跃主体」，仅 pre-layer2=提审提示） |
| 3 | P1 | limit-strip 双写没修净：renderAll `toggle('hidden', blind)` 非盲区时先取消隐藏再被 tiles 盖回；blind 提前返回未清文案 | 属实（R6 写反） | 非盲区完全不碰该条（tiles 单点）；blind 分支独占 add hidden+清文案 |
| 4 | P1 | 今日主体 last 硬编码 08:41：凌晨打开落入未来；三主体同分钟 | 属实 | lastStamp：back=0 按当前上海时刻向下钳制+主体间错开；back>0 固定历史时刻 |
| 5 | P2 | genHourly 错误钳制余量未回补（破坏当日守恒）；触顶 1 天铺满 24h 无断崖 | 属实 | 回补循环（钳制余量分给尚有余量小时）；limit+qr 权重截断至 0–17 时（18 时起 0，断崖形态） |
| 6 | P2 | 登出漏清 distCard.key（跨会话残留档位键） | 属实 | 登出置 null。实测再登录 qr 恢复默认 type |
| 7 | P2 | 全 null 切片下图例盒/视图切换控件残留 | 属实 | legendFor 与两处 viewtoggle 加 hasData 判定同步隐藏 |
| 8 | P2 | 主体视图无导出入口，与 spec「任一视图导出」缺口 | 属实 | 补主体 CSV（kind/hash/产品线/n/last，RFC4180+_demo+BOM）；DESIGN 待拍板项 4 收敛 |
| 9 | P2 | dayLabel 依赖 zh-CN 斜杠输出 + last 字典序比较耦合；口径徽章用系列蓝/告警黄+裸箭头；.btn.primary:hover 特异性压过 disabled | 属实 | dayLabel 改 formatToParts 定长拼接（字典序随之安全）；.dir 中性底色+aria-label/title；hover 改 :not(:disabled) 并补 filter:none |

## 未能核实项 → 实跑
1. 色板：R3 实跑结论维持（validator 相邻对 CVD 全过）；「magenta vs st-critical」界面恒有文字标签承载，风险接受
2. 亮暗/多视口：R4–R7 各轮针对性复验通过；完整矩阵归实现阶段
3. Intl 兼容：本轮 #注记 的「13时」事故即此项实例——已改 formatToParts（这是比任何静态评审都硬的实测）
4. CSV 跨浏览器：归 3.4 验收
5. 上游对齐：同 R2–R6 结论
