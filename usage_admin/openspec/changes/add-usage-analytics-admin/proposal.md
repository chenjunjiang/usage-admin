# Proposal

> v2.9（2026-12-22）：十轮跨模型评审清零（「清零确认：0 P0 / 0 P1」）+ 项目方拍板存储复用家族 Neon 实例（2026-12-22）。十轮处置表见 `docs/reviews/round{1..9}-dispositions-20261221.md`。

## Why

已上架的四条产品线（二维码/水印/压缩捷径、print_dock）全线零埋点，Vercel Hobby 平台侧的可查窗口——metrics 30 分钟（CLI 实测）、runtime 日志 1 小时、Observability 回看 12 小时（官方文档）——均无法回答「最近有没有人用、哪些租户在用、用量趋势」。管理后台与用量统计是 B端 体系的标配部件；split_merge 将来经其自有服务端转发**运营统计副本**复用本管道，其限额与计量（usage_metered）以自有库为准、不以本管道为依据。

## What Changes

- 新建 usage_admin 系统（本仓库）：事件摄取端点（ingest，整事件封闭 schema 校验+越界值剥离）+ **独立 Neon Postgres 项目**（Vercel Marketplace，与 split_merge 实例隔离）+ 管理后台站点（`admin.snapdiff.app`，自建鉴权）
- 统一事件 schema：`product_line` 白名单 qr / wm / cmp / print_dock / scan / split_merge（split_merge 线 v1 仅预留令牌键位、不下发、不启用）；归属字段 `subject_kind`（由 ingest 按 product_line 派生）+ `subject_hash`（16 位小写十六进制假名）；幂等键 `event_id`（上报侧生成，渲染/print_dock/scan 三类生成端统一格式，库内唯一约束防重试重复）
- **不落内容原文及其可还原衍生物，亦不持久化请求头**（IP/UA/Referer/Cookie）：qr `data`、wm `text` 与源图签名 `tmp_url` 一律不存，v1 无内容哈希字段
- **第一层插桩（无需飞书代码审核，Vercel 部署即生效；上线前置 listing 合规文案经审核）**：三个渲染服务（qr/wm/cmp）经 `waitUntil` 在响应写出后上报（含看门狗定时器补慢渲染/截断盲区、`tk` 参数读取与透传为第二层预留）；print_dock 前端加匿名 beacon（无后端改动）
- **第二层插桩（随下一轮捷径提审；提审动作需项目方授权，不自动执行）**：三个写图捷径的渲染 URL 附加 `tk=SHA-256(pepper+tenantKey)` 前 16 位小写 hex（假名化非匿名，原文不出沙箱）；识别捷径（scan）经令牌通道发送匿名 beacon（外联合规：注册代码以 `basekit.addDomainList` 声明 `admin.snapdiff.app` 并提审申报——SDK 实测含该机制，六-13 修正版；实施时先查现有注册代码、实测兜底）
- 上线前置：已上架 listing 的合规自检清单补两段式口径——「匿名统计（第一层）」与「假名化主体标识（第二层）」，**须审核通过且线上可见后才开启第一层采集**（含 print_dock）
- 管理后台：按日/时用量曲线、产品线对比、已捕获错误率、（第二层起）活跃主体假名列表与用量排行、CSV 导出；实现前出可交互 HTML 原型确认（原则 10）
- 家族根 CLAUDE.md 的目录索引与归属规则已于 2026-12-21 项目方确认落盘，本 change 实施时核对目录索引含 usage_admin

## Capabilities

### New Capabilities

- `usage-telemetry`: 使用事件的产生、摄取、存储与隐私约束——双通道鉴权（服务器令牌通道含 scan、浏览器 Origin 通道限 print_dock）、整事件封闭 schema 与假名化口径、幂等与重试、两层插桩、双向偏差口径；本管道 SHALL NOT 作为限额或计费依据
- `usage-admin`: 管理后台的鉴权、数据视图与聚合查询——admin.snapdiff.app 的访问控制、按产品线/时间维度的视图、split_merge 经其服务端转发的接入边界（v1 不启用）

### Modified Capabilities

（无——既有产品线的对外功能行为不变，仅新增旁路上报；上报行为本身归 `usage-telemetry` 能力）

## Impact

- **新系统**：usage_admin（Vercel GUMU Hobby 团队新项目，函数区域 sin1；存储**复用家族 Neon 实例**（aws-ap-southeast-1）内 usage_admin 独立库 + 专用角色隔离——项目方 2026-12-22 拍板；HTTP 驱动无长连接）
- **qr-render-api / wm-render-api / compress-render-api**：各新增 1 个 telemetry 模块（含看门狗、`tk` 透传、幂等键、params 归一化）+ handler 数行（`waitUntil` 响应后上报，失败不影响出图；env 开关一键停报）
- **feishu_print_dock**：前端 beacon 模块 + 组件内行级接线（无后端改动）
- **四个捷径仓库**（feishu_qr_shortcut / feishu_qr_scan_shortcut / feishu_img_watermark_shortcut / feishu_img_compress_shortcut）：第二层 URL 参数/beacon 小改，随下一轮「编辑已有 listing」通道提审
- **不触碰**：feishu_split_merge 实现（仅 schema 预留 `subject_kind=base_id` 形状；其计量以自有库为准）；既有渲染出图链路与识别主流程
- **新依赖**：`@neondatabase/serverless`（HTTP 驱动）；`@vercel/functions`（waitUntil，渲染仓引入）；不引入第三方统计 SaaS
