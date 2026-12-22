# usage_admin · snapdiff 用量埋点与管理后台

产品形态: B端
项目阶段: 0→1（2026-12-21 立项；首个 change `add-usage-analytics-admin` 规划中）

## §1 项目概述

snapdiff 全家共用的使用量埋点管道 + 管理后台：为已上架产品线（qr / wm / cmp 渲染服务、print_dock，split_merge 预留）提供事件摄取端点、存储与管理站点（`admin.snapdiff.app`），回答「最近有没有人用 / 哪些租户在用 / 用量趋势」。目录归属规则见根 [CLAUDE.md](../CLAUDE.md)：管道/存储/后台归本仓库，各产品仓库只做 ≤2 文件的插桩小改（不建 openspec）。技术栈在 design.md ADR 定稿后回填本文件。

## §2 快速命令

（随实现补齐：dev / test / typecheck / deploy；本节先占位）

## §3 后端架构

（随 design 定稿补齐：ingest 端点、聚合查询、存储访问层、鉴权中间件的包结构树）

## §4 前端架构

（admin 站点；随 design 定稿补齐：技术栈、路由、组件规范）

## §5 关键约定

- **隐私红线**：事件不落内容原文（qr 的 `data`、wm 的源图签名 `tmp_url` 一律不存），只记参数形状/档位 + 时间戳 + product_line + 成败 + 受控枚举错误类别 + 主体假名哈希（无内容哈希字段，design D4 v2.9）；口径与已上架 listing 必填的隐私协议/合规自检清单一致
- **两层落地**：第一层零审核（渲染服务插桩 + print_dock beacon + ingest + 存储 + admin，Vercel 部署即生效）；第二层随下一轮捷径提审（渲染 URL 带 `tk=hash(tenantKey)`、识别捷径匿名 beacon）——提审动作需项目方授权，不自动执行
- **多产品线共用**：事件 schema 含 `product_line`（qr/wm/cmp/print_dock/split_merge 预留）；split_merge 的 usage_metered 口径（读写行数/CPU 时间等）保留在其 PRD，本仓库只预留字段形状，不碰其实现
- **已知偏差（验收口径）**：渲染 URL 24h immutable 边缘缓存吞掉同参数重复渲染 → 计数偏保守（趋势/有无使用有效，精确计数低估）；识别捷径第一层不可见；Vercel Hobby 平台 metrics/runtime 日志仅 30 分钟窗口（自建管道的动机）
- **部署与可达性**：Vercel GUMU Hobby 团队新项目；**存储复用家族 Neon 实例（usage_admin 独立库+专用角色，项目方 2026-12-22 拍板；Neon Free 计量为账号级 100 CU-hr/月，共享池已入 Risks）**；域名 `admin.snapdiff.app`，绑定后照抄项目专属 CNAME（统一 `8b5fe152724480f1.vercel-dns-017.com`），发链接前断代理直连验证；Hobby 无部署保护，admin 必须自建鉴权，公开公网不得裸奔
- **中文约定**：注释/commit/文档规范中文；测试零跳过零 Mock（原则 6/7）
- **新界面**：admin 站点实现前先出可交互 HTML 原型确认（原则 10，B端视觉基线）

## §6 本地开发及验证流程

（随实现补齐：改 → 构建 → 启动 → curl 验证闭环）

## §7 质量检查

（随实现补齐：测试命令、覆盖率、报告位置；真实依赖零跳过）

## §8 参考项目约定

（暂无）

## §9 文档导航

- [../CLAUDE.md](../CLAUDE.md) — 家族根：目录索引、项目归属规则、跨产品共性约定
- [../CONTEXT.md](../CONTEXT.md) — 家族历史与已验证结论（faas.md context 字段表、新版开发者中心提审通道、CNAME 实测等）
- `openspec/changes/add-usage-analytics-admin/` — 首个 change：proposal / specs / design / tasks
