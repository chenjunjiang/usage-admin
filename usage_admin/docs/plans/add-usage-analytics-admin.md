# 实施计划：add-usage-analytics-admin

> 计划唯一路径（workflow-guide §68 约定）。上游：四件套 v2.8（十轮跨模型评审，第十轮「清零确认：0 P0 / 0 P1」，报告 `../docs/reviews/round10-clearance-20261221.md`）；门控 1A 通过（openspec validate + check_spec_lint --no-prd，0 违规）。
> 覆盖矩阵锚点约定：本计划「批次 X」小节标题与 tasks.md 条目一一对应，作为门控 1B 时机 A 矩阵的 plan_anchor。

## 0. 仓库与分支策略

- 全部涉改仓库同属 feishu_table 单仓（usage_admin、qr-render-api、wm-render-api、compress-render-api、feishu_print_dock、四个捷径目录）
- 实施在**独立 worktree 分支**闭环（家族大任务约定；split_merge M0.8 同款），分支名 `usage-analytics-impl`；合并/推送/归档先获项目方授权
- 跨仓插桩按归属规则（家族根 CLAUDE.md 规则 3）：各仓独立提交（≤2 个业务源码模块），本仓 change 统筹索引

## 1. 批次 A：usage_admin 骨架与存储（tasks 组 1）

对应 Requirement：`事件摄取端点（封闭 schema）`、`隐私红线（不落原文及其可还原衍生物）`、`存储与聚合查询`、`保留期清理`（见 spec usage-telemetry）。

1. npm 初始化（TS + vitest + `@vercel/node` + `@neondatabase/serverless`）＋目录 `api/ lib/ site/`
2. 独立 Neon 项目（Marketplace；**先核 OQ ⑥ 计量层级**）＋ `schema.sql`（events / counters / login_failures，design D4 v2.8）＋ **测试库标记表初始化脚本（独立于生产 schema.sql）**＋ `.env.example`
3. ingest `/api/track`：双通道＋整事件封闭 schema＋哨兵值隐私测试＋**deadline 自愈谓词三 Scenario 测试（不自翻/跨线/跨 env）**
4. 聚合 `/api/admin/stats` ＋ `test:contract` 套件（权威快照硬断言）
5. 保留期清理 `/api/cron/cleanup`（CRON_SECRET）

**验证门 A**：`npx vitest run` 全绿（哨兵语义断言、集成测试连本地 ingest + 测试分支）；curl 冒烟本地 ingest；`openspec validate`。

## 2. 批次 B：项目创建、域名、ingest 冒烟与合规门禁（tasks 组 2）

1. Vercel 项目 `usage-admin`（函数区 sin1）＋ `admin.snapdiff.app` CNAME＋断代理直连 200＋env 核对〔**Preview：无生产 DATABASE_URL、无 ingest 令牌、`ALLOW_LOCALHOST_ORIGIN` 未设**〕
2. ingest 生产冒烟（测试令牌哨兵→env=test 落行→复核→删行【生产删行需项目方授权】）
3. listing 合规文案两段式（含 print_dock 边栏插件 listing）——**【需项目方授权提交；审核通过且线上可见 = 批次 D/E 开工门禁】**

**验证门 B**：直连 200 截图/输出存档；哨兵复查无原文；门禁状态记录在案。

## 3. 批次 C [P]：admin 站点（tasks 组 3；依赖批次 A、B 的 2.1/2.2，不依赖 2.3）

对应 Requirement：`管理后台鉴权`、`用量视图`、`活跃主体视图`、`数据导出`（spec usage-admin）。

1. HTML 原型（登录/总览/过滤/档位分布/活跃主体空态/导出/口径说明）——**用户确认后定稿（原则 10）**
2. 登录会话（高熵密码启动校验、`__Host-` cookie、落库锁定+全局冷却+应急解锁、Origin 校验）
3. 总览视图（90 天上限、双向偏差口径说明）＋过滤/档位分布/活跃主体/CSV 导出
4. 组件测试（过滤/空态/导出一致性/未登录拒显）

**验证门 C**：组件测试全绿＋浏览器实测登录→视图→导出（抓包与 DOM 证据，原则 10）。

## 4. 批次 D：渲染服务插桩（tasks 组 4；门禁=2.3 审核通过；先 qr 单线，通过后 wm/cmp [P]）

对应 Requirement：`渲染服务响应后上报（第一层；看门狗全路径取消与误记自愈）`、`隐私红线` 渲染侧条款。

1. qr：`lib/telemetry.ts`（waitUntil＋看门狗 −8s＋once 限定＋deadline 补发＋event_id＋params 归一化＋tk 三态＋X-Event-Id＋开关）＋**全量拷贝权威 schema-constants.json**＋单测（四路径 fake timers、哨兵、归一化、补发）＋**首验 waitUntil 在 `@vercel/node` 生效**（退化 `res.on('finish')` 备用）
2. qr 部署＋生产 env＋**部署前函数时长基线**＋真表端到端（低峰＋X-Event-Id+ts 定位，删行需授权）
3. **停报演练**（off＋重新部署→断言无新事件→恢复）
4. **qr 24h 试运行**（库侧 err_kind 分布＋时长增量 ≤ 上报耗时＋CLI 30 分钟窗口对账）
5. [P] wm/cmp 同构＋各自真表端到端（text/src 哨兵重点；cmp 破缓存用新 tmp_url 或 nonce）

**验证门 D**：每仓单测全绿；4.4 试运行判定全过；`USAGE_TELEMETRY=off` 演练通过；events 表抽查无原文。

## 5. 批次 E：print_dock beacon（tasks 组 5；门禁同上）

1. beacon 模块（visit＋三关键功能；字段白名单；无 subject_hash/URL/referrer）＋**全量拷贝权威快照（print_dock 仅消费枚举与格式）**＋组件测试
2. 浏览器实测→按 event_id 定位删行【授权】

**验证门 E**：组件测试绿；实测事件落库；直连复核。

## 6. 批次 F：月度对账建立（tasks 组 6）

对账清单落 `docs/`（Vercel 用量页 vs 库行数；无项目级粒度则降级全团队口径）。

## 7. 批次 G：第二层租户粒度（tasks 组 7；随下一轮提审，提审需授权）

1. 三写图捷径 `tk=SHA-256(pepper+tenantKey)` 16hex＋各仓快照拷贝＋格式对齐单测
2. [P] scan beacon（令牌通道＋addDomainList 声明＋实测外联）＋四项单测
3. 四包真表验证＋打包＋**7.3 统一更新 `test:contract` 清单纳入四捷径仓**＋识别主流程多租户多 host 回归
4. 【需项目方授权】两步发布法提审

## 8. 批次 H：签退（tasks 组 8）

CLAUDE.md 回填→`docs/e2e-test-cases.md` 基线→全量测试绿→门控 2（QA＋junit＋覆盖率，命令见 gate-commands.md）→门控 3 `/opsx:verify`→独立 Review→授权 archive。**门控 3 范围=第一层+admin**（第二层提审与首月对账不阻塞 archive）；`test:contract` 按当期清单执行。

## 9. 授权点清单（实施中需项目方逐项点头）

| # | 事项 | 时机 |
|---|---|---|
| 1 | listing 合规文案提交（编辑已有 listing，触发审核） | 批次 B |
| 2 | 生产库删测试行（2.2/4.2/5.2） | 各批验证时 |
| 3 | 第二层捷径包提审（两步发布法） | 批次 G |
| 4 | 合并 master / push / archive | 批次 H |

## 10. 回滚

- 渲染服务 `USAGE_TELEMETRY=off`＋重新部署（4.3 演练实证）；ingest/admin 独立下线不影响产品线；数据库仅追加与保留期滚动删除
