# SPEC：飞书多维表格·附件条码识别字段捷径（v1.4）

> 状态：**门控通过**（codex 5 轮评分 4→6→6→6→7，≥7 达标；放行条件 2 项已闭环：错误语义 404 表述统一、生产流式能力列入 Task 0 门控）
> 日期：2026-09-01（v1.4 定稿 2026-09-02）
> 上游：PRD.md v2.0 路线图第 2 项 + 生成捷径 v1 SPEC（docs/specs/2026-08-31-qr-shortcut-v1.md）
> 形态：FaaS 字段捷径（**独立顶层包**，与生成捷径分开上架——用户已拍板）

---

## Context

生成捷径已打通「字段值 → 码图片附件」。识别是反向闭环：员工拍码的照片进附件字段后，码的内容回到文本字段，支撑资产借用（谁/何时/借了什么自动进表）。需求板 #10（+5，2026-07 仍热，企业高层管理）是核心场景。平台内零覆盖。

## Verified Current State（证据链；2026-09-02 复核，含 codex 门控修正）

| 事实 | 证据 |
|---|---|
| `basekit.addField` 覆盖式赋值，一个 FaaS 包只能注册一个字段捷径；resultType 静态不可兼得 Attachment 与 Text | server-api dist/index.js `addField(e){this.field=e}` |
| SDK d.ts 的 `Attachment` 类型**没有 `tmp_url` 字段**（字段为 `attachmentToken`/`name`/`size`/`mimeType` 等）；`tmp_url` 是运行时扩展属性，必须 feature-detect 使用 | server-api dist/index.d.ts:100 |
| **飞书沙箱 Node 14.16** → `@zxing/library` 只能锁 **0.21.3**（0.23.0 要求 node>=24；0.21.3 要求 node>=10.4，仅依赖 ts-custom-error 纯 JS） | `npm view @zxing/library@{0.21.3,0.23.0} engines` |
| **依赖锁定**（全部纯 JS、无 DOM/Canvas、兼容沙箱 Node 14.16）：`jsqr@1.4.0`（零依赖）、`@zxing/library@0.21.3`（node>=10.4）、`pngjs@6.0.0`（node>=12.13——**禁 7.0.0**，其 engines 要求 node>=14.19 超出沙箱 14.16）、`jpeg-js@0.4.4`（零依赖） | `npm view` 逐项核实 |
| `pngjs` 完整支持 PNG filter 0–4、颜色类型（RGB/灰度/索引色/tRNS）、位深与 Adam7 交错——**取代 v1.0 的手工解析器**（实测 qrcode@1.5.4 产物用 filter 1/2/4，手工 filter=0 假设已被推翻） | codex 门控实测 + pngjs 文档 |
| **`@zxing/library@0.21.3` 的 `RGBLuminanceSource` 收 Uint8ClampedArray 时按单通道灰度解释**（w×h），不收 RGBA；RGBA 须先转灰度 `(R+2G+B)>>2` | 源码 cjs/core/RGBLuminanceSource.js:52-66 |
| **jsQR 收 RGBA `Uint8ClampedArray`（w×h×4）**，不收灰度 | jsQR d.ts |
| zxing 无 DOM 路径：`RGBLuminanceSource → HybridBinarizer → BinaryBitmap → Reader.decode`；**禁止 import 任何 Browser*/canvas helper** | live probe（/tmp/scan-probe，2026-09-02） |
| bwip-js PNG 透明底黑条纹：必须**逐通道** alpha 合成白底 `C' = round(C×a + 255×(1−a))`，禁直读 RGB | live probe |
| EAN-13/Code128 解码前**双侧按比例补白边**（10% 图宽、下限 12px）——对自带静区的照片无害，对 bwip 无静区产物必需 | live probe：四链路全过 |
| jpeg-js 不处理 EXIF 旋转 → 一维码解码按 **0°/90°/180°/270° 四向尝试**（QR 由 jsQR 内部处理旋转） | jpeg-js README + 实现决策 |
| FieldSelect 选附件字段传入 `Attachment[]`，元素含 `attachmentToken`；调试模式实测带 `tmp_url` 可免鉴权下载 | zhidateam image-resize 源码 + 调试模式实测 |
| 生产环境下载既有附件：`context.fetch(drive/v1/medias/{attachmentToken}/download, Bearer context.token)`——**仅 OCR 竞品源码佐证，未经本仓真实 execute 闭环验证，列入 Task 0 云端验证项** | feishu-doc-ocr-shortcut 源码（非本仓实测） |
| 生成包 QA 记录中云端 Node 14.16/zlib/自动更新为「待上架后验证」——scan 包同样不得把本地探针标成云端验证 | docs/qa/2026-09-01-task0-verification.md:15 |
| 需求 #23（PDF/多码数组）2024-04 提交、0+1、近期零活跃——**用户拍板砍掉** | 需求板查证 |

## Proposed Change

新建**独立顶层包** `feishu_qr_scan_shortcut/`（与 `feishu_qr_shortcut/` 平级；用户已拍板，不动已完成生成包）。共享件（normalizeSelectValue / i18n 结构 / debugLog / config.local.json 凭据回退，约百行）**直接复制**并按需裁剪，不做 monorepo 重构。插件名「附件条码识别器」。

流程：附件字段 → 下载图片字节 → pngjs/jpeg-js 解码出 RGBA → alpha 合成白底 → jsQR/zxing 解码 → 码内容写文本字段。

**MVP 范围**（用户已锁定）：图片附件（PNG/JPG）→ 识别 QR / Code128 / EAN-13 → 单码内容文本返回。PDF、多码数组、其他码型全部出范围。

### Implementation Details

**包注册**（独立包必须自行声明，不继承生成包）：

```ts
basekit.addDomainList(['feishu.cn', 'feishucdn.com', 'open.feishu.cn']);
basekit.addField({
  i18n: { messages },              // 复用生成包机制：zh-CN/en-US/ja-JP 三语
  resultType: { type: FieldType.Text },   // 锁定：Text；data 为 string | null
  formItems: [
    { key: 'attachmentField', label: t('source'), component: FieldComponent.FieldSelect,
      props: { supportType: [FieldType.Attachment] }, validator: { required: true } },
    { key: 'codeType', label: t('codeType'), component: FieldComponent.SingleSelect,
      props: { options: [
        { label: t('optAuto'), value: 'auto' },
        { label: t('optQr'), value: 'qr' },
        { label: t('optBarcode'), value: 'barcode' } ], defaultValue: 'auto' } },
  ],
  execute: async (formItemParams, context) => { ... },
});
```

**execute 主流程**：

```ts
// 1. attachments = formItemParams.attachmentField（Attachment[]）
//    空数组 -> Success data: null（对齐 SDK Text 的 string|null 契约与公式字段行为）
// 2. 取第 0 个附件（多附件行为确定：只认第 0 个）
// 3. 判型与资源门控，顺序锁定（codex 门控修正，禁调换）：
//    a. 元数据预检：attachment.size > 10MB -> ⚠️ 超限提示（不下载）
//    b. 下载字节（判定顺序锁定：先状态、再体积、后收体；tmp_url 失败自动回退生产路径）：
//       - attachment.tmp_url 存在（feature-detect，调试模式实测有）-> 无鉴权直取；
//         先看 HTTP 状态：非 200 / 过期 / 网络错误 -> 不回抛，继续走鉴权路径
//       - context.fetch(`https://open.feishu.cn/open-apis/drive/v1/medias/${attachment.attachmentToken}/download`,
//         { headers: { Authorization: `Bearer ${context.token}` } })
//         先看 HTTP 状态：非 200（401/403/404/429/5xx）-> FieldCode.Error + 分类 debugLog，不收 body
//         （404 = 附件已删除/令牌失效，系统级失败，归 Error 而非 ⚠️ 提示）
//       - 仅 200 响应进入体积门控：Content-Length > 10MB 直接 ⚠️ 超限（不收 body）
//       - body 若可流式读取则累计 > 10MB 立即中止；context.fetch 整取时收完立即复核长度
//         （残余风险：整取路径下超大 body 先进内存——Task 0 门控生产 Response.body 流式能力；
//         不可流式则对缺失/非法 Content-Length 采用失败关闭（拒收），不接受敞口）
//    c. 实际字节长度复核（禁只信 attachment.size，覆盖无/虚假 Content-Length）：> 10MB -> ⚠️ 超限提示
//    d. magic bytes 主判：PNG(89 50 4E 47) / JPEG(FF D8 FF)；attachment.mimeType 仅作辅助
//       两者都不是 -> ⚠️ 提示「仅支持 PNG/JPG 图片」
// 4. decode.ts：
//    PNG -> 先手工读 IHDR（固定偏移：签名 8B + length 4B + 'IHDR' 4B，宽高在 byte 16-23）
//           宽高任一边 > 4096 或总像素 > 1600 万 -> ⚠️ 超限提示（解码前拦截，防解压炸弹）
//           通过才调 pngjs PNG.sync.read（全 filter/颜色类型/位深/Adam7）
//    JPG -> 先手工扫 SOF 标记预检（逐 marker 遍历至 SOF0/SOF2，读取高/宽），
//           宽高任一边 > 4096 或总像素 > 1600 万 -> ⚠️ 超限提示（解码前拦截，与 PNG 对齐）
//           通过才调 jpeg-js decode（maxResolutionInMP: 16 + maxMemoryUsageInMB: 64 双兜底；
//           解码器触限抛错同样映射 ⚠️ 超限提示，不得落入 FieldCode.Error）
//    图片损坏（pngjs/jpeg-js 抛解析错误）-> ⚠️ 提示「图片损坏或格式不支持」（可预期输入，非系统错误）
//    alpha 合成白底（逐通道）-> RGBA 缓冲
// 5. 解码：
//    QR      -> jsQR(Uint8ClampedArray RGBA, w, h)（RGBA 原样喂入，jsQR 内部转灰度）
//    一维码  -> 每个方向独立处理（顺序锁定：先旋转，再按旋转后宽度补边）：
//              旋转(0°/90°/180°/270°) -> 灰度化 (R+2G+B)>>2 -> 双侧补白边(10%w, min12px)
//              -> RGBLuminanceSource(gray,w,h) -> HybridBinarizer -> BinaryBitmap
//              -> Code128Reader / EAN13Reader .decode()，任一方向命中即返回
//    auto    -> jsQR -> Code128 -> EAN13 依次尝试（多码图的确定性规则：QR 优先）
// 6. 全部失败 -> Success 返回 ⚠️ 提示文本「未识别到码」；成功 -> Success 返回码内容文本
// 返回语义统一（锁定，测试断言以此为准）：
//   可预期业务失败一律 Success + ⚠️ 提示文本：无码 / 非图片 / 超限 / 图片损坏
//   FieldCode.Error 仅限系统级失败：鉴权路径任意非 200（401/403/404/429/5xx，含 404=附件已删）、
//   网络错误、解码器意外崩溃，
//   配 debugLog（仅阶段/状态码/尺寸/logID，禁记 token、URL 查询参数、码内容）
```

**失败语义**（用户拍板：不能让客户有疑惑）：
- 无码图 → `⚠️ 未识别到码`；非图片附件 → `⚠️ 仅支持 PNG/JPG 图片`；超限（>10MB 或 >4096px/1600 万像素）→ `⚠️ 图片过大，请压缩后重试`；图片损坏 → `⚠️ 图片损坏或格式不支持`；四类文案带固定 ⚠️ 前缀
- 前缀即下游过滤锚点：资产借用等自动化按 `⚠️` 前缀过滤即可，SPEC 明示该约定
- 空附件 → `data: null`（空值，不是提示文本）
- 状态文案语言：FieldContext 无 locale 通道，v1 固定中文（主市场），i18n key 预留
- 表单 option label 用 `t()` 三语 key（optAuto/optQr/optBarcode）；`field.t` 是否覆盖 option label 未在生成包验证过（生成包 option 硬编码中文），列入 Task 0：沙箱验证不支持则回退中文硬编码（与已上架生成包一致）

**依赖清单**（package.json 显式锁定，禁依赖传递提升）：

| 包 | 版本 | 用途 | 约束 |
|---|---|---|---|
| `@lark-opdev/block-basekit-server-api` | 同生成包 | 字段捷径 SDK | 沙箱提供 |
| `jsqr` | `1.4.0` | QR 解码 | 零依赖纯 JS |
| `@zxing/library` | `0.21.3`（**禁 0.23.0**，node>=24） | Code128/EAN-13 解码 | 仅 core reader，禁 Browser* import |
| `pngjs` | `6.0.0`（node>=12.13；**禁 7.0.0**，engines node>=14.19 超沙箱 14.16） | PNG 解码 | 全 filter/颜色类型/位深 |
| `jpeg-js` | `0.4.4` | JPEG 解码 | 零依赖纯 JS |

## Acceptance Criteria

1. 捷径上架后可配置：选附件字段 + 码型（auto/qr/barcode）
2. PNG 附件（QR 图，qrcode 库 filter 1/2/4 产物）→ 文本字段出码内容（auto 模式）
3. PNG 附件（Code128 图，bwip 透明底）→ 出码内容
4. PNG 附件（EAN-13 图，bwip 透明底无静区）→ 出码内容（含校验位 13 位全码）
5. JPG 附件（QR 图）→ 出码内容；JPG 附件（Code128 图）→ 出码内容；JPG 附件（EAN-13 图）→ 出码内容
6. 多附件单元格：识别第 0 个附件；第 0 个非图片但第 1 个是图片 → 返回 ⚠️ 提示（按第 0 个判定，行为确定）
7. 非图片附件（docx 等）→ 返回 `⚠️ 仅支持 PNG/JPG 图片`，不报错
8. 无码图片 → 返回 `⚠️ 未识别到码`，不报错
9. 空附件字段 → `data: null`（空值）
10. 旋转图片（90°/180° 拍摄的一维码）→ 出码内容
11. 超限附件（>10MB 或 >4096px/1600 万像素，PNG 与 JPG 同口径）→ 返回 `⚠️ 图片过大，请压缩后重试`（Success 提示，不报错），解码前拦截（PNG 走 IHDR 预检，JPG 走 SOF 预检 + jpeg-js 解码器上限兜底映射）
12. 损坏图片（截断 PNG/JPG）→ 返回 `⚠️ 图片损坏或格式不支持`（Success 提示，不报错）
13. 下载系统失败（401/403/404/429/5xx，含 404=附件已删）→ FieldCode.Error + 分类 debugLog
14. tmp_url 失效（非 200/过期/网络错误）→ 自动回退 attachmentToken 鉴权下载，用户无感
15. 全部单测通过（vitest，0 skip）；真实凭据全链路（test:real）覆盖：生成器三码型 + execute 内下载既有附件（生产鉴权路径）+ 手机拍摄 JPEG（QR/Code128/EAN-13）

## Testing Plan

| 层 | 内容 | 数量 |
|---|---|---|
| 单元 | pngjs 解码矩阵：filter 0–4 / 调色板 / 灰度 / 16-bit / 交错 PNG（由 pngjs 自身生成+fixture） | +5 |
| 单元 | IHDR/SOF 预检：PNG 宽高读取 / JPG SOF 扫描 / 超限解码前拦截 / 截断文件报 ⚠️ 损坏提示 | +4 |
| 单元 | alpha 逐通道合成（黑条纹/白底/半透明边界）+ 灰度公式 | +3 |
| 单元 | 双侧 padding 计算（比例/下限/旋转后按新宽度重算） | +2 |
| 单元 | jsQR 解 QR（生成器产物回环，PNG+JPEG） | +2 |
| 单元 | zxing 解 Code128/EAN13（含旋转→补边顺序、四向重试） | +4 |
| 单元 | magic bytes 主判（mimeType 矛盾时以 magic 为准）/ 实际字节长度复核 / 损坏文件 | +4 |
| 单元 | 下载：状态先行（非 200 不收 body）/ tmp_url 失效（非 200+网络异常）回退生产路径 / Content-Length 预检 / 流式累计超限立即中止 / 无或虚假 Content-Length 整取复核 / 401/403/404/429/5xx 分类 Error | +7 |
| 单元 | execute mock：三码型 PNG+JPG / 非图片 / 空附件(null) / 无码图 / 多附件第0个 / 超限(⚠️非Error) / 损坏(⚠️非Error) | +9 |
| 沙箱冒烟 | 打包产物在 Node 14 + 无 document/ImageData/Canvas 环境 import 并跑通解码 | +1 |
| 真实链路 | test:real：生成器三码型 + 真实表格既有附件 execute 级下载 + 手机拍摄 JPEG（QR/Code128/EAN-13） | 6 项 |

## Task 0（云端/生产未验证项；2026-09-02 实测状态更新）

1. ✅ **已验证**：生产 execute 内 `drive/v1/medias/{attachmentToken}/download` + Bearer 真实下载并识别（test:real A 组 11/11，2026-09-02 留证）
2. ⏳ 沙箱 Node 14.16 冒烟：本地静态兼容证据已留（构建产物 + 四依赖 dist 零 ES2021+ 语法、engines 全兼容 Node 14）；云端运行时冒烟待上架后验证（与生成包同口径）
3. ⏳ tmp_url：API list-records 附件对象实测含 `tmp_url`；调试助手 execute 实测 `via=tmp_url` 下载成功（2026-09-02）；FieldSelect **生产**传值形态待上架后验证（fallback 路径已 100% 覆盖兜底）
4. ✅ **已验证**：`field.t` 翻译 option label 生效（调试助手下拉显示中文三选项，2026-09-02）
5. ⏳ 生产 `context.fetch` 流式能力：本地 undici 实测 `ReadableStream`+`getReader`（流式中止路径可用）；生产形态待上架验证，不可流式则缺失 Content-Length 失败关闭

## Rollback Plan

纯新增顶层目录 `feishu_qr_scan_shortcut/`，不触碰 `feishu_qr_shortcut/` 任何文件。本地回滚 = 删目录；上架后回滚 = 后台下架版本。

## Effort Estimate

- scan 包骨架 + 共享件复制裁剪：0.5 天
- decode.ts（pngjs/jpeg-js + alpha 合成 + padding + 三解码器 + 旋转重试）：1 天（探针已趟平）
- execute + formItems + i18n + 资源防线：0.5 天
- 单测 + Task 0 探针 + test:real：1 天
- 上架材料（复用生成包模板）：0.5 天
- 合计 ~3.5 天（CC 执行数小时）

## Files Reference

| 文件 | 动作 |
|---|---|
| `feishu_qr_scan_shortcut/src/index.ts` | 新建：addField 注册（识别，含 addDomainList） |
| `feishu_qr_scan_shortcut/src/decode.ts` | 新建：pngjs/jpeg-js 解码 + alpha 合成 + padding + jsQR/zxing 封装 + 旋转重试 |
| `feishu_qr_scan_shortcut/src/download.ts` | 新建：附件下载（tmp_url feature-detect + medias/download fallback + 资源防线） |
| `feishu_qr_scan_shortcut/src/validation.ts` 等 | 复制自生成包并裁剪（共享件） |
| `feishu_qr_scan_shortcut/src/i18n-messages.ts` | 新建：三语文案（含 ⚠️ 状态文案） |
| `feishu_qr_scan_shortcut/tests/*.test.ts` | 新建：单测 |
| `feishu_qr_shortcut/` | **不动**（用户拍板独立顶层包） |

## Out of Scope

- PDF 附件识别（需求 #23 已砍：2024-04 提交、0+1、近期零活跃）
- 多码数组返回（同上砍掉；v1 单码，auto 模式确定性规则 = QR 优先）
- 超限图片自动缩放（v1 拒绝+提示；缩放为 v2 候选）
- 扫码枪连续识别（v2 出入库操作台）
- 其他码型（DataMatrix/Aztec/PDF417，无需求板支撑）
- 识别后自动改写其他字段（字段捷径只返回值，写回由字段本身承担）

## Related

- 生成捷径 SPEC：docs/specs/2026-08-31-qr-shortcut-v1.md
- 需求板：recLcCo9mY（#10，+5，资产借用）
- 探针证据：/tmp/scan-probe（2026-09-02，锁定版本四链路 + JPG 双码型全部 live probe 通过）
- codex 门控：4→6→6→6→**7/10 放行**（第 5 轮 0 P1；放行条件 2 项已闭环：统一语义摘要补 404、生产流式能力列 Task 0 门控）
