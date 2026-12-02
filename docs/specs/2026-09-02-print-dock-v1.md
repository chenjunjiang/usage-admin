# SPEC：飞书多维表格·打印台边栏插件（v1.2）

> 状态：**门控通过**（codex 3 轮评分 5 → 6 → **7**，≥7 达标；放行条件 4 P1 + 4 P2 已全部写回 SPEC，见各节标注）
> 日期：2026-09-02（v1.2 修订 2026-09-02）
> 上游：PRD.md 候选簇第 2 项 + 生成捷径 PRD P0「标签排版下载」+ 系列前三包（生成/识别/水印）
> 形态：**多维表格边栏插件**（block SDK，系列首个非 FaaS 形态——用户已拍板）

---

## Context

记录要变成纸：二维码标签贴实物（生成包 P0 配套）、出库单/报名表套打、排版图存档。官方「排版打印」覆盖部分场景，但需求池证实五条缝隙（2026-09-02 查证）：

| 缝隙 | 需求原话证据 | +1 |
|---|---|---|
| 官方贵/限额（200 次/月，"69 一个月个人用不起"） | rec1VTeDO1 / reckLACZGy / rec5LLzeYl | 5/2/2 |
| 个人版装不上（需企业管理员授权，授权失败） | recnd69BGg | 0 |
| Word 模板套打 PDF 官方无 | rec27qYRbyaINY（2026-05） | 1 |
| 排版→图片存附件列官方无 | rec3nJqZfV | 6 |
| 模板不持久（每次重进重设计） | rec27oZD4GIJ0x（2026-05） | 2 |

**范围（用户已拍板 A+B+C 全做）**：A. 标签批量排版打印；B. Word 模板套打；C. 排版→图片写回附件列。

## Verified Current State（证据链，2026-09-02 查证）

| 事实 | 证据 |
|---|---|
| 字段捷径 formItems 仅 6 种组件，**无文件上传组件**——Word 模板上传在 FaaS 形态不可行 | server-api dist/index.d.ts:528 |
| 边栏插件支持**多记录选择**：`view.getSelectedRecordIdList() -> string[]`（返回顺序暂按视图顺序使用，**待 Task 0.3 验证**） | 官方 js-sdk 文档 /api/view/grid |
| 边栏插件**附件写回直传 File**：`attachmentField.setValue(recordId, file)`；**对现有多附件是覆盖还是追加未验证，列 Task 0** | 官方 js-sdk 文档 /api/field/attachment |
| 边栏插件**附件读取**：`getValue -> IOpenAttachment[]`（token/name/size/type）；`getAttachmentUrls -> string[]`（**10 分钟临时 URL**） | 官方 js-sdk 文档 /api/field/attachment |
| **上架链路：GitHub 仓库 -> Vercel 导入 -> xxx.vercel.app（审核用 URL）-> 上架表单**（2026-09-07 改定 Vercel，Replit 弃用）；官方指南写明**发布后由官方托管部署**——Vercel 是开发/审核通道，生产托管为官方 | 官方 js-sdk 文档 /start/release |
| 边栏插件 = 浏览器 iframe Web 应用：DOM/Canvas/字体/打印全部浏览器原生 | 官方 js-sdk 文档 |
| **`window.print()` 在飞书 iframe 中行为未验证**（sandbox/用户手势/桌面端差异）——Task 0 阻断门槛 | codex 门控指出 |
| **iframe 内 localStorage 可能被分区/禁用/清理**（第三方存储策略）——需降级方案 | codex 门控指出 |
| Word 高保真转 PDF 客户端无轻量方案；docxtemplater 填模板出 .docx 成熟（纯 JS） | 库调研 |
| **docxtemplater 官方占位解析 API 可处理 Word 跨 run 拆分**（禁正则提取 XML） | docxtemplater 文档 |
| 临时附件 URL 用于 Canvas 导出存在 **CORS 污染风险**（能显示 ≠ 能导出）——Task 0 验证 | codex 门控指出 |

## Proposed Change

新建独立仓库 `feishu-print-dock`（边栏插件「打印台」）。React + `@lark-base-open/js-sdk` + Vite，fork 官方插件模板。**依赖全部 npm 内嵌，禁 CDN/外链/遥测**（隐私承诺见下）。

**隐私口径（codex 修正，替代"数据不出飞书"过度表述）**：记录与模板内容**不主动上传**任何服务器（全部计算在浏览器内）；仅加载静态页面时托管方可见 IP/UA/Referer 元数据；网络白名单 = 托管域 + feishu 域名，验收用浏览器 Network 面板全量核对。

**MVP 范围**：
- A. 标签排版打印：选标签附件字段 + 标题文字字段 → 网格（行×列可调，A4）→ 打印/下载 PDF
- B. Word 套打：上传 .docx 模板（`{字段名}` 文本占位）→ **批量填好 .docx（zip 下载）+ 单条预览打印**；**批量 PDF/批量打印 v2**（合并文档，诚实标注）
- C. 排版→附件：**每条记录写回该条的单件排版产物**（A = 该记录单标签图；B = 该记录套打渲染图），不写整页副本
- 持久化：**配置（localStorage）+ DOCX 模板文件（IndexedDB）双持久**（rec27oZD4GIJ0x 诉求；localStorage 5MB 配额放不下 10MB 模板）

### Implementation Details

**仓库与工程**：
- `feishu-print-dock/`（新 GitHub 仓库，Replit 导入源；**GitHub 仓库为代码真源，托管可迁移**）
- Vite + React + TS + vitest；上架门控加：依赖许可证审计 + 包体积预算（首屏 gzip < 2MB）+ 大计算移 Web Worker 策略
- **官方静态托管契约**（docs/官方边栏插件开发指南.md 硬要求）：`package.json.output="dist"`、dist 提交入仓库（从 .gitignore 移除）、Vite `base:'./'` 相对路径、**hash 路由（禁 history）**
- **i18n 上架硬要求**：i18next + `locales/zh|en|jp.json` 三语全量（指南明示市场插件必须，审核阻断项）
- **设计规范**（指南硬要求）：垂直布局适配侧栏宽度拖拽；`useTheme` hook（bridge.getTheme + onThemeChange）浅深主题；UIBuilder 优先、自定义样式符合 Base 开放设计规范
- **变化监听**（指南硬要求）：base/table/view/field/record/selection 变化即时响应（切表后旧字段配置失效重校验 + 明确提示，禁继续使用旧配置）；初始化无法获取数据结构时给出引导提示
- 批量数据操作走批量接口（getRecords/setRecords，指南性能要求）
- 排版引擎 `src/engine/` 纯函数（可单测）：grid 计算、占位解析、字段序列化

**A. 标签排版**：
```ts
// 1. recordIds = await view.getSelectedRecordIdList()（暂按返回顺序，待 Task 0.3 验证）；
//    空选择 -> 显式提示「请先选择记录」（锁：无「视图全量」入口）；
//    >200 条 -> 阻止执行 + 提示分批（不静默截断）
// 2. 表单：标签图片字段（附件，多附件取第 0 个并 UI 注明）、标题字段（可选）、
//    网格行×列（默认 4×8）、页边距档位、边框开关；前 5 条预览确认顺序
// 3. 附件 URL 策略（codex 修正 10 分钟时效）：按页即时获取（不一次性全取），
//    记录获取时间戳，<img> 加载或绘制 401/403 时按 recordId 重取一次；
//    ObjectURL 用完即 revokeObjectURL
// 4. 排版：CSS grid @page A4（mm 为布局真源；px 换算仅用于 raster 出口，分页舍入误差处理）
// 5. 出口：
//    a. window.print()（Task 0 阻断门槛：飞书桌面端 + Chrome 验证触发/@page/背景图；
//       失败备选 = 新 tab 打开排版页打印）
//    b. jsPDF 直出（图片型 PDF，UI 明示文字不可选）：
//       html2canvas scale = 150/96 ≈ 1.5625（目标画布锁 1240×1754px = A4@150dpi，
//       禁「scale=2≈150dpi」错误换算；断言 PDF 页面物理尺寸 210×297mm），
//       单页 ≤16M px，按页渲染即释放，
//       输出 >50MB 预估超限 -> 提示分批
// 输入图片格式白名单：PNG/JPEG/WebP；HEIC/SVG/GIF 不支持显式提示；EXIF 旋转浏览器 <img> 原生处理
```

**B. Word 套打**：
```ts
// 1. <input type=file accept=.docx>（≤10MB）；zip bomb 防线（顺序锁：
//    **先读 ZIP central directory 预检**（文件数 ≤1000 / 声明解压总大小 ≤100MB /
//    单文件 ≤50MB / 压缩比 ≤100:1），不合格直接拒绝不进入解压——但声明值不可信，
//    **解压期间按实际输出字节实时硬限流**（累计 >100MB 立即终止 Worker）；
//    受限工作集内解析全部 .rels：**超链接关系且协议 ∈ {http, https, mailto, tel} 放行；
//    其余 `TargetMode="External"` 一律拒绝；.rels 不是合法 XML 时同样拒绝**
//    （2026-12-02 修订，原为「拒绝任何 External」：Word 原生超链接就是这种关系，
//    按原规则任何带超链接的模板都传不上来。超链接在渲染时不发起请求，不影响隐私承诺；
//    协议用白名单，javascript:/data:/file: 等都落在拒绝侧。
//    见 docs/evidence/2026-12-02-print-dock-word-merge-fixes.md）；
//    **解析函数永不抛异常**（2026-12-02）：压缩包目录完好、某个部件的解压流损坏时预检拦不住，
//    读部件会抛错；`extractTags` / `detectSyntaxHints` 整体兜住，读不出来返回 `not_docx`；
//    解析移 Web Worker（10s 超时 terminate）；批量生成逐条写 zip 即释放 docx 缓冲，
//    累计工作集 ≤200MB）
// 2. 占位解析：**docxtemplater 官方解析 API**（处理 Word 跨 run 拆分；禁正则）；
//    覆盖：页眉页脚/表格单元格/重复标签/相邻标签/转义字符/非法模板（显式报错）
//    （2026-12-02 修订：占位清单直接取自引擎的编译结果——引擎会替换的全部部件（正文、页眉、
//    页脚、脚注、批注、文档属性，含 .dotx / .docm 模板）与填充是同一份解析结果；
//    占位首尾含空白、循环/条件/原始 XML 等复杂占位直接拒绝并指明原写法；
//    解析错误映射为错误码 + 三语文案；一个占位都没识别到时提示常见错误写法；
//    缺失值填空串；不是有效 .docx 的文件（旧版 .doc、.odt、文件损坏）有明确提示。
//    引擎选项解析与填充共用一份，其中 `{=[ ]}` 更换分隔符语法关闭——本插件只认 {字段名}）
// 3. 占位 -> 字段映射清单：占位字段不存在 -> 红色标注 + 执行禁用
// 4. 批量 ≤50 条/批；逐记录填充出 .docx -> zip 下载（输出 zip ≤200MB 预估超限拒绝）
// 5. 预览：docx-preview 渲染单条（可选记录切换）-> window.print() 转 PDF
//    （2026-12-02：模板允许带超链接后，预览里的 <a> 一律不在插件内跳转——
//    http/https/mailto/tel 交给宿主新窗口打开，锚点和其它地址只拦不开。
//    渲染时关闭「嵌入片段」：docx-preview 默认把 altChunk 的 HTML 放进没有沙箱的 iframe，
//    模板里的脚本会在插件源里执行；关闭后这部分内容在预览和写回图片里不显示，界面给提示）
// 6. 模板文件存 IndexedDB（刷新后免重传）；配置（映射/选项）存 localStorage
// 字段值序列化（codex 修正，防 [object Object]）：v1 白名单 =
//    Text/Number/SingleSelect/DateTime/Checkbox/Url/AutoNumber；
//    优先 SDK 显示值 API，否则按类型格式化（DateTime -> 本地日期、Checkbox -> 是/否、
//    SingleSelect -> 选项文本、数组 -> 逗号连接）；其他类型显式「暂不支持」标注；时区 = 浏览器本地
```

**C. 排版→附件**：
```ts
// 粒度锁（codex 两轮修正）：每条记录写回该条单件产物，不写整页副本——
//    A=该记录单标签图；B=该条套打渲染图（多页 docx -> **每页一张图**，
//    命名 `${标题}-套打-p{N}.png`，页数 >5 截断 + 提示）；
//    **多页写回 API 契约（Task 0.2 实测后定稿）**：setValue 支持 File[] 原子多附件 ->
//    两语义均一组原子写；仅支持单 File -> 覆盖语义下逐页写会只剩末页，
//    改锁「多页合并竖排长图一张」；追加语义下逐页写（每页一附件）
// ≤50 条/批，串行流水线（读 -> 渲 -> 传 -> 释放，并发=1），可取消；
// 断点续传：记录已完成 recordId 集，重试只补失败项
// setValue 覆盖语义（Task 0.2 验证）：**以 Task 0.2 决策表为唯一规则**
//    （含非本插件附件 -> 弹窗确认；纯本插件产物 -> 直接覆盖/按名删旧写新）；
//    2026-12-02：确认放在 writeBackBatch 内部——待写记录的现有附件含非本插件文件时，
//    先调用调用方传入的确认回调，未确认则整批不渲染不写；全插件只有 writeback.ts 调用写回 SDK；
//    A 标签写回时按 recordId 现找页面上那一格再截图，写回期间会改变排版的输入禁用；
//    两处已知局限：「本插件产物」按文件名辨认（`-label.png`、`-套打-p{N}.png`），用户文件恰好同名时认不出来；
//    现有附件只在整批开始前确认一次（SDK 没有带条件的写入）——改哪一条都是产品决策，见证据文档 8.2；
//    幂等：同 recordId 同文件名重试前按 name 匹配替换，禁重复文件
// 命名：标题 = 表主字段值；空 -> recordId 短码；重名 -> 后缀(2)；Unicode 保留、ZIP 路径 sanitize
// 任务前校验：表/字段/记录存在性 + 选择集未变；任务中删除/切换 -> 失败项列入结果清单
```

**关键实现约束**：
- 每功能独立批量上限：A ≤200 条、B ≤50 条、C ≤50 条（按资源模型分列，超限阻止执行不截断）
- jsPDF 预算：scale = 150/96 ≈ 1.5625（A4@150dpi = 1240×1754px，禁 scale=2 错误换算）/ 单页 ≤16M px / 按页释放 / 输出 ≤50MB 实际字节硬校验
- docx 模板 ≤10MB + zip bomb 解压预算（上）
- 持久化键空间锁：`baseId + tableId` 维度隔离；B 的字段映射按**模板内容哈希**维度存；schema version 字段 + 迁移策略；跨表切换读取错误映射属功能性 bug（变化监听见工程段）
- 模板/配置持久化降级：localStorage/IndexedDB 不可用（隐私模式/分区存储）-> 内存态 + 横幅提示「配置不会被保存」+ 配置导入导出 JSON 兜底
- **最终产物硬校验**：PDF/ZIP 生成后读 Blob 实际字节数，超限（50MB/200MB）拒绝并释放（不止预估）
- 全部出口 UI 明示技术口径（图片型 PDF 文字不可选、B 批量打印 v2）

## Acceptance Criteria

1. 插件在测试表加载（扩展脚本 URL 方式），三功能入口可用；**个人版可安装**（Task 0.1）
2. A：选中 20 条含二维码标签的记录 → 4×4 网格（每页 16）→ 打印预览：页数=2、无溢出、标题完整（截图）；jsPDF 直出页数=2、页面物理尺寸 210×297mm、单页 1240×1754px（150dpi）、总大小 ≤50MB（页数/尺寸/图数断言）
3. A：空选择 → 显式提示；>200 条 → 阻止执行 + 分批提示
4. A：最终 jsPDF 产物按 150dpi 重渲染后 jsQR 回扫通过；人工打印最小标签样张扫码通过（留证）
5. B：上传含 `{姓名}{订单编号}` 占位 docx → 占位清单正确（含跨 run 场景）→ 3 条记录出 3 份 docx，解压 XML 逐字段断言 + **Word/WPS 打开无修复提示**（人工）
6. B：占位字段不存在 → 红色标注 + 执行禁用；非法/损坏 docx → 显式报错不卡死（zip bomb 预算触发用例）
7. B：预览单条 → 打印转 PDF 人工目检（页边距/字体/无截断）；批量打印出口 v1 不存在（UI 无此按钮）
8. C：10 条写回 → 全部成功 + 结果清单 + 附件列可打开；中途断网 → 失败项标注可断点重试，无重复文件
9. C：覆盖语义实测留证（Task 0.2）；决策表两场景分别断言——含用户附件记录弹窗确认、纯插件产物记录直接覆盖；同文件名重试按名替换
10. 持久化：配置 + DOCX 模板刷新后不丢；存储禁用场景横幅提示 + 导入导出 JSON 可用
10a. C 多页写回：2 页模板写回得 p1/p2 两附件；6 页仅写前 5 页 + 明确提示；重试无重复；File[] 原子/单 File 长图/追加逐页三种契约形态分别断言（依 Task 0.2 实测）
11. 隐私验收：Network 面板全量核对——业务操作期间除**精确 origin 白名单**外零请求（截图）；白名单逐 origin 入库（含托管域、open.feishu.cn、base-api.larksuite.com 等，Task 0.1 产出，飞书/Lark 支持边界锁定）；产物注入 CSP `connect-src` 同一份白名单（平台允许 meta CSP 时）；**CSP 配置与 Network 验收共用同一真源文件**；官方硬规「禁止将多维表格数据向外部发送」逐条对照
12. 全部组件测试通过（vitest，0 skip）；真实表格三功能 UI 端到端截图留证

## Testing Plan

| 层 | 内容 | 数量 |
|---|---|---|
| 单测 | 排版引擎：grid 计算（行列/边距/mm 真源/分页舍入） | +6 |
| 单测 | 占位解析：跨 run/页眉页脚/表格单元格/重复标签/相邻标签/转义/非法模板 | +7 |
| 单测 | 字段序列化：白名单 7 类型 + 数组连接 + 空值 + 不支持类型标注 | +6 |
| 单测 | 持久化：localStorage/IndexedDB 读写 / 禁用降级内存态 / schema 迁移 / 导入导出 | +5 |
| 单测 | 批量防线：A/B/C 上限阻止 / zip 输出预估 / jsPDF 页释放与体积预算 | +5 |
| 单测 | 写回幂等：同名替换 / 断点 recordId 集 / 重试无重复 | +3 |
| 单测 | URL 时效：按页获取 / 401 重取一次 / ObjectURL revoke | +3 |
| 单测 | 文件名：空标题/重名/Unicode/路径 sanitize | +3 |
| 组件 | 标签排版 raster -> jsQR 回扫；最终 PDF 150dpi 重渲染回扫 | +2 |
| 单测 | 持久化键空间：baseId+tableId 隔离 / 模板哈希维度 / 跨表不错读 | +3 |
| 单测 | 最终产物硬校验：Blob 字节数超限拒绝 + 释放 | +2 |
| 组件 | 主题切换（浅/深）/ 侧栏宽度自适应 / 选择集与表变化响应 | +4 |
| UI 端到端 | 真实表格三功能 + 打印兼容（桌面端+Chrome）+ Network 隐私核对 + i18n 三语切换 + 排序/筛选后顺序 | 7 项 |

## Task 0（未验证项，实施第一步闭环；1/2/4/5 为阻断门槛）

1. **托管链路**（2026-09-07 定稿：**Vercel**，用户已有现成账号；Replit 免费档休眠/冷启动风险放弃）：GitHub -> Vercel 导入 -> xxx.vercel.app -> 上架表单；**✅ 同日实测通过**：feishu-print-dock.vercel.app 在测试表自定义插件加载 + 排版 + 写回全链路 200（[验证文档](../qa/2026-09-07-print-dock-task0-verification.md)）；个人版可装性待上架后实测
2. **setValue 覆盖语义 + 写回决策表**（实测后按表执行）：**✅ 2026-09-07 实测=覆盖语义**（[验证文档](../qa/2026-09-07-print-dock-task0-verification.md)），按覆盖分支执行：
   - 覆盖语义：先读现有附件 -> 含「本次不会原样写回」的附件 -> 弹窗确认「将替换现有附件」；判定的「本插件产物」从文件名模式匹配（v1.4：`-label.png`/`-套打-pN.png` 后缀）收紧为 **expectedName 完全一致**（v1.5：调用方提供每条将写入的文件名，现有附件全部等于它才免确认；改标题前的旧产物、用户同后缀文件不再被误判为插件产物。残余盲区：用户文件恰好与本次将写入的文件名完全相同——无持久标记时不可区分，已登记）
   - ~~追加语义分支~~（不适用，实测为覆盖）
   - 决策不可实现时的降级：写回前全量列出现有附件名给用户确认
   另测：附件删除 API 存在性 + 文件数/大小限制 + **setValue File[] 多附件原子写能力**（多页写回契约定稿依据）——**残留未测，列入上架前清单**
3. js-sdk 实测：**getSelectedRecordIdList 返回顺序是否为视图顺序（假设，非事实）** —— 2026-09-07 弱证据：3 行勾选排版顺序与视图一致；排序/筛选后乱序注入测试残留未做。**同日确认：只认行复选框整行选择，单元格区域选择（Shift+方向键）返回空**（插件正确报「请先选择记录」）/ getAttachmentUrls 时效与 401 行为 / 任务中删除记录行为 / 排序与筛选后顺序一致性
4. **临时附件 URL 的 Canvas 链路（阻断门槛）**：**✅ 2026-09-07 实测通过**——tmp URL 带 `ACAO:*`，fetch cors 200；但踩中 html2canvas 默认 `useCORS:false` 静默丢图坑（不报错不污染 canvas），修复=全调用点 `useCORS:true` + 回归守卫测试（commit ba81a1d，[验证文档](../qa/2026-09-07-print-dock-task0-verification.md)）。
   原防线保留：图片过期重取仍按 `fetch -> 校验状态码 -> Blob -> ObjectURL` 链路拿状态码（<img> error 事件拿不到状态码）；**C 写回暂缓条款不触发**（CORS 实测通过）；
   飞书桌面客户端 Canvas 链路残留未测，列入上架前清单
5. **window.print 在飞书 iframe（阻断门槛）**：**✅ 2026-09-07 Chrome 实测通过**——执行排版后触发正常弹系统打印对话框，预览排版正确（[证据](../qa/screenshots/2026-09-07-print-dock-task0/03-print-dialog.png)）；**残留：飞书桌面客户端未测**（列入上架前清单）；新 tab 备选方案暂不需要
6. 存储可用性：localStorage/IndexedDB 在 iframe（含隐私模式/分区存储）桌面端+浏览器端
7. 依赖 CSP：docxtemplater/docx-preview/jsPDF/html2canvas npm 内嵌后在插件 iframe 可用（无外链需求）

## Rollback Plan

纯新增独立仓库，不影响系列三包。上架后问题：下架版本即可；本地存储无服务端状态。代码真源在 GitHub，托管可迁移。

## Effort Estimate

- 模板 fork + Task 0 阻断门槛（Replit 链路/print/setValue/CORS/存储）：1.5 天
- 记录读取层 + 排版引擎 + 打印兼容矩阵：1.5 天
- A 标签排版 + 双出口：1 天
- B Word 套打（上传/占位/填充/预览/zip/IndexedDB）：2 天
- C 写回 + 幂等 + 断点 + 防线：1 天
- 组件测试 + UI 端到端 + 隐私/压力验收：1 天
- 上架材料 + 表单 + 许可证审计：0.5 天
- 合计 ~8.5 天（CC 执行 2 天，含新栈趟路；codex 指出 6 天偏乐观，已上修）

## Files Reference

| 文件 | 动作 |
|---|---|
| `feishu-print-dock/src/engine/grid.ts` | 新建：网格排版计算（mm 真源纯函数） |
| `feishu-print-dock/src/engine/template.ts` | 新建：docx 占位解析（docxtemplater 官方 API）与填充映射 |
| `feishu-print-dock/src/engine/serialize.ts` | 新建：字段值序列化（白名单 7 类型） |
| `feishu-print-dock/src/records.ts` | 新建：选中记录读取 + 附件 URL 时效管理 |
| `feishu-print-dock/src/views/LabelPrint.tsx` | 新建：A 标签排版视图 |
| `feishu-print-dock/src/views/WordMerge.tsx` | 新建：B Word 套打视图 |
| `feishu-print-dock/src/writeback.ts` | 新建：C 写回（幂等/断点/确认弹窗） |
| `feishu-print-dock/src/persist.ts` | 新建：配置 + 模板持久化（localStorage + IndexedDB + 降级 + 键空间隔离） |
| `feishu-print-dock/locales/{zh,en,jp}.json` | 新建：三语文案（上架硬要求） |
| `feishu-print-dock/tests/*.test.ts(x)` | 新建：组件/单测 |
| 系列三包（feishu_qr_shortcut 等） | **不动** |

## Out of Scope

- 直接高保真 docx->PDF 转换与**批量打印/批量 PDF**（v1 = 批量 DOCX + 单条预览打印；v2 合并文档）
- docx 复杂占位（图片/表格/循环/条件）；v1 仅文本占位
- 可检索文字型 PDF 直出（jsPDF 图片型已明示；浏览器打印通道替代）
- 打印模板云端共享/团队同步（本地存储，v2）
- HEIC/SVG/GIF 输入（白名单外显式提示）
- tsc 条码打印机直连（recWyEqFmr 已有专门插件覆盖）
- 扫码枪出入库（v2 边栏插件，本插件趟路后单独立项）

## Related

- 生成捷径 PRD P0「标签排版下载」：PRD.md:71
- 需求板：rec27qYRbyaINY / rec3nJqZfV / rec27oZD4GIJ0x / rec1VTeDO1 / reckLACZGy / recnd69BGg
- 官方 js-sdk 文档：https://lark-base-team.github.io/js-sdk-docs/zh/
- codex 门控：第 1 轮 5/10（16 P1+13 P2，v1.1）；第 2 轮 6/10（6 P1：AC2 改 20 条 4×4、i18n 三语补齐、官方托管契约【output/dist 提交/base './'/hash 路由】、写回决策表两语义+降级、CORS 升阻断+fetch→Blob→ObjectURL、ZIP central directory 预检+Worker 超时、B 写回多页粒度【每页一图 ≤5】；7 P2 全收，v1.2）；第 3 轮 **7/10 条件放行**（4 P1：dpi 换算锁 150/96+目标画布断言、ZIP 实时字节限流+.rels External 拒绝、多页写回 API 契约依 Task 0.2 定稿【File[] 原子/单 File 长图/追加逐页】、CORS 不通则 C 暂缓上线回退范围；4 P2：顺序表述统一为假设、决策表唯一规则、多页写回验收用例、origin 清单入库+CSP 真源共用，v1.3）
- **v1.4（2026-12-02）缺陷修复**，根因与证据见 [docs/evidence/2026-12-02-print-dock-word-merge-fixes.md](../evidence/2026-12-02-print-dock-word-merge-fixes.md)：
  - B 占位解析：清单直接取自引擎编译结果，引擎会替换的占位全部列出（页眉页脚、脚注批注、文档属性、`.dotx`/`.docm` 模板正文，以及 `constructor` 这类与原型方法同名的占位——引擎自带的 `getTags()` 这几处都漏，不能用）；带空白占位、循环/条件/原始 XML 占位直接拒绝并指明原写法；缺失值填空串（原输出字面量 `undefined`）；解析错误映射为错误码（含 `not_docx`）+ 三语文案；一个占位都没识别到时提示常见错误写法
  - B 文件损坏：压缩包目录完好、某个部件的解压流损坏时，`extractTags` 原来会把解压库的异常直接抛给界面（上传后没有任何反应）。现在解析函数永不抛异常，读不出来一律 `not_docx`
  - B 引擎的 `{=[ ]}` 更换分隔符语法关闭：`{=价格}` 原来报一句英文错；`{=[ ]}` 之后的 `{占位}` 既不列出也不填充
  - B `.rels` 外部关系检查：超链接按「关系类型 + 协议白名单」放行（Transitional 与 Strict 两种命名空间），其余照旧拒绝，读不懂的 `.rels` 拒绝
  - B 预览：关闭「嵌入片段」渲染（原默认开着，模板里的 HTML 会在没有沙箱的 iframe 里执行——不是本次改动带进来的，核对时发现）；给出不拦截的提示。预览区里的超链接不在插件内跳转（见上文 B.5）
  - C 写回：Task 0.2 决策表要求的「含非本插件附件先确认」此前只在 `writeback.ts` 里定义、未接入任何调用点。现在确认放在 `writeBackBatch` 内部（调用方只传 `confirmOverwrite` 回调；未确认则不渲染不写），两个页签都走它；「是否本插件产物」按文件名完整后缀判定（`-label.png`、`-套打-pN.png`）；`tests/writeback-confirm.test.ts` 守「`src` 下只有 `writeback.ts` 出现写回表格的 SDK 方法名」
  - C 标签排版写回：原来一开始就攥住每格的 DOM 节点，写回期间排版一变，同一个节点上就是另一条记录，截错图写到原记录上。现在截图时按 `recordId` 现找，写回期间排版输入禁用
  - **未改**：Word 套打写回目标仍是表中第一个附件字段（确认文案里会点名字段）；改成可选目标属于新界面，待出原型
  - ~~核对时发现的两处 SPEC 未落实项~~：**实时字节限流已于 v1.5 落地**（见下方 v1.5 条目），死代码 `safeReadZipText` 已删除；「解析移 Web Worker」经 v1.5 实测评估后决定**继续不做**（见下方 v1.5 条目）
- **v1.5（2026-12-02）第二轮修复**，根因与证据见 [docs/evidence/2026-12-02-print-dock-word-merge-fixes.md](../evidence/2026-12-02-print-dock-word-merge-fixes.md) §9：
  - **解压实时字节限流落地**（`verifyInflateBudget`，上传与恢复共用）：zip 目录里的声明尺寸可任意伪造，此前只做声明值预检。现在把包内每个条目真实解压一遍（`DecompressionStream('deflate-raw')` 流式计数，超预算立即 `reader.cancel()`），单条目预算 = 声明值 + 64KB 余量，累计 >100MB 拒绝并按 `not_docx` 提示；STORE 条目按实际字节计。注意 pizzip 没有 JSZip 的 `unsafeOriginalSize`，声明值取条目 `_data.uncompressedSize`（第一版踩过：用错属性等于预算基线恒 0，正常 document.xml 一超 64KB 余量就被误杀，测试抓住）
  - **模板恢复失败修复**（2026-12-02 实测「面板重开后模板消失」）：① 宿主 `getSelection` 在 iframe 握手完成前调用会抛错，旧代码只调一次、失败即永远停在占位 id（`unknown:unknown` 键实证）——现在 `resolveBaseSelection` 带指数退避重试 5 次；② 占位 id 期间所有持久化读写跳过（`isPlaceholderId` 闸，视图层显式提示「尚未连接到表格」）；③ IndexedDB「库存在、版本 1、templates 表缺失」状态自愈（发现缺表关掉重开、升一版建表）；存储失败不再静默吞掉，`console.error` 留痕。注：原始故障的确切触发形态未定（当时诊断探针自身污染了现场——探针没带 upgrade 回调建了个空表库，教训入证据文档），本组修复消除的是整个故障类
  - **Worker 评估结论：继续不做**（实测数据，vitest/node 环境探针，已删）：3MB 压缩包、12000 占位、3MB 不可压嵌入图的构造 docx 上，`verifyInflateBudget` 9ms、`extractTags` 136ms、`fillTemplate` 100ms——单次解析冻结远低于可感知阈值，10MB 上限最坏情况线性外推也在亚秒级；逐条填充有进度提示。触发重估的条件（登记）：用户实测在 ≤10MB 模板上感知到卡顿（≥1s 冻结），或批量填充引入逐条进度之外的交互需求
