# R6 · admin 原型清零复核第五轮（Gemini 4 Neon xhigh 单次调用）

- 日期：2026-12-22；送审包 `/tmp/usage-proto-r6/pack.md`
- 结果：**9 条新发现（3 P1 / 6 P2）**，逐条核实**全部属实**，全部修复。P0 连续第 4 轮为 0

## 处置表

| # | 级别 | 摘要 | 核实 | 处置 |
|---|---|---|---|---|
| 1 | P1 | 主体 last 用 h1%range 生成：窗口扩大日期反常倒退（违背 MAX(ts) 单调性）；触顶下 87% 事件来自今日却无主体显示今日活跃 | 属实 | back 改为每主体固定配置（qr/wm 两主体=0 今日），back<range 显隐过滤；时分固定值 |
| 2 | P1 | 演示场景 seg 混入生产粘性过滤栏（仅 aria-label 标注），三控件 1370px 折行破坏「过滤行单行」 | 属实 | demo-seg 移入 demo-strip 右侧并显式标注「原型场景」，物理隔离；实测 filterbar 无 demo |
| 3 | P1 | 「全部」视图档位空态标题「无档位维度」误导（qr/wm/cmp 有档位，只是键集不同不能合并） | 属实 | line===null → 「请选择单条产品线」+键集独立说明 |
| 4 | P2 | genHourly 种子碰撞（qr/print_dock 同 'r'、wm/cmp 同 'm'）曲线同形；errors 共用权重被拉平 | 属实 | 种子改整名哈希；错误分布独立微扰权重。实测 vol 1 天 5 path 5 形状全分离 |
| 5 | P2 | 孤立单点段仍产空 path + lastIdx 圆点与孤立点重叠双绘 | 属实（R5 修复残留） | path 循环跳过 length===1；dotted Set 去重 |
| 6 | P2 | 全 null 切片绕过空守卫 → 空白 0–1% 坐标网 | 属实 | 入口补全 null 判断（图表/表格统一空态） |
| 7 | P2 | tooltip 未复位 left 即测宽 + .row 未禁折行 → 右缘折行抖动 | 属实 | 两处 display block 后 left='0px'；.tt .row nowrap |
| 8 | P2 | limit-strip 双写显隐；登出漏复位 blind-strip/.data-card/dist-key-seg/state | 属实 | renderAll 只管盲区藏，tiles 为显隐单点（!hit 清文案）；登出完整复位 state/chartMode/过滤 UI |
| 9 | P2 | DESIGN.md「条尾数值」误列 WARN 救济（4 色只在折线图）；修订记录只到 R2 | 属实 | 救济列表修正；R1–R6 修订记录补齐 |

## 未能核实项 → 实跑
1. 5 槽色板：R3 已实跑两模式全过（脚本输出已引述于 round3 归档）；CVD 可分性由 validator 相邻对 PASS 承载
2. 亮暗/多视口：R4–R6 各轮针对性复验通过；完整矩阵归实现阶段
3. 键盘全走查/72 组切换：焦点保持与登出复位已实测；全矩阵归实现阶段组件测试
4. CSV/Intl 跨浏览器：归 3.4 验收
5. 上游对齐：同 R2–R5 结论
