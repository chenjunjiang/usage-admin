未调用任何工具或读取本地文件，未生成 `/plan` 计划文档，直接输出本轮定点确认报告。

# usage_admin 第七轮定点确认报告

## 结论

**0 P0 / 0 P1（上一轮唯一 P1-R 已解决，且无新 P0/P1），但暂不签发「清零确认」**：材料六仍有 **1 条未解决**（§二 P3 #7）、**3 条部分解决**（§一 P3-1、§二 P3 #3、§二 P3 #4），材料七多处宣称的改动未实际落入材料一至五；另新发现 **2×P2、4×P3**。把下述残留与 P2 对齐落盘即可清零。

---

## 一、逐条判定（对照材料六与材料七）

### 材料六 §一（上一轮追踪项）

| 编号 | 判定 | 一句依据 |
|---|---|---|
| 原已判「已解决」各项（含外联六-13、契约零跳过、日上限措辞、92 天保留期、scan 逐线策略、测试行定位与授权、24h 判据、admin 细节、addDomainList 回归、counters 单条 CTE、OQ ⑦ 等） | 已解决（无回退） | 逐项核对材料一至五，均保持一致未回退。 |
| 新 P2-1（tasks 与版本头同步） | 已解决 | proposal/design/tasks 版本头已统一更新为 `v2.5` 与「六轮」，删去「逐轮清零」，tasks 1.2 已删「v2.2」。 |
| P3-12 / P1-1（deadline 自愈谓词） | 已解决 | 见下表 P1-R，spec / design D6 / tasks 1.3 三处已对齐。 |
| P2-3（test 桶上限与 localhost） | 已解决 | 见下表 P2-1，D1/D2/1.2/1.3 已贯通（D4 `counters` 缺 `env` 列另计新 P2-1）。 |
| P3-1（once / 405 / 除外 / 残余极小） | **部分解决** | spec Scenario、spec 计数口径与 D6 第二条已改，但 **4 处未落盘**：①D6 末条单测仍写「四类退出路径（成功/RenderError/异常/405）」；②tasks 4.1 仍写「once 标志 + finally 全退出路径（成功/RenderError/异常/405）clearTimeout + settle」；③tasks 1.3 仍留「`ok=true` 带即剥弃，deadline 补发更新除外」；④tasks 3.3 仍留「deadline 误记经补发自愈（残余极小）」。 |

### 材料六 §二（上一轮新发现）

| 编号 | 判定 | 一句依据 |
|---|---|---|
| **P1-R** D6 坏谓词残留 + tasks 1.3 缺谓词与 Scenario | 已解决 | D6 谓词已与 spec 逐字一致并删「偏差清单该项删除」；tasks 1.3 已注明按 spec 谓词 `DO UPDATE` 并点名「deadline 重试不自翻」「跨线同 event_id 不改写」两条 Scenario。 |
| **P2-1** localhost 剔除 + 开关 + test 上限键 + Preview 库绑定 | 已解决 | D2 白名单仅保留 `print-dock.snapdiff.app`，新增默认拒绝开关 `ALLOW_LOCALHOST_ORIGIN` 并声明 Preview 不绑生产库/令牌；D1 与 1.2 已补 prod/test 日上限 env 键；1.3 已同步。 |
| **P3 #1**（材料七 P3-2）cmp 无自由文本参数破缓存 | 已解决 | D7 与 tasks 4.5 均已写明 cmp 使用新 `tmp_url` 或附加 `nonce` 查询参数（归一化剥离，不进 `params`）。 |
| **P3 #2**（材料七 P3-3）print_dock 空串 `subject_hash` 口径 | 已解决 | spec 事件摄取端点、D2、tasks 1.3 均已统一为「浏览器通道例外：`subject_hash` 出现即拒（含空串）」，与通则及 scan 线边界清晰区分。 |
| **P3 #3**（材料七 P3-4）逗号双值令牌解析边界 + 补 Scenario | **部分解决** | 仅在 tasks 1.3 补了「令牌解析 trim/丢弃空段/常量时间比较」，spec 需求正文与 `Scenario: 令牌与轮换` 均未补充解析规则与空段拒绝用例，D2 亦未写明。 |
| **P3 #4**（材料七**漏列**）测试分支守卫肯定式判断 | **部分解决** | spec `存储与聚合查询` 已补「否定式 + 肯定式〔测试库含标记表或 host 白名单〕」，但 tasks 1.4 仍只有否定式守卫，tasks 1.2 未安排标记表/白名单初始化，且材料七完全漏列本条。 |
| **P3 #5**（材料七 P3-5）契约「提交前必跑」落地机制 | 已解决 | D4 已补 `test:contract` 命名套件并说明以「checklist + 门控 3 复核」落地（如实交代跨仓 hook 不可行）。 |
| **P3 #6**（材料七 P3-6）scan beacon 约束落测试与 Scenario | 已解决 | spec 已补 `Scenario: scan beacon 失败隔离（可断言）`，tasks 7.2 已点名单测四项（短超时/不重试/吞错/不影响 execute 返回值）。 |
| **P3 #7**（材料七 P3-7）测试令牌 2.2 冒烟后存留 | **未解决** | 材料一至五通篇未新增任何关于 2.2 冒烟后测试令牌去留的表述；材料七宣称的改动未落盘，且理由本身与 1.4/D2 冲突（见新 P2-2）。 |

### 材料七站不住的理由核对

1. **P3-1 宣称「D6/4.1 同步；tasks 1.3 删『除外』；3.3 的『极小』改……」**：四处均未实际修改——D6 单测（405）、tasks 4.1 前半句（405 与未限定 `once`）、tasks 1.3（`deadline 补发更新除外`，且现与 `EXCLUDED.err_kind IS NULL` 谓词正面冲突）、tasks 3.3（`残余极小`）均原样残留。
2. **P3-7 宣称「写明冒烟后保留（受 test 上限约束，供集成测试使用）」**：材料一至五无任何对应文本，且「供集成测试使用」与 tasks 1.4「集成测试连测试分支」冲突。
3. **漏列材料六 §二 P3 #4**：材料七表内跳号漏列测试分支肯定式守卫（仅同步了 spec，漏同步 tasks 1.2/1.4）。
4. **P3-4（对应材料六 §二 P3 #3）**：只改了 tasks 1.3，未补材料六要求的 spec Scenario。

---

## 二、新发现

### P0
无。

### P1
无。

### P2

- **P2-1：`design D4` 的 `counters` 表结构漏 `env` 列，与 spec / D1 / tasks 1.3 冲突**
  - **位置**：材料四 `design.md` D4；材料五 `tasks.md` 1.2。
  - **问题**：D4 是 `schema.sql` 建表依据（1.2 直接引用 D4），但其 `counters` 表定义仍为旧的三列 `(line, day, n)`，缺失 `env` 列（且列名 `line` 与 `events.product_line` 不一致）。若照 D4 建表，prod 与 test 将共享同一计数行，破坏「prod 与 test 各自计量、test 不占 prod 上限」的隔离要求。
  - **依据**：
    - 材料二 spec：「`counters` 表按 **env × 线 × 日**（Asia/Shanghai 切日）记录写入量——test 流量不占用 prod 上限」
    - 材料四 D1：「`counters` 按 **env × 线 × 日**（Asia/Shanghai 切日）同事务 upsert 递增」
    - 材料四 D4：「表 `counters`（line、day、n，日上限判定，第三轮 P2-5）。」

- **P2-2：测试令牌在「生产 ingest vs 测试分支」中的角色三处冲突，且冒烟后去留仍为空白**
  - **位置**：材料四 `design.md` D2；材料五 `tasks.md` 1.4、2.2；材料七 P3-7。
  - **问题**：D2 称测试令牌「仅本地与集成测试使用」，1.4 与 spec 要求集成测试连 Neon 测试分支（`DATABASE_URL_TEST`），但 2.2 实际在**生产 ingest** 上使用测试令牌执行冒烟；材料七宣称「冒烟后保留，供集成测试使用」既未写入任何正文，又把集成测试与生产 ingest 混为一谈。需在 D2 与 2.2 中二选一写实：①2.2 冒烟后从生产 Vercel env 撤除 `INGEST_TOKEN_*_TEST`（仅保留在本地与测试分支环境）；或②明确生产环境保留该键仅用于发布后冒烟自检（非集成测试），受 `INGEST_DAILY_LIMIT_TEST_*` 约束。
  - **依据**：
    - 材料四 D2：「持测试令牌的事件由 ingest 派生 `env=test`（仅本地与集成测试使用；生产真表验证走低峰+X-Event-Id 定位删行，见 D7/Migration）。」
    - 材料五 1.4：「集成与哨兵测试连真实 Neon **测试分支**（`DATABASE_URL_TEST`……）」
    - 材料五 2.2：「**ingest 生产部署冒烟**：生产链路 curl 测试令牌哨兵事件 → `events` 表 env=test 落行」

*(注：上述 §一 中未改净的 tasks 1.3「`deadline 补发更新除外`」在引入 `EXCLUDED.err_kind IS NULL` 后已从措辞瑕疵升级为与 `DO UPDATE` 谓词冲突，tasks 1.2/1.4 缺肯定式守卫会导致实现漏做 spec 的 SHALL 要求，二者建议与 P2-1/P2-2 一并修齐。)*

### P3

- **P3-1：`DO UPDATE` 自愈谓词未校验 `events.env = EXCLUDED.env`**
  - **位置**：材料二 spec `渲染服务响应后上报`；材料四 D6；材料五 1.3。
  - **问题**：`events.event_id` 为全表唯一约束（不按 `env` 分区）。若测试令牌在生产 ingest 保留，同线测试令牌携带从公开响应头 `X-Event-Id` 取得的 prod `event_id` 可把 prod 行的 `deadline` 改写为成功（反之亦然）。建议谓词追加 `AND events.env = EXCLUDED.env` 以贯通 prod/test 隔离。
  - **依据**：材料二 spec 与材料四 D6：「`WHERE events.err_kind='deadline' AND EXCLUDED.ok = true AND EXCLUDED.err_kind IS NULL AND events.product_line = EXCLUDED.product_line`」。

- **P3-2：`test:contract` 在门控 3（第一层+admin）时的兄弟仓清单未分期，可能自相卡死**
  - **位置**：材料四 D4；材料五 1.1、8.2。
  - **问题**：D4 要求 `test:contract` 进门控 3 命令清单且「兄弟目录缺失即失败（不是跳过）」，同时覆盖「渲染/捷径两侧」；但 8.2 规定「门控 3 范围=第一层+admin」，若门控 3 执行时尚未实施组 7（四个捷径仓尚未建立档位/格式拷贝），硬断言将直接阻塞门控 3。应明确门控 3 阶段 `test:contract` 校验的仓清单（如先涵三渲染仓 [+ print_dock]，组 7 实施时纳捷径仓；或明确 7.1–7.3 代码拷贝先于门控 3 完成、仅 7.4 提审后置）。
  - **依据**：
    - 材料四 D4：「档位表与渲染/捷径两侧共享同一份常量……`test:contract` 硬断言各兄弟仓拷贝的校验和与 `lib/schema-constants.ts` 生成的快照一致——兄弟目录缺失即失败（不是跳过）……进门控 3 命令清单」
    - 材料五 8.2：「**门控 3 范围=第一层+admin**（第二层提审与首月对账为 follow-up，不阻塞 archive）」

- **P3-3：`scan` 线 beacon 漏列必填字段 `event_id`，且 D4 漏列 `scan` 的 `params` 规则**
  - **位置**：材料二 spec `主体假名上报`；材料四 D4；材料五 7.2。
  - **问题**：spec 事件摄取端点要求三类生成端统一提供 16 位小写 hex `event_id`（非法/缺失 4xx），但 spec 第二层与 7.2 描述 `scan` beacon 载荷时漏写 `event_id`；D4 的 `params` 白名单枚举了 `qr/wm/cmp/print_dock` 却漏列 `scan`（亦无 `params`）。
  - **依据**：
    - 材料二 spec `事件摄取端点`：「`event_id` MUST 匹配 16 位小写十六进制（三类生成端统一），非法整事件 4xx」
    - 材料二 spec `主体假名上报` / 材料五 7.2：「`product_line=scan + action + ok`，不含 `subject_hash`」
    - 材料四 D4：「`params jsonb`（按线键+档位值双重白名单：qr `{type,size,ec}`、wm `{type,pos,size,color,opacity}`——不含 `text`、cmp `{edge,q,fmt}`、print_dock 无 params）」

- **P3-4：tasks 2.1 部署核对未显式承接 D2 的 Preview 环境变量清零检查**
  - **位置**：材料四 D2；材料五 2.1。
  - **问题**：D2 明确要求「Preview 不绑定生产 `DATABASE_URL`、不配置 ingest 令牌与库（Neon 集成若向 Preview 注入则显式覆盖为空）」及 Preview 不开 `ALLOW_LOCALHOST_ORIGIN`，但 2.1 仅泛写「env 配置核对」，实施部署时易忽略检查 Marketplace 集成向 Preview 的自动注入。
  - **依据**：
    - 材料四 D2：「**Preview 不绑定生产 `DATABASE_URL`、不配置 ingest 令牌与库**（Neon 集成若向 Preview 注入则显式覆盖为空，第六轮 P2-1）。」
    - 材料五 2.1：「Vercel 项目 `usage-admin` 创建（函数区 `sin1`）+ `admin.snapdiff.app` 绑定 + 项目专属 CNAME + 断代理直连 200（家族流程）+ env 配置核对」

---

## 三、未能验证项

1. `lib/render` 是否把上游 `AbortError` 包装成 `RenderError`（材料十仅含 handler 入口，未提供 `lib/render` 源码）。
2. 字段捷径未调 `addDomainList` 时 SDK fetch 的默认放行/拦截行为、生产 `context.fetch` 是否经过白名单包装、现有识别捷径注册代码是否已有 `addDomainList` 声明。
3. Neon Marketplace 独立安装的额度/项目数计量层级（项目/组织/安装，OQ ⑥），以及该集成是否默认向 Vercel Preview 环境注入 `DATABASE_URL`。
4. Neon 是否支持 schema-only 分支或空根分支派生（OQ ⑬）。
5. `@vercel/functions` 的 `waitUntil` 在 `(req,res)` 风格 `@vercel/node` handler 下是否生效；其退化方案 `res.on('finish')` 在 Vercel 函数响应后能否存活完成上报；`maxDuration` 是否计入冷启动时间（OQ ⑦）。
6. `print_dock` 是否为飞书边栏插件且拥有独立 listing（仅见 design Context 陈述，无外部事实材料佐证）。
7. 飞书侧栏 webview 内 `sendBeacon` 跨子域 POST 请求是否附带 `Origin` 头。
8. 单条 CTE 经 `@neondatabase/serverless` HTTP 驱动执行时，能否通过 `RETURNING` 准确区分「新插入 / 幂等去重 / 触发自愈 / 超限 429」各分支结果。
9. Vercel Hobby 档下如何取得 4.2/4.4 要求的「部署前函数时长基线」（材料八实测 CLI metrics 与 logs 仅 30 分钟窗口）。
10. `compress-render-api`（及 `vercel.json`）边缘缓存键是否按默认包含任意查询参数（关系到 4.5 用 `nonce` 破 24h 缓存是否有效）。
11. Vercel 修改 env 后重新部署的生效时延（依赖 4.3 实证）；`x-forwarded-for` 作为锁定依据的可信度（OQ ⑫）；`tenantKey` 的格式与熵（OQ ④）。
