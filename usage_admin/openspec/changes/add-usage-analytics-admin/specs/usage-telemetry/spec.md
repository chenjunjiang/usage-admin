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
