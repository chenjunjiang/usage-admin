# R5 · admin 原型清零复核第四轮（Gemini 4 Neon xhigh 单次调用）

- 日期：2026-12-22；送审包 `/tmp/usage-proto-r5/pack.md`（88,483 字节）
- 结果：**7 条新发现（4 P1 / 3 P2）**，逐条核实**全部属实**，全部修复。P0 恒 0（第 3 轮起保持）
- 注：本轮出现一次打包脚本路径替换失误（pack 未生成即调 runner，FileNotFoundError）——修正脚本后重发；评审本体一次成功

## 处置表

| # | 级别 | 摘要 | 核实 | 处置 |
|---|---|---|---|---|
| 1 | P1 | null 断线后孤立单点段（seg.length===1）只产裸 M path，SVG 规范不渲染像素，图上消失而悬停/表格有值 | 属实 | 孤立段显式渲染带表面环圆点。实测 0 裸 M path |
| 2 | P1 | 端点 r=4+stroke2 描边内侵后可见色芯仅 6px <8px 规范 | 属实 | r=5+stroke2（色芯 8px+2px 环） |
| 3 | P1 | 退出清理不完整：瓦片/触顶文案/两图例/sub/lastRows 残留隐藏 DOM | 属实（R4 只清了四容器） | 全清单复位（瓦片 '—'、limit-strip 复位 hidden、文案清空、lastRows=[]）。实测登出后 t-total/t-err/t-subj='—'、图容器空 |
| 4 | P1 | 零流量切片 t-err 瓦片 0.0% 与曲线/表格「—」口径冲突 | 属实 | total===0 → '—' |
| 5 | P2 | 暗色 tooltip 阴影用 --ink-1 反转成亮灰光晕 | 属实 | 新增 --shadow 令牌（亮 0.14/暗 0.45 黑），三处主题块同步 |
| 6 | P2 | 时序 CSV 挂请求量卡却含 errors 列，错误率卡无导出入口/提示 | 属实 | 按钮文案改「导出时序 CSV（含错误数）」（数据同源，错误率卡不加重复按钮） |
| 7 | P2 | distCard 重复 if(!spec) 块（R3/R4 补丁叠加）+ !spec 分支未清 lastRows + 导出回调无守卫；seriesTable 首列缺 tabular-nums、滚动丢表头；legend 缺 wrap；login-card 固定宽；主体表缺横向滚动 | 属实 | 合并重复块+清 lastRows+导出回调守卫（无线/无档位/无数据即 return）；sticky thead+首列 tabular-nums；legend wrap；login-card max-width；主体表 overflow-x 包裹 |

## 未能核实项 → 实跑
1. 5 槽色板校验：R3 已实跑（两模式六项全过）；「magenta 与 st-critical 色盲混淆」validator 不查该对——scan 系列在界面恒有文字标签与图例承载（非色-alone），风险接受；正式实现如需可补跑 CVD 对照
2. 当前种子孤立单点：已实跑——normal+scan+1天 err 图 0 裸 M path、circles=1（端点）；修复后无论种子是否命中均可见
3. 亮暗/多视口/键盘全走查：针对性复验通过；完整矩阵归实现阶段
4. CSV/Intl 跨浏览器：同前，归 3.4 验收
5. 上游对齐：同 R2-R4 结论
