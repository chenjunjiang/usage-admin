# SPEC：飞书多维表格·附件条码识别字段捷径（v1.1）

> 状态：门控第 2 轮（codex 第 1 轮 4/10，14 P1 已全部逐条修复，证据见下）
> 日期：2026-09-01（v1.1 修订 2026-09-02）
> 上游：PRD.md v2.0 路线图第 2 项 + 生成捷径 v1 SPEC（docs/specs/2026-08-31-qr-shortcut-v1.md）
> 形态：FaaS 字段捷径（**独立顶层包**，与生成捷径分开上架——用户已拍板）

---

## Context

生成捷径已打通「字段值 → 码图片附件」。识别是反向闭环：员工拍码的照片进附件字段后，码的内容回到文本字段，支撑资产借用（谁/何时/借了什么自动进表）。需求板 #10（+5，2026-07 仍热，企业高层管理）是核心场景。平台内零覆盖。

## Verified Current State（证据链；2026-09-02 复核，含 codex 门控修正）

| 事实 | 证据 |
|---|---|
| `basekit.addField` 覆盖式赋值，一个 FaaS 包只能注册一个字段捷径；resultType 静态不可兼得 Attachment 与 Text | server-api dist/index.js `addField(e){this.field=e}` |
| SDK d.ts 的 `Attachment` 类型**没有 `tmp_url` 字段**（只有 `attachmentToken`/`name`/`size`/`type` 等）；`tmp_url` 是运行时扩展属性，必须 feature-detect 使用 | server-api dist/index.d.ts:100 |
| **飞书沙箱 Node 14.16** → `@zxing/library` 只能锁 **0.21.3**（0.23.0 要求 node>=24；0.21.3 要求 node>=10.4，仅依赖 ts-custom-error 纯 JS） | `npm view @zxing/library@{0.21.3,0.23.0} engines` |
| **依赖锁定**（全部纯 JS、无 DOM/Canvas、Node 14 兼容）：`jsqr@1.4.0`（零依赖）、`@zxing/library@0.21.3`、`pngjs@7.0.0`（node>=14.19）、`jpeg-js@0.4.4`（零依赖） | `npm view` 逐项核实 |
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
        { label: '自动（QR/条形码都试）', value: 'auto' },
        { label: '仅 QR 二维码', value: 'qr' },
        { label: '仅条形码（Code128/EAN-13）', value: 'barcode' } ], defaultValue: 'auto' } },
  ],
  execute: async (formItemParams, context) => { ... },
});
```

**execute 主流程**：

```ts
// 1. attachments = formItemParams.attachmentField（Attachment[]）
//    空数组 -> Success data: null（对齐 SDK Text 的 string|null 契约与公式字段行为）
// 2. 取第 0 个附件；类型判定【magic bytes 优先，mimeType 为辅】：
//    PNG(89 50 4E 47) | JPEG(FF D8 FF) -> 进入下载解码
//    其他 -> Success 返回 ⚠️ 提示文本「仅支持 PNG/JPG 图片」（见「失败语义」）
// 3. 下载字节（两道防线，全部限资源）：
//    a. attachment.tmp_url 存在（feature-detect，调试模式实测有）-> 无鉴权直取
//    b. 否则 context.fetch(`https://open.feishu.cn/open-apis/drive/v1/medias/${attachment.attachmentToken}/download`,
//       { headers: { Authorization: `Bearer ${context.token}` } })
//    防线：attachment.size > 10MB 拒下；校验 HTTP 状态码（200 才继续，
//    401/403/404/429 分类记日志）；Content-Type 与 magic bytes 复核
// 4. decode.ts：
//    PNG -> pngjs PNG.sync.read（全 filter/颜色类型/位深/Adam7）
//    JPG -> jpeg-js decode（maxMemoryUsageInMB 限制）
//    像素上限：宽高任一边 > 4096 或总像素 > 1600 万 -> 先拒并提示（v1 不做缩放）
//    alpha 合成白底（逐通道）-> RGBA 缓冲
// 5. 解码：
//    QR      -> jsQR(Uint8ClampedArray RGBA, w, h)（RGBA 原样喂入，jsQR 内部转灰度）
//    一维码  -> 灰度化 (R+2G+B)>>2 -> 双侧补白边(10%w, min12px)
//              -> RGBLuminanceSource(gray,w,h) -> HybridBinarizer -> BinaryBitmap
//              -> Code128Reader / EAN13Reader .decode()
//              -> 失败则旋转 90°/180°/270° 重试（覆盖手机横拍与 EXIF 缺失）
//    auto    -> jsQR -> Code128 -> EAN13 依次尝试（多码图的确定性规则：QR 优先）
// 6. 全部失败 -> Success 返回 ⚠️ 提示文本「未识别到码」；成功 -> Success 返回码内容文本
// 异常（下载失败/图片损坏/超限）-> FieldCode.Error + debugLog（仅阶段/状态码/尺寸/logID，
//   禁记 token、URL 查询参数、码内容）
```

**失败语义**（用户拍板：不能让客户有疑惑）：
- 无码图 → `⚠️ 未识别到码`；非图片附件 → `⚠️ 仅支持 PNG/JPG 图片`；两类文案带固定 ⚠️ 前缀
- 前缀即下游过滤锚点：资产借用等自动化按 `⚠️` 前缀过滤即可，SPEC 明示该约定
- 空附件 → `data: null`（空值，不是提示文本）
- 状态文案语言：FieldContext 无 locale 通道，v1 固定中文（主市场），i18n key 预留

**依赖清单**（package.json 显式锁定，禁依赖传递提升）：

| 包 | 版本 | 用途 | 约束 |
|---|---|---|---|
| `@lark-opdev/block-basekit-server-api` | 同生成包 | 字段捷径 SDK | 沙箱提供 |
| `jsqr` | `1.4.0` | QR 解码 | 零依赖纯 JS |
| `@zxing/library` | `0.21.3`（**禁 0.23.0**，node>=24） | Code128/EAN-13 解码 | 仅 core reader，禁 Browser* import |
| `pngjs` | `7.0.0` | PNG 解码 | node>=14.19 |
| `jpeg-js` | `0.4.4` | JPEG 解码 | 零依赖纯 JS |

## Acceptance Criteria

1. 捷径上架后可配置：选附件字段 + 码型（auto/qr/barcode）
2. PNG 附件（QR 图，qrcode 库 filter 1/2/4 产物）→ 文本字段出码内容（auto 模式）
3. PNG 附件（Code128 图，bwip 透明底）→ 出码内容
4. PNG 附件（EAN-13 图，bwip 透明底无静区）→ 出码内容（含校验位 13 位全码）
5. JPG 附件（QR 图）→ 出码内容；JPG 附件（Code128 图）→ 出码内容
6. 多附件单元格：识别第 0 个附件；第 0 个非图片但第 1 个是图片 → 返回 ⚠️ 提示（按第 0 个判定，行为确定）
7. 非图片附件（docx 等）→ 返回 `⚠️ 仅支持 PNG/JPG 图片`，不报错
8. 无码图片 → 返回 `⚠️ 未识别到码`，不报错
9. 空附件字段 → `data: null`（空值）
10. 旋转图片（90°/180° 拍摄的一维码）→ 出码内容
11. 超限附件（>10MB 或 >4096px）→ 返回 ⚠️ 提示，不 OOM 不超时
12. 全部单测通过（vitest，0 skip）；真实凭据全链路（test:real）覆盖：生成器三码型 + execute 内下载既有附件（生产鉴权路径）+ 手机拍摄 JPEG

## Testing Plan

| 层 | 内容 | 数量 |
|---|---|---|
| 单元 | pngjs 解码矩阵：filter 0–4 / 调色板 / 灰度 / 16-bit / 交错 PNG（由 pngjs 自身生成+fixture） | +5 |
| 单元 | alpha 逐通道合成（黑条纹/白底/半透明边界）+ 灰度公式 | +3 |
| 单元 | 双侧 padding 计算（比例/下限/奇偶） | +2 |
| 单元 | jsQR 解 QR（生成器产物回环，PNG+JPEG） | +2 |
| 单元 | zxing 解 Code128/EAN13（含补边 + 四向旋转重试） | +4 |
| 单元 | magic bytes 判定 / 超限拒绝 / 损坏文件 | +4 |
| 单元 | execute mock：三码型/非图片/空附件(null)/无码图/多附件第0个/超限 | +7 |
| 沙箱冒烟 | 打包产物在 Node 14 + 无 document/ImageData/Canvas 环境 import 并跑通解码 | +1 |
| 真实链路 | test:real：生成器三码型 + 真实表格既有附件 execute 级下载 + 手机拍摄 JPEG（QR+Code128） | 5 项 |

## Task 0（云端/生产未验证项，实施第一步探针闭环）

1. 生产 execute 内 `drive/v1/medias/{attachmentToken}/download` + Bearer context.token 真实下载既有附件（200/401/403/404 行为留证）
2. 沙箱 Node 14.16 下 pngjs/jpeg-js/jsqr/@zxing/library@0.21.3 打包产物可 import 可解码（冒烟）
3. tmp_url 在生产 FieldSelect 传值中是否存在（不存在则 fallback 路径必须 100% 覆盖）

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
- codex 门控第 1 轮：4/10、14 P1，本版逐条修复记录见各节标注
