# SPEC：飞书多维表格·打印台边栏插件（v1）

> 状态：草案（Phase 4 review 中）
> 日期：2026-09-02
> 上游：PRD.md 候选簇第 2 项 + 生成捷径 PRD P0「标签排版下载」+ 系列前三包（生成/识别/水印）
> 形态：**多维表格边栏插件**（block SDK，系列首个非 FaaS 形态——用户已拍板）

---

## Context

记录要变成纸：二维码标签贴实物（生成包 P0 配套，"生成图片必须可打印否则贴不了实物"）、出库单/报名表套打、排版图存档。官方「排版打印」覆盖部分场景，但需求池证实五条缝隙（2026-09-02 查证）：

| 缝隙 | 需求原话证据 | +1 |
|---|---|---|
| 官方贵/限额（200 次/月，"69 一个月个人用不起"） | rec1VTeDO1 / reckLACZGy / rec5LLzeYl | 5/2/2 |
| 个人版装不上（需企业管理员授权，授权失败） | recnd69BGg | 0 |
| Word 模板套打 PDF 官方无 | rec27qYRbyaINY（2026-05） | 1 |
| 排版→图片存附件列官方无 | rec3nJqZfV | 6 |
| 模板不持久（每次重进重设计） | rec27oZD4GIJ0x（2026-05） | 2 |

**范围（用户已拍板 A+B+C 全做）**：A. 标签批量排版打印（选中多行 → 网格排版 → PDF/打印）；B. Word 模板套打（上传 docx 模板 → 按记录填充 → 下载/打印）；C. 排版→图片写回附件列。

## Verified Current State（证据链，2026-09-02 查证）

| 事实 | 证据 |
|---|---|
| 字段捷径 formItems 仅 6 种组件（SingleSelect/Input/Radio/FieldSelect/MultipleSelect/TableSelect），**无文件上传组件**——Word 模板上传在 FaaS 形态不可行 | server-api dist/index.d.ts:528 |
| 边栏插件支持**多记录选择**：`view.getSelectedRecordIdList() -> string[]` | 官方 js-sdk 文档 /api/view/grid |
| 边栏插件**附件写回直传 File**：`attachmentField.setValue(recordId, file)`——浏览器原生，无需手动 multipart/token（比 FaaS 附件闭环简单一个量级） | 官方 js-sdk 文档 /api/field/attachment |
| 边栏插件**附件读取**：`attachmentField.getValue(recordId) -> IOpenAttachment[]`（含 token/name/size/type）；`getAttachmentUrls(recordId) -> string[]`（10 分钟临时 URL） | 官方 js-sdk 文档 /api/field/attachment |
| **上架链路：GitHub 仓库 -> Replit 导入托管 -> Replit publish -> 填上架表单**（插件 URL 形态 replit_xxx，与官方「排版打印」一致）——与 FaaS 包 zip 上传完全不同 | 官方 js-sdk 文档 /start/release + 用户提供的官方插件链接 |
| 本地开发：fork 官方模板仓库，`npm run start` 后把 URL 粘贴到多维表格「扩展脚本」加载调试 | 官方 js-sdk 文档 /start/env |
| 边栏插件 = 浏览器 iframe Web 应用：**DOM/Canvas/字体/打印全部浏览器原生**，无 FaaS 的 Node 14/无 Canvas/沙箱超时/base64 字体全部约束 | 官方 js-sdk 文档 |
| 数据合规：全部计算在浏览器内，模板与记录数据不出飞书（Replit 仅托管静态页面） | 架构决策 |
| Word 高保真转 PDF 客户端无轻量方案（LibreOffice wasm ~100MB 不可行）；**docxtemplater 填模板出 .docx 成熟**（纯 JS） | 库调研 |
| 浏览器「打印 -> 另存为 PDF」是零依赖 PDF 通道；jsPDF + html2canvas 可直出 PDF（图片型） | 库调研 |

## Proposed Change

新建独立仓库 `feishu-print-dock`（边栏插件「打印台」，Replit 托管上架）。React + `@lark-base-open/js-sdk`，fork 官方插件模板。三功能共享一个排版引擎与记录读取层：

```
选中记录（getSelectedRecordIdList / 视图全量）
  -> 读取字段值与附件（getValue / getAttachmentUrls）
  -> 排版引擎（HTML/CSS @page A4，浏览器原生字体）
  -> 三出口：浏览器打印（另存 PDF）/ jsPDF 直出下载 / attachmentField.setValue 写回附件列
```

**MVP 范围**：
- A. 标签排版打印：选标签附件字段（生成包产物）+ 标题文字字段 → 网格（行×列可调，A4）→ 打印/下载 PDF
- B. Word 套打：上传 .docx 模板（`{字段名}` 占位）→ 每条记录出一份填好的 .docx（批量 zip 下载）+ 在线预览 → 浏览器打印转 PDF；**直接 PDF 输出 v2**（诚实标注：客户端无高保真 docx→PDF 轻量方案）
- C. 排版→附件：A/B 的排版结果一键写回当前记录附件字段（setValue 直传 File）
- 模板持久化：排版配置存 `localStorage`（baseId 维度），重进不丢（rec27oZD4GIJ0x 诉求）

### Implementation Details

**仓库与工程**：
- `feishu-print-dock/`（新 GitHub 仓库，Replit 导入源）；Vite + React + TS + vitest
- 纯静态构建（`npm run build` -> dist），Replit 托管即静态服务
- 排版引擎 `src/engine/` 纯函数/纯组件（可单测）：grid 计算、字段映射、模板占位解析
- i18n：zh-CN 优先（界面文案），en/ja 预留结构

**A. 标签排版**：
```ts
// 1. selection = await bitable.base.getSelection()；view = grid view
//    recordIds = await view.getSelectedRecordIdList()；空选择 -> 提示「请先选择记录」
// 2. 表单：标签图片字段（附件）、标题字段（文本，可选）、网格行×列（默认 4×8）、
//    页边距档位、每标签边框开关
// 3. 读取：attachmentField.getAttachmentUrls(recordId) -> <img> 排版
// 4. 排版：CSS grid @page A4 210×297mm，标签 = 图片 + 标题行
// 5. 出口：window.print()（浏览器打印/另存 PDF）；jsPDF 直出（html2canvas 逐页 raster，下载）
```

**B. Word 套打**：
```ts
// 1. <input type=file accept=.docx> 上传模板（浏览器原生，无平台组件依赖）
// 2. docxtemplater + pizzip 解析 {字段名} 占位 -> 占位清单展示（用户核对映射）
// 3. 逐记录填充：每条记录 -> 一份 .docx（ pizzip 打包批量 zip 下载）
// 4. 预览：docx-preview 渲染首条记录到页面 -> window.print() 转 PDF
// 5. 占位字段不存在于当前表 -> 红色标注 + 禁止执行（配置错误显式化）
```

**C. 排版→附件**：
```ts
// A/B 排版结果（Canvas/HTML -> html2canvas -> Blob -> File）
// attachmentField.setValue(recordId, file) 直传写回；
// 多记录模式：逐记录写回（进度条 + 失败重试一次 + 结果清单）
// 写回目标字段不存在/类型错 -> 显式报错，不静默
```

**关键实现约束**：
- 选中记录数上限：200 条/批（超出截断 + 提示；排版/写回时长与浏览器内存防线）
- 附件 URL 10 分钟时效：批量排版前一次性获取，长任务中过期则按 recordId 重取
- jsPDF 直出为**图片型 PDF**（html2canvas raster），文字不可选——UI 明示；可检索 PDF 走浏览器打印通道
- docx 模板大小 ≤ 10MB；占位符仅支持 `{字段名}` 文本替换（图片/表格/循环占位 v2）
- 写回附件命名：`${记录标题}-label.png` / `${记录标题}-套打.png`（sanitize 复用系列惯例）

## Acceptance Criteria

1. 插件在测试表加载（扩展脚本 URL 方式），三个功能入口可用
2. A：选中 6 条含二维码标签的记录 → 4×? 网格 A4 排版 → 浏览器打印预览可见全部标签（截图）；jsPDF 直出下载打开内容一致
3. A：空选择 → 显式提示「请先选择记录」，不报错不白屏
4. A：标签图 QR 在排版产物中可被 jsQR 解出（打印质量回环，单测/组件测）
5. B：上传含 `{姓名}{订单编号}` 占位的 docx → 占位清单正确解析 → 3 条记录出 3 份填充 docx，内容逐字段正确（解压 XML 断言）
6. B：占位字段不存在 → 红色标注 + 执行按钮禁用
7. B：docx-preview 预览渲染首条记录 → 浏览器打印转 PDF 人工目检通过
8. C：排版结果写回附件字段 → 记录附件列出现排版图，可打开（setValue 直传验证）
9. C：多记录写回（10 条）→ 全部成功 + 结果清单；中途断网失败项标注可重试
10. 模板持久化：配置刷新后不丢（localStorage，baseId 维度）
11. 选中 >200 条 → 截断提示且只处理前 200
12. 全部组件测试通过（vitest，0 skip）；真实表格三功能 UI 端到端截图留证

## Testing Plan

| 层 | 内容 | 数量 |
|---|---|---|
| 组件/单测 | 排版引擎：grid 计算（行列/边距/A4 换算 mm->px）/ 超页分页 | +6 |
| 组件/单测 | 模板占位解析：{字段名} 提取 / 缺失字段标注 / 特殊字符 | +5 |
| 组件/单测 | 字段映射：记录值 -> 占位填充（文本/数字/日期/空值） | +4 |
| 组件/单测 | 标签排版 QR 可解回环（排版 raster -> jsQR） | +2 |
| 组件/单测 | 配置持久化：localStorage 读写 / baseId 隔离 / 损坏配置回退默认 | +3 |
| 组件/单测 | 选中数上限截断 / 空选择提示 / 写回命名 sanitize | +3 |
| UI 端到端 | 真实表格：A 打印预览 + jsPDF 下载 / B 套打+预览打印 / C 写回附件，三功能截图 | 3 项 |

## Task 0（未验证项，实施第一步闭环）

1. **Replit 上架链路全通**：GitHub 仓库 -> Replit 导入 -> publish -> 插件 URL 在测试表可装（含个人版可装性验证——官方排版打印个人版装不上是我们的缝）
2. js-sdk 实测：getSelectedRecordIdList 返回形态 / getAttachmentUrls 时效 / setValue File 直传（类型/大小限制）
3. 官方模板 fork 跑通本地调试（扩展脚本 URL 加载）
4. docxtemplater/docx-preview/jsPDF/html2canvas 在插件 CSP/iframe 环境可用性（外链 CDN 禁用则全部 npm 内嵌）
5. 上架表单与 FaaS 包差异（材料清单/审核口径）

## Rollback Plan

纯新增独立仓库，不影响系列三包。上架后问题：Replit 下架版本即可；localStorage 配置无服务端状态。

## Effort Estimate

- 模板 fork + 本地调试 + Replit 链路（Task 0.1/0.3）：1 天
- 记录读取层 + 排版引擎（grid/A4/分页）：1 天
- A 标签排版 + 打印/PDF 双出口：1 天
- B Word 套打（上传/占位/填充/预览/zip）：1.5 天
- C 排版写回 + 持久化 + 防线：0.5 天
- 组件测试 + UI 端到端：0.5 天
- 上架材料 + 表单：0.5 天
- 合计 ~6 天（CC 执行 1-2 天，含新栈趟路）

## Files Reference

| 文件 | 动作 |
|---|---|
| `feishu-print-dock/src/engine/grid.ts` | 新建：网格排版计算（纯函数） |
| `feishu-print-dock/src/engine/template.ts` | 新建：docx 占位解析与填充映射 |
| `feishu-print-dock/src/records.ts` | 新建：选中记录读取 + 附件 URL 管理（10 分钟时效重取） |
| `feishu-print-dock/src/views/LabelPrint.tsx` | 新建：A 标签排版视图 |
| `feishu-print-dock/src/views/WordMerge.tsx` | 新建：B Word 套打视图 |
| `feishu-print-dock/src/writeback.ts` | 新建：C 排版写回附件（setValue + 进度/重试） |
| `feishu-print-dock/src/persist.ts` | 新建：配置持久化（localStorage） |
| `feishu-print-dock/tests/*.test.ts` | 新建：组件/单测 |
| 系列三包（feishu_qr_shortcut 等） | **不动** |

## Out of Scope

- 直接高保真 docx->PDF 转换（客户端无轻量方案；v1 走浏览器打印转 PDF，v2 评估 wasm 或服务端）
- docx 复杂占位（图片/表格/循环/条件）；v1 仅文本占位
- 可检索文字型 PDF 直出（jsPDF 图片型已明示；浏览器打印通道替代）
- 打印模板云端共享/团队同步（localStorage 单机，v2）
- tsc 条码打印机直连（recWyEqFmr 已有专门插件覆盖）
- 扫码枪出入库（v2 边栏插件，本插件趟路后单独立项）

## Related

- 生成捷径 PRD P0「标签排版下载」：PRD.md:71
- 需求板：rec27qYRbyaINY / rec3nJqZfV / rec27oZD4GIJ0x / rec1VTeDO1 / reckLACZGy / recnd69BGg
- 官方 js-sdk 文档：https://lark-base-team.github.io/js-sdk-docs/zh/
- 官方「排版打印」竞品分析：本会话查证（五条缝隙，见 Context）
