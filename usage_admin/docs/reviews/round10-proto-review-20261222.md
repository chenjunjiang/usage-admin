# R10 · admin 原型清零复核第九轮（Gemini 4 Neon xhigh 单次调用）

- 日期：2026-12-22；送审包 `/tmp/usage-proto-r10/pack.md`
- 结果：**3 条（1 P0 / 2 P2）**，全部属实并修复；P0 中断 5 轮后再现——**R9 修复引入的回归**（`.map(lastStamp)` 先于 `.filter(n>0)`，`lastBack=Infinity` → `RangeError` 整页崩）。评审方首次附「上轮修复核验」并明确点名「未安全闭环」
- 注：这是修补链第 8 个回归实例；本轮修复双保险（filter 前置 + lastStamp 有限性防御守卫）

## 处置表

| # | 级别 | 摘要 | 核实 | 处置 |
|---|---|---|---|---|
| 1 | P0 | subjectsForRange map 先于 filter：零分摊主体（n=0, lastBack=Infinity）传入 lastStamp → dayLabel(Infinity) → RangeError 整页渲染中断（R9 回归） | 属实 | filter(n>0) 前置到 map 之前；lastStamp 入口 Number.isFinite(back) 防御守卫（双保险）。回归链路复跑全绿 |
| 2 | P2 | 「qr 触顶」在非 qr 过滤下零反馈（死按钮观感） | 属实 | demo-strip 行内提示（红字：「当前过滤不含二维码捷径——切回全部或二维码捷径可见触顶态」），不惊扰用户过滤选择 |
| 3 | P2 | DESIGN 修订记录停于 R6；断崖注释「全天可见」应为 01:00–23:59（00 时仅单桶，物理限制） | 属实 | 修订记录补 R7–R10；注释与 DESIGN 同步修正时段表述；data-theme 钩子补记 |

## 未能核实项 → 实跑
1. 色板：R3 实跑结论维持；「aqua/magenta 亮度差 <0.001」不影响 CVD 判定（ΔE 由色度空间计算，validator 相邻对全 PASS 为准）
2. 亮暗/多视口/键盘：各轮针对性复验通过；完整矩阵归实现阶段（3.5）
3. CSV/凌晨 ICU：h23+兜底+本轮防御守卫；实机归 3.4
4. 上游对齐：同 R8 结论
