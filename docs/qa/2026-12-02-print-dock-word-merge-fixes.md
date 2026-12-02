# 打印台「Word 模板套打」缺陷修复：验证记录

- 日期：2026-12-02
- 范围：`feishu_print_dock` 的 Word 套打占位解析、`.rels` 检查、预览、写回覆盖确认
- 代码：分支 `fix/print-dock-word-merge`（基点 `75508ac`）
- 根因与方案：[docs/evidence/2026-12-02-print-dock-word-merge-fixes.md](../evidence/2026-12-02-print-dock-word-merge-fixes.md)
- 截图目录：`docs/qa/screenshots/2026-12-02-print-dock-word-merge/`
- 验证结论：自动化测试、类型检查、构建、浏览器场景（开发服务与生产包）、真实飞书端到端全部通过，可以提交合并发布

## 1. 自动化测试

| 命令（在 `feishu_print_dock` 下） | 结果 |
|---|---|
| `npx vitest run` | 15 个文件 222 个测试全部通过，0 失败、0 跳过（基线 106 个） |
| `npx tsc --noEmit` | 通过 |
| `npm run build` | 通过（`dist/` 已重新生成） |

| 测试文件 | 数量 | 覆盖 |
|---|---|---|
| `tests/template.test.ts` | 67 | 占位提取与填充（正文、页眉页脚、脚注批注文档属性、`.dotx`/`.docm`、原型同名）、带空白占位拒绝、循环/条件/原始 XML 占位拒绝、外部关系检查矩阵、损坏文件不抛异常、`{=…}` 语法已关、嵌入片段提示、错误码、可疑写法提示、三语文案完整性 |
| `tests/templateErrors.test.ts` | 9 | 引擎错误 → 错误码的映射表 |
| `tests/writeback.test.ts` | 29 | 写回流水线与覆盖确认（确认在 `writeBackBatch` 内部的全部分支） |
| `tests/writeback-confirm.test.ts` | 3 | 源码扫描：只有 `writeback.ts` 调用写回表格的 SDK 方法 |
| `tests/wordMergeView.test.tsx` | 24 | Word 套打组件：提示、清单、各错误文案、填充链路、预览超链接点击、渲染参数、写回确认各分支 |
| `tests/labelPrintView.test.tsx` | 8 | 标签排版组件：写回确认各分支、写回途中排版改动、输入禁用、出不来图记为失败 |

## 2. 浏览器验证（开发服务）

- 驱动：gstack 无头浏览器（`$B`），真实 Chromium；页面是 `npm run dev` 的 `http://localhost:3000/`（worktree 里的代码）
- 时机：**全部在最后一次代码改动之后重跑**（第二轮审查修复完成后）
- 环境：独立打开，没有飞书宿主。所以字段清单读不到，每个占位后面都显示「字段不存在」——截图里的红色标注是环境造成的，不是缺陷。主题变量要等宿主下发，这里手动注入了产品的浅色主题变量（取值同 `src/theme.ts` 的 `LIGHT`）
- 控制台：清空缓冲后重新加载并上传模板，`$B console --errors` 返回 `(no console errors)`；损坏文件场景只多一行诊断日志 `[print-dock] 模板读取失败 invalid block type`，没有未捕获的异常
- 每个错误场景上传前都先清空已存模板、重新加载页面，保证截图里只有本次上传的提示

### 2.1 上传与占位清单

| # | 输入 | 页面实测 | 截图 |
|---|---|---|---|
| 01 | 未上传 | 显示「占位写法：用英文半角花括号包住字段名，如 {客户名称}；名字要与表格字段名完全一致」 | `01-initial-hint.png` |
| 02 | `.dotx` 模板类型，正文 `{姓名}{订单编号}` | 清单：姓名、订单编号（修复前这类模板整份列不出来，界面误报「没有识别到占位」） | `02-ok-dotx.png` |
| 03 | 示例模板 `word-merge-sample-template.docx`（A4，带表格） | 9 个占位：订单编号、客户名称、下单日期、联系电话、收货地址、订单金额、物流方式、是否加急、订单链接 | `03-ok-sample.png` |
| 04 | 正文 `{姓名}` + 页眉 `{公司}` + 页脚 `{备注}` | 清单：姓名、公司、备注（修复前只有姓名） | `04-ok-header-footer.png` |
| 05 | 正文 + 脚注 `{备注}` + 批注 `{批注人}` + 文档属性标题 `{文档标题}` + 公司 `{公司}` | 清单：姓名（正文排最前）、文档标题、公司、备注、批注人（修复前这几处的占位不列，填充时被置空） | `05-ok-parts.png` |
| 06 | `{constructor}`、`{toString}`、`{姓名}` | 清单：constructor、toString、姓名（修复前前两个被吞掉） | `06-ok-proto.png` |
| 21 | LibreOffice 生成的真实 docx（含 https 与 mailto 超链接、表格） | 上传成功，6 个占位按序列出（修复前被「外部资源引用」拒绝） | `21-ok-hyperlink.png` |
| 23 | 嵌入了一份 HTML 片段（altChunk）的模板 | 清单：姓名；上方多一条橙色提示「模板里嵌入了其它文档的片段（altChunk）：预览和写回的图片里不显示这部分，下载的 DOCX 里会保留。建议用 Word 打开模板后另存一次，让它变成正文」 | `23-ok-altchunk.png` |
| 25 | `{=价格}` + `{姓名}` | 清单：=价格、姓名（修复前是一句英文的引擎报错，`{姓名}` 也不列） | `25-ok-equals.png` |

### 2.2 错误与提示

| # | 输入 | 页面实测文字 | 截图 |
|---|---|---|---|
| 07 | `{#明细}`…`{/明细}` | 暂不支持「{#明细}」这类循环/条件占位，当前版本只能把字段值作为文字填入 | `07-bad-loop.png` |
| 08 | `{#明细}` 没有结束 | 暂不支持「{#明细}」这类循环/条件占位… | `08-bad-loop-unclosed.png` |
| 09 | 多出一个 `{/明细}` | 暂不支持「{/明细}」这类循环/条件占位… | `09-bad-loop-close.png` |
| 10 | `{#明细}` … `{/客户}` | 暂不支持「{#明细} … {/客户}」这类循环/条件占位… | `10-bad-loop-mismatch.png` |
| 11 | `标题 {@正文}` | 暂不支持「{@正文}」这类循环/条件占位… | `11-bad-raw-xml.png` |
| 12 | 文本里有裸 `<`（XML 损坏） | 这不是有效的 .docx 文件（可能是旧版 .doc，或文件已损坏）。请用 Word 或 WPS 另存为 .docx 后重新上传 | `12-bad-xml.png` |
| 13 | `.odt` 压缩包 | 同上 | `13-bad-odt.png` |
| 14 | 旧版 `.doc`（OLE 文件头） | 同上 | `14-bad-doc.png` |
| 15 | `<<姓名>>` | 没有识别到占位，请检查模板里是否按 {字段名} 的写法留了占位。检测到：尖括号写法 << >>（不支持） | `15-bad-angle.png` |
| 16 | `{{姓名}}` | 占位「{{姓名}}」用了两层花括号，请改成一层，例如 {客户名称} | `16-bad-double.png` |
| 17 | `{ 姓名 }` | 占位「{ 姓名 }」的花括号里首尾有空格，请删掉空格后重新上传 | `17-bad-space.png` |
| 18 | 外链图片关系 | 模板引用了外部资源（如外链图片），位置：word/_rels/document.xml.rels。请把图片等资源嵌入文档后重新上传 | `18-bad-external-image.png` |
| 19 | `javascript:` 超链接 | 模板里有不安全的超链接：javascript:alert(1)。请删除后重新上传 | `19-bad-js-link.png` |
| 20 | 全角 `｛姓名｝` | 没有识别到占位…检测到：中文全角括号 ｛ ｝（请换成英文半角 { }） | `20-bad-fullwidth.png` |
| 24 | 压缩包目录完好、页眉部件的解压流损坏 | 这不是有效的 .docx 文件（可能是旧版 .doc，或文件已损坏）。请用 Word 或 WPS 另存为 .docx 后重新上传（修复前上传后没有任何反应） | `24-bad-damaged.png` |

修复前的表现：08–11 显示 `模板解析失败: TemplateError: Multi error`；13、14 是解压库的原始英文报错；12 是 `模板解析失败：The docx contains invalid XML…。请检查花括号是否成对…`；24 没有任何提示。

### 2.3 预览里的超链接

模板允许带超链接之后，预览区会出现可点击的 `<a>`。docx-preview 0.3.6 渲染出的链接没有 `target`，点一下插件自己就会跳到外站。

做法：把 21 的真实 docx 用插件当前的调用方式（`renderAsync(数据, 容器, 不传, { renderAltChunks: false })`）渲染进插件的预览容器，再用浏览器真实点击（`$B click`）。

渲染结果：6 个 `<a>`（2 个来自 docx，4 个是另外注入的边界情况），全部没有 `target`；容器里没有 iframe。截图 `22-preview-links.png`（手动渲染没有套预览缩放，页面按 A4 实宽显示、被窄容器裁掉左侧，是取证方式造成的，正常预览流程会缩放）。

| 点击 | `defaultPrevented` | `window.open` 实参 | 插件地址 |
|---|---|---|---|
| https 链接里的文字 | true | `["https://example.com/orders/001", "_blank", "noopener,noreferrer"]` | 不变 |
| mailto 链接里的文字 | true | `["mailto:service@example.com", "_blank", "noopener,noreferrer"]` | 不变 |
| `#b2` 文档内锚点 | true | 未调用 | 不变 |
| `/relative/path` | true | 未调用 | 不变 |
| `javascript:alert(1)` | true | 未调用 | 不变 |
| 没有 `href` 的 `<a>` | true | 未调用 | 不变 |
| 对照：预览里的普通段落 | false | 未调用 | 不变 |

7 次点击全程 `location.href` 保持 `http://localhost:3000/`。

### 2.4 嵌入片段（altChunk）的渲染对照

同一份带 altChunk 的 docx（包内的 HTML 片段里有一段 `<script>`，会把插件窗口的 `window.__pwned` 加 1；还有一张外链图片）。在真实浏览器里用页面里的 docx-preview 渲染两次：

| 调用方式 | iframe 数 | `sandbox` 属性 | 片段里的脚本在插件源里执行 | 外链图片请求 |
|---|---|---|---|---|
| 库的默认选项（修复前插件的调用方式） | 1 | 无 | 是（`__pwned` = 1） | 已发出 |
| 插件现在的调用方式（关掉嵌入片段） | 0 | — | 否 | 否 |

组件测试断言了预览和写回两条路径传给 `renderAsync` 的都是第 2 行的参数。

## 3. 生产构建冒烟

`npm run build` 后用 `npx vite preview --port 4173` 起生产包，在真实浏览器里跑了 6 个场景：初始提示、示例模板 9 个占位、页眉页脚占位、解压流损坏的文件、循环首尾不匹配、嵌入片段提示。页面文字与第 2 节一致；清空缓冲后重新加载并上传，控制台无报错。生产包的截图没有入库（同样的界面，截图在第 2 节）。

## 4. 浏览器验证覆盖不到的部分（第 5 节已在真实飞书补齐）

| 项 | 原因 | 独立页面证据 | 真实飞书结果 |
|---|---|---|---|
| 写回覆盖确认（两个页签） | 写回要先读选中记录和字段，必须连飞书宿主 | 组件测试覆盖全部分支 | 第 5 节：两分支均按预期 |
| 飞书 iframe 里 `window.confirm` 能否弹出 | 同上 | 旁证（print 同沙箱开关） | 第 5 节：能弹，文案正确 |
| 飞书 iframe 里 `window.open` 是否被拦截 | 同上 | 旁证（小票打印线上同机制） | 第 5 节：调用成功（合成点击无激活痕迹被弹窗拦截器挡下，真人点击不受影响） |
| 写回时的真实渲染（docx-preview + html2canvas 出 PNG） | 同上 | 2.4 验证了渲染调用方式 | 第 5 节：PNG 实际写入附件 |
| 标签排版写回期间输入禁用、途中排版改动 | 排版区要选中记录后才出现 | 组件测试 + 反向验证 | 真实飞书走通写回主链路；「途中改动」场景由组件测试覆盖 |
| 「预览（单条）」按钮本身的流程 | 同第一行 | 2.3 同库同参数渲染 | 第 5 节：真实数据渲染正确 |

## 5. 真实飞书里的验证（2026-12-02 已完成）

环境：用户的多维表格「打印台-Word模版套打测试」（`Rq8jbBRCIayS5Ashi9Ycn0IFnUT/tblr4TL52uAcHX7J`），插件经插件面板加载 `http://localhost:3000`（worktree dev server）；gstack 无头/有头浏览器驱动，用户手动完成了一次行勾选（网格是 canvas，工具的受信任鼠标点击在该页面不可用）。截图在 `docs/qa/screenshots/2026-12-02-print-dock-word-merge/feishu-real/`。

| 项 | 结果 | 证据 |
|---|---|---|
| 写回确认弹窗在飞书 iframe 里能否弹出 | **能**。`window.confirm` 弹出，消息=「附件字段「测试」里已有不是本插件生成的附件，写回会替换它们。确认继续？」（字段名正确） | 浏览器 dialog 缓冲捕获两条 confirm（dismissed / accepted） |
| 取消分支 | 弹窗被取消 → 状态「已取消写回，没有改动任何附件」，单元格仍是用户文件 | SDK 读单元格=`用户合同扫描件.pdf` |
| 确认分支（真实写入） | 弹窗确认 → docx 渲染成 PNG 写入，状态「完成 (1)」，单元格变为 `DD-20261202-001-套打-p1.png`（66KB） | SDK 读单元格 + `feishu-real/10-writeback-done.png` |
| 预览（单条） | 真实记录数据全部正确填入模板（编号/客户/电话/地址/日期/金额/物流/加急），A4 缩放进面板 | `feishu-real/11-preview.png` |
| 预览链接点击 | 点击被拦截，插件 iframe 未跳转（仍在 localhost:3000），`window.open("https://example.com/orders/001", "_blank", "noopener,noreferrer")` 被调用。合成点击没有用户激活痕迹，浏览器弹窗拦截器挡掉了新窗口——真人点击不受影响（小票打印线上同机制已验证） | 探针记录 `window.__opened` |
| 标签排版页签 | 选图片字段「测试」→ 执行 → 1 格 1 图；写回（单元格里只有插件产物）不弹确认直接写，状态「完成 (1)」，单元格变为 `record-label.png` | `feishu-real/12-labels.png` |
| 控制台 | 只有飞书页面自身的 preload 警告；插件零报错；0 个 4xx/5xx 请求 | `console --errors`、`network` |

**测试后留在表里的数据**：附件字段「测试」里有 `record-label.png`（本插件产物）；写入过程按既定计划替换了测试用的 `用户合同扫描件.pdf`。字段未删。

**顺带发现的既有问题（非本次改动引入）**：插件面板关闭再打开（重挂载）后，上次上传的模板没有从 IndexedDB 自动恢复，需要重新上传。恢复链路此前只验证过「刷新页面」场景，重挂载场景疑似与 baseId 解析时序有关，属既有行为，建议单独排查。

## 6. 视觉判定

逐张看过的最终截图：`01`、`03`、`05`、`07`、`13`、`22`、`23`、`24`、`25`，覆盖初始提示、占位清单、红色错误、橙色提示、预览渲染五种版式。其余场景与它们版式相同、只差文字，文字按第 2 节的页面文本逐条核对。

- 三个页签、「Word 模板套打」高亮下划线、上传行与文件名、灰色写法提示、按钮、批量说明的顺序正确
- 错误文字为红色（`--pd-error`），占位清单的「— 字段不存在」为红色，嵌入片段提示为橙色（3 行折行，无截断）
- 有缺失字段时下载/预览/写回是禁用态，打印始终可用；窄视口下四个按钮折成两行，没有重叠或截断

## 7. 第三轮（同日第二轮）修复的真飞书复验

环境：dev server 跑在 round-2 worktree（`:3000`），真飞书测试表 + 本地插件（打印台-本地）。

| # | 场景 | 结果 | 证据 |
|---|---|---|---|
| 1 | 上传模板：9 占位识别、无缺失标注、真实 id 键写入 | ✅ | localStorage 出现 `print-dock:Rq8jbBRCIayS5Ashi9Ycn0IFnUT:tblr4TL52uAcHX7J:merge:currentTemplate`（不再是 unknown 键） |
| 2 | **重开面板模板恢复**（本轮头号 bug）：刷新页面 → 关面板 → 走 dock 流程重开 → 切套打页签 | ✅（修复后） | `pd-sample-upload.docx · 模板已保存，刷新后免重传` + 9 占位全列出；截图 `screenshots/2026-12-02-print-dock-round2/restore-after-reopen.png` |
| 3 | 修复前的中间态（版本无关打开落地前）：同流程 | ❌ 复现 | 控制台 `VersionError: The requested version (1) is less than the existing version (2)`——自愈升版后 `openDb` 硬编码 v1 打不开。由此发现并修复（persist.ts 版本无关打开 + 连接用完即关 + 升版 onblocked 拒绝），单测补「库已到 v2 再读写」回归用例 |
| 4 | 写回·异名需确认：单元格现有 `record-label.png`、本次将写 `record-套打-p1.png` | ✅ | 确认弹窗点名「附件字段「测试」」；dismiss → `已取消写回，没有改动任何附件`；accept → 写入成功 `完成 (1)` |
| 5 | 写回·同名免确认（expectedName 新语义）：写入后再点一次 | ✅ | 0 个 confirm 弹窗，直接 `完成 (1)`（幂等覆盖）；弹窗记录 `$B dialog` 为空 |
| 6 | 控制台 | ✅ | 无插件报错（仅宿主 CDN preload 警告） |

测试后表内数据：附件字段「测试」（第 1 行）内容为 `record-套打-p1.png`（本插件产物，验证 5 连续写入两次同文件）。字段未删。

覆盖说明：标签排版页签（LabelPrint）的写回走同一条 `writeBackBatch` + 同一份 expectedName 判定（`writeback.ts` 是全插件唯一写附件入口，`tests/writeback-confirm.test.ts` 源码扫描守着），场景 4/5 的判定分支在两个页签共用，未在标签页签重复弹窗验证；占位 id（未连接宿主）场景无法在真宿主模拟，由组件测试覆盖（`wordMergeView.test.tsx` / `labelPrintView.test.tsx` 占位 id 守卫用例）。
