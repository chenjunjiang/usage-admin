# 第七轮独立评审报告（定点清零复核，归档说明）

- **评审时间**：2026-12-14
- **评审模型**：本机 Antigravity CLI（`gemini-4-neon-xhigh`，`--mode plan --sandbox`）
- **被评审版本**：`PRD.md` v2.9，快照存档见 [2026-12-14-prd-v2.9-reviewed-snapshot.md](2026-12-14-prd-v2.9-reviewed-snapshot.md)（sha256 `e8b5ef332ef0433ba8ea057b25d42b75e9d636015beccab89cad877fb4daa1ff`）
- **配套材料**：[提示词](2026-12-14-review-prd-v2.9-prompt.md)、[证据对照表](2026-12-14-review-prd-v2.9-evidence-index.md)、[外部事实原文摘录](2026-12-14-review-prd-v2.9-external-facts.md)
- **完整性核对**：只读工作区 `/tmp/fsg-review-v29`（33 个文件）评审前后 sha256 逐一核对，0 改动、0 新增、0 删除；仓库 `git diff` 哈希未变；全程 0 次终端命令、0 次工具被拒。
- **最终门禁结论**：**0 个 P0、0 个 P1，正式清零放行**（第六轮 1 P1 + 6 P2 + 4 P3 全部彻底落地；仅余 1 条归口 M0-02/M0-03/M0.8 的工程衔接建议 P2-1 与 2 条微末文字/契约建议 P3-1/P3-2，无需再开新一轮评审）。据此勾选 PRD 批准项、迁出开头历史修订/回填记录至独立 `CHANGELOG.md`，并正式放行进入 M0 可行性验证（§14.1 M0-01～M0-23）→ M0.5 原型。
- **存档处理**：仅将报告中指向临时工作区的文件链接改写为仓库相对路径，未改写评审方正文一字。

---

# 第七轮定点清零核对报告：PRD v2.9

> 评审范围：严格对照第六轮报告（[2026-12-14-antigravity-gemini-4-neon-review-prd-v2.8.md](2026-12-14-antigravity-gemini-4-neon-review-prd-v2.8.md)）遗留的 **1 个 P1 + 6 个 P2 + 4 个 P3**（共 11 项），逐条核验 [PRD.md](2026-12-14-prd-v2.9-reviewed-snapshot.md)（v2.9，共 1236 行）与 4 份关联文档的落地情况，并对本次新增改动做对抗复核。全程只读，未修改任何文件、未运行终端命令。

---

## 1. 逐条清零核验表

| 原编号 | 第六轮问题摘要 | 判定 | v2.9 与关联文档精确落地位置与核验说明 |
|---|---|---|---|
| **P1-1** | 「批量删除自动化模式」缺防误删故障安全红线、第 7 节状态机与 D-2 终止漏掉批量删除自动化、全篇 10 处漏同步 | **已彻底清零** | ① **四条自动化故障安全红线与反向验收**：[PRD.md L748](2026-12-14-prd-v2.9-reviewed-snapshot.md#L748) 已完整写死显式 `action_mode`、清列字段缺失整笔拒跑、视图失效整笔拒跑、整视图生成输表名确认 + 单次硬上限 + 超时/异常禁自动重试；[L750 ⑤](2026-12-14-prd-v2.9-reviewed-snapshot.md#L750) 补齐三类场景反向验收。<br>② **第 7 节状态机与 D-2 终止闭环**：[L803](2026-12-14-prd-v2.9-reviewed-snapshot.md#L803)（终止红线与确认框/回执红色残缺警示、禁自动重试）、[L804](2026-12-14-prd-v2.9-reviewed-snapshot.md#L804)（目标表写锁）、[L812](2026-12-14-prd-v2.9-reviewed-snapshot.md#L812)（批量删除异常行）、[L831](2026-12-14-prd-v2.9-reviewed-snapshot.md#L831)（状态机覆盖三类走服务端模式）均已闭合。<br>③ **全篇 10 处同步**：第 4.1 路径 E 与首次成功 [L540–549](2026-12-14-prd-v2.9-reviewed-snapshot.md#L540-L549)；第 4.2 异常表 [L562](2026-12-14-prd-v2.9-reviewed-snapshot.md#L562)、[L574–575](2026-12-14-prd-v2.9-reviewed-snapshot.md#L574-L575)；第 6 节权限 [L778](2026-12-14-prd-v2.9-reviewed-snapshot.md#L778)、[L780](2026-12-14-prd-v2.9-reviewed-snapshot.md#L780)、[L783](2026-12-14-prd-v2.9-reviewed-snapshot.md#L783)；第 8 节付费边界 [L840](2026-12-14-prd-v2.9-reviewed-snapshot.md#L840)；第 9 节授权与长任务表 [L858](2026-12-14-prd-v2.9-reviewed-snapshot.md#L858)、[L866](2026-12-14-prd-v2.9-reviewed-snapshot.md#L866)、[L989](2026-12-14-prd-v2.9-reviewed-snapshot.md#L989)；第 10 节北极星与 `params_generated` 埋点 [L1016](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1016)、[L1041](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1041)；第 12 节技术栈消除同段矛盾 [L1065](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1065)、[L1072](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1072)；M0.5c 补 D-2 页与配置导入导出 [L1093](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1093)；M0-07 补 `batch_split_rows`/`batch_delete_data` 兼容评估 [L1112](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1112)；第 15 节风险表 [L1161](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1161) 补全。（注：[L709](2026-12-14-prd-v2.9-reviewed-snapshot.md#L709)/[L762 ①](2026-12-14-prd-v2.9-reviewed-snapshot.md#L762) 未镜像红色确认句、[L750](2026-12-14-prd-v2.9-reviewed-snapshot.md#L750) 标题仍写「4 条」属微末文案残留，记入 P3-1，不构成逻辑缺口。） |
| **P2-1** | D-2 授权码失效联动「标为待刷新」语义含糊 | **已彻底清零** | [PRD.md L709](2026-12-14-prd-v2.9-reviewed-snapshot.md#L709)（D-2 ②③）与 [L781](2026-12-14-prd-v2.9-reviewed-snapshot.md#L781)（第 6 节）均已写死：授权码失效时自动吊销该表历史凭据并标「待刷新」，立即拒绝旧凭据查询/终止，须通过有效访问证明重新签发。 |
| **P2-2** | 老用户无溯源列首跑保护缺无界面自动化服务端兜底 | **已彻底清零** | [PRD.md L605](2026-12-14-prd-v2.9-reviewed-snapshot.md#L605)（第 4.4 节卡点四）、[L732 ④](2026-12-14-prd-v2.9-reviewed-snapshot.md#L732)（第 5 节增量拆分）及 [rebuild-spec-frontend-plugins.md L73](../rebuild-spec-frontend-plugins.md#L73) 均已分级写死：手动走预览与阻断式确认；无界面自动化服务端默认拒跑，回执指引确认排除历史已拆数据后带显式首跑确认标志（或经插件生成新参数）放行。 |
| **P2-3** | 增量拆分完整度机制 3 处细化缺口（字段定名、单字段 200 行上限、改待拆字段须删旧子行） | **已彻底清零** | ① 定名固定英文数字系统字段 `Source Split Index`：[PRD.md L685](2026-12-14-prd-v2.9-reviewed-snapshot.md#L685)、[L732 ①](2026-12-14-prd-v2.9-reviewed-snapshot.md#L732)、[rebuild-spec-frontend-plugins.md L73](../rebuild-spec-frontend-plugins.md#L73)；② 单条展开上限 200 行扩及单字段拆分：[PRD.md L710](2026-12-14-prd-v2.9-reviewed-snapshot.md#L710)、[L732 ②](2026-12-14-prd-v2.9-reviewed-snapshot.md#L732)；③ 改动待拆分字段或人工删部分子行须先删旧子行重跑：[PRD.md L732 ⑤](2026-12-14-prd-v2.9-reviewed-snapshot.md#L732)。（[L685](2026-12-14-prd-v2.9-reviewed-snapshot.md#L685) 句尾「不是文本类型时」顺手校准记入 P3-1。） |
| **P2-4** | M0-23 整表读取上限「转异步 vs 硬拒绝」混写，退路未提示源表写权限升级 | **已彻底清零** | [PRD.md L732 ③](2026-12-14-prd-v2.9-reviewed-snapshot.md#L732)、[L1128](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1128)（M0-23）与 [rebuild-spec-frontend-plugins.md L73](../rebuild-spec-frontend-plugins.md#L73) 明确拆清「同步转异步阈值」与「单次比对读取硬上限（超限拒跑）」；M0-23 退路已注明跨表拆分回写源表标记会将源表权限由只读升级为读写并改写源表结构，触发须同步评估权限并回填过增量复核。 |
| **P2-5** | PRD 内部 9 处 M-1 旧文案残留及第 15 节「竞品先上」风险失实 | **已彻底清零** | 9 处全部清理完毕：[PRD.md L10](2026-12-14-prd-v2.9-reviewed-snapshot.md#L10)、[L417](2026-12-14-prd-v2.9-reviewed-snapshot.md#L417)、[L467](2026-12-14-prd-v2.9-reviewed-snapshot.md#L467)、[L648](2026-12-14-prd-v2.9-reviewed-snapshot.md#L648)、[L654](2026-12-14-prd-v2.9-reviewed-snapshot.md#L654)、[L1050](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1050)（左右列已对齐）、[L1065](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1065)、[L1157](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1157)（重写为「直接竞品已上线并可能恢复自动化」，可能性调中、纳入续签证书威胁与差异化对策）、[L1200](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1200)（Q25）。正文已无其他遗漏的「待 M-1」占位。 |
| **P2-6** | 全仓 3 份关联文档 7 处失步 | **已彻底清零** | 7 处全部核验落地：① [rebuild-spec-frontend-plugins.md L24](../rebuild-spec-frontend-plugins.md#L24)（修正 9 月旧结论）、[L73](../rebuild-spec-frontend-plugins.md#L73)（对齐完整度双判据、`Source Split Index`、200 行上限、O(1) 点查与双阈值、无溯源列拒跑）、[L115](../rebuild-spec-frontend-plugins.md#L115)（清理 M-1 占位）、[L149](../rebuild-spec-frontend-plugins.md#L149)（补批量删除自动化与四条红线、D-2 查/停页外连）；② [PROJECT-CLAUDE.md L36](../CLAUDE.md#L36)（补批量删除请求）、[L85](../CLAUDE.md#L85)（改初测 + 2026-12-14 复测）；③ [rebuild-spec-merge-plugin.md L35](../rebuild-spec-merge-plugin.md#L35)（补 D-5 去重 7 类字段确定性转文本与空键两级匹配）。 |
| **P3-1** | L902 重复句与第 6 节授权码短期暂存措辞统一 | **已彻底清零** | [PRD.md L925](2026-12-14-prd-v2.9-reviewed-snapshot.md#L925) 重复句已删；[L788–789](2026-12-14-prd-v2.9-reviewed-snapshot.md#L788-L789) 已统一改为「不长期保存授权码（仅超长 Workflows 续跑任务在任务 TTL 内加密暂存并立即销毁）」。 |
| **P3-2** | 6 处次要口径与编号细节同步 | **已彻底清零** | 6 处全落：① [PRD.md L422](2026-12-14-prd-v2.9-reviewed-snapshot.md#L422) 补换新名称；② [L745](2026-12-14-prd-v2.9-reviewed-snapshot.md#L745) 补「在特定表结构下」限定；③ [L1093](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1093) M0.5 退出标准①挂入竞品 4 步向导与样例对比预览最低基线；④ [L782](2026-12-14-prd-v2.9-reviewed-snapshot.md#L782)（`M0-15`）、[L788](2026-12-14-prd-v2.9-reviewed-snapshot.md#L788)（`M0-01③`）、[L1166](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1166)（`M0-01③`）细化编号；⑤ [PROJECT-CLAUDE.md L48](../CLAUDE.md#L48) 改为 `M0-11`；⑥ [user-group-scan-20261211.md L164/L176](../user-group-scan-20261211.md#L164-L176) 同步 `v2.9` 与 M-1 已采集完毕。 |
| **P3-3** | D-5「首次空键写入 → 二次补填去重键」跨次边界行为 | **已彻底清零** | [PRD.md L712](2026-12-14-prd-v2.9-reviewed-snapshot.md#L712)（D-5 ⑤ 末尾）已明示该跨次合并策略在 M0.8 设计文档写定。 |
| **P3-4** | 换新名称后存量搜索覆盖验证挂入 M2 检查项 | **已彻底清零** | [PRD.md L1096](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1096)（M2）已加「上架前核对新名称的副标题与简介覆盖『多维表格 合并 / 拆分 / 批量删除』等高频检索词」，与 [L422](2026-12-14-prd-v2.9-reviewed-snapshot.md#L422) 呼应。 |

---

## 2. 新改动对抗复核

对 v2.9 五块核心新增逻辑逐一做对抗审查，**未发现新的 P0 或 P1 逻辑漏洞或前后打架**；仅定位到 **1 个工程落地侧 P2 提醒**与 **2 个 P3 细微打磨项**：

1. **批量删除自动化四条故障安全红线 + 超时/异常禁自动重试**（[PRD.md L748](2026-12-14-prd-v2.9-reviewed-snapshot.md#L748)、[L750](2026-12-14-prd-v2.9-reviewed-snapshot.md#L750)、[L803](2026-12-14-prd-v2.9-reviewed-snapshot.md#L803)、[L812](2026-12-14-prd-v2.9-reviewed-snapshot.md#L812)、[L989](2026-12-14-prd-v2.9-reviewed-snapshot.md#L989)）：
   - **自洽成立的部分**：四条红线（显式 `action_mode`、清列字段失效整笔拒跑、视图失效整笔拒跑、整视图生成输表名确认 + 单次硬上限 + 禁自动重试）在 §4.1/§4.2/§5/§7/§15/M0.5c/M0-07 完整闭环，无前后矛盾。
   - **检出的工程设计衔接点（P2-1）**：[L989](2026-12-14-prd-v2.9-reviewed-snapshot.md#L989) 将 2 万～20 万行批量删除自动化划为走 **Workflows** 的长任务，而 [L893](2026-12-14-prd-v2.9-reviewed-snapshot.md#L893) 写「续跑和重试靠 Workflows 自带的等待与重试」、[L800](2026-12-14-prd-v2.9-reviewed-snapshot.md#L800) 写「飞书接口限频退避重试」，与 [L812](2026-12-14-prd-v2.9-reviewed-snapshot.md#L812)「批量删除自动化超时或异常严禁自动重试（防视图筛选变动扩大误删）」之间存在实现层衔接要求——须在 M0-02/M0-03 验证及 M0.8 设计中明确：**① 批量删除长任务禁用 Workflows 默认步骤/任务级异常重试（仅允许对已锁定的单批固定 `recordId` 遇 429 限频做有限退避，绝不重查视图）；② 评估首步冻结目标 `recordId` 清单再分批执行，防跨步分页偏移或视图筛选中途变更扩大误删**。这属于技术验证与设计约束，不构成 PRD 需求冲突。
   - **原版兼容边界细节（P3-2）**：若 M0-07 决定兼容原版 `batch_delete_data`，解析校验须写死仅字面空数组 `Array.isArray(FIELD_NAME_LIST) && FIELD_NAME_LIST.length === 0` 才按删整视图处理，严禁将字段缺失/`null`/非数组误判为空数组；自建协议中 `action_mode = "delete_records"` 与非空字段数组并存时亦应拒跑。
2. **第 7 节状态机与 D-2 终止闭环**（[L709](2026-12-14-prd-v2.9-reviewed-snapshot.md#L709)、[L762 ①](2026-12-14-prd-v2.9-reviewed-snapshot.md#L762)、[L803–804](2026-12-14-prd-v2.9-reviewed-snapshot.md#L803-L804)、[L817–831](2026-12-14-prd-v2.9-reviewed-snapshot.md#L817-L831)）：
   - 状态转移、锁占有与释放（`终止中` 保锁、`已终止` 释锁、强杀靠 TTL 转 `超时` 释锁）、终止跳过同步删除、D-2 授权码失效立即吊销拒用均严密闭环。
   - 仅 [L709](2026-12-14-prd-v2.9-reviewed-snapshot.md#L709)（D-2 终止红线句）与 [L762 ①](2026-12-14-prd-v2.9-reviewed-snapshot.md#L762)（统一能力组件规范 ①）在描述「高危红色确认框」时漏镜像了「批量删除自动化」（[L562](2026-12-14-prd-v2.9-reviewed-snapshot.md#L562)、[L750 ④](2026-12-14-prd-v2.9-reviewed-snapshot.md#L750)、[L803](2026-12-14-prd-v2.9-reviewed-snapshot.md#L803) 均已写全），属轻微镜像遗漏（记入 P3-1）。
3. **无界面老用户首跑拒跑兜底**（[L605](2026-12-14-prd-v2.9-reviewed-snapshot.md#L605)、[L732 ④](2026-12-14-prd-v2.9-reviewed-snapshot.md#L732)）：
   - 经对抗推演四种路径均成立：① 老用户改地址直切且目标表非空无溯源列 → 默认拒跑防全量重拆；② 新用户经我方插件生成本表拆分参数 → 插件确认后带显式标志，首跑顺利放行；③ 跨表拆到新建空表 → 目标表为空，不误拦；④ 按记录触发 → 限定仅管整表/按视图，不误拦。
   - 仅留一条 M0.8 设计细化建议（P3-2）：显式首跑确认标志若长期留在自动化 JSON 中，建议在服务端实际触发该旁路时在回执中醒目提示（避免后续人为误删 `Source Record ID` 列后静默绕过首跑保护）。
4. **`Source Split Index`**（[L685](2026-12-14-prd-v2.9-reviewed-snapshot.md#L685)、[L710](2026-12-14-prd-v2.9-reviewed-snapshot.md#L710)、[L732 ①②③⑤](2026-12-14-prd-v2.9-reviewed-snapshot.md#L732)、[L1128](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1128)）：
   - 三语固定英文、数字类型、1-based 序号、单字段/多字段统一 200 行上限单批原子写入、改待拆字段须先删旧子行，整体规则自洽。
   - 发现两处微小文字残留（记入 P3-1）：[L685](2026-12-14-prd-v2.9-reviewed-snapshot.md#L685) 末尾保留的 v2.5 旧句仍写「而且不是文本类型时，预检拦住」，未随同行新增的数字类型 `Source Split Index` 改为「非预期类型」（[L732 ①](2026-12-14-prd-v2.9-reviewed-snapshot.md#L732) 写法准确）；[L1128](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1128)（M0-23 ②）仍写「单列投影」，而 [L732 ③](2026-12-14-prd-v2.9-reviewed-snapshot.md#L732) 与前端规格书已升级为 `Source Record ID + Source Split Index` 双列投影。
5. **M0-23 同步转异步 vs 硬拒绝**（[L732 ③](2026-12-14-prd-v2.9-reviewed-snapshot.md#L732)、[L1128](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1128)）：
   - 两类阈值职责清晰（转异步解决 1 分钟/300 秒时长上限，硬拒绝防刷爆免费额度），退路已明确点出跨表拆分回写源表标记会将源表权限由只读升级为读写并触发增量复核，无逻辑漏洞或自相矛盾。

---

## 3. 当前残留/新发现问题清单（按 P0–P3 排序）

### P0（致命）

**无。**

### P1（严重）

**无。**

### P2（一般，共 1 个，不阻塞 M0，归口 M0-02/M0-03 验证与 M0.8 设计）

| 编号 | 问题 | 精确位置 | 建议处理方式 |
|---|---|---|---|
| **P2-1** | **批量删除自动化长任务走 Workflows 续跑与「超时/异常严禁自动重试」及执行期视图漂移的工程衔接未细化**：长任务表（L989）把 2 万～20 万行批量删除自动化纳入 Workflows，而 L893/L800 描述通用 Workflows 重试与限频退避，尚未明确如何在 Workflows 层面禁用步骤级自动重试并防跨步分页/视图筛选变更扩大误删 | [PRD.md L748](2026-12-14-prd-v2.9-reviewed-snapshot.md#L748)、[L800](2026-12-14-prd-v2.9-reviewed-snapshot.md#L800)、[L812](2026-12-14-prd-v2.9-reviewed-snapshot.md#L812)、[L893](2026-12-14-prd-v2.9-reviewed-snapshot.md#L893)、[L989](2026-12-14-prd-v2.9-reviewed-snapshot.md#L989) | 无需卡 PRD 放行；带入 **M0-02 / M0-03** 实测与 **M0.8** 技术设计写死：① 批量删除长任务禁用 Workflows 默认异常/超时自动重试（仅限对已锁定的固定 `recordId` 批次遇 429 限频做有限退避，严禁重查视图）；② 确认首步冻结待删 `recordId` 快照或防分页漂移的分批策略 |

### P3（优化建议，共 2 个，可在迁出 `CHANGELOG.md` 前顺手 1 分钟修净或留 M0.8 处理）

| 编号 | 问题 | 精确位置 | 建议处理方式 |
|---|---|---|---|
| **P3-1** | **4 处微小文案/计数残留**：① L685 句尾「不是文本类型时」未对齐同行新增的数字类型 `Source Split Index`；② L750 标题写「4 条」实为 ①～⑤ 共 5 条，L751 仍写「随 v2.8 增量复核」，前端规格书 L137/L142 同理仍标 v2.8/4 条；③ M0-23 ②（L1128）仍写「单列投影」而正文已为双列投影；④ L709 与 L762 ① 的 D-2 红色确认句未镜像「批量删除自动化」（L562/L750 ④/L803 已写全） | [PRD.md L685](2026-12-14-prd-v2.9-reviewed-snapshot.md#L685)、[L709](2026-12-14-prd-v2.9-reviewed-snapshot.md#L709)、[L750–751](2026-12-14-prd-v2.9-reviewed-snapshot.md#L750-L751)、[L762 ①](2026-12-14-prd-v2.9-reviewed-snapshot.md#L762)、[L1128](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1128)；[rebuild-spec-frontend-plugins.md L137/L142](../rebuild-spec-frontend-plugins.md#L137-L142) | 迁出 `CHANGELOG.md` 提交前顺手逐处改净（纯文字对齐，无须再开第八轮评审） |
| **P3-2** | **2 处留待 M0-07 / M0.8 接口契约锁死的边界细节**：① 若 M0-07 兼容原版 `batch_delete_data`，仅严格字面空数组 `FIELD_NAME_LIST: []` 视为删整视图，缺省/`null`/非数组及自建协议 `delete_records` 混传非空列均须拒跑；② 老用户无溯源列自动化首跑确认标志长期留在 JSON 中时，实际触发旁路应在回执醒目提示防误删溯源列后静默失效 | [PRD.md L605](2026-12-14-prd-v2.9-reviewed-snapshot.md#L605)、[L732 ④](2026-12-14-prd-v2.9-reviewed-snapshot.md#L732)、[L748 (a)](2026-12-14-prd-v2.9-reviewed-snapshot.md#L748)、[L1112](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1112) | 记入 M0-07 兼容评估与 M0.8 API/Schema 契约文档 |

---

## 4. 最终门禁结论

1. **是否实现 0 个 P0、0 个 P1 清零**：**是。当前 PRD v2.9 及 4 份关联文档已正式实现 0 个 P0、0 个 P1 彻底清零**（第六轮遗留的 1 个 P1、6 个 P2、4 个 P3 共 11 项全部彻底落地，对抗复核未检出新的 P0/P1）。
2. **能否正式放行**：**同意正式放行。** 建议直接执行收口并推进下一阶段：
   - （可选、约 1 分钟）在迁出前顺手修净 P3-1 的 4 处微末措辞/计数；
   - 勾选 [PRD.md L1236](2026-12-14-prd-v2.9-reviewed-snapshot.md#L1236) 批准项；
   - 将开头历次修订/回填记录迁出至独立 `CHANGELOG.md`（保留正文清爽，并跑一遍 PRD 结构自检）；
   - 执行本地 `git commit` 存档定稿基线；
   - **正式启动 M0 可行性验证（§14.1 M0-01～M0-23，优先跑通 M0-01①②、M0-02、M0-03 三项必过主线，并在 M0-02/M0-03 顺带验证 P2-1 批量删除长任务冻结/禁重试机制）→ 进入 M0.5 可交互原型。**

---

## 5. 阅读范围与工具调用说明

- **已通读的文件（均位于工作区 `/tmp/fsg-review-v29` 内）**：
  - [AGENTS.md](../../scripts/review/build_review_workspace.py)（全文，31 行）
  - [docs/reviews/2026-12-14-antigravity-gemini-4-neon-review-prd-v2.8.md](2026-12-14-antigravity-gemini-4-neon-review-prd-v2.8.md)（全文，226 行）
  - [PRD.md](2026-12-14-prd-v2.9-reviewed-snapshot.md)（v2.9 全文，1236 行）
  - [PROJECT-CLAUDE.md](../CLAUDE.md)（全文，103 行）
  - [docs/rebuild-spec-frontend-plugins.md](../rebuild-spec-frontend-plugins.md)（全文，154 行）
  - [docs/rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md)（全文，89 行）
  - [docs/user-group-scan-20261211.md](../user-group-scan-20261211.md)（全文，204 行）
  - [check-prd/SKILL.md](~/.claude/skills/check-prd/SKILL.md)（全文，133 行）
  - [evidence-index.md](2026-12-14-review-prd-v2.9-evidence-index.md)（全文，398 行，确认全部 75 个 `#位置号` 均能在调研纪要中回溯）
- **未读的文件及原因**：
  - `docs/reviews/2026-12-14-prd-v2.8-reviewed-snapshot.md`：第六轮报告已逐项写明问题与改法，v2.9 已全文核对，无须回查旧快照。
  - `docs/live-test-20260903.md`、`docs/manual-merge-plugin.txt`、`docs/manual-split-rows.txt`、`docs/manual-split-to-table.txt`、`external-facts.md`、`check-prd/references/`：均属前六轮已核验且本轮定点清零未改动对应事实依据的支撑材料，按规则不重复翻查。
  - 工作区外文件（`PRD.md` 内原仓库相对链接如 `docs/m1-market-and-retest-20261214.md`、`scripts/check_prd_structure.py`、`../CONTEXT.md`、`../CLAUDE.md` 等）：严格遵守 `AGENTS.md` 边界未越界读取。
- **工具调用情况**：全程仅调用 `read_file` 读取工作区内文件；**0 次终端命令、0 次创建/修改/删除文件、0 次工具调用被拒**。
