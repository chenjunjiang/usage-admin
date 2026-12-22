# R2 · admin 原型清零复核（Gemini 4 Neon xhigh 单次调用）

- 日期：2026-12-22；送审包 `/tmp/usage-proto-r2/pack.md`（86,189 字节=R1 修复后源码+R1 报告与处置表）
- 结果：**13 条新发现（4 P0 / 7 P1 / 2 P2）**，其中 2 条为 R1 修复引入的回归；逐条核实**全部属实**，全部修复

## 处置表

| # | 级别 | 摘要 | 核实 | 处置 |
|---|---|---|---|---|
| 1 | P0 | dist-body 缺 .chartwrap → .tt 样式不命中、悬停抖动（R1 回归） | 属实 | #dist-body 加 class="chartwrap"；tooltip 补底缘钳制 |
| 2 | P0 | 触顶态 10,137 与「10000/10000 超限不落库」自相矛盾 | 属实（R1 修的是「条 vs 瓦片」却违背落库语义） | todayRow 钳制为恰 10000；文案改「超限请求被拒、不落库，曲线与计数仅含已落库事件」 |
| 3 | P0 | scan「本台不展示该线数据」把阶段性盲区说成永久；normal 态 scan 死分支 | 属实 | scan 造数（decode 演示线，第 5 槽品红）；三态呈现——pre-layer2 整页盲区（文案改「提审前无事件，上线后有请求量/错误率、档位与主体恒空」），normal/limit 正常展示+分卡空态 |
| 4 | P0 | 主体之和 > 线总事件数；DIST_SHAPE 占比和 1.007/1.005 | 属实（造数不守恒） | 主体=切片总量×覆盖率（qr 0.72/wm 0.55/cmp 0.62）最大余数拆分；档位=切片总量×占比最大余数拆分；浏览器实测 subjectSum 2001 ≤ totalTile 3381 |
| 5 | P1 | 触顶 SVG innerHTML+硬编码 #191919（暗色不可见、破 innerHTML 约定） | 属实 | 静态预置 SVG，stroke/fill=currentColor 继承 --ink-1 |
| 6 | P1 | .seg 选中态 --accent 白字 <4.5:1（R1 只修了 .btn.primary） | 属实 | 选中态背景改 --btn-bg（#1b64be，5.8:1） |
| 7 | P1 | yMax=5/10/50 刻度不等距（dec 阈值不覆盖） | 属实 | 等分动态化：首位 5/10→5 等分、其余→4 等分；dec 由步长决定 |
| 8 | P1 | 顶栏 admin 硬编码；error 口令不可发现；缺锁定态；登录页仍印实现细节 | 属实 | 顶栏随登录输入（who-name）；连错 3 次→演示锁定 5 秒（触发口令在 DESIGN.md 声明）；登录 hint 收敛为「会话 7 天+连续失败将临时锁定」 |
| 9 | P1 | range=1 时主体 last 全 08:00（back 恒 0 复用） | 属实 | 时分改由哈希低位独立派生（h2） |
| 10 | P1 | 「其余」按值排序插队 | 属实 | 排序比较器「其余」恒置底 |
| 11 | P1 | CSV 无演示标识；BOM 为不可见字面量 | 属实 | 文件名加 _demo；BOM 改显式 '﻿'（原字面量保留并显式化） |
| 12 | P2 | demo-strip 沿用 warning 黄点 | 属实 | .demo-strip .dot 改 --accent（中性信息点） |
| 13 | P2 | 空数据守卫（genHourly 除零路径/dist 假条/renderSeriesCard 空数组）；聚合键缺 subject_kind；死代码（chartMode.dist/fmtTick 传参/replace no-op）；seriesTable 缺 thead；单系列空 legend 未藏；chips 重建丢焦点；副标题印造数公式；边界句「持有包者」≠spec「持有 pepper 者」；DESIGN.md 导出范围漂移 | 属实（genHourly 除零实为无实害的 NaN 排序，防御性修复） | 全部修复：守卫三处+errors≤totals 钳制；聚合键 kind:hash；死代码清；thead 补；legend 单系列隐藏；chips/seg/键切换就地更新保焦点；副标题改「全量档位值直接标注（连续域含「其余」归并）」；边界句照 spec 原文；DESIGN.md 同步 |

## 未能核实项 → 实跑
- 色板校验：本地 validate_palette.js 已跑（亮/暗六项全过，亮模式 3 色 WARN→表格救济已实现）；脚本为 skill 自带，报告随 R1 归档说明
- 亮暗实机/多视口/交互零报错：Playwright 全路径复跑（锁定演示、触顶、scan 三态、主体守恒、dist 悬停样式、768px）——**0 console/pageerror**，8 张截图人工判读通过
- CSV 跨浏览器与 Intl 兼容：代码已显式 BOM+延迟释放；实机 Excel/Safari 验证归 3.4 实现阶段验收
- 上游对齐（err_kind 占比、各线日上限）：v1 stats API 无 err_kind 分项（偏差口径文字承载）；日上限演示值 10000 与 lib/config.ts prod 缺省一致
