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

## 安全头复验（CSP 版，部署 1303c97；真机 Playwright + curl）

- 线上 6 头全部生效（curl -I 与浏览器导航双验）：CSP（`default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`）、HSTS（max-age=31536000; includeSubDomains）、nosniff、X-Frame-Options: DENY、Referrer-Policy: no-referrer、Permissions-Policy（camera/mic/geolocation 禁用）
- API 响应（401 匿名 stats）同样携带 CSP 头
- 真机功能复验：登录 → 瓦片渲染、图表 SVG 内联正常（CSP 未挡）、React 内联 style 生效（系列色 chip）——**CSP 未拦截任何业务资源**
- console 无 CSP 违规（无 "Refused to" 字样）；favicon 缺失 404 已顺手修复（index.html 声明 data: icon，a01fd85）
- 401 console error 为登录前会话门探测的预期状态码，非缺陷
- 实施插曲：部署后验证期间高频 curl 探测触发 Vercel 平台自动机器人质询（`x-vercel-mitigated: challenge`，项目 `attackChallengeMode` 未开启）——临时缓解数分钟后自动过期；**组 4 注意**：渲染服务 server-to-server 调 `/api/track` 在平台自动缓解期会被 403 拦，重试/退避设计须覆盖「403 challenge」瞬时拒绝，停报演练加此场景
- JS 资产 hash 说明：1303c97 仅改 tests/vercel.json，site/src 未动，云端 JS 产物与上一版同 hash（`index-BQ-xML84.js`）——版本确认依据=响应头生效+部署 API commit 实锤，非资产 hash

## 终验（favicon 版 a01fd85 上线后，12/12 全绿）

- 全部 12 项 PASS：6 安全头 + SPA 资产 + API 带头 + 登录渲染 + SVG + 内联 style + **console 完全干净**（favicon 404 已消、无 CSP 违规、401 为会话门预期）
- 至此所有自主可做项完成；待项目方授权：2.3 listing 文案、第二层提审、合并 master（合并后 Vercel Production Branch 切回）/推家族主仓/archive
