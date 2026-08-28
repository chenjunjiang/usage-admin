# v1 MVP 实施计划：PDF 工具箱插件

<!-- /autoplan restore point: /Users/chenjunjiang/.gstack/projects/chenjunjiang1988-feishu_table/master-autoplan-restore-20260828-110602.md -->

> 状态：草稿（autoplan 评审对象）
> 上游：PRD.md（已批准）· docs/specs/2026-08-24-pdf-toolbox-v1.md（门禁 7/10）· 原型 finalized.html（B 单页直通）· 官方指南 docs/官方边栏插件开发指南.md

## 目标

交付可上架的 v1：附件直读 + 拆分/合并/转图片/水印四件套 + 双通道输出（写回输出字段 + 下载），纯前端零数据外发，三语 + 深浅主题，测试达标（单测≥40 / 组件≥10 / e2e 6 条）。

## 任务拆解

| # | 任务 | 内容 | 产出/验证 |
|---|------|------|-----------|
| T1 | 脚手架 | clone react-template 入本仓库；+4 依赖（pdf-lib@^1.17.1 / pdfjs-dist@^3.11.174 / vitest@^2 / @testing-library/react+jsdom）；vite `base:'./'`、hash 路由、package.json `output:"dist"`、.gitignore 不含 dist | `npm run dev` 起本地服务，localhost URL 粘贴到多维表格「自定义插件」，hello world 在边栏运行（截图） |
| T2 | 附件 IO + setValue 语义 PoC | 在真实测试表格验证 `setValue(recordId, File)` 替换/追加语义与 `File[]` 多文件行为，结论写 `docs/poc/setValue-poc.md`；实现 `src/lib/attachment/io.ts`：读（getValue->getAttachmentUrls->fetch->ArrayBuffer，10min 过期自动重取一次）、写（按 PoC 结论）、.pdf 过滤、命名 sanitize/重名 | setValue-poc.md + 单测 ≥9（过滤 4 + 命名 5） |
| T3 | 页码表达式 | `src/lib/pdf/pageRange.ts` 纯函数（TDD 先写测试）：`3,4,5-6`->[3,4,5,6]、反向/越界/0/非数字报 i18n key 错误、重复保留、乱序按输入顺序、空白容忍 | 单测 ≥12 全过 |
| T4 | 四件套核心逻辑 | `lib/pdf/split.ts`（三模式）、`merge.ts`（**输入源双模式：单记录多附件 / 当前视图多条记录的 PDF 附件**，按用户排序合并，单文件加载失败即整体失败指名文件）、`toImage.ts`（pdf.js，PNG/JPEG 0.92 白底，scale 1.5/3.0）、`watermark.ts`（canvas->embedPng，平铺3x3/居中/底部，透明度/角度/色板）。全部纯函数无 UI 依赖 | 真实 PDF 字节 fixture 单测 ≥12；合并页数断言 = 输入和 |
| T5 | UI（还原原型 B） | `useTheme`（getTheme/onThemeChange）、`useTableContext`（选中/表/字段变化实时监听）、App：Tab 栏 + 上下文条 + 四功能面板 + 底部动作栏；**合并面板输入源选择器（单记录/当前视图记录集）**；输出字段 select 排除输入字段（相同则禁用执行+i18n 提示）；执行态阶段文案（读取/处理/写回）+ 按钮禁用；大小限制（>50MB 警告、>200MB 阻止、>500 页警告、总输入 >200MB 阻止）；空态（无选中记录引导）；输出字段非空写回前覆盖确认（文案按 T2 PoC 结论） | 组件测试 ≥10（表单校验/错误态/进度态/禁用态/双主题变量/410px 无横滚） |
| T6 | i18n 三语 | locales/zh.json 为源，官方「插件 i18n json 翻译」工具出 en/jp；react-i18next 接线（模板已内置） | key parity 单测（三语 key 集合一致） |
| T7 | QA + e2e | /qa 真浏览器全链路：四件套各 1 条 + 写回覆盖确认 1 条 + 主题/语言切换 1 条；fixture：多页 PDF、中文文件名 PDF、损坏 PDF 各 1；截图归档 docs/qa/；测后清理测试数据（原则 20） | qa 报告 + 截图 + `vitest run` 退出码 0 且 0 skip |
| T8 | 上架材料 + 分发 | docs/launch/：插件名/简短描述/类别（附件处理+内容转换+批量处理）/图标 SVG 128x128/介绍图 1920x960/详细介绍 markdown（含隐私声明：匿名计数说明）/三语 json/≤20s 录屏脚本；**上架后分发动作：需求板 7 条已认领 + 4 条烂尾需求下留言、开发者交流群发布** | 材料清单逐项就绪 + 分发动作完成记录 |

## 依赖图

```
T1 脚手架 ──┬──> T2 附件IO（含 setValue PoC）──┬──> T5 UI ──> T7 QA ──> T8 上架材料
            ├──> T3 页码解析（独立）──────────┤
            └──> T4 四件套（依赖 T3 的 pageRange）
T5 ──> T6 i18n ──> T7
```

## 埋点方案（PRD 第 5 节落地）

- **匿名计数 ping**（autoplan 挑战 3 决策）：轻量云函数端点，仅上报 版本号+功能名+成败+时间戳，**不含任何表格/文档数据**；隐私声明在插件介绍页写清。审核红线管表格数据外发，不管匿名计数（官方 BYOK 插件自带服务端先例）
- 本地功能计数保留：localStorage key `pdf-toolbox-stats`；「导出诊断」按钮导出 JSON
- 北极星（周成功任务数）来源：匿名 ping 聚合 + 插件中心官方后台（上架首周确认口径并记基线）

## 不做（Out of Scope）

批量多记录循环处理（v1.1）、图片水印、提取内嵌图片、旋转/删页、Worker 化、水印模板、AI 提取、自建埋点、后端、取消按钮（全部 SPEC Out of Scope 已锁）。

## 验收（= SPEC AC 1-14）

SPEC 验收标准 1-14 全过 + `vitest run` 0 skip + /qa 截图证据 + 构建产物 dist 入库。


## 设计决策定稿（autoplan Phase 2，2026-08-28）

> 来源：Design 双声部评审共识。除标注 TASTE 者外均按 P1 完整性 auto-decide。

| # | 决策 | 内容 |
|---|------|------|
| D1 | 附件选择器 | 三个面板统一为垂直单选列表（PDF 徽标+文件名+页数/大小），默认选中第一个，选中即触发页数预读（支撑「12 页将拆成 3 份」智能提示） |
| D2 | 合并面板两段式 | segmented「本条记录 / 当前视图」→ 统一可勾选文件清单。单记录=扁平列表+↑↓手排；视图=按记录分组（首字段值作组头）、默认全选、按视图行序（禁跨组手排、提供整体反序）、顶部汇总条「共 N 文件 · 总 M 页 · 总 X MB」 |
| D3 | 跨记录写回目标（TASTE，已按推荐 auto） | 视图模式下仍须选中一条「目标记录」，上下文条显示「结果将写回：第 N 行」；不新建记录、不禁用写回 |
| D4 | 文件数上限 | 视图模式 ≤50 个文件，超出提示先筛选视图（spec 总输入 200MB 之外的独立闸） |
| D5 | 单元格附件数上限 | 并入 T2 PoC 验证（与 setValue 语义同级）；若有限（如 100），转图片前置页数闸「输出将超单元格上限，请改用下载（zip）」 |
| D6 | 执行中态 | 确定进度条「处理中 · 第 87/500 页」+ 百分比（转图片/水印逐页循环天然可得）；阶段文案保留；进度区 `role="status"` aria-live。无取消按钮的补偿，非可选 |
| D7 | 成功/失败承接 | 底部动作栏上方持久结果条（成功绿/失败红，直到下次操作）：「✓ 12 张图片已写入「处理结果」字段」+「再下载一份」；失败指名错误（「资质证明.pdf：文件已加密」），不用一闪而过的 toast |
| D8 | 下载多文件 | >1 个文件打包 ZIP（+JSZip 依赖，纯前端合规）；单文件直出。规避浏览器多下载拦截 |
| D9 | 覆盖确认 | Semi Modal 模态；文案按 T2 PoC 语义（替换：「现有 N 个附件将被移除」）；提供「改为下载」逃生口 |
| D10 | 输入集快照 | 点击执行即快照输入集（recordId+token 列表）；执行期间上下文条变灰「执行中，切换视图不影响本次任务」 |
| D11 | 空态三件套 | 未选记录引导 / 选中记录无 PDF / 合并不足 2 个，均有 i18n 文案与禁用态 |
| D12 | 响应式 | 410-640px 单列；底部主按钮固定不遮最后项；长文件名单行截断+title 悬浮全名；窄栏弹窗全宽 |
| D13 | 无障碍 WCAG AA 子集 | 全键盘可操作；排序提供按钮（非仅拖拽）；可见焦点；对话框焦点锁定+关闭返回触发钮；错误不只靠颜色；双主题对比度达标；禁用按钮旁标注原因；触控目标 ≥44px；prefers-reduced-motion |
| D14 | E2E 扩充 | 6 条基础上增加：跨记录合并+写回目标记录 / 输出超上限阻止或切 ZIP / 损坏文件预检定位 / 写回失败后下载+重试 / 410px 日文+长文件名无溢出 / 全键盘完成一次合并。「执行中取消」（spec 锁定无取消）与「刷新恢复」（v1.1）不做 |
| D15 | 原型补丁 | finalized.html 补帧：合并面板视图模式、执行态进度、成功结果条、覆盖确认弹窗（T5 前置子任务，补丁帧直接改 HTML） |

## 工程决策定稿（autoplan Phase 3，2026-08-28）

> 来源：Eng 双声部评审共识。E1/E2 为 critical 级，全部按原则 auto-decide。

| # | 决策 | 内容 |
|---|------|------|
| E1 | **pdfjs-dist 升级 ≥4.2.67**（推翻 spec 锁 3.11.174） | CVE-2024-4367 RCE，处理不可信 PDF + iframe 持有表格读写 = 击穿零外发卖点。注意 4.x 为 ESM-only，worker 打包方案随 T1 验证；依赖锁定前跑 `npm audit` 写入 T1 验收 |
| E2 | **测试策略裁决**（jsdom 无 canvas/Worker） | toImage/watermark 拆纯函数部分（viewport 计算/命名/参数校验）单测 + vitest-canvas-mock 验证参数传递；渲染正确性靠 e2e+截图（AC5 原设计）。修正 AC11 计数口径：四件套纯逻辑单测 ≥12 中 split/merge 真实字节断言，toImage/watermark 为纯函数+mock 层 |
| E3 | **任务编排层 runner** | 新增 `lib/task/runner.ts`：统一管线 `InputSnapshot → Preflight → Engine → ArtifactSet → OutputSink`；onProgress(stage, done, total) 回调；ping fire-and-forget 内置（失败静默永不阻塞）；全局任务锁防双击/并发；组件测试获得稳定 mock 点 |
| E4 | **进度条物理修正**（D6 降级） | 转图片/水印 = 逐页确定进度（天然 async 循环）；拆分/合并 = copyPages 分批（每 20 页让出 event loop）换真实进度 + 阶段文案 |
| E5 | **内存预算** | toImage 逐页 render→toBlob→释放 canvas（`canvas.width=0`）；merge 流水式 load→copyPages→释放引用（峰值 ≤2.5x 输入）；每页/批间让出 event loop；转图片 >200 页提示预计耗时并提供「仅前 N 页」选项 |
| E6 | **按需取 URL** | fetch 前才调 getAttachmentUrls（按 recordId）；下载并发 ≤4；重试 = 单文件级重取一次；io/runner 单测补：过期重取 2 条 + 调用时序 + 并发上限 |
| E7 | **ZIP 矛盾裁决**（spec「不打 zip」vs D8） | 下载通道：多文件打 ZIP（JSZip + STORE 不压缩）；转图片 ≤20 页可下载 zip，超出提示分批或仅写回；输出总大小预估闸（宽×高×4×页数）>500MB 阻止下载通道；zip 文件名复用 sanitize+去重+NFC normalize |
| E8 | **pdf.js worker 前置验证** | T1 验收加：构建产物 dist 中 pdf.worker 以相对路径在 iframe 内可加载，真实多维表格边栏跑通转图片 smoke（最贵环境不确定性前置到第一天） |
| E9 | **ping 端点加固** | 云函数端点：IP 维度速率限制 + payload schema 白名单（功能名/版本枚举，非法值拒绝入库）；端点 URL 硬编码常量；隐私声明覆盖上报内容/IP 处理/保留期；上架材料详细介绍前置披露该外发请求 |
| E10 | **T2 扩为 go/no-go 检查点** | 6 项实测：setValue 语义 / 单元格附件数上限 / 单附件上传大小上限 / 视图 recordIdList 顺序语义 / 批量 getValue 接口形态 / 首字段值→字符串渲染规则。结论翻转任一 D/E 决策则回退更新 plan 再进 T4/T5 |
| E11 | **细节修正** | 水印：canvas fillStyle 纯色不预写 alpha，透明度只在 drawImage opacity（消除双重 alpha）；水印字符上限用码点计数（`[...str].length`，兼容 emoji）；监听层 generation ID 防 stale UI；读取阶段校验实际大小与快照 size 一致（防并发修改） |
| E12 | **PDF 兼容性声明** | 加密 PDF：pdf-lib load 抛错 → 指名报错（与 merge 语义对齐）；数字签名：改动失效不检测不承诺（介绍页声明）；解压炸弹由 200MB 输入闸兜底；写回后 getValue 验证文件数（写后验证） |

### 测试计划（Phase 3 产出）

| 层 | 内容 | 数量 |
|---|---|---|
| Unit | pageRange ≥12；命名/sanitize/NFC ≥6；水印参数（含码点计数）≥6；.pdf 过滤 ≥4；split/merge 真实字节+错误路径（加密/损坏 fixture）≥8；io/runner（过期重取/时序/并发/原子性）≥8；四闸边界值（50MB/200MB/500页/50文件 × =/+1）8；i18n key parity 1；toImage/watermark 纯函数+canvas-mock ≥6 | ≥59 |
| Component | 四面板表单校验/错误态/进度态/禁用态/双主题/410px/语言切换 smoke/附件选择器/合并两段式/结果条 | ≥12 |
| E2E | 12 条（D14 清单）+ T1 边栏转图片 smoke + 10 文件×20MB merge 内存验证 + 100 页 toImage 内存验证 | 15 |

### Failure Modes Registry

| 模式 | 缓解 | 严重度 |
|---|---|---|
| pdfjs CVE-2024-4367 被恶意 PDF 触发 | E1 升级 ≥4.2.67 | critical |
| 500 页/50 文件主线程 OOM/冻结 | E4/E5 分批+释放+让出 | high |
| 临时 URL 过期（慢网 50 文件） | E6 按需取+单文件重试 | high |
| jsdom 单测无法兑现 → skip 撞原则 17 | E2 策略裁决 | critical |
| worker 404/CSP（构建过但线上挂） | E8 T1 前置 smoke | high |
| ping 端点被刷量/账单爆炸 | E9 速率限制+schema | high |
| 覆盖确认后他人改附件被静默覆盖 | E11 大小校验+PoC 记录已知风险 | medium |
| setValue 语义翻转设计 | E10 go/no-go 检查点 | medium |

<!-- AUTONOMOUS DECISION LOG -->
## Decision Audit Trail

| # | Phase | Decision | Classification | Principle | Rationale | Rejected |
|---|-------|----------|-----------|-----------|----------|
| 1 | CEO | PRD 状态矛盾修正（PRD 头「待批准」->实际已批准，改 PRD 头） | Mechanical | P3 | codex 发现文档状态自相矛盾，修正为事实 | - |
| 2 | CEO | 工程范围内部问题（Worker vs 200MB、输出爆炸无上限、输出字段 UX 摩擦）转交 Eng/Design 阶段处理 | Mechanical | P2 | 属工程/设计维度，不属战略层 | - |
| 3 | CEO 挑战 1 | 不加 T0 前置 go/no-go 验证；分发动作（需求板留言/群发布）并入 T8 | User Challenge（用户裁决：产品先行） | P6 | 用户原话「先做出来解决用户问题再说」 | T0 前置验证（两模型 critical 建议，用户否决） |
| 4 | CEO 挑战 2 | 跨记录合并进 v1（合并输入源=单记录/当前视图记录集双模式） | User Challenge（用户批准） | P1 | PRD 核心场景「散装报价单合并」天然跨记录；单记录合并是罕见形态 | 维持 v1.1 |
| 5 | CEO 挑战 3 | 匿名计数 ping（版本号+功能名+成败，无表格数据）+ 隐私声明 | User Challenge（用户批准） | P1 | 激活率/留存在 v1 物理不可算=没目标；红线管表格数据不管匿名计数 | 降级指标/维持原样 |
| 6 | CEO 挑战 4 | PRD 补商业模式路径节 + kill/pivot 纪律 + v2 付费验证前置 | User Challenge（用户批准） | P1 | v1 免费对 ISV 目标零贡献；证据指向「不愿订阅」而非「不愿付费」 | Pro 买断钩子（本次不实现，留 v2 评估） |
| 7 | Design | D1-D2 附件选择器 + 合并面板两段式 | Auto | P1/P5 | 表单第一个交互零设计；视图模式 600 文件需分组+默认全选+行序 | - |
| 8 | Design | D3 跨记录写回=强制选中目标记录 | TASTE（留最终门） | P5 | 与上下文条心智一致；备选=视图模式禁用写回 | 禁用写回/新建记录 |
| 9 | Design | D4-D5 文件数 ≤50 + 单元格上限入 T2 PoC | Auto | P1 | 600 文件主线程分钟级=崩溃工单；单元格上限未验证 | - |
| 10 | Design | D6-D7 确定进度条 + 持久结果条 | Auto | P1 | 无取消的必要补偿；toast 一闪而过用户不知结果去哪 | - |
| 11 | Design | D8 多文件下载打 ZIP（+JSZip） | Auto | P1 | 浏览器多下载拦截=写回成功下载失败的部分失败 | 每任务限 1 文件下载 |
| 12 | Design | D9-D13 确认弹窗/快照/空态/响应式/无障碍 | Auto | P1 | 情绪曲线在执行瞬间断崖；WCAG AA 子集 | - |
| 13 | Design | D14 E2E 6->12 条；取消/刷新恢复不做 | Auto | P1/P3 | 覆盖新交互路径；取消 spec 锁定、刷新恢复 v1.1 | - |
| 14 | Design | D15 原型补帧（合并视图模式/执行态/成功态/确认弹窗） | Auto | P5 | 范围变更击穿原型效力，测试不能建立在即兴 UI 上 | - |
| 15 | Eng | E1 pdfjs 升级 ≥4.2.67（推翻版本锁定） | Auto（安全） | P1 | CVE-2024-4367 RCE，安全优先于版本保守 | 锁 3.11.174 |
| 16 | Eng | E2 测试策略=纯函数拆分+canvas-mock+e2e 兜底 | Auto | P1 | jsdom 无 canvas/Worker 物理限制，0-skip 原则倒逼 | 硬写渲染单测（必然 skip） |
| 17 | Eng | E3 runner 编排层 + E4 进度条物理修正 | Auto | P5/P1 | 四面板流水线同构防漂移；pdf-lib 主线程冻结 DOM 不渲染 | 组件各自编排 |
| 18 | Eng | E5-E6 内存预算 + 按需取 URL | Auto | P1 | 500 页位图 GB 级 OOM；10min 过期慢网必然踩 | - |
| 19 | Eng | E7 ZIP 裁决（≤20 页+STORE+500MB 预估闸） | Auto | P3 | spec 与 D8 冲突必须裁决；JSZip 全量内存模型限制 | fflate 流式（超杀） |
| 20 | Eng | E8 worker 前置 smoke + E9 ping 加固 + E10 T2 go/no-go | Auto | P1 | 环境不确定性前置；刷量/PIPL/审核三重风险；语义翻转设计 | - |
