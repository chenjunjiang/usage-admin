# usage_admin · snapdiff 用量埋点与管理后台

产品形态: B端
项目阶段: 0→1（2026-12-21 立项；首个 change `add-usage-analytics-admin` 规划中）

## §1 项目概述

snapdiff 全家共用的使用量埋点管道 + 管理后台：为已上架产品线（qr / wm / cmp 渲染服务、print_dock，split_merge 预留）提供事件摄取端点、存储与管理站点（`admin.snapdiff.app`），回答「最近有没有人用 / 哪些租户在用 / 用量趋势」。目录归属规则见根 [CLAUDE.md](../CLAUDE.md)：管道/存储/后台归本仓库，各产品仓库只做 ≤2 文件的插桩小改（不建 openspec）。技术栈在 design.md ADR 定稿后回填本文件。

## §2 快速命令

```bash
cd usage_admin
npm install                # 装依赖
npm test                   # vitest 全量（单元 + 集成连真实 Neon 测试分支，85 例零跳过）
npm run test:contract      # 契约套件：权威 schema-constants 快照 + 兄弟仓拷贝校验和（须在家族 monorepo 检出下跑）
npm run typecheck          # tsc --noEmit
npm run provision:db -- <storage.env 路径>   # 复用家族 Neon：建 usage_admin(/_test) 库 + 专用角色 + 全实例 REVOKE PUBLIC CONNECT，写 .env.local（值绝不打印）
npm run init:testdb        # 测试库 schema + contract_marker 契约标记表（独立于生产供给路径，严禁触生产）

cd site
npm test                   # 组件测试（jsdom，13 例；vi.mock 网络边界）
npm run typecheck          # site TS 检查
npm run build              # SPA 生产构建（产物 site/dist）
```

集成环境：`.env.local`（provision 生成，gitignored）；`contract_marker` 缺失时集成测试直接失败（不跳过）。

## §3 后端架构

- `api/track.ts` — ingest 端点：双通道判定（`lib/channel.ts`：有 Authorization 即令牌通道/令牌即线身份）→ 封闭 schema 校验（`lib/ingest.ts`）→ 单 CTE 落库（`lib/store.ts`：递增/判限/插入一条语句，deadline 自愈 DO UPDATE 谓词与 spec 逐字一致）
- `api/admin/stats.ts` — 聚合查询（会话守门 `lib/session.ts` HMAC cookie；工厂模式可注入测试库连接）
- `api/admin/login.ts` + `api/admin/logout.ts` — 登录会话（tasks 3.2）：`__Host-` Cookie（HttpOnly+Secure+SameSite=Strict+7 天）；`lib/login-guard.ts` 失败锁定落库（IP 哈希×账号 5 次/10 分钟 + 全局 20 次/小时→冷却 30 分钟；应急解锁=清理窗口内失败行）；启动校验密码 ≥20 位；Origin 同源白名单（localhost 需 `ALLOW_LOCALHOST_ORIGIN=1`）
- `api/cron/cleanup.ts` — 保留期清理（CRON_SECRET Bearer 常量时间比对；92 天/24h 上海日对齐）
- `lib/` — db（Neon HTTP 驱动，连接串仅存 env）/ channel / ingest / store / session / config（按线日上限）/ schema-constants（**权威 JSON** + TS 包装，兄弟仓字节一致全量拷贝）
- `schema.sql` — events / counters / login_failures；测试库 contract_marker **不**在此文件（scripts/init-test-db.mjs 专管）

## §4 前端架构

- `site/` — Vite+React SPA（tasks 3.3/3.4/3.5）：`App.tsx` 会话门（加载时轻量 stats 探测鉴权态）→ `Login.tsx`（真实 `/api/admin/login`，423 锁定倒计时/401 统一文案）→ `Dashboard.tsx`（过滤行→按线并行取数→瓦片/曲线/档位/主体/触顶条/口径/CSV）
- **取数口径**：「全部」视图按线并行 5 次 `/api/admin/stats?line=` 调用（不偏移既有 API 契约满足 spec「各产品线」曲线）；**桶补零**（API 只返回有事件桶；零流量=真实读数 0 画平线，错误率零流量桶=null 断线显「—」）；`fill.ts` 承担 Asia/Shanghai 切日/切时与 pg text 时间戳跨浏览器解析
- **原型移植**：`charts.tsx`（十字线吸附+全系列 tooltip/表格救济视图/断线+孤立单点圆点/等距刻度）、`cards.tsx`（档位键切换+「其余」置底、subject_kind 分节）、`csv.ts`（RFC 4180+BOM；构建器纯函数，`selectDist` 单点保证导出=屏上）；视觉令牌 `tokens.css` 与原型同一套（亮暗双模式已过色板校验）
- **部署**：Vercel Git 集成（github.com/chenjunjiang/usage-admin 私有仓，SSH 推送；分支 `usage-analytics-impl` 为 Production Branch，合并 master 后切回）；登录凭据 3 键（USAGE_ADMIN_USER/PASSWORD/SESSION_SECRET）在 Vercel Production，本地值在 `.env.local`。本机 api.vercel.com 链路抖动期 CLI 直连部署会失败——默认走 Git 通道（2026-12-22 排查记录见 docs/evidence/live-acceptance-20261222.md）

## §5 关键约定

- **隐私红线**：事件不落内容原文（qr 的 `data`、wm 的源图签名 `tmp_url` 一律不存），只记参数形状/档位 + 时间戳 + product_line + 成败 + 受控枚举错误类别 + 主体假名哈希（无内容哈希字段，design D4 v2.9）；口径与已上架 listing 必填的隐私协议/合规自检清单一致
- **两层落地**：第一层零审核（渲染服务插桩 + print_dock beacon + ingest + 存储 + admin，Vercel 部署即生效）；第二层随下一轮捷径提审（渲染 URL 带 `tk=hash(tenantKey)`、识别捷径匿名 beacon）——提审动作需项目方授权，不自动执行
- **多产品线共用**：事件 schema 含 `product_line`（qr/wm/cmp/print_dock/split_merge 预留）；split_merge 的 usage_metered 口径（读写行数/CPU 时间等）保留在其 PRD，本仓库只预留字段形状，不碰其实现
- **已知偏差（验收口径）**：渲染 URL 24h immutable 边缘缓存吞掉同参数重复渲染 → 计数偏保守（趋势/有无使用有效，精确计数低估）；识别捷径第一层不可见；Vercel Hobby 平台 metrics/runtime 日志仅 30 分钟窗口（自建管道的动机）
- **部署与可达性**：Vercel GUMU Hobby 团队新项目；**存储复用家族 Neon 实例（usage_admin 独立库+专用角色，项目方 2026-12-22 拍板；Neon Free 计量为账号级 100 CU-hr/月，共享池已入 Risks）**；域名 `admin.snapdiff.app`，绑定后照抄项目专属 CNAME（统一 `8b5fe152724480f1.vercel-dns-017.com`），发链接前断代理直连验证；Hobby 无部署保护，admin 必须自建鉴权，公开公网不得裸奔
- **中文约定**：注释/commit/文档规范中文；测试零跳过零 Mock（原则 6/7）
- **新界面**：admin 站点实现前先出可交互 HTML 原型确认（原则 10，B端视觉基线）

## §6 本地开发及验证流程

改 `lib/` `api/` → `npm run typecheck` → `npm test`（集成部分自动连 `.env.local` 指向的 usage_admin_test；环境守卫：未设置或指向非测试库直接失败不回退）→ 动了 `lib/schema-constants.json` 则同轮 `npm run test:contract`（兄弟仓拷贝校验和）；改 `site/src` → `cd site && npm run typecheck && npm test && npm run build`

## §7 质量检查

- `npm test` 全量 85 例（单元 52 + 集成 33）零跳过零 Mock；集成连真实 Neon 测试分支（`contract_marker` 肯定式守卫），测试前后 `cleanTestDb` 清残留（原则 7）；`site` 组件测试 13 例（mock 网络边界——组件层惯例，后端行为由真库集成覆盖）
- 隐私哨兵测试：`data`/`src`/`text` 哨兵断言库内全字段与错误响应均无该串；`information_schema` 断言 events 表结构封闭、无任何请求头类列
- deadline 自愈三场景点名测试：重试不自翻 / 跨线不改写 / 跨环境不改写（+ 自愈正例）
- 集成文件间串行（`fileParallelism: false`——共享有状态测试分支，防清库互踩）

## §8 参考项目约定

（暂无）

## §9 文档导航

- [../CLAUDE.md](../CLAUDE.md) — 家族根：目录索引、项目归属规则、跨产品共性约定
- [../CONTEXT.md](../CONTEXT.md) — 家族历史与已验证结论（faas.md context 字段表、新版开发者中心提审通道、CNAME 实测等）
- `openspec/changes/add-usage-analytics-admin/` — 首个 change：proposal / specs / design / tasks
