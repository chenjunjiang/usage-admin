# admin 站点线上验收记录（tasks 3.2–3.5 浏览器复验）

- 日期：2026-12-22；站点：https://admin.snapdiff.app（Vercel Git 集成部署，构建 ad34567）
- 方式：本地 Playwright（chromium）真浏览器操作 + curl 直连 API；凭据经脚本读 .env.local（值未打印）
- 结果：**14/14 通过**（+Set-Cookie 精简重验 6 项全过）

## 断言清单

| # | 断言 | 结果 |
|---|---|---|
| 1 | 未登录显示登录视图，页面不含任何聚合标题/数值 | PASS |
| 2 | 登录响应 200；Set-Cookie `__Host-usage_admin_session=` + HttpOnly + Secure + SameSite=Strict + Path=/ + Max-Age=604800 | PASS |
| 3 | 登录后进入仪表盘；「全部」视图按线并发取数（6 次 stats，≥5）且均带 days/bucket/line | PASS |
| 4 | 瓦片四项渲染；零流量显示真实读数 0（错误率零流量为「—」口径一致） | PASS |
| 5 | 口径说明卡（双向偏差 12 条）+ 假名化「非匿名」边界标注 | PASS |
| 6 | 单选条码识别：匿名线专属空态（该线无主体维度 + 无档位维度） | PASS |
| 7 | 退出后回登录视图，无聚合数值残留 | PASS |
| 8 | 匿名 GET stats → `{"error":"unauthorized"}`（无数据泄漏） | PASS |
| 9 | 带 cookie 的 stats → 200 合法聚合（curves/distribution/subjects/limit_hits 键形齐全） | PASS |

## 截图（本目录）

- `01-login-anon.png` 未登录登录页（无数据泄漏）
- `02-dashboard.png` 仪表盘整体（加载期：瓦片「—」占位 + 「加载中」条）
- `03-scan-empty.png` 条码识别过滤（匿名线空态）
- `04-dashboard-loaded.png` 数据到位终态（瓦片 0/—/0/0；曲线全 0 平线 + 今日端点；错误率「暂无数据」）

## 已知观感项（不阻塞）

- 加载期 vol 曲线渲染全 0 平线，与「零流量=真实读数 0」的终态同形；区分线索=「加载中」状态条 + 瓦片「—」。后续可改为加载期图表区显示空态（P3，择机）。

## 部署通道备忘

本机 MonoProxy 链路当日对 api.vercel.com 新建连接失效率 60~70%（簇状，已排查非本机因素：
cmux 占 8118 仅 3 条连接/CONNECT 后断/明文同抖/ICMP 干净/上游连接数平稳），生产部署改走
**GitHub Git 集成**（github.com/chenjunjiang/usage-admin，SSH 推送 1 条连接全量传输，Vercel 云端构建）。
当日诊断与绕行决策详见会话记录；后续部署默认走 Git 通道，CLI 直连部署仅链路健康时使用。
