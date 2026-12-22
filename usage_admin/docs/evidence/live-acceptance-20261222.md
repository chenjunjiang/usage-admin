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

## 复验与修复（同日晚，Root Directory 修正后）

生产域名一度 404：Git 集成构建跑在 GitHub 仓库根（读不到 `usage_admin/vercel.json`）产出空部署。
经 Vercel API PATCH `rootDirectory=usage_admin`（一次 200 回读确认）+ 空提交触发重建后恢复。

真机复验抓出并修复 3 个真 bug（组件测试不可替代浏览器复验的实证）：

| # | 缺陷 | 根因 | 修复 |
|---|---|---|---|
| 1 | 域名 404 | Git 构建目录错位（仓库根无 index.html/package.json） | rootDirectory=usage_admin（da6f237 生效） |
| 2 | CSV 导出点击无下载 | detached `<a>` + blob URL，新版 Chromium 不触发下载 | a 入 DOM 再 click（b299c8c） |
| 3 | 「登录中…」永久卡死 | fetch 无超时，链路抖动下挂起 busy 不复位 | 三处 fetch 加 AbortSignal.timeout(30s)（d582b99） |

另有验证器自身缺陷一并修正：`.querySelector('.tiles .value')?.textContent !== '—'` 在元素不存在时
恒真（假等待），掩盖上述缺陷——已改为「先等元素存在，再等值变化」。

复验结果：14/14 + Set-Cookie 全属性 + **真机导出三断言全过**
（全部视图表头五线齐全；wm 过滤后仅 wm 列；文件名随过滤 usage_all_7d.csv / usage_wm_7d.csv；
wm 无主体时主体导出按钮隐藏=守卫生效）。

遗留观感项（P3）：加载中点击导出被守卫静默拦截（无反馈）；加载期 vol 平线与零流量终态同形。
