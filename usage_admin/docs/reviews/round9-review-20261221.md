未调用任何工具或读取本地文件，未生成 `/plan` 计划文档，直接输出本轮定点确认报告。

# usage_admin 第九轮定点确认报告

## 结论

**0 P0 / 0 P1（第八轮 P2-1 及全部 4 处漏改残留均已解决，无新 P0/P1），但暂不签发「清零确认」**：`test:contract` 相关修补仍留 **1 组部分解决项**（原第七轮新 P3-2 / 第八轮新 P2-2），且 v2.7 补丁引入 **1×P2、2×P3** 新发现。按下方点位收齐「单一快照全量拷贝」口径与组 7 识别捷径拷贝/清单时序即可清零。

---

## 一、逐条判定表（对照材料六与材料七）

| 编号 | 判定 | 一句依据 |
|---|---|---|
| 原已判「已解决」各项（含 P1-R、原 P2-1、P3-12/P1-1、P2-3、P3 #1/#2/#5/#6 等） | 已解决 | 逐项核对材料一至五，均与上轮保持一致，无回退。 |
| 材料六 §一 P3-1（四处残留，上轮剩 `tasks 3.3`「残余极小」） | 已解决 | 材料五 3.3 已改为 `**deadline 误记经补发自愈（残余窗口：补发共享函数超时，越晚完成越可能未自愈）**`，四处全齐。 |
| 材料六 §二 P3 #3（逗号双值令牌解析边界 + Scenario） | 已解决 | 材料二 `Scenario: 令牌与轮换`、D2 与 tasks 1.3 保持一致，无回退。 |
| 材料六 §二 P3 #4（测试分支守卫肯定式判断） | 已解决 | 材料五 1.2 已补测试库标记表独立初始化脚本并禁止写入生产库，1.4 引用闭环。 |
| 材料六 §二 P3 #7（测试令牌 2.2 冒烟后存留） | 已解决 | spec、D2、tasks 1.4/2.2 四处口径保持统一，无回退。 |
| 材料六 §二 原新 P2-1（D4 `counters` 列对齐） | 已解决 | D4 保持 `counters（env、product_line、day、n）`，无回退。 |
| 材料六 §二 原新 P2-2（测试令牌生产 vs 测试分支角色） | 已解决 | spec、D2、tasks 1.4/2.2 保持统一，无回退。 |
| 材料六 §二 原新 P3-1（`DO UPDATE` 谓词 `tasks 1.3` 同 env） | 已解决 | 材料五 1.3 实现简述已补齐「限定来件 ok=true、同线、同 env」，与 spec/D6 一致。 |
| 材料六 §二 原新 P3-2（`test:contract` 分期清单） | **部分解决** | D4 与 tasks 1.1 已同步分期清单，但 `tasks 7.1` 在 `[P]` 并行阶段即更新清单，与 D4「7.1–7.3 完成后更新清单纳入」冲突且漏掉 `7.2` 识别捷径（见新 P3-1）。 |
| 材料六 §二 原新 P3-3（`scan` beacon `tasks 7.2` 补 `event_id`） | 已解决 | 材料五 7.2 已补 `product_line=scan + action + ok + event_id（16 位小写 hex）`，与 spec/D4 对齐。 |
| 材料六 §二 原新 P3-4（`tasks 2.1` Preview env 清零核对） | 已解决 | 材料五 2.1 保持显式核对项，无回退。 |
| 材料六 §二 第八轮新 P2-1（`tasks 1.2` 测试库标记表初始化与生产隔离） | 已解决 | 材料五 1.2 已明确「测试库标记表初始化脚本独立于生产 `schema.sql`（严禁写入生产库——肯定式守卫的前提）」。 |
| 材料六 §二 第八轮新 P2-2（`test:contract` 分期三处脱节） | **部分解决** | D4、1.1、4.1、5.1、7.1 已补写，但 `4.1`/`5.1`/`7.1` 将拷贝写成三种不同子集，与 D4/1.1 的单一权威快照 SHA-256 断言冲突（见新 P2-1），且 `7.2` 仍未承接拷贝落盘（见新 P3-1）。 |
| 材料六 §二 第八轮新 P3-1（三份文档版本头 `v2.5`/六轮冲突） | 已解决 | proposal/design/tasks 版本头均已统一升级为 `v2.7（2026-12-21）：历经八轮跨模型独立评审`（细微出入：design 写「七轮处置见 `round{1..7}`」，未带 proposal 的「第八轮随轮归档」括号，无实质影响）。 |

### 材料七理由核对

- **站得住**：`tasks 3.3` 残余窗口、`tasks 1.3` 同 env、`tasks 7.2` `event_id`、第八轮 `P2-1`（1.2 标记表独立初始化与隔离）、第八轮 `P3-1`（三份版本头升至 v2.7/八轮）共 5 条，原文均已落实。
- **仅部分站得住**：第八轮 `P2-2` 处置表中，① `4.1`/`5.1`/`7.1` 按不同子集描述快照拷贝，未与「单一权威 JSON 快照 SHA-256 一致」机制对齐；② 材料六 P2-2 点名 `4.1/4.5/7.1–7.3`，材料七仅给 `7.1` 加拷贝并顺手把更新清单放进 `7.1`，遗漏与之 `[P]` 并行的 `7.2`（识别捷径）且与 D4 时序冲突。

---

## 二、新发现

### P0
无。

### P1
无。

### P2

- **P2-1：`test:contract` 单一权威快照 SHA-256 校验与 `tasks 4.1 / 5.1 / 7.1` 三种子集拷贝描述自相矛盾（门控 3 按字面实现将直接失败）**
  - **位置**：材料四 `design.md` D4；材料五 `tasks.md` 1.1、4.1、5.1、7.1。
  - **问题**：D4 与 `tasks 1.1` 定义的是由 `lib/schema-constants.ts` 生成**一份**权威 JSON 快照，`test:contract` 硬断言各兄弟仓拷贝的 SHA-256 校验和与该权威快照一致。但本轮 v2.7 新补的三个落盘任务分别写成三种不同内容子集：`4.1` 仅落盘「档位/格式常量拷贝」、`5.1` 仅落盘「action 枚举与 `event_id` 格式快照」、`7.1` 仅落盘「格式常量拷贝」。三种内容不同的 JSON 不可能与单一权威快照拥有相同的 SHA-256 校验和；须二选一写明——要么所有兄弟仓**字节一致地全量拷贝**同一份权威 `schema-constants.json`（各仓实现与单测只消费本仓所需字段），要么在 `1.1` 与 D4 显式定义按剖面拆分的多个权威快照与校验和映射。
  - **依据**：
    - 材料四 D4：「**每仓各自携带一份快照拷贝（JSON + SHA-256 校验和）**……**usage_admin 的命名套件 `test:contract` 硬断言各兄弟仓拷贝的校验和与 `lib/schema-constants.ts` 生成的快照一致**」
    - 材料五 1.1：「共享档位常量 `lib/schema-constants.ts` + JSON 快照……**usage_admin 测试套件硬断言兄弟仓拷贝校验和与权威快照一致**」
    - 材料五 4.1：「**落盘本仓档位/格式常量拷贝（JSON 快照 + 校验和，加入 `test:contract` 当期清单）**」
    - 材料五 5.1：「**落盘本仓 schema 常量拷贝（action 枚举与 `event_id` 格式快照 + 校验和，加入 `test:contract` 当期清单——print_dock 无 params，第八轮 P2-2）**」
    - 材料五 7.1：「**各仓落盘格式常量拷贝（JSON+校验和）**」

### P3

- **P3-1：`tasks 7.2`（识别捷径）遗漏常量拷贝落盘，且 `7.1` 与 `7.2 [P]` 并行更新 `test:contract` 清单与 D4 时序冲突**
  - **位置**：材料四 `design.md` D4；材料五 `tasks.md` 7.1、7.2、7.3。
  - **问题**：D4 规定组 7 捷径仓拷贝在 **7.1–7.3 完成后**更新 `test:contract` 校验清单纳入；且识别捷径（`feishu_qr_scan_shortcut`）与 `print_dock` 同样无 `params`、仅共享 `action` 枚举（`decode`）与 `event_id` 格式（16 位小写 hex）。但 `tasks 7.1` 仅覆盖 `qr/watermark/compress` 三捷径却直接写入「并更新 `test:contract` 校验清单纳入捷径仓」，而与之 `[P]` 并行的 `tasks 7.2`（识别捷径）完全未安排落盘常量拷贝（`7.3` 亦未承接清单更新）。若 7.1 将四捷径仓纳入清单，并行中的 7.2 缺拷贝即触发硬失败；若仅纳入三写图捷径，则识别捷径被漏出契约校验，与 `print_dock` 规则不一致。
  - **依据**：
    - 材料四 D4：「**校验仓清单分期：门控 3（第一层+admin）时=三渲染仓 + print_dock 拷贝；组 7 捷径仓拷贝在 7.1–7.3 完成后更新清单纳入**」
    - 材料五 7.1：「7.1 qr/watermark/compress 三捷径……**各仓落盘格式常量拷贝（JSON+校验和）并更新 `test:contract` 校验清单纳入捷径仓**」
    - 材料五 7.2：「7.2 [P] 识别捷径：execute 结束匿名 beacon 经**令牌通道**（product_line=scan + action + ok + `event_id`（16 位小写 hex），不含 subject_hash……）+ 单测……」（无常量拷贝落盘项）

- **P3-2：`schema-constants` 与 `event_id` 生成端存在零星旧措辞残留**
  - **位置**：材料一 `proposal.md` What Changes；材料四 `design.md` D4；材料五 `tasks.md` 1.1。
  - **问题**：① D4 括号列举 `schema 常量（档位表、action 枚举、event_id 格式……）` 漏列 `7.1` 所依赖的 `subject_hash`/`tk` 格式常量，且同段仍保留「与渲染/捷径两侧共享」（漏 `print_dock`）与「兄弟仓改动档位拷贝的提交」，`tasks 1.1` 仍称 `lib/schema-constants.ts` 为「共享档位常量」；② `proposal.md` 与 D4 仍写 `event_id` 为「渲染侧生成」，而 `specs/usage-telemetry/spec.md` 已统一为「三类生成端统一」（渲染服务、`print_dock`、`scan`）。
  - **依据**：
    - 材料四 D4：「schema 常量（档位表、action 枚举、event_id 格式——print_dock 无 params，仅共享枚举与格式）与渲染/捷径两侧共享……兄弟仓改动档位拷贝的提交」「`event_id text UNIQUE`（渲染侧生成，16 位小写 hex，摄取端校验）」
    - 材料五 1.1：「共享档位常量 `lib/schema-constants.ts` + JSON 快照」
    - 材料一 What Changes：「幂等键 `event_id`（渲染侧生成，库内唯一约束防重试重复）」
    - 材料二 `事件摄取端点`：「`event_id` MUST 匹配 16 位小写十六进制（三类生成端统一）」

---

## 三、未能验证项

1. `lib/render` 是否把上游 `AbortError` 包装成 `RenderError`（材料十仅含三个入口 handler，无 `lib/render` 源码）。
2. 字段捷径未调 `addDomainList` 时 SDK fetch 的默认放行/拦截行为、生产 `context.fetch` 是否经过白名单包装、现有识别捷径注册代码是否已有 `addDomainList` 声明（OQ ⑤）。
3. Neon Marketplace 独立安装的额度/项目数计量层级（项目/组织/安装，OQ ⑥）、是否向 Vercel Preview 自动注入 `DATABASE_URL`，以及 Neon 是否支持 schema-only/空分支派生（OQ ⑬）。
4. `@vercel/functions` 的 `waitUntil` 在 `(req,res)` 风格 `@vercel/node` handler 下是否生效；其退化路径 `res.on('finish')` 在响应后能否存活完成上报；`maxDuration` 是否计入冷启动时间（OQ ⑦）。
5. `print_dock` 边栏插件属性与独立 listing 现状（无外部事实材料佐证），及飞书侧栏 webview 内 `sendBeacon` 跨子域 POST 请求是否附带 `Origin` 头。
6. 单条 CTE 经 `@neondatabase/serverless` HTTP 驱动执行时，能否通过 `RETURNING` 准确区分新插入、幂等去重、deadline 自愈与超限 429。
7. Vercel Hobby 档下如何取得 4.2/4.4 要求的「部署前函数时长基线」（材料八实测 CLI metrics 与 logs 仅 30 分钟窗口）。
8. `compress-render-api` 边缘缓存键是否默认包含任意查询参数（关系到 4.5 用 `nonce` 破 24h 缓存是否生效）。
9. Vercel 改 env 后重新部署生效时延（依赖 4.3 实证）、`x-forwarded-for` 可信度（OQ ⑫）、`tenantKey` 熵与格式（OQ ④）及 wm/cmp 线 runtime 日志是否同样不含查询串（OQ ⑪）。
