由于你要求不调用工具、不读取文件，`/plan` 要求的计划文档没有生成，下面直接给出报告。

# usage_admin 第五轮定点确认报告

## 一、逐条判定（对材料六）

| 编号 | 判定 | 依据 |
|---|---|---|
| 材料六 A 表 5 条、B 表 21 条，C、D 表中已判「已解决」的各条，E 表 1–4 | 已解决（没有回退） | 例外是 P1-11、P2-10、P3-7 在 design 里有残留，见下方 P2-1、P3-7、P3-9 三行。 |
| C 表 P2-7、D 表 P2-8、E 表 #5、新 P3-2（外联依据，同源） | **部分解决** | 已改的部分：design Context 撤掉了 M0-12，7.2 加了 `addDomainList` 预案，2.3 覆盖了 print_dock 的 listing。没改的部分：proposal 仍写「字段捷径官方文档检索无域名声明要求〔六-13〕」，spec 第二层仍写「官方文档无域名声明要求（六-13 检索）」，OQ ⑤ 仍写「评审所记 `addDomainList` 属边栏插件 SDK」。这三处正是六-13 修正版已经划掉的结论。见新 P2-1。 |
| D 表 P2-4 → 新 P1-1（契约快照） | 已解决 | 每仓自带拷贝，本仓测试只比本仓，usage_admin 硬断言兄弟仓拷贝，缺失即失败，不再有跳过。在哪个环境执行没写清，见新 P2-4。 |
| D 表 P2-5（日上限措辞） | 已解决 | 原文已改为「收敛存储与 INSERT；超限仍访问库并唤醒」。按 env 分开计数引入了新漏洞，见新 P2-3。 |
| D 表 P3-1（保留期） | 已解决 | tasks 1.5 已改为 92 天、按 Asia/Shanghai 对齐。 |
| D 表 P3-4（scan 逐线策略） | 已解决 | spec、D2、1.3 都写了「scan 线提交非空 `subject_hash` 整事件 4xx」；D3 也补了 scan 的 `subject_kind` 为空。 |
| 新 P2-1（tasks 与版本头同步） | **部分解决** | tasks 1.5、2.3、3.2、3.3 已同步，proposal、design、tasks 的版本头已改为 v2.3。仍有残留：D5 原文「应急解锁=清理 `login_failures` **当日行**」；Migration 的 24h 判据仍是「函数平均时长未被看门狗拉长」；Risks 仍写「看门狗先报后成功完成的渲染会被误记为失败（已进偏差清单）」，和自愈方案矛盾；D4 标题标「v2.1」，tasks 1.2 却引用「D4 v2.2」。 |
| 新 P2-2（看门狗全路径） | 已解决 | 已改为 method 检查后再安装、`finally` 覆盖全部退出路径，4.1 用 fake timers 断言四条路径。405 的措辞和 once 标志冲突，见新 P3-1。 |
| P3-1（编号陈旧） | 已解决 | D6、D8、Risks、Migration 都已改为 4.3。 |
| P3-3（通道判定） | 已解决 | spec、D2、1.3 都写了「有 Authorization 即走令牌通道，忽略 Origin」。 |
| P3-5（测试行定位与授权） | **部分解决** | `X-Event-Id` 已加，4.2 和 5.2 已标授权。但 tasks 2.2「删除该测试行」没有标【需项目方授权】；D7 仍写「ts/event_id 窗口定位 + 验证后删除该行」，没有 `X-Event-Id`，也没有授权标注。 |
| P3-6（render 口径） | 已解决 | spec 的计数口径和 3.3 都已注明 `render` 含用户输入非法（4xx）。 |
| P3-7（24h 判据） | **部分解决** | 4.4 已改为「增量 ≤ 上报耗时（对部署前基线）」，design Migration 还是旧判据。 |
| P3-8（测试令牌） | 已解决 | D2 和 spec 已改为独立 env 键。tasks 1.2 的括注有歧义，见新 P3-8。 |
| P3-9（admin 细节） | **部分解决** | admin spec 和 3.2 已改为「窗口内全部失败行」，D5 仍是「当日行」。 |
| P3-10（maxDuration 与余量） | 已解决 | qr=60，wm/cmp=30，看门狗 −8s，有启动断言。 |
| P3-11（测试分支守卫） | 已解决 | spec 存储 Requirement 和 1.4 都写了：未设置或等于生产库就失败，不回退。 |
| P3-12（deadline 自愈） | **部分解决** | 已采纳，但 SQL 谓词有缺陷，见新 P1-1。 |
| 「未能验证项并入 OQ ⑦」 | 部分解决 | OQ ⑦ 原文仍只有 waitUntil 和 Fluid 两项，没有补「`lib/render` 是否包装上游中止」。这一项只出现在 Context、spec 和 4.1 里。 |

### 材料七中本轮站不住的理由

1. **P2-1「全部同步」**：D5、Migration、Risks、D7 都没跟着改（见上表）。
2. **P2-7/P2-8**：「Context 撤 M0-12」属实，但被推翻的那条「官方文档无域名声明要求」仍留在 proposal、spec 和 OQ ⑤。其中 spec 是规范性文件。
3. **P2-5**：措辞改对了。但「test 不占 prod 上限」的落法让 test 桶完全没有上限（新 P2-3）。
4. **P3-5**：材料七称「2.2/4.2/5.2 生产删行标授权」，实际 2.2 没有标。
5. **P3-12**：材料七称「偏差清单该项删除」，Risks 里仍保留着；SQL 本身也有缺陷（新 P1-1）。
6. **「OQ ⑦ 补 lib/render」**：没有落盘。

---

## 二、新发现

### P0
无。

### P1-1 deadline 自愈的 upsert 谓词没有限定「来件为 ok=true」，deadline 事件自己的重试会把它翻成成功
- **位置**：spec 渲染 Requirement「ingest 以 `ON CONFLICT (event_id) DO UPDATE SET ok=true, err_kind=NULL WHERE events.err_kind='deadline'` 修正」，D6 的同一句，以及 1.3「deadline 补发 `DO UPDATE` 修正」。
- **问题**：这个 WHERE 只看已有行，不看来件（`EXCLUDED`）。重试规则是「仅对超时/网络错误/5xx 重试 1 次」「每次尝试 2.5s」，D1 又写了「事件到达多为冷启动」。会出现这样的序列：
  1. deadline 上报第一次尝试在服务端已经提交，但客户端 2.5s 超时；
  2. 客户端重试，来件是 `ok=false, err_kind=deadline`，与已有行冲突；
  3. 已有行 `err_kind='deadline'`，WHERE 成立，这一行被改成 `ok=true`。
- **后果**：
  - 真实的 deadline 在低峰期、冷启动时会被系统性抹掉。这正是看门狗要捕获的那类错误（第一轮 P1-11）。
  - 4.4 判据「`deadline` 占比与补发修正生效」也会因此误判。
  - 「幂等去重」Scenario 只断言行数，测不出这个问题。
- **附带风险**：event_id 全局唯一。print_dock 通道没有 secret，scan 令牌随包公开，持有者拿到已知 event_id 就能跨线改写别线的行。
- **修正**：
  - 谓词改为 `WHERE events.err_kind='deadline' AND EXCLUDED.ok AND EXCLUDED.err_kind IS NULL AND events.product_line = EXCLUDED.product_line`；
  - 或者 ingest 分支处理：只有 `ok=true` 的来件走 DO UPDATE，其余走 DO NOTHING；
  - 补两条 Scenario：「deadline 事件重试到达两次，仍为 `ok=false/deadline`」「跨线同 event_id 不改写」。

### P2-1 规范文件里仍写着六-13 已撤回的结论，spec 也没有写 `addDomainList` 的义务
- **位置**：
  - proposal What Changes：「外联合规：字段捷径官方文档检索无域名声明要求〔六-13〕」；
  - spec 第二层 Requirement：「字段捷径官方文档无域名声明要求（六-13 检索）」；
  - OQ ⑤：「评审所记 `addDomainList` 属边栏插件 SDK」。
- **依据**：六-13 修正版写的是「外联域名声明机制在字段捷径服务端 SDK 中确实存在」，原推断已划线作废。spec 才是实现依据，照 spec 实现会漏掉 7.2 那一行。
- **修正**：三处都改为引用六-13 修正版。spec 第二层补一句：「SHALL 在注册代码以 `addDomainList` 声明 `admin.snapdiff.app` 并于提审申报」。

### P2-2 调用 `addDomainList` 可能启用白名单拦截，波及识别主流程
- **位置**：7.2 和 design Context 的「注册代码加 `basekit.addDomainList([…飞书域, 'admin.snapdiff.app'])` 一行」。
- **问题**：
  - 六-13 写明「SDK 自带 fetch 包装按 domainList 白名单拦截」。
  - 七-1 写明「识别 v5 走 tmp_url 直拉」，proposal 又说「不触碰…识别主流程」。
  - 如果现有识别包没调用过 `addDomainList`，新增这一行可能把白名单从「未启用」变成「仅放行列出的域」。tmp_url 实际用到的 host 族（CDN 和区域域名）只要漏列一个，解码主流程就会在部分租户上失败。
  - 「…飞书域」是个占位符。
- **修正**：
  - 7.2 先查现有注册代码。已有 `addDomainList` 就只追加；没有就先实测并枚举 tmp_url 的全部 host 族。
  - 7.3 增加识别主流程回归，用多租户、多 host 样本。

### P2-3 test 桶不设上限，伪造 localhost Origin 就能绕过日写入上限
- **位置**：spec「按线设**每日写入上限**（prod 计量）」「test 流量不占用 prod 上限」；D2「localhost Origin 派生 `env=test`」。
- **问题**：非浏览器客户端可以任意设置 Origin（材料六 P3-4 原话：「后者任何人都能伪造」）。上一轮的「单一上限」至少给灌流设了边界；本轮按 env 拆开后，test 桶完全不受限，可以无限写入，只有 92 天保留期能清掉。
- **修正**：生产 ingest 不接受 localhost Origin（本地开发连本地 ingest 和测试分支）；测试令牌和 test env 另设一个较小的日上限。

### P2-4 契约校验和断言没写在哪里执行，也有漂移窗口
- **位置**：D4、1.1「usage_admin 的测试套件硬断言各兄弟仓拷贝……兄弟目录缺失即失败」。
- **问题**：
  - usage_admin 单独检出时（材料六 P1-1 提到的 GitHub 镜像仓 CI），这条断言永远是红的，会诱使有人重新加回跳过。
  - 兄弟仓在 archive 之后同时改了拷贝和实现，本仓测试仍然是绿的，要等到下一次有人跑 usage_admin 套件才会暴露。
- **修正**：
  - 明确这是一个命名套件（如 `test:contract`），必须在家族 monorepo 检出下执行，写进门控 3 的命令清单；
  - 兄弟仓修改档位拷贝时，提交前钩子或 checklist 必须跑这套断言；
  - 镜像仓 CI 若存在，用拉取兄弟目录的检出方式运行，不靠跳过。

### P3
1. **once 标志与补发语义互相矛盾**：
   - spec 写「共享 once 标志」，又要求「deadline 已报后……完成路径补发」。按字面实现，once 标志会把补发拦掉。
   - 看门狗在 method 检查**之后**才安装，所以「405 早退必须清除定时器并 settle 看门狗 promise」没有作用对象。
   - 「`ok=true` 携带 err_kind 剥弃（deadline 补发更新除外）」里的「除外」没有对象，补发本身不带 err_kind。
   - 「残余窗口极小」说过头了：补发共享函数超时（六-7「share the function's timeout」）。渲染完成时间落在 (max−8, max) 内时，越晚完成，补发越可能被取消，并不是「极小」。
2. **design 残留**（同上表 P2-1、P3-7、P3-9）：D5「当日行」、Migration 判据、Risks「误记」、D7 窗口定位、D4 标题与 tasks 1.2 版本号不一致。
3. **tasks 2.2** 生产库删行（即使是 env=test 行）没有标【需项目方授权】。
4. **`X-Event-Id` 会被 24h immutable 边缘缓存一起缓存**：缓存命中时返回的是旧 event_id，测试方可能按这个头删掉别人的行。应要求测试 URL 用唯一的 `data` 哨兵（qr）或唯一组合，删行前同时核对 ts 窗口和档位组合。
5. **tasks 5.2 仍按 ts 窗口删行**，可能误删真实的 visit 行。beacon 的 event_id 由前端生成，可以从 DevTools 请求体读到，应按 event_id 精确定位。
6. **「同事务递增 counters」在 HTTP 驱动下的写法要写明**：`@neondatabase/serverless` 的 HTTP 模式只支持非交互式事务，「递增 → 判上限 → 插入」应写成单条 CTE 语句。否则实现成两次往返，会有超额竞态，还会多一次往返。
7. **scan beacon 没有超时和失败隔离约束**：spec 第二层只约束了字段。在 execute 里同步 await，会把 ingest 冷启动的数秒叠加到捷径执行时长上。应补：短超时、不重试、吞错、不影响返回值，并加单测。
8. **tasks 1.2** 的「`_TEST`〔支持逗号分隔双值轮换〕」括注，可以读成测试令牌也参与轮换，和 D2「不参与逗号轮换」冲突。
9. **Neon 测试分支的派生来源**：如果从生产分支派生，会带入生产数据（`subject_hash`、`login_failures.ip_hash`）。建议用 schema-only 分支或空的根分支，同时在测试前后按原则 7 清空。

---

## 结论

**未清零：0 P0 / 1 P1**。这个 P1 是本轮修补 P3-12 引入的 deadline 自愈 upsert 谓词缺陷，改一个谓词、补两条 Scenario 即可收口。另有 6 条部分解决：外联依据（同源 3 条合并计）、P2-1、P3-5、P3-7、P3-9、P3-12。新增 4×P2、9×P3。

## 未能验证项

1. `lib/render` 是否把上游 AbortError 包装成 `RenderError`（材料十没有提供 `lib/render`）。
2. 字段捷径在没有调用 `addDomainList` 时，SDK fetch 是全部放行还是全部拦截；生产沙箱的 `context.fetch` 是否经过白名单包装；现有识别捷径的注册代码里是否已经有 `addDomainList`。
3. 客户端中止后，Vercel 上的 ingest 请求在服务端是否仍会完成提交。这决定新 P1-1 的触发频率，但不影响修正的必要性。
4. 经 Marketplace 安装的 Neon，额度按项目、组织还是安装计量（OQ ⑥）。
5. `waitUntil` 在 `(req,res)` 风格 handler 下是否生效，以及补发能否在函数超时前完成（OQ ⑦）。
6. maxDuration 是否把冷启动初始化时间算进去。
7. print_dock 是否属于边栏插件、是否有独立 listing（目前只有 design Context 的断言）。
8. Hobby 档能否取到部署前的函数时长基线（CLI 只有 30 分钟窗口）。
9. 在 Vercel 上 `x-forwarded-for` 能否作为锁定依据（OQ ⑫）。
10. 修改 env 后需重新部署才生效，以及生效时延（依赖 4.3 实证）。
11. tenantKey 的熵与格式（OQ ④）。
12. Neon 是否支持 schema-only 分支或空根分支。
