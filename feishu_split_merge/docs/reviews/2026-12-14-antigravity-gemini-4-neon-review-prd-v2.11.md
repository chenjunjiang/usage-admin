# 第九轮独立评审报告（PRD v2.11 定点清零复核，归档说明）

- **评审时间**：2026-12-14
- **评审模型**：本机 Antigravity CLI（`gemini-4-neon-xhigh`，`--mode plan --sandbox`）
- **被评审版本**：`PRD.md` v2.11（第八轮 9 项处置后的定点清零复核），快照存档见 [2026-12-14-prd-v2.11-reviewed-snapshot.md](2026-12-14-prd-v2.11-reviewed-snapshot.md)
- **配套材料**：[提示词](../../scripts/review/prompt-v2.11-clearance.md)、[证据对照表](2026-12-14-review-prd-v2.11-evidence-index.md)、[外部事实原文摘录](2026-12-14-review-prd-v2.11-external-facts.md)、[第八轮报告](2026-12-14-antigravity-gemini-4-neon-review-prd-v2.10.md) 与 [v2.10 快照](2026-12-14-prd-v2.10-reviewed-snapshot.md)
- **完整性核对**：只读工作区 `/tmp/fsg-review-v211`（42 个文件）评审前后 sha256 逐一核对，0 改动、0 新增、0 删除；全程 0 次终端命令、0 次工具被拒。
- **门禁结论**：**需修复后复核**（**0 P0 / 1 P1 / 2 P2 / 2 P3**）。第八轮 9 项中 8 项彻底清零；P1-1 判为「部分落地」——v2.11 新引入的「80% 仅停新长任务、95% 才拒收全部执行类请求」与同段承诺的「滚动 30 天 80% 硬帽、预留 ≥ 20%」自相矛盾。起草方核实成立：该矛盾确系 v2.11 修补时新引入，于 v2.12 把两道熔断线整体收进 80% 硬帽之内，并同轮修净 2 个 P2、2 个 P3，随后执行第十轮定点复核。
- **存档处理**：仅由 `archive_review.py` 改写指向临时工作区的文件链接为仓库相对路径，未改写评审方正文一字。

---

---

# PRD v2.11 定点清零复核报告（第九轮）

## 1. 审查结论摘要

**需修复后复核** ｜ 发现计数：**P0：0 条 ｜ P1：1 条 ｜ P2：2 条 ｜ P3：2 条**（第八轮遗留 9 项中有 **8 项已彻底清零**，但 **P1-1 属部分落地**——v2.11 新引入的「80% 仅停新长任务、95% 才拒收全部执行类请求」与自身「滚动 30 天 80% 硬帽、为同团队既有 4 服务预留 ≥ 20% 余量」直接自相矛盾，短/中任务仍可能在非工作日打穿团队 100% 额度引发连带停服；将两段熔断线收进 80% 硬帽内即可一次性清零放行 M0.5a，无需重跑 M0 或重开已定决策）。

---

## 2. 第八轮 9 项逐条清零核验表

| 原编号 | 原问题摘要 | 判定 | v2.11 精确落地位置与核验说明 |
|---|---|---|---|
| **P1-1** | Hobby 同团队共置全服总闸倒挂（`日长任务 ≤ 800`）与共置/值守/策略三处盲区 | **部分落地** | **已落地部分**：[PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L208)、[L233](2026-12-14-prd-v2.11-reviewed-snapshot.md#L233)、[L272](2026-12-14-prd-v2.11-reviewed-snapshot.md#L272)、[L456](2026-12-14-prd-v2.11-reviewed-snapshot.md#L456)、[L460](2026-12-14-prd-v2.11-reviewed-snapshot.md#L460)、[L496](2026-12-14-prd-v2.11-reviewed-snapshot.md#L496)、[L509](2026-12-14-prd-v2.11-reviewed-snapshot.md#L509)、[L519](2026-12-14-prd-v2.11-reviewed-snapshot.md#L519)、[L526](2026-12-14-prd-v2.11-reviewed-snapshot.md#L526)、[L600](2026-12-14-prd-v2.11-reviewed-snapshot.md#L600)、[L696](2026-12-14-prd-v2.11-reviewed-snapshot.md#L696)、[L764-L765](2026-12-14-prd-v2.11-reviewed-snapshot.md#L764-L765)、[L771](2026-12-14-prd-v2.11-reviewed-snapshot.md#L771)、[L814](2026-12-14-prd-v2.11-reviewed-snapshot.md#L814)、[L830](2026-12-14-prd-v2.11-reviewed-snapshot.md#L830) 及 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L37)、[L92-L103](../m0/m0-feasibility-report-20261214.md#L92-L103) 全部数值完全一致。<br>**数学核对**：① 只读基准 Active CPU `14,400s / (5–8s) = 1,800–2,880`（记 `1,800–2,800`）、Events `50,000 / (20–30) = 1,667–2,500`（记 `1,600–2,500`）；② 真实含写/删墙钟 `143s–196s`（`2.9–4.0×` 只读 `49s`），保守 `2–3×` 折算 `600–1,000 次/月`（5 万行 `20s` Active CPU = `720 次/月`），折 80% 余量后 `480–800 次/月`（日均 `16–27 次`），日长任务总闸取 `≤ 25 次/天`（并发 `≤ 5`、单归属日 `≤ 10` / 每小时 `≤ 4`）作为单日突刺防线，自洽；③ 明确了切 Pro 为常规扩容正选（届时可评估单建独立 Pro 团队）、保护性熔断仅作切 Pro 前短时止血（不违背「不为成本收紧限额」）、30 分钟切香港主机仅作账号/平台受限应急。<br>**未清零缺陷**：新补的「**95% 拒收全部执行类请求**」与「**滚动 30 天估算消耗硬帽 = 团队月额度 80%（预留 ≥ 20% 给同团队既有 4 服务）**」直接自相矛盾，短/中任务（如 ≤ 5,000 行合并或按记录拆分）在 80% 停长任务后可继续跑到 95%，叠加既有 4 服务 4%–10% 基线与估算漂移，**仍可打穿 100% 团队月额度触发连带暂停**（详见下方新发现 `P1-1`）。 |
| **P1-2** | §9 数据驻留漏列 Upstash Redis、未定 R2 区域与非保证性质、清单漏同步 R2 主动 `DeleteObject`、M0-20/Q22 评估范围 | **已彻底清零** | [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L499)、[L501](2026-12-14-prd-v2.11-reviewed-snapshot.md#L501)、[L510](2026-12-14-prd-v2.11-reviewed-snapshot.md#L510)、[L535-L536](2026-12-14-prd-v2.11-reviewed-snapshot.md#L535-L536)、[L544](2026-12-14-prd-v2.11-reviewed-snapshot.md#L544)、[L548](2026-12-14-prd-v2.11-reviewed-snapshot.md#L548)、[L550](2026-12-14-prd-v2.11-reviewed-snapshot.md#L550)、[L674](2026-12-14-prd-v2.11-reviewed-snapshot.md#L674)、[L736](2026-12-14-prd-v2.11-reviewed-snapshot.md#L736)（M0-20）、[L778](2026-12-14-prd-v2.11-reviewed-snapshot.md#L778)、[L808](2026-12-14-prd-v2.11-reviewed-snapshot.md#L808)（Q22）及 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L44)、[L54](../m0/m0-feasibility-report-20261214.md#L54)、[m0-external-facts-20261214.md](../m0/m0-external-facts-20261214.md#L117-L118)、[PROJECT-CLAUDE.md](../CLAUDE.md#L15)、[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L78)、[L85](../rebuild-spec-merge-plugin.md#L85) 均已完整锁定四节点区域（Vercel `hkg1` + Neon `aws-ap-southeast-1` + Upstash Redis `ap-southeast-1` + R2 `APAC` Location Hint），且如实转述 R2 官方「尽力而为、非保证、仅同名桶首次创建生效、对外只写亚太区域提示不断言具体国家/地区」原文；清单、保留期、对外说明与 §12 全部同步 R2 主动 `DeleteObject` + 下载强校验 + 1 天生命周期兜底；M0-20 与 Q22 完整覆盖四节点及 Vercel 不锁区可观测元数据边界。（另就 R2 无人下载时如何触发主动删除提了 1 条工程细化建议 `P2-2`。） |
| **P1-3** | 异步回调 `webhook_url` 同级防线与 D-6 `pathname` 严格正则；评估官方白名单是否误伤原版手册 5.1 节合法用法 | **已彻底清零** | [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L300)、[L330](2026-12-14-prd-v2.11-reviewed-snapshot.md#L330)、[L377](2026-12-14-prd-v2.11-reviewed-snapshot.md#L377)、[L430](2026-12-14-prd-v2.11-reviewed-snapshot.md#L430)、[L474](2026-12-14-prd-v2.11-reviewed-snapshot.md#L474)、[L499](2026-12-14-prd-v2.11-reviewed-snapshot.md#L499)、[L541](2026-12-14-prd-v2.11-reviewed-snapshot.md#L541)、[L544](2026-12-14-prd-v2.11-reviewed-snapshot.md#L544)、[L674](2026-12-14-prd-v2.11-reviewed-snapshot.md#L674)、[L704](2026-12-14-prd-v2.11-reviewed-snapshot.md#L704)、[L766](2026-12-14-prd-v2.11-reviewed-snapshot.md#L766) 与 [rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L85) 全部同步无遗漏入口：D-6 已采用标准 `URL` 解析 + 严格单段正则 `^/open-apis/bot/v2/hook/[A-Za-z0-9_-]+$`（同时阻断 `..` 与 `%2e%2e` 编码绕过）+ 禁重定向；异步 `webhook_url` 纳入同级标准 URL 解析、HTTPS 官方白名单、DNS 解析后封禁内网/回环/链路本地/云元数据 IP、禁重定向、JSON 导出强剔除与 Upstash 短 TTL 加密销毁。<br>**对原版手册 5.1 节合法用法的评估**：对照 [manual-merge-plugin.txt](../manual-merge-plugin.txt#L269-L294)，5.1 节的标准用法正是飞书多维表格「通过 webhook 触发的自动化流程」（写入表格或通知个人），并非任意第三方外站。因此限定飞书/Lark 官方自动化 Webhook 触发端点**不会误伤 5.1 节合法用法**；将精确域名与路径形态留到 M0.8 用真实触发器实核后写死（并叠加明确拒收回执与 D-2「最近的执行」兜底）**处置稳妥**（注意 M0.8 核对须覆盖企业租户子域 `*.feishu.cn` / `*.larkoffice.com` / `*.larksuite.com` 及飞书集成平台触发器形态，另见针对原版查询参数泄露日志的 `P2-1`）。 |
| **P2-1** | 部署方式矛盾（`api/` `@vercel/node` 旧表述） | **已彻底清零** | [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L493) 与 [PROJECT-CLAUDE.md](../CLAUDE.md#L85) 均已改写为「托管平台与 `snapdiff.app` 专属 CNAME 域名绑定沿用 `../qr-render-api`，但服务框架全面采用 Hono + Nitro + `workflow >= 5.0.0`（不再采用单文件 `api/` `@vercel/node` 形态）」，与 [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L483)、[L497](2026-12-14-prd-v2.11-reviewed-snapshot.md#L497)、[L683](2026-12-14-prd-v2.11-reviewed-snapshot.md#L683) 及 [PROJECT-CLAUDE.md](../CLAUDE.md#L15) 完全一致（仅 [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L489) 保留对既有 `qr-render-api` 结构差异的对比描述，属正当用法）。 |
| **P2-2** | 三类跨章旧口径（D-2「SDK 验签」、§12「推送接收人」、全文「单租户/同一租户/租户配额」） | **已彻底清零** | 逐文全量核验确认三类旧口径均已清净：① **D-2**：[PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L398)（§6）、[L839](2026-12-14-prd-v2.11-reviewed-snapshot.md#L839)（术语表）已删「SDK 验签」，统一为有效授权码当场验表权（仅 §14.1 [L717](2026-12-14-prd-v2.11-reviewed-snapshot.md#L717) 历史交办表依 [L713](2026-12-14-prd-v2.11-reviewed-snapshot.md#L713) 声明保留原定义）；② **D-6**：[PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L674)（§12 第 5 条）已改为「授权码、异步回调 `webhook_url` 与 D-6 群机器人 Webhook URL」，[L289](2026-12-14-prd-v2.11-reviewed-snapshot.md#L289)、[L695](2026-12-14-prd-v2.11-reviewed-snapshot.md#L695) 均已同步退路称谓；③ **归属粒度**：[PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L208)、[L325](2026-12-14-prd-v2.11-reviewed-snapshot.md#L325)、[L456](2026-12-14-prd-v2.11-reviewed-snapshot.md#L456)、[L540](2026-12-14-prd-v2.11-reviewed-snapshot.md#L540)、[L591-L592](2026-12-14-prd-v2.11-reviewed-snapshot.md#L591-L592)、[L601](2026-12-14-prd-v2.11-reviewed-snapshot.md#L601)、[L764](2026-12-14-prd-v2.11-reviewed-snapshot.md#L764)、[L766](2026-12-14-prd-v2.11-reviewed-snapshot.md#L766)、[L779](2026-12-14-prd-v2.11-reviewed-snapshot.md#L779)、[L830](2026-12-14-prd-v2.11-reviewed-snapshot.md#L830) 及 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L92-L95) 全部统一为「单归属（目标多维表格 `app_token`）/ 归属配额」，其余出现「租户」处均为飞书平台跨租户/企业租户市场等正当语义。 |
| **P2-3** | 实测与推算口径（写 2 万行 `91s`、`bench20k` 双列只读、3 项交互台日志与 M0-04③/M0-06 边界） | **已彻底清零** | ① [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L472) 与 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L52)、[L102](../m0/m0-feasibility-report-20261214.md#L102) 均已改写为「实测 2 万行全量读 `51.7s` + 单批 `batch_create(1000)` `4.56s`（线性推算写 2 万行约 `91s`）」；② [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L497)、[L526](2026-12-14-prd-v2.11-reviewed-snapshot.md#L526) 与 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L13)、[L37](../m0/m0-feasibility-report-20261214.md#L37) 均明示 `bench20k` 为「双列投影只读 2 万行（`2.41 MB`）」基准并补真实含写/删月容量保守折算 `600–1,000 次/月`；③ [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L14-L17) 增设「证据边界说明」，如实区分 6 份 JSON、3 项浏览器交互台日志（含 [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L287) 同步标注末批 `7.27s` 落盘）与 `M0-04③`（文档评估、M0.8/M1 补演练）/`M0-06`（官方文档编制、M1 补契约与集成测）。 |
| **P2-4** | Q7/Q22 截止列与 4 份文档中「待 M0 验证/核实」过时时态 | **已彻底清零** | 第八轮明确指出的全部 15 处均已修净：① [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L793)（Q7）与 [L808](2026-12-14-prd-v2.11-reviewed-snapshot.md#L808)（Q22）截止列统一改为 `进 M0.8 前`；② [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L508)、[L510](2026-12-14-prd-v2.11-reviewed-snapshot.md#L510)、[L607](2026-12-14-prd-v2.11-reviewed-snapshot.md#L607)、[L760](2026-12-14-prd-v2.11-reviewed-snapshot.md#L760)、[L769](2026-12-14-prd-v2.11-reviewed-snapshot.md#L769)、[L777-L778](2026-12-14-prd-v2.11-reviewed-snapshot.md#L777-L778)、[PROJECT-CLAUDE.md](../CLAUDE.md#L64)、[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L15)、[L21](../rebuild-spec-merge-plugin.md#L21)、[L54](../rebuild-spec-merge-plugin.md#L54)、[L60](../rebuild-spec-merge-plugin.md#L60) 与 [rebuild-spec-frontend-plugins.md](../rebuild-spec-frontend-plugins.md#L7)、[L149](../rebuild-spec-frontend-plugins.md#L149) 全部改写为已核实结论。（正文其他历史段落少量未点名的 M0 将来时措辞另归入 `P3-1` 顺手润色。） |
| **P3-1** | 23 项无重复计数、官方首列 7 种、26 字段分类编号、调研纪要版本号 | **已彻底清零** | ① [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L713) 与 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L21-L27) 均按 `3 + 18（14 直接通过 + 4 走退路/调整）+ 2 = 23` 逐号核对无重无漏；② [m0-external-facts-20261214.md](../m0/m0-external-facts-20261214.md#L87) 与 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L49) 已凭官方错误码 `1254012` 原文实锤更正为 **7 种**（`1/2/5/13/15/20/22`）；③ [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L63-L67) 改为「2 大类：1. 只读 7 类 + 2. 可写 19 类」（`7 + 19 = 26`）；④ [user-group-scan-20261211.md](../user-group-scan-20261211.md#L164) 版本号已同步为 `v2.11`。 |
| **P3-2** | M0.5a 补 D-2 三交互态、Workflows 实验参数 CI 断言与错误脱敏、租户子域脱敏 | **已彻底清零** | ① [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L704)（M0.5a）已补齐「首次输入授权码验权签发态、多凭据并存与一键重置全部凭据态、授权码失效待刷新态」；② [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L498) 与 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L37) 已补锁定 `workflow` 次版本、CI/集成测断言 `RunExpiredError` 以及 `FatalError`/错误码严禁携业务字段；③ [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L46)、[L56](../m0/m0-feasibility-report-20261214.md#L56) 与 [m0-external-facts-20261214.md](../m0/m0-external-facts-20261214.md#L94) 均已脱敏为通用入口 `feishu.feishu.cn/base/developer`。（仅 [CHANGELOG.md](../../CHANGELOG.md#L19) 记录脱敏动作时顺手回写了原域名，归入 `P3-2`。） |

---

## 3. 新改入内容对抗复核与新发现问题清单

### 四项对抗复核核对结论速览

1. **数值与阈值自洽**：① `95%` 执行类全熔断在 [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L233)、[L496](2026-12-14-prd-v2.11-reviewed-snapshot.md#L496) 与 [m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L103) 均明确写明「查询、终止与使用统计上报不受影响」，表述一致；② **但发现 1 项 P1 级逻辑与数值倒挂**（`80%` 硬帽 vs `95%` 全熔断，见下方 `P1-1`）。
2. **不违背项目方既定决策**：**通过**。Hobby 总闸下调与保护性熔断均严格限定为「防连带暂停既有 4 服务的工程止血，切 Pro 后立即解除」而非「为成本收紧限额」；「切 Pro 时可评估为本项目单建独立 Pro 团队」在 [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L496)、[L519](2026-12-14-prd-v2.11-reviewed-snapshot.md#L519) 准确对应 Vercel 官方原文 `Each account is limited to one team on the Hobby plan`（[m0-external-facts-20261214.md](../m0/m0-external-facts-20261214.md#L12)），并明示「团队数量与席位费用按 Vercel 当期规则届时核实、由项目方切 Pro 时定」，未重开 Q28；5 插件 + D-1～D-6 进 v1、不依赖原作者、域名 `split-merge.snapdiff.app`、Hobby 起步等既定决策全部原样保留。
3. **新增「墨格」五名决策行**：**通过**。[PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L276) 拟定五名（墨格多表汇总 / 墨格文本分列 / 墨格字段拆行 / 墨格跨表拆行 / 墨格批量清理），与 [Q19](2026-12-14-prd-v2.11-reviewed-snapshot.md#L805)、[Q23](2026-12-14-prd-v2.11-reviewed-snapshot.md#L809)、[§1](2026-12-14-prd-v2.11-reviewed-snapshot.md#L38)、[§11](2026-12-14-prd-v2.11-reviewed-snapshot.md#L660) 及 [M2](2026-12-14-prd-v2.11-reviewed-snapshot.md#L707) 搜索词覆盖要求一致，且明文写明「名称查重与平台命名规范在公开提审时按流程处理（Q23，不事前核实）」，未重新引入事前查重。
4. **安全表述闭环与新绕过面**：D-6 正则与两类 Webhook URL 的导出剔除、Upstash 加密暂存整体闭环，老用户只换请求地址的兼容落点清晰（留 M0.8 实核触发器形态并写死白名单）；检出 2 项中等级别工程细节缺口（原版 `webhook_url` 查询参数日志泄露风险 `P2-1`、R2 无人下载时主动 `DeleteObject` 唤醒机制缺口 `P2-2`）。

---

### P0：0 条

无。

---

### P1：1 条（须修净后复核放行 M0.5a）

#### `P1-1` ｜ Hobby 档「滚动 30 天 80% 硬帽（预留 ≥ 20%）」与「80% 仅停新长任务、95% 才拒收全部执行类请求」自相矛盾，短/中任务仍可打穿同团队月额度触发连带暂停
- **级别**：`P1`
- **定位**：[PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L233)（§4.4）、[L456](2026-12-14-prd-v2.11-reviewed-snapshot.md#L456) & [L460](2026-12-14-prd-v2.11-reviewed-snapshot.md#L460)（§8）、[L496](2026-12-14-prd-v2.11-reviewed-snapshot.md#L496) & [L509](2026-12-14-prd-v2.11-reviewed-snapshot.md#L509) & [L526](2026-12-14-prd-v2.11-reviewed-snapshot.md#L526) & [L607](2026-12-14-prd-v2.11-reviewed-snapshot.md#L607)（§9）、[L696](2026-12-14-prd-v2.11-reviewed-snapshot.md#L696)（§13 H6）、[L765](2026-12-14-prd-v2.11-reviewed-snapshot.md#L765) & [L771](2026-12-14-prd-v2.11-reviewed-snapshot.md#L771)（§15）、[L814](2026-12-14-prd-v2.11-reviewed-snapshot.md#L814)（Q28）；[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L96)、[L103](../m0/m0-feasibility-report-20261214.md#L103)；[PROJECT-CLAUDE.md](../CLAUDE.md#L63)；[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L78)
- **具体问题**：
  1. **直接自相矛盾**：§8（L456）、§9（L496）、§15（L771）与 M0 报告（L96）均承诺「为同团队既有 4 个线上服务预留 **≥ 20%** 平台月额度安全余量，将本项目滚动 30 天估算消耗硬帽锁在团队月额度的 **80%**」；但同段紧接着规定「**以团队月额度为分母、按本项目自有计量滚动 30 天估算消耗计**，达 **80%** 仅拒收新长任务，攀升至 **95%** 才拒收全部执行类请求」。一旦长任务在 80% 被停，短/中任务（≤ 5,000 行合并、按记录触发的拆分自动化、单条合并等）仍可继续消耗至团队额度的 **95%**，直接击穿「80% 硬帽」，同团队预留余量从 ≥ 20% 骤缩为 **5%**。
  2. **仍可真实打穿 100% 团队月额度连带停服**：§9（L526、L607）自身测算已证明短/中任务（240 次/天 × 5,000 行 ≈ 7,200 次/月）单独即可消耗 **3–4 小时 Active CPU（占团队月额度 75%–100%）**，且全服总闸对短/中任务未设日次数上限。叠加：① 上线前既有 4 服务实测已占 **~4%** Active CPU，且 §9（L496）允许其波动至 **10%** 才在每周巡检时手动调低硬帽——仅 `95% + (4%～10%)` 即达 **`99%–105%`**；② Hobby 档无按次平台账单，自有本地估算存在固有误差；③ 80% 前已受理的在途长任务（并发 ≤ 5）仍会跑完；④ 95% 以上豁免的查询/终止/统计接口仍持续消耗调用与 CPU。非工作日短/中任务突增时，极易在触发 95% 前就打穿团队 100% 额度，触发 `503 DEPLOYMENT_PAUSED` 连带停服 4 个既有线上服务。
  3. **多维度触发口径与每周基线联动未写闭环**：未明示滚动 30 天占比按 5 项 Hobby 平台月额度（Active CPU 4h、Provisioned Memory 360 GB-hr、Invocations 100 万、Workflow Events 5 万、Data Written 1 GB）中**占比最高者（`max`）**触发；且 L496 仅写其余服务超 10% 时「下调本服务硬帽」，未同步写明按公式联动下调两道熔断线。
- **可执行改法**：
  1. **将两道保护性自动熔断整体收进 80% 硬帽之内**，彻底消除自相矛盾并真正保住 ≥ 20% 团队安全余量：
     - 建议改为：**50%** 黄色预警 → **65%（或 70%）** 红色预警（触发正选切 Pro）→ **75%** 一级保护性熔断（拒收本项目新长任务，为在途长任务留足排空窗口）→ **80%** 二级保护性熔断即真正硬帽（拒收本项目全部执行类请求；查询与终止不受影响，使用统计上报在 80% 熔断期间同步降级为直接丢弃/免入库以零额外消耗）。
     - 如此，80% 硬帽之外稳定留出 **≥ 20%** 总余量（覆盖既有 4 服务 4%–10% 占用 + 10% 本地估算误差/在途排空/查询终止缓冲）。
  2. 在 §8（L456）与 §9（L496）补明两句计算契约：① 滚动 30 天估算占比取 5 项 Hobby 月额度中**占比最高的一项（`max`）**；② 每周人工核对平台团队用量总览页，若同团队其余 4 服务实际占比 `X% > 10%`，按 `硬帽 = max(0, 100% - X% - 10% 安全缓冲)` 同步下移二级硬帽与一级熔断线（保持至少 5% 间隔）。
  3. 同步更新上述 4 份文档全部对应位置（[PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L233)、[L272](2026-12-14-prd-v2.11-reviewed-snapshot.md#L272)、[L456](2026-12-14-prd-v2.11-reviewed-snapshot.md#L456)、[L460](2026-12-14-prd-v2.11-reviewed-snapshot.md#L460)、[L496](2026-12-14-prd-v2.11-reviewed-snapshot.md#L496)、[L509](2026-12-14-prd-v2.11-reviewed-snapshot.md#L509)、[L696](2026-12-14-prd-v2.11-reviewed-snapshot.md#L696)、[L764-L765](2026-12-14-prd-v2.11-reviewed-snapshot.md#L764-L765)、[L771](2026-12-14-prd-v2.11-reviewed-snapshot.md#L771)、[L814](2026-12-14-prd-v2.11-reviewed-snapshot.md#L814)、[m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md#L96)、[L103](../m0/m0-feasibility-report-20261214.md#L103)、[PROJECT-CLAUDE.md](../CLAUDE.md#L63)、[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L78)）。

---

### P2：2 条（建议同轮一并修净）

#### `P2-1` ｜ 异步回调 `webhook_url` 升级为与授权码同级凭据后，未封闭原版查询参数泄露进平台访问/运行日志的侧信道
- **级别**：`P2`
- **定位**：[PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L330)（§5 D-6）、[L474](2026-12-14-prd-v2.11-reviewed-snapshot.md#L474)（§9 约束表）、[L498-L499](2026-12-14-prd-v2.11-reviewed-snapshot.md#L498-L499)（§9 Workflows 红线）；[manual-merge-plugin.txt](../manual-merge-plugin.txt#L283-L294)
- **具体问题**：v2.11 已将异步回调 `webhook_url` 界定为与 `PersonalBaseToken` 同级的敏感凭据，严禁进入 Workflows payload/metadata 及本地配置导出；但原版手册 5.2 节与 PRD L474 均将 `webhook_url` 放在 **HTTP URL 查询参数（Query String）** 中传递。若我方新版 v1 协议仍把 `webhook_url` 留在查询参数中，该触发密钥会直接进入 Vercel 非加密/非锁区的边缘访问日志与 Runtime Logs（削弱了 L498/L499 的隔离努力）。
- **可执行改法**：在 [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L474) 与 [L499](2026-12-14-prd-v2.11-reviewed-snapshot.md#L499) 补两句约束：① 我方 v1 新协议统一将异步回调 `webhook_url`（与 D-6 群机器人 Webhook URL）放在 **POST JSON 请求体**中传输，严禁放入 URL 查询参数；② 仅在兼容「老用户只换请求地址」的原版兼容入口接受查询参数 `webhook_url`，应用日志/报错/Neon 元数据严禁记录原始带参 URL，并在回执迁移提示中引导老用户切换 v1 参数协议。

#### `P2-2` ｜ R2 异步 SQL CSV「满 24 小时前主动 `DeleteObject`（不依赖每日 Cron）」缺无人下载时的 Serverless 触发机制与单次下载语义界定
- **级别**：`P2`
- **定位**：[PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L501)、[L510](2026-12-14-prd-v2.11-reviewed-snapshot.md#L510)、[L536](2026-12-14-prd-v2.11-reviewed-snapshot.md#L536)、[L548](2026-12-14-prd-v2.11-reviewed-snapshot.md#L548)（§9）；[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L85)
- **具体问题**：① L536 与 L548 承诺「满 24 小时前由服务端主动 `DeleteObject` 物理删除……不依赖免费档每日 Cron」，但在 Vercel Hobby Serverless 形态下，若用户导出 CSV 后**从未点击下载**，未说明由谁在满 24 小时前唤醒服务端执行 `DeleteObject`（仅靠每日 1 次 Cron 最长会延迟至 41–48 小时，仅靠 R2 生命周期同样可能 24–48 小时）；② 「下载后主动 `DeleteObject`」未明确是否即「一次性下载链接」（若流未传完或用户弱网中断重下即被删会造成下载失败体验问题）。
- **可执行改法**：在 [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L501)、[L536](2026-12-14-prd-v2.11-reviewed-snapshot.md#L536)、[L548](2026-12-14-prd-v2.11-reviewed-snapshot.md#L548) 补明两句交 M0.8 落地：① 未被下载的文件由 Workflows 延迟清理步骤（如 `sleep('24h')` 到点执行 `DeleteObject`，挂起零计算、仅 2 Events）或请求路径顺带扫描已过期记录触发主动 `DeleteObject`，外加 R2 1 天生命周期规则兜底；② 明确下载链接策略（例如仅在响应流完整结束后主动 `DeleteObject` 并在回执注明「单次下载后即焚」，或允许 24 小时内重复下载、统一由到点延迟任务主动 `DeleteObject` 物理删除）。

---

### P3：2 条（顺手润色或带入 M0.8）

#### `P3-1` ｜ 若干非第八轮点名处残留 M0 过时将来时与 2 处配套文档轻微措辞偏差
- **级别**：`P3`
- **定位**：[PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L302)、[L304](2026-12-14-prd-v2.11-reviewed-snapshot.md#L304)、[L319](2026-12-14-prd-v2.11-reviewed-snapshot.md#L319)、[L328-L329](2026-12-14-prd-v2.11-reviewed-snapshot.md#L328-L329)、[L349](2026-12-14-prd-v2.11-reviewed-snapshot.md#L349)、[L425](2026-12-14-prd-v2.11-reviewed-snapshot.md#L425)、[L507](2026-12-14-prd-v2.11-reviewed-snapshot.md#L507)、[L681](2026-12-14-prd-v2.11-reviewed-snapshot.md#L681)；[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L78)；[PROJECT-CLAUDE.md](../CLAUDE.md#L10)
- **具体问题**：① PRD 历史段落仍有少量「在 M0-06 对照官方文档并实测、产出一张表」「阈值由 M0-18 实测确定」「在 M0-16 验证」「在 M0-23 实测」「在 M0-04 一并验证设计」等未改成已完成态的措辞；② [rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L78) 写「届时可为本项目单建独立 Pro 团队」（较 PRD [L519](2026-12-14-prd-v2.11-reviewed-snapshot.md#L519) 少「评估」二字）；③ [PROJECT-CLAUDE.md](../CLAUDE.md#L10) 写五个新名称「已定」，而同文件 [L18](../CLAUDE.md#L18)/[L20](../CLAUDE.md#L20) 与 [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L848) 写「拟定并呈请原型阶段确认」。
- **可执行改法**：修 `P1-1` 时顺手将上述 M0 动词改为已完成态；合并规格书 L78 补「评估」；`PROJECT-CLAUDE.md` L10 改为「已拟定（原型评审时确认）」。

#### `P3-2` ｜ 3 处收口卫生与 M0.8/M3 衔接提示
- **级别**：`P3`
- **定位**：[CHANGELOG.md](../../CHANGELOG.md#L19)；[PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L330)、[L708](2026-12-14-prd-v2.11-reviewed-snapshot.md#L708)
- **具体问题**：① [CHANGELOG.md](../../CHANGELOG.md#L19) 在记录脱敏动作时又把原企业租户子域字面写了出来；② D-6 域名白名单（[PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md#L330)）仅列 `{open.feishu.cn, open.larksuite.com}`，未提及检查国际/新域 `open.larkoffice.com`，且异步 `webhook_url` 在 M0.8 核对时须确保覆盖企业租户子域（`*.feishu.cn` / `*.larkoffice.com` / `*.larksuite.com`）与飞书集成平台触发器形态；③ [M3](2026-12-14-prd-v2.11-reviewed-snapshot.md#L708) 上架第二批三插件（「墨格文本分列 / 墨格跨表拆行 / 墨格批量清理」）同样替换了原版功能词，可镜像 [M2](2026-12-14-prd-v2.11-reviewed-snapshot.md#L707) 补一句上架前核对副标题与简介搜索词覆盖。
- **可执行改法**：将 [CHANGELOG.md](../../CHANGELOG.md#L19) 原域名改为「企业自有飞书租户子域脱敏」；M0.8 白名单核对清单补入 `open.larkoffice.com` 与租户子域/飞书集成平台触发器；M3 补一句搜索词覆盖核对。

---

## 4. 未覆盖或跳过说明

- **跳过或被拒的工具调用**：无（全程严格遵守只读边界，0 次终端命令、0 次文件写入/修改、0 次工具被拒）。
- **已通读并交叉核验的工作区文件（全部位于 `/tmp/fsg-review-v211` 内）**：
  - [AGENTS.md](../../scripts/review/build_review_workspace.py)（全文）
  - [check-prd/SKILL.md](~/.claude/skills/check-prd/SKILL.md)（全文）
  - [CHANGELOG.md](../../CHANGELOG.md)（L1–L196，完整覆盖 v2.10→v2.11 及近四轮历史表）
  - [PRD.md](2026-12-14-prd-v2.11-reviewed-snapshot.md)（v2.11 全文，L1–L848）
  - [docs/m0/m0-feasibility-report-20261214.md](../m0/m0-feasibility-report-20261214.md)（全文，L1–L115）
  - [docs/m0/m0-external-facts-20261214.md](../m0/m0-external-facts-20261214.md)（全文，L1–L118）
  - [PROJECT-CLAUDE.md](../CLAUDE.md)（全文，L1–L105）
  - [docs/rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md)（全文，L1–L89）
  - [docs/rebuild-spec-frontend-plugins.md](../rebuild-spec-frontend-plugins.md)（全文，L1–L154）
  - [docs/user-group-scan-20261211.md](../user-group-scan-20261211.md)（全文，L1–L204）
  - [docs/m1-market-and-retest-20261214.md](../m1-market-and-retest-20261214.md)（全文，L1–L87）
  - [docs/manual-merge-plugin.txt](../manual-merge-plugin.txt)（L200–L380 核对 5.1/5.2 节、L580–L765 核对 6.8/7–11 节）与 [docs/manual-split-rows.txt](../manual-split-rows.txt)（全文，L1–L215）
  - [external-facts.md](2026-12-14-review-prd-v2.11-external-facts.md)（L1–L450，核对 Vercel 团队/Pro/Hobby/Workflows 原文）
  - [docs/reviews/2026-12-14-antigravity-gemini-4-neon-review-prd-v2.10.md](2026-12-14-antigravity-gemini-4-neon-review-prd-v2.10.md)（L1–L215，核对第八轮 9 项原判）与 [docs/reviews/2026-12-14-prd-v2.10-reviewed-snapshot.md](2026-12-14-prd-v2.10-reviewed-snapshot.md)（L265–L285 定点比对新增命名行）
- **依任务指引未重读部分**：`docs/m0/evidence/*.json`（第八轮已逐字段核实完毕、本轮无新跑压测）、`docs/manual-merge-plugin.txt` 第 1–4 节与 `docs/manual-split-to-table.txt`（旧基线未变动）。
