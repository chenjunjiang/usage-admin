# usage_admin · e2e 对账基线（tasks 8.2）

> B端合并后 e2e 对账要求（全局 CLAUDE.md 原则 11）：每次合并 master 后按本清单跑完整 e2e，全通过才 push。
> 基线建立于 2026-12-22（change add-usage-analytics-admin 组 1–3 完成；首版场景来源=当日线上真机验收）。
> 运行环境：生产 admin.snapdiff.app（Git 通道部署）+ 真实 Neon 生产库只读聚合 + 测试库集成。

## E2E 场景清单（v1 · 第一层 + admin）

| # | 场景 | 步骤 | 断言 | 备注 |
|---|---|---|---|---|
| E1 | 匿名访问拒显 | 无 cookie 打开 `/` 与 `GET /api/admin/stats?days=1` | 登录视图渲染；API 401 JSON 且无事件字段/聚合数值 | 线上已验 |
| E2 | 登录成功 | 表单提交正确凭据 | 200；`Set-Cookie` = `__Host-usage_admin_session=` + HttpOnly + Secure + SameSite=Strict + Path=/ + Max-Age=604800；进入仪表盘 | 线上已验 |
| E3 | 登录错误统一文案 | 错误密码 | 401 `invalid_credentials`，不透露用户名/密码哪个错 | 线上已验（真机+集成） |
| E4 | 失败锁定 | 同 IP 假名 × 账号连续 5 次错误后第 6 次（正确凭据） | 423 `locked` + Retry-After；窗口（10min）过期后放行 | 集成测试覆盖；线上不做破坏性验证 |
| E5 | 全局冷却 | 1h 内 20 次失败（多 IP 假名） | 全来源 423；冷却 30min；应急解锁=清窗口内失败行 | 集成测试覆盖 |
| E6 | 仪表盘渲染 | 登录后「全部」视图 | 四瓦片（零流量=0 读数、错误率零流量「—」）、双曲线、图例五线、档位/主体/口径三卡 | 线上已验（截图存 docs/evidence/） |
| E7 | 按线并发取数 | 「全部」视图 | `/api/admin/stats?line=` ×5 并行，均带 days/bucket/line | 线上已验（count=6 含 probe） |
| E8 | 产品线过滤 | 单选 wm / scan | 数据随线切换；wm 空态「暂无活跃主体/当前窗口无档位数据」；scan 专属空态「该线无主体维度/无档位维度」 | 线上已验 |
| E9 | 时序 CSV 导出 | 点「导出时序 CSV（含错误数）」（全部 + wm 过滤） | 下载触发；全部视图表头含五线各 total/errors；过滤后仅该线列；文件名随过滤 | 线上已验（真机三断言） |
| E10 | 导出守卫 | wm 无主体时看主体导出按钮 | 按钮隐藏，点击不产出文件 | 线上已验 |
| E11 | 口径呈现 | 打开双向偏差口径卡 | 12 条偏差清单 + 非计费声明 + 假名「非匿名」边界句 | 线上已验 |
| E12 | 退出登出 | 点「退出」 | 回登录视图；页面无聚合数值残留 | 线上已验 |
| E13 | ingest 冒烟（自检专用） | 生产测试令牌哨兵事件 POST `/api/track` | events 表 env=test 落行、哨兵全字段复查、计数器递增、429 边界 | **测试行删除需项目方授权**（tasks 2.2） |
| E14 | 保留期清理 | cron `CRON_SECRET` | 92 天上海日滚动删除、login_failures 24h、未授权 401 | 集成测试覆盖；cron 线上由 Vercel 触发 |
| E15 | 渲染仓上报链路 | qr/wm/cmp 渲染 → waitUntil 上报 → 看门狗 → deadline 自愈 | 归组 4（兄弟仓插桩），未实施 | 分期 |
| E16 | beacon 链路 | print_dock visit → events 落库 | 归组 5（print_dock 插桩），未实施 | 分期 |
| E17 | 捷径第二层 | tk 附加 / scan beacon | 归组 7（提审后），未实施 | 分期 |

## 合并后对账程序

1. `cd usage_admin && npm run typecheck && npm test`（86 例全绿，零跳过）
2. `cd site && npm run typecheck && npm test && npm run build`（13 例 + 构建通过）
3. 线上：E1–E12 + E13 授权后（Playwright 真机，凭据经 `.env.local`，值不打印；截图与记录追加 `docs/evidence/`）
4. 任一失败：修复后重跑全量，不带病 push（原则 6/11）
