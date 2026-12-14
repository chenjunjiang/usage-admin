# 第六轮独立评审报告（归档说明）

- **评审时间**：2026-12-14
- **评审模型**：本机 Antigravity CLI（`gemini-4-neon-xhigh`，`--mode plan --sandbox`）
- **被评审版本**：`PRD.md` v2.8（含第五轮 4 P1/11 P2/7 P3 全部回填及 M-1 外部调查实测回填），快照存档见 [2026-12-14-prd-v2.8-reviewed-snapshot.md](2026-12-14-prd-v2.8-reviewed-snapshot.md)（sha256 `efc579b9f9e56b9543fd88ec0d12f11805553905e4f26a3fcc28168cadad6241`）
- **配套材料**：[提示词](2026-12-14-review-prd-v2.8-prompt.md)、[证据对照表](2026-12-14-review-prd-v2.8-evidence-index.md)、[外部事实原文摘录](2026-12-14-review-prd-v2.8-external-facts.md)
- **完整性核对**：只读工作区 `/tmp/fsg-review-v28`（33 个文件）评审前后 sha256 逐一核对，0 改动、0 新增、0 删除；仓库 `git diff` 哈希未变；全程 0 次终端命令、0 次工具被拒。
- **结论概要**：**0 个 P0，第五轮 4 个 P1 全部彻底清零；新发现 1 个 P1（来自 M-1 确认的「批量删除自动化模式」故障安全红线、状态机/D-2 终止闭环与多章节漏同步），6 个 P2，4 个 P3**；全部在已定决策之内改 PRD 即可。处置结论见 PRD「第六轮评审回填记录（v2.8 → v2.9）」及 `CHANGELOG.md`。
- **存档处理**：仅将报告中指向临时工作区的文件链接改写为仓库相对路径，未改写评审方正文一字。

---

# 第六轮独立评审报告：PRD v2.8 增量 P0/P1 清零复核

> 评审基准：[check-prd/SKILL.md](~/.claude/skills/check-prd/SKILL.md) 与 [check-prd-appendix-veto.md](~/.claude/skills/check-prd/references/appendices/check-prd-appendix-veto.md)。下文未特别说明的行号均指向 [PRD.md](2026-12-14-prd-v2.8-reviewed-snapshot.md)（v2.8，共 1213 行）。本评审严格只读，未修改任何文件、未运行终端命令，不复议项目方已定决策。

**结论速览：0 个 P0，1 个 P1 未清零（新发现，来自 v2.8 回填 M-1「批量删除自动化模式」后全链路未闭合），6 个 P2，4 个 P3。**
- 第五轮遗留的 **4 个 P1（D-2 凭据、增量拆分完整度、增量拆分大容量读取成本与 M0-23、D-5 空键两级匹配）已全部彻底清零**；第五轮 11 个 P2 与 7 个 P3 中，10 个 P2 与全部 7 个 P3 已扎实落地（仅 P2-11 在无界面自动化场景留有半截缺口）。
- 唯一残留的 **P1-1** 出在本次新回填的 **「批量删除自动化模式」**：M-1 源码实锤原版「批量删除数据」含无人值守自动化接口，且以 `FIELD_NAME_LIST: []`（空数组）隐式触发「删整视图」；v2.8 在第 5 节补了功能清单，但未在正文中给自动化模式写死防误删故障安全红线（显式区分删行/清列、列失效绝不降级删整视图、视图失效绝不降级删整表、自动化生成确认与熔断），且第 7 节状态机（[L808](2026-12-14-prd-v2.8-reviewed-snapshot.md#L808)）与 D-2 高危终止红线（[L780](2026-12-14-prd-v2.8-reviewed-snapshot.md#L780)）直接漏掉了批量删除自动化，同时全篇有 10 余处漏同步。
- 该 P1 完全在已定决策之内，改文档即可（约 1 小时内可收口），修补后定点复核即可清零放行。

---

## 一、R1–R8 重大风险项复核

产品定型与前轮一致：商业化 B 端产品（先免费公测，M4 后收费），复合形态为「工具型（5 个前端插件）+ 基础服务型（多租户 Node.js 服务端）」，0→1 套件级规划，v1 不涉 AI。

| 风险项 | 当前状态 | 依据与判断（[PRD.md](2026-12-14-prd-v2.8-reviewed-snapshot.md)） |
|---|---|---|
| **R1. 产品定位缺失** | **不存在** | [L388–392](2026-12-14-prd-v2.8-reviewed-snapshot.md#L388-L392) 一句话定位、目标用户、边界清晰；[L399](2026-12-14-prd-v2.8-reviewed-snapshot.md#L399) 三承诺对应指标；[L403](2026-12-14-prd-v2.8-reviewed-snapshot.md#L403) 与 [L1031](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1031) 已回填 M-1 市场竞品与复测事实。 |
| **R2. 核心业务流程缺失** | **部分存在（轻）** | 合并与拆分路径 A–D 完整（[L491–517](2026-12-14-prd-v2.8-reviewed-snapshot.md#L491-L517)）。但 M-1 实锤「批量删除」含「清空多列」与「自动化参数模式」后，路径 E（[L519–524](2026-12-14-prd-v2.8-reviewed-snapshot.md#L519-L524)）仍停留在 v2.7「待 M-1 采集」占位且只写了手动删行，第 4.2 节异常表（[L552](2026-12-14-prd-v2.8-reviewed-snapshot.md#L552)）亦漏了批量删除自动化异常（归入 P1-1）。 |
| **R3. 数据模型严重缺陷** | **不适用** | 工具型 + 基础服务型。关键数据规则（增量拆分完整度、D-5 空键两级匹配）已在 v2.8 补齐（[L689](2026-12-14-prd-v2.8-reviewed-snapshot.md#L689)、[L709](2026-12-14-prd-v2.8-reviewed-snapshot.md#L709)）；仅余「拆分行序号」系统字段名未定名及单字段拆分上限细节（P2-3）。 |
| **R4. 角色权限完全缺失** | **不存在** | [L752–760](2026-12-14-prd-v2.8-reviewed-snapshot.md#L752-L760) 权限表已覆盖一次性合并、参数生成、授权码、自动化、D-2（含签发访问证明、90 天过期、5 枚并存、一键重置）、D-4 建表权限与批量删除（删记录/编辑列权限，含手动与自动化）。注：[L755](2026-12-14-prd-v2.8-reviewed-snapshot.md#L755)/[L757](2026-12-14-prd-v2.8-reviewed-snapshot.md#L757) 漏写批量删除属同步遗漏，见 P1-1。 |
| **R5. 功能存在致命断裂** | **部分存在（轻）** | 第五轮 D-2 协作/轮换与增量拆分半组丢行两处断裂已消除（[L686](2026-12-14-prd-v2.8-reviewed-snapshot.md#L686)、[L709](2026-12-14-prd-v2.8-reviewed-snapshot.md#L709)）。新引入的局部断裂点：① 批量删除自动化未纳入第 7 节状态机与 D-2 终止闭环、缺少视图/字段失效防误删红线（P1-1）；② 老用户无溯源列首跑保护在自动化改地址无界面场景下无法弹出确认（P2-2）。 |
| **R6. 需求与业务严重脱节** | **部分存在（待验证）** | M-1 竞品扫描、原版 5 插件复测及批量删除源码采集已落地并消除「文本拆分多列」9 月失实结论（[L403](2026-12-14-prd-v2.8-reviewed-snapshot.md#L403)、[L1068](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1068)）；但第 15 节风险表「竞品先上」（[L1134](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1134)）仍写「可能性低、其他公司可能先上线」，与 M-1 已发现免费直接竞品脱节（P2-5）；其余技术前提均已挂入 §14.1 待 M0 实测。 |
| **R7. 合规性风险** | **部分存在（待评估）** | 授权码与 D-6 接收人续跑短期加密存储口径已在第 9、12 节与 M0-01② 对齐「不长期落库、任务结束即销毁」（[L859](2026-12-14-prd-v2.8-reviewed-snapshot.md#L859)、[L901](2026-12-14-prd-v2.8-reviewed-snapshot.md#L901)、[L910](2026-12-14-prd-v2.8-reviewed-snapshot.md#L910)、[L1040](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1040)），消除了此前对外「绝对不落库」的失实风险；M0-20（香港中转告知义务）与 M0-12（外连域名审核）保留至 M0 评估，合理；仅第 6 节 [L765–766](2026-12-14-prd-v2.8-reviewed-snapshot.md#L765-L766) 残留两处旧措辞（P3-1）。 |
| **R8. SaaS 产品无多租户概念** | **不存在** | 归属服务端解析、哈希分区、封禁名单、独立团队、匿名限流桶与鉴权后计扣租户配额（[L816](2026-12-14-prd-v2.8-reviewed-snapshot.md#L816)、[L953–960](2026-12-14-prd-v2.8-reviewed-snapshot.md#L953-L960)），叠加 D-2 签发访问证明与凭据生命周期闭环（[L686](2026-12-14-prd-v2.8-reviewed-snapshot.md#L686)），跨租户越权入口已堵住。 |

---

## 二、三大增量核查专项

### 专项一：第五轮评审全部 4 个 P1、11 个 P2、7 个 P3 核验

对照上一轮报告 [2026-12-14-antigravity-claude-sonnet-5-5-review-prd-v2.7.md](2026-12-14-antigravity-claude-sonnet-5-5-review-prd-v2.7.md)：

#### 1. 四个 P1 逐条判定与新修法对抗审查

| 原编号 | 判定 | v2.8 落地位置 | 对抗审查（新修法是否引入新漏洞） |
|---|---|---|---|
| **P1-1** D-2 任务管理凭据（访问证明、90 天过期、5 枚并存、一键重置、授权码联动） | **已彻底清零** | [L686](2026-12-14-prd-v2.8-reviewed-snapshot.md#L686)、[L737](2026-12-14-prd-v2.8-reviewed-snapshot.md#L737)、[L758](2026-12-14-prd-v2.8-reviewed-snapshot.md#L758)、[L907](2026-12-14-prd-v2.8-reviewed-snapshot.md#L907)、[L909](2026-12-14-prd-v2.8-reviewed-snapshot.md#L909)、[L958](2026-12-14-prd-v2.8-reviewed-snapshot.md#L958)、[L1083](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1083)（M0-01③）、[L1132](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1132)、[L1205](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1205) | 核心安全闭环成立：签发必验可信访问证明（优先 SDK 验签、备选授权码当场验表权）、一键重置也要求通过访问证明（防旧凭据恶意自毁）、最多 5 枚并存防顶号、导出剔除凭据与授权码、6 条验收覆盖反向签发/反向使用/协作与重置。**发现 1 处轻微口径松动（P2-1）**：[L686](2026-12-14-prd-v2.8-reviewed-snapshot.md#L686) 写自动化检测到授权码失效时「自动将该表历史凭据标为待刷新」，但 [L686 ③](2026-12-14-prd-v2.8-reviewed-snapshot.md#L686) 只写拒绝「过期、已吊销」凭据，未明示「待刷新」是否等同于服务端立即拒绝旧凭据直至重新验权签发。 |
| **P1-2** 增量拆分父记录原子写入、`0 < M < N` 完整度校验、已拆未删补删、`(父记录, 目标表)` 粒度 | **已彻底清零** | [L688](2026-12-14-prd-v2.8-reviewed-snapshot.md#L688)、[L709](2026-12-14-prd-v2.8-reviewed-snapshot.md#L709)、[L716](2026-12-14-prd-v2.8-reviewed-snapshot.md#L716)、[L1195](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1195) | 中断/终止/半组静默丢行、已拆未删残留以及 D-4 多选改值冲突均已闭环，并补入半组修复与已拆未删两条硬验收。**发现 3 处边界细化项（合并为 P2-3）**：① [L709 ①②](2026-12-14-prd-v2.8-reviewed-snapshot.md#L709) 引入了「拆分行序号」用于补齐缺失行，但全篇未给它定固定英文系统字段名、字段类型及同名冲突规则（对照 [L662](2026-12-14-prd-v2.8-reviewed-snapshot.md#L662)）；② [L709 ②](2026-12-14-prd-v2.8-reviewed-snapshot.md#L709) 论证「单批原子写入」依赖「D-3 单条展开上限 200 行小于飞书单批写上限」，但单字段拆分未设 200 行单条上限，长文本拆出超飞书单批写上限时仍须跨批（虽有 `0 < M < N` 兜底，但前提表述不严密）；③ 若用户在已拆父记录上修改了**待拆分字段**（如 `[a,b,c]→[x,y,z,w]`）或在目标表手动删了部分子行，`0 < M < N` 补齐会按行序号补写第 4 行 `w` 形成 `[a,b,c,w]` 混合脏数据，[L709 ⑤](2026-12-14-prd-v2.8-reviewed-snapshot.md#L709) 仅写了「改动非分发字段值」而未声明改动待拆分字段须先删旧子行。 |
| **P1-3** 按记录触发 O(1) 条件过滤点查、整表/视图单列投影与上限、新增 M0-23 与退路 | **已彻底清零** | [L709 ③⑥](2026-12-14-prd-v2.8-reviewed-snapshot.md#L709)、[L815](2026-12-14-prd-v2.8-reviewed-snapshot.md#L815)、[L1072 ③](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1072)、[L1105](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1105)（M0-23）、[L1195](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1195) | 高频按记录触发严禁全表扫描、强制 O(1) 点查、整表/视图走单列投影、比对读取纳入第 8 节计量与限额、新增 M0-23 与退路、M1 退出标准补大表点查不超时，主链闭合。**发现 2 处细化项（合并为 P2-4）**：① [L709 ③](2026-12-14-prd-v2.8-reviewed-snapshot.md#L709) 写「设目标表增量比对读取上限（初值由 M0-23 实测定稿，超限自动转异步 Workflows）」，混写了「同步转异步阈值」与「防刷爆额度的硬拒绝上限」；② M0-23（[L1105](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1105)）退路为「源表回写『已拆分标记』字段」，未提醒该退路在跨表拆分时会将源表权限需求从**只读**升级为**读写**并改写源表结构。 |
| **P1-4** D-5 两级匹配（非空用去重键、空键回退 `Source Record ID` 带源表标识、同步删除同此规则） | **已彻底清零** | [L689 ①③⑥ + 验收③](2026-12-14-prd-v2.8-reviewed-snapshot.md#L689) | 两级匹配彻底解决空键重跑无限新增/互相覆盖问题，同步删除联动一致，并补齐空键连续两次合并验收③。未发现严重漏洞（仅「首次空键写入、二次补填去重键」的跨次转换细节记入 P3-3 留 M0.8 设计细化；另 [rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L35) L35 索引字段类型未同步，记入 P2-6）。 |

#### 2. 11 个 P2 与 7 个 P3 逐条核对

| 原编号 | 状态 | v2.8 行号与核实说明 |
|---|---|---|
| **P2-1** D-5 去重键类型约束 | **已落实** | [L689 ①](2026-12-14-prd-v2.8-reviewed-snapshot.md#L689) 限定文本/公式及 5 类可确定性转文本字段，排复杂多值字段（关联规格书 L35 未同步见 P2-6）。 |
| **P2-2** D-4 复制/移动、多选部分匹配保护、新表集合为空 | **已落实** | [L688](2026-12-14-prd-v2.8-reviewed-snapshot.md#L688) 全部写清并补验收④。 |
| **P2-3** D-1/D-4 固定锁获取层次 | **已落实** | [L685](2026-12-14-prd-v2.8-reviewed-snapshot.md#L685)、[L688](2026-12-14-prd-v2.8-reviewed-snapshot.md#L688)、[L781](2026-12-14-prd-v2.8-reviewed-snapshot.md#L781) 三处统一：先 `base_id` 表结构锁，再按目标表 `table_id` 字典序取表级写入锁，均带 TTL。 |
| **P2-4** 授权码/D-6 续跑短期存储口径对齐 | **已落实** | [L859](2026-12-14-prd-v2.8-reviewed-snapshot.md#L859)、[L901](2026-12-14-prd-v2.8-reviewed-snapshot.md#L901)、[L910](2026-12-14-prd-v2.8-reviewed-snapshot.md#L910)、[L1040](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1040)、[L1083](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1083)（M0-01②）及合并规格书 [L85](../rebuild-spec-merge-plugin.md#L85) 均已统一（仅第 6 节 [L765–766](2026-12-14-prd-v2.8-reviewed-snapshot.md#L765-L766) 残留旧词，见 P3-1）。 |
| **P2-5** 批量删除冻结预览清单、权限与级联入 M0-02 | **已落实** | [L726 ②④⑤](2026-12-14-prd-v2.8-reviewed-snapshot.md#L726)、[L760](2026-12-14-prd-v2.8-reviewed-snapshot.md#L760)、[L1084](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1084)（M0-02⑤）、[L1138](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1138)。 |
| **P2-6** 匿名入口限流桶、鉴权后计扣租户配额、防爆破 | **已落实** | [L686 ③](2026-12-14-prd-v2.8-reviewed-snapshot.md#L686)、[L816](2026-12-14-prd-v2.8-reviewed-snapshot.md#L816)、[L958](2026-12-14-prd-v2.8-reviewed-snapshot.md#L958)、[L1071](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1071)、[L1132](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1132)。 |
| **P2-7** 配置 JSON 导入导出进统一能力、M0.5a 与验收 | **已落实** | [L737](2026-12-14-prd-v2.8-reviewed-snapshot.md#L737)、[L907](2026-12-14-prd-v2.8-reviewed-snapshot.md#L907)、[L1070](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1070)、[L1072 ⑦](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1072)，明确剔除凭据与授权码。 |
| **P2-8** CONTEXT 个人/企业可见分级作 M1 分发 | **已落实** | [L810](2026-12-14-prd-v2.8-reviewed-snapshot.md#L810)、[L1072](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1072)、[L1094](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1094)（M0-12②）。 |
| **P2-9** `rebuild-spec-frontend-plugins.md` L123 同步 | **已落实** | [rebuild-spec-frontend-plugins.md](../rebuild-spec-frontend-plugins.md#L123) L123 已完全同步 D-4 规则（但同文件 L73/L149 出现新失步，见专项三与 P2-6）。 |
| **P2-10** M0 统一回填复核门、M0.8 起点、M3 独立 `change-id` | **已落实** | [L1069](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1069)、[L1071](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1071)、[L1074](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1074)、[L1117](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1117)。 |
| **P2-11** 老用户无溯源列首跑保护 | **部分落实** | [L582](2026-12-14-prd-v2.8-reviewed-snapshot.md#L582)、[L709 ④](2026-12-14-prd-v2.8-reviewed-snapshot.md#L709)、[L1070](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1070) 写了「强制走预览与阻断式确认」。但 [L582](2026-12-14-prd-v2.8-reviewed-snapshot.md#L582) 本身说的是**原版自动化拆分用户只换请求地址迁移**——无界面服务端执行时无法弹预览确认框，缺无界面拒跑/显式确认参数兜底（见 **P2-2**）。 |
| **P3-1** 历史表迁出绑定批准勾选 | **已落实** | [L1213](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1213) 明确绑定勾选后迁至独立 `CHANGELOG.md`。 |
| **P3-2** 稳定功能编号挂入 M0.8 退出标准 | **已落实** | [L1071](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1071) M0.8 内容与退出标准 ②。 |
| **P3-3** 休假替补与自动告警渠道收口 | **已落实** | [L592](2026-12-14-prd-v2.8-reviewed-snapshot.md#L592) 明确休假置顶公告延后说明、[L594](2026-12-14-prd-v2.8-reviewed-snapshot.md#L594) 明确飞书自定义机器人 Webhook 推项目方自有告警群（不依赖 D-6）。 |
| **P3-4** M1 零系统侧失败与「有效执行」定义 | **已落实** | [L1072 ①](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1072)。 |
| **P3-5** 批量删除采不到退路与复核门产物标准 | **已落实** | M-1 已采全原版清单；复核门统一要求存档于 `docs/reviews/` 并确认 0 P0 / 0 P1（[L728](2026-12-14-prd-v2.8-reviewed-snapshot.md#L728)、[L1069](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1069)）。 |
| **P3-6** 5 处文字订正 | **已落实** | 四个服务 [L856](2026-12-14-prd-v2.8-reviewed-snapshot.md#L856)；M0-01①② 必过 [L1069](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1069)/[L1083](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1083)/[L1113](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1113)；调用价区域归属 [L892](2026-12-14-prd-v2.8-reviewed-snapshot.md#L892)/[L1085](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1085)；L382 进 M0-04 [L856](2026-12-14-prd-v2.8-reviewed-snapshot.md#L856)/[L1086](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1086)；D-1 批次终止粒度 [L685](2026-12-14-prd-v2.8-reviewed-snapshot.md#L685)/[L686](2026-12-14-prd-v2.8-reviewed-snapshot.md#L686)。 |
| **P3-7** Q29 标授权式确认 + M2 对外条款复核 | **已落实** | [L634](2026-12-14-prd-v2.8-reviewed-snapshot.md#L634)、[L1073](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1073)、[L1181](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1181)。 |

---

### 专项二：M-1 实测回填与「批量删除双模式」的全链路自洽性

#### 1. M-1 实测事实回填准确性核对（对照 [m1-market-and-retest-20261214.md](../m1-market-and-retest-20261214.md)）

- **转述准确的部分**：
  - 唯一直接竞品「多表合并助手」（Synee Tech v1.7.37，2026-06-24 上架，免费，前端 4 步向导成熟但自动化后端 `https://bitable.synee.cn` HTTPS 证书过期失效 `Failed to fetch`，缺高阶与拆分/删除套件）在 [L32](2026-12-14-prd-v2.8-reviewed-snapshot.md#L32)、[L1031](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1031)、[L1068](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1068) 转述精准，立项复审结论一致；
  - 原版「文本拆分多列」普通测试表可新建列并报完成（推翻 9 月彻底不可用结论）在 [L403](2026-12-14-prd-v2.8-reviewed-snapshot.md#L403)、[rebuild-spec-frontend-plugins.md](../rebuild-spec-frontend-plugins.md#L9) L9 转述精准；
  - 原版「批量删除数据」双模式、14 类可编辑字段白名单（逐类型一致）与 200 行根因（`js-sdk@0.2.4` 一次性 `getVisibleRecordIdList()`）在 [L403](2026-12-14-prd-v2.8-reviewed-snapshot.md#L403)、[L705](2026-12-14-prd-v2.8-reviewed-snapshot.md#L705)、[L725–726](2026-12-14-prd-v2.8-reviewed-snapshot.md#L725-L726) 及前端规格书 [L131–135](../rebuild-spec-frontend-plugins.md#L131-L135) 转述精准。
- **发现的旧结论残留与失实处（计入 P2-5 / P2-6）**：
  1. [PRD.md L1134](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1134)（第 15 节「竞品先上」）：仍写「可能性：低 | 其他公司可能先上线。对策：M-1 扫描市场」——完全未回填「多表合并助手」已上线半年且免费的事实，更未评估其一旦续签 SSL 证书即瞬间恢复自动化能力的真实威胁；
  2. [PRD.md L10](2026-12-14-prd-v2.8-reviewed-snapshot.md#L10)（头部依据）与 [PROJECT-CLAUDE.md L85](../CLAUDE.md#L85)：仍写 `docs/live-test-20260903.md（2026-09-03 做过一次，此后未复测）`，与紧邻的 2026-12-14 复测矛盾；
  3. [PRD.md L519](2026-12-14-prd-v2.8-reviewed-snapshot.md#L519)、[L631](2026-12-14-prd-v2.8-reviewed-snapshot.md#L631)、[L1042](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1042)、[L1177](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1177)（Q25）：4 处仍写批量删除清单「待 M-1 采集」；
  4. [rebuild-spec-frontend-plugins.md L24](../rebuild-spec-frontend-plugins.md#L24) 仍留着「文本拆分多列当前已坏：能读记录但永不写入」的 9 月旧结论，[L115](../rebuild-spec-frontend-plugins.md#L115) 仍写「重建前以复测为准（M-1）」。

#### 2. 重点审查：「批量删除双模式（含自动化参数模式）」全链路自洽性逐节审计

M-1 源码实证「批量删除数据」含无人值守的自动化服务端接口 `POST .../batch_delete_data`，且原版请求体以 **`FIELD_NAME_LIST: []`（空数组）= 删除整视图全部记录**、非空数组 = 清空指定列值（[m1-market-and-retest-20261214.md L78–79](../m1-market-and-retest-20261214.md#L78-L79)）。在 v1 **不做撤销**的前提下，逐节检查其全链路闭合情况，发现**严重缺口（P1-1）**：

| 章节 | 当前状态 | 发现的缺口与不一致 |
|---|---|---|
| **第 4.1 节 旅程**（[L519–527](2026-12-14-prd-v2.8-reviewed-snapshot.md#L519-L527)） | **未闭合** | L519 仍写「待 M-1 采集后补齐细则」；路径 E 和「第一次成功的时刻」只写了手动删行，缺失「多列清空保留行」与「批量删除自动化配置→触发→回执」旅程。 |
| **第 4.2 节 异常表**（[L540](2026-12-14-prd-v2.8-reviewed-snapshot.md#L540)、[L552](2026-12-14-prd-v2.8-reviewed-snapshot.md#L552)） | **严重缺失** | L552 仅覆盖前端手动断网/停止；完全未覆盖批量删除自动化异常：**① 指定清空列被改名/删除；② 目标视图 `VIEW_ID` 被删/失效/为空；③ 视图筛选条件变动导致待删行数暴涨；④ 自动化运行中被 D-2 终止或超时。** |
| **第 5 节「拆分线」与 D-2**（[L686](2026-12-14-prd-v2.8-reviewed-snapshot.md#L686)、[L724–728](2026-12-14-prd-v2.8-reviewed-snapshot.md#L724-L728)） | **安全红线缺失** | 手动模式六条安全底线写得扎实，但**自动化参数模式缺少故障安全（Fail-Safe）红线**：未禁止沿用「`FIELD_NAME_LIST` 为空即删整视图」的隐式歧义协议（须在自建接口中用显式 `action_mode: delete_records \| clear_fields` 隔离）；未写死「清空列模式任一指定字段缺失即整笔拒跑，严禁过滤后剩空数组降级成删整视图」「`VIEW_ID` 失效/为空即整笔拒跑，严禁退回全表删除」；未定义自动化参数生成页对「整视图删除」的高危输入表名确认及自动化单次删除硬上限。 |
| **第 6 节 权限**（[L755](2026-12-14-prd-v2.8-reviewed-snapshot.md#L755)、[L757](2026-12-14-prd-v2.8-reviewed-snapshot.md#L757)、[L760](2026-12-14-prd-v2.8-reviewed-snapshot.md#L760)） | **局部漏同步** | L760 已补手动/自动化删除与编辑权限，但 L755「生成参数」与 L757「自动化模式执行」均仍只写「合并与『拆分多行』」，漏了批量删除。 |
| **第 7 节 异常与状态机**（[L780](2026-12-14-prd-v2.8-reviewed-snapshot.md#L780)、[L781](2026-12-14-prd-v2.8-reviewed-snapshot.md#L781)、[L789](2026-12-14-prd-v2.8-reviewed-snapshot.md#L789)、[L808](2026-12-14-prd-v2.8-reviewed-snapshot.md#L808)） | **严重缺失** | L781 并发锁已纳入批量删除自动化 ✅；**但 L808 状态机明确写「这张表只管走服务端的任务（含合并的参数模式与『拆分多行』的自动化模式）」直接漏掉批量删除自动化**；**L780（用户中途终止任务）高危警示只写了「清空目标表」，完全未定义批量删除自动化被终止或超时后的行为与红线**（确认框与回执须红色警示已删/已清空不可撤销、目标表处于半删/半清空残缺态、精确报已删/跳过/剩余估算数、超时/异常不自动重试避免视图变化扩大误删、彻底停下后释放目标表锁）。 |
| **第 8 节 计量与付费边界**（[L815–817](2026-12-14-prd-v2.8-reviewed-snapshot.md#L815-L817)） | **局部漏同步** | L815 计量与 L816 硬限额已纳入批量删除自动化 ✅；但 **L817 付费边界仍写「走服务端的两种模式（合并的参数模式、『拆分多行』的自动化模式）」**，漏了批量删除自动化（及批量删除手动模式免费归属）。 |
| **第 9 节 技术约束与形态**（[L835](2026-12-14-prd-v2.8-reviewed-snapshot.md#L835)、[L843](2026-12-14-prd-v2.8-reviewed-snapshot.md#L843)、[L966](2026-12-14-prd-v2.8-reviewed-snapshot.md#L966)） | **局部漏同步** | L843 服务端四件事已纳入批量删除自动化 ✅；但 **L835 授权方式仍写「走服务端的两种模式」**，**L966 服务端非功能要求「长任务」表漏了批量删除自动化**（2 万～20 万行批量删除必然是长任务，须异步 + 目标表互斥 + 评估 Workflows 续跑）。 |
| **第 10 节 指标与埋点**（[L993](2026-12-14-prd-v2.8-reviewed-snapshot.md#L993)、[L1016–1018](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1016-L1018)） | **局部漏同步** | L993 北极星只写「合并和拆分」；**L1018 `params_generated` 埋点完全漏了批量删除自动化参数属性（删整视图 vs 清指定列、列数）**，用途列仍写「两种插件的自动化模式使用率」。 |
| **第 12 节 边界与技术栈**（[L1042](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1042)、[L1049](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1049)） | **同段自相矛盾** | L1042 仍写「待 M-1 采集回填」；L1049 前半句写三者自动化均由合并服务端统一执行，后半句却只写服务端承接「合并的参数模式、『拆分多行』的自动化模式」，同段漏掉批量删除。 |
| **第 14 节 M3、M0.5c 与 §14.1**（[L1070](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1070)、[L1074](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1074)、[L1089](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1089)） | **局部缺失** | M3（L1074）与 M0-02（L1084）已覆盖；但 **M0.5c（L1070）漏了批量删除插件的 D-2「最近的执行 / 终止」页与本地配置导入导出**；**M0-07（L1089）接口兼容评估仅提 `batch_merge_tables`，未评估原版批量删除 `batch_delete_data`（及 `batch_split_rows`）请求体是否直切兼容**（若兼容原版 `FIELD_NAME_LIST: []`，更须显式校验防误删）。 |
| **第 15 节 风险表**（[L1138](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1138)） | **缺自动化高危项** | L1138 已补冻结清单与 D-2 终止，但未列入「自动化模式下视图/字段变更或隐式空数组语义导致误删整视图/整表」风险及故障安全拒跑对策。 |

#### 3. 项目方 2026-12-14 两项新决定（不做对接人事前核实、插件换新名称）清理核对

两项决定已在决策记录 [L635](2026-12-14-prd-v2.8-reviewed-snapshot.md#L635)、[L447](2026-12-14-prd-v2.8-reviewed-snapshot.md#L447)、[L585](2026-12-14-prd-v2.8-reviewed-snapshot.md#L585)、[L1026](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1026)、[L1068](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1068)、[L1133](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1133)、[L1171](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1171)（Q19）、[L1175](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1175)（Q23）落定，但仍有 **4 处未清理干净导致前后打架（并入 P2-5 / P3-2）**：
1. **[L625](2026-12-14-prd-v2.8-reviewed-snapshot.md#L625)**（决策记录「飞书官方的对接人」）：仍写「在 M-1 问清三件事：官方现在有没有原生的多表合并；客服现在怎么答复；上架后客服会不会把用户指引过来」，与紧随其后的 [L635](2026-12-14-prd-v2.8-reviewed-snapshot.md#L635) 直接打架；
2. **[L1027](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1027)**（第 11 节「飞书官方原生能力」）：同行左列写「现在是否仍如此，M-1 核实」，右列写「2026-12-14 M-1 扫描...事前不另向对接人核实」，左右两列打架；
3. **[L396](2026-12-14-prd-v2.8-reviewed-snapshot.md#L396)**（第 1 节）与 **[L446](2026-12-14-prd-v2.8-reviewed-snapshot.md#L446)**（第 2.4 节）：仍留着「现在是否仍如此，M-1 核实」未更新为 M-1 已扫结果与取消事前核实；
4. **[L401](2026-12-14-prd-v2.8-reviewed-snapshot.md#L401)**（第 1 节）：引用 Q19 时仅写 2026-12-11 不下架旧版，未补「2026-12-14 决定换新名称」。

---

### 专项三：全仓一致性与 §14.1（M0-01～M0-23）收口核对

#### 1. 关联文档同步核对（共检出 7 处失步，见 P2-6 与 P3-2）

| 文件 | 同步状态 | 具体失步位置 |
|---|---|---|
| [PROJECT-CLAUDE.md](../CLAUDE.md) | 大部分同步，**3 处失步** | ① **[L36](../CLAUDE.md#L36)**（§3 后端架构）写「接收多维表格自动化发来的合并和拆分请求」，**漏了「批量删除请求」**（与同文件 [L15](../CLAUDE.md#L15) 矛盾）；② **[L85](../CLAUDE.md#L85)** 写 `live-test-20260903.md（2026-09-03 做的，此后没有复测）`（与 [L18](../CLAUDE.md#L18)/[L95](../CLAUDE.md#L95) 矛盾）；③ [L48](../CLAUDE.md#L48) 写 UIBuilder 是「M0 的第一项验证」（§14.1 编号为 M0-11，P3）。 |
| [docs/rebuild-spec-frontend-plugins.md](../rebuild-spec-frontend-plugins.md) | **4 处失步（含 2 处核心规则失步）** | ① **[L73](../rebuild-spec-frontend-plugins.md#L73)**（拆分多行增量拆分）仍停留在 **PRD v2.7 旧双判据**（「已在集合里的原始父记录直接跳过」），**完全未同步 v2.8 的原子写入、`0 < M < N` 完整度补齐、已拆未删、O(1) 过滤点查与 M0-23**；② **[L149](../rebuild-spec-frontend-plugins.md#L149)**（统一技术要求）写碰到自有服务端的①②只列「拆分多行」，**漏了「批量删除」的自动化与 D-2 查/停页**（与同文件 [L7](../rebuild-spec-frontend-plugins.md#L7)/[L134](../rebuild-spec-frontend-plugins.md#L134) 矛盾）；③ **[L24](../rebuild-spec-frontend-plugins.md#L24)** 仍留 9 月「文本拆分多列当前已坏永不写入」旧结论（与 [L9](../rebuild-spec-frontend-plugins.md#L9) 矛盾）；④ **[L115](../rebuild-spec-frontend-plugins.md#L115)** 仍写「重建前以复测为准（M-1）」。 |
| [docs/rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md) | 大部分同步，**1 处失步** | **[L35](../rebuild-spec-merge-plugin.md#L35)**（配置项 9 更新合并索引字段）仍写「仅文本/公式类型」，未同步 PRD v2.8 D-5（[L689 ①](2026-12-14-prd-v2.8-reviewed-snapshot.md#L689)）开启去重时支持 7 类字段确定性转文本作去重与更新索引。 |
| [docs/user-group-scan-20261211.md](../user-group-scan-20261211.md) | 基本同步，1 处历史备注 | [L164](../user-group-scan-20261211.md#L164) 已同步「现为 v2.8」；[L176](../user-group-scan-20261211.md#L176) 仍写「功能清单在 M-1 采集」（属历史纪要，可顺手加括号注已采集，P3）。 |
| [evidence-index.md](2026-12-14-review-prd-v2.8-evidence-index.md) | 全部通过 | PRD 引用的 75 个 `#位置号` 全部能在纪要中找到对应行（[L396–398](2026-12-14-review-prd-v2.8-evidence-index.md#L396-L398)）。 |

#### 2. §14.1（M0-01～M0-23）与研发流程收口核对

- **编号引用一致性**：§14.1 全部 23 项（[L1083–1105](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1083-L1105)）与正文所有 `M0-01`～`M0-23` 引用一一对应，无错号、无断链，生效正文未检出未挂号的裸「M0」技术承诺。
- **必过主线一致性**：[L1069](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1069)、[L1083–1085](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1083-L1085)、[L1113](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1113) 及 [PROJECT-CLAUDE.md L72](../CLAUDE.md#L72) 全部统一为 **M0-01①②、M0-02、M0-03** 三项必过主线（准确剥离可降级子项 M0-01③）。
- **流程对照（核对 [external-facts.md](2026-12-14-review-prd-v2.8-external-facts.md#L528-L551) 辛部分原文）**：
  - M0.8 前置起点已写死（M0 全部 23 项书面结论落盘且必过主线全通过 + M0.5a 确认），对应第 4–7 步前半（`/opsx:propose → 门控 1A → 脚手架 → writing-plans → 门控 1B`），切轨点 A/B 原文一致，无跳步；
  - M1 对应第 7 步后半至第 10 步，退出标准全部可判定（「有效执行」与「系统侧失败 0 次」已量化，门控 2/3/Review/E2E/archive 齐全）；
  - M3 明确使用独立 OpenSpec `change-id`，不再阻塞 M1 归档，且不省任何一道门控；
  - M4 在归档后走存量流程，前置条件明确。
- **§14.1 仅有的 2 处内容补强项**：
  1. **M0-07（[L1089](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1089)）** 须补入「原版批量删除 `batch_delete_data`（及拆分多行 `batch_split_rows`）请求体直切兼容评估」（归入 P1-1）；
  2. **M0-23（[L1105](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1105)）** 退路须注明「源表回写『已拆分标记』在跨表拆分下需源表写权限」（归入 P2-4）。

---

## 三、当前残留/新发现问题清单（按 P0–P3 排序）

### P0（致命）

**无。**

### P1（严重，共 1 个，均在已定决策之内改 PRD 即可）

| 编号 | 问题 | 精确行号 | 一句话改法 | 是否影响已定决策 |
|---|---|---|---|---|
| **P1-1** | **「批量删除自动化模式」全链路故障安全红线、状态机/终止闭环与多章节自洽缺失**：M-1 确认原版批量删除含自动化服务端接口且以 `FIELD_NAME_LIST: []` 隐式触发「删整视图」；在 v1 不做撤销前提下，PRD 未定义自动化模式防误删故障安全红线（显式区分删行/清列、指定列失效严禁降级删整视图、视图失效严禁降级删整表、自动化生成高危表名确认与单次删除熔断），第 7 节状态机与 D-2 终止红线均漏掉批量删除自动化，且第 4.1/4.2/6/8/9/10/12/14/15 节存在 10 处漏同步 | [L519–527](2026-12-14-prd-v2.8-reviewed-snapshot.md#L519-L527)、[L540](2026-12-14-prd-v2.8-reviewed-snapshot.md#L540)、[L552](2026-12-14-prd-v2.8-reviewed-snapshot.md#L552)、[L725–727](2026-12-14-prd-v2.8-reviewed-snapshot.md#L725-L727)、[L755](2026-12-14-prd-v2.8-reviewed-snapshot.md#L755)、[L757](2026-12-14-prd-v2.8-reviewed-snapshot.md#L757)、[L780](2026-12-14-prd-v2.8-reviewed-snapshot.md#L780)、[L789](2026-12-14-prd-v2.8-reviewed-snapshot.md#L789)、[L808](2026-12-14-prd-v2.8-reviewed-snapshot.md#L808)、[L817](2026-12-14-prd-v2.8-reviewed-snapshot.md#L817)、[L835](2026-12-14-prd-v2.8-reviewed-snapshot.md#L835)、[L966](2026-12-14-prd-v2.8-reviewed-snapshot.md#L966)、[L993](2026-12-14-prd-v2.8-reviewed-snapshot.md#L993)、[L1018](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1018)、[L1049](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1049)、[L1070](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1070)、[L1089](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1089)、[L1138](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1138) | 在第 5 节补批量删除自动化四条故障安全红线（自建参数显式 `action_mode` 区分删行/清列、任一指定列不存在整笔拒跑绝不降级删整视图、`VIEW_ID` 失效/为空整笔拒跑绝不降级删整表、生成「整视图删除」自动化参数过表名确认且服务端受单任务行数硬限额保护）并补反向验收；在第 7 节 [L780](2026-12-14-prd-v2.8-reviewed-snapshot.md#L780)/[L789](2026-12-14-prd-v2.8-reviewed-snapshot.md#L789)/[L808](2026-12-14-prd-v2.8-reviewed-snapshot.md#L808) 把批量删除自动化纳入状态机、D-2 终止不可撤销残缺警示与禁止自动重试规则；同步更新第 4.1 路径 E（补清列与自动化旅程）、第 4.2 异常表、第 6 节 L755/L757、第 8 节 L817（改为三种走服务端模式）、第 9 节 L835/L966、第 10 节 L993/L1018、第 12 节 L1049、M0.5c（补 D-2 页）、M0-07（补 `batch_delete_data`/`batch_split_rows` 兼容评估）及第 15 节 L1138 | **否**（完全在 Q25 与 D-2 已定决策之内） |

### P2（一般，共 6 个）

| 编号 | 问题 | 精确行号 | 一句话改法 | 是否影响已定决策 |
|---|---|---|---|---|
| **P2-1** | **D-2 授权码失效联动「标为待刷新」语义含糊**：[L686 ②](2026-12-14-prd-v2.8-reviewed-snapshot.md#L686) 未明示「待刷新」是否等同服务端立即拒绝旧凭据，易与 [L686 ③](2026-12-14-prd-v2.8-reviewed-snapshot.md#L686) 产生实现歧义 | [L686](2026-12-14-prd-v2.8-reviewed-snapshot.md#L686)、[L758](2026-12-14-prd-v2.8-reviewed-snapshot.md#L758) | 写死「服务端检测到授权码失效时自动吊销该表历史凭据并标记待刷新，立即拒绝旧凭据查询/终止，需通过有效访问证明重新签发」 | 否 |
| **P2-2** | **老用户无溯源列首跑保护（原 P2-11）缺少无界面自动化服务端兜底**：[L582](2026-12-14-prd-v2.8-reviewed-snapshot.md#L582) 针对改地址迁移的自动化拆分用户写「强制走预览与阻断式确认」，无界面请求无法弹窗确认 | [L582](2026-12-14-prd-v2.8-reviewed-snapshot.md#L582)、[L709 ④](2026-12-14-prd-v2.8-reviewed-snapshot.md#L709) | 补充自动化模式规则：整表/视图自动化检测到目标表非空且无 `Source Record ID`（或非空数为 0）时，服务端默认拒跑并在回执指引用户确认后带显式首跑确认标志（或通过插件生成新参数）执行 | 否 |
| **P2-3** | **增量拆分完整度机制 3 处细化缺口**：①「拆分行序号」未定固定英文系统字段名、类型与同名冲突规则；② 单字段拆分未设单条展开上限导致「天然单批原子写入」前提仅对 D-3 成立；③ 未声明修改已拆父记录的待拆分字段（或人工删部分子行）会触发 `0 < M < N` 补齐混合旧新行 | [L662](2026-12-14-prd-v2.8-reviewed-snapshot.md#L662)、[L687](2026-12-14-prd-v2.8-reviewed-snapshot.md#L687)、[L709 ①②⑤](2026-12-14-prd-v2.8-reviewed-snapshot.md#L709) | 为「拆分行序号」指定固定英文系统字段名（如 `Source Split Index`，三语固定、沿用同名冲突规则）；将单条展开上限（200 行初值）一并适用于单字段拆分；在 [L709 ⑤](2026-12-14-prd-v2.8-reviewed-snapshot.md#L709) 明示 `0 < M < N` 仅用于未改待拆分字段的中断修复，改动待拆分字段须先删全部旧子行重跑 | 否 |
| **P2-4** | **M0-23 整表读取上限「转异步 vs 硬拒绝」混写，且退路未提示源表写权限升级**：[L709 ③](2026-12-14-prd-v2.8-reviewed-snapshot.md#L709) 将同步转异步阈值与读取硬上限混写；[L1105](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1105) 退路回写源表标记会改变跨表拆分源表只读前提 | [L709 ③](2026-12-14-prd-v2.8-reviewed-snapshot.md#L709)、[L1105](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1105)（M0-23） | 区分「整表比对同步转异步阈值」与「单次比对读取硬上限（超限拒跑防刷爆额度）」均由 M0-23/M0-21 实测定稿；在 M0-23 退路注明「跨表拆分回写源表标记需源表写权限，触发退路时同步评估权限与增量复核」 | 否 |
| **P2-5** | **PRD 内部 9 处 M-1 / 2026-12-14 旧文案残留，且第 15 节「竞品先上」风险失实**：风险表 [L1134](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1134) 仍评「低」且写「其他公司可能先上线、M-1 扫描市场」，无视已发现的免费直接竞品「多表合并助手」；多处仍留「待 M-1 核实/采集」与 [L625](2026-12-14-prd-v2.8-reviewed-snapshot.md#L625)/[L1027](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1027) 同表打架 | [L10](2026-12-14-prd-v2.8-reviewed-snapshot.md#L10)、[L396](2026-12-14-prd-v2.8-reviewed-snapshot.md#L396)、[L446](2026-12-14-prd-v2.8-reviewed-snapshot.md#L446)、[L625](2026-12-14-prd-v2.8-reviewed-snapshot.md#L625)、[L631](2026-12-14-prd-v2.8-reviewed-snapshot.md#L631)、[L1027](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1027)、[L1042](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1042)、[L1134](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1134)、[L1177](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1177) | 将 [L1134](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1134) 改写为「直接竞品『多表合并助手』已免费上架（当前仅自动化后端证书过期），若其续签证书恢复自动化将加剧竞争；可能性调为中，对策为以长期稳定服务端+高阶能力+五件套差异化建立壁垒并持续监测」；其余 8 处统一清理为「2026-12-14 M-1 已完成 / 取消事前核实」 | 否 |
| **P2-6** | **全仓 3 份关联文档 7 处失步（含拆分规格书停在 v2.7 旧双判据与漏批量删除服务端外连）** | [rebuild-spec-frontend-plugins.md](../rebuild-spec-frontend-plugins.md#L24) L24/L73/L115/L149；[PROJECT-CLAUDE.md](../CLAUDE.md#L36) L36/L85；[rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md#L35) L35 | 同步更新前端规格书 L73（对齐 v2.8 完整度双判据与 O(1) 点查）、L149（补批量删除自动化与 D-2 外连）、L24/L115（清 M-1 旧结论）；同步 `PROJECT-CLAUDE.md` L36（补批量删除请求）与 L85（改已复测）；同步合并规格书 L35（补 D-5 去重 7 类字段转文本索引） | 否 |

### P3（优化建议，共 4 个）

| 编号 | 问题 | 精确行号 | 一句话改法 | 是否影响已定决策 |
|---|---|---|---|---|
| **P3-1** | **局部笔误与旧词残留**：[L902](2026-12-14-prd-v2.8-reviewed-snapshot.md#L902)「同步执行的小结果可以直接在响应里下发，不落盘；」整句重复两遍；[L765–766](2026-12-14-prd-v2.8-reviewed-snapshot.md#L765-L766) 仍写「不保存授权码」，与 [L859](2026-12-14-prd-v2.8-reviewed-snapshot.md#L859)/[L901](2026-12-14-prd-v2.8-reviewed-snapshot.md#L901) 短任务不落库/长任务 TTL 暂存措辞略有出入 | [L765–766](2026-12-14-prd-v2.8-reviewed-snapshot.md#L765-L766)、[L902](2026-12-14-prd-v2.8-reviewed-snapshot.md#L902) | 删去 L902 重复句；将 L765–766 改为「不长期保存授权码（仅长任务续跑期 TTL 内加密暂存并立即销毁）」 | 否 |
| **P3-2** | **次要口径与编号细节同步**：[L401](2026-12-14-prd-v2.8-reviewed-snapshot.md#L401) 未同步 2026-12-14 换新名称；[L722](2026-12-14-prd-v2.8-reviewed-snapshot.md#L722)「不再如原版静默无写入」可按复测加「在特定表结构下」限定；[L1070](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1070) M0.5a 退出标准可挂入以竞品 4 步向导与样例预览为最低交互基线；[L759](2026-12-14-prd-v2.8-reviewed-snapshot.md#L759)/[L765](2026-12-14-prd-v2.8-reviewed-snapshot.md#L765)/[L1143](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1143) M0 编号可细化至 `M0-15`/`M0-01③`；[PROJECT-CLAUDE.md L48](../CLAUDE.md#L48)「第一项验证」改为 `M0-11`；[user-group-scan-20261211.md L176](../user-group-scan-20261211.md#L176) 补注已采集 | 同左 | 改版时一并顺手订正 | 否 |
| **P3-3** | **D-5「首次空键写入 → 二次补填去重键」跨次边界行为未写明** | [L689 ③⑥](2026-12-14-prd-v2.8-reviewed-snapshot.md#L689) | 在 M0.8 设计文档写明源记录由空键补填为非空键后，目标表原空键行如何处理（未开同步删除时保留并提示，或按 `Source Record ID` 合并更新） | 否 |
| **P3-4** | **换新名称后的存量搜索覆盖验证未挂入 M2 检查项** | [L635](2026-12-14-prd-v2.8-reviewed-snapshot.md#L635)、[L1073](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1073)、[L1133](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1133) | M2 上架准备时核对 5 个插件新名称的副标题与简介覆盖「多维表格 合并 / 拆分 / 批量删除」等高频检索词 | 否 |

---

## 四、最终门禁结论

1. **是否实现 0 P0 / 0 P1 清零**：**0 个 P0 已保持，但 P1 尚未完全清零，当前还剩 1 个 P1（P1-1）**。
   - 第五轮检出的全部 4 个 P1（D-2 凭据、增量拆分完整度、增量拆分大容量查询成本与 M0-23、D-5 空键两级匹配）**均已彻底清零**；
   - 唯一未清零的 **P1-1** 属于本次回填 M-1「批量删除双模式（含自动化参数模式）」新引入的全链路安全护栏、状态机/终止闭环与多章节收口缺口。

2. **能否放行（迁出历史表至 `CHANGELOG.md` → 启动 M0 → M0.5 原型）**：
   - **暂不建议直接勾选 [L1213](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1213) 放行进入 M0.5 原型，亦暂不迁出 `CHANGELOG.md`**。
   - **推荐推进方式（零浪费、最干净）**：P1-1 及 6 个 P2 均无需项目方改决策、纯属文档修补（预计 1 小时内可改完为 v2.9，并同步修复 3 份关联文档的 7 处失步），改完后只需对**批量删除自动化全链路与 6 个 P2 改动点**做一次 5 分钟的定点核对确认 0 P0 / 0 P1，随后立即勾选 [L1213](2026-12-14-prd-v2.8-reviewed-snapshot.md#L1213)、迁出历史表至 `CHANGELOG.md`，正式放行 **M0（§14.1 M0-01～M0-23）→ M0.5 原型**。
   - （若项目方极需立刻并行推进技术探路，M0-01、M0-02、M0-03 三项必过主线与 P1-1 无阻塞依赖，可先行实测，但**必须先补齐 P1-1 并清零后，方可进入 M0.5 原型与 M0.8 提案**，且 M0-07 应带入 `batch_delete_data` / `batch_split_rows` 兼容评估。）

3. **未清零 P0/P1 的三类归口**：

| 编号 | 归类 | 说明 |
|---|---|---|
| **P1-1** | **必须改 PRD**（主体）；接口是否兼容原版 `batch_delete_data` 请求体顺带归入 **必须到 M0 才能查证**（M0-07） | 无须项目方做任何新决策；直接补齐批量删除自动化的故障安全防误删红线、第 7 节状态机与 D-2 终止闭环，以及全篇漏同步章节即可清零。 |

---

## 五、阅读范围与工具调用说明

- **已通读的文件（全部位于工作区 `/tmp/fsg-review-v28` 内）**：
  - [AGENTS.md](../../scripts/review/build_review_workspace.py)（全文）
  - [check-prd/SKILL.md](~/.claude/skills/check-prd/SKILL.md)（全文）
  - [check-prd/references/appendices/check-prd-appendix-veto.md](~/.claude/skills/check-prd/references/appendices/check-prd-appendix-veto.md)（全文）
  - [PRD.md](2026-12-14-prd-v2.8-reviewed-snapshot.md)（v2.8 全文，1213 行分块完整通读）
  - [docs/reviews/2026-12-14-antigravity-claude-sonnet-5-5-review-prd-v2.7.md](2026-12-14-antigravity-claude-sonnet-5-5-review-prd-v2.7.md)（全文）
  - [docs/m1-market-and-retest-20261214.md](../m1-market-and-retest-20261214.md)（全文）
  - [PROJECT-CLAUDE.md](../CLAUDE.md)（全文）
  - [docs/rebuild-spec-merge-plugin.md](../rebuild-spec-merge-plugin.md)（全文）
  - [docs/rebuild-spec-frontend-plugins.md](../rebuild-spec-frontend-plugins.md)（全文）
  - [docs/user-group-scan-20261211.md](../user-group-scan-20261211.md)（全文）
  - [external-facts.md](2026-12-14-review-prd-v2.8-external-facts.md)（全文，含甲至辛各部分）
  - [evidence-index.md](2026-12-14-review-prd-v2.8-evidence-index.md)（全文）
  - [docs/live-test-20260903.md](../live-test-20260903.md)（全文）
  - [docs/manual-split-rows.txt](../manual-split-rows.txt)（全文）
  - [docs/manual-merge-plugin.txt](../manual-merge-plugin.txt)（L1–300，核对索引字段类型、视图缺失行为与异步参数）
- **未读的文件及原因**：
  - `docs/manual-merge-plugin.txt` L301–765、`docs/manual-split-to-table.txt`：按需查阅文件，本轮增量核查不涉及第 6–11 节新改写，且「拆分至数据表」手册正文为空。
  - `docs/reviews/2026-12-14-prd-v2.7-reviewed-snapshot.md`：按需查阅文件，第五轮报告与 v2.8 修订/回填记录已完整给出改动对照，未产生歧义。
  - `check-prd/references/dimensions/` 与其余附录：按需查阅文件，本轮增量复核按要求以 `SKILL.md` 及重大风险项附录为基准。
  - 工作区外文件（`scripts/check_prd_structure.py`、`../CLAUDE.md`、`../CONTEXT.md`、`docs/specs/2026-09-03-frontend-plugins-v1.md` 等）：遵循边界未读取工作区以外路径，相关外部事实均依据 [external-facts.md](2026-12-14-review-prd-v2.8-external-facts.md) 原文摘录核验。
- **工具调用情况**：全程仅使用 `read_file` 读取工作区内文件，**未调用任何终端命令、未创建/修改/删除任何文件、无任何工具调用被拒**。
