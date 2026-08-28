---
spec_issue_number: 
spec_issue_url: 
spec_filed_at: 2026-08-24T10:29:43Z
spec_branch: master
spec_plan_mode: inactive
spec_executed: false
spec_worktree_path:
ttfc_ms:
tthw_ms:
---

# [插件] PDF 工具箱 v1 -- 附件直读 + 四件套（拆分/合并/转图片/水印）纯前端实现

## Context

多维表格插件中心 PDF 操作类零覆盖（需求板 31 条 PDF 需求，17 条场景为「文档与模板处理」）。用户现须把附件下载到本地、经第三方网页工具处理再传回，文件离开本机。本插件在边栏内完成全部处理：pdf-lib + pdf.js 纯浏览器，零后端零数据外发（审核红线天然合规，也是核心卖点「文档不离开你的电脑」）。

上游产物（均在 repo 内可核验）：
- PRD.md -- 产品需求（2026-08-24 已批准）
- docs/官方边栏插件开发指南.md -- 官方指南全文存档（284 段，发布/UI/交互/性能规范出处）
- docs/poc/pdf-poc.html -- 技术验证 PoC（pdf-lib@1.17.1 + pdfjs-dist@3.11.174，五项操作 2026-08-24 全部通过）
- CONTEXT.md -- 方向验证与需求板认领记录

## Current State（已验证 2026-08-24）

- 仓库无源码（仅上述文档），greenfield
- SDK 附件链路已查官方文档 lark-base-team.github.io/js-sdk-docs/zh/api/field/attachment：
  - 读：AttachmentField.getValue(recordId) -> IOpenAttachment[]{name,size,type,token}；getAttachmentUrls(recordId) -> string[]（临时 URL，10 分钟有效）-> fetch -> ArrayBuffer
  - 写回：setValue(recordId, File | File[])；新建记录 createCell(file) + addRecord
  - 未验证项（Task 2 首日 PoC，见 Acceptance Criteria 13）：setValue 传入 File 时的语义是「替换该单元格全部附件」还是「追加」

## Proposed Change

### 脚手架与版本锁定

以 github.com/Lark-Base-Team/react-template 为基（含其 lockfile 锁定的 React 18 / Vite / TypeScript 版本，不主动升级）。新增依赖：pdf-lib@^1.17.1、pdfjs-dist@>=4.2.67（2026-08-28 安全升级，CVE-2024-4367；4.x 为 ESM-only，worker 打包方案 T1 验证）、vitest@^2、@testing-library/react、jszip（STORE 不压缩）、vitest-canvas-mock。SDK 用模板自带 @lark-base-open/js-sdk（lockfile 版本）。

本地调试：npm run dev -> localhost URL 粘贴到「插件->自定义插件->新增插件」。生产构建：npm run build -> dist/（vite base:'./'，hash 路由）。

### 架构（新文件，全部从 repo 根）

| 文件 | 职责 |
|---|---|
| src/App.tsx | hash 路由 + 四个功能面板 tab 切换 |
| src/i18n.ts + src/locales/{zh,en,jp}.json | zh 为源（i18next + react-i18next）；en/jp 用官方「插件 i18n json 翻译」工具生成 |
| src/hooks/useTheme.ts | getTheme/onThemeChange 深浅主题（官方 useTheme 示例改造） |
| src/hooks/useTableContext.ts | 监听表/字段/记录/选中变化（官方要求实时响应，无手动刷新） |
| src/lib/attachment/io.ts | 读链路 + 写链路 + 安全校验（下详） |
| src/lib/pdf/pageRange.ts | 页码表达式解析（纯函数，零依赖，单测重点） |
| src/lib/pdf/split.ts / merge.ts / toImage.ts / watermark.ts | 四件套核心逻辑（纯函数，无 UI 依赖） |
| src/components/* | 功能面板 UI（垂直布局，最小宽 410px 自适应） |
| tests/unit/*、tests/component/* | vitest 单测 + 组件测试 |
| docs/qa/ | /qa 截图与报告归档 |

### 输入选择规则（v1）

- 操作对象 = 当前选中的一条记录（bitable 选中监听）。无选中记录时显示引导文案（i18n），各功能面板禁用
- 拆分/水印/转图片：用户从该记录附件字段中选 1 个 PDF
- 合并：输入源双模式（2026-08-28 autoplan 决策 #4 修订）：(a) 单记录内多个 PDF；(b) 当前视图多条记录的 PDF（按记录分组、默认全选、按视图行序、≤50 个文件，超出提示先筛选视图）；写回目标 = 用户选中的一条目标记录（视图模式下强制选中）
- 批量多记录循环处理 = v1.1，v1 不做
- PDF 判定 = 文件名后缀 .pdf（大小写不敏感）。MIME type 不可靠（飞书可能返回 application/octet-stream），不作判定依据
- 临时 URL 过期（>10 分钟）处理：读取失败自动重取一次 getAttachmentUrls；仍失败 -> 报错（i18n）并终止任务

### 写回规则（输出字段方案）

- 输出字段 = 用户从当前表的附件类型字段中选取；输入字段本身被排除（写回前校验，AC 6）
- 写回 = setValue(recordId, File[]) 一次写入本次全部结果文件
- 输出字段已有附件时：执行前弹确认框（i18n，显示将写入的文件数）；确认后写入。Task 2 验证 setValue 语义后固化：若为「追加」语义，确认框文案改为「将新增 N 个附件」；若为「替换」语义，文案为「将替换该字段现有附件」
- 新建记录（createCell/addRecord）路径 v1 不做
- 备底通道：「下载到本地」；多文件打包 ZIP（JSZip，纯前端合规），单文件直出（规避浏览器多下载拦截）

### 四件套行为规格

拆分（三模式）：
- 页码表达式模式：输出单个 PDF，含表达式指定的页
- 每 N 页模式：N 由用户输入（1-999），输出 ceil(页数/N) 个 PDF
- 单页模式：每页一个 PDF
- 命名：{原文件名去扩展名}_p{页码列表压缩形式}.pdf，如 _p3、_p1-5、_p3,7、_p1-3,7-9；文件名中的 /\:*?"<>| 字符替换为 _；若与本次输出集内重名追加 _2、_3

合并：
- 输出 merged_{首文件名去扩展名}.pdf，页数 = 各输入页数之和（AC 3 校验）
- 单个输入 PDF 加载失败（加密/损坏）：整个任务失败，错误文案指明文件名与原因（不跳过继续）

转图片：
- 每页输出 1 个图片文件（不打包 zip）
- 格式 PNG / JPEG（默认 PNG）；JPEG 质量 0.92；透明背景以白底填充
- 清晰度：1x = pdf.js viewport scale 1.5、2x = scale 3.0（2x 输出位图宽度 = 1x 的 2 倍，AC 4 校验）
- 命名 {原文件名去扩展名}_p{n}.{png|jpg}，sanitize 规则同上

水印（仅文字）：
- 文字 1-50 字符（超长前端拦截报 i18n 错误）；canvas font: bold {size}px sans-serif，字号自动适配 canvas 宽度
- 颜色默认 rgba(200,0,0,0.4)，提供色板（红/蓝/灰/黑）
- 布局三选一：平铺 3x3（默认）/ 居中 / 底部居中；角度 0-90 度默认 30；透明度 0-100% 默认 50
- 实现：canvas 渲染 -> toDataURL PNG -> embedPng -> drawImage（WinAnsi 中文限制的既定绕行方案）

### 页码表达式语法（pageRange.ts 规格）

- 语法：逗号分隔的 N 或 N-M；允许空格（trim）；页码从 1 开始
- 5-3（反向区间）-> 错误；0 或超总页数 -> 错误；非数字字符 -> 错误；全部错误带 i18n key
- 重复页（如 3,3）合法，输出按输入顺序含重复页（用户可能故意要重复页）
- 乱序（如 5,1）合法，按输入顺序输出
- "3,4,5-6" -> [3,4,5,6]（AC 2）

### 大小与性能边界

- 单文件 >50MB：警告后允许继续；>200MB：阻止
- 单次任务总输入量 >200MB：阻止；合并输入文件数 >50：阻止（提示先筛选视图）
- 页数 >500：警告（不阻止）
- v1 主线程执行 + 阶段进度文案（读取中/处理中/写回中）+ 执行期间按钮禁用；Worker 化 = P1；无取消按钮（任务秒级）
- 任务原子性：任一环节失败 -> 整体失败，不写回任何文件，错误指明阶段与原因

## Acceptance Criteria

1. 选中记录后插件无刷新即显示该记录的 PDF 附件列表（依赖选中监听，非手动刷新）
2. pageRange 单测断言："3,4,5-6"->[3,4,5,6]、"5-3"/"0"/"9"（3 页文档）/“a”均抛带 i18n key 的错误、"3,3"->[3,3]、" 5 , 1 "->[5,1]
3. 合并 2 个附件（3 页 + 4 页）输出页数 = 7（pdf-lib getPageCount 断言）
4. 转图片同一页 1x 与 2x 输出位图宽度比为 1:2（组件测试断言 canvas 宽度）
5. 水印：中文「内部资料 请勿外传」渲染无乱码；透明度/角度/平铺三布局各有 1 张截图证据（docs/qa/）
6. 写回前校验输出字段 id != 输入字段 id，相同时执行按钮禁用并显示 i18n 提示
7. 深浅主题切换（onThemeChange 模拟事件）组件快照/断言两套 CSS 变量生效；410px 视口无横向滚动（组件测试固定 410px 宽度渲染）
8. locales/zh.json、en.json、jp.json 的 key 集合完全一致（单测脚本断言 key parity）
9. vite build 产物引用路径全部相对（base:'./'）+ 路由为 hash + package.json output:"dist" + dist/ 已提交（.gitignore 已去除 dist）
10. vitest run 退出码 0 且 0 skip / 0 todo
11. 单测数量：pageRange >= 12 用例、文件名 sanitize >= 5、水印参数校验 >= 6、附件过滤 >= 4、四件套纯逻辑（真实 PDF 字节 fixture）>= 12；组件测试 >= 10（含错误态/进度态/禁用态）
12. /qa 浏览器全链路（真实飞书测试表格）：四件套各 1 条 + 写回验证 + 主题与语言切换，截图归档 docs/qa/，测试后清理测试数据（原则 20）
13. Task 2 产出 setValue 语义验证记录（两种语义的实测结论写入 docs/poc/setValue-poc.md），确认框文案按实测语义实现
14. 上架材料清单就绪：插件名/简短描述/类别（附件处理+内容转换+批量处理）/图标 SVG 128x128/介绍图 1920x960/详细介绍 markdown/三语 json/<=20s 录屏，归档 docs/launch/

## Testing Plan

| 层 | 内容 | 数量 |
|---|---|---|
| Unit | pageRange 解析/边界/非法（>=12）；文件名 sanitize 与命名规则（>=5）；水印参数校验（>=6）；.pdf 过滤（>=4）；split/merge/toImage/watermark 纯逻辑用真实 PDF 字节 fixture（>=12）；三语 key parity（1 脚本断言） | >=40 |
| Component | 四个功能面板的表单校验/错误态/进度态/禁用态/主题两套变量（>=10，vitest + @testing-library/react，jsdom 环境） | >=10 |
| E2E | /qa 浏览器真实环境：拆分/合并/转图/水印各 1 条 + 写回与覆盖确认 1 条 + 主题/语言切换 1 条（共 6 条；用户真实飞书账号 + 测试多维表格，测后清数据） | 6 |

E2E 环境依赖：用户提供真实飞书账号与测试多维表格（含附件字段 fixture：多页 PDF、中文文件名 PDF、损坏 PDF 各 1）；环境缺失时按全局原则 9 先提示用户，不得 mock 冒充。

## Effort Estimate

脚手架 0.5d + 附件 IO（含 setValue 语义 PoC）0.5d + 四件套 2d + UI/i18n/主题 1d + 测试 1d + 上架材料 0.5d = 5.5 人日（CC 执行约 1 天）。

## Rollback Plan

纯新增代码，无存量回归风险；上架前回滚 = 不提交发布表单；已上架回滚 = 官方下架流程（发布表单撤回）。

## Files Reference

| 文件 | 动作 |
|---|---|
| docs/poc/pdf-poc.html | 已存在（本轮归档） |
| docs/poc/setValue-poc.md | 新增（Task 2 产出） |
| src/*、tests/* | 全部新增（架构表） |
| package.json | 改：+output:"dist"、+4 依赖 |
| .gitignore | 改：去除 dist |
| docs/launch/* | 新增（上架材料） |
| docs/qa/* | 新增（QA 证据） |

## Out of Scope

批量多记录循环处理（v1.1）、图片水印（P1）、提取内嵌图片（P1）、旋转/删除页（P1）、Worker 化（P1）、水印模板保存（P1）、AI 提取（v2 付费层）、采集表格/文档内容的埋点（匿名计数 ping 除外：仅版本号+功能名+成败，2026-08-28 autoplan 决策）、后端业务服务、取消按钮。

## Related

- PRD.md（产品需求，2026-08-24 已批准）
- docs/官方边栏插件开发指南.md（官方指南全文存档）
