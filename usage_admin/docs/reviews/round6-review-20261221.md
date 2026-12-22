你要求不调用工具、不读文件，所以 `/plan` 的计划文档没有生成，下面直接给报告。

# usage_admin 第六轮定点确认报告

## 结论

**未清零：0 P0 / 1 P1。** 这个 P1 是第五轮 P1-1 的残留，不是本轮新引入的。spec 已改对，但 design D6 原样保留了旧的有缺陷谓词。

- 部分解决 4 条：P1-1、P2-3、P3-1、版本与引用同步（合并计）。
- 新发现 1×P2、7×P3。

把 D6 改成与 spec 一致的谓词、清掉 405、「除外」「残余极小」和 localhost 的残留，并且 1.3 写明要测哪些 Scenario，就可以收口。

## 一、逐条判定（对材料六）

### 材料六一、表中的条目

| 编号 | 判定 | 依据 |
|---|---|---|
| A/B/C/D 表中已判「已解决」的各条、E 表 1–4 | 已解决（没有回退） | 抽查没有发现回退。 |
| 外联依据（C P2-7 / D P2-8 / E#5 / 新 P3-2，同源） | 已解决 | proposal、spec 第二层、design Context、OQ ⑤ 都已改为引用六-13 修正版。spec 已写入「SHALL 在捷径注册代码以 `basekit.addDomainList` 声明 `admin.snapdiff.app` 并于提审申报」。 |
| D P2-4 → P1-1（契约快照） | 已解决 | 1.1 已改为每仓自带拷贝、usage_admin 硬断言，缺失即失败，不再跳过。 |
| D P2-5（日上限措辞） | 已解决 | D1 写的是「收敛存储与 INSERT；超限请求仍会访问库并唤醒 Neon」，措辞属实。 |
| D P3-1（保留期） | 已解决 | spec、D4、1.5 都已统一为 92 天、按 Asia/Shanghai 对齐。 |
| D P3-4（scan 逐线策略） | 已解决 | spec、D2、D3、1.3 一致。 |
| 新 P2-1（tasks 与版本头同步） | **部分解决** | D5、Migration、Risks、D7 已回填。仍有三处残留：tasks 1.2 写「design D4 v2.2」；三份文件的版本头仍是 v2.3、只写「四轮」，而材料七说已「并入 v2.4」；proposal 头写「逐轮清零」，与第五轮未清零的事实不符。 |
| 新 P2-2（看门狗全路径） | 已解决 | method 检查后安装，`finally` 覆盖全部退出路径。405 的残留见下面 P3-1 一行。 |
| P3-1（编号陈旧） | 已解决 | — |
| P3-3（通道判定） | 已解决 | — |
| P3-5（测试行定位与授权） | 已解决 | 2.2 已标【生产删行需项目方授权】。D7 已改为「X-Event-Id 响应头 + ts 窗口 + 授权」。 |
| P3-6（render 口径） | 已解决 | — |
| P3-7（24h 判据） | 已解决 | Migration 与 4.4 一致，都是「函数时长增量 ≤ 上报耗时（对部署前基线）」。 |
| P3-8（测试令牌） | 已解决 | — |
| P3-9（admin 细节） | 已解决 | D5 已改为「清理锁定窗口内全部失败行」。 |
| P3-10、P3-11 | 已解决 | — |
| P3-12（deadline 自愈） | **部分解决** | 依赖 P1-1，见下一组。 |
| OQ ⑦ 补 `lib/render` 包装项 | 已解决 | 已写入 OQ ⑦。 |

### 材料六二、新发现

| 编号 | 判定 | 依据 |
|---|---|---|
| **P1-1** deadline 自愈谓词 | **部分解决** | spec 的谓词和两条 Scenario 都改对了。但 D6 仍原样写着 `ON CONFLICT (event_id) DO UPDATE SET ok=true, err_kind=NULL WHERE err_kind='deadline' 修正**（第四轮 P3-12 采纳，偏差清单该项删除）**`，而材料六 P1-1 点名的位置就包括 D6。tasks 1.3 只写「deadline 补发 `DO UPDATE` 修正」，没有写谓词，测试清单也没有那两条 Scenario。详见下方 P1-R。 |
| P2-1 六-13 撤回结论残留 | 已解决 | 同上「外联依据」一行。 |
| P2-2 addDomainList 波及识别主流程 | 已解决 | 7.2 先查现有注册代码（已有则只追加）；7.3 补了多租户、多 host 回归。 |
| P2-3 test 桶无上限 | **部分解决** | spec 已写「生产 ingest 不接受 localhost Origin」「test 上限另设较小值」。但 D2 仍写「Origin 白名单（`print-dock.snapdiff.app` + localhost）……localhost Origin 派生 `env=test`」。tasks 1.3 同时写着「浏览器 Origin+localhost→test」和「生产 ingest 不接受 localhost Origin」。D1 只给了「初始 10000/线/日」，1.2 的 env 清单里没有 test 上限的键。详见新 P2-1。 |
| P2-4 契约断言执行环境 | 已解决 | `test:contract` 已定为命名套件，要求在 monorepo 检出下执行、进门控 3。「提交前必跑」用什么机制落地还没定，见 P3-5。 |
| P3-1 once / 405 / 除外 / 残余极小 | **部分解决** | spec 渲染 Requirement 正文已改。残留如下：①spec 的 Scenario「全退出路径均不拖长调用」仍是「分别命中 405 早退……每条路径下定时器均被清除」；D6 和 4.1 仍写「四类退出路径（成功/RenderError/异常/405）」。②tasks 1.3 仍有「`ok=true` 带即剥弃，deadline 补发更新除外」。③spec 计数口径仍写「deadline 误记经 `event_id` 补发自愈（残余窗口极小）」，3.3 仍写「（残余极小）」。④D6 仍是「共享 once 标志」，没有加「once 只约束正常上报路径」的限定。 |
| P3-2 design 残留 | 部分解决 | 并入上面「新 P2-1」一行（tasks 1.2 的「D4 v2.2」）。 |
| P3-3 2.2 授权 | 已解决 | — |
| P3-4 X-Event-Id 被缓存连带 | 已解决 | qr、wm 适用。cmp 有缺口，见 P3-1（新）。 |
| P3-5 5.2 按 event_id 删行 | 已解决 | — |
| P3-6 counters 单条 CTE | 已解决 | D1、spec、1.3 一致。 |
| P3-7 scan beacon 超时约束 | 已解决 | spec 已补。测试没有点名，见 P3-6（新）。 |
| P3-8 1.2 括注 | 已解决 | — |
| P3-9 测试分支派生来源 | 已解决 | 依赖 OQ ⑬ 的实测结果。 |

### 材料七中站不住的理由

1. **P1-1「谓词改……」**：只改了 spec，D6 没改。D6 还写着「偏差清单该项删除」，与 spec 保留该条目自相矛盾。
2. **P3-1「405 表述改 / 删除外 / 改残余极小」**：Scenario、D6、4.1 里的 405 都没改；1.3 的「除外」还在；计数口径和 3.3 的「极小」也还在。
3. **「spec 偏差清单保留『（残余窗口）』条目」**：原文实际是「残余窗口**极小**」，表述不符。
4. **P2-3**：D2 没有同步。
5. **「全部并入 v2.4」**：三份文件的版本头仍是 v2.3。

## 二、新发现

### P0
无。

### P1-R：第五轮 P1-1 的残留（不是本轮新引入）
- **位置**：design D6 的看门狗条目；tasks 1.3。
- **问题**：D6 是实现时照抄 SQL 的地方，但它保留的正是被判 P1 的那条谓词：`WHERE err_kind='deadline'`，没有判 `EXCLUDED`，也没有判同线。tasks 1.3 没有给出谓词，测试清单只列了哨兵隐私测试，没有「deadline 重试不自翻」「跨线不改写」两条 Scenario。照 D6 写代码会重新引入这个缺陷，tasks 层面也没有一条测试能拦住它。
- **修正**：
  - D6 改为与 spec 逐字一致的谓词，并删掉「偏差清单该项删除」；
  - 1.3 的测试清单里点名那两条 Scenario。

### P2-1：localhost 剔除没有贯通，「生产 ingest」怎么判定也没定义
- **位置**：D2 浏览器通道；tasks 1.3；tasks 1.2 env 清单；D1。
- **依据**：
  - spec 写「**生产 ingest 不接受 localhost Origin**——本地开发连本地 ingest 与测试分支」；
  - D2 写「Origin 白名单（`print-dock.snapdiff.app` + localhost）……localhost Origin 派生 `env=test`」。
- **问题**：
  - 实现方读 D2 会把 localhost 加进生产白名单，回到第五轮 P2-3 的绕过路径。好在现在有 test 上限，危害有界。
  - 全文没有写区分「生产 / 本地」的开关（是显式 env 键还是 `VERCEL_ENV`），1.2 里也没有 test 上限的配置键。
  - usage-admin 自身的 Preview 部署绑哪个库没有约定。如果 Marketplace 集成把 `DATABASE_URL` 也注入到 Preview，而开关又按「非 production」放行 localhost，Preview 就会把 localhost 来源的事件写进生产库。
- **修正**：
  - D2 删掉 localhost；
  - 设显式开关（比如只在本地 `.env` 里配置 `ALLOW_LOCALHOST_ORIGIN`），默认拒绝；
  - 1.2 补上 test 上限的键；
  - 写明 Preview 不绑定生产 `DATABASE_URL`，或者 Preview 不配置 ingest 的令牌和库。

### P3
1. **cmp 没有自由文本参数，没法用「唯一 data 哨兵」破缓存**（D7、4.2、4.5「同 4.2 低峰窗口法」）。cmp 只有 `src/edge/q/fmt` 四个参数。应写明 cmp 用新的 tmp_url，或者加一个不参与渲染的 nonce 查询参数（渲染侧归一化会把它剥掉，不会进 params）。
2. **print_dock 带空串 `subject_hash` 时怎么处理没写清**。浏览器通道写的是「携带 `subject_hash`……一律 4xx」，scan 写的是「非空 `subject_hash` 整事件 4xx」，通则又是「空串等同缺失」。三处口径不一，print_dock 应统一为「非空」或「出现即拒」。
3. **逗号双值令牌的解析边界没约束**。比如 `"tokA,"` 这样的尾逗号会切出空段，空段可能匹配 `Bearer ` 加空值的请求。应写明：切分后 trim、丢弃空段、常量时间比较，并补一条 Scenario。
4. **测试分支守卫只做了否定式判断**。「未设置或与生产库相同则失败」只防了一种错配。本地或 CI 没设 `DATABASE_URL` 时，把生产 URL 误填进 `DATABASE_URL_TEST` 也能通过。建议加肯定式判断，例如测试分支里放一张标记表，或做 host / branch 白名单。
5. **契约「提交前必跑」的落地机制没定**。D4 没有出现 `test:contract` 这个名字；兄弟仓提交前跑这套断言，是靠 hook / 脚本还是靠 checklist，没有写。按原则 14 应该代码化。
6. **scan beacon 的约束没有落到测试**。7.2 只写了「+ 单测」，没有点名要测短超时、不重试、吞错、不影响 execute 返回值；spec 也没有对应的 Scenario。
7. **测试令牌在 2.2 冒烟后还留不留在生产 ingest，没有写**。它不参与轮换，换掉就是直接替换。应写明冒烟后撤除，还是长期保留（受 test 上限约束）。

## 未能验证项

1. `lib/render` 是否把上游 AbortError 包装成 `RenderError`（材料十没有给出 `lib/render`）。
2. 字段捷径没调 `addDomainList` 时 SDK fetch 是全放行还是全拦截；生产 `context.fetch` 是否经过白名单包装；现有识别捷径的注册代码里是否已有声明。
3. Marketplace 安装的 Neon 额度按项目、组织还是安装计量（OQ ⑥）；Neon 集成默认会不会把 `DATABASE_URL` 注入 Preview 环境。
4. Neon 是否支持 schema-only 分支或空根分支（OQ ⑬）。
5. `waitUntil` 在 `(req,res)` 风格 handler 下是否生效；补发能否在函数超时前完成；maxDuration 是否把冷启动算进去（OQ ⑦）。
6. print_dock 是否属于边栏插件、是否有独立 listing（目前只有 design Context 的断言）。
7. 飞书侧栏 webview 里 `sendBeacon` 跨子域请求是否带 Origin 头。
8. 单条 CTE 能否通过 RETURNING 区分「新插入 / 幂等重复 / 超限 429」三种结果（实现期确认）。
9. Hobby 档能否取到部署前的函数时长基线（CLI 只有 30 分钟窗口）。
10. 修改 env 后需重新部署才生效，以及生效时延（依赖 4.3 实证）。
11. Vercel 上 `x-forwarded-for` 能否作为锁定依据（OQ ⑫）；tenantKey 的熵与格式（OQ ④）。
