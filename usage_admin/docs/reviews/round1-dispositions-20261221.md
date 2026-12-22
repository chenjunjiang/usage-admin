# 第一轮评审处置表（2026-12-21）

评审方：Claude Opus 5.5 High（Antigravity 单次调用，5 分 48 秒，额度读数不变）；报告 **32 条**（P0×3 / P1×11 / P2×13 / P3×5；初稿误计 29 条，第二轮复核勘正）。逐条核实分三档；「成立/部分成立」均已在四件套 v2 落实，不成立/不采纳的写明理由。勘正（第二轮复核指出）：P2-12 应判「成立」非「部分成立」；本表 P1-3 行的 `tenant_hash` 为旧字段名（现行 `subject_hash`）、P2-11 行任务号 3.4 现为 4.2。核实补做的外部事实核查（均有官方出处，2026-12-21）：

- `@vercel/functions` 的 `waitUntil` 支持 Node 运行时，不阻塞响应、共享函数超时（vercel.com/docs/functions/functions-api-reference/vercel-functions-package）
- Neon Free：5 分钟不活动即挂起，**不可关闭**（neon.com/docs/introduction/plans：Free "5 min inactivity; cannot disable"）——坐实 P0-3 前提
- Vercel cron 官方以 `Authorization: Bearer $CRON_SECRET` 调用任务端点（vercel.com/docs/schedules/cron-jobs/manage-cron-jobs）
- Node 函数 maxDuration：Fluid 下各档默认 300s（vercel.com/docs/functions/configuring-functions/duration）；wm/cmp 现网自设 30s
- 本会话实测（第一轮材料外补充）：Vercel runtime 日志 `requestPath` 不含查询串；qr 未导出 maxDuration

| 编号 | 判定 | 处置 |
|---|---|---|
| P0-1 | 成立 | 改用 `waitUntil`（响应先写出、上报不阻塞响应、共享函数超时）；spec 措辞改可测式 |
| P0-2 | 成立 | v1 删除 `content_hash`（无消费方，最小必要；去重需求如出现以渲染侧密钥 HMAC 重新评估）；wm `text` 并入红线 |
| P0-3 | 成立 | 预算改 5s+超时重试 1 次（首试唤醒库）；口径改「事件=成功记录数，冷启动丢失为已知向下偏差」；对账=Vercel 用量页月度调用数 vs 库行数；删内存指标 |
| P1-1 | 成立 | wm `text` 进 spec 红线与两处断言；`content_hash` 输入未定义问题随删除消失 |
| P1-2 | 成立 | ingest 封闭 schema：按线 params 键白名单+枚举、未知键拒、`reserved` 收到即拒、`err_kind` 枚举白名单（调用侧映射，禁 e.message）；测试改哨兵值语义断言 |
| P1-3 | 成立（缓解非根除） | `tk` 强校验 16hex；通道字段隔离（浏览器通道限 print_dock 且禁 tenant_hash）；全系统声明运营口径非计费口径；伪造注入残余风险入 Risks |
| P1-4 | 成立 | 通道重定义：服务器令牌通道覆盖 qr/wm/cmp/**scan**/split_merge（各线独立 token），浏览器 Origin 通道限 print_dock；白名单加 `scan` |
| P1-5 | 成立（关键缺口） | 渲染服务 telemetry 第一版即含 `tk` 读取+透传（缺失→空、非法→ingest 拒）；第二层只改捷径仓 |
| P1-6 | 成立 | 统一「waitUntil 内总预算 5s（含 1 次重试）」；观测改月度对账；删内存指标 |
| P1-7 | 成立 | 保留期语义重写：聚合只承诺近 90 天、后台范围上限 90 天并标注；「只追加不删改」改「无破坏性 schema 变更+原始事件滚动删除」 |
| P1-8 | 成立 | 锁定落库（IP+账号 5 次/10 分钟）；Scenario 重写可测式 |
| P1-9 | 成立 | 任务重排：项目创建+域名提前到插桩前；24h 试运行独立任务+判定标准；组级 [P] 修正 |
| P1-10 | 成立 | 隐私协议/合规口径补录提前至第一层采集上线前，标「需项目方授权」 |
| P1-11 | 部分成立 | 超时/OOM 不可观测属实；但 qr 实际默认 300s（fluid，已核），wm/cmp 30s 为自设；口径改「错误率=已捕获错误率」写进 spec 与界面说明 |
| P2-1 | 成立 | D1 证据链重写：核心理由=聚合成本+并发需官方条件写机制（建议用法措辞）；「无 append」标注为节选批注待完整文档复核；补「每事件一对象」讨论 |
| P2-2 | 成立 | 退出条件改「复用家族已有 Neon 另建库（首选）→ Upstash（需自写聚合层）」；删「新增厂商」理由 |
| P2-3 | 成立 | 预留 split_merge 线路令牌；插件禁直连 admin 域（经其自有服务端转发）；字段改 `subject_kind`+`subject_hash` 两线不混列；函数与库同区 aws-ap-southeast-1 |
| P2-4 | 成立 | 措辞改准确：metrics 30 分钟（CLI 实测）/runtime 日志 1 小时/Observability 12 小时，均不足以支撑趋势 |
| P2-5 | 成立 | 改「三个写图捷径」 |
| P2-6 | 成立 | 口径改双向偏差清单（缓存↓/伪造与重试↑/超时与终止↓/冷启动↓/第二层 tk 台阶）；qr 与 wm/cmp 偏差不同写明；识别线盲区进 spec |
| P2-7 | 成立 | env 清单重排：usage_admin 侧 DATABASE_URL/INGEST_TOKEN_*/SESSION_SECRET/CRON_SECRET；渲染仓侧 TELEMETRY_URL/TOKEN/USAGE_TELEMETRY；捷径包 pepper+scan token 写明随包公开边界；「双端同哈希」测试改「格式校验一致性」 |
| P2-8 | 成立 | 家族规则措辞改「≤2 个业务源码文件（测试与文档不计入）」，与全局轻量判据一致（根 CLAUDE.md 已同步） |
| P2-9 | 成立 | THEN 改「除既有渲染参数外不新增身份字段（仅 tk）」；日志实测补充（requestPath 不含查询串、缓存键含完整 URL）进合规口径 |
| P2-10 | 成立 | 聚合桶改「时/日（周由日桶前端聚合）」；档位分布/导出一致性/tk 四态测试补齐；print_dock 关键功能=打印预览、Word 套打执行、写回；beacon 禁 location.href/referrer |
| P2-11 | 成立 | events 加 `env` 列（prod/test）；测试一律 test 桶且后台默认过滤；3.4 用含时间戳唯一 data 绕缓存 |
| P2-12 | 部分成立 | 回滚步骤写明 env 变更需重新部署生效（Vercel 既定行为） |
| P2-13 | 成立 | 三处 SHALL 改可测措辞（响应先于上报写出/锁定落库可断言/未认证响应体不含事件字段） |
| P3-1 | 采纳 | 连接策略：@neondatabase/serverless HTTP 驱动（无长连接），函数与库同区 |
| P3-2 | 采纳 | 2KB 原始字节前置检查、text/plain 显式 JSON.parse、cookie SameSite=Strict |
| P3-3 | 采纳 | 措辞如实化：pepper 随捷径包公开→租户哈希为假名化（非匿名），后台不展示重识别手段 |
| P3-4 | 采纳 | proposal 改「核对家族根目录索引」 |
| P3-5 | 采纳 | ingest 错误响应与日志禁回显请求体（含测试）；令牌轮换=重设 env+重新部署 |

不采纳/未照搬说明：无整条不成立项。P1-11 与 P2-12 判「部分成立」的理由见上表；P1-11 未采纳「start 事件」方案（事件量翻倍、仍救不了被 kill 的函数，口径修正已覆盖）。

遗留给实施期核实的未验证项（不阻塞方案，出处见评审报告「未能验证项」）：①平台转存后渲染 URL 是否留存于表格；②tmp_url 生命周期与签名内容（compress handler 注释「tmp_url 字节固定」为现有证据）；③平台拉取是否重试/发 HEAD；④tenantKey 熵与格式（影响假名化强度声明）；⑤沙箱 fetch 的 Origin 头取值（识别捷径生产已实证可 fetch 外域，通道可行性不受影响）。
