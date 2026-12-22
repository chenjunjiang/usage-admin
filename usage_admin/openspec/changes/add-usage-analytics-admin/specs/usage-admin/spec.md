# Spec Delta

## Purpose

定义管理后台（admin.snapdiff.app）的鉴权、数据视图与聚合查询能力，以及 split_merge 经其自有服务端转发的接入边界（v1 不启用；按 `product_line` 分视图、`subject_kind` 分口径，不混列）。

## ADDED Requirements

### Requirement: 管理后台鉴权

admin.snapdiff.app MUST 要求鉴权后才能访问任何数据视图与聚合 API；凭据 SHALL 经环境变量注入（固定管理员用户名、高熵密码〔≥20 位随机，启动时校验〕、会话 HMAC 签名密钥），不得硬编码；**状态变更接口（登录/登出）SHALL 校验 Origin 白名单**；登录失败锁定 SHALL 落库并保留 24h（IP 以 SHA-256 前 16 位小写 hex 假名存储；按 IP 假名 × **固定管理员账号**二元组计数，5 次/10 分钟）；另设全局失败速率上限（20 次/小时，触发全局冷却 **30 分钟**），应急解锁=清理锁定窗口内全部失败行的运维步骤（实施手册记载）；未认证访问 SHALL 被拒绝且响应体不含任何事件字段。

#### Scenario: 未登录访问被拒
- **WHEN** 未携带有效会话访问 admin 页面或聚合 API
- **THEN** 返回 401/403，响应体不含任何事件字段或聚合数值

#### Scenario: 登录锁定可测
- **WHEN** 同一 IP 假名对固定管理员账号连续 5 次密码错误
- **THEN** 第 6 次即使密码正确也被拒绝并提示锁定，锁定于 10 分钟后自动解除（可断言）

#### Scenario: 全局冷却可测
- **WHEN** 多 IP 在 1 小时内累计失败超过全局上限（20 次）
- **THEN** 所有来源的登录尝试被临时拒绝 30 分钟（可断言）；应急解锁流程执行后立即恢复

#### Scenario: 会话 cookie 属性
- **WHEN** 登录成功下发会话 cookie
- **THEN** cookie 为 `__Host-` 前缀（host-only）+ HttpOnly + Secure + SameSite=Strict + HMAC 签名，有效期 7 天

### Requirement: 用量视图

管理后台 SHALL 提供按 `product_line` 与时间维度（时/日，Asia/Shanghai；周视图由日桶聚合）的用量视图：请求量、已捕获错误率、参数档位分布；数据 SHALL 全部来自 ingest 存储（`env=prod`，不依赖 Vercel 平台短窗口）；时间范围 SHALL 上限 90 天；界面 SHALL 标注「计数口径」Requirement 定义的双向偏差清单、已捕获错误率口径与「非计费口径」声明。

#### Scenario: 总览趋势
- **WHEN** 管理员打开后台总览
- **THEN** 展示各产品线按日的请求量与已捕获错误率曲线，可切换近 1/7/30/90 天（上限 90 天）

#### Scenario: 产品线过滤
- **WHEN** 选择 `product_line=wm`
- **THEN** 视图仅展示水印线数据

#### Scenario: 档位分布与导出一致性
- **WHEN** 管理员查看某线的参数档位分布并导出当前视图为 CSV
- **THEN** CSV 内容与当前过滤条件（产品线、时间范围）一致，逐字段可断言

### Requirement: 活跃主体视图（第二层启用后）

第二层事件启用后，管理后台 SHALL 提供活跃主体视图：近 7/30 天活跃 `subject_hash`（按 `subject_kind` 分列）及各产品线用量排行；后台 MUST NOT 展示可反推主体身份原文的信息，SHALL 标注假名化边界（持有 pepper 者可对已知 tenantKey 比对识别，pepper 随捷径包公开）。

#### Scenario: 活跃主体列表
- **WHEN** 存在含 `subject_hash` 的事件且管理员打开活跃主体页
- **THEN** 展示主体假名列表与各自事件数，可按产品线过滤、按时间范围切换

#### Scenario: 无第二层数据时的空态
- **WHEN** 尚无含 `subject_hash` 的事件（第二层未提审上线）
- **THEN** 视图展示空态与说明文案，不报错

### Requirement: 数据导出

管理后台 SHALL 支持当前视图聚合结果的 CSV 导出，供项目方离线分析。

#### Scenario: 导出当前视图
- **WHEN** 管理员在任一视图点击导出
- **THEN** 下载与当前过滤条件一致的 CSV 文件
