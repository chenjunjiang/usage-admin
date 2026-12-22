# 最终版线上快验（门控 3 评审放行条件核对清单）

- 日期：2026-12-22；站点：https://admin.snapdiff.app（部署 00f980f，线上资产 `index-BQ-xML84.js`）
- 方式：本地 Playwright（chromium-1254）真浏览器操作，凭据经 .env.local 读取（值未打印）；下载经 download 事件取 suggestedFilename
- 结果：**10/10 通过**（脚本 /tmp/ua-final-verify.mjs，断言输出如下）

| # | 断言 | 结果 | 实测值 |
|---|---|---|---|
| 1 | 登录进仪表盘（.tiles 出现） | PASS | — |
| 2 | 近 30 天出现时间粒度切换（按日/按周） | PASS | — |
| 3 | 切按周后事件总数瓦片副行含「按周桶聚合」 | PASS | 近 30 天 · 按周桶聚合 · 全部产品线 |
| 4 | 切按周后请求量卡副标题含「按周桶（日桶聚合）」 | PASS | 近 30 天 · 按周桶（日桶聚合） |
| 5 | 请求量表格行首列为周区间（口径随周粒度切换） | PASS | 2026-11-23~2026-11-29 |
| 6 | 周粒度导出文件名 = usage_all_30d_week.csv | PASS | usage_all_30d_week.csv |
| 7 | 切回按日后请求量卡副标题含「按日桶（Asia/Shanghai）」 | PASS | 近 30 天 · 按日桶（Asia/Shanghai） |
| 8 | 日粒度导出文件名 = usage_all_30d.csv | PASS | usage_all_30d.csv |
| 9 | 近 7 天不显示时间粒度切换 | PASS | — |
| 10 | 近 7 天导出文件名 = usage_all_7d.csv | PASS | usage_all_7d.csv |

- 错误率卡零流量终态（观察）：「已捕获错误 = ok=false（含 deadline、render 非法输入；不含被 kill/OOM）」+「暂无数据」——零流量断线口径正确
- 对应评审放行条件（gate3-r3-final-review 第三节）：线上实测 30/90 天切「按周」视图时卡片副标题与数据表格口径同随周粒度切换 ✓；导出 CSV 文件名 `usage_*_30d_week.csv` / `usage_*_7d.csv` ✓；`idx_events_ts` 生产库已应用（见 review-gate3-disposition 修复落地记录）✓
- 注：90 天视图与 30 天共用同一周/日切换实现（`range >= 30`），本轮以 30 天实测覆盖；90 天渲染此前线上复验已过（见 live-acceptance-20261222.md）
