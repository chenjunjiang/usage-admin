# 第十轮独立评审报告（PRD v2.12 定点清零复核，归档说明）

- **评审时间**：2026-12-14
- **评审模型**：本机 Antigravity CLI（`gemini-4-neon-xhigh`，`--mode plan --sandbox`）
- **被评审版本**：`PRD.md` v2.12（第九轮 5 项处置后的定点清零复核），快照存档见 [2026-12-14-prd-v2.12-reviewed-snapshot.md](2026-12-14-prd-v2.12-reviewed-snapshot.md)
- **配套材料**：[提示词](../../scripts/review/prompt-v2.12-clearance.md)、[证据对照表](2026-12-14-review-prd-v2.12-evidence-index.md)、[外部事实原文摘录](2026-12-14-review-prd-v2.12-external-facts.md)、[第九轮报告](2026-12-14-antigravity-gemini-4-neon-review-prd-v2.11.md) 与 [v2.11 快照](2026-12-14-prd-v2.11-reviewed-snapshot.md)
- **完整性核对**：只读工作区 `/tmp/fsg-review-v212`（42 个文件）评审前后 sha256 逐一核对，0 改动、0 新增、0 删除；全程 0 次终端命令、0 次工具被拒。
- **最终门禁结论**：**通过放行进入 M0.5a，0 个 P0、0 个 P1**（第九轮遗留的 P1-1 与 2 个 P2、P3-2 彻底清零；P3-1 漏改 1 处；对新改入内容的对抗复核未检出新的 P0/P1）。仅余 2 个 P2（下移公式的下限钳制与预警线联动、R2 延迟清理任务与主导出任务解耦）与 2 个 P3（D-4 的 `M0-15` 将来时、两处跨章同步），评审方明确不阻塞，起草方于定稿时顺手收口（处置见 `CHANGELOG.md`「第十轮」一节），不再开新一轮评审。
- **存档处理**：仅由 `archive_review.py` 改写指向临时工作区的文件链接为仓库相对路径，未改写评审方正文一字。

---

---

# PRD v2.12 定点清零复核报告（第十轮）

## 1. 审查结论摘要

**通过放行进入 M0.5a** ｜ 发现计数：**P0：0 条 ｜ P1：0 条 ｜ P2：2 条 ｜ P3：2 条**（第九轮遗留的 5 项中 **4 项已彻底清零**，含核心 **P1-1** 及全部 2 项 P2 与 P3-2，**P3-1** 仅漏改 [PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L328) 1 处历史 M0 将来时；对 v2.11 → v2.12 新改入内容的对抗复核未检出任何新的 P0 或 P1，仅检出 2 项留待 M0.8 设计阶段收口或顺手润色的 P2 边界条款与 2 项 P3 文字对齐，不阻塞进入 M0.5a 可交互原型）。

---

## 2. 第九轮 5 项逐条清零核验表

| 原编号 | 原问题摘要 | 判定 | v2.12 精确落地位置与核验说明 |
|---|---|---|---|
| **P1-1** | 「滚动 30 天 80% 硬帽 / 预留 ≥ 20%」与「80% 仅停新长任务、95% 才拒收全部执行类请求」自相矛盾 | **已彻底清零** | **① 分级线与 ≥ 20% 余量核对**：[PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L208)、[L233](2026-12-14-prd-v2.12-reviewed-snapshot.md#L233)（§4.4）、[L272](2026-12-14-prd-v2.12-reviewed-snapshot.md#L272)（决策记录）、[L456](2026-12-14-prd-v2.12-reviewed-snapshot.md#L456) & [L460](2026-12-14-prd-v2.12-reviewed-snapshot.md#L460)（§8）、[L496](2026-12-14-prd-v2.12-reviewed-snapshot.md#L496) & [L509](2026-12-14-prd-v2.12-reviewed-snapshot.md#L509)（§9）、[L696](2026-12-14-prd-v2.12-reviewed-snapshot.md#L696)（§13 H6）、[L737](2026-12-14-prd-v2.12-reviewed-snapshot.md#L737)（M0-21）、[L764-L765](2026-12-14-prd-v2.12-reviewed-snapshot.md#L764-L765) & [L771](2026-12-14-prd-v2.12-reviewed-snapshot.md#L771)（§15）、[L814](2026-12-14-prd-v2.12-reviewed-snapshot.md#L814)（Q28），以及 [PROJECT-CLAUDE.md](../CLAUDE.md#L63)、[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L78)、[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L96) & [L103](../m0/m0-feasibility-report-20261214.md#L103) 已全部统一为 **`50%` 黄警 → `70%` 红警切 Pro → `75%` 一级熔断（拒收本项目新长任务）→ `80%` 二级熔断即硬帽（拒收本项目全部执行类请求，短任务同样计入；查询/终止不受影响，统计上报丢弃不入库）**，两道熔断线全部收在 80% 硬帽内、稳定留出 ≥ 20% 团队余量。<br>**② 口径与每周校准**：[PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L233)、[L456](2026-12-14-prd-v2.12-reviewed-snapshot.md#L456)、[L496](2026-12-14-prd-v2.12-reviewed-snapshot.md#L496) 与 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L96)、[L103](../m0/m0-feasibility-report-20261214.md#L103) 均明确占比取五项月额度（Active CPU / Provisioned Memory / Invocations / Workflow Events / Data Written）中最高的一项；[PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L496) 补齐每周两项校准（估算偏差超 10% 校正系数；其余 4 服务占用 `X% > 10%` 时按 `硬帽 = 100% − X% − 10%` 同步下移硬帽与一级线且保持 ≥ 5% 间隔）。（下移公式在 `X > 15%` 时的倒挂边界见下方新发现 `P2-1`。）<br>**③ 零 `95%` 残留**：通读上述全部生效规格文件（含 [rebuild-spec-frontend-plugins.md](../rebuild-spec-frontend-plugins.md)），**0 处残留 `95%`**（仅 [CHANGELOG.md](../../CHANGELOG.md#L12)、[L25](../../CHANGELOG.md#L25) 留作历史归档记录）。<br>**④ Hobby 其余数值未动且自洽**：全服日长任务 `≤ 25 次/天`、并发 `≤ 5`、单归属日长任务 `≤ 10 次/天`、每小时 `≤ 4 次`（[PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L456)、[L496](2026-12-14-prd-v2.12-reviewed-snapshot.md#L496)、[L526](2026-12-14-prd-v2.12-reviewed-snapshot.md#L526)、[L600](2026-12-14-prd-v2.12-reviewed-snapshot.md#L600) 及 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L92-L96)）原样保留，与真实含写/删月容量 `600–1,000 次/月` 折 80% 余量后的 `480–800 次/月`（日均 `16–27 次`）数学自洽。 |
| **P2-1** | 异步回调 `webhook_url` 不进 URL 查询参数，v1 新协议走 POST JSON 请求体，兼容入口脱敏并引导迁移 | **已彻底清零** | [PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L474)（§9 约束表）与 [L499](2026-12-14-prd-v2.12-reviewed-snapshot.md#L499)（§9 Workflows 红线）均完整落地第九轮 `P2-1` 可执行改法：v1 新协议统一将异步回调 `webhook_url`（及 D-6 群机器人 Webhook URL）放 POST JSON 请求体传输、严禁放 URL 查询参数；仅兼容原版入口接受查询参数形态，应用日志/报错/托管库元数据严禁记录原始带参 URL，回执迁移提示引导老用户切 v1 协议。<br>*注*：[PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L330)（§5 D-6）本身未复述该句（文末交叉引用第 9 节且无冲突，轻度跨章镜像建议归入 `P3-2`）。 |
| **P2-2** | R2 到点清理触发机制与下载语义（「下载即焚」 vs 24h 可重复下载） | **已彻底清零** | [PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L501)、[L510](2026-12-14-prd-v2.12-reviewed-snapshot.md#L510)、[L536](2026-12-14-prd-v2.12-reviewed-snapshot.md#L536)、[L548](2026-12-14-prd-v2.12-reviewed-snapshot.md#L548)、[L550](2026-12-14-prd-v2.12-reviewed-snapshot.md#L550)（§9）、[L674](2026-12-14-prd-v2.12-reviewed-snapshot.md#L674)（§12 第 5 条），以及 [rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L49)、[L85](../rebuild-spec-merge-plugin.md#L85) 与 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L44)、[L51](../m0/m0-feasibility-report-20261214.md#L51)、[L54](../m0/m0-feasibility-report-20261214.md#L54) 已全部同步为「由 Workflows 延迟清理步骤/任务 `sleep` 至满 24 小时主动 `DeleteObject`（24h 挂起留 M0.8 实配核验）+ 请求路径顺带扫描过期记录补删 + 下载强校验 + R2 桶级 1 天生命周期兜底」，并明确「24 小时内可重复下载、不做『下载即焚』、到期统一删除」。全套生效文档 **0 处残留「下载后立即删除 / 下载后主动删除」**。（实现形态的「步骤 vs 独立任务」解耦建议归入下方 `P2-2`。） |
| **P3-1** | PRD 历史段落 M0 将来时、合并规格书补「评估」、`PROJECT-CLAUDE.md` 与 PRD 批准行新名称口径 | **部分落地** | ① 合并规格书 [rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L78) 已补「评估」（`届时可评估为本项目单建独立 Pro 团队恢复隔离`）；<br>② 五个新名称口径在 [PROJECT-CLAUDE.md](../CLAUDE.md#L10)、[L18](../CLAUDE.md#L18)、[L20](../CLAUDE.md#L20) 与 [PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L276)、[L805](2026-12-14-prd-v2.12-reviewed-snapshot.md#L805)、[L848](2026-12-14-prd-v2.12-reviewed-snapshot.md#L848) 已完全统一为「已拟定、原型评审时可改」；<br>③ PRD 历史段落已改完 10 处（[L302](2026-12-14-prd-v2.12-reviewed-snapshot.md#L302)、[L303](2026-12-14-prd-v2.12-reviewed-snapshot.md#L303)、[L304](2026-12-14-prd-v2.12-reviewed-snapshot.md#L304)、[L319](2026-12-14-prd-v2.12-reviewed-snapshot.md#L319)、[L327](2026-12-14-prd-v2.12-reviewed-snapshot.md#L327)、[L329](2026-12-14-prd-v2.12-reviewed-snapshot.md#L329)、[L349](2026-12-14-prd-v2.12-reviewed-snapshot.md#L349)、[L425](2026-12-14-prd-v2.12-reviewed-snapshot.md#L425)、[L507](2026-12-14-prd-v2.12-reviewed-snapshot.md#L507)、[L681](2026-12-14-prd-v2.12-reviewed-snapshot.md#L681)），但**遗漏第九轮点名的 [PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L328)（D-4 中 `M0-15 一并核实能否事前预检建表权限` 与 `字段复制降级：由 M0-15 实测定稿`）**，归入下方 `P3-1` 顺手清理。 |
| **P3-2** | `CHANGELOG.md` 去租户子域字面量；D-6 补 `open.larkoffice.com` 与租户子域核对；M3 补搜索词核对 | **已彻底清零** | ① [CHANGELOG.md](../../CHANGELOG.md#L32) 已脱敏为「M0 报告与摘录中的企业租户子域改为通用入口」，全文件（L1–L446）无租户子域字面量残留；<br>② [PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L330)（§5 D-6）已补入 `M0.8 核对须覆盖 open.larkoffice.com 等官方域名与企业租户子域（*.feishu.cn / *.larkoffice.com / *.larksuite.com）下的自动化触发器形态，D-6 主机白名单是否需增补 open.larkoffice.com 一并核实`；<br>③ [PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L708)（§14 M3）已补入上架前核对三款 M3 插件副标题与简介检索词覆盖。 |

---

## 3. 新改入内容对抗复核与新发现问题清单

### 三项对抗复核核对速览

1. **分级线逻辑与数学边界**：
   - **75% → 80% 与 ≥ 20% 余量**：75% 拒收新长任务后，短任务可走到 80% 且明文计入滚动 30 天估算（[PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L456)），触 80% 即拒收全部执行类请求；硬帽外留出的 ≥ 20% 余量对应「既有 4 服务实测 ~4%（容忍至 10%）+ 10% 安全缓冲（覆盖每周校验内 ≤ 10% 估算偏差、≤ 5 个在途长任务排空〔5 × 5 万行写/删约 ~100s CPU ≈ 0.7%、~1,000 Events ≈ 2%〕与查询/终止轻接口开销）」，配合每周偏差 > 10% 校准系数整体自洽，**无新的 P0/P1 逻辑漏洞**。
   - **统计上报丢弃与 §10 一致性**：[PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L233)、[L496](2026-12-14-prd-v2.12-reviewed-snapshot.md#L496) 规定 80% 硬帽期间丢弃统计上报不入库，与 [L542](2026-12-14-prd-v2.12-reviewed-snapshot.md#L542)、[L617](2026-12-14-prd-v2.12-reviewed-snapshot.md#L617)「上报失败静默丢弃、不影响插件功能」完全一致，且 §10 核心可靠性门控按服务端任务记录计算（[L634](2026-12-14-prd-v2.12-reviewed-snapshot.md#L634)），不受影响。
   - **下移公式倒挂边界**：在 `X > 15%` / `X > 20%` / `X ≥ 85%` 时存在熔断线低于 70% 红警线乃至算成负数的边界问题，归入 `P2-1`。
2. **不违背项目方既定决策**：**全部通过**。50%/70% 告警线与「到七成就切 Pro」原样保留（[PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L514)、[L630](2026-12-14-prd-v2.12-reviewed-snapshot.md#L630)）；保护性熔断明确限定为切 Pro 完成前的短时止血、切 Pro 后立即解除，不违背「不为成本收紧限额」（[L208](2026-12-14-prd-v2.12-reviewed-snapshot.md#L208)、[L460](2026-12-14-prd-v2.12-reviewed-snapshot.md#L460)、[L496](2026-12-14-prd-v2.12-reviewed-snapshot.md#L496)）；5 插件 + D-1～D-6 全进 v1、不依赖原作者、域名 `split-merge.snapdiff.app`、现有 Hobby 团队下建项目（Q28）及「墨格」五个新名称（原型评审时可改）全部零改动、零越界。
3. **新补约束与既有内容冲突核查**：
   - **`webhook_url` 新旧分轨**：[PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L474)、[L499](2026-12-14-prd-v2.12-reviewed-snapshot.md#L499) 与 §5 B（[L301](2026-12-14-prd-v2.12-reviewed-snapshot.md#L301)）及 [manual-merge-plugin.txt](../manual-merge-plugin.txt#L281-L306) 5.2 节衔接清晰——v1 新协议只认 POST JSON 请求体，仅兼容原版入口接受查询参数形态；且兼容入口同样受标准 URL 解析、官方白名单/防内网 SSRF、禁重定向与 Upstash 短期加密约束（[L330](2026-12-14-prd-v2.12-reviewed-snapshot.md#L330)、[L430](2026-12-14-prd-v2.12-reviewed-snapshot.md#L430)、[L474](2026-12-14-prd-v2.12-reviewed-snapshot.md#L474)），并非不设防，同时诚实限定「应用日志、报错与托管库不记录原始带参 URL」并靠回执引导老用户迁离查询参数。
   - **R2 Workflows 延迟清理与 Cron/事件额度**：Vercel 官方原文证实 Workflows `sleep()` 挂起数天至数月不占计算且不依赖 Hobby 每日 1 次 Cron（[external-facts.md](2026-12-14-review-prd-v2.12-external-facts.md#L117)、[L136](2026-12-14-review-prd-v2.12-external-facts.md#L136)、[L139](2026-12-14-review-prd-v2.12-external-facts.md#L139)），单次独立清理仅消耗约 `8` 个 Events（3 run + 2 sleep + 3 step），月 100 份异步 SQL CSV 仅耗 ~800 Events（占 50,000 月额度 `1.6%`），不与 §9 定时限制或容量推算冲突；唯「延迟清理步骤 vs 延迟清理任务」耦合风险需在 M0.8 明确解耦，归入 `P2-2`。

---

### P0：0 条

无。

---

### P1：0 条

无。

---

### P2：2 条（不阻塞 M0.5a，建议在 M0.8 设计定稿或顺手补入 PRD）

#### `P2-1` ｜ 同团队其余服务占用 `X%` 下移公式缺少下限钳制与红/黄预警线联动规则，在 `X > 15%` 时会出现「熔断线低于 70% 切 Pro 红警」倒挂
- **级别**：`P2`
- **定位**：[PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L496)（§9「部署在现有 Hobby 团队下新建项目」）；[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L103)
- **具体问题**：
  1. [PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L496) 规定当其余 4 服务实际占用 `X% > 10%` 时，按「`硬帽 = 100% − X% − 10% 安全缓冲`」同步下移硬帽与一级熔断线（保持 ≥ 5% 间隔），但 50% 黄警与 70% 切 Pro 红警未联动，且漏了 `max(0, ...)` 下限钳制：
     - **`X = 15%`**：`硬帽 = 75%`、`一级熔断 = 70%`，一级熔断与 70% 红色预警重合；
     - **`15% < X ≤ 20%`**：`一级熔断 < 70%`（先停新长任务、后发切 Pro 红警）；
     - **`X > 20%`**：`硬帽 < 70%`，两道熔断全部低于 70%，本项目永远触不到 70% 自动切 Pro 红警（而团队总消耗实际早已过 70%）；
     - **`X > 35%`**：`一级熔断 < 50%`，跌破黄色预警线；
     - **`X ≥ 85%` / `X > 90%`**：`一级熔断 ≤ 0%`、硬帽算出负数。
  2. 因既有 4 服务当前仅占约 4% 且 `X%` 由项目方每周人工看控制台调整，不构成 M0.5a 阻塞，但作为运维与 M0.8 限流参数公式需补齐闭环。
- **可执行改法**：在 [PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L496)（及 M0.8 运维设计）补明两句：① 公式加下限钳制：`硬帽 = max(0, 100% − X% − 10% 安全缓冲)`、`一级熔断线 = max(0, 硬帽 − 5%)`；② 写明 `X > 15%` 时的联动规则——当 `X > 15%`（即硬帽下移至 `≤ 75%`、一级线触及或低于 70% 红警）时，直接触发评估切 Pro / 单建独立 Pro 团队，若暂留 Hobby 须同步下移红/黄预警线，始终保持 `黄警 < 红警 < 一级熔断 < 硬帽`。

#### `P2-2` ｜ R2 24 小时延迟清理在文中混称「步骤」与「任务」，未明确须与主 SQL 导出 Workflow 解耦为独立轻量 run
- **级别**：`P2`
- **定位**：[PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L501)、[L510](2026-12-14-prd-v2.12-reviewed-snapshot.md#L510)、[L536](2026-12-14-prd-v2.12-reviewed-snapshot.md#L536)、[L548](2026-12-14-prd-v2.12-reviewed-snapshot.md#L548)（称「Workflows 延迟清理步骤」）vs [L550](2026-12-14-prd-v2.12-reviewed-snapshot.md#L550)、[L674](2026-12-14-prd-v2.12-reviewed-snapshot.md#L674)（称「延迟清理任务」）；[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L85)；[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L44)
- **具体问题**：若 M0.8 研发按字面把 `sleep('24h') + DeleteObject` 实现为**原 SQL 导出 Workflow run 末尾的一个 step**，会引发两项工程陷阱：① 主导出 run 要挂起 24 小时才结束，导致 [PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L498) 要求的 `experimental_retention: 0`（run 完成即刻销毁 payloads）推迟 24 小时才生效；② 若并发统计或 D-2 运行态按未结束 run 计数，5 次异步 SQL 导出就会把 Hobby 全服长任务并发槽（`≤ 5`）占满整整 24 小时，或让用户在 D-2 误点「终止」打断后续清理。
- **可执行改法**：在 M0.8 架构设计中写死（并可顺手统一 [PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L501)、[L536](2026-12-14-prd-v2.12-reviewed-snapshot.md#L536) 称谓为「独立的 Workflows 延迟清理任务」）：主 SQL 导出 Workflow 上传 R2、发出回执并触发独立的轻量清理 Workflow run（仅传非敏感 `{ objectKey, expiresAt }`）后立刻结束；该独立清理 run **不占用全服 `≤ 5` 业务长任务并发槽、不进 D-2 终止列表、不受 80% 外部执行入口熔断拦截**，其消耗的约 8 个 Workflow Events 如实计入自有计量。

---

### P3：2 条（顺手润色或带入 M0.8）

#### `P3-1` ｜ 第九轮 `P3-1` 漏修 1 处（D-4 中 `M0-15` 仍为将来时）
- **级别**：`P3`
- **定位**：[PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L328)（§5 D-4）；附带 [L399-L400](2026-12-14-prd-v2.12-reviewed-snapshot.md#L399-L400)（§6）
- **具体问题**：[PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L328) 仍写 `M0-15 一并核实能否事前预检建表权限` 与 `字段复制降级：由 M0-15 实测定稿`，未同步 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L49) 已实测落定的结论（前端 `Table.Addable` 真机可用、服务端无预检接口遇首表 403/1254302 中止；26 字段统一降级表已产出）。
- **可执行改法**：将 [PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L328) 改为 `已由 M0-15 核实：前端支持 Table.Addable 预检、服务端无独立预检接口遇建首表 403 即整笔中止` 与 `字段复制降级：已由 M0-15 实测产出 26 字段统一降级表，M0.8 定稿`（[L399-L400](2026-12-14-prd-v2.12-reviewed-snapshot.md#L399-L400) 可顺手补「已」）。

#### `P3-2` ｜ 两处轻量跨章同步与 M0.8 白名单实核补注
- **级别**：`P3`
- **定位**：[PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L330)（§5 D-6）；[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L85)
- **具体问题**：① [PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L330) 与 [rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L85) 未顺带复述 §9（[L474](2026-12-14-prd-v2.12-reviewed-snapshot.md#L474)、[L499](2026-12-14-prd-v2.12-reviewed-snapshot.md#L499)）新增的「v1 新协议中两类 Webhook URL 只走 POST JSON 请求体、严禁进 URL 查询参数，仅兼容原版入口接受查询参数形态并脱敏引导迁移」（仅交叉引用第 9 节，虽无冲突但同步后单节可读性更完整）；② [PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L330) 补入的 M0.8 触发器核对范围已覆盖 `open.larkoffice.com` 与企业租户子域，建议 M0.8 实核时一并检查飞书集成平台触发器形态，避免误拦原版老用户。
- **可执行改法**：在 M0.8 编写 API 契约或下次顺手改 PRD 时，于 [PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md#L330) 与 [rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L85) 各补一句上述传输约束，并在 M0.8 白名单核对清单补入飞书集成平台触发器形态。

---

## 4. 未覆盖或跳过说明

- **跳过或被拒的工具调用**：无（全程严格遵守只读边界，0 次终端命令、0 次文件写入或修改、0 次工具调用被拒）。
- **已阅读并交叉核验的工作区文件（均在 `/tmp/fsg-review-v212` 内）**：
  - [AGENTS.md](../../scripts/review/build_review_workspace.py)（全文）
  - [check-prd/SKILL.md](~/.claude/skills/check-prd/SKILL.md)（全文）
  - [CHANGELOG.md](../../CHANGELOG.md)（全文 L1–L446，逐行核查无租户子域字面量残留）
  - [PRD.md](2026-12-14-prd-v2.12-reviewed-snapshot.md)（v2.12 全文 L1–L848）
  - [docs/m0/m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md)（全文 L1–L115）
  - [docs/m0/m0-external-facts-20261214.md](../m0/m0-external-facts-20261214.md)（全文 L1–L118）
  - [PROJECT-CLAUDE.md](../CLAUDE.md)（全文 L1–L105）
  - [docs/rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md)（全文 L1–L89）
  - [docs/rebuild-spec-frontend-plugins.md](../rebuild-spec-frontend-plugins.md)（全文 L1–L154）
  - [docs/user-group-scan-20261211.md](../user-group-scan-20261211.md)（L140–L204，核对版本号已同步为 `v2.12`）
  - [docs/manual-merge-plugin.txt](../manual-merge-plugin.txt)（L260–L360，核对 5.2 节查询参数形态）
  - [external-facts.md](2026-12-14-review-prd-v2.12-external-facts.md)（L1–L385，核对 Vercel Workflows `sleep()` 与 Events 计费原文）
  - [docs/reviews/2026-12-14-antigravity-gemini-4-neon-review-prd-v2.11.md](2026-12-14-antigravity-gemini-4-neon-review-prd-v2.11.md)（全文 L1–L124）
  - [docs/reviews/2026-12-14-prd-v2.11-reviewed-snapshot.md](2026-12-14-prd-v2.11-reviewed-snapshot.md)（定向比对 L1–L45、L200–L355、L420–L555、L670–L745、L760–L848，核实全部 v2.11 → v2.12 改动）
- **依任务指引未逐字重读部分**：原版三份手册其余未改动章节、`docs/live-test-20260903.md`、`docs/m1-market-and-retest-20261214.md`、`docs/m0/evidence/*.json`、`evidence-index.md`（均属往轮已验证基线，本轮未变动）。
