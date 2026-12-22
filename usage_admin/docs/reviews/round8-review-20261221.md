未调用任何工具或读取本地文件，未生成 `/plan` 计划文档，直接输出本轮定点确认报告。

# usage_admin 第八轮定点确认报告

## 结论

**0 P0 / 0 P1（上一轮 2×P2 已全部解决，无新 P0/P1），但暂不签发「清零确认」**：材料六仍有 **5 条处于「部分解决」**（其中 3 条为材料七宣称落盘但正文漏改、2 条为 `tasks` 侧同步不全），并伴生 **2×P2、1×P3** 新发现。修齐下述精确点位即可清零。

---

## 一、逐条判定（对照材料六与材料七）

### 材料六 §一（延续追踪项）

| 编号 | 判定 | 一句依据 |
|---|---|---|
| 原已判「已解决」各项（含 P1-R、原 P2-1、P3-12/P1-1、P2-3、P3 #1/#2/#5/#6 等） | 已解决（无回退） | 逐项核对材料一至五，均保持一致未回退（注：版本头在 v2.6 未同步升级，单计新 P3-1）。 |
| §一 P3-1（四处残留：D6 单测 405 / tasks 4.1 once & 405 / tasks 1.3「除外」/ tasks 3.3「残余极小」） | **部分解决** | D6 单测、tasks 4.1、tasks 1.3 三处已落盘；但第④处 **tasks 3.3 仍原样保留 `**deadline 误记经补发自愈（残余极小）**`**，与 spec/D6/Risks 的「残余窗口」口径冲突。 |

### 材料六 §二（上一轮部分解决/未解决项与新发现）

| 编号 | 判定 | 一句依据 |
|---|---|---|
| §二 P3 #3（逗号双值令牌解析边界 + Scenario） | 已解决 | 材料二 `Scenario: 令牌与轮换` 已以 `SHALL` 补齐 `trim`/丢弃空段/常量时间比较及尾逗号空段拒收用例，D2 与 tasks 1.3 已同步（注：未在 spec Requirement 正文重复写入）。 |
| §二 P3 #4（测试分支守卫肯定式判断） | **部分解决** | tasks 1.4 已补肯定式断言并引用 `〔1.2 初始化〕`，但 **tasks 1.2 未落盘任何测试库标记表初始化步骤**（形成悬空引用，且未声明与生产 `schema.sql` 隔离，见新 P2-1）。 |
| §二 P3 #7（测试令牌 2.2 冒烟后存留） | 已解决 | spec、D2、tasks 1.4、tasks 2.2 四处已统一写明：生产 env 保留测试令牌仅用于发布后冒烟自检，受 test 日上限约束。 |
| 新 P2-1（D4 `counters` 表漏 `env` 列、`line` 命名不一致） | 已解决 | D4 已改为 `counters（env、product_line、day、n）`，与 spec、D1 及 `events.product_line` 完全对齐。 |
| 新 P2-2（测试令牌在生产 vs 测试分支角色冲突） | 已解决 | spec、D2、tasks 1.4、tasks 2.2 四处均写实「生产仅用于发布后冒烟、集成测试一律连本地 ingest + Neon 测试分支」，三处冲突已消除。 |
| 新 P3-1（`DO UPDATE` 自愈谓词缺 `events.env = EXCLUDED.env`） | **部分解决** | spec 正文与 Scenario、D6 已追加 `AND events.env = EXCLUDED.env`，tasks 1.3 也补了「跨环境（env）不改写」测试，但 **tasks 1.3 实现简述仍漏写「且同 env」**（仅写「限定来件 ok=true 且同线」）。 |
| 新 P3-2（`test:contract` 门控 3 兄弟仓清单未分期自卡死） | **部分解决** | D4 已补充门控 3 与组 7 分期清单，但 tasks 1.1 未同步分期规则，且新纳入的 `print_dock` 等兄弟仓任务均未承接拷贝落盘与清单更新（见新 P2-2）。 |
| 新 P3-3（`scan` 线 beacon 漏列 `event_id`、D4 漏 `scan` 的 `params` 规则） | **部分解决** | spec `主体假名上报` 已补 `event_id`、D4 已补 `scan 无 params`，但材料六同时点名的 **tasks 7.2 仍写 `product_line=scan + action + ok`，漏列 `event_id`**。 |
| 新 P3-4（tasks 2.1 未显式承接 Preview env 清零检查） | 已解决 | tasks 2.1 已显式列出「无生产 `DATABASE_URL`、无 ingest 令牌、`ALLOW_LOCALHOST_ORIGIN` 未设（自动注入则覆盖为空）」核对项。 |

### 材料七理由核对（站不住之处）

1. **P3-1 宣称「四处逐一落盘」**：不完全成立——`tasks 3.3` 的 `**deadline 误记经补发自愈（残余极小）**` 未改。
2. **测试分支肯定式守卫宣称「tasks 1.2 初始化标记表 + 1.4 肯定式断言」**：不完全成立——仅改了 `tasks 1.4`，`tasks 1.2` 原封未动。
3. **P3-3(new) 仅改 spec 与 D4**：漏掉材料六明确点名的第三处 `tasks 7.2`，致实现任务仍缺 `event_id`。
4. **P3-1(new) 宣称「spec/design/1.3 三处同步」**：`tasks 1.3` 补了跨环境测试点名，但同句实现描述遗漏「且同 env」。
5. **P3-2(new) 仅改 D4**：未同步 `tasks 1.1`，且新纳入 `print_dock 拷贝` 却未在 `tasks 5.1` 安排落盘，反致门控 3 落地缺口。
6. **令牌解析边界宣称「spec 正文+Scenario 补」**：仅补在 `Scenario: 令牌与轮换` 与 D2，spec Requirement 正文未写（不影响规范约束力，但与材料七自述有出入）。

---

## 二、新发现

### P0
无。

### P1
无。

### P2

- **P2-1：测试分支肯定式守卫的标记表初始化在 `tasks 1.2` 缺位，且未声明隔离于生产 `schema.sql`，存在守卫失效风险**
  - **位置**：材料五 `tasks.md` 1.2、1.4。
  - **问题**：本轮在 `tasks 1.4` 补入肯定式守卫并指向「`1.2 初始化`」，但 `tasks 1.2` 既未安排创建该测试库标记表（或固化测试库 host 白名单），也未明示该标记表**严禁写入生产 `schema.sql`**。若实施者顺手把标记表加入通用 `schema.sql`，生产库也会具备该标记表，肯定式守卫随即失效，集成测试误配生产库时无法阻断清空动作。
  - **依据**：
    - 材料五 1.4：「**肯定式：测试库标记表存在〔1.2 初始化〕或 host 白名单，不满足即失败**」
    - 材料五 1.2：「`schema.sql` 建 `events`（design D4……）+ `counters`（日上限）+ `login_failures`（保留 24h）+ 索引；`.env.example`（`DATABASE_URL` + `DATABASE_URL_TEST`〔Neon 测试分支：schema-only/空分支派生，不从生产分支派生〔支持性 OQ ⑬〕；测试前后按原则 7 清空〕……）」

- **P2-2：`test:contract` 分期清单（D4）与 `tasks` 拆解及 `print_dock` 无 `params` 口径脱节，门控 3 仍有落地阻塞风险**
  - **位置**：材料四 `design.md` D4；材料五 `tasks.md` 1.1、4.1、4.5、5.1、7.1–7.3。
  - **问题**：本轮 D4 新增分期清单「门控 3 时 = 三渲染仓 + `print_dock` 拷贝；组 7 完成后纳入捷径仓拷贝」，造成三处脱节：①D4 前半句仍称「档位表与渲染/捷径两侧共享同一份常量：每仓各自携带一份档位表拷贝」，而 D4 明确 `print_dock 无 params`（仅共享 `action` 枚举与 `event_id` 格式常量），拷贝内容口径应统一为「共享 schema 常量快照」；②`tasks 1.1` 未同步分期清单，按 1.1 硬编码全兄弟仓仍会重演门控 3 自卡死；③`tasks 5.1`（及 4.1/4.5/7.1–7.3）均未安排在兄弟仓落盘该 JSON 快照/校验和文件，也未在组 7 安排更新 `test:contract` 校验清单，实施至门控 3 时会因缺 `print_dock` 等拷贝文件直接失败。
  - **依据**：
    - 材料四 D4：「档位表与渲染/捷径两侧共享同一份常量：**每仓各自携带一份档位表拷贝（JSON 快照 + SHA-256 校验和）**……**校验仓清单分期：门控 3（第一层+admin）时=三渲染仓 + print_dock 拷贝；组 7 捷径仓拷贝在 7.1–7.3 完成后更新清单纳入**」
    - 材料四 D4：「`print_dock` 无 params」
    - 材料五 1.1：「**usage_admin 测试套件硬断言兄弟仓拷贝校验和与权威快照一致，缺失即失败（不是跳过）**，断言为命名套件 `test:contract`，**须在家族 monorepo 检出下执行，进门控 3 命令清单**」（未写分期）
    - 材料五 5.1：「beacon 模块（visit + 打印预览/Word 套打执行/写回三事件；`sendBeacon` text/plain……）+ 组件测试（字段白名单、触发）」（未安排拷贝落盘）

### P3

- **P3-1：三份核心文档版本头停留在 `v2.5` / 六轮，与正文多处「第七轮」及材料七「v2.6」冲突**
  - **位置**：材料一 `proposal.md` 首行、材料四 `design.md` 首行、材料五 `tasks.md` 首行。
  - **问题**：材料二、四、五正文已多处标注「第七轮 P2-1/P2-2/P3-1/P3-2/P3-3/P3-4/P3-7」，材料七声明全部并入 `v2.6`，但三份文档顶部仍保留 `v2.5`、「六轮」及 `round{1..6}` 链接，元信息与正文自相矛盾。
  - **依据**：
    - 材料一/四/五首行：「`> v2.5（2026-12-21）：历经六轮跨模型独立评审收口……round{1..6}-dispositions-20261221.md`」
    - 材料四 D2/D4、材料五 1.4/2.1/2.2：「第七轮 P2-1 / 第七轮 P2-2 / 第七轮 P3-2 / 第七轮 P3-4」；材料七：「全部并入 v2.6」

---

## 三、未能验证项

1. `lib/render` 是否把上游 `AbortError` 包装成 `RenderError`（材料十仅含 handler 入口，未提供 `lib/render` 源码）。
2. 字段捷径未调 `addDomainList` 时 SDK fetch 的默认放行/拦截行为、生产 `context.fetch` 是否经过白名单包装、现有识别捷径注册代码是否已有 `addDomainList` 声明。
3. Neon Marketplace 独立安装的额度/项目数计量层级（项目/组织/安装，OQ ⑥）、是否向 Vercel Preview 自动注入 `DATABASE_URL`，以及 Neon 是否支持 schema-only/空分支派生（OQ ⑬）。
4. `@vercel/functions` 的 `waitUntil` 在 `(req,res)` 风格 `@vercel/node` handler 下是否生效；其退化路径 `res.on('finish')` 在响应后能否存活完成上报；`maxDuration` 是否计入冷启动时间（OQ ⑦）。
5. `print_dock` 边栏插件属性与独立 listing 现状（无外部事实材料佐证），及飞书侧栏 webview 内 `sendBeacon` 跨子域 POST 请求是否附带 `Origin` 头。
6. 单条 CTE 经 `@neondatabase/serverless` HTTP 驱动执行时，能否通过 `RETURNING` 准确区分新插入、幂等去重、deadline 自愈与超限 429。
7. Vercel Hobby 档下如何取得 4.2/4.4 要求的「部署前函数时长基线」（材料八实测 CLI metrics 与 logs 仅 30 分钟窗口）。
8. `compress-render-api` 边缘缓存键是否默认包含任意查询参数（关系到 4.5 用 `nonce` 破 24h 缓存是否生效）。
9. Vercel 改 env 后重新部署生效时延（依赖 4.3 实证）、`x-forwarded-for` 可信度（OQ ⑫）与 `tenantKey` 熵/格式（OQ ④）。
