# usage_admin 门控 3 独立评审（第一层 + admin；组 4/5/6/7 显式分期不在送审范围）

**禁用一切工具。** 你只能使用本材料包内的内容作答，不得执行任何命令、读取任何文件、联网搜索。
（历史原因：工具调用在无头模式下被权限系统拒绝会导致整场评审作废。）

## 评审要求

角色：独立代码评审员（你与本实现的作者无共享上下文）。对以下内容做对抗式审查：
1. 正确性缺陷（逻辑错误、边界、竞态、注入面、隐私泄漏）
2. 规格偏离（源码与下方 spec 的 SHALL/MUST 冲突）
3. 测试有效性（测试是否真的验证了所声称行为，有无假绿）
4. 安全（鉴权绕过、时序攻击、cookie 属性、锁定逻辑可绕性）

分级：P0（必须修：正确性/安全/隐私）/ P1（应该修：规格偏离/测试失效）/ P2（建议）。
每条给：级别、文件:行（用材料包内代码）、问题、依据、建议修法。
禁止泛泛而谈；每条必须落到材料包内具体代码。最后给「未能核实项」清单（材料包内无法判断的）。

## 事实源摘要（机器生成）

- 后端测试：86/86 通过（单元 52 + 集成 33 + 契约 7，vitest，集成连真实 Neon 测试分支，零跳过零 Mock）
- site 组件测试：13/13 通过（jsdom；mock 网络边界——后端行为由真库集成覆盖）
- 线上真机验收：14/14 + Set-Cookie 全属性 + 真机导出三断言（详见下方验收记录）
- 部署：admin.snapdiff.app（Vercel，rootDirectory=usage_admin，Git 通道）；真机验收抓出并修复 3 缺陷
  （detached anchor 下载/登录 fetch 无超时卡死/Git 构建目录错位）——修复均已在线上复验
- 本 diff 规模：80 files / +13773（含锁文件、截图、原型，均未入包）

---



━━━ SPEC usage-admin（全文） ━━━

```ts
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

```

━━━ SPEC usage-telemetry（全文） ━━━

```ts
# Spec Delta

## Purpose

定义 snapdiff 全家产品线使用事件的产生、摄取、存储与隐私约束：双通道鉴权（服务器令牌通道 / 浏览器 Origin 通道，令牌与线绑定）、整事件封闭 schema 与假名化口径、幂等与重试、看门狗（含定时器取消语义）、两层插桩路径、事件计数的双向偏差口径。**本管道为运营统计口径，SHALL NOT 作为限额或计费依据。**

## ADDED Requirements

### Requirement: 事件摄取端点（整事件封闭 schema，令牌与线绑定）

系统 SHALL 提供 HTTP 摄取端点（ingest）：**顶层字段**白名单（`event_id`、`product_line`、`action`、`ok`、`err_kind`、`params`、`subject_hash`）之外一律 4xx 拒收（`ts`、`env`、`subject_kind` 由服务端生成或派生，客户端提交即拒）；通道判定=**有 `Authorization` 头即令牌通道（忽略 Origin），否则按浏览器 Origin 通道**；`product_line` MUST 与所持令牌的线一致（令牌即线身份，跨线 4xx；浏览器通道仅允许 `print_dock`；**scan 线提交非空 `subject_hash` 整事件 4xx**——scan beacon 为匿名上报）；`action` 按线枚举（qr/wm/cmp：`render`；print_dock：`visit`/`receipt_preview`/`word_merge`/`word_writeback`；scan：`decode`）；`event_id` MUST 匹配 16 位小写十六进制（三类生成端统一），非法整事件 4xx；`params` 按线键与档位值双重白名单（越界键值剥离后入库）；`err_kind` 受控枚举（`render`/`upstream_timeout`/`deadline`/`other`），非法值剥离为 `other`，`ok=true` 时携带 `err_kind` 一律剥弃；`subject_hash` MUST 匹配 16 位小写 hex（空串等同缺失，入库为空），有值非法整事件 4xx（**浏览器通道例外：`subject_hash` 出现即拒，含空串**——见 print_dock 通道规则）；`subject_kind` 由 ingest 仅在 `subject_hash` 非空时派生（qr/wm/cmp→`tenant_key`）；`env` 由 ingest 依通道凭据派生（测试令牌→`test`；**生产 ingest 不接受 localhost Origin**——本地开发连本地 ingest 与测试分支；否则 `prod`；**测试令牌为独立 env 键，不参与逗号轮换**；生产 env 保留测试令牌**仅用于发布后冒烟自检**，受 test 日上限约束，不用于集成测试——集成测试连本地 ingest 与 Neon 测试分支，第七轮 P2-2）。ingest 按线设**每日写入上限**（prod 与 test 各自计量，test 上限另设较小值），触顶返回 429（计数与判定为**单条 CTE 语句**完成——HTTP 驱动仅支持非交互式事务），后台 SHALL 标注「当日触顶截断」。

#### Scenario: 合法事件被接受入库
- **WHEN** 渲染服务以合法 schema POST 事件（product_line=qr 且与令牌线一致、白名单内档位、合法 event_id）
- **THEN** 端点返回 2xx，事件持久化，可被聚合查询检索

#### Scenario: 封闭校验与越权拒绝
- **WHEN** 事件含白名单外顶层键、或客户端提交 `ts`/`env`/`subject_kind`、或 `action`/`product_line` 与令牌线不符、或 `event_id`/`subject_hash` 格式非法、或 `params` 值不在档位表
- **THEN** 顶层违规与格式非法：整事件 4xx；params 越界键值与 `err_kind` 非法值：剥离（`other`）后入库

#### Scenario: 令牌与轮换
- **WHEN** 上报未携带令牌、令牌不符、携带已轮换下线的旧令牌，或令牌串含尾逗号等产生的空段
- **THEN** 返回 401 不落存；令牌解析 SHALL trim、丢弃空段、常量时间比较；各线令牌支持逗号分隔双值（新旧并存平滑轮换）

#### Scenario: 请求体积与错误响应约束
- **WHEN** 请求原始字节超过 2KB（解析前置检查，双通道一致），或任意请求触发校验失败
- **THEN** 拒收；且错误响应与服务器日志 SHALL NOT 回显请求体，SHALL NOT 持久化或记录 Cookie/IP/UA/Referer 请求头（以含哨兵字符串的事件实测断言）

#### Scenario: 日写入上限触顶
- **WHEN** 某线当日写入达到上限（伪造灌流或异常重放）
- **THEN** 后续该线事件返回 429 且不落存，上报侧收到 429 不重试；后台呈现「当日触顶」标记，偏差清单可解释当日缺口

### Requirement: 隐私红线（不落原文、可还原衍生物与请求头）

系统 MUST NOT 持久化内容原文或可还原原文的衍生物，亦不持久化任何请求头原文：qr 的 `data`、wm 的水印文字 `text` 与 `src` 源图签名直链、compress 的 `src`、任何无盐内容哈希、以及 Cookie/UA/Referer 头与明文 IP SHALL 在摄取前被排除（登录锁定所需 IP 以 SHA-256 前 16 位小写 hex 假名落库）；仅保留参数档位/形状、时间戳（服务端）、`product_line`、成败与受控枚举的 `err_kind`。归属仅 `subject_kind` + `subject_hash`（加盐哈希假名）。

#### Scenario: 渲染事件不含原文
- **WHEN** qr 渲染服务上报某次出图事件（其 `data` 含哨兵字符串）
- **THEN** 库内该行所有字段均不含该哨兵字符串，`params` 仅含 type/size/ec 档位

#### Scenario: 水印文字与源图直链不落存
- **WHEN** wm 上报事件（其请求含水印文字 `text` 与签名 `src`，均含哨兵字符串）
- **THEN** 库内该行所有字段均不含任一哨兵字符串

### Requirement: 渲染服务响应后上报（第一层；看门狗全路径取消与误记自愈）

qr / wm / compress 渲染服务 SHALL 显式导出 `maxDuration`（qr=60、wm/cmp=30，与看门狗同一常量；启动断言 `maxDuration − 8 > 5` 上报预算），经 `waitUntil` 在**响应写出之后**上报（不阻塞响应）。看门狗在 method 检查后、进入渲染 try 前安装（405 早退发生在安装前，无看门狗需要清理），与完成路径共享**同一 `event_id`**：**任一渲染退出路径**（成功 / `RenderError` / 其他异常）都 MUST 清除定时器并 settle 看门狗 promise（错误流量不得拖长调用）；看门狗先到（上限 −8s）时上报 `ok=false`、`err_kind=deadline`。**误记自愈**：deadline 已报后渲染实际完成，完成路径以同一 `event_id` 补发 `ok=true`（不受上报 once 限制——once 只约束正常上报路径）；ingest 以 `ON CONFLICT (event_id) DO UPDATE SET ok=true, err_kind=NULL WHERE events.err_kind='deadline' AND EXCLUDED.ok = true AND EXCLUDED.err_kind IS NULL AND events.product_line = EXCLUDED.product_line AND events.env = EXCLUDED.env` 修正（**谓词限定来件为 ok=true、同线、同 env**——`X-Event-Id` 为公开响应头，无 env 限定则跨环境可改写，第七轮 P3-1——deadline 事件自身的超时重试不得翻成成功，跨线同 event_id 不得改写，第五轮 P1-1）。补发共享函数超时：deadline 后越晚完成的渲染补发越可能被取消（未自愈即保留 deadline 记录，偏差方向=错误略多记，如实标注）。渲染响应 SHALL 附 `X-Event-Id` 响应头（不含身份信息，供测试定位）。`event_id` 由上报侧生成（三类生成端统一，16 位小写 hex），ingest 以唯一约束幂等（重复不新增）；上报总预算 5s（每次尝试 2.5s），仅对超时/网络错误/5xx 重试 1 次，收到 429 不重试；错误类别由调用侧判定（`RenderError`→`render`——口径注明其含用户输入非法（4xx）与渲染失败（5xx）两类、fetch 中止（AbortError）→`upstream_timeout`、看门狗→`deadline`、其余→`other`，不取异常 message；`lib/render` 对上游中止的包装方式实施首验，若 AbortError 被包装进 `RenderError` 则该映射如实调整）；`tk` 查询参数取首值，仅当匹配 16 位小写 hex 时附加；上报失败 SHALL NOT 影响出图主链路。事件语义为「成功记录的调用数」。

#### Scenario: 响应先于上报写出
- **WHEN** 一次出图请求完成（ingest 人为延迟 3 秒）
- **THEN** 图片响应结束早于上报发起（可断言），事件最终落库

#### Scenario: 上报失败不影响出图
- **WHEN** ingest 端点不可达或超时（总预算 5 秒含 1 次重试）
- **THEN** 图片响应早已正常返回，渲染函数无异常抛出

#### Scenario: 幂等去重
- **WHEN** 同一 `event_id` 因超时重试到达两次
- **THEN** 库内仅一行，计数不重复

#### Scenario: deadline 自愈不自翻（可断言）
- **WHEN** 同一 `event_id` 的 `ok=false, err_kind=deadline` 事件因超时重试到达两次，且随后到达同 `event_id` 的 `ok=true` 补发
- **THEN** 重试不去动已有行（仍为 `ok=false/deadline`）；仅 `ok=true` 补发将其修正为成功

#### Scenario: 跨线/跨环境同 event_id 不改写
- **WHEN** 持 print_dock 通道者以已知 `event_id` 提交跨线补发（product_line 不一致），或以测试令牌对已知 prod `event_id` 提交补发（env 不一致）
- **THEN** `DO UPDATE` 谓词不成立，已有行不被改写

#### Scenario: 看门狗触发与取消（可断言）
- **WHEN** 渲染在时限内正常完成
- **THEN** 定时器被清除、看门狗 promise 已 settle（无挂起定时器，调用时长不被拉长），事件为 `ok=true`；当渲染临近上限未完成时，看门狗上报 `ok=false`、`err_kind=deadline`

#### Scenario: 渲染退出路径均不拖长调用
- **WHEN** 请求分别命中参数非法（`RenderError`）、渲染异常两类路径（405 早退发生在看门狗安装前，无定时器可清）
- **THEN** 每条路径下定时器均被清除、看门狗 promise 均 settle（fake timers 断言，无挂起定时器）

#### Scenario: 边缘缓存命中不产生事件（已知偏差）
- **WHEN** 平台对同一渲染 URL 重复请求且命中 24h immutable 边缘缓存
- **THEN** 不产生函数调用、不产生事件；事件计数存在双向偏差（见「计数口径」Requirement），后台界面如实标注

### Requirement: print_dock 匿名 beacon（浏览器通道）

print_dock 前端 SHALL 在页面加载与关键功能使用（打印预览、Word 套打执行、写回）时向 ingest 发送匿名 beacon：仅含 product_line、action（按线枚举）、ok、event_id（16 位小写 hex），SHALL NOT 含 `subject_hash`、页面 URL、referrer 或任何内容；beacon 经 `sendBeacon`（text/plain）发送，原始体积前置检查 2KB。

#### Scenario: 页面访问被记录
- **WHEN** 用户浏览器打开 print-dock.snapdiff.app
- **THEN** 产生 `product_line=print_dock` 的 visit 事件，仅含白名单字段

#### Scenario: 浏览器通道越权被拒
- **WHEN** 浏览器通道事件携带 `subject_hash` 或客户端 `env`/`ts`/`subject_kind`、Origin 不在白名单、或 `product_line` 非 print_dock
- **THEN** ingest 返回 4xx 且不落存

### Requirement: 主体假名上报（第二层，随提审启用）

第二层版本中，三个写图捷径 SHALL 在拼渲染 URL 时附加 `tk`（`SHA-256(pepper+tenantKey)` 前 16 位**小写** hex；pepper 随捷径包公开，`subject_hash` 为**假名化**而非匿名——任何持有包者可对已知 tenantKey 比对识别，该边界照抄后台口径对外呈现）；识别捷径（scan）SHALL 经服务器令牌通道发送匿名 beacon（product_line=scan + action + ok + `event_id`（16 位小写 hex，三类生成端统一），**不含 `subject_hash`**；beacon 上报 SHALL 短超时、不重试、吞错、不影响 execute 返回值；外联合规：**SHALL 在捷径注册代码以 `basekit.addDomainList` 声明 `admin.snapdiff.app` 并于提审申报**（SDK 实测含该机制与白名单包装，六-13 修正版；实施时先查现有注册代码——已有声明则只追加、无则实测枚举 tmp_url 全部 host 族，配识别主流程多租户多 host 回归），最终以提审实检为准）。URL `tk` 缺失或空串时渲染侧不发键，事件 `subject_hash` 为空照常入库。

#### Scenario: 渲染 URL 携带租户假名
- **WHEN** 第二层捷径包在生产 execute 返回渲染 URL
- **THEN** URL 在既有渲染参数之外仅新增 `tk` 字段（16 位小写 hex），不含 tenantKey 原文或其他身份字段

#### Scenario: tk 四态（ingest 仅认 subject_hash，空串等同缺失）
- **WHEN** URL 分别携带合法 `tk`、缺失或空串 `tk`、非法格式 `tk`
- **THEN** 前两者事件 `subject_hash` 依次为该值与空（均入库）；非法格式时渲染侧不发键（等同缺失入库），伪造通道直接提交非法 `subject_hash` 则整事件 4xx

#### Scenario: scan beacon 失败隔离（可断言）
- **WHEN** ingest 不可达或超时，scan 捷径 execute 发送 beacon
- **THEN** beacon 短超时、不重试、吞错，execute 返回值与主流程结果不受影响

#### Scenario: 第二层未上线前现网行为不变
- **WHEN** 第一层已部署而捷径包尚未更新提审
- **THEN** 现网渲染 URL 无 `tk` 参数，事件 `subject_hash` 为空（`subject_kind` 亦为空），后台活跃主体视图为空态

### Requirement: 计数口径（运营口径，双向偏差如实标注）

系统 SHALL 以「成功记录的调用数」为事件唯一口径，SHALL NOT 将本管道数据作为限额或计费依据；后台 SHALL 标注双向偏差清单：边缘缓存致重复渲染少记（qr 确定性 URL 命中多，wm/cmp 带签名 tmp_url 命中少）、第二层 `tk` 拆分缓存键致台阶跳变、幂等重试残余重复、schema 漂移剥离、`/api/track` 被广告拦截致 beacon 少记、deadline 误记经 `event_id` 补发自愈（残余窗口：补发共享函数超时，越晚完成越可能未自愈）、已捕获错误率中 `render` 类含用户输入非法（4xx）致占比偏高、函数被 kill/OOM 不可观测、Neon 冷启动丢失、伪造注入与平台重试多记、**按线日上限触顶截断**；已捕获错误率 SHALL 标注「含 deadline 与 `render`（含非法输入），不含被 kill/OOM」；日桶与保留期边界按 Asia/Shanghai；识别捷径在第二层上线前 SHALL 标注为盲区。

#### Scenario: 口径标注存在
- **WHEN** 打开后台任一用量视图
- **THEN** 界面呈现上述偏差与口径说明，无需查看文档即可知计数非精确值、且非计费口径

### Requirement: 存储与聚合查询

系统 SHALL 将事件持久化于**家族 Neon 实例的 usage_admin 独立库**（专用角色连接；`@neondatabase/serverless` HTTP 驱动；函数区 sin1、库区 aws-ap-southeast-1 同新加坡），`event_id` 唯一约束（deadline 补发经 `DO UPDATE` 修正），`counters` 表按 **env × 线 × 日**（Asia/Shanghai 切日）记录写入量——test 流量不占用 prod 上限，重复 `event_id` 与超限请求同样递增（如实）；上限语义=收敛存储与 INSERT，超限请求仍会访问库并唤醒 Neon（独立项目下可接受，如实声明）；SHALL 提供按 `product_line` × 时间桶（时/日，Asia/Shanghai；周视图由日桶在前端聚合）的聚合查询，聚合承诺范围 SHALL 为近 90 天；原始事件保留 **92 天**（按上海日对齐滚动删除，保证任意时刻近 90 个完整日桶可查），超期由受 `CRON_SECRET` 保护的每日任务删除（`login_failures` 保留 24h 一并清）。集成与哨兵测试 SHALL 使用独立测试分支（`DATABASE_URL_TEST`，环境守卫双重：否定式〔未设置或与生产库相同则失败、不回退〕+ 肯定式〔测试库含标记表或 host 白名单，不满足即失败〕；**派生用 schema-only/空分支，不从生产分支派生**〔支持性 OQ ⑬〕，测试前后按原则 7 清空），清理只作用于测试分支。生产验证流量 SHALL 落 prod 桶，以 `X-Event-Id` 响应头 + ts 窗口定位测试行，验证后删除该行（**生产删行需项目方授权**）。

#### Scenario: 按小时聚合查询
- **WHEN** 查询最近 7 天 qr 线用量（env=prod）
- **THEN** 返回按小时桶的计数与错误数，不含 env=test 行

#### Scenario: 保留期边界
- **WHEN** 原始事件超过 92 天被按上海日滚动删除
- **THEN** 任意时刻近 90 个完整日桶可查，更早区间不可查（口径说明已标注）；未持 `CRON_SECRET` 的清理请求被 401 拒绝

```

━━━ 源码 lib/ingest.ts ━━━

```ts
// 封闭 schema 校验与归一化（design D2/D4，spec usage-telemetry R1/R2）：
// 顶层白名单封闭（未知键/客户端越权字段/保留字段 → 整事件 4xx）；
// params 键+档位值双重白名单（越界键值剥离后入库）；
// err_kind 受控枚举（非法值剥离为 other；ok=true 携带即剥弃）；
// subject_kind/env/ts 由 ingest 派生，客户端不可提交；空串 subject_hash 等同缺失
import { SCHEMA, validateParamValue, type LineSpec } from './schema-constants';

/** 入库事件（ts 在 SQL 层以 now() 落，不经过本结构） */
export interface StoredEvent {
  event_id: string;
  env: 'prod' | 'test';
  product_line: string;
  action: string;
  ok: boolean;
  err_kind: string | null;
  params: Record<string, string>;
  subject_kind: string | null;
  subject_hash: string | null;
}

export type Channel = {
  kind: 'token' | 'origin';
  line: string;
  env: 'prod' | 'test';
};

export type IngestResult =
  | { ok: true; event: StoredEvent }
  /** code 为固定短码（不含请求内容回显） */
  | { ok: false; status: 400; code: string };

export function validateEvent(raw: unknown, channel: Channel): IngestResult {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return reject(400, 'invalid_payload');
  }
  const input = raw as Record<string, unknown>;

  const spec: LineSpec | undefined = SCHEMA.lines[channel.line];
  if (!spec) return reject(400, 'line_mismatch'); // 防御：通道线必须存在

  // 1) 顶层封闭：一切白名单外字段（含 ts/env/subject_kind/v/reserved/data/src/text）→ 整事件 4xx
  for (const key of Object.keys(input)) {
    if (!SCHEMA.topLevelAllowed.includes(key)) return reject(400, 'forbidden_or_unknown_field');
  }

  // 2) event_id：16 位小写 hex（三类生成端统一格式，摄取端校验）
  const eventId = input.event_id;
  if (typeof eventId !== 'string' || !SCHEMA.hex16.test(eventId)) {
    return reject(400, 'invalid_event_id');
  }

  // 3) product_line 必须与通道线一致（令牌即线身份 / Origin 通道固定 print_dock）
  if (input.product_line !== channel.line) return reject(400, 'line_mismatch');

  // 4) action 按线枚举
  const action = input.action;
  if (typeof action !== 'string' || !spec.actions.includes(action)) {
    return reject(400, 'invalid_action');
  }

  // 5) ok 必须布尔
  const ok = input.ok;
  if (typeof ok !== 'boolean') return reject(400, 'invalid_ok');

  // 6) err_kind：ok=false 才接受；非法值剥离为 other；ok=true 携带即剥弃（deadline 补发走独立 DO UPDATE 修正路径）
  let errKind: string | null = null;
  if (ok === false) {
    const v = input.err_kind;
    if (v !== undefined && v !== null) {
      errKind = typeof v === 'string' && SCHEMA.errKindEnum.includes(v) ? v : 'other';
    }
  }

  // 7) params：键+档位值双重白名单，越界键值剥离；非对象结构整事件 4xx；无 params 线内容一律剥离
  let params: Record<string, string> = {};
  const rawParams = input.params;
  if (rawParams !== undefined && rawParams !== null) {
    if (spec.params === null) {
      params = {}; // print_dock / scan / split_merge：无 params，整体剥离
    } else if (typeof rawParams !== 'object' || Array.isArray(rawParams)) {
      return reject(400, 'invalid_params');
    } else {
      for (const [k, v] of Object.entries(rawParams as Record<string, unknown>)) {
        const rule = spec.params[k];
        if (rule && validateParamValue(rule, v)) params[k] = v as string;
      }
    }
  }

  // 8) subject_hash：空串=缺失（入库为空）；浏览器通道出现即拒（含空串）；scan 线非空即拒（匿名上报）；
  //    非字符串有值提交在令牌通道同样 4xx（伪造通道只可能命中这里）
  const rawSubject = input.subject_hash;
  let subjectHash: string | null = null;
  if (rawSubject !== undefined && rawSubject !== null && rawSubject !== '') {
    if (channel.kind === 'origin') return reject(400, 'subject_forbidden');
    if (typeof rawSubject !== 'string' || !SCHEMA.hex16.test(rawSubject)) {
      return reject(400, 'invalid_subject_hash');
    }
    if (channel.line === 'scan') return reject(400, 'subject_forbidden');
    subjectHash = rawSubject;
  } else if (rawSubject === '' && channel.kind === 'origin') {
    // 空串在浏览器通道同样出现即拒
    return reject(400, 'subject_forbidden');
  }

  // 9) subject_kind 由 ingest 派生：非空 subject_hash 且线在 tenantKeyLines → tenant_key；其余为空
  const subjectKind =
    subjectHash !== null && SCHEMA.tenantKeyLines.includes(channel.line) ? 'tenant_key' : null;

  return {
    ok: true,
    event: {
      event_id: eventId,
      env: channel.env,
      product_line: channel.line,
      action,
      ok,
      err_kind: errKind,
      params,
      subject_kind: subjectKind,
      subject_hash: subjectHash,
    },
  };
}

function reject(status: 400, code: string): IngestResult {
  return { ok: false, status, code };
}

```

━━━ 源码 lib/channel.ts ━━━

```ts
// ingest 双通道判定（design D2）：有 Authorization 头即令牌通道（忽略 Origin），
// 否则浏览器 Origin 通道（仅 print-dock.snapdiff.app；localhost 需 ALLOW_LOCALHOST_ORIGIN 显式开关）
// 令牌即线身份：令牌值解析 trim、丢弃空段、常量时间比较；测试令牌独立 env 键（不参与逗号轮换）
import { timingSafeStringEqual } from './util';
import { SCHEMA } from './schema-constants';

export interface Channel {
  kind: 'token' | 'origin';
  line: string;
  env: 'prod' | 'test';
}

export type ChannelResolution =
  | { ok: true; channel: Channel }
  | { ok: false; status: 401 | 403; code: string };

/** 逗号分隔令牌列表：trim + 丢弃空段（design D2 轮换双值并存） */
function parseTokenList(raw: string | undefined): string[] {
  return (raw ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function tokenEnvKey(line: string, env: 'prod' | 'test'): string {
  const upper = line.toUpperCase();
  return env === 'prod' ? `INGEST_TOKEN_${upper}` : `INGEST_TOKEN_${upper}_TEST`;
}

export function resolveChannel(
  authHeader: string | string[] | undefined,
  origin: string | string[] | undefined,
): ChannelResolution {
  const auth = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  const originVal = Array.isArray(origin) ? origin[0] : origin;

  if (auth !== undefined && auth !== '') {
    const m = /^Bearer\s+(.+)$/.exec(auth.trim());
    const presented = m && m[1] ? m[1].trim() : '';
    if (presented === '') return { ok: false, status: 401, code: 'invalid_token' };
    for (const line of Object.keys(SCHEMA.lines)) {
      for (const env of ['prod', 'test'] as const) {
        for (const candidate of parseTokenList(process.env[tokenEnvKey(line, env)])) {
          if (timingSafeStringEqual(presented, candidate)) {
            return { ok: true, channel: { kind: 'token', line, env } };
          }
        }
      }
    }
    return { ok: false, status: 401, code: 'invalid_token' };
  }

  // 浏览器 Origin 通道（print_dock 专属）
  if (originVal === undefined || originVal === '') {
    return { ok: false, status: 403, code: 'origin_missing' };
  }
  if (originVal === 'https://print-dock.snapdiff.app') {
    return { ok: true, channel: { kind: 'origin', line: 'print_dock', env: 'prod' } };
  }
  // localhost 仅本地开发：ALLOW_LOCALHOST_ORIGIN 显式开关（默认缺省=拒绝），派生 env=test
  const isLocalhost = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(originVal);
  if (isLocalhost && process.env.ALLOW_LOCALHOST_ORIGIN === '1') {
    return { ok: true, channel: { kind: 'origin', line: 'print_dock', env: 'test' } };
  }
  return { ok: false, status: 403, code: 'origin_forbidden' };
}

```

━━━ 源码 lib/store.ts ━━━

```ts
// 存储访问层：事件落库（单条 CTE：递增/判限/插入一次往返）、聚合查询、保留期清理
// HTTP 驱动仅支持非交互式事务，递增与判限必须与插入同语句完成（design D1，第五轮 P3-6）
import type { Sql } from './db';
import { SCHEMA } from './schema-constants';
import type { StoredEvent } from './ingest';
import { ingestDailyLimit } from './config';

export interface RecordOutcome {
  /** false=超日上限被拒（429） */
  accepted: boolean;
  /** 该 env×线×日计数器落库后的值（含重复 event_id 与超限请求的递增，如实） */
  n: number;
}

/** deadline 自愈谓词与 spec 逐字一致（design D6 第五轮 P1-1/第六轮 P1-R） */
const HEAL_PREDICATE = `WHERE events.err_kind = 'deadline' AND EXCLUDED.ok = true AND EXCLUDED.err_kind IS NULL AND events.product_line = EXCLUDED.product_line AND events.env = EXCLUDED.env`;

export async function recordEvent(sql: Sql, event: StoredEvent, dailyLimit: number): Promise<RecordOutcome> {
  const rows = (await sql.query(
    `WITH day AS (SELECT (now() AT TIME ZONE 'Asia/Shanghai')::date AS d),
     bump AS (
       INSERT INTO counters (env, product_line, day, n)
       SELECT $1, $2, day.d, 1 FROM day
       ON CONFLICT (env, product_line, day) DO UPDATE SET n = counters.n + 1
       RETURNING n
     ),
     ins AS (
       INSERT INTO events (event_id, ts, env, product_line, action, ok, err_kind, params, subject_kind, subject_hash)
       SELECT $3, now(), $1, $2, $4, $5, $6, $7::jsonb, $8, $9 FROM bump WHERE bump.n <= $10
       ON CONFLICT (event_id) DO UPDATE SET ok = true, err_kind = NULL
       ${HEAL_PREDICATE}
       RETURNING 1
     )
     SELECT (SELECT n FROM bump) AS n, (SELECT count(*)::int AS touched FROM ins)`,
    [
      event.env,
      event.product_line,
      event.event_id,
      event.action,
      event.ok,
      event.err_kind,
      JSON.stringify(event.params),
      event.subject_kind,
      event.subject_hash,
      dailyLimit,
    ],
  )) as Array<{ n: string | number; touched: number }>;
  const n = Number(rows[0]?.n ?? 0);
  return { accepted: rows[0]?.touched === 1, n };
}

export interface CurvePoint {
  bucket: string;
  total: number;
  errors: number;
}

/** product_line × 时/日桶聚合（Asia/Shanghai），env='prod' 过滤；已捕获错误率口径=含 deadline（不含被 kill/OOM） */
export async function queryCurves(sql: Sql, days: number, bucket: 'hour' | 'day', line: string | null): Promise<CurvePoint[]> {
  const bucketExpr =
    bucket === 'hour'
      ? "date_trunc('hour', ts AT TIME ZONE 'Asia/Shanghai')"
      : "date_trunc('day', ts AT TIME ZONE 'Asia/Shanghai')";
  const lineCond = line !== null ? ' AND product_line = $2' : '';
  const rows = (await sql.query(
    `SELECT ${bucketExpr} AS bucket, count(*)::int AS total, count(*) FILTER (WHERE ok = false)::int AS errors
     FROM events WHERE env = 'prod' AND ts >= now() - ($1::int * INTERVAL '1 day')${lineCond}
     GROUP BY bucket ORDER BY bucket`,
    line !== null ? [days, line] : [days],
  )) as Array<{ bucket: string; total: number; errors: number }>;
  return rows;
}

/** params 档位分布（按线的每个白名单键各查 Top20；无 params 线返回空表） */
export async function queryDistribution(
  sql: Sql,
  days: number,
  line: string,
): Promise<Record<string, Record<string, number>>> {
  const spec = SCHEMA.lines[line];
  const keys = spec && spec.params ? Object.keys(spec.params) : [];
  const entries = await Promise.all(
    keys.map(async (key) => {
      const rows = (await sql.query(
        `SELECT params ->> $3 AS v, count(*)::int AS n FROM events
         WHERE env = 'prod' AND product_line = $2 AND params ? $3 AND ts >= now() - ($1::int * INTERVAL '1 day')
         GROUP BY v ORDER BY n DESC LIMIT 20`,
        [days, line, key],
      )) as Array<{ v: string | null; n: number }>;
      const dist: Record<string, number> = {};
      for (const r of rows) {
        if (r.v !== null) dist[r.v] = r.n;
      }
      return [key, dist] as const;
    }),
  );
  return Object.fromEntries(entries);
}

export interface SubjectRow {
  subject_kind: string | null;
  subject_hash: string;
  n: number;
  last_ts: string;
}

/** 活跃主体（假名粒度，按 subject_kind 分列），env='prod' 过滤 */
export async function querySubjects(sql: Sql, days: number, line: string | null): Promise<SubjectRow[]> {
  const lineCond = line !== null ? ' AND product_line = $2' : '';
  const rows = (await sql.query(
    `SELECT subject_kind, subject_hash, count(*)::int AS n, max(ts)::text AS last_ts
     FROM events WHERE env = 'prod' AND subject_hash IS NOT NULL AND ts >= now() - ($1::int * INTERVAL '1 day')${lineCond}
     GROUP BY subject_kind, subject_hash ORDER BY n DESC LIMIT 100`,
    line !== null ? [days, line] : [days],
  )) as Array<{ subject_kind: string | null; subject_hash: string; n: number; last_ts: string }>;
  return rows;
}

export interface LimitHit {
  env: string;
  product_line: string;
  n: number;
}

/** 当日触顶标记：读 counters 当日行，对照 env 配置上限 */
export async function queryLimitHits(sql: Sql): Promise<LimitHit[]> {
  const rows = (await sql.query(
    `SELECT env, product_line, n::int AS n FROM counters WHERE day = (now() AT TIME ZONE 'Asia/Shanghai')::date`,
    [],
  )) as Array<{ env: string; product_line: string; n: number }>;
  const hits: LimitHit[] = [];
  for (const r of rows) {
    if (r.env !== 'prod' && r.env !== 'test') continue;
    if (r.n >= ingestDailyLimit(r.env, r.product_line)) hits.push(r);
  }
  return hits;
}

export interface CleanupOutcome {
  eventsDeleted: number;
  loginFailuresDeleted: number;
}

/** 保留期清理：原始事件 92 天（上海日对齐滚动，保证近 90 完整日桶可查）+ 登录失败 24h */
export async function runCleanup(sql: Sql): Promise<CleanupOutcome> {
  const evRows = (await sql.query(
    `WITH del AS (
       DELETE FROM events
       WHERE ts < ((now() AT TIME ZONE 'Asia/Shanghai')::date - INTERVAL '92 days') AT TIME ZONE 'Asia/Shanghai'
       RETURNING 1
     ) SELECT count(*)::int AS n FROM del`,
    [],
  )) as Array<{ n: number }>;
  const lfRows = (await sql.query(
    `WITH del AS (DELETE FROM login_failures WHERE ts < now() - INTERVAL '24 hours' RETURNING 1)
     SELECT count(*)::int AS n FROM del`,
    [],
  )) as Array<{ n: number }>;
  return { eventsDeleted: evRows[0]?.n ?? 0, loginFailuresDeleted: lfRows[0]?.n ?? 0 };
}

```

━━━ 源码 lib/login-guard.ts ━━━

```ts
// 登录失败锁定（design D5，tasks 3.2）：落库 login_failures（ip_hash × 账号）
// 同 IP×账号 5 次/10 分钟 → 锁定至窗口最早失败+10min；全局 20 次/小时 → 冷却 30 分钟
// 应急解锁 = 清理窗口内全部失败行（运维手册记载，无 UI）
import { createHash } from 'node:crypto';
import type { Sql } from './db';

export interface LockCheck {
  allowed: boolean;
  /** 被锁时的剩余秒数（用于 Retry-After） */
  retryAfterSec?: number;
  reason?: 'ip_locked' | 'global_cooldown';
}

const IP_WINDOW_MIN = 10;
const IP_MAX = 5;
const GLOBAL_WINDOW_MIN = 60;
const GLOBAL_MAX = 20;
const COOLDOWN_MIN = 30;

function sha256First16(input: string): string {
  return createHash('sha256').update(input, 'utf8').digest('hex').slice(0, 16);
}

/** ip_hash：SHA-256 前 16 位小写 hex（OQ ⑫：x-forwarded-for 可信度实施时核实，取首段） */
export function ipHashOf(xff: string | string[] | undefined): string {
  const raw = Array.isArray(xff) ? xff[0] : xff;
  const first = (raw ?? '').split(',')[0]?.trim() ?? '';
  return sha256First16(first || 'unknown');
}

export async function checkLoginAllowed(sql: Sql, ipHash: string, account: string): Promise<LockCheck> {
  // 全局冷却优先判定（窗口内最早失败 + 30min > now → 冷却中）
  const globalRows = (await sql.query(
    `SELECT count(*)::int AS n, min(ts) AS earliest FROM login_failures WHERE ts > now() - ($1::int * INTERVAL '1 minute')`,
    [GLOBAL_WINDOW_MIN],
  )) as Array<{ n: number; earliest: string | null }>;
  const g = globalRows[0];
  if (g && g.n >= GLOBAL_MAX && g.earliest) {
    const earliestMs = new Date(g.earliest).getTime();
    const untilMs = earliestMs + COOLDOWN_MIN * 60_000;
    const retry = Math.ceil((untilMs - Date.now()) / 1000);
    if (retry > 0) return { allowed: false, retryAfterSec: Math.max(1, retry), reason: 'global_cooldown' };
  }
  // IP×账号 窗口锁定
  const ipRows = (await sql.query(
    `SELECT count(*)::int AS n, min(ts) AS earliest FROM login_failures
     WHERE ip_hash = $1 AND account = $2 AND ts > now() - ($3::int * INTERVAL '1 minute')`,
    [ipHash, account, IP_WINDOW_MIN],
  )) as Array<{ n: number; earliest: string | null }>;
  const ip = ipRows[0];
  if (ip && ip.n >= IP_MAX && ip.earliest) {
    const earliestMs = new Date(ip.earliest).getTime();
    const untilMs = earliestMs + IP_WINDOW_MIN * 60_000;
    const retry = Math.ceil((untilMs - Date.now()) / 1000);
    if (retry > 0) return { allowed: false, retryAfterSec: Math.max(1, retry), reason: 'ip_locked' };
  }
  return { allowed: true };
}

export async function recordLoginFailure(sql: Sql, ipHash: string, account: string): Promise<void> {
  await sql.query(`INSERT INTO login_failures (ip_hash, account) VALUES ($1, $2)`, [ipHash, account]);
}

```

━━━ 源码 lib/session.ts ━━━

```ts
// admin 会话：HMAC 签名 cookie 的签发与校验（design D5）
// cookie 形态：__Host-usage_admin_session = base64url(payloadJson) + '.' + base64url(HMAC-SHA256)
// 有效期 7 天；校验含过期判定与常量时间 MAC 比对；密钥从 SESSION_SECRET 读取
import { createHmac, timingSafeEqual } from 'node:crypto';

export interface SessionPayload {
  /** 管理员用户名 */
  u: string;
  /** 过期时间（epoch 毫秒） */
  exp: number;
}

export const SESSION_COOKIE_NAME = '__Host-usage_admin_session';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function signSession(secret: string, payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const mac = createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${mac}`;
}

export function verifySession(secret: string, token: string | undefined | null): SessionPayload | null {
  if (!secret || !token || typeof token !== 'string') return null;
  const idx = token.indexOf('.');
  if (idx <= 0) return null;
  const body = token.slice(0, idx);
  const mac = token.slice(idx + 1);
  const expected = createHmac('sha256', secret).update(body).digest('base64url');
  const a = Buffer.from(mac, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Partial<SessionPayload>;
    if (typeof payload.exp !== 'number' || typeof payload.u !== 'string') return null;
    if (payload.exp <= Date.now()) return null;
    return { u: payload.u, exp: payload.exp };
  } catch {
    return null;
  }
}

/** 解析 Cookie 头为键值表（取首值；不做解码复杂度处理，会话 cookie 值为 base64url 安全字符集） */
export function parseCookieHeader(header: string | string[] | undefined): Record<string, string> {
  const raw = Array.isArray(header) ? header[0] : header;
  const out: Record<string, string> = {};
  if (!raw) return out;
  for (const part of raw.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (k) out[k] = v;
  }
  return out;
}

```

━━━ 源码 lib/util.ts ━━━

```ts
// 通用小工具：常量时间字符串比较、多值头取首值
import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * 常量时间字符串比较：两侧先做 SHA-256 归一长度再 timingSafeEqual
 * （令牌/密钥比对统一走这里；摘要比较不泄露长度与前缀信息）
 */
export function timingSafeStringEqual(a: string, b: string): boolean {
  const ha = createHash('sha256').update(a, 'utf8').digest();
  const hb = createHash('sha256').update(b, 'utf8').digest();
  return timingSafeEqual(ha, hb);
}

/** HTTP 头可能是 string | string[] | undefined，统一取首值 */
export function firstOf(value: string | string[] | undefined): string | undefined {
  if (value === undefined) return undefined;
  return Array.isArray(value) ? value[0] : value;
}

```

━━━ 源码 lib/db.ts + lib/config.ts + lib/schema-constants.ts ━━━

```ts
// Neon HTTP 驱动连接管理（design D1：@neondatabase/serverless，每次查询走 HTTP，无 TCP 连接池）
// 连接串仅从 env 读取；错误信息只含变量名，绝不含连接串内容
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

export type Sql = NeonQueryFunction<false, false>;

const cache = new Map<string, Sql>();

function fromEnv(key: string): Sql {
  const cached = cache.get(key);
  if (cached) return cached;
  const url = process.env[key];
  if (!url) throw new Error(`missing_env:${key}`);
  const sql = neon(url);
  cache.set(key, sql);
  return sql;
}

/** 生产库连接（usage_admin 独立库，专用角色 usage_admin_app） */
export function getProdSql(): Sql {
  return fromEnv('DATABASE_URL');
}

/** 测试库连接（usage_admin_test，专用角色 usage_admin_test_app；集成测试与测试令牌事件用） */
export function getTestSql(): Sql {
  return fromEnv('DATABASE_URL_TEST');
}

```

━━━ 源码 api/track.ts ━━━

```ts
// ingest 端点 /api/track（spec usage-telemetry R1/R2，design D2）
// 错误响应与日志一律不回显请求体、不记录 Cookie/IP/UA/Referer（隐私红线，哨兵测试兜底）
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { resolveChannel } from '../lib/channel';
import { validateEvent } from '../lib/ingest';
import { recordEvent } from '../lib/store';
import { ingestDailyLimit } from '../lib/config';
import { getProdSql, getTestSql } from '../lib/db';

/** 原始字节上限（双通道一致）；bodyParser sizeLimit 为平台侧双保险（OQ ⑩：前置字节检查为本实现的作用面） */
const MAX_BYTES = 2048;

export const config = { api: { bodyParser: { sizeLimit: '2kb' } } };

function fail(res: VercelResponse, status: number, code: string): VercelResponse {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json({ error: code });
}

/**
 * 取请求体原始字节：Buffer/string 直接用；已解析对象以再序列化长度为字节代理
 * （@vercel/node JSON bodyParser 已消费流，OQ ⑩ 已在 design 声明该作用面）
 */
function extractRawBody(req: VercelRequest): Buffer | null {
  const body: unknown = req.body;
  if (body === undefined || body === null) return Buffer.alloc(0);
  if (Buffer.isBuffer(body)) return body;
  if (typeof body === 'string') return Buffer.from(body, 'utf8');
  try {
    return Buffer.from(JSON.stringify(body), 'utf8');
  } catch {
    return null;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
  if (req.method !== 'POST') return fail(res, 405, 'method_not_allowed');

  // 通道判定：有 Authorization 即令牌通道（忽略 Origin），否则浏览器 Origin 通道
  // （显式 === false 判别：Vercel 构建的宽松 tsc 下真值收窄方向不可靠）
  const ch = resolveChannel(req.headers.authorization, req.headers.origin);
  if (ch.ok === false) return fail(res, ch.status, ch.code);

  const raw = extractRawBody(req);
  if (raw === null) return fail(res, 400, 'invalid_payload');
  if (raw.byteLength > MAX_BYTES) return fail(res, 413, 'payload_too_large');

  let parsed: unknown;
  if (raw.byteLength === 0) return fail(res, 400, 'invalid_payload');
  try {
    parsed = JSON.parse(raw.toString('utf8'));
  } catch {
    return fail(res, 400, 'invalid_json');
  }

  const v = validateEvent(parsed, ch.channel);
  if (v.ok === false) return fail(res, v.status, v.code);

  const limit = ingestDailyLimit(ch.channel.env, ch.channel.line);
  const sql = ch.channel.env === 'prod' ? getProdSql() : getTestSql();

  let outcome;
  try {
    outcome = await recordEvent(sql, v.event, limit);
  } catch {
    // 库错误细节不回显（含连接串/SQL 片段的可能）
    return fail(res, 503, 'store_unavailable');
  }

  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Event-Id', v.event.event_id);
  if (!outcome.accepted) return res.status(429).json({ error: 'daily_limit_reached' });
  return res.status(200).json({ ok: true });
}

```

━━━ 源码 api/admin/login.ts ━━━

```ts
// admin 登录端点 /api/admin/login（design D5，tasks 3.2）
// 固定管理员用户名 + 高熵密码（启动校验 ≥20 位）→ __Host- Cookie（HttpOnly+Secure+SameSite=Strict+7 天）
// 失败锁定落库（lib/login-guard）；状态变更接口校验 Origin（同源白名单）
// 工厂模式：集成测试以 createLoginHandler(测试库连接) 注入真实 Neon 测试分支（与 stats/cleanup 同构）
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { timingSafeStringEqual, firstOf } from '../../lib/util';
import { signSession, SESSION_COOKIE_NAME, SESSION_TTL_MS } from '../../lib/session';
import { ipHashOf, checkLoginAllowed, recordLoginFailure } from '../../lib/login-guard';
import { getProdSql, type Sql } from '../../lib/db';

const PROD_ORIGIN = 'https://admin.snapdiff.app';

/** 启动校验：密码 ≥20 位（不合规拒绝服务并只记录变量名，不记录值） */
function credentialsReady(): { ok: boolean; problem?: string } {
  const user = process.env.USAGE_ADMIN_USER ?? '';
  const pass = process.env.USAGE_ADMIN_PASSWORD ?? '';
  if (!user || !pass) return { ok: false, problem: 'missing_env:USAGE_ADMIN_USER/USAGE_ADMIN_PASSWORD' };
  if (pass.length < 20) return { ok: false, problem: 'weak_password:USAGE_ADMIN_PASSWORD(<20)' };
  return { ok: true };
}

/** 状态变更接口 Origin 校验：生产同源；本地开发经 ALLOW_LOCALHOST_ORIGIN 放行 localhost */
function originAllowed(req: VercelRequest): boolean {
  const origin = firstOf(req.headers.origin);
  if (origin === undefined) return true; // 同源表单提交可能不带 Origin（curl/同源表单）
  if (origin === PROD_ORIGIN) return true;
  if (process.env.ALLOW_LOCALHOST_ORIGIN === '1' && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return true;
  return false;
}

function fail(res: VercelResponse, status: number, code: string): VercelResponse {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json({ error: code });
}

export function createLoginHandler(sql: Sql) {
  return async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
    if (req.method !== 'POST') return fail(res, 405, 'method_not_allowed');
    if (!originAllowed(req)) return fail(res, 403, 'origin_forbidden');
    const cred = credentialsReady();
    if (!cred.ok) {
      console.error(`login_unavailable:${cred.problem}`); // 只含变量名，不含值
      return fail(res, 503, 'login_unavailable');
    }

    const body = (req.body ?? {}) as { username?: unknown; password?: unknown };
    const username = typeof body.username === 'string' ? body.username.trim() : '';
    const password = typeof body.password === 'string' ? body.password : '';
    if (!username || !password) return fail(res, 400, 'missing_credentials');

    const ipHash = ipHashOf(firstOf(req.headers['x-forwarded-for']));
    let lock: Awaited<ReturnType<typeof checkLoginAllowed>>;
    try {
      lock = await checkLoginAllowed(sql, ipHash, username);
    } catch {
      return fail(res, 503, 'store_unavailable');
    }
    if (!lock.allowed) {
      if (lock.retryAfterSec) res.setHeader('Retry-After', String(lock.retryAfterSec));
      return fail(res, 423, 'locked');
    }

    const expectedUser = process.env.USAGE_ADMIN_USER ?? '';
    const expectedPass = process.env.USAGE_ADMIN_PASSWORD ?? '';
    const userOk = timingSafeStringEqual(username, expectedUser);
    const passOk = timingSafeStringEqual(password, expectedPass);

    if (!(userOk && passOk)) {
      try {
        await recordLoginFailure(sql, ipHash, username); // 失败锁定为尽力而为，落库失败不阻断响应
      } catch {
        // 密码高熵是主防线
      }
      // 统一文案：不透露用户名与密码哪个错
      return fail(res, 401, 'invalid_credentials');
    }

    const token = signSession(process.env.SESSION_SECRET ?? '', { u: username, exp: Date.now() + SESSION_TTL_MS });
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE_NAME}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
    );
    return res.status(200).json({ ok: true });
  };
}

/** 惰性绑定生产库（模块加载期不读连接串） */
export default async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
  return createLoginHandler(getProdSql())(req, res);
}

```

━━━ 源码 api/admin/stats.ts ━━━

```ts
// 聚合查询 /api/admin/stats（spec usage-admin R2/R3，design D5）
// 会话 cookie 守门；未认证响应体不含任何事件字段；只读查询，env='prod' 过滤
// 工厂模式：集成测试以 createStatsHandler(测试库连接) 注入真实 Neon 测试分支（本地 ingest 模式）
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { parseCookieHeader, verifySession, SESSION_COOKIE_NAME } from '../../lib/session';
import { queryCurves, queryDistribution, queryLimitHits, querySubjects } from '../../lib/store';
import { getProdSql, type Sql } from '../../lib/db';
import { SCHEMA } from '../../lib/schema-constants';

const VALID_DAYS = [1, 7, 30, 90];

function fail(res: VercelResponse, status: number, code: string): VercelResponse {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json({ error: code });
}

export function createStatsHandler(sql: Sql) {
  return async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
    if (req.method !== 'GET') return fail(res, 405, 'method_not_allowed');

    // 会话守门（中间件语义：守全部 /api/admin/*）
    const cookies = parseCookieHeader(req.headers.cookie);
    const session = verifySession(process.env.SESSION_SECRET ?? '', cookies[SESSION_COOKIE_NAME]);
    if (!session) return fail(res, 401, 'unauthorized');

    const daysRaw = req.query.days;
    const days = typeof daysRaw === 'string' ? Number(daysRaw) : NaN;
    if (!VALID_DAYS.includes(days)) return fail(res, 400, 'invalid_days');

    const bucketRaw = req.query.bucket;
    const bucket = bucketRaw === 'hour' ? 'hour' : 'day';

    const lineRaw = typeof req.query.line === 'string' && req.query.line !== '' ? req.query.line : null;
    if (lineRaw !== null && !(lineRaw in SCHEMA.lines)) return fail(res, 400, 'invalid_line');

    try {
      const [curves, subjects, limitHits] = await Promise.all([
        queryCurves(sql, days, bucket, lineRaw),
        querySubjects(sql, days, lineRaw),
        queryLimitHits(sql),
      ]);
      // 档位分布需按线查询（各线 params 键不同）
      const distribution = lineRaw !== null ? await queryDistribution(sql, days, lineRaw) : {};
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({
        days,
        bucket,
        line: lineRaw,
        curves,
        distribution,
        subjects,
        limit_hits: limitHits,
      });
    } catch {
      return fail(res, 503, 'store_unavailable');
    }
  };
}

/** 惰性绑定生产库（模块加载期不读连接串） */
export default function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
  return createStatsHandler(getProdSql())(req, res);
}

```

━━━ 源码 api/admin/logout.ts ━━━

```ts
// admin 登出端点 /api/admin/logout：过期 Cookie（HttpOnly Cookie JS 不可删，须服务端 Set-Cookie 覆盖）
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { SESSION_COOKIE_NAME } from '../../lib/session';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
  if (req.method !== 'POST') {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Set-Cookie', `${SESSION_COOKIE_NAME}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`);
  return res.status(200).json({ ok: true });
}

```

━━━ 源码 api/cron/cleanup.ts ━━━

```ts
// 保留期清理 /api/cron/cleanup（spec usage-telemetry R7，design D7）
// Vercel cron 以 Authorization: Bearer $CRON_SECRET 调用（官方机制）；未授权 401
// 工厂模式：集成测试以 createCleanupHandler(测试库连接) 注入真实 Neon 测试分支
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { firstOf, timingSafeStringEqual } from '../../lib/util';
import { runCleanup } from '../../lib/store';
import { getProdSql, type Sql } from '../../lib/db';

function fail(res: VercelResponse, status: number, code: string): VercelResponse {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json({ error: code });
}

export function createCleanupHandler(sql: Sql) {
  return async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
    if (req.method !== 'GET' && req.method !== 'POST') return fail(res, 405, 'method_not_allowed');

    const expected = process.env.CRON_SECRET ?? '';
    const auth = firstOf(req.headers.authorization) ?? '';
    const m = /^Bearer\s+(.+)$/.exec(auth.trim());
    const presented = m && m[1] ? m[1].trim() : '';
    if (expected === '' || !timingSafeStringEqual(presented, expected)) {
      return fail(res, 401, 'unauthorized');
    }

    try {
      const outcome = await runCleanup(sql);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json(outcome);
    } catch {
      return fail(res, 503, 'store_unavailable');
    }
  };
}

/** 惰性绑定生产库（模块加载期不读连接串） */
export default function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
  return createCleanupHandler(getProdSql())(req, res);
}

```

━━━ schema.sql ━━━

```ts
-- usage_admin 生产库 schema（design D4 v2.9）
-- 无内容哈希字段、无 v 字段（第三轮 P2-3）；测试库标记表 contract_marker 不在本文件
-- （测试库标记表初始化走 scripts/init-test-db.mjs，严禁写入生产库——第八轮 P2-1）

CREATE TABLE IF NOT EXISTS events (
  id bigserial PRIMARY KEY,
  event_id text NOT NULL UNIQUE,
  ts timestamptz NOT NULL DEFAULT now(),
  env text NOT NULL CHECK (env IN ('prod', 'test')),
  product_line text NOT NULL,
  action text NOT NULL,
  ok boolean NOT NULL,
  err_kind text CHECK (err_kind IS NULL OR err_kind IN ('render', 'upstream_timeout', 'deadline', 'other')),
  params jsonb NOT NULL DEFAULT '{}'::jsonb,
  subject_kind text,
  subject_hash text,
  reserved jsonb
);

CREATE INDEX IF NOT EXISTS idx_events_line_ts ON events (product_line, ts);
CREATE INDEX IF NOT EXISTS idx_events_subject_ts ON events (subject_hash, ts) WHERE env = 'prod';

CREATE TABLE IF NOT EXISTS counters (
  env text NOT NULL,
  product_line text NOT NULL,
  day date NOT NULL,
  n bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (env, product_line, day)
);

CREATE TABLE IF NOT EXISTS login_failures (
  id bigserial PRIMARY KEY,
  ip_hash text NOT NULL,
  account text NOT NULL,
  ts timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_login_failures_ts ON login_failures (ts);

```

━━━ 集成测试 track（全文） ━━━

```ts
// ingest 端点集成测试（tasks 1.3/1.4）：本地 ingest handler + 真实 Neon 测试分支（原则 6 零 Mock 零跳过）
// 环境守卫：DATABASE_URL_TEST 未设置/指向非测试库即失败；测试前后清空测试库（原则 7）
// 生产测试令牌不参与本套件（design D2：集成测试一律连测试分支）
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import trackHandler from '../../api/track';
import { recordEvent } from '../../lib/store';
import type { StoredEvent } from '../../lib/ingest';
import {
  SENTINEL,
  assertTestMarker,
  cleanTestDb,
  fakeReq,
  fakeRes,
  getTestSqlGuarded,
  loadTestEnv,
  randomHex16,
  withEnv,
  type Sql,
} from '../helpers';

let sql: Sql;

beforeAll(async () => {
  loadTestEnv();
  sql = getTestSqlGuarded();
  await assertTestMarker(sql);
  await cleanTestDb(sql);
});

afterAll(async () => {
  await cleanTestDb(sql);
});

const TOKENS = {
  INGEST_TOKEN_QR_TEST: 'local-qr-test-token',
  INGEST_TOKEN_WM_TEST: 'local-wm-test-token',
  INGEST_TOKEN_CMP_TEST: 'local-cmp-test-token',
  INGEST_TOKEN_SCAN_TEST: 'local-scan-test-token',
};

const HEX16 = 'a1b2c3d4e5f60718';

const ev = (over: Partial<StoredEvent>): StoredEvent => ({
  event_id: randomHex16(),
  env: 'test',
  product_line: 'qr',
  action: 'render',
  ok: true,
  err_kind: null,
  params: {},
  subject_kind: null,
  subject_hash: null,
  ...over,
});

async function oneRow(eventId: string): Promise<Record<string, unknown> | undefined> {
  const rows = (await sql.query('SELECT * FROM events WHERE event_id = $1', [eventId])) as Array<
    Record<string, unknown>
  >;
  return rows[0];
}

async function sentinelCount(): Promise<number> {
  const rows = (await sql.query(
    `SELECT count(*)::int AS n FROM events WHERE to_jsonb(events)::text LIKE '%PRIVACY-SENTINEL%'`,
    [],
  )) as Array<{ n: number }>;
  return rows[0]?.n ?? 0;
}

async function todayCounter(env: string, line: string): Promise<number> {
  const rows = (await sql.query(
    `SELECT n::int AS n FROM counters WHERE env = $1 AND product_line = $2 AND day = (now() AT TIME ZONE 'Asia/Shanghai')::date`,
    [env, line],
  )) as Array<{ n: number }>;
  return rows[0]?.n ?? 0;
}

describe('ingest /api/track 集成（真实 Neon 测试分支）', () => {
  it('测试令牌通道 qr 事件落库：env=test、档位保留、X-Event-Id 响应头、计数器递增', async () => {
    await withEnv(TOKENS, async () => {
      const eid = randomHex16();
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { authorization: 'Bearer local-qr-test-token', origin: 'https://evil.example' },
          body: JSON.stringify({ event_id: eid, product_line: 'qr', action: 'render', ok: true, params: { type: 'code128', size: '500' } }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(200);
      expect(res.headers['X-Event-Id']).toBe(eid);
      const row = await oneRow(eid);
      expect(row).toBeDefined();
      expect(row?.env).toBe('test');
      expect(row?.product_line).toBe('qr');
      expect(row?.action).toBe('render');
      expect(row?.ok).toBe(true);
      expect(row?.params).toEqual({ type: 'code128', size: '500' });
      expect(row?.subject_kind).toBeNull();
      expect(await todayCounter('test', 'qr')).toBeGreaterThanOrEqual(1);
    });
  });

  it('qr 事件带合法 subject_hash → subject_kind=tenant_key 派生落库', async () => {
    await withEnv(TOKENS, async () => {
      const eid = randomHex16();
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { authorization: 'Bearer local-qr-test-token' },
          body: JSON.stringify({ event_id: eid, product_line: 'qr', action: 'render', ok: true, subject_hash: HEX16 }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(200);
      const row = await oneRow(eid);
      expect(row?.subject_hash).toBe(HEX16);
      expect(row?.subject_kind).toBe('tenant_key');
    });
  });

  it('未知令牌 → 401，响应不含所呈令牌内容', async () => {
    await withEnv(TOKENS, async () => {
      const res = fakeRes();
      await trackHandler(
        fakeReq({ headers: { authorization: 'Bearer wrong-token-value' }, body: '{}' }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(401);
      expect(JSON.stringify(res.jsonBody)).not.toContain('wrong-token-value');
    });
  });

  it('哨兵值：顶层未知字段整事件 4xx；库内全字段无哨兵；错误响应无哨兵', async () => {
    await withEnv(TOKENS, async () => {
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { authorization: 'Bearer local-qr-test-token' },
          body: JSON.stringify({
            event_id: randomHex16(),
            product_line: 'qr',
            action: 'render',
            ok: true,
            data: SENTINEL,
          }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(400);
      expect(JSON.stringify(res.jsonBody)).not.toContain(SENTINEL);
      expect(await sentinelCount()).toBe(0);
    });
  });

  it('哨兵值（wm params 内 text/src 键）剥离后入库，库内无哨兵', async () => {
    await withEnv(TOKENS, async () => {
      const eid = randomHex16();
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { authorization: 'Bearer local-wm-test-token' },
          body: JSON.stringify({
            event_id: eid,
            product_line: 'wm',
            action: 'render',
            ok: true,
            params: { type: 'text', pos: 'tl', text: SENTINEL, src: SENTINEL },
          }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(200);
      const row = await oneRow(eid);
      expect(row?.params).toEqual({ type: 'text', pos: 'tl' });
      expect(JSON.stringify(row)).not.toContain(SENTINEL);
      expect(await sentinelCount()).toBe(0);
    });
  });

  it('不持久化 Cookie/IP/UA/Referer：events 表结构封闭，无任何请求头类列', async () => {
    const rows = (await sql.query(
      `SELECT column_name FROM information_schema.columns WHERE table_name = 'events' ORDER BY column_name`,
      [],
    )) as Array<{ column_name: string }>;
    const cols = rows.map((r) => r.column_name).sort();
    expect(cols).toEqual([
      'action',
      'env',
      'err_kind',
      'event_id',
      'id',
      'ok',
      'params',
      'product_line',
      'reserved',
      'subject_hash',
      'subject_kind',
      'ts',
    ]);
    for (const banned of ['cookie', 'ip', 'user_agent', 'referer', 'ua', 'data', 'src', 'text']) {
      expect(cols).not.toContain(banned);
    }
  });

  it('scan 线非空 subject_hash → 400 subject_forbidden，不落库', async () => {
    await withEnv(TOKENS, async () => {
      const eid = randomHex16();
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { authorization: 'Bearer local-scan-test-token' },
          body: JSON.stringify({ event_id: eid, product_line: 'scan', action: 'decode', ok: true, subject_hash: HEX16 }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(400);
      expect(res.jsonBody).toEqual({ error: 'subject_forbidden' });
      expect(await oneRow(eid)).toBeUndefined();
    });
  });

  it('浏览器 Origin 通道：localhost + 显式开关 → print_dock visit 落 test 桶', async () => {
    await withEnv({ ...TOKENS, ALLOW_LOCALHOST_ORIGIN: '1' }, async () => {
      const eid = randomHex16();
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { origin: 'http://localhost:5173' },
          body: JSON.stringify({ event_id: eid, product_line: 'print_dock', action: 'visit', ok: true }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(200);
      const row = await oneRow(eid);
      expect(row?.env).toBe('test');
      expect(row?.product_line).toBe('print_dock');
    });
  });

  it('浏览器通道：陌生 Origin 403；缺 Origin 403；带 subject_hash 400', async () => {
    await withEnv({ ALLOW_LOCALHOST_ORIGIN: '1' }, async () => {
      const mk = async (origin: string | undefined, withSubject: boolean): Promise<number> => {
        const res = fakeRes();
        const body: Record<string, unknown> = {
          event_id: randomHex16(),
          product_line: 'print_dock',
          action: 'visit',
          ok: true,
        };
        if (withSubject) body.subject_hash = '';
        await trackHandler(fakeReq({ headers: origin ? { origin } : {}, body: JSON.stringify(body) }) as never, res as never);
        return res.statusCode as number;
      };
      expect(await mk('https://evil.example', false)).toBe(403);
      expect(await mk(undefined, false)).toBe(403);
      expect(await mk('http://localhost:5173', true)).toBe(400);
    });
  });

  it('deadline 自愈（点名场景一）：deadline 已报 → 同 event_id 补发 ok=true 修正为成功', async () => {
    const e = ev({ ok: false, err_kind: 'deadline' });
    await recordEvent(sql, e, 100000);
    const healed = await recordEvent(sql, { ...e, ok: true, err_kind: null }, 100000);
    expect(healed.accepted).toBe(true);
    const row = await oneRow(e.event_id);
    expect(row?.ok).toBe(true);
    expect(row?.err_kind).toBeNull();
  });

  it('deadline 重试不自翻（点名场景二）：deadline 再次上报不改变既有记录', async () => {
    const e = ev({ ok: false, err_kind: 'deadline' });
    await recordEvent(sql, e, 100000);
    const again = await recordEvent(sql, { ...e, ok: false, err_kind: 'deadline' }, 100000);
    expect(again.accepted).toBe(false);
    const row = await oneRow(e.event_id);
    expect(row?.ok).toBe(false);
    expect(row?.err_kind).toBe('deadline');
  });

  it('跨线不改写（点名场景三）：qr deadline 记录不被 wm 成功事件改写', async () => {
    const e = ev({ ok: false, err_kind: 'deadline' });
    await recordEvent(sql, e, 100000);
    const cross = await recordEvent(
      sql,
      { ...e, product_line: 'wm', ok: true, err_kind: null },
      100000,
    );
    expect(cross.accepted).toBe(false);
    const rows = (await sql.query('SELECT * FROM events WHERE event_id = $1', [e.event_id])) as Array<
      Record<string, unknown>
    >;
    expect(rows).toHaveLength(1);
    expect(rows[0]?.product_line).toBe('qr');
    expect(rows[0]?.ok).toBe(false);
    expect(rows[0]?.err_kind).toBe('deadline');
  });

  it('跨环境不改写（点名场景四）：test deadline 记录不被 prod 成功事件改写（同库唯一键，不产生第二行）', async () => {
    const e = ev({ ok: false, err_kind: 'deadline' });
    await recordEvent(sql, e, 100000);
    const crossEnv = await recordEvent(
      sql,
      { ...e, env: 'prod', ok: true, err_kind: null },
      100000,
    );
    expect(crossEnv.accepted).toBe(false);
    const rows = (await sql.query('SELECT * FROM events WHERE event_id = $1', [e.event_id])) as Array<
      Record<string, unknown>
    >;
    expect(rows).toHaveLength(1);
    expect(rows[0]?.env).toBe('test');
    expect(rows[0]?.err_kind).toBe('deadline');
  });

  it('按线日写入上限：test 线限额 3 → 第 4 件 429（含 X-Event-Id），计数器如实记 4', async () => {
    await withEnv({ ...TOKENS, INGEST_DAILY_LIMIT_TEST_QR: '3' }, async () => {
      await sql.query('DELETE FROM counters', []);
      const fire = async (eid: string): Promise<number> => {
        const res = fakeRes();
        await trackHandler(
          fakeReq({
            headers: { authorization: 'Bearer local-qr-test-token' },
            body: JSON.stringify({ event_id: eid, product_line: 'qr', action: 'render', ok: true }),
          }) as never,
          res as never,
        );
        return res.statusCode as number;
      };
      expect(await fire(randomHex16())).toBe(200);
      expect(await fire(randomHex16())).toBe(200);
      expect(await fire(randomHex16())).toBe(200);
      const overEid = randomHex16();
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { authorization: 'Bearer local-qr-test-token' },
          body: JSON.stringify({ event_id: overEid, product_line: 'qr', action: 'render', ok: true }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(429);
      expect(res.headers['X-Event-Id']).toBe(overEid);
      expect(await todayCounter('test', 'qr')).toBe(4);
    });
  });

  it('2KB 原始字节上限：超限 413；非法 JSON 400', async () => {
    await withEnv(TOKENS, async () => {
      const bigRes = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { authorization: 'Bearer local-qr-test-token' },
          body: `{"x":"${'a'.repeat(3000)}"}`,
        }) as never,
        bigRes as never,
      );
      expect(bigRes.statusCode).toBe(413);

      const badRes = fakeRes();
      await trackHandler(
        fakeReq({ headers: { authorization: 'Bearer local-qr-test-token' }, body: '{oops' }) as never,
        badRes as never,
      );
      expect(badRes.statusCode).toBe(400);
    });
  });

  it('方法与通道纪律：GET → 405', async () => {
    const res = fakeRes();
    await trackHandler(fakeReq({ method: 'GET' }) as never, res as never);
    expect(res.statusCode).toBe(405);
  });
});

```

━━━ 集成测试 stats（全文） ━━━

```ts
// 聚合查询集成测试（tasks 1.4）：createStatsHandler 注入真实 Neon 测试分支
// 验证：会话守门 401、env='prod' 过滤、曲线/档位分布/活跃主体/触顶标记
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createStatsHandler } from '../../api/admin/stats';
import { signSession, SESSION_COOKIE_NAME } from '../../lib/session';
import { recordEvent } from '../../lib/store';
import type { StoredEvent } from '../../lib/ingest';
import {
  assertTestMarker,
  cleanTestDb,
  fakeReq,
  fakeRes,
  getTestSqlGuarded,
  loadTestEnv,
  randomHex16,
  withEnv,
  type Sql,
} from '../helpers';

let sql: Sql;

beforeAll(async () => {
  loadTestEnv();
  sql = getTestSqlGuarded();
  await assertTestMarker(sql);
  await cleanTestDb(sql);
});

afterAll(async () => {
  await cleanTestDb(sql);
});

const HEX16 = 'b2c3d4e5f60718a1';
const SECRET = 'stats-integration-session-secret';

const ev = (over: Partial<StoredEvent>): StoredEvent => ({
  event_id: randomHex16(),
  env: 'prod',
  product_line: 'qr',
  action: 'render',
  ok: true,
  err_kind: null,
  params: { type: 'qr', size: '300', ec: 'H' },
  subject_kind: null,
  subject_hash: null,
  ...over,
});

async function callStats(query: Record<string, string>, cookie?: string): Promise<ReturnType<typeof fakeRes>> {
  const res = fakeRes();
  const handler = createStatsHandler(sql);
  await handler(
    fakeReq({
      method: 'GET',
      headers: cookie ? { cookie: cookie } : {},
      query,
    }) as never,
    res as never,
  );
  return res;
}

describe('聚合查询 /api/admin/stats 集成（真实 Neon 测试分支）', () => {
  it('未认证 → 401，响应体不含任何事件字段', async () => {
    await withEnv({ SESSION_SECRET: SECRET }, async () => {
      const res = await callStats({ days: '7' });
      expect(res.statusCode).toBe(401);
      expect(JSON.stringify(res.jsonBody)).toBe(JSON.stringify({ error: 'unauthorized' }));
    });
  });

  it('认证后返回曲线/主体/触顶；env=prod 过滤（seed 2 件 prod + 1 件 test 只见 prod）', async () => {
    await withEnv({ SESSION_SECRET: SECRET }, async () => {
      const hash = HEX16;
      await recordEvent(sql, ev({ subject_hash: hash, subject_kind: 'tenant_key' }), 100000);
      await recordEvent(sql, ev({ ok: false, err_kind: 'render', params: { type: 'ean13' } }), 100000);
      await recordEvent(sql, ev({ env: 'test' }), 100000);

      const token = signSession(SECRET, { u: 'admin', exp: Date.now() + 60_000 });
      const res = await callStats({ days: '7', bucket: 'day', line: 'qr' }, `${SESSION_COOKIE_NAME}=${token}`);
      expect(res.statusCode).toBe(200);
      const body = res.jsonBody as {
        days: number;
        bucket: string;
        line: string | null;
        curves: Array<{ bucket: string; total: number; errors: number }>;
        distribution: Record<string, Record<string, number>>;
        subjects: Array<{ subject_kind: string | null; subject_hash: string; n: number }>;
        limit_hits: Array<{ env: string; product_line: string; n: number }>;
      };
      expect(body.days).toBe(7);
      expect(body.bucket).toBe('day');
      expect(body.line).toBe('qr');
      const total = body.curves.reduce((s, c) => s + c.total, 0);
      const errors = body.curves.reduce((s, c) => s + c.errors, 0);
      expect(total).toBe(2); // 仅 prod 两件（test 件被 env 过滤）
      expect(errors).toBe(1);
      expect(body.subjects.some((s) => s.subject_hash === hash && s.subject_kind === 'tenant_key')).toBe(true);
      // 档位分布：白名单键齐备且聚合到种子值
      expect(Object.keys(body.distribution).sort()).toEqual(['ec', 'size', 'type']);
      expect(body.distribution.type?.qr).toBeGreaterThanOrEqual(1);
      expect(body.distribution.type?.ean13).toBeGreaterThanOrEqual(1);
    });
  });

  it('无 line 参数：distribution 为空表，曲线为全线聚合', async () => {
    await withEnv({ SESSION_SECRET: SECRET }, async () => {
      const token = signSession(SECRET, { u: 'admin', exp: Date.now() + 60_000 });
      const res = await callStats({ days: '30' }, `${SESSION_COOKIE_NAME}=${token}`);
      expect(res.statusCode).toBe(200);
      const body = res.jsonBody as { line: null; distribution: Record<string, never>; curves: unknown[] };
      expect(body.line).toBeNull();
      expect(Object.keys(body.distribution)).toEqual([]);
      expect(Array.isArray(body.curves)).toBe(true);
    });
  });

  it('按小时桶聚合（bucket=hour）：不同小时事件分桶、日桶参数回退 day', async () => {
    await withEnv({ SESSION_SECRET: SECRET }, async () => {
      // 两件落库事件天然同小时附近（now()），hour 桶应聚出 ≥1 个桶且总数=2
      await sql.query('DELETE FROM events', []); // 清前一用例 seed，保证计数归属本用例
      await recordEvent(sql, ev({}), 100000);
      await recordEvent(sql, ev({}), 100000);
      const token = signSession(SECRET, { u: 'admin', exp: Date.now() + 60_000 });
      const res = await callStats({ days: '1', bucket: 'hour', line: 'qr' }, `${SESSION_COOKIE_NAME}=${token}`);
      expect(res.statusCode).toBe(200);
      const body = res.jsonBody as { bucket: string; curves: Array<{ bucket: string; total: number }> };
      expect(body.bucket).toBe('hour');
      const total = body.curves.reduce((s, c) => s + c.total, 0);
      expect(total).toBe(2);
      // 桶键为合法时刻（date_trunc hour 产物）
      expect(body.curves.every((c) => !Number.isNaN(Date.parse(c.bucket)))).toBe(true);
    });
  });

  it('参数校验：days 非白名单 400；line 非白名单 400', async () => {
    await withEnv({ SESSION_SECRET: SECRET }, async () => {
      const token = signSession(SECRET, { u: 'admin', exp: Date.now() + 60_000 });
      expect((await callStats({ days: '45' }, `${SESSION_COOKIE_NAME}=${token}`)).statusCode).toBe(400);
      expect((await callStats({ days: '7', line: 'nope' }, `${SESSION_COOKIE_NAME}=${token}`)).statusCode).toBe(400);
      expect((await callStats({ days: 'abc' }, `${SESSION_COOKIE_NAME}=${token}`)).statusCode).toBe(400);
    });
  });

  it('当日触顶标记：counters 超上限的行进入 limit_hits', async () => {
    await withEnv({ SESSION_SECRET: SECRET }, async () => {
      await sql.query(
        `INSERT INTO counters (env, product_line, day, n) VALUES ('test', 'qr', (now() AT TIME ZONE 'Asia/Shanghai')::date, 9999)
         ON CONFLICT (env, product_line, day) DO UPDATE SET n = 9999`,
        [],
      );
      const token = signSession(SECRET, { u: 'admin', exp: Date.now() + 60_000 });
      const res = await callStats({ days: '1' }, `${SESSION_COOKIE_NAME}=${token}`);
      expect(res.statusCode).toBe(200);
      const body = res.jsonBody as { limit_hits: Array<{ env: string; product_line: string; n: number }> };
      expect(body.limit_hits).toContainEqual({ env: 'test', product_line: 'qr', n: 9999 });
    });
  });

  it('方法纪律：POST → 405；过期会话 → 401', async () => {
    await withEnv({ SESSION_SECRET: SECRET }, async () => {
      const res = fakeRes();
      const handler = createStatsHandler(sql);
      await handler(fakeReq({ method: 'POST', query: { days: '7' } }) as never, res as never);
      expect(res.statusCode).toBe(405);

      const expired = signSession(SECRET, { u: 'admin', exp: Date.now() - 1 });
      const res2 = await callStats({ days: '7' }, `${SESSION_COOKIE_NAME}=${expired}`);
      expect(res2.statusCode).toBe(401);
    });
  });
});

```

━━━ 集成测试 login（全文） ━━━

```ts
// 登录会话集成测试（tasks 3.2）：真实 Neon 测试分支（login_failures 落库 / 锁定 / 全局冷却）
// 覆盖：凭据校验、__Host- Cookie 属性、失败锁定 423+Retry-After、窗口过期放行、全局冷却、Origin 白名单、方法/启动校验纪律
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createLoginHandler } from '../../api/admin/login';
import { default as logoutHandler } from '../../api/admin/logout';
import { verifySession, SESSION_COOKIE_NAME } from '../../lib/session';
import { ipHashOf, recordLoginFailure } from '../../lib/login-guard';
import {
  assertTestMarker,
  cleanTestDb,
  fakeReq,
  fakeRes,
  getTestSqlGuarded,
  loadTestEnv,
  withEnv,
  type Sql,
} from '../helpers';

let sql: Sql;

beforeAll(async () => {
  loadTestEnv();
  sql = getTestSqlGuarded();
  await assertTestMarker(sql);
  await cleanTestDb(sql);
});

afterAll(async () => {
  await cleanTestDb(sql);
});

beforeEach(async () => {
  await sql.query('DELETE FROM login_failures', []);
});

const ADMIN_USER = 'ops-admin';
const ADMIN_PASS = 'correct-horse-battery-staple-0x!'; // 32 字符（≥20 启动校验线）
const SECRET = 'login-integration-session-secret';
const BASE_ENV = { USAGE_ADMIN_USER: ADMIN_USER, USAGE_ADMIN_PASSWORD: ADMIN_PASS, SESSION_SECRET: SECRET };

interface LoginCall {
  headers?: Record<string, string>;
  body?: unknown;
  env?: Record<string, string | undefined>;
}

async function callLogin(over: LoginCall): Promise<ReturnType<typeof fakeRes>> {
  const res = fakeRes();
  const handler = createLoginHandler(sql);
  await handler(fakeReq({ method: 'POST', headers: over.headers ?? {}, body: over.body }) as never, res as never);
  return res;
}

/** 在缺省合格凭据 env 下调用（可覆盖个别变量） */
async function callLoginWithEnv(over: LoginCall): Promise<ReturnType<typeof fakeRes>> {
  let out: ReturnType<typeof fakeRes> | undefined;
  await withEnv({ ...BASE_ENV, ...over.env }, async () => {
    out = await callLogin(over);
  });
  return out as ReturnType<typeof fakeRes>;
}

const goodBody = { username: ADMIN_USER, password: ADMIN_PASS };
const XFF = 'x-forwarded-for';

describe('登录 /api/admin/login 集成（真实 Neon 测试分支）', () => {
  it('正确凭据 → 200 + __Host- Cookie 全属性 + 会话可验证 + 不落失败行', async () => {
    const res = await callLoginWithEnv({ body: goodBody, headers: { [XFF]: '203.0.113.1' } });
    expect(res.statusCode).toBe(200);
    expect(res.jsonBody).toEqual({ ok: true });
    const cookie = res.headers['Set-Cookie'];
    expect(typeof cookie).toBe('string');
    expect(cookie?.startsWith(`${SESSION_COOKIE_NAME}=`)).toBe(true);
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Secure');
    expect(cookie).toContain('SameSite=Strict');
    expect(cookie).toContain('Path=/');
    expect(cookie).toContain('Max-Age=604800');
    const token = (cookie?.split(';')[0] ?? '').slice(`${SESSION_COOKIE_NAME}=`.length);
    const session = verifySession(SECRET, token);
    expect(session?.u).toBe(ADMIN_USER);
    const rows = (await sql.query('SELECT count(*)::int AS n FROM login_failures', [])) as Array<{ n: number }>;
    expect(rows[0]?.n).toBe(0);
  });

  it('错误密码 / 错误用户名 → 同一 401 文案（不透露哪个错）+ 失败行按 ip_hash×账号 落库', async () => {
    const wrongPass = await callLoginWithEnv({
      body: { username: ADMIN_USER, password: 'no-such-password-entirely-wrong!' },
      headers: { [XFF]: '203.0.113.2' },
    });
    expect(wrongPass.statusCode).toBe(401);
    expect(wrongPass.jsonBody).toEqual({ error: 'invalid_credentials' });

    const wrongUser = await callLoginWithEnv({
      body: { username: 'someone-else', password: ADMIN_PASS },
      headers: { [XFF]: '203.0.113.2' },
    });
    expect(wrongUser.statusCode).toBe(401);
    expect(wrongUser.jsonBody).toEqual(wrongPass.jsonBody);

    const rows = (await sql.query(
      'SELECT ip_hash, account FROM login_failures ORDER BY id',
      [],
    )) as Array<{ ip_hash: string; account: string }>;
    expect(rows).toHaveLength(2);
    expect(rows[0]!).toEqual({ ip_hash: ipHashOf('203.0.113.2'), account: ADMIN_USER });
    expect(rows[1]!).toEqual({ ip_hash: ipHashOf('203.0.113.2'), account: 'someone-else' });
  });

  it('同 IP×账号连续 5 次失败 → 第 6 次尝试 423 locked + Retry-After（锁定先于凭据判定）', async () => {
    const headers = { [XFF]: '198.51.100.7' };
    for (let i = 0; i < 5; i++) {
      const res = await callLoginWithEnv({ body: { username: ADMIN_USER, password: `bad-pass-${i}xxxxxxxxxxxx` }, headers });
      expect(res.statusCode).toBe(401);
    }
    // 第 6 次：即使凭据正确也被锁
    const locked = await callLoginWithEnv({ body: goodBody, headers });
    expect(locked.statusCode).toBe(423);
    expect(locked.jsonBody).toEqual({ error: 'locked' });
    const retryAfter = Number(locked.headers['Retry-After']);
    expect(Number.isInteger(retryAfter)).toBe(true);
    expect(retryAfter).toBeGreaterThanOrEqual(1);
    expect(retryAfter).toBeLessThanOrEqual(600); // 窗口 10 分钟

    // 其他 IP 或其他账号不受牵连（IP×账号 维度隔离）
    const otherIp = await callLoginWithEnv({ body: goodBody, headers: { [XFF]: '198.51.100.8' } });
    expect(otherIp.statusCode).toBe(200);
  });

  it('锁定窗口过期（ts 回拨 11 分钟）→ 放行，正确凭据 200', async () => {
    const headers = { [XFF]: '198.51.100.9' };
    for (let i = 0; i < 5; i++) {
      await callLoginWithEnv({ body: { username: ADMIN_USER, password: `bad-pass-${i}xxxxxxxxxxxx` }, headers });
    }
    expect((await callLoginWithEnv({ body: goodBody, headers })).statusCode).toBe(423);
    await sql.query(`UPDATE login_failures SET ts = now() - INTERVAL '11 minutes' WHERE account = $1`, [ADMIN_USER]);
    const res = await callLoginWithEnv({ body: goodBody, headers });
    expect(res.statusCode).toBe(200);
    expect(res.jsonBody).toEqual({ ok: true });
  });

  it('全局冷却：窗口内 20 次失败 → 一律 423（含正确凭据）；最早失败回拨 31 分钟 → 解除', async () => {
    for (let i = 0; i < 20; i++) {
      await recordLoginFailure(sql, `deadbeef${String(i).padStart(8, '0')}`, `attacker-${i}`);
    }
    const res = await callLoginWithEnv({ body: goodBody, headers: { [XFF]: '203.0.113.30' } });
    expect(res.statusCode).toBe(423);
    expect(res.jsonBody).toEqual({ error: 'locked' });
    const retryAfter = Number(res.headers['Retry-After']);
    expect(Number.isInteger(retryAfter)).toBe(true);
    expect(retryAfter).toBeGreaterThanOrEqual(1);
    expect(retryAfter).toBeLessThanOrEqual(1800); // 冷却 30 分钟

    // 最早失败行移出冷却窗口 → 全局计数仍 ≥20 但 earliest+30min ≤ now → 放行
    await sql.query(
      `UPDATE login_failures SET ts = now() - INTERVAL '31 minutes' WHERE account = 'attacker-0'`,
      [],
    );
    const ok = await callLoginWithEnv({ body: goodBody, headers: { [XFF]: '203.0.113.30' } });
    expect(ok.statusCode).toBe(200);
  });

  it('Origin 校验：陌生源 403；生产同源放行；localhost 需 ALLOW_LOCALHOST_ORIGIN=1；无 Origin 放行', async () => {
    const evil = await callLoginWithEnv({ body: goodBody, headers: { origin: 'https://evil.example' } });
    expect(evil.statusCode).toBe(403);
    expect(evil.jsonBody).toEqual({ error: 'origin_forbidden' });

    const prod = await callLoginWithEnv({ body: goodBody, headers: { origin: 'https://admin.snapdiff.app' } });
    expect(prod.statusCode).toBe(200);

    const localDenied = await callLoginWithEnv({
      body: goodBody,
      headers: { origin: 'http://localhost:5173' },
      env: { ALLOW_LOCALHOST_ORIGIN: undefined },
    });
    expect(localDenied.statusCode).toBe(403);

    const localAllowed = await callLoginWithEnv({
      body: goodBody,
      headers: { origin: 'http://localhost:5173' },
      env: { ALLOW_LOCALHOST_ORIGIN: '1' },
    });
    expect(localAllowed.statusCode).toBe(200);

    const noOrigin = await callLoginWithEnv({ body: goodBody });
    expect(noOrigin.statusCode).toBe(200);
  });

  it('方法与启动校验纪律：GET 405；缺凭据 env 503；弱密码 503；body 缺字段 400', async () => {
    const get = fakeRes();
    const handler = createLoginHandler(sql);
    await handler(fakeReq({ method: 'GET' }) as never, get as never);
    expect(get.statusCode).toBe(405);

    const missingEnv = await callLoginWithEnv({ body: goodBody, env: { USAGE_ADMIN_PASSWORD: undefined } });
    expect(missingEnv.statusCode).toBe(503);
    expect(missingEnv.jsonBody).toEqual({ error: 'login_unavailable' });

    const weak = await callLoginWithEnv({ body: goodBody, env: { USAGE_ADMIN_PASSWORD: 'short' } });
    expect(weak.statusCode).toBe(503);
    expect(weak.jsonBody).toEqual({ error: 'login_unavailable' });

    const noBody = await callLoginWithEnv({ body: {} });
    expect(noBody.statusCode).toBe(400);
    expect(noBody.jsonBody).toEqual({ error: 'missing_credentials' });

    const halfBody = await callLoginWithEnv({ body: { username: ADMIN_USER } });
    expect(halfBody.statusCode).toBe(400);
  });
});

describe('登出 /api/admin/logout', () => {
  it('POST → 200 + 同名 Cookie Max-Age=0 过期覆盖；GET → 405', async () => {
    const res = fakeRes();
    await logoutHandler(fakeReq({ method: 'POST' }) as never, res as never);
    expect(res.statusCode).toBe(200);
    expect(res.jsonBody).toEqual({ ok: true });
    const cookie = res.headers['Set-Cookie'];
    expect(cookie?.startsWith(`${SESSION_COOKIE_NAME}=`)).toBe(true);
    expect(cookie).toContain('Max-Age=0');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Secure');
    expect(cookie).toContain('SameSite=Strict');

    const get = fakeRes();
    await logoutHandler(fakeReq({ method: 'GET' }) as never, get as never);
    expect(get.statusCode).toBe(405);
  });
});

```

━━━ 集成测试 cleanup（全文） ━━━

```ts
// 保留期清理集成测试（tasks 1.5）：CRON_SECRET Bearer 校验（未授权 401）
// + 92 天/24h 边界（Asia/Shanghai 对齐）真实删行于测试分支
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createCleanupHandler } from '../../api/cron/cleanup';
import {
  assertTestMarker,
  cleanTestDb,
  fakeReq,
  fakeRes,
  getTestSqlGuarded,
  loadTestEnv,
  randomHex16,
  withEnv,
  type Sql,
} from '../helpers';

let sql: Sql;

beforeAll(async () => {
  loadTestEnv();
  sql = getTestSqlGuarded();
  await assertTestMarker(sql);
  await cleanTestDb(sql);
});

afterAll(async () => {
  await cleanTestDb(sql);
});

const SECRET = 'cleanup-integration-cron-secret';

async function insertOldEvent(daysAgo: number, eid: string): Promise<void> {
  await sql.query(
    `INSERT INTO events (event_id, ts, env, product_line, action, ok, err_kind, params)
     VALUES ($1, now() - ($2::int * INTERVAL '1 day'), 'prod', 'qr', 'render', true, NULL, '{}'::jsonb)`,
    [eid, daysAgo],
  );
}

describe('保留期清理 /api/cron/cleanup 集成（真实 Neon 测试分支）', () => {
  it('未授权 401：密钥未配置时一律拒；密钥配置后错误 Bearer 拒', async () => {
    await withEnv({ CRON_SECRET: undefined }, async () => {
      const handler = createCleanupHandler(sql);
      const res = fakeRes();
      await handler(fakeReq({ headers: { authorization: 'Bearer anything' } }) as never, res as never);
      expect(res.statusCode).toBe(401);
    });
    await withEnv({ CRON_SECRET: SECRET }, async () => {
      const handler = createCleanupHandler(sql);
      const res = fakeRes();
      await handler(fakeReq({ headers: { authorization: 'Bearer wrong-secret' } }) as never, res as never);
      expect(res.statusCode).toBe(401);
      const res2 = fakeRes();
      await handler(fakeReq({ headers: {} }) as never, res2 as never);
      expect(res2.statusCode).toBe(401);
    });
  });

  it('92 天边界：93 天前事件被删、91 天前事件保留（上海日对齐滚动）', async () => {
    await withEnv({ CRON_SECRET: SECRET }, async () => {
      const oldEid = randomHex16();
      const keepEid = randomHex16();
      await insertOldEvent(93, oldEid);
      await insertOldEvent(91, keepEid);

      // 登录失败行：25h 前删、2h 前留
      await sql.query(
        `INSERT INTO login_failures (ip_hash, account, ts) VALUES ('aabb', 'admin', now() - INTERVAL '25 hours')`,
        [],
      );
      await sql.query(
        `INSERT INTO login_failures (ip_hash, account, ts) VALUES ('ccdd', 'admin', now() - INTERVAL '2 hours')`,
        [],
      );

      const handler = createCleanupHandler(sql);
      const res = fakeRes();
      await handler(fakeReq({ headers: { authorization: `Bearer ${SECRET}` } }) as never, res as never);
      expect(res.statusCode).toBe(200);
      const body = res.jsonBody as { eventsDeleted: number; loginFailuresDeleted: number };
      expect(body.eventsDeleted).toBeGreaterThanOrEqual(1);
      expect(body.loginFailuresDeleted).toBeGreaterThanOrEqual(1);

      const gone = (await sql.query('SELECT event_id FROM events WHERE event_id = $1', [oldEid])) as unknown[];
      const kept = (await sql.query('SELECT event_id FROM events WHERE event_id = $1', [keepEid])) as unknown[];
      expect(gone).toHaveLength(0);
      expect(kept).toHaveLength(1);

      const lf = (await sql.query('SELECT ip_hash FROM login_failures', [])) as Array<{ ip_hash: string }>;
      expect(lf.map((r) => r.ip_hash)).toEqual(['ccdd']);
    });
  });

  it('方法纪律：PUT → 405', async () => {
    await withEnv({ CRON_SECRET: SECRET }, async () => {
      const handler = createCleanupHandler(sql);
      const res = fakeRes();
      await handler(fakeReq({ method: 'PUT', headers: { authorization: `Bearer ${SECRET}` } }) as never, res as never);
      expect(res.statusCode).toBe(405);
    });
  });
});

```

━━━ site src api.ts + fill.ts + csv.ts ━━━

```ts
// API 封装：/api/admin/stats 查询 + 登录/登出（同源 cookie 自动携带，无需 credentials 选项）
export interface CurveRow {
  bucket: string;
  total: number;
  errors: number;
}

export interface SubjectRow {
  subject_kind: string | null;
  subject_hash: string;
  n: number;
  last_ts?: string;
}

export interface LimitHit {
  env: string;
  product_line: string;
  n: number;
}

export interface StatsResponse {
  days: number;
  bucket: string;
  line: string | null;
  curves: CurveRow[];
  distribution: Record<string, Record<string, number>>;
  subjects: SubjectRow[];
  limit_hits: LimitHit[];
}

export type Bucket = 'day' | 'hour';

/** API 错误：携带状态码与 Retry-After（登录锁定倒计时用） */
export class ApiError extends Error {
  status: number;
  retryAfterSec?: number;
  constructor(status: number, retryAfterSec?: number) {
    super(`api_error_${status}`);
    this.status = status;
    this.retryAfterSec = retryAfterSec;
  }
}

async function raise(res: Response): Promise<never> {
  const ra = res.headers.get('Retry-After');
  const retry = ra !== null && /^\d+$/.test(ra) ? Number(ra) : undefined;
  throw new ApiError(res.status, retry);
}

export async function fetchStats(days: number, bucket: Bucket, line: string): Promise<StatsResponse> {
  // 30s 超时：链路抖动/函数挂起时不得卡死 loading 态（真机验收抓出的「登录中…」永久卡死同源）
  const res = await fetch(`/api/admin/stats?days=${days}&bucket=${bucket}&line=${encodeURIComponent(line)}`, {
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) await raise(res);
  return (await res.json()) as StatsResponse;
}

export async function login(username: string, password: string): Promise<void> {
  const res = await fetch('/api/admin/login', {
    signal: AbortSignal.timeout(30_000),
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) await raise(res);
}

export async function logout(): Promise<void> {
  const res = await fetch('/api/admin/logout', { method: 'POST', signal: AbortSignal.timeout(30_000) });
  if (!res.ok) await raise(res);
}

```

━━━ site src Dashboard.tsx ━━━

```ts
// 仪表盘（tasks 3.3/3.4）：过滤行 → 按线并行取数（「全部」=各线一次调用，满足 spec「各产品线」曲线）
// → 桶补零（零流量桶=真实读数 0）→ 瓦片/曲线/档位分布/活跃主体/触顶条/口径/CSV
// 图例显隐规则（原型）：空态切片隐藏、表格视图隐藏、单系列不配图例盒（标题已说明）
import { useEffect, useMemo, useState } from 'react';
import { ApiError, fetchStats, logout, type Bucket, type StatsResponse } from './api';
import { expectedDayBuckets, expectedHourBuckets, fillCurves, fmt, formatLastTs, shanghaiDate } from './fill';
import { LineChart, type Series } from './charts';
import { DistCard, SubjectsCard, selectDist, type SubjectRowView } from './cards';
import { buildCurvesCsv, buildDistCsv, buildSubjectsCsv, download } from './csv';
import { Glossary } from './glossary';

export const ALL_LINES = ['qr', 'wm', 'cmp', 'print_dock', 'scan'] as const;
export const LINE_NAME: Record<string, string> = {
  qr: '二维码捷径', wm: '图片水印', cmp: '图片压缩', print_dock: '打印台', scan: '条码识别',
};
/* 角色 → 系列色（槽位固定，颜色跟实体不跟排名；与原型/设计令牌一致） */
const LINE_COLOR: Record<string, string> = {
  qr: 'var(--s1-blue)', wm: 'var(--s2-orange)', cmp: 'var(--s3-aqua)',
  print_dock: 'var(--s4-yellow)', scan: 'var(--s5-magenta)',
};
const RANGES = [1, 7, 30, 90];

export function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [range, setRange] = useState(7);
  const [line, setLine] = useState<string | null>(null);
  const [modeVol, setModeVol] = useState<'chart' | 'table'>('chart');
  const [modeErr, setModeErr] = useState<'chart' | 'table'>('chart');
  const [distKey, setDistKey] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [perLine, setPerLine] = useState<Record<string, StatsResponse>>({});
  const [fetchedKey, setFetchedKey] = useState('');

  const shown = line ? [line] : [...ALL_LINES];
  const fetchKey = `${range}|${line ?? 'all'}`;

  useEffect(() => {
    setDistKey(null); // 换线后档位键不残留（键集随线不同）
  }, [line]);

  useEffect(() => {
    let alive = true;
    const lines = line ? [line] : [...ALL_LINES];
    const bucket: Bucket = range === 1 ? 'hour' : 'day';
    setLoading(true);
    setLoadErr(null);
    Promise.all(lines.map((l) => fetchStats(range, bucket, l).then((r) => [l, r] as const)))
      .then((entries) => {
        if (!alive) return;
        setPerLine(Object.fromEntries(entries) as Record<string, StatsResponse>);
        setFetchedKey(`${range}|${line ?? 'all'}`);
        setLoading(false);
      })
      .catch((e) => {
        if (!alive) return;
        setLoadErr(e instanceof ApiError ? `查询失败（HTTP ${e.status}）` : '网络异常，查询失败');
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [range, line, nonce]);

  const ready = !loading && !loadErr && fetchedKey === fetchKey;
  const current = ready ? perLine : null;

  /* 桶轴与各线补零切片（真实 API 只返回有事件的桶；零流量桶必须补 0） */
  const axis = useMemo(() => (range === 1 ? expectedHourBuckets() : expectedDayBuckets(range)), [range]);
  const seriesByLine = useMemo(() => {
    const out: Record<string, ReturnType<typeof fillCurves>> = {};
    for (const l of shown) out[l] = fillCurves(current?.[l]?.curves ?? [], axis);
    return out;
  }, [current, axis, line]); // eslint 不在——shown 随 line 变化已入依赖

  /* 曲线序列（vol 全 0 为有效读数；err 零流量桶=null 断线显「—」） */
  const mkSeries = (pick: (p: { total: number; errors: number }) => number | null): Series[] =>
    shown.map((l) => {
      const pts = seriesByLine[l] ?? [];
      return {
        name: LINE_NAME[l] ?? l,
        color: LINE_COLOR[l] ?? 'var(--s1-blue)',
        points: pts.map(pick),
        labels: pts.map((p) => p.label),
        fulls: pts.map((p) => p.full),
      };
    });
  const volSeries = mkSeries((p) => p.total);
  const errSeries = mkSeries((p) => (p.total ? +((p.errors / p.total) * 100).toFixed(1) : null));
  const volHasData = volSeries.some((s) => s.points.length > 0);
  const errHasData = errSeries.some((s) => s.points.some((v) => v !== null));

  /* 瓦片 */
  const totals = current ? shown.reduce((s, l) => s + (seriesByLine[l]?.reduce((a, p) => a + p.total, 0) ?? 0), 0) : 0;
  const errs = current ? shown.reduce((s, l) => s + (seriesByLine[l]?.reduce((a, p) => a + p.errors, 0) ?? 0), 0) : 0;
  const todayStr = shanghaiDate(0);
  const today = current
    ? shown.reduce((s, l) => s + (seriesByLine[l]?.filter((p) => p.full.startsWith(todayStr)).reduce((a, p) => a + p.total, 0) ?? 0), 0)
    : 0;

  /* 活跃主体合并（kind:hash 同键跨线合并；last 取最近；排序按事件数） */
  const subjectRows = useMemo<SubjectRowView[]>(() => {
    if (!current) return [];
    const acc = new Map<string, { kind: string | null; hash: string; linesArr: string[]; n: number; last: string }>();
    for (const l of shown) {
      for (const s of current[l]?.subjects ?? []) {
        const k = `${s.subject_kind}:${s.subject_hash}`;
        const last = formatLastTs(s.last_ts);
        const prev = acc.get(k);
        const name = LINE_NAME[l] ?? l;
        if (prev) {
          prev.n += s.n;
          if (!prev.linesArr.includes(name)) prev.linesArr.push(name);
          if (last > prev.last) prev.last = last;
        } else {
          acc.set(k, { kind: s.subject_kind, hash: s.subject_hash, linesArr: [name], n: s.n, last });
        }
      }
    }
    return [...acc.values()]
      .sort((a, b) => b.n - a.n)
      .map((r) => ({ kind: r.kind, hash: r.hash, lines: r.linesArr.join('、'), n: r.n, last: r.last }));
  }, [current]);
  const subjCount = current ? subjectRows.length : 0;
  const noSubjectLine = line === 'scan' || line === 'print_dock';

  /* 触顶条（真实 limit_hits；去重、仅 prod；test 行不入运营视图） */
  const limitHits = current
    ? [...new Map(
        shown
          .flatMap((l) => current[l]?.limit_hits ?? [])
          .filter((h) => h.env === 'prod')
          .map((h) => [h.product_line, h] as const),
      ).values()]
    : [];
  const limitText = limitHits
    .map((h) => `${LINE_NAME[h.product_line] ?? h.product_line}线今日埋点写入已触顶（今日已落库 ${fmt(h.n)} 条）：超限埋点事件被拒、不落库（不影响业务渲染），曲线与计数仅含已落库事件。`)
    .join(' ');

  /* 档位（单线才有关） */
  const distribution = line && current ? (current[line]?.distribution ?? null) : null;
  const noParamsKind = line === 'print_dock' ? ('print_dock' as const) : line === 'scan' ? ('scan' as const) : null;
  const sel = selectDist(distribution, distKey);

  /* 导出（守卫：无数据/无线不产出文件——导出内容与当前过滤一致） */
  const exportCurves = () => {
    if (!current) return;
    download(`usage_${line ?? 'all'}_${range}d.csv`, buildCurvesCsv(shown, seriesByLine));
  };
  const exportDist = () => {
    if (!sel) return;
    download(`usage_dist_${line}_${sel.key}_${range}d.csv`, buildDistCsv(sel.key, sel.rows));
  };
  const exportSubjects = () => {
    if (noSubjectLine || !subjectRows.length) return;
    download(`usage_subjects_${line ?? 'all'}_${range}d.csv`, buildSubjectsCsv(subjectRows));
  };

  const doLogout = async () => {
    try {
      await logout();
    } catch {
      // 登出端点异常也回到登录视图（会话过期路径一致）
    }
    onLogout();
  };

  const bucketWord = range === 1 ? '按小时桶（Asia/Shanghai）' : '按日桶（Asia/Shanghai）';
  const lineWord = line ? ` · ${LINE_NAME[line] ?? line}` : '';
  const legend = (arr: Series[], hasData: boolean, mode: 'chart' | 'table') => {
    // 空态切片隐藏；表格视图隐藏；单系列不配图例盒（标题已说明身份）
    if (!hasData || mode !== 'chart' || arr.length < 2) return null;
    return (
      <div className="legend">
        {arr.map((s) => (
          <span className="item" key={s.name}>
            <span className="key" style={{ borderTopColor: s.color }} />
            {s.name}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div>
      <div className="topbar">
        <div className="brand">用量管理台 <small>admin.snapdiff.app</small></div>
        <div className="spacer" />
        <span className="who">管理员：<b>admin</b></span>
        <button className="btn" onClick={doLogout}>退出</button>
      </div>

      <div className="filterbar">
        <span className="flabel">时间范围</span>
        <div className="seg" role="group" aria-label="时间范围">
          {RANGES.map((r) => (
            <button key={r} data-range={r} aria-pressed={range === r} onClick={() => setRange(r)}>
              近 {r} 天
            </button>
          ))}
        </div>
        <span className="flabel">产品线</span>
        <div className="chips" role="group" aria-label="产品线过滤">
          <button className="chip" aria-pressed={line === null}
            onClick={() => setLine(line === null ? null : null)}>全部</button>
          {ALL_LINES.map((key) => (
            <button className="chip" key={key} aria-pressed={line === key}
              onClick={() => setLine(line === key ? null : key)}>
              <span className="key" style={{ borderTopColor: LINE_COLOR[key] }} />
              {LINE_NAME[key]}
            </button>
          ))}
        </div>
      </div>

      <div className="content">
        {loadErr ? (
          <div className="statusbar">
            <span className="sicon"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.5 13 12.5H1Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /><rect x="6.4" y="5.4" width="1.2" height="3.4" fill="currentColor" /><rect x="6.4" y="9.8" width="1.2" height="1.2" fill="currentColor" /></svg></span>
            <span>{loadErr}</span>
            <button className="btn" onClick={() => setNonce((n) => n + 1)}>重试</button>
          </div>
        ) : null}
        {loading && !loadErr ? (
          <div className="statusbar" style={{ borderColor: 'var(--border)', background: 'var(--surface-1)' }}>
            <span>加载中…</span>
          </div>
        ) : null}

        {limitText ? (
          <div className="statusbar">
            <span className="sicon"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.5 13 12.5H1Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /><rect x="6.4" y="5.4" width="1.2" height="3.4" fill="currentColor" /><rect x="6.4" y="9.8" width="1.2" height="1.2" fill="currentColor" /></svg></span>
            <span>{limitText}</span>
          </div>
        ) : null}

        <div className="tiles data-card">
          <div className="tile"><div className="label">事件总数</div><div className="value">{current ? fmt(totals) : '—'}</div><div className="delta">近 {range} 天 · {line ? LINE_NAME[line] : '全部产品线'}</div></div>
          <div className="tile"><div className="label">已捕获错误率</div><div className="value">{current && totals ? `${((errs / totals) * 100).toFixed(1)}%` : '—'}</div><div className="delta">口径含 deadline 与 render 非法输入；不含被 kill/OOM</div></div>
          <div className="tile"><div className="label">活跃主体</div><div className="value">{current && !noSubjectLine ? fmt(subjCount) : '—'}</div><div className="delta">{noSubjectLine ? '该线无主体维度（上报不含 subject_hash）' : '假名哈希粒度（第二层 tk 上报）'}</div></div>
          <div className="tile"><div className="label">今日写入</div><div className="value">{current ? fmt(today) : '—'}</div><div className="delta">按线日上限收敛存储</div></div>
        </div>

        <div className="card data-card">
          <div className="card-head">
            <h2>请求量</h2>
            <span className="sub">近 {range} 天 · {bucketWord}{lineWord}</span>
            <span className="spacer" />
            {legend(volSeries, volHasData, modeVol)}
            <div className="seg" role="group" aria-label="请求量视图切换" style={{ visibility: volHasData ? 'visible' : 'hidden' }}>
              <button aria-pressed={modeVol === 'chart'} onClick={() => setModeVol('chart')}>图表</button>
              <button aria-pressed={modeVol === 'table'} onClick={() => setModeVol('table')}>表格</button>
            </div>
            <button className="btn" onClick={exportCurves}>导出时序 CSV（含错误数）</button>
          </div>
          <LineChart seriesArr={volSeries} title="请求量" percent={false} mode={modeVol} fmtVal={(v) => fmt(v)} />
        </div>

        <div className="card data-card">
          <div className="card-head">
            <h2>已捕获错误率</h2>
            <span className="sub">已捕获错误 = ok=false（含 deadline、render 非法输入；不含被 kill/OOM）{lineWord}</span>
            <span className="spacer" />
            {legend(errSeries, errHasData, modeErr)}
            <div className="seg" role="group" aria-label="错误率视图切换" style={{ visibility: errHasData ? 'visible' : 'hidden' }}>
              <button aria-pressed={modeErr === 'chart'} onClick={() => setModeErr('chart')}>图表</button>
              <button aria-pressed={modeErr === 'table'} onClick={() => setModeErr('table')}>表格</button>
            </div>
          </div>
          <LineChart seriesArr={errSeries} title="已捕获错误率" percent={true} mode={modeErr} fmtVal={(v) => `${v.toFixed(1)}%`} />
        </div>

        <div className="card data-card">
          <div className="card-head">
            <h2>档位分布</h2>
            <span className="sub">按线 params 白名单键，全量档位值直接标注</span>
            <span className="spacer" />
            <button className="btn" onClick={exportDist} style={{ visibility: sel ? 'visible' : 'hidden' }}>导出 CSV</button>
          </div>
          <DistCard
            line={line}
            noParamsKind={noParamsKind}
            distribution={distribution}
            distKey={distKey}
            onKey={setDistKey}
          />
        </div>

        <div className="card data-card">
          <div className="card-head">
            <h2>活跃主体</h2>
            <span className="sub">假名哈希 = SHA-256(pepper+tenantKey) 前 16 位小写 hex · 非匿名：持有 pepper 者可对已知 tenantKey 比对识别，pepper 随捷径包公开</span>
            <span className="spacer" />
            <button className="btn" onClick={exportSubjects} style={{ visibility: !noSubjectLine && subjectRows.length ? 'visible' : 'hidden' }}>导出 CSV</button>
          </div>
          <SubjectsCard line={line} rows={subjectRows} rangeDays={range} />
        </div>

        <Glossary />
      </div>
    </div>
  );
}

```

━━━ site src charts.tsx ━━━

```ts
// 折线图组件：从已评审原型（app.js renderSeriesCard/seriesTable）移植，行为逐条保真
// 规范：2px 圆头线 / ≥8px 端点带 2px 表面色环 / 发丝网格 / 十字线吸附 + 全系列工具提示
// （值为主、名为次）/ 零流量桶断线 + 「—」/ 孤立单点画圆点（裸 M 不渲染）/ 刻度严格等距 /
// 表格救济视图（亮模式低对比系列色的可达通道）
import { useEffect, useRef } from 'react';
import { fmt, niceMax } from './fill';

export interface Series {
  name: string;
  color: string;
  points: Array<number | null>;
  labels: string[];
  fulls: string[];
}

interface ChartOpts {
  title: string;
  percent: boolean;
  fmtVal: (v: number) => string;
}

/* DOM 助手：动态文案一律 textContent（杜绝 innerHTML 拼接注入面） */
function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
function svgEl(tag: string): SVGElement {
  return document.createElementNS(SVG_NS, tag);
}

function emptyBox(): HTMLElement {
  const box = el('div', 'empty');
  box.appendChild(el('div', 'icon', '◌'));
  box.appendChild(el('div', '', '暂无数据'));
  return box;
}

/** 表格救济视图（同为 CSV 的屏上对应物） */
function seriesTable(seriesArr: Series[], fmtVal: (v: number) => string): HTMLElement {
  const tb = el('table', 'data');
  const thead = el('thead');
  thead.style.position = 'sticky';
  thead.style.top = '0';
  thead.style.background = 'var(--surface-1)';
  const head = el('tr');
  const th0 = el('th', '', '时间桶');
  th0.style.fontVariantNumeric = 'tabular-nums';
  head.appendChild(th0);
  for (const s of seriesArr) head.appendChild(el('th', 'num', s.name));
  thead.appendChild(head);
  tb.appendChild(thead);
  const body = el('tbody');
  const n = seriesArr[0]?.points.length ?? 0;
  for (let i = 0; i < n; i++) {
    const tr = el('tr');
    const td0 = el('td', '', seriesArr[0]?.fulls[i] ?? '');
    td0.style.fontVariantNumeric = 'tabular-nums';
    tr.appendChild(td0);
    for (const s of seriesArr) {
      const v = s.points[i];
      tr.appendChild(el('td', 'num', v === null || v === undefined ? '—' : fmtVal(v)));
    }
    body.appendChild(tr);
  }
  tb.appendChild(body);
  const box = el('div');
  box.style.maxHeight = '260px';
  box.style.overflow = 'auto';
  box.appendChild(tb);
  return box;
}

/** 图表主体（原型 renderSeriesCard 的图表分支移植） */
function renderChart(wrap: HTMLElement, seriesArr: Series[], opts: ChartOpts): void {
  const W = 1000, H = 240, L = 60, R = 18, T = 12, B = 26;
  const iw = W - L - R, ih = H - T - B;
  const n = seriesArr[0]?.points.length ?? 0;
  const vals = seriesArr.flatMap((s) => s.points).filter((v): v is number => v !== null);
  const yMax = niceMax(Math.max(1, ...vals));
  // 等距刻度：lead∈{1,2,5}（niceMax 后 lead===10 不可达）；计数轴 yMax≤5 直接 1 次/格
  const lead = yMax / 10 ** Math.floor(Math.log10(yMax));
  const divisions = opts.percent
    ? (lead === 1 || lead === 5 ? 5 : 4)
    : (yMax <= 5 ? yMax : lead === 1 || lead === 5 ? 5 : 4);
  const step = yMax / divisions;
  const dec = step < 0.25 ? 2 : step < 1 ? 1 : 0;
  const x = (i: number) => L + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
  const y = (v: number) => T + ih - (v / yMax) * ih;

  const svg = svgEl('svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', opts.title);

  const tickText = (v: number) => (opts.percent ? `${v.toFixed(dec)}%` : fmt(+v.toFixed(dec)));
  for (let g = 0; g <= divisions; g++) {
    const v = step * g;
    const yy = y(v);
    const ln = svgEl('line');
    ln.setAttribute('x1', String(L)); ln.setAttribute('x2', String(W - R));
    ln.setAttribute('y1', String(yy)); ln.setAttribute('y2', String(yy));
    ln.setAttribute('stroke', 'var(--grid)'); ln.setAttribute('stroke-width', '1');
    svg.appendChild(ln);
    const tx = svgEl('text');
    tx.setAttribute('x', String(L - 8)); tx.setAttribute('y', String(yy + 4));
    tx.setAttribute('text-anchor', 'end');
    tx.setAttribute('fill', 'var(--ink-2)'); tx.setAttribute('font-size', '11');
    tx.setAttribute('style', 'font-variant-numeric:tabular-nums');
    tx.textContent = tickText(v);
    svg.appendChild(tx);
  }
  // x 刻度：均匀抽样 + 显式尾刻度（防重叠时尾刻度优先）
  const step2 = Math.max(1, Math.ceil((n - 1) / 8));
  const tickIdx: number[] = [];
  for (let i = 0; i < n; i += step2) tickIdx.push(i);
  const lastTick = tickIdx[tickIdx.length - 1];
  if (lastTick !== undefined && lastTick !== n - 1) {
    if (n - 1 - lastTick < step2 / 2) tickIdx.pop();
    tickIdx.push(n - 1);
  }
  for (const i of tickIdx) {
    const tx = svgEl('text');
    tx.setAttribute('x', String(x(i))); tx.setAttribute('y', String(H - 8));
    tx.setAttribute('text-anchor', n > 1 && i === n - 1 ? 'end' : 'middle');
    tx.setAttribute('fill', 'var(--ink-2)'); tx.setAttribute('font-size', '11');
    tx.setAttribute('style', 'font-variant-numeric:tabular-nums');
    tx.textContent = seriesArr[0]?.labels[i] ?? '';
    svg.appendChild(tx);
  }

  for (const s of seriesArr) {
    // null（零流量桶）处断线：连续非 null 段各自成 path；孤立单点只画圆点
    const segs: Array<Array<[number, number]>> = [];
    let cur: Array<[number, number]> = [];
    s.points.forEach((v, i) => {
      if (v === null || v === undefined) {
        if (cur.length) segs.push(cur);
        cur = [];
      } else cur.push([i, v]);
    });
    if (cur.length) segs.push(cur);
    const dotted = new Set<number>();
    for (const seg of segs) {
      if (seg.length === 1) {
        const [i, v] = seg[0]!;
        const c = svgEl('circle');
        c.setAttribute('cx', String(x(i))); c.setAttribute('cy', String(y(v)));
        c.setAttribute('r', '5'); c.setAttribute('fill', s.color);
        c.setAttribute('stroke', 'var(--surface-1)'); c.setAttribute('stroke-width', '2');
        svg.appendChild(c);
        dotted.add(i);
        continue;
      }
      const d = seg.map(([i, v], j) => `${j === 0 ? 'M' : 'L'}${x(i)},${y(v)}`).join('');
      const p = svgEl('path');
      p.setAttribute('d', d); p.setAttribute('fill', 'none');
      p.setAttribute('stroke', s.color); p.setAttribute('stroke-width', '2');
      p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(p);
    }
    // 端点标记落在最后一个非 null 点（与孤立点去重）
    let lastIdx = -1;
    for (let i = n - 1; i >= 0; i--) if (s.points[i] !== null && s.points[i] !== undefined) { lastIdx = i; break; }
    if (lastIdx >= 0 && !dotted.has(lastIdx)) {
      const v = s.points[lastIdx]!;
      const c = svgEl('circle');
      c.setAttribute('cx', String(x(lastIdx))); c.setAttribute('cy', String(y(v)));
      c.setAttribute('r', '5'); c.setAttribute('fill', s.color);
      c.setAttribute('stroke', 'var(--surface-1)'); c.setAttribute('stroke-width', '2');
      svg.appendChild(c);
    }
  }

  const cross = svgEl('line');
  cross.setAttribute('y1', String(T)); cross.setAttribute('y2', String(T + ih));
  cross.setAttribute('stroke', 'var(--axis)'); cross.setAttribute('stroke-width', '1');
  cross.setAttribute('visibility', 'hidden');
  svg.appendChild(cross);
  const hit = svgEl('rect');
  hit.setAttribute('x', String(L)); hit.setAttribute('y', String(T));
  hit.setAttribute('width', String(iw)); hit.setAttribute('height', String(ih));
  hit.setAttribute('fill', 'transparent');
  svg.appendChild(hit);

  const tt = el('div', 'tt');
  wrap.appendChild(svg);
  wrap.appendChild(tt);

  hit.addEventListener('pointermove', (ev) => {
    const rect = svg.getBoundingClientRect();
    const px = ((ev.clientX - rect.left) / rect.width) * W;
    const i = Math.max(0, Math.min(n - 1, Math.round(((px - L) / iw) * (n - 1))));
    cross.setAttribute('x1', String(x(i))); cross.setAttribute('x2', String(x(i)));
    cross.setAttribute('visibility', 'visible');
    tt.textContent = '';
    tt.appendChild(el('div', 't', seriesArr[0]?.fulls[i] ?? ''));
    for (const s of seriesArr) {
      const row = el('div', 'row');
      const k = el('span', 'key');
      k.style.borderTopColor = s.color;
      const v = s.points[i];
      row.appendChild(k);
      row.appendChild(el('span', 'v', v === null || v === undefined ? '—' : opts.fmtVal(v)));
      row.appendChild(el('span', 'n', s.name));
      tt.appendChild(row);
    }
    tt.style.display = 'block';
    tt.style.left = '0px'; // 先复位再测宽：避免上一帧位置影响 offsetWidth 折行误判
    const wrapRect = wrap.getBoundingClientRect();
    let lx = ev.clientX - wrapRect.left + 14;
    if (lx + tt.offsetWidth > wrapRect.width - 4) lx = ev.clientX - wrapRect.left - tt.offsetWidth - 14;
    let ly = ev.clientY - wrapRect.top - 20;
    ly = Math.max(4, Math.min(ly, wrapRect.height - tt.offsetHeight - 4));
    tt.style.left = `${Math.max(4, lx)}px`;
    tt.style.top = `${ly}px`;
  });
  hit.addEventListener('pointerleave', () => {
    cross.setAttribute('visibility', 'hidden');
    tt.style.display = 'none';
  });
}

export function LineChart(props: { seriesArr: Series[]; mode: 'chart' | 'table' } & ChartOpts) {
  const { seriesArr, mode, ...opts } = props;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const wrap = ref.current;
    if (!wrap) return;
    wrap.textContent = '';
    // 空数据守卫先于图表/表格两分支（含全 null 零流量切片——否则画出空白坐标网）
    if (!seriesArr.length || !seriesArr[0]?.points.length || seriesArr.every((s) => s.points.every((v) => v === null))) {
      wrap.appendChild(emptyBox());
      return;
    }
    if (mode === 'table') {
      wrap.appendChild(seriesTable(seriesArr, opts.fmtVal));
      return;
    }
    renderChart(wrap, seriesArr, opts);
  }, [seriesArr, mode, opts]);
  return <div className="chartwrap" ref={ref} />;
}

```

━━━ site src cards.tsx ━━━

```ts
// 档位分布 + 活跃主体卡片（从已评审原型移植；数据改接真实聚合）
// 分布：单蓝色系横向条形 / 逐条悬停提示（值+占比）/ 「其余」恒置底 /
// 全部视图不合并展示（各线白名单键集不同）；主体：subject_kind 分节不混列
import { useState } from 'react';
import { fmt } from './fill';

function Empty({ icon, title, why }: { icon: string; title: string; why?: string }) {
  return (
    <div className="empty">
      <div className="icon">{icon}</div>
      <div>{title}</div>
      {why ? <div className="why">{why}</div> : null}
    </div>
  );
}

export interface DistRow {
  label: string;
  value: number;
}

/** 选键与行序的唯一定点：卡片渲染与 CSV 导出共用（导出内容=屏上内容） */
export function selectDist(
  distribution: Record<string, Record<string, number>> | null,
  distKey: string | null,
): { key: string; rows: DistRow[] } | null {
  const keys = distribution ? Object.keys(distribution) : [];
  if (!keys.length) return null;
  const key = distKey !== null && keys.includes(distKey) ? distKey : keys[0]!;
  const entries = Object.entries(distribution?.[key] ?? {});
  if (entries.reduce((s, [, v]) => s + v, 0) <= 0) return null;
  const rows = entries
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => (a.label === '其余' ? 1 : b.label === '其余' ? -1 : b.value - a.value)); // 「其余」恒置底
  return { key, rows };
}

interface TooltipState {
  x: number;
  y: number;
  title: string;
  value: string;
  share: string;
}

export function DistCard(props: {
  line: string | null;
  noParamsKind: 'print_dock' | 'scan' | null;
  distribution: Record<string, Record<string, number>> | null;
  distKey: string | null;
  onKey: (k: string) => void;
}) {
  const { line, noParamsKind, distribution, distKey, onKey } = props;
  const [tt, setTt] = useState<TooltipState | null>(null);

  // 三类空态先于键切换器（原型 distCard 分支保真）
  if (line === null) {
    return (
      <Empty icon="◍" title="请选择单条产品线"
        why="qr / wm / cmp 各有独立的 params 白名单键集，跨线不合并展示" />
    );
  }
  if (noParamsKind === 'print_dock') {
    return (
      <Empty icon="◍" title="无档位维度"
        why="浏览器 Origin 通道 beacon 不携带 params（访问/预览/套打/写回均无档位维度）" />
    );
  }
  if (noParamsKind === 'scan') {
    return <Empty icon="◍" title="无档位维度" why="识别捷径上报匿名且不携带 params——本卡恒为空" />;
  }
  const sel = selectDist(distribution, distKey);
  if (!sel) {
    return <Empty icon="◌" title="当前窗口无档位数据" why="该线此时间范围内无已落库档位事件" />;
  }
  const { key, rows } = sel;
  const lineTotal = rows.reduce((s, r) => s + r.value, 0);
  const maxV = Math.max(1, ...rows.map((r) => r.value));

  return (
    <div>
      <div className="seg" role="group" aria-label="档位键切换" style={{ marginBottom: 8 }}>
        {Object.keys(distribution ?? {}).map((k) => (
          <button key={k} aria-pressed={k === key} onClick={() => onKey(k)}>{k}</button>
        ))}
      </div>
      <div style={{ position: 'relative' }}>
        {rows.map((r) => {
          const share = ((r.value / lineTotal) * 100).toFixed(1);
          return (
            <div
              key={r.label}
              className="dist-row"
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '3px 0', fontSize: 12 }}
              onPointerMove={(ev) => {
                const box = (ev.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
                setTt({
                  x: Math.max(4, Math.min(ev.clientX - box.left + 14, box.width - 160)),
                  y: Math.max(0, ev.clientY - box.top - 26),
                  title: `${key} = ${r.label}`,
                  value: `${fmt(r.value)} 次`,
                  share: `占比 ${share}%`,
                });
              }}
              onPointerLeave={() => setTt(null)}
            >
              <span style={{
                flex: 'none', width: 76, textAlign: 'right', color: 'var(--ink-2)',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>{r.label}</span>
              <span style={{ flex: 1, position: 'relative', height: 16 }}>
                <span style={{
                  position: 'absolute', left: 0, top: 0, height: 16,
                  width: `${(r.value / maxV) * 92}%`, background: 'var(--s1-blue)',
                  borderRadius: '0 4px 4px 0', display: 'block',
                }} />
              </span>
              <span style={{ flex: 'none', minWidth: 72, fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>
                {fmt(r.value)} 次
              </span>
            </div>
          );
        })}
        {tt ? (
          <div className="tt" style={{ display: 'block', left: tt.x, top: tt.y }}>
            <div className="t">{tt.title}</div>
            <div className="row">
              <span className="key" style={{ borderTopColor: 'var(--s1-blue)' }} />
              <span className="v">{tt.value}</span>
              <span className="n">{tt.share}</span>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export interface SubjectRowView {
  kind: string | null;
  hash: string;
  lines: string;
  n: number;
  last: string;
}

export function SubjectsCard(props: {
  line: string | null;
  rows: SubjectRowView[];
  rangeDays: number;
}) {
  const { line, rows, rangeDays } = props;
  if (line === 'scan') {
    return <Empty icon="◌" title="该线无主体维度" why="识别捷径上报匿名（beacon 不携带 subject_hash）——任何阶段均无主体" />;
  }
  if (line === 'print_dock') {
    return <Empty icon="◌" title="该线无主体标识" why="浏览器 Origin 通道 beacon 按规范不携带 subject_hash（出现即拒）" />;
  }
  if (!rows.length) {
    return (
      <Empty icon="◌" title="暂无活跃主体"
        why="当前时间范围内无活跃主体——第二层（tk）提审上线前，此即默认视图" />
    );
  }
  // spec：按 subject_kind 分列、不混列——每种主体类型独立小节
  const byKind = new Map<string | null, SubjectRowView[]>();
  for (const r of rows) {
    const arr = byKind.get(r.kind) ?? [];
    arr.push(r);
    byKind.set(r.kind, arr);
  }
  return (
    <div>
      {[...byKind.entries()].map(([kind, kindRows]) => (
        <div className="subj-section" key={kind ?? 'null'}>
          <div className="subj-kind"><span className="badge">{kind ?? '—'}</span></div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data">
              <thead>
                <tr>
                  <th>假名哈希（前 16 位）</th>
                  <th>产品线</th>
                  <th className="num">事件数（近 {rangeDays} 天）</th>
                  <th className="num">最近活跃</th>
                </tr>
              </thead>
              <tbody>
                {kindRows.map((r) => (
                  <tr key={`${r.kind}:${r.hash}`}>
                    <td className="mono">{r.hash}</td>
                    <td>{r.lines}</td>
                    <td className="num">{fmt(r.n)}</td>
                    <td className="num">{r.last}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}

```

━━━ site src Login.tsx + App.tsx ━━━

```ts
// 登录视图（真实 /api/admin/login；错误文案不透露用户名或密码哪个错）
import { useState } from 'react';
import { ApiError, login } from './api';

export function Login({ onSuccess }: { onSuccess: () => void }) {
  const [user, setUser] = useState('');
  const [pass, setPass] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (busy) return;
    const u = user.trim();
    if (!u) return setErr('请输入用户名。');
    if (!pass) return setErr('请输入密码。');
    setBusy(true);
    setErr(null);
    try {
      await login(u, pass);
      onSuccess();
    } catch (e) {
      if (e instanceof ApiError) {
        if (e.status === 401) setErr('用户名或密码不正确。');
        else if (e.status === 423) {
          const min = Math.max(1, Math.ceil((e.retryAfterSec ?? 60) / 60));
          setErr(`失败次数过多，已临时锁定，约 ${min} 分钟后自动解除。`);
        } else if (e.status === 503) setErr('登录服务暂不可用，请稍后再试或联系运维。');
        else if (e.status === 403) setErr('请求来源被拒绝。');
        else setErr('登录失败，请稍后再试。');
      } else {
        setErr('网络异常，请稍后再试。');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login-wrap">
      <div className="login-card">
        <h1>用量管理台</h1>
        <div className="sub">snapdiff 全家用量埋点 · admin.snapdiff.app</div>
        <form onSubmit={submit}>
          <div className="field">
            <label htmlFor="f-user">管理员用户名</label>
            <input id="f-user" autoComplete="username" value={user} onChange={(e) => setUser(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="f-pass">密码</label>
            <input
              id="f-pass"
              type="password"
              autoComplete="current-password"
              placeholder="••••••••••••"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
            />
          </div>
          <button className="btn primary" id="login-btn" type="submit" disabled={busy} style={{ width: '100%', padding: 9 }}>
            {busy ? '登录中…' : '登录'}
          </button>
          {err ? (
            <div className="login-err" role="alert" style={{ display: 'flex' }}>
              <span className="err-icon">✕</span>
              <span>{err}</span>
            </div>
          ) : null}
        </form>
        <div className="login-hint">
          登录会话有效期 7 天；连续失败将触发临时锁定（同账号 5 次/10 分钟）。
        </div>
      </div>
    </div>
  );
}

```

━━━ 附加源码（config/schema-constants/App/fill/csv/glossary） ━━━

```ts

// ===== config.ts =====
// env 配置读取：按线日写入上限（design D1，第三轮 P2-5/第四轮 P3-4）
// 键形：INGEST_DAILY_LIMIT_PROD_QR / INGEST_DAILY_LIMIT_TEST_QR …；缺省回退初始值（prod 10000 / test 500）

export function ingestDailyLimit(env: 'prod' | 'test', line: string): number {
  const key = `INGEST_DAILY_LIMIT_${env.toUpperCase()}_${line.toUpperCase()}`;
  const raw = process.env[key];
  const parsed = raw !== undefined ? Number.parseInt(raw, 10) : Number.NaN;
  if (Number.isInteger(parsed) && parsed > 0) return parsed;
  return env === 'prod' ? 10000 : 500;
}


// ===== schema-constants.ts =====
// 封闭 schema 常量（权威源：本目录 schema-constants.json，兄弟仓字节一致全量拷贝本文件）
// 校验和断言见 tests/contract.test.ts（usage_admin 的 test:contract 套件）
import constants from './schema-constants.json';

export interface ParamRule {
  enum?: string[];
  oneOf?: (string | { intRange: [number, number] })[];
}

export interface LineSpec {
  channel: 'server' | 'browser';
  actions: string[];
  params: Record<string, ParamRule> | null;
}

export const SCHEMA = {
  version: constants.schemaVersion as number,
  /** 当期纳入 test:contract 校验的兄弟仓清单（批次 D/E/G 落地后更新；空=仅权威自检） */
  contractScope: constants.contractScope as { repo: string; path: string }[],
  topLevelAllowed: constants.topLevelAllowed as string[],
  clientForbidden: constants.clientForbidden as string[],
  errKindEnum: constants.errKindEnum as string[],
  hex16: new RegExp(constants.hex16),
  tenantKeyLines: constants.tenantKeyLines as string[],
  lines: constants.lines as Record<string, LineSpec>,
};

/** 校验单个参数值：enum 直接比对；intRange 要求纯数字字符串且在闭区间内（cmp 的 edge 用） */
export function validateParamValue(rule: ParamRule, value: unknown): boolean {
  if (typeof value !== 'string') return false;
  if (rule.enum) return rule.enum.includes(value);
  if (rule.oneOf) {
    return rule.oneOf.some((opt) =>
      typeof opt === 'string' ? value === opt : /^\d+$/.test(value) && Number(value) >= opt.intRange[0] && Number(value) <= opt.intRange[1],
    );
  }
  return false;
}


// ===== App.tsx =====
// 会话门：加载时以一次轻量 stats 探测鉴权态（401/403 → 登录视图；未认证绝不渲染任何聚合数值）
import { useCallback, useEffect, useState } from 'react';
import { ApiError, fetchStats } from './api';
import { Login } from './Login';
import { Dashboard } from './Dashboard';

export function App() {
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [probeErr, setProbeErr] = useState<string | null>(null);

  const probe = useCallback(() => {
    setAuthed(null);
    setProbeErr(null);
    fetchStats(1, 'day', 'qr')
      .then(() => setAuthed(true))
      .catch((e) => {
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) setAuthed(false);
        else setProbeErr(e instanceof ApiError ? `服务暂不可用（HTTP ${e.status}）` : '网络异常，请稍后再试。');
      });
  }, []);

  useEffect(() => {
    probe();
  }, [probe]);

  if (authed === null) {
    return (
      <div className="login-wrap">
        <div className="login-card">
          <h1>用量管理台</h1>
          <div className="sub">snapdiff 全家用量埋点 · admin.snapdiff.app</div>
          {probeErr ? (
            <>
              <div className="login-err" role="alert" style={{ display: 'flex' }}>
                <span className="err-icon">✕</span>
                <span>{probeErr}</span>
              </div>
              <button className="btn" onClick={probe}>重试</button>
            </>
          ) : (
            <div className="login-hint">正在检查会话…</div>
          )}
        </div>
      </div>
    );
  }
  return authed ? <Dashboard onLogout={() => setAuthed(false)} /> : <Login onSuccess={() => setAuthed(true)} />;
}


// ===== fill.ts =====
// 时间轴与工具：Asia/Shanghai 切日/切时、桶补零（API 只返回有事件的桶，零流量桶必须补 0 才是真实读数）
// Intl 陷阱（原型 R8 沉淀）：format() 输出带字面后缀，取数值一律 formatToParts + hourCycle:'h23' + 兜底
export const TZ = 'Asia/Shanghai';
export const DAY_MS = 86400000;

export function fmt(n: number): string {
  return n.toLocaleString('zh-CN');
}

/* ── Shanghai 各字段取值（formatToParts） ── */
function shPart(date: Date, opts: Intl.DateTimeFormatOptions, type: string): number {
  const parts = new Intl.DateTimeFormat('zh-CN', { timeZone: TZ, ...opts }).formatToParts(date);
  const v = Number(parts.find((x) => x.type === type)?.value);
  return Number.isFinite(v) ? v : -1;
}
function shText(date: Date, opts: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('zh-CN', { timeZone: TZ, ...opts }).format(date);
}

/** Shanghai 日期串 YYYY-MM-DD（daysAgo=0 为今天） */
export function shanghaiDate(daysAgo: number, now = Date.now()): string {
  const d = new Date(now - daysAgo * DAY_MS);
  const p = (t: string) => String(shPart(d, { year: 'numeric', month: '2-digit', day: '2-digit' }, t)).padStart(2, '0');
  return `${p('year')}-${p('month')}-${p('day')}`;
}

/** 某上海日期 00:00 的绝对时刻（上海固定 +08:00 无夏令时） */
export function shanghaiDayStart(dateStr: string): number {
  return Date.parse(`${dateStr}T00:00:00+08:00`);
}

/** 时刻 → 上海日期串 YYYY-MM-DD */
export function dateKeyOf(ms: number): string {
  return shanghaiDate(0, ms);
}

/** 时刻 → 上海小时 0–23 */
export function hourOf(ms: number): number {
  return shPart(new Date(ms), { hour: '2-digit', hourCycle: 'h23' }, 'hour');
}

export interface BucketAxis {
  /** 桶对齐键：日桶=上海日期串；时桶=对齐时刻 ms */
  key: string | number;
  label: string;
  full: string;
}

/** 日桶轴：近 days 天（含今天部分桶；上海切日） */
export function expectedDayBuckets(days: number, now = Date.now()): BucketAxis[] {
  const out: BucketAxis[] = [];
  for (let daysAgo = days - 1; daysAgo >= 0; daysAgo--) {
    const d = shanghaiDate(daysAgo, now);
    out.push({ key: d, label: d.slice(5), full: d });
  }
  return out;
}

/** 时桶轴：最近 24 个整点（滚动 24h 窗口，与后端 ts >= now()-1day 对齐） */
export function expectedHourBuckets(now = Date.now()): BucketAxis[] {
  const base = Math.floor(now / 3600000) * 3600000;
  const out: BucketAxis[] = [];
  for (let i = 23; i >= 0; i--) {
    const ms = base - i * 3600000;
    const hh = String(hourOf(ms)).padStart(2, '0');
    out.push({ key: ms, label: `${hh}:00`, full: `${dateKeyOf(ms)} ${hh}:00` });
  }
  return out;
}

export interface FilledPoint {
  total: number;
  errors: number;
  label: string;
  full: string;
}

/** API 曲线行补零对齐到桶轴（API bucket=ISO 时刻串；日桶按上海日期映射，时桶按对齐时刻映射） */
export function fillCurves(rows: Array<{ bucket: string; total: number; errors: number }>, axis: BucketAxis[]): FilledPoint[] {
  const byKey = new Map<string | number, { total: number; errors: number }>();
  for (const r of rows) {
    const ms = Date.parse(r.bucket);
    if (!Number.isFinite(ms)) continue;
    // 时刻可能落在非整点/非零时（不应发生，防御）——就近映射：先试时桶键，再试上海日期键
    const hKey = Math.floor(ms / 3600000) * 3600000;
    if (axis.some((a) => a.key === hKey)) byKey.set(hKey, { total: r.total, errors: r.errors });
    else byKey.set(dateKeyOf(ms), { total: r.total, errors: r.errors });
  }
  return axis.map((a) => ({
    total: byKey.get(a.key)?.total ?? 0,
    errors: byKey.get(a.key)?.errors ?? 0,
    label: a.label,
    full: a.full,
  }));
}

/* ── 原型移植：最大余数法守恒 / niceMax（本站真实聚合数据暂不需要守恒拆分，保留供后续） ── */
export function conserve(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  const out = weights.map(() => 0);
  if (total <= 0 || sum <= 0) return out;
  const raw = weights.map((w) => (w * total) / sum);
  const base = raw.map((v) => Math.floor(v));
  let rem = total - base.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0]! - a[0]! || a[1]! - b[1]!);
  for (let k = 0; k < rem; k++) {
    const idx = order[k]![1]!;
    base[idx] = (base[idx] ?? 0) + 1;
  }
  return base;
}

export function niceMax(v: number): number {
  const pow = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 5, 10]) if (m * pow >= v) return m * pow;
  return 10 * pow;
}

/* ── 主体最近活跃：pg text 时间戳（'2026-12-22 06:33:05.123+00'）跨浏览器安全解析 ── */
export function formatLastTs(raw: string | undefined): string {
  if (!raw) return '—';
  const iso = raw.trim().replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00');
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return raw; // 解析失败如实展示原文（不编造）
  const hh = String(shPart(new Date(ms), { hour: '2-digit', hourCycle: 'h23' }, 'hour')).padStart(2, '0');
  const mm = String(shPart(new Date(ms), { minute: '2-digit', hourCycle: 'h23' }, 'minute')).padStart(2, '0');
  return `${dateKeyOf(ms)} ${hh}:${mm}`;
}


// ===== csv.ts =====
// CSV 导出构建器（纯函数，供组件测试断言「导出内容与过滤条件一致」）
// 显式 UTF-8 BOM（Excel 中文表头）+ RFC 4180 最小转义；真实数据文件名不带演示标识

/** RFC 4180 最小转义（值含逗号/引号/换行时加引号） */
export function csvCell(s: string | number): string {
  const str = String(s);
  return /[",\n]/.test(str) ? `"${str.replaceAll('"', '""')}"` : str;
}

export interface CsvPoint {
  total: number;
  errors: number;
  label: string;
  full: string;
}

/** 时序 CSV：时间桶 × 各线各自 total/errors（列随当前过滤的线集；空线列留空） */
export function buildCurvesCsv(lines: string[], series: Record<string, CsvPoint[]>): string[] {
  const first = lines[0] ? series[lines[0]] : undefined;
  const n = first?.length ?? 0;
  const head = ['时间桶', ...lines.flatMap((l) => [`${l}_total`, `${l}_errors`])].join(',');
  const rows = [head];
  for (let i = 0; i < n; i++) {
    const cells: string[] = [csvCell(first?.[i]?.full ?? '')];
    for (const l of lines) {
      const p = series[l]?.[i];
      cells.push(p ? csvCell(p.total) : '', p ? csvCell(p.errors) : '');
    }
    rows.push(cells.join(','));
  }
  return rows;
}

export interface DistCsvRow {
  label: string;
  value: number;
}

/** 档位分布 CSV：单线单键（档位键,档位值,次数） */
export function buildDistCsv(key: string, rows: DistCsvRow[]): string[] {
  const out = ['档位键,档位值,次数'];
  for (const r of rows) out.push([csvCell(key), csvCell(r.label), r.value].join(','));
  return out;
}

export interface SubjectCsvRow {
  kind: string | null;
  hash: string;
  lines: string;
  n: number;
  last: string;
}

/** 活跃主体 CSV（subject_kind 分节口径拍平为类型列） */
export function buildSubjectsCsv(rows: SubjectCsvRow[]): string[] {
  const out = ['主体类型,假名哈希,产品线,事件数,最近活跃'];
  for (const r of rows) {
    out.push([csvCell(r.kind ?? ''), csvCell(r.hash), csvCell(r.lines), r.n, csvCell(r.last)].join(','));
  }
  return out;
}

/** 下载（BOM + 延迟 revoke——Safari 同步 revoke 会取消异步下载） */
export function download(name: string, rows: string[]): void {
  const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); // 新版 Chromium 对 detached anchor + blob URL 不触发下载（真机验收抓出）
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}


// ===== glossary.tsx =====
// 双向偏差口径（tasks 3.3 清单，与 spec「计数口径」一致；方向经原型 R1 评审校正）
// 徽章区分计数/错误率两类指标（原型 R4）；方向图标=形状+文字成对（aria-label + title）
const GLOSSARY: Array<['down' | 'up' | 'note', string]> = [
  ['down', '计数：24h 边缘缓存吞掉同参数重复渲染——偏保守'],
  ['note', 'tk 台阶：第二层上线时主体（tk）覆盖出现台阶——旧包无 tk、新包有 tk'],
  ['up', '计数：重试残余重复——5s 预算内重试成功可能重复计数'],
  ['note', 'schema 漂移剥离：越界键值剥离后入库，分布不含非法档位'],
  ['down', '计数：广告拦截可能拦掉打印台 beacon（少记）'],
  ['up', '错误率：deadline 误记经补发自愈（残余窗口：补发共享函数超时，越晚完成越可能未自愈）'],
  ['up', '错误率：render 类含用户输入非法，错误占比天然偏高'],
  ['down', '计数与错误率：被 kill 与 OOM 不可观测（口径不含）'],
  ['down', '计数：冷启动丢失——Neon 5 分钟挂起，低峰丢失率更高'],
  ['up', '计数：伪造与平台重试——公开端点可被灌入（按线日上限收敛）'],
  ['down', '计数：按线日上限触顶截断——超限事件不落库（少记）'],
  ['note', '识别线（条码识别）第二层提审前为盲区'],
];

const LABELS: Record<'down' | 'up' | 'note', string> = {
  down: '计数/错误率偏低',
  up: '计数/错误率偏高',
  note: '口径说明',
};

export function Glossary() {
  return (
    <div className="card">
      <details className="glossary" open>
        <summary>双向偏差口径（读数前必读）</summary>
        <div className="items">
          {GLOSSARY.map(([dir, text]) => (
            <div className="item" key={text}>
              <span
                className={`dir ${dir}`}
                aria-label={LABELS[dir]}
                title={LABELS[dir]}
              >
                {dir === 'down' ? '↓' : dir === 'up' ? '↑' : '—'}
              </span>
              <span>{text}</span>
            </div>
          ))}
        </div>
        <div className="decl">
          本数据为<b>运营统计口径</b>：趋势与有无使用有效，精确计数有上述偏差；不作为计费或限额依据（split_merge 的 usage_metered 以其自有库为准）。
        </div>
      </details>
    </div>
  );
}

```