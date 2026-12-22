未调用任何工具或读取本地文件，未生成 `/plan` 计划文档，直接输出本轮定点确认报告。

# usage_admin 第十轮定点确认报告

**清零确认：0 P0 / 0 P1**（材料六全部遗留与新发现均已解决，无新 P0/P1/P2；仅留 1 处文档版本号头部未随正文同步的 P3，不阻塞清零与实施）。

---

## 一、逐条判定表（对照材料六与材料七）

| 编号 | 判定 | 一句依据 |
|---|---|---|
| 材料六 §一 既判「已解决」各项（含 P1-R、原 P2-1、P3-12/P1-1、P2-3、P3 #1–#7、P3-1 四处残留、原新 P2-1/P2-2、原新 P3-1/P3-3/P3-4、第八轮新 P2-1、第八轮新 P3-1） | 已解决 | 逐项核对材料一至五（看门狗取消语义、deadline 枚举与 `DO UPDATE` 谓词、格式校验、日写入上限 CTE、令牌轮换与测试令牌边界、合规文案边界句、测试分支双重守卫与标记表独立初始化），均无回退。 |
| 材料六 §一 原新 P3-2（`test:contract` 分期清单） | 已解决 | D4 与 `tasks 1.1`、`7.1`–`7.3` 时序已完全统一：门控 3 校验三渲染仓 + `print_dock`，组 7 四个捷径仓在 `7.1`–`7.3` 全部完成后由 `7.3` 统一更新清单纳入。 |
| 材料六 §一 第八轮新 P2-2（`test:contract` 分期三处脱节） | 已解决 | D4 与 `tasks 1.1`/`4.1`/`5.1`/`7.1`/`7.2`/`7.3` 全部统一为单一权威快照全量拷贝与分期纳入，且 `7.2` 识别捷径已补拷贝落盘。 |
| 材料六 §二 第九轮新 P2-1（单一权威快照 SHA-256 与三仓子集拷贝矛盾） | 已解决 | D4 与 `tasks 1.1`/`4.1`/`5.1`/`7.1`/`7.2` 均已改为由 `lib/schema-constants.ts` 生成唯一一份权威 `schema-constants.json`、所有兄弟仓字节一致全量拷贝（各仓仅消费本仓所需字段）。 |
| 材料六 §二 第九轮新 P3-1（`tasks 7.2` 漏拷贝及 `7.1`/`7.2 [P]` 清单更新冲突） | 已解决 | `tasks 7.1` 已删去清单更新改注「清单更新统一在 7.3」，`7.2` 已补全量拷贝权威 `schema-constants.json`，`7.3` 统一承接四捷径仓清单更新，与 D4 一致。 |
| 材料六 §二 第九轮新 P3-2（`schema-constants` 与 `event_id` 生成端旧措辞残留） | 已解决 | D4 已补列 `subject_hash`/`tk` 格式并改为「渲染/捷径/print_dock 各侧共享」「改动常量拷贝」；`tasks 1.1` 改为「共享 schema 常量」；`proposal.md` 与 D4 均将 `event_id` 统一为「上报侧生成，渲染/print_dock/scan 三类生成端统一」。 |

### 材料七理由核对

- **全部站得住**：材料七所列 P2-1、P3-1、P3-2 三项处置均已在材料一、四、五对应段落逐点落实，无虚报或遗漏（仅改写 `tasks.md` 正文时漏升文件顶部版本头，见下方新 P3-1）。

---

## 二、新发现

### P0
无。

### P1
无。

### P2
无。

### P3

- **P3-1：`tasks.md` 顶部版本头未随本轮修补升级，与 `proposal.md` / `design.md` 及自身正文引用冲突**
  - **位置**：材料五 `tasks.md` 顶部元信息行（对照材料一 `proposal.md`、材料四 `design.md` 顶部及材料五 1.1/5.1/7.2/7.3）。
  - **问题**：`proposal.md` 与 `design.md` 均已升级为 `v2.8` / `历经九轮跨模型独立评审`，且 `tasks.md` 正文已多处引用 `第九轮 P2-1`、`第九轮 P3-1`，但 `tasks.md` 顶部版本头仍停留在 `v2.7` / `历经八轮跨模型独立评审`（另：`design.md` 顶部写「八轮处置见 `round{1..8}`」，未带 `proposal.md` 的「第九轮随轮归档」注释，可顺手对齐）。
  - **依据**：
    - 材料一 `proposal.md`：「`> v2.8（2026-12-21）：历经九轮跨模型独立评审（P0 恒 0；P1 11→8→1→1→1→1→0→0→0），处置表见 docs/reviews/round{1..8}-dispositions-20261221.md（第九轮随轮归档）。`」
    - 材料五 `tasks.md` 顶部：「`> v2.7（2026-12-21）：历经八轮跨模型独立评审（P0 恒 0；P1 11→8→1→1→1→1→0→0，第七、八轮为双模型清零复核）`」
    - 材料五 `tasks.md` 1.1 / 7.2 / 7.3：「`（各仓实现只消费所需字段，第九轮 P2-1）`」「`全量拷贝权威 schema-constants.json + 校验和（第九轮 P3-1）`」「`（design D4 时序，第九轮 P3-1）`」

---

## 三、未能验证项

1. `lib/render` 是否将上游 `AbortError` 包装为 `RenderError`（材料十仅含三个入口 handler，无 `lib/render` 源码；对应 OQ ⑦）。
2. 字段捷径未调 `addDomainList` 时 SDK fetch 的默认放行/拦截行为、生产 `context.fetch` 是否经白名单包装、现有识别捷径注册代码是否已有 `addDomainList` 声明及 `tmp_url` 全 host 族清单（OQ ⑤）。
3. Neon Marketplace 独立安装的额度/项目数计量层级（项目/组织/安装，OQ ⑥）、是否向 Vercel Preview 自动注入 `DATABASE_URL`，以及 Neon 是否支持 schema-only/空分支派生（OQ ⑬）。
4. `@vercel/functions` 的 `waitUntil` 在 `(req, res)` 风格 `@vercel/node` handler 下是否生效；其退化路径 `res.on('finish')` 在响应结束后能否存活完成上报；`maxDuration` 是否含冷启动初始化时间（OQ ⑦）。
5. `print_dock` 边栏插件属性与独立 listing 现状（无外部事实材料佐证），以及飞书侧栏 webview 内 `sendBeacon` 跨子域 POST 请求是否附带预期 `Origin` 头。
6. 单条 CTE 经 `@neondatabase/serverless` HTTP 驱动执行时，能否通过 `RETURNING` 准确区分新插入、幂等去重、deadline 自愈与超限 429。
7. Vercel Hobby 档下 4.2/4.4 所需「部署前函数时长基线」的实际采集手段（材料八实测 CLI metrics 与 logs 仅 30 分钟窗口），以及改 env 后重新部署生效时延（依赖 4.3 实证）。
8. `compress-render-api` 边缘缓存键是否默认包含任意查询参数（决定 4.5 用 `nonce` 破 24h 缓存是否有效）、`x-forwarded-for` 可信度（OQ ⑫）、`tenantKey` 熵与格式（OQ ④）及 wm/cmp 线 runtime 日志是否同样不含查询串（OQ ⑪）。
