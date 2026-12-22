# R4 · admin 原型清零复核第三轮（Gemini 4 Neon xhigh 单次调用）

- 日期：2026-12-22；送审包 `/tmp/usage-proto-r4/pack.md`
- 结果：**8 条新发现（1 P0 / 4 P1 / 3 P2）**，逐条核实**全部属实**，全部修复

## 处置表

| # | 级别 | 摘要 | 核实 | 处置 |
|---|---|---|---|---|
| 1 | P0 | pre-layer2 下 tiles()/csv-btn 仍遍历 Object.keys(VOL) 含 scan；todayRow('scan') 未清零——1 天视图出现「总数<今日写入」矛盾 | 属实（R3 修了 slicePoints/renderAll 漏了这两处） | 两处改 activeLines()；todayRow 对 pre-layer2+scan 返回 {0,0}。实测：图例 4 线、1 天 total=440=today |
| 2 | P1 | distCard 开头无条件 seg.textContent='' 使 R3 的复用判断恒 false（死代码） | 属实（R3 加了判断没删清空——修补链失误） | 清空移入 !spec 分支；sameKeys 按序比对。实测切键后焦点保持在目标键 |
| 3 | P1 | .seg focus-visible 纯白内阴影在亮模式白底不可见（1:1） | 属实 | 默认 inset var(--accent)，仅选中态用 #fff |
| 4 | P1 | 瓦片 #t-subj 未滤零事件主体；合并产品线列在去零前拼接（误报跨线活跃） | 属实 | subjectsForRange 上游统一 filter(n>0)，瓦片/表格/产品线列三者同源 |
| 5 | P1 | DESIGN.md 正文仍写 4 槽/3 色 WARN（R3 只改了头部） | 属实 | 正文同步 5 槽与 4 色 WARN 清单 |
| 6 | P2 | .btn:disabled:hover 未限定 .primary | 属实 | 拆分两条规则 |
| 7 | P2 | 偏差徽章混指计数/错误率；deadline 条目缺「经补发自愈」主语 | 属实 | 条目加「计数：/错误率：/计数与错误率：」前缀；deadline 补全 tasks 3.3 原句 |
| 8 | P2 | 0 流量小时桶错误率折算 0.0% 混同零错误；退出残留 DOM；档位标签折行/数值未右对齐；缺 role/aria-label | 属实 | errSeries 零流量桶→null（SVG 断线+端点移位+悬停/表格显示「—」，实测凌晨桶出「—」）；退出清空动态容器与 who-name；标签 nowrap、数值右对齐；补 role=alert 与三处 role=group/aria-label |

## 未能核实项 → 实跑
1. 5 槽色板校验：R3 已实跑（两模式全过），报告在 round3 归档
2. 亮暗多视口/悬停遮挡：Playwright 复跑通过（768px 前轮已验）；1024/1440 归实现阶段
3. 全路径键盘走查：本轮针对性验证焦点保持（键切换/seg）通过；完整 72 组切换走查归实现阶段组件测试
4. CSV 跨浏览器/Intl 兼容：代码已就位，实机归 3.4 验收
5. 上游对齐：同 R2/R3 结论；「周视图独立切换」v1 不做（30/90 天日桶聚合已覆盖）
