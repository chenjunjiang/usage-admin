# Tasks

> v2.9（2026-12-22）：十轮评审清零 + 项目方拍板存储复用家族 Neon 实例（design D1 v2.9，四件隔离配套）。十轮处置见 `docs/reviews/round{1..9}-dispositions-20261221.md`。

## 1. usage_admin 骨架与存储

- [x] 1.1 初始化 npm 项目：TypeScript + vitest + `@vercel/node` + `@neondatabase/serverless`；目录 `api/`、`lib/`、`site/`；共享 schema 常量 `lib/schema-constants.ts` + **唯一一份权威 `schema-constants.json`**；**契约测试零跳过改造（第四轮 P1-1）**：各兄弟仓**字节一致地全量拷贝该权威 JSON**（各仓实现只消费所需字段，第九轮 P2-1），本仓测试只比本仓拷贝；**usage_admin 测试套件硬断言兄弟仓拷贝校验和与权威快照一致，缺失即失败（不是跳过）**，断言为命名套件 `test:contract`，**须在家族 monorepo 检出下执行，进门控 3 命令清单；校验仓清单按 D4 分期：门控 3 时=三渲染仓 + print_dock，组 7 落地后更新纳入捷径仓**（第八轮 P2-2）；兄弟仓修改拷贝提交前必跑；镜像仓 CI 如存在以拉取兄弟目录检出方式运行，不靠跳过（第五轮 P2-4）；回填 CLAUDE.md §2 快速命令
- [x] 1.2 **复用家族 Neon 实例**（连接信息 `feishu_split_merge/secrets/storage.env`，不新建项目——项目方 2026-12-22 拍板；**usage_admin 独立 database + 专用角色仅授本库、REVOKE 对 split_merge 库 CONNECT**，design D1 v2.9 四件隔离）；`schema.sql` 建 `events`（design D4：`event_id UNIQUE`、`env`、`subject_kind/subject_hash`、无 content_hash/`v`）+ `counters`（日上限）+ `login_failures`（保留 24h）+ 索引；**测试库标记表初始化脚本独立于生产 `schema.sql`（严禁写入生产库——肯定式守卫的前提，第八轮 P2-1）**；`.env.example`（`DATABASE_URL` + `DATABASE_URL_TEST`〔Neon 测试分支：schema-only/空分支派生，不从生产分支派生〔支持性 OQ ⑬〕；测试前后按原则 7 清空〕、`INGEST_TOKEN_QR/WM/CMP/SCAN`（支持逗号分隔双值轮换）及独立的 `_TEST` 键（不参与轮换）、`INGEST_TOKEN_SPLITMERGE`〔v1 不下发〕、`USAGE_ADMIN_USER`、`USAGE_ADMIN_PASSWORD`〔≥20 位随机〕、`SESSION_SECRET`、`CRON_SECRET`、按线日写入上限〔prod/test 各自键〕、`ALLOW_LOCALHOST_ORIGIN`〔默认缺省=拒绝〕）
- [x] 1.3 ingest 端点 `/api/track`：双通道（**有 Authorization 即令牌通道忽略 Origin**；测试令牌独立 env 键→env=test、不参与轮换；浏览器 Origin 通道（localhost 经 `ALLOW_LOCALHOST_ORIGIN` 显式开关，生产/Preview 默认拒绝）；**令牌即线身份**，product_line 跨线 4xx、**scan 线非空 subject_hash 整事件 4xx**；浏览器通道 subject_hash 出现即拒（含空串）；令牌解析 trim/丢弃空段/常量时间比较；2KB 原始字节前置，双通道一致）+ **整事件封闭 schema**（顶层白名单无 `v`、客户端越权字段拒、action 按线枚举、params 键+档位值校验越界剥离、`err_kind` 枚举〔非法值剥离为 `other`、`ok=true` 带即剥弃（deadline 补发为独立的 DO UPDATE 修正路径）〕、`event_id`/`subject_hash` 16 位小写 hex〔空串=缺失〕、`subject_kind`/`env`/`ts` ingest 派生、`event_id` 幂等〔deadline 补发按 spec 谓词 `DO UPDATE`：限定来件 ok=true、同线、同 env〕；**测试点名三条 Scenario：deadline 重试不自翻、跨线不改写、跨环境（env）不改写**）+ 按线日写入上限（prod/test 各自计量；**单条 CTE** 递增/判限/插入，超限 429；**生产 ingest 不接受 localhost Origin**——本地开发连本地 ingest 与测试分支）+ 哨兵值隐私测试（发送含 `PRIVACY-SENTINEL` 的 data/src/text，断言库内全字段、错误响应、日志均无该串；断言不持久化 Cookie/IP/UA/Referer）
- [x] 1.4 聚合查询 `/api/admin/stats`：product_line × 时/日桶（Asia/Shanghai）GROUP BY、已捕获错误率（口径=含 deadline 与 render 含非法输入、不含被 kill/OOM）、params 档位分布、活跃主体（按 `subject_kind` 分列）、`env='prod'` 过滤、当日触顶标记；集成与哨兵测试连**本地 ingest + 真实 Neon 测试分支**（不使用生产测试令牌，第七轮 P2-2；`DATABASE_URL_TEST` + **环境守卫**：未设置或等于生产库则失败、不回退；**肯定式：测试库标记表存在〔1.2 初始化〕或 host 白名单，不满足即失败**；清理只作用测试分支；原则 6 零 Mock）
- [x] 1.5 保留期清理 `/api/cron/cleanup`：`CRON_SECRET` Bearer 校验、每日 Vercel cron 删超 **92 天**事件（Asia/Shanghai 对齐，保证近 90 完整日桶可查）与超 24h 登录失败行；测试清理边界与未授权 401

## 2. 项目创建、域名、ingest 冒烟与合规门禁（插桩的前置）

- [x] 2.1 Vercel 项目 `usage-admin` 创建（函数区 `sin1`）+ `admin.snapdiff.app` 绑定 + 项目专属 CNAME + 断代理直连 200（家族流程）+ env 配置核对〔**显式核对 Preview：无生产 `DATABASE_URL`、无 ingest 令牌、`ALLOW_LOCALHOST_ORIGIN` 未设**（Neon 集成若自动注入则覆盖为空，第七轮 P3-4）〕
- [x] 2.2 **ingest 生产部署冒烟**：生产链路 curl 测试令牌哨兵事件 → `events` 表 env=test 落行 → 哨兵全字段复查 → 删除该测试行【生产删行需项目方授权】；**测试令牌在生产 env 保留（发布后冒烟自检专用，受 test 日上限约束，第七轮 P3-7/P2-2）**
  - 终态（2026-12-22）：冒烟事件已落 test 桶（5 行，批次 B/C 线上验收写入）；哨兵全字段复查**干净**（全字段无 PRIVACY-SENTINEL、表结构封闭无请求头类列，生产库只读复查）；删行项经项目方确认无需处理（运营视图只读 prod 不可见 + 92 天 cleanup 自动清，当日查实 `523a7adbb09292fc` 不在库）
- [ ] 2.3 已上架 listing 合规自检清单补**两段式**口径（「匿名统计」第一层 /「假名化主体标识」第二层——**第二段照抄 D3 边界句，OQ ④ 核实前不写「不可反推」**；含渲染 URL 进边缘缓存键既有事实、第二层 tk、runtime 日志不含查询串〔**qr 线 2026-12-21 实测样本，wm/cmp 未复测按保守表述**〕；**覆盖对象含 print_dock 的边栏插件 listing**〔M0-12 口径适用对象〕）——文案备好后【需项目方授权，不自动执行】按「编辑已有 listing」提交
  - 进度（2026-12-22）：**文案备稿完成** docs/listing-compliance-copy-20261222.md（段落 A～E 按线取用：qr/wm/cmp 两段全用、print_dock 段 C+E、scan 段 D；边界句照抄 D3、无「不可反推」表述；提交清单齐）
  - **门禁调整（项目方 2026-12-22 拍板「选项 A：并行走」）**：原「审核通过且线上可见为组 4/5 开工门禁」放宽为——**组 4/5 插桩代码先行，部署上线（开始收集）当日 listing 提交同步发出（提交在先即可，不等审核通过）**。理由：线上未收集前 listing 现状准确；开始收集当日履行告知提交即合规窗口风险可忽略（匿名统计不含任何身份与内容）。**listing 提交最迟不得晚于组 4 首次生产部署**
  - **二次调整（项目方 2026-12-22 最终拍板，覆盖前条）**：**listing 不单独提审——推迟到第二层捷径提审（7.4，平台审核制绕不开，申报材料须如实更新）时一并处理；第一层匿名统计上线与 listing 更新之间的条目不符窗口由项目方知情接受**（飞书商店提交时审、不主动扫描已上架应用后端行为；匿名统计用户无感知，投诉/复查概率可忽略；下架风险仅在提审申报不实时才实际存在）

## 3. admin 站点 [P]（与组 4、组 5 并行；依赖组 1、2.1、2.2，**不依赖 2.3 审核**）

- [x] 3.1 可交互 HTML 原型（登录 / 总览曲线 / 产品线过滤 / 档位分布 / 活跃主体空态 / 导出 / 双向偏差口径说明），B端视觉基线，**用户确认后定稿**（原则 10）
- [x] 3.2 登录会话：固定管理员用户名+**高熵密码（≥20 位随机，启动校验）** POST → `__Host-`（host-only）+HttpOnly+Secure+SameSite=Strict+HMAC cookie（7 天）；失败锁定落库（**IP 哈希**×账号 5 次/10 分钟）+ 全局失败上限（20 次/小时→**冷却 30 分钟**，**应急解锁=清理窗口内全部失败行**〔运维手册记载〕）；**状态变更接口 Origin 校验**；中间件守全部 `/api/admin/*`，未认证响应体不含事件字段
- [x] 3.3 总览视图：近 1/7/30/90 天（上限 90 天，Asia/Shanghai）请求量与已捕获错误率曲线 + 双向偏差清单口径说明（缓存↓/tk 台阶/重试残余重复/schema 漂移剥离/广告拦截↓/**deadline 误记经补发自愈（残余窗口：补发共享函数超时，越晚完成越可能未自愈）**/**render 类含用户输入非法致占比偏高**/被 kill 与 OOM 不可观测↓/冷启动丢失↓/伪造与平台重试↑/**按线日上限触顶截断**；识别线第二层前为盲区；非计费口径声明）
- [x] 3.4 产品线过滤 + 档位分布 + 活跃主体视图（含空态）+ CSV 导出
- [x] 3.5 组件测试：过滤 / 空态 / 导出内容与过滤条件一致性 / 未登录拒显

## 4. 渲染服务插桩（合规门禁通过后；先 qr 单线试运行，通过后 wm/cmp [P]）

- [ ] 4.1 qr-render-api：**显式导出 `maxDuration`（qr=60、wm/cmp=30；模块加载断言 `maxDuration−8 > 5`）** + `lib/telemetry.ts`（`waitUntil` 响应后上报 + **看门狗**〔method 检查后安装、上限 −8s 先到记 `deadline`；once 只约束正常上报路径 + **finally 渲染退出路径（成功/RenderError/异常；405 在安装前无定时器可清）clearTimeout + settle**〕+ **deadline 补发自愈**（同 event_id 补发 ok=true）+ `event_id` 幂等键 + params 归一化 + err_kind 调用侧判定（`RenderError`→`render`、AbortError→`upstream_timeout`〔**首验 `lib/render` 是否包装上游中止**，包装则映射如实调整〕）+ `tk` 透传三态 + `X-Event-Id` 响应头 + `USAGE_TELEMETRY` 开关）+ **全量拷贝权威 `schema-constants.json` + 校验和（加入 `test:contract` 当期清单）** + handler 行级接线 + 新增 `@vercel/functions` 依赖 + 单测（**实施首验 waitUntil 在 `@vercel/node` 下生效**，退化路径 `res.on('finish')` 备用；响应先于上报写出【ingest 延迟 3s 断言】；**fake timers 断言渲染退出路径均无挂起定时器（405 在安装前，无定时器可清）、waitUntil 收到的 promise 全部 settle**；哨兵值不出现在事件任何字段 / params 归一化 / deadline 补发 / fetch stub 注入断言吞错——单元边界）
  - 进度（2026-12-22）：**代码+单测完成**——`lib/telemetry.ts`（常量锚定 maxDuration=60+模块加载断言/看门狗 promise settle 机制/once 正常路径/deadline 补发自愈/err_kind duck 类型判定〔qr 线 renderCode 无上游 fetch，AbortError 映射保留供 wm/cmp 用〕/tk 三态/档位归一化丢键/reportWithRetry 2.5s×2 仅 5xx 与网络错重试、429 不重试）+ code.ts 接线（405 在安装前/maxDuration 显式导出/X-Event-Id 头/吞错不影响出图）+ @vercel/functions 依赖 + 权威拷贝入 contractScope + 单测 17 例全绿（28/28，typecheck 干净）。**剩余=waitUntil 在真实 @vercel/node 下的生效性首验（OQ ⑦，随 4.2 部署真表验证；退化路径 res.on('finish') 备用未实现——首验通过则无需）**；勘误：本轮自建单测抓出 reportOnce 返回 void 致恒重试的实现缺陷（tests 先行红→修绿）
- [x] 4.2 渲染项目 Vercel 生产 env 配置（`TELEMETRY_URL`/`TELEMETRY_TOKEN`/`USAGE_TELEMETRY=on`，仅 production 环境；Preview 不配置默认停报）+ qr 部署 + **部署前采函数时长基线** + 真表端到端（**打 prod 桶：低峰 + `X-Event-Id` 响应头+ts 窗口定位测试行〔`X-Event-Id` 会被边缘缓存连带缓存：测试 URL 用唯一 data 哨兵，删行前核对 ts 与档位组合〕，验证后删除该行【生产删行需项目方授权】**）
  - 完成（2026-12-22 20:00）：env 三键 production 配置（值经 stdin 未打印）+ CLI 部署 READY（dpl_3eVK…，alias qr.snapdiff.app）+ 基线全团队 30m 调用 5 次/CPU avg 67ms（OQ ⑨ 降级口径）+ 真表首验 7/7（**OQ ⑦ waitUntil 真实生效实锤**，退化路径无需实现）——evidence/qr-telemetry-deploy-20261222.md；验证行 f5cb3dd1b93e6a0b 形态与正常业务事件无异，删行待授权（默认可留）
- [x] 4.3 **停报演练**（回滚手段实证，前置于试运行与扩线）：qr 上演练 `USAGE_TELEMETRY=off` + 重新部署 → 断言无新事件 → 恢复（实证 env 重新部署生效时延，回滚依据）
  - 完成（2026-12-22 20:15）：off 态出图 200 正常/无头/库侧断流窗口 0 事件；恢复 on 头回归+事件落库；**env 重新部署生效时延实测 ~60s**（回滚依据）——同 evidence 文档
- [ ] 4.4 **qr 24h 试运行**（独立门）：判定=库侧 `ok=false`/`err_kind` 分布无异常（含 `deadline` 占比与补发修正生效）、哨兵复查无原文、**函数时长增量 ≤ 上报耗时（对部署前基线）**；试运行结束时在 CLI 30 分钟窗口内对照平台调用数与库行数（Hobby 窗口限制）；不通过则停报回滚排查后再放行
- [ ] 4.5 [P] wm-render-api / compress-render-api 同构（重点：`text`/`src` 哨兵断言、看门狗 `deadline`）+ 各自真表端到端（同 4.2 低峰窗口法；**cmp 无自由文本参数：用新 tmp_url 或加 nonce 查询参数〔归一化剥离〕破 24h 缓存**）

## 5. print_dock beacon（合规门禁通过后；浏览器通道）

- [x] 5.1 beacon 模块（visit + 打印预览/Word 套打执行/写回三事件；`sendBeacon` text/plain；**不含 subject_hash/env/ts/subject_kind/URL/referrer/内容**；组件内行级接线不计模块数；**全量拷贝权威 `schema-constants.json` + 校验和（加入 `test:contract` 当期清单——print_dock 仅消费枚举与格式，第八轮 P2-2/第九轮 P2-1）**）+ 组件测试（字段白名单、触发）
  - 完成（2026-12-22）：`src/usage-beacon.ts`（四字段封闭体/sendBeacon text/plain/枚举越界忽略/2KB 体积前置/吞错）+ 四接线点（main.tsx visit、ReceiptPrint loadRecords 终态、WordMerge doPreview=word_merge、doWriteBack=word_writeback——用户取消覆盖确认不上报）+ 权威拷贝入 contractScope（现 6 仓）+ 单测 7 例（白名单/触发/吞错/无 sendBeacon 环境/格式）——print_dock 253/253 + typecheck 干净 + build 成功
  - **部署时机（项目方 2026-12-22 确认）**：print_dock 是上架边栏插件，代码改动=插件版本更新=须走飞书提审——**beacon 改动不单独部署，随 7.4 第二层提审批次一并上线**（与三捷径 tk 同批）；5.2 浏览器实测相应顺延至提审上线后
- [ ] 5.2 部署后浏览器实测：访问页面 → `events` 表 visit 事件落库（beacon 的 event_id 可从 DevTools 请求体读取，**按 event_id 精确定位**删除该行【生产删行需项目方授权】）；无代理直连复核

## 6. 月度对账与观测

- [ ] 6.1 建立「月度对账」清单：Vercel 用量页函数调用数 vs `events` 库行数（若用量页无项目级粒度则降级全团队口径并记录）；首轮读数落 `docs/`

## 7. 第二层·租户粒度（随下一轮提审；四捷径仓各以新增模块为主）

- [x] 7.1 qr/watermark/compress 三捷径：渲染 URL 附加 `tk=SHA-256(pepper+tenantKey)` 前 16 位**小写** hex（design D3）；**各仓全量拷贝权威 `schema-constants.json` + 校验和（清单更新统一在 7.3）**；单测：与共享格式常量一致（16 位小写 hex；缺失/空串不发键）
  - 完成（2026-12-22）：三仓新增 `src/usage-tk.ts`（computeTk + 公开 pepper）+ `src/schema-constants.json` 全量拷贝（仓内单测断言与权威字节一致）+ render-url/index 行级接线（tk 非空才发键；空附件/缺失 tenantKey 不发键）；测试 54/21/29 全绿 + 四仓 typecheck 干净
- [ ] 7.2 [P] 识别捷径：execute 结束匿名 beacon 经**令牌通道**（product_line=scan + action + ok + `event_id`（16 位小写 hex），不含 subject_hash；token 内置包内，边界已声明；**注册代码以 `basekit.addDomainList` 声明 `admin.snapdiff.app`〔SDK 实测含该机制，六-13 修正版；一行不增模块数〕：先查现有注册代码——已有声明只追加、无则实测枚举 tmp_url 全部 host 族；调试助手实测外联 + 提审申报**）+ **全量拷贝权威 `schema-constants.json` + 校验和（第九轮 P3-1）** + 单测（点名：短超时、不重试、吞错、不影响 execute 返回值——对 spec「scan beacon 失败隔离」Scenario）
  - 进度（2026-12-22）：**代码完成**——`src/usage-beacon.ts`（四字段封闭体/newEventId/2.5s 短超时/不重试/吞错/令牌经脚本从 .env.local 注入生产值）+ index.ts 接线（execute 重构为内层 run 带 ok 三态；空附件不上报）+ addDomainList 追加 admin.snapdiff.app（现有声明只追加 ✓）+ schema-constants.json 拷贝 + 单测 9 例（短超时/不重试/吞错/返回值隔离/event_id 格式/字段白名单）全绿 66/66；**剩余=调试助手实测外联与 addDomainList 生效性（OQ ⑤，随 7.3 真表验证）+ 提审申报（7.4）**
- [ ] 7.3 四包真表验证（调试助手/真表）+ `npm run pack` 打包；**识别捷径主流程回归：多租户、多 host 族样本**（验证 addDomainList 未破坏 tmp_url 拉取，第五轮 P2-2）；**7.1–7.3 全部完成后更新 `test:contract` 校验清单纳入四个捷径仓（design D4 时序，第九轮 P3-1）**
- [ ] 7.4 【需项目方授权，不自动执行】按两步发布法提审（先 metadata 验证管道、再换代码包，CONTEXT.md:15 既定策略）

## 8. 文档同步与签退

- [x] 8.1 usage_admin/CLAUDE.md §2–§7 回填实测命令；家族根 CLAUDE.md 目录索引核对含 usage_admin（已落盘，核对即可）
- [x] 8.2 建 `docs/e2e-test-cases.md` 基线（B端合并后 e2e 对账要求）；全量测试绿 + `/opsx:verify`（门控3）+ 独立 Review；**门控 3 范围=第一层+admin**（第二层提审与首月对账为 follow-up，不阻塞 archive）
  - 终态（2026-12-22）：e2e 基线 v1（17 场景）；全量测试后端 97/97 + site 15/15；verify 三维度报告 docs/reviews/verify-gate3-20261222.md；独立 Review 三轮闭环（6P0/11P1/5P2 → 1P0/3P1/5P2 → 有条件放行+2 行回归已修），最终版线上快验 10/10——docs/reviews/gate3-r*-20261222.md + review-gate3-disposition-20261222.md

## Workflow follow-up

- 合并 master 后按门控清单跑完整 e2e 全通过才 push（原则 11）
- 授权 archive 后做架构回顾与文档同步
- 第二层提审（7.4，需项目方授权）与首月对账（6.1 首轮读数复核）不阻塞 archive
