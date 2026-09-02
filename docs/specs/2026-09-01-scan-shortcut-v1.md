# SPEC：飞书多维表格·附件条码识别字段捷径（v1）

> 状态：草案（Phase 4 review 中）
> 日期：2026-09-01
> 上游：PRD.md v2.0 路线图第 2 项 + 生成捷径 v1 SPEC（docs/specs/2026-08-31-qr-shortcut-v1.md）
> 形态：FaaS 字段捷径（独立包，与生成捷径分开上架——用户已拍板）

---

## Context

生成捷径已打通「字段值 → 码图片附件」。识别是反向闭环：员工拍码的照片进附件字段后，码的内容回到文本字段，支撑资产借用（谁/何时/借了什么自动进表）。需求板 #10（+5，2026-07 仍热，企业高层管理）是核心场景。平台内零覆盖。

## Verified Current State（证据链，2026-09-01 查证）

| 事实 | 证据 |
|---|---|
| `basekit.addField` 覆盖式赋值，一个 FaaS 包只能注册一个字段捷径；resultType 静态不可兼得 Attachment 与 Text | server-api dist/index.js `addField(e){this.field=e}` |
| jsQR@1.4.0 纯 JS 零依赖，解 QR 实测通过 | live probe：`zxing-qr-test-123` 解出 |
| zxing@0.23.0 仅依赖 ts-custom-error（纯 JS）；QRCodeReader/Code128Reader/EAN13Reader 全部实测可解 | live probe：`ABC-1234567890` / `4006381333931` 解出 |
| **bwip-js 生成的 PNG 是「透明底+黑条纹」**（alpha 通道区分，RGB 全 0）——jimp/pngjs 直读会全黑，必须 alpha 合成白底再喂解码器 | live probe：合成前全失败，合成后 Code128/EAN13 全部解出 |
| EAN-13 解码需要左侧静区（bwip 出图无静区，需补 12 模块白边） | live probe：补 48px 白边后解出 |
| 手工 PNG 解析器（filter=0 的 RGBA，inflate + 逐像素 alpha 合成）可替代 jimp/pngjs，零新依赖 | live probe 代码在案 |
| FieldSelect 选附件字段传入 `Attachment[]`，元素含 `attachmentToken`/`tmp_url`；`context.fetch(tmp_url)` 可下载图片字节（调试模式 tmp_url 可用，无需凭据） | zhidateam image-resize 源码 + d.ts Attachment 类型 |
| 上传附件到真实表格后 execute 内下载用 `context.fetch(download_url, Bearer context.token)`（生产）；调试模式 attachments 自带 `tmp_url` | OCR 竞品源码（feishu-doc-ocr-shortcut） |
| 需求 #23（PDF/多码数组）2024-04 提交、0+1、近期零活跃——**用户拍板砍掉** | 需求板查证 |

## Proposed Change

新建独立 FaaS 包 `feishu_qr_shortcut/packages/scan/`（与 `generate/` 同 repo 两目录，共享 lib 提取到 `packages/shared/`），插件名「附件条码识别器」。流程：附件字段 → 下载图片字节 → 手工 PNG/JPG 解析出 RGBA → alpha 合成白底 → jsQR/zxing 解码 → 码内容写文本字段。

**MVP 范围**（用户已锁定）：图片附件（PNG/JPG）→ 识别 QR / Code128 / EAN-13 → 单码内容文本返回。PDF、多码数组、其他码型全部出范围。

### Implementation Details

**formItems**：

```ts
[
  { key: 'attachmentField', label: t('source'), component: FieldComponent.FieldSelect,
    props: { supportType: [FieldType.Attachment] }, validator: { required: true } },
  { key: 'codeType', label: t('codeType'), component: FieldComponent.SingleSelect,
    props: { options: [
      { label: '自动（QR/条形码都试）', value: 'auto' },
      { label: '仅 QR 二维码', value: 'qr' },
      { label: '仅条形码（Code128/EAN-13）', value: 'barcode' } ], defaultValue: 'auto' } },
]
```

**execute 主流程**：

```ts
execute: async (formItemParams, context) => {
  // 1. attachments = formItemParams.attachmentField（Attachment[]，空则 Success 返回空文本）
  // 2. 取第 0 个附件；按 mimeType 分流：
  //    image/png | image/jpeg -> 下载字节（优先 attachment.tmp_url 无鉴权直取；
  //      生产环境退化 context.fetch(`https://open.feishu.cn/open-apis/drive/v1/medias/${token}/download`, Bearer context.token)）
  //    其他类型 -> Success 返回提示文本「仅支持 PNG/JPG 图片」
  // 3. decode.ts：手工 PNG 解析（inflate + filter=0 RGBA 展开 + alpha 合成白底得灰度）
  //    JPG 用 jimp 兜底（jimp 对 JPG 解码无 alpha 坑）
  // 4. 按 codeType 调解码：
  //    qr:      jsQR(rgba, w, h)
  //    barcode: zxing Code128Reader -> EAN13Reader（EAN 需补 48px 白边）
  //    auto:    jsQR -> Code128 -> EAN13 依次尝试
  // 5. 全部失败 -> Success 返回「未识别到码」；成功 -> Success 返回码内容文本
  // 异常（下载失败/图片损坏）-> FieldCode.Error + debugLog
}
```

**关键实现约束**（探针结论，勿绕开）：
- bwip PNG 透明底黑条纹：**灰度 = (R×a + 255×(255−a)) / 255 逐像素合成**，禁直接读 RGB
- EAN-13 解码前**补 48px 白边**（12 模块静区，zxing 定位需要）
- 灰度公式：`(R + 2G + B) >> 2`（zxing 单通道约定）
- PNG 手工解析仅支持 filter=0 RGBA（bwip 自家产物 + 常见导出）；遇到其他 filter 类型退化 jimp

**复用**：`validation.ts` 的 normalizeSelectValue、i18n 结构、`debugLog` 口径、config.local.json 调试凭据回退机制，从 `generate/` 提取到 `packages/shared/` 供两包共用。

## Acceptance Criteria

1. 捷径上架后可配置：选附件字段 + 码型（auto/qr/barcode）
2. PNG 附件（QR 图）→ 文本字段出码内容（auto 模式）
3. PNG 附件（Code128 图）→ 出码内容
4. PNG 附件（EAN-13 图，含 bwip 透明底样式）→ 出码内容（含校验位 13 位全码）
5. JPG 附件（QR 图）→ 出码内容
6. 多附件单元格：识别第 0 个附件
7. 非图片附件（docx 等）→ 返回「仅支持 PNG/JPG 图片」提示文本，不报错
8. 无码图片 → 返回「未识别到码」提示文本，不报错
9. 空附件字段 → 返回空文本（对齐公式字段行为）
10. 全部单测通过（vitest，0 skip）；真实凭据全链路（test:real）三码型实测通过并留证

## Testing Plan

| 层 | 内容 | 数量 |
|---|---|---|
| 单元 | 手工 PNG 解析器：bwip 透明底 PNG -> 正确灰度矩阵（锚点：已知 Code128 中间行条纹图案） | +4 |
| 单元 | alpha 合成公式（黑条纹/白底/半透明边界） | +3 |
| 单元 | jsQR 解 QR（生成器产物回环） | +2 |
| 单元 | zxing 解 Code128/EAN13（含静区补齐逻辑） | +3 |
| 单元 | execute mock：三码型/非图片/空附件/无码图 | +6 |
| 真实链路 | test:real 对真实表格：拍照 QR + 生成器产物三码型 | 4 项 |

## Rollback Plan

纯新增 packages/scan/ 目录，不影响已完成的生成包。上架后问题回滚：后台下架版本即可。

## Effort Estimate

- shared/ 提取 + scan 骨架：0.5 天
- decode.ts（PNG 解析 + alpha 合成 + 三解码器封装）：1 天（探针已趟平）
- execute + formItems + i18n：0.5 天
- 单测 + test:real：0.5 天
- 上架材料（复用生成包模板）：0.5 天
- 合计 ~3 天（CC 执行数小时）

## Files Reference

| 文件 | 动作 |
|---|---|
| `packages/shared/validation.ts` | 从 generate/src 提取共用件 |
| `packages/shared/i18n.ts` | 共用 i18n 结构 |
| `packages/scan/src/index.ts` | 新建：addField 注册（识别） |
| `packages/scan/src/decode.ts` | 新建：PNG 手工解析 + alpha 合成 + jsQR/zxing 封装 |
| `packages/scan/src/i18n-messages.ts` | 新建：三语文案 |
| `packages/scan/tests/*.test.ts` | 新建：单测 |
| `packages/generate/` | 从 feishu_qr_shortcut/src 迁移（目录重构） |

## Out of Scope

- PDF 附件识别（需求 #23 已砍：2024-04 提交、0+1、近期零活跃）
- 多码数组返回（同上砍掉；v1 单码）
- 扫码枪连续识别（v2 出入库操作台）
- 其他码型（DataMatrix/Aztec/PDF417，无需求板支撑）
- 识别后自动改写其他字段（字段捷径只返回值，写回由字段本身承担）

## Related

- 生成捷径 SPEC：docs/specs/2026-08-31-qr-shortcut-v1.md
- 需求板：recLcCo9mY（#10，+5，资产借用）
- 探针证据：本会话 /tmp/decode-probe（jsQR/zxing/alpha 合成/静区，全部 live probe 通过）
