# 第八轮独立评审报告（PRD v2.10 M0 回填增量复核，归档说明）

- **评审时间**：2026-12-14
- **评审模型**：本机 Antigravity CLI（`gemini-4-neon-xhigh`，`--mode plan --sandbox`）
- **被评审版本**：`PRD.md` v2.10（M0 可行性验证回填），快照存档见 [2026-12-14-prd-v2.10-reviewed-snapshot.md](2026-12-14-prd-v2.10-reviewed-snapshot.md)（sha256 `3b8cdc35da3d7faa` 开头）
- **配套材料**：[提示词](../../scripts/review/prompt-v2.10-incremental.md)、[证据对照表](2026-12-14-review-prd-v2.10-evidence-index.md)、[外部事实原文摘录](2026-12-14-review-prd-v2.10-external-facts.md)
- **完整性核对**：只读工作区 `/tmp/fsg-review-v210`（42 个文件）评审前后 sha256 逐一核对，0 改动、0 新增、0 删除；全程 0 次终端命令、0 次工具被拒。
- **门禁结论**：**需修复后复核**（**0 P0 / 3 P1 / 4 P2 / 2 P3**）。3 条 P1 均为 M0 回填新增的工程/安全/合规精细边界缺口（P1-1 Hobby 同团队总闸数值倒挂与保护性熔断；P1-2 §9 数据驻留漏列 Upstash Redis/R2 区域及漏同步 R2 主动删除；P1-3 异步回调 `webhook_url` 缺失同级 SSRF/导出剔除/加密隔离防线及 D-6 URL 路径穿越防护），无须推翻项目方已定决策或重跑 M0 压测，全部在 v2.11 一次性修净后执行第九轮定点清零复核。
- **存档处理**：仅由 `archive_review.py` 改写指向临时工作区的文件链接为仓库相对路径，未改写评审方正文一字。

---

---

# PRD v2.10（M0 可行性验证回填）增量独立复核报告

## 1. 审查结论摘要

**需修复后复核** ｜ 发现计数：**P0：0 条 ｜ P1：3 条 ｜ P2：4 条 ｜ P3：2 条**（M0 三项必过主线证据真实、核心结论成立，但存在 3 处与 v2.10 新增回填直接相关的 P1 级阻断缺口——Hobby 同团队总闸数值严重倒挂与共置盲区、§9 跨境驻留漏披露 Upstash Redis/未定 R2 区域及漏同步 R2 主动删除、异步回调 `webhook_url` 缺失 SSRF/凭据防线与 D-6 路径穿越边界；均为纯文档与规格修补，无须推翻项目方已定决策或重跑 M0 压测，修净后做一次短定点复核即可放行 M0.5a）。

---

## 2. 6 项专项核查逐项报告

### 专项 1：实测证据真实性与「实测值 vs 推算值」口径核查
- **评级**：`有轻微瑕疵`
- **核查依据与确认无误项**：
  1. **Vercel Hobby `hkg1` Workflows 实测与推算总体诚实可溯**：核对 [2026-12-14-vercel-hkg1-workflow-bench.json](../m0/evidence/2026-12-14-vercel-hkg1-workflow-bench.json#L4-L117) 与 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L496) / [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L525) / [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L33)：
     - 运行时 `Node.js v26.15.0 + Hono 5.0.2 + Nitro 3 + workflow 5.10.1`、包体 `7.6 MB`、Cron `0 3 * * *`、香港区 `hkg1`、4 步读满 `20,000` 条（`40` 页、`2,522,193 B = 2.41 MB`）、单步 `11.0s–12.3s`（`stepLogs[].elapsedMs`: `12267/11231/11009/11083`）、总墙钟 `49s`（`derivedPer20kReadRunEstimates.wallClockSecObserved`）、`noRetry_M0_03_2` 零重试日志、`autoDeleteRetention0_M0_03_3` 的 `RunExpiredError` 与 `vaultCheck_M0_01_2` 均与 JSON 一一对应。
     - 团队 30 天聚合增量（`teamUsageDeltaObserved`：`9m 36s → 9m 46s`，合计增量约 `10s`）与单次理论折算（Active CPU 估 `5–8s` 上界 `< 10s`、Provisioned Memory `2 GB × 49s ≈ 0.027 GB-hr`、Workflow Events `20–30`、Data Written `< 10 KB`）已明确区分「实测」与「推算」。
     - 香港区官方报价表头与调用全区统一价 `$0.60/1M` 与 [m0-external-facts-20261214.md](../m0/m0-external-facts-20261214.md#L47-L51) 一致。
  2. **2 万行真表实测、外推边界与旧接口反例**：核对 [2026-12-14-frontend-20k-bench.json](../m0/evidence/2026-12-14-frontend-20k-bench.json#L135-L196)：前端 100 页×200 条 `idPagination.elapsedMs = 746`、`recordPagination.elapsedMs = 908`（`heapDeltaMB = 2.38`）、前端点查 `26 ms`、`batchClear1k = 1822 ms`、`batchDelete1k = 5933 ms`、`workspaceGetBaseList` 5s 超时、`permissions.cellEditable = false` vs `fieldEditable = true` 均精准匹配；`legacyTableIds.value.count = 20000` / `legacyViewIds.value.count = 20000` 的未复现 200 行截断反例已在 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L32) 如实交代，5 万～200 万行商业扩容表已诚实声明为线性外推。
  3. **服务端核心数据一一对应**：核对 [server-api-probe-latest.json](../m0/evidence/server-api-probe-latest.json#L6-L111)、[server-api-probe-2-latest.json](../m0/evidence/server-api-probe-2-latest.json#L6-L206)、[2026-12-14-server-pc-and-batch1000.json](../m0/evidence/2026-12-14-server-pc-and-batch1000.json#L2-L96)、[2026-12-14-frontend-parent-child.json](../m0/evidence/2026-12-14-frontend-parent-child.json#L130-L171)：
     - `batch_create(1000)`：`created = 1000, ms = 4564`（`4.56s`，`219 行/秒`）；
     - 点查 O(1) 延迟：`m0_23_pointQuery`（P50 `1069 ms` / P95 `1446 ms`）、`m0_21_rateLimit`（30/30 成功、0 限频、P50 `936 ms` / P95 `1207 ms`）、`m0_23_positionScan`（#1/#5000/#9500/#10000 均 816–1244 ms）；
     - `automatic_fields=true`：`m0_16_automaticFields.hasLastModifiedTime = true`（前端 `recordSample.value.firstRecordKeys = ["recordId", "fields"]` 无修改时间）；
     - 双列投影 `46487 ms / 2.41 MB` vs 全字段 `51729 ms / 4.35 MB`、`page_size` 钳制 500、CSV 序列化 `7 ms / 1.79 MB`、64 条二分定位 `code 1254061`（13 次 / `27648 ms`）、服务端快照 `48653 ms` 与 `batch_delete(500)` `3584 / 3771 ms`、以及前端清空关联列 `record_ids: []` vs 服务端残留失效父 ID `record_ids: ["reczz28lKXSD1olP"]` 且 `text_arr: []` 的父子删差异，全部 100% 吻合。
- **检出瑕疵（归入 P2-3）**：
  1. **「写 91s」把推算写成了实测**：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L471) 与 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L98) 写「2 万行读 `51.7s` + 写 `91s` 实测反推」，但原始 JSON 仅实测了单批 `batch_create(1000) = 4564 ms`，`91s` 是 20 批线性推算值（`4.564 × 20 ≈ 91.3s`），非 2 万行服务端真写实测。
  2. **纯读 2 列基准直接外推为「2 万行长任务」月容量偏乐观**：`bench20k_M0_03_1` 读取体积为 `2,522,193 B = 2.41 MB`（与双列投影扫描字节数完全相同，系双列只读基准，JSON 键名也诚实写作 `derivedPer20kReadRunEstimates`），但 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L525) 直接折算为「每月 `1,600–2,500` 次 2 万行长任务」，未标注真实含写/删的 2 万行合并/拆分/删表任务墙钟约为 `143s–196s`（3–4 倍），步骤数、Events 与 CPU 消耗均会显著高于纯读基准。
  3. **3 项宣称的真机实测结果缺少独立归档 JSON**：前端写 2 万行 `150.1s`（[2026-12-14-frontend-20k-bench.json](../m0/evidence/2026-12-14-frontend-20k-bench.json#L125-L134) 仅留存最后 1,000 行 `19000 → 20000` 的 `7269 ms`）、`bridge.getPersonalBaseToken()` 返回 `""`（M0-01③）、前端 26/26 字段新建实测（M0-15）均未留存在 6 份 JSON 中。

---

### 专项 2：5 处 M0 回填变更的跨章与跨文档一致性核查
- **评级**：`有轻微瑕疵`
- **逐项核查结果**：
  1. **Vercel 部署团队（Q28 / §9 / §15）——已清理干净**：核查 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L272)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L495)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L518)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L682)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L770)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L813)、[PROJECT-CLAUDE.md](../CLAUDE.md#L15)、[PROJECT-CLAUDE.md](../CLAUDE.md#L63)、[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L78)，全部生效正文均已改为「在现有 Hobby 团队下新建项目」，不再存在「单独建团队」或「已隔离连带暂停」的旧表述（仅 §14.1 L719 保留历史交办定义，已在 L712 声明）。
  2. **批量删除父子层级行为（M0-02⑤）——已清理干净**：核查 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L190)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L275)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L365)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L703)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L771) 及 [rebuild-spec-frontend-plugins.md](../rebuild-spec-frontend-plugins.md#L140)，全部一致更正为「不级联删子记录、子记录成为顶级孤立行（前端关联列清空、服务端底层残留失效父 ID 且显示文本为空）」，无旧口径残留。
  3. **D-6 执行回执推送与 Q27 关闭（M0-13）——发现 1 处明确旧词残留（归入 P2-2）**：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L299)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L329)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L476)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L543)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L569)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L651)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L772)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L793)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L812)、[PROJECT-CLAUDE.md](../CLAUDE.md#L36)、[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L80) 均已更新关闭 Q27；但 **[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L673)（§12 第 5 条）仍残留「授权码/推送接收人加密短期临时存储」**（未改为「D-6 群机器人 Webhook URL」），另 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L288) 与 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L694) 仍简称 D-6 为「服务端（直接）推送消息」。
  4. **D-2 凭据签发（M0-01③）与归属标识（M0-05）——发现两类未收净旧口径（归入 P2-2）**：
     - **[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L397)（§6 权限表）与 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L838)（术语表「任务管理凭据」）仍保留「SDK 验签或有效授权码当场验表权」的二选一旧表述**，未按 M0-01③ 实锤淘汰「SDK 验签」。
     - **[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L208)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L324)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L600)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L765)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L829)（术语表「硬限额」）及 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L88) 仍混用「单租户 / 同一租户 / 租户配额」**，未全面收口为「单归属（目标多维表格 `app_token`）」。
  5. **技术栈固化（M0-03 / M0-07 / M0-10 / M0-11）——发现部署架构直接冲突及多处过时「待 M0 验证」残留（归入 P2-1、P2-4）**：
     - `UIBuilder` 淘汰与原生 `fetch` 替换 `node-sdk@1.0.1` 在 4 份文档已清理干净；
     - **但部署方式出现直接自相矛盾**：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L492)（§9）与 [PROJECT-CLAUDE.md](../CLAUDE.md#L85)（§8）仍写「部署方式和现有的三个渲染服务相同，都是把 `api/` 目录下的 `@vercel/node` 函数部署到 Vercel」，与仅隔 10 行的 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L482)/[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L496)/[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L682) 及 [PROJECT-CLAUDE.md](../CLAUDE.md#L15) 锁定的 **Hono + Nitro + `workflow >= 5.0.0`**（走 Nitro 构建产物而非裸 `api/` `@vercel/node` 函数）直接冲突。
     - 另有若干过时的「待 M0 验证 / 待核实」陈述滞留在生效正文与配套文档中（见 P2-4）。

---

### 专项 3：安全、隐私与合规红线核查
- **评级**：`存在阻断问题`
- **已确认无误项**：
  1. **Vercel Workflows 核心安全边界到位**：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L496-L498) 已锁死 `workflow >= 5.0.0`（避开 4.x 落美国 `iad1`）、`region: 'hkg1'`、`experimental_retention: 0`、run metadata/attributes/hook token 禁写表名/字段名/凭据、授权码零字节进入 Workflows payload（仅传 `jobId` + Upstash 短 TTL AES-256-GCM 密文并在结束后主动 `DEL`）。
  2. **全仓敏感信息零泄露**：通读 `PRD.md`、`CHANGELOG.md`、`PROJECT-CLAUDE.md`、`docs/m0/*`（含全部 6 份原始 JSON）、两份规格书，**未发现**私密 Vercel 团队名、个人邮箱、真实 PersonalBaseToken/API Key 或违规新增的个人姓名（6 份 JSON 中 `baseId`/`tenantKey`/`userId` 均仅留 16 位 SHA-256 哈希，测试表与临时项目已清理）。仅 `m0-feasibility-report-20261214.md` L42/L52 与 `m0-external-facts-20261214.md` L94 含企业自有飞书租户域 `wcnf30iu3pin.feishu.cn`（非凭据，归入 P3-2 提示）。
- **检出阻断问题（归入 P1-2、P1-3）**：
  1. **§9 数据驻留披露漏掉 Upstash Redis、未锁定 R2 存储区域，且清单漏同步 R2 主动 `DeleteObject`（P1-2）**：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L549) 对外《数据处理说明》与 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L735)（M0-20）/ [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L807)（Q22）漏列承载加密授权码与 Webhook URL 的 **Upstash Redis** 及其所在区域，亦未在任何文档中指定承载真实表格内容 CSV 的 **Cloudflare R2** 的桶区域（如 `APAC`）；同时 [m0-external-facts-20261214.md](../m0/m0-external-facts-20261214.md#L118) 已证实 R2 1 天生命周期规则实际可能延迟 24–48 小时，[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L500) 已补主动 `DeleteObject`，但 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L535) 与 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L547) 仍仅写「对象存储生命周期 TTL 自动清理 + 下载强校验」，与「不超过 24 小时删除」承诺自相矛盾。
  2. **异步回调 `webhook_url` 缺失同级 SSRF/凭据防线，且 D-6 路径前缀匹配存在路径穿越面（P1-3）**：v2.10 为 D-6 群机器人 Webhook URL 补齐了白名单+禁重定向+导出剔除+短 TTL 加密销毁，但同属用户输入的异步回执 **`webhook_url`**（[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L299)/[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L429)/[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L473)，带退避重试且传输鉴权 CSV 下载链接、本身含飞书自动化触发密钥）完全未纳入 SSRF 白名单/禁重定向、JSON 配置导出剔除（[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L376)/[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L540)）与 Workflows 加密隔离（[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L498)）；且 D-6 自身「路径前缀匹配」未规定标准 URL 解析与单段 token 正则，存在 `.../bot/v2/hook/../../...` 路径穿越绕过风险。

---

### 专项 4：现有 Hobby 团队共置风险与策略自洽性核查
- **评级**：`存在阻断问题`
- **核查依据与检出阻断问题（归入 P1-1）**：
  1. **全服总闸数值与 Hobby 月额度严重倒挂**：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L495) 与 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L770) 将「全服务总闸与单归属四项硬限额远低于平台额度」作为防止连带暂停同团队 4 个线上服务（`qr/wm/print-dock/cmp.snapdiff.app`）的首道硬防线；但 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L455) 与 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L92) 给出的全服总闸建议值却是 **`日长任务 ≤ 800 次`**（`= 24,000 次/月`）！对照 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L525)（基于双列只读基准推算 Hobby 整月仅支撑 `1,600–2,500` 次）及 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L88)（5 万行读+写估 `~20s Active CPU`，4h 月额仅撑约 **`720` 次/月**），按 `800 次/天` 跑满 **1～3 天**就会直接打穿整个 Hobby 团队 30 天额度，触发 `503 DEPLOYMENT_PAUSED` 连带停服 4 个既有线上服务。
  2. **同团队基线盲区 + 单人非工作日值守盲区**：[2026-12-14-vercel-hkg1-workflow-bench.json](../m0/evidence/2026-12-14-vercel-hkg1-workflow-bench.json#L98-L106) 显示上线前既有 4 服务已占 4% Active CPU；但自有计量 50%/70% 告警仅观测 `split-merge` 单项目，无法感知同团队其余 4 服务的用量波动；且 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L231) 明确支持仅项目方一人、非工作日不承诺响应，若周末或休假期间告警触发而无人点击切 Pro，又缺乏服务侧自动紧急熔断（如滚动 30 天估算触及 80%–85% 时自动拒绝新长任务以保同团队既有服务），极易引发连带暂停。
  3. **策略表述存在局部打架**：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L459)/[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L513) 明确「免费期正常增长不设预算、不为成本收紧限额，到七成就切 Pro」，而 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L495)/[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L770) 写「触 70% 立即切 Pro **或临时限流**」，未界定「临时限流」只能作为切 Pro 落成前的短时防连带暂停保护性熔断（绝不可替代切 Pro 长期限流），也未写明 30 分钟香港主机方案与直接切 Pro（或在切 Pro 时为本项目单独建 Pro 团队实现物理重隔离）的触发优先级。

---

### 专项 5：M0 23 项验证完整度与 M0.5a 放行门控核查
- **评级**：`有轻微瑕疵`
- **核查依据与确认无误项**：
  1. **3 项必过主线证据扎实**：`M0-01①②`、`M0-02`、`M0-03` 均有对应真机实测 JSON 支撑（详见专项 1；注：`M0-01②` 在 `hkg1` 验证了 `AES-256-GCM` 加解密/过期拦截与 Workflows 0 字节传密，Upstash Redis 真实网络 `SET/GET/DEL` 联调留 M0.8/M1 集成测试落地，对可行性阶段合理）。
  2. **其余 20 项无虚假「已通过」标注**：`M0-04①`、`M0-11`、`M0-13`、`M0-01③`、`M0-05②` 均如实标记不通过/降级并走预置退路或项目方拍板；`M0-12` 如实标「基本通过（提审实检）」；`M0-20` 与 `M0-22` 如实标「待项目方进 M0.8 前最终确认」。仅 `M0-04③`（备用部署 ≤ 30 分钟为文档可行性评估与估算，未做真实演练）与 `M0-06`（26×26 矩阵为对照官方文档编制，未全矩阵 API 写入实测）建议在报告中保持清晰边界，留 M0.8/M1 实跑验证。
  3. **M0-20 / M0-22 排在「进 M0.8 前」合理、无遗漏 M0.5a 硬前置项**：两项均不影响 M0.5a 可交互 UI 原型（v1 免费无付费墙 UI），且 5 插件新名称（Q19）已挂为 M0.5 退出标准。
- **检出瑕疵（归入 P2-4、P3-1、P3-2）**：
  1. [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L792)（Q7）与 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L807)（Q22）的截止列仍滞留旧口径 **`M0 结束前`**，与 §14/§14.1 的 **`进 M0.8 前`** 冲突（P2-4）。
  2. [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L712) 的 23 项计数汇总加总为 24（`3+15+4+2`，双计 `M0-01` 且漏列 `M0-05②`），[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L22) 写「3 项走退路」但括号内列了 4 项（P3-1）。
  3. [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L703)（M0.5a）对 D-2 仅简写「『最近的执行』页和终止按钮（D-2）」，建议补齐 M0-01③ 定案带出的「首次授权码验权签发态 / 一键重置全部凭据态 / 待刷新态」以便原型一次到位（P3-2）。

---

### 专项 6：已定决策保护与反越界核查
- **评级**：`通过`
- **核查依据与确认无误项**：
  1. **全部项目方既定决策均获完整保留**：5 插件全进 v1（Q25，分 M1/M2 与 M3 两批）、D-1～D-6 全进 v1（Q26）、不依赖原作者（Q1/Q2/Q13/Q15）、域名 `split-merge.snapdiff.app`（Q17）、Vercel Hobby 起步后按需切 Pro 且收费前必切 Pro（Q4/Q18）、2026-12-14 改定现有 Hobby 团队下建项目（Q28）、不事前找官方对接人核实且换新名称不申请下架旧版（Q19/Q23）、Q29 五项扩围细则与承诺天数、B 端新项目流程（Q14）、成都墨久宇科技有限公司主体、AI 留 P2 与撤销留 P1，经逐条核对 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L243-L275) 与 §16（Q1～Q29）全部忠实保留、无擅自缩水。
  2. **无越界新增面向用户功能**：D-6 在 M0-13 实锤跨租户单聊被飞书 `230038` 硬禁后，转为「飞书自动化发个人指引 + 飞书群自定义机器人 Webhook 卡片直推」，属于在平台约束下落实项目方既定 Q26/D-6 需求的最小可行退路，而非无证据越界扩围；其余新增项（SSRF 白名单、Workflows `>= 5.0.0`、`experimental_retention: 0`、短 TTL 加密存储、Neon+Upstash+R2）均属工程与安全合规底座，符合 §12 第 10 条适用边界。

---

## 3. 问题清单（按 P0 → P1 → P2 → P3 排序）

### P0：0 条

无。

---

### P1：3 条（须在放行进入 M0.5a 前修净并定点复核）

#### `P1-1` ｜ 现有 Hobby 团队共置全服总闸数值（`日长任务 ≤ 800`）与月容量严重倒挂，且存在共置/值守/策略三处盲区
- **级别**：`P1`
- **定位**：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L455)（§8）、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L495)（§9）、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L525)（§9）、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L770)（§15）；[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L88)、[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L92)
- **具体问题**：
  1. §9（L495）与 §15（L770）承诺「全服务总闸远低于平台额度」以保护同 Hobby 团队既有 4 个线上服务（`qr/wm/print-dock/cmp`）不被 `503 DEPLOYMENT_PAUSED` 连带暂停，但 §8（L455）与 M0-21（L92）建议的全服总闸却是 **`日长任务 ≤ 800 次`**（`= 24,000 次/月`），远超 Hobby 整月实际容量（按纯读 2 万行基准推算仅 `1,600–2,500 次/月`，按 5 万行读+写 `~20s Active CPU` 推算更仅 `~720 次/月`），满跑 1～3 天即可打爆整个团队额度。
  2. 自有计量 50%/70% 告警仅统计 `split-merge` 单项目，未为同团队其余 4 服务的共享基线与突发流量预留安全余量；且单人非工作日无值守时，仅靠 70% 人工告警没有服务侧自动止血熔断，周末突增仍会直接拖垮既有服务。
  3. L495 与 L770 写「触 70% 立即切 Pro **或临时限流**」，与 §8（L459）/ §9（L513）「免费期正常增长不为成本收紧限额，到七成就切 Pro」口径打架，且未明示切 Pro（可直接在切 Pro 时为本项目新建独立 Pro 团队恢复物理隔离，因 Vercel 仅限制 1 个 *Hobby* 团队而非 Pro 团队）与「30 分钟切香港主机」的触发优先级。
- **可执行改法**：
  1. 将 Hobby 期全服总闸下修并与月额度数学对齐：增设**滚动 30 天全服长任务/估算 CPU 总闸**（例如 Hobby 阶段预留 20% 余量给同团队既有 4 服务，将 `split-merge` 滚动 30 天上限锚定在 Hobby 额度的 **80%**，对应日长任务初值降至 **`≤ 50 次/天`** 且单归属长任务日上限降至 **`≤ 20 次/天`**，切 Pro 后再按需上调至 `800 次/天`）；同步更正 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L455) 与 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L92)。
  2. 在 §9（L495）与 §15（L770）补齐三段式防护：① 50% 黄色告警、70% 红色告警（按扣除同团队基线后的可用额度计）；② **80%–85% 无人值守自动熔断**（仅对 `split-merge` 新长任务返回限流回执，保障 `qr/wm/print-dock/cmp` 绝不连带暂停）；③ 厘清策略：正常增长触 70% 的正选动作是**切 Pro**（含可选为本项目单开独立 Pro 团队隔离）——「临时限流/自动熔断」仅作非工作日/切 Pro 完成前的短时防连带暂停止血，切 Pro 后立即解除，不违背「不为成本长期收紧限额」；同时明确切 Pro 为常规扩容首选项，30 分钟切香港主机仅用于账号/条款受限或平台不可用应急。

#### `P1-2` ｜ §9 数据驻留披露与 M0-20 漏列 Upstash Redis、未定 Cloudflare R2 存储区域，且清单漏同步 R2 主动 `DeleteObject`
- **级别**：`P1`
- **定位**：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L500)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L534-L535)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L543)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L547)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L549)（§9）、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L735)（M0-20）、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L807)（Q22）；[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L40)、[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L50)
- **具体问题**：
  1. [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L549) 对外《数据处理说明》仅披露 Vercel 香港 `hkg1`、Neon 新加坡与 Cloudflare R2，**完全遗漏承载 AES-256-GCM 加密授权码（`PersonalBaseToken`）与 D-6 Webhook URL 的 Upstash Redis**，且全仓未写明 Upstash Redis 的选定区域（如新加坡 `ap-southeast-1`）与 **Cloudflare R2（唯一落盘业务表格内容的存储）的桶区域/Location Hint（如 `APAC`）**。
  2. [m0-external-facts-20261214.md](../m0/m0-external-facts-20261214.md#L118) 已证实 Cloudflare R2 的 1 天生命周期清理可能延迟至 **24–48 小时**，[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L500) 因此写明了「下载后/定时主动 `DeleteObject` + 桶级 1 天生命周期兜底」，但 **§9 数据处理清单（L535）与保留期说明（L547）漏同步该约束**，仍仅写「对象存储生命周期 TTL 自动清理 + 下载接口强校验」，无法兑现表格 L535「不超过 24 小时」物理删除承诺。
  3. M0-20（L735）、Q22（L807）与 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L50) 仅提及香港/新加坡节点，未将 Upstash Redis 区域、R2 区域及 Vercel 不锁区可观测元数据（仅含无敏感 ID/状态/脱敏错误码）纳入 M0-20 跨境合规评估全貌。
- **可执行改法**：
  1. 在 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L500)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L534-L535)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L543) 明确锁定外部存储区域：Upstash Redis 选亚太区（如 AWS 新加坡 `ap-southeast-1`）、Cloudflare R2 建桶强制启用 `APAC` Location Hint（M0.8 实配核验），并在 L534/L535/L536 表格「存在哪里」列具名对应存储与区域。
  2. 在 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L535) 与 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L547) 同步补齐「下载后或任务满 24 小时前由服务端主动 `DeleteObject` 物理删除 + 下载强校验过期时间 + R2 桶级 1 天生命周期规则兜底（规避 R2 生命周期 24–48h 延迟）」。
  3. 同步更新 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L549)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L735)（M0-20）、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L807)（Q22）与 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L50)，将 Vercel `hkg1`、Neon 新加坡、Upstash Redis 亚太区、Cloudflare R2（APAC）及 Vercel 可观测元数据边界完整纳入 M0-20 评估范围。

#### `P1-3` ｜ 异步回调 `webhook_url` 缺失同级 SSRF/导出剔除/加密隔离防线，且 D-6 Webhook 白名单校验需防范路径穿越绕过
- **级别**：`P1`
- **定位**：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L299)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L329)（D-6）、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L376)（统一能力）、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L429)（§7）、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L498)（§9）、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L540)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L543)；[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L85)
- **具体问题**：
  1. 原版异步模式回执依赖用户传入的 `webhook_url`（飞书多维表格自动化 Webhook 触发地址，见 [manual-merge-plugin.txt](../manual-merge-plugin.txt#L269-L293)，回执体甚至携带带鉴权的 SQL CSV 下载链接，且服务端在 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L429) 会做指数退避重试）。v2.10 仅对 **D-6 飞书群自定义机器人 Webhook URL** 实施了 HTTPS 官方域名白名单、禁重定向、本地 JSON 导出剔除及超长任务 Upstash 加密销毁，却对同属服务端外发 POST 且本身即飞书自动化触发密钥的 **`webhook_url`** 毫无防护，构成清晰的 SSRF 外发滥用面与导出/Workflows 凭据泄漏面。
  2. D-6 自身规则（[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L329)/[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L543)）仅写「路径前缀严格匹配 `https://open.feishu.cn/open-apis/bot/v2/hook/`」，未要求经标准 URL 解析后校验无 userinfo、无非标准端口、无 `..` 路径穿越、无 query/fragment 且 token 段为单段合法字符（如 `^[A-Za-z0-9_-]+$`），存在通过 `.../bot/v2/hook/../../...` 绕过前缀校验打向飞书开放平台其他路径的风险。
- **可执行改法**：
  1. 将 **异步回调 `webhook_url`** 纳入与 D-6 同级安全防线：① 前后端校验必须 `HTTPS`、禁用 HTTP 重定向，白名单限定飞书/Lark 官方自动化 Webhook 端点（如 `*.feishu.cn` / `*.larkoffice.com` / `*.larksuite.com` 对应官方 webhook 路径前缀；若 M0.8 确需兼容企业自建 HTTPS 接收端，则必须经 DNS 解析后封禁全部内网/回环/链路本地/云元数据 IP 段且禁重定向）；② 与授权码、任务管理凭据、D-6 Webhook URL 一并纳入参数页掩码、**本地 JSON 配置导出强制剔除**（L376、L540）及**超长任务 Upstash Redis `AES-256-GCM` 短 TTL 加密销毁**（L498、§9 清单补列或合并至 Webhook 凭据行），并同步 [rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L85)。
  2. 将 D-6（L329、L543）的校验口径收紧为：经标准 `URL` 解析后严格校验 `protocol === 'https:'`、`hostname ∈ {open.feishu.cn, open.larksuite.com}`、`port === ''`、`username === '' && password === ''`、`search === '' && hash === ''`，且规范化后 `pathname` 严格匹配 `^/open-apis/bot/v2/hook/[A-Za-z0-9_-]+$`（彻底阻断 `..` 路径穿越），并禁用 HTTP 重定向。

---

### P2：4 条（建议同轮一并修净）

#### `P2-1` ｜ 服务端部署方式前后矛盾：仍残留「`api/` 目录下 `@vercel/node` 函数」旧架构表述
- **级别**：`P2`
- **定位**：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L492)（§9「部署在哪里」）；[PROJECT-CLAUDE.md](../CLAUDE.md#L85)（§8「参考项目约定」）
- **具体问题**：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L482)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L496)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L682) 与 [PROJECT-CLAUDE.md](../CLAUDE.md#L15) 均已定案采用 **Hono + Nitro + `workflow >= 5.0.0`**（经 Nitro 构建适配 Vercel 与独立 Node 备用部署），但仅隔 10 行的 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L492) 与 [PROJECT-CLAUDE.md](../CLAUDE.md#L85) 仍写「部署方式和现有的三个渲染服务相同，都是把 `api/` 目录下的 `@vercel/node` 函数部署到 Vercel」，直接冲突。
- **可执行改法**：改写 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L492) 与 [PROJECT-CLAUDE.md](../CLAUDE.md#L85)，改为「托管平台与域名绑定流程沿用 `../qr-render-api`（Vercel + `snapdiff.app` 专属 CNAME），但服务框架采用 Hono + Nitro + `workflow >= 5.0.0`（不再采用单文件 `api/` `@vercel/node` 形态），支持原样切换独立 Node 备用部署」。

#### `P2-2` ｜ M0-01③ / M0-05 / M0-13 存在 3 类跨章旧口径残留（SDK 验签、推送接收人、单租户）
- **级别**：`P2`
- **定位**：
  - D-2 签发：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L397)（§6）、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L838)（术语表）
  - D-6 暂存项：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L673)（§12 第 5 条）、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L288)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L694)
  - 归属粒度称谓：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L208)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L324)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L600)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L765)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L829)（术语表）；[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L88)
- **具体问题**：① §6（L397）与术语表（L838）仍写「SDK 验签或有效授权码当场验表权」，未删去已被 M0-01③ 证伪的「SDK 验签」；② §12 第 5 条（L673）仍写「授权码/**推送接收人**加密短期临时存储」，未同步为「D-6 群机器人 Webhook URL（及异步回调 `webhook_url`）」；③ 术语表「硬限额」（L829）、D-1（L324）、§9 非功能表（L600）、§15（L765）等仍沿用「单租户 / 同一租户 / 租户配额」，未统一为 M0-05 落定的「单归属（目标多维表格 `app_token`）」。
- **可执行改法**：将上述各处逐一定向替换为：①「有效授权码当场验表权（M0-01③ 定案）」；②「授权码及 Webhook 回调/群推送 URL 加密短期临时存储」；③「单归属（目标多维表格 `app_token`）/ 同一归属 / 归属配额」。

#### `P2-3` ｜ 实测值与推算值局部混写，且 3 项真机探针结论缺少原始 JSON 归档
- **级别**：`P2`
- **定位**：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L286)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L471)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L496)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L525)；[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L31-L35)、[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L45)、[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L98)；[2026-12-14-frontend-20k-bench.json](../m0/evidence/2026-12-14-frontend-20k-bench.json#L125-L134)
- **具体问题**：
  1. [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L471) 与 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L98) 将服务端「写 `91s`」与「读 `51.7s`」并称实测，实际 `91s` 是由 `batch_create(1000) = 4.56s` 线性推算 20 批所得。
  2. [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L496)/[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L525) 未明示 `bench20k_M0_03_1` 系「双列投影只读 2 万行」基准（`2.41 MB`），直接折算为每月 `1,600–2,500` 次「2 万行长任务」，高估了真实含写/删任务的月容量。
  3. 报告中引用的 3 项前端实测（全量 2 万行写入 `150.1s`、`getPersonalBaseToken()` 返回 `""`、新建 26/26 字段）在 `docs/m0/evidence/` 6 份 JSON 中无直接记录（`seed20k` 仅记了最后 1,000 行 `7269 ms`）；另 `M0-04③`（30 分钟切换）与 `M0-06`（26×26 矩阵）系官方文档推导/估算，非真机演练/全矩阵实测。
- **可执行改法**：
  1. [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L471) 与 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L98) 改为「实测 2 万行全量读 `51.7s` + 单批 `batch_create(1000)` `4.56s`（线性推算写 2 万行约 `91s`）」。
  2. [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L496)/[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L525) 明确注明 `bench20k` 为「双列投影只读 2 万行（`2.41 MB`）」基准，并补一句「真实含写/删的 2 万行长任务墙钟约 3–4 倍，月支撑次数按 2–3 倍保守折半估算（约 `600–1,000` 次/月）」。
  3. 在 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L6-L13) 如实注明该 3 项前端探针系交互台日志记录（或按 `seed20k` 末批 1,000 行 `7.27s` 推算 2 万行 ≈ `145–150s`），并注明 `M0-04③`（备用切换演练）与 `M0-06`（全矩阵契约单测/集成测）在 M0.8/M1 补齐真机实测。

#### `P2-4` ｜ Q7/Q22 截止时间与 §14 冲突，且 4 份文档滞留多处「待 M0 验证/核实」过时时态
- **级别**：`P2`
- **定位**：
  - 截止时间冲突：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L792)（Q7）、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L807)（Q22）
  - 过时待验证表述：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L507)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L509)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L606)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L759)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L768)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L776-L777)；[PROJECT-CLAUDE.md](../CLAUDE.md#L64)；[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L15)、[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L21)、[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L54)、[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L60)；[rebuild-spec-frontend-plugins.md](../rebuild-spec-frontend-plugins.md#L7)、[rebuild-spec-frontend-plugins.md](../rebuild-spec-frontend-plugins.md#L149)
- **具体问题**：
  1. §14（L702/L704）与 §14.1（L712）已放行 M0 并将 M0-20（Q22）与 M0-22（Q7）移至「进 M0.8 前」，但 §16 表格 Q7/Q22 截止列仍写 **`M0 结束前`**。
  2. 多处生效正文仍把已完成项写成未验证（例如 [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L759)「大容量表的读取、免授权码、归属识别等未验证」、L768「灰度（M0-12 核实平台支不支持）」、L606「飞书接口限频待核实」、L507/L509「M0-03 必须在免费档上实测」、L777「M0-10 验证」、[PROJECT-CLAUDE.md](../CLAUDE.md#L64)「在 M0 核实」及两份规格书的「技术方案阶段验证/在 M0-12 核实」）。
- **可执行改法**：将 Q7、Q22 截止列统一改为 `进 M0.8 前`；逐处将上述过时将来时改写为对应 M0 已验证结论（如 L759 改为已通过 M0-01/02/05、剩余外推 5 万～200 万行与提审实检；L768 改为「M0-12 已核实无按比例灰度，改用 M1 企业可见内测 2 周兜底」；L606 同步官方 QPS 20/10/50 实核结论；两份规格书与 `CLAUDE.md` 同步改为「已由 M0-02/06/12 核实」）。

---

### P3：2 条（优化打磨，可顺手修净或带入 M0.5a / M0.8）

#### `P3-1` ｜ M0 23 项计数双计及 3 处次要文档计数/版本号小笔误
- **级别**：`P3`
- **定位**：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L712)；[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L22)、[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L59-L63)；[m0-external-facts-20261214.md](../m0/m0-external-facts-20261214.md#L87)；[user-group-scan-20261211.md](../user-group-scan-20261211.md#L164)
- **具体问题**：① [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L712) 写「3 项必过 + 15 项通过 + 4 项走退路（M0-01③、M0-04①、M0-11、M0-13）+ 2 项项目方查证」加总为 24（双计 `M0-01` 且漏列同样走降级退路的 `M0-05②`），[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L22) 写「3 项走退路」但括号列了 4 项；② [m0-external-facts-20261214.md](../m0/m0-external-facts-20261214.md#L87) 写「首列仅支持 8 种类型」但仅列 7 种（漏第 8 种）；③ [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L59-L63) 写「将 26 种字段分为 3 类」但仅列 1/2 两编号；④ [user-group-scan-20261211.md](../user-group-scan-20261211.md#L164) 仍标 `现为 v2.9`。
- **可执行改法**：按 23 项无重复拆分重写统计句（3 项必过主线中 M0-01①②/M0-02/M0-03 通过、M0-01③ 走退路；18 项常规项中 14 项直接通过、4 项走退路/拍板调整 M0-04①/M0-05②/M0-11/M0-13；2 项项目方待查证 M0-20/M0-22，共 3+18+2=23 项）；核补首列第 8 种类型（或核实官方数量改为 7 种）；补齐 26 种字段分类编号并同步调研纪要版本号至 `v2.10`。

#### `P3-2` ｜ M0.5a D-2 交互态细化、Workflows 实验参数防回退与内部租户域脱敏建议
- **级别**：`P3`
- **定位**：[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L497)、[PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L703)；[m0-external-facts-20261214.md](../m0/m0-external-facts-20261214.md#L33-L35)、[m0-external-facts-20261214.md](../m0/m0-external-facts-20261214.md#L94)；[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L42)、[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L52)
- **具体问题**：① [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md#L703)（M0.5a）未随 M0-01③ 定案把 D-2「首次输入授权码验权签发态 / 一键重置全部凭据态 / 授权码失效待刷新态」显式写入原型页面清单；② `experimental_retention: 0` 官方明示属实验选项未来可能更名失效，且 `error codes` 会进入非加密、非锁区的 Vercel 可观测元数据（[m0-external-facts-20261214.md](../m0/m0-external-facts-20261214.md#L33-L35)）；③ M0 报告与摘录出现公司自有飞书租户子域 `wcnf30iu3pin.feishu.cn`（非凭据，若对外流转建议脱敏）。
- **可执行改法**：在 M0.5a 清单补入上述 D-2 三类交互态；在 §9 L497 补一句「M0.8 锁定 `workflow` 次版本并在 CI/集成测试断言 `RunExpiredError` 防止实验参数失效，且 step 抛出 `FatalError`/错误码严禁携带表名、字段名或记录片段」；如需外发 M0 报告，将 `wcnf30iu3pin.feishu.cn/base/developer` 替换为通用入口 `feishu.feishu.cn/base/developer`。

---

## 4. 未覆盖或跳过说明

- **已通读并交叉核对的文件（全部位于工作区 `/tmp/fsg-review-v210` 内）**：
  - [AGENTS.md](../../scripts/review/build_review_workspace.py)（全文）
  - [check-prd/SKILL.md](~/.claude/skills/check-prd/SKILL.md)（全文）
  - [CHANGELOG.md](../../CHANGELOG.md)（全文，416 行）
  - [PRD.md](2026-12-14-prd-v2.10-reviewed-snapshot.md)（v2.10 全文，847 行）
  - [PROJECT-CLAUDE.md](../CLAUDE.md)（全文，105 行）
  - [docs/m0/m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md)（全文，111 行）
  - [docs/m0/m0-external-facts-20261214.md](../m0/m0-external-facts-20261214.md)（全文，118 行）
  - `docs/m0/evidence/` 全部 6 份原始实测 JSON：[2026-12-14-frontend-20k-bench.json](../m0/evidence/2026-12-14-frontend-20k-bench.json)、[2026-12-14-frontend-parent-child.json](../m0/evidence/2026-12-14-frontend-parent-child.json)、[server-api-probe-latest.json](../m0/evidence/server-api-probe-latest.json)、[server-api-probe-2-latest.json](../m0/evidence/server-api-probe-2-latest.json)、[2026-12-14-server-pc-and-batch1000.json](../m0/evidence/2026-12-14-server-pc-and-batch1000.json)、[2026-12-14-vercel-hkg1-workflow-bench.json](../m0/evidence/2026-12-14-vercel-hkg1-workflow-bench.json)（均全文）
  - [docs/rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md)（全文，89 行）
  - [docs/rebuild-spec-frontend-plugins.md](../rebuild-spec-frontend-plugins.md)（全文，154 行）
  - [docs/m1-market-and-retest-20261214.md](../m1-market-and-retest-20261214.md)（全文，87 行）
  - [docs/reviews/2026-12-14-antigravity-gemini-4-neon-review-prd-v2.9.md](2026-12-14-antigravity-gemini-4-neon-review-prd-v2.9.md)（全文，112 行）
  - [external-facts.md](2026-12-14-review-prd-v2.10-external-facts.md)（全文，552 行）
  - [docs/user-group-scan-20261211.md](../user-group-scan-20261211.md)（L140–204 核对版本号与历史口径）与 [docs/manual-merge-plugin.txt](../manual-merge-plugin.txt)（L1–300 核对 §5.1–5.2 异步 `webhook_url` 原版定义）
- **按任务边界跳过的文件**：`docs/reviews/2026-12-14-prd-v2.9-reviewed-snapshot.md`、`docs/live-test-20260903.md`、`docs/manual-split-rows.txt`、`docs/manual-split-to-table.txt`、`evidence-index.md`、`check-prd/references/` 与 `docs/manual-merge-plugin.txt` 后半部分（均属前七轮已审查通过且本次增量复核未要求重读的历史基线材料）。
- **工具边界遵守情况**：全程仅调用 `read_file` 读取工作区根目录以内文件；**0 次终端命令、0 次创建/修改/删除文件、0 次越界读取、0 次工具调用被拒**。
