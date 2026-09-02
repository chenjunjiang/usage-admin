# SPEC：飞书多维表格·附件图片水印字段捷径（v1）

> 状态：草案（Phase 4 review 中）
> 日期：2026-09-02
> 上游：PRD.md 候选簇第 1 项 + 生成捷径 SPEC + 识别捷径 SPEC v1.4（docs/specs/2026-09-01-scan-shortcut-v1.md）
> 形态：FaaS 字段捷径（**独立顶层包**，与生成/识别包分开上架——系列先例）

---

## Context

员工把照片拍进附件字段后，需要把「订单编号/巡检结论/记录二维码」印到图片上（订单溯源、现场巡检、资产标签）。现状：导出到第三方水印工具处理再传回，链路断裂。需求池证据（2026-09-02 查证）：

| 需求 | +1 | 最近 +1 | 付费意愿 | 要点 |
|---|---|---|---|---|
| recL0pxwAk 图片自定义水印 | 3 | 2026-07-02 | 免费 | 附件图 + 文字字段（订单编号）→ 指定位置，样式（大小/字体/颜色）可调 |
| recHfb0xCV 时间地点水印 | 4 | 2026-04-28 | 免费 | 巡检防伪（文字水印预设文案可顺带覆盖） |
| rec276O74Tmjtn 记录二维码水印 | 1 | 2026-06-25 | 咖啡 | 照片加记录链接二维码，批量——与本产品线直接协同 |

与已完成两包形成闭环：识别（图片→码）、生成（字段→码图）、**水印（图片+字段→带标图）**。平台内零覆盖。

## Verified Current State（证据链，2026-09-02 查证）

| 事实 | 证据 |
|---|---|
| **无 Canvas 中文渲染可行**：opentype.js@1.3.4（engines node>=8，纯 JS）+ Noto Sans CJK SC + 手写扫描线 even-odd 填充（4x 超采样抗锯齿），96px 一行渲染 44ms，字形完整无缺笔 | live probe：/tmp/wm-probe（Read 截图人工确认「订单编号 A-1024 巡检合格」清晰） |
| **字体子集化**：GB2312 全字符集 6976 字（含全角标点）→ OTF 3.3MB（全量 16.4MB 的 1/5） | pyftsubset 实测 |
| **opentype.js 不支持 TTC**（ttcf 签名报错），必须用单文件 OTF/TTF | live probe：STHeiti Medium.ttc 加载报错 |
| **opentype getPath 三坑已趟平**：输出已是像素单位（禁二次缩放）、y 轴已转屏幕坐标（禁再取负）、基线偏移 = -bb.y1 | live probe 两次翻转/裁剪修正 |
| GB2312 外字符（emoji/生僻字）渲染为空白——可预期降级，非错误 | live probe：✅ 消失 |
| 附件下载防线（tmp_url feature-detect + medias/download + 状态→体积→收体）已在识别包落地并 56 单测覆盖——**直接复制** | feishu_qr_scan_shortcut/src/download.ts |
| 附件上传闭环（multipart upload_all → batch_get_tmp_download_url → attachment/url）已在生成包落地并经调试助手 UI 验证——**直接复制** | feishu_qr_shortcut/src/index.ts:168-209 |
| FieldSelect 附件字段传 Attachment[]（含 attachmentToken；调试模式带 tmp_url）；API 形态附件对象含 tmp_url | 识别包 test:real 12/12 留证 |
| resultType Attachment 的 data 为附件数组——**天然支持单元格多附件全量返回** | 生成包 execute 返回形态 |
| context.recordURL 调试模式为空值，生产填充未验证（记录链接二维码内容源，列 Task 0） | 生成包 QA 记录 docs/qa/2026-09-01-task0-verification.md:28 |
| Noto Sans CJK SC 采用 SIL OFL 1.1 许可，无 Reserved Font Name，允许随软件捆绑分发（须附 OFL.txt） | 字体包 LICENSE 文件 |

## Proposed Change

新建独立顶层包 `feishu_img_watermark_shortcut/`（系列第三包，插件名「图片水印器」）。流程：附件字段（源图）+ 文字字段（或记录链接二维码）→ 下载图片 → 水印合成 → 上传 → 写回附件字段。**单元格全附件处理**（用户已拍板）：多附件单元格逐张加水印，返回数组。

**MVP 范围**（用户已锁定）：水印类型 = 文字 / 记录链接二维码两种；PNG/JPG 源图；九宫格位置；样式预设（字号/颜色/透明度分档）。PDF 水印、平铺防伪、自由坐标、Logo 图片水印、旋转全部出范围。

### Implementation Details

**formItems**：

```ts
[
  { key: 'attachmentField', label: t('source'), component: FieldComponent.FieldSelect,
    props: { supportType: [FieldType.Attachment] }, validator: { required: true } },
  { key: 'watermarkType', label: t('wmType'), component: FieldComponent.SingleSelect,
    props: { options: [
      { label: t('optText'), value: 'text' },     // 文字水印
      { label: t('optQr'), value: 'qr' },          // 记录二维码水印
    ], defaultValue: 'text' } },
  { key: 'textField', label: t('textSource'), component: FieldComponent.FieldSelect,
    props: { supportType: [FieldType.Text, FieldType.Url, FieldType.Number] },
    validator: { required: false } },              // watermarkType=text 时必填（execute 内校验）
  { key: 'position', label: t('position'), component: FieldComponent.SingleSelect,
    props: { options: [
      { label: t('posTL'), value: 'tl' }, { label: t('posTC'), value: 'tc' }, { label: t('posTR'), value: 'tr' },
      { label: t('posCL'), value: 'cl' }, { label: t('posCC'), value: 'cc' }, { label: t('posCR'), value: 'cr' },
      { label: t('posBL'), value: 'bl' }, { label: t('posBC'), value: 'bc' }, { label: t('posBR'), value: 'br' },
    ], defaultValue: 'br' } },
  { key: 'fontSize', label: t('fontSize'), component: FieldComponent.SingleSelect,
    props: { options: [
      { label: t('sizeS'), value: 's' }, { label: t('sizeM'), value: 'm' }, { label: t('sizeL'), value: 'l' },
    ], defaultValue: 'm' } },                      // 按图短边比例：s=4% / m=6% / l=9%（二维码固定 15%，此项仅文字）
  { key: 'color', label: t('color'), component: FieldComponent.SingleSelect,
    props: { options: [
      { label: t('colorWhite'), value: 'white' }, { label: t('colorBlack'), value: 'black' },
      { label: t('colorRed'), value: 'red' }, { label: t('colorYellow'), value: 'yellow' },
    ], defaultValue: 'white' } },
  { key: 'opacity', label: t('opacity'), component: FieldComponent.SingleSelect,
    props: { options: [
      { label: '100%', value: '100' }, { label: '70%', value: '70' },
      { label: '50%', value: '50' }, { label: '30%', value: '30' },
    ], defaultValue: '70' } },
]
```

**execute 主流程**：

```ts
// 1. attachments = normalizeAttachments(formItemParams.attachmentField)；空 -> Success data: []
// 2. 参数归一化（normalizeSelectValue 两形态）；watermarkType=text 时 textField 必填：
//    文字内容 = normalizeSourceValue(textField)（复制生成包富文本段数组归一化）
//    text 模式无文字来源 -> InvalidArgument（配置错误，对齐生成包）
//    qr 模式内容 = context.recordURL（生产填充；空 -> 该记录返回空数组 + debugLog）
// 3. 逐附件处理（单元格全附件，用户拍板）：
//    a. sniffImageType 非 PNG/JPG -> 跳过（debugLog，不报错）
//    b. downloadAttachment（复制识别包 download.ts，防线不动）
//       oversize/http -> 该附件跳过（debugLog）；全部失败 -> FieldCode.Error
//    c. decodeImage（复制识别包：pngjs/jpeg-js + IHDR/SOF 预检 + alpha 合成）
//    d. 水印合成 watermark.ts：
//       text -> renderText（text-render.ts：opentype 展平 + 扫描线填充 + 4x 超采样）
//              字号 = 图短边 × {s:4%, m:6%, l:9%}；颜色/透明度按表单
//       qr   -> qrcode.toBuffer(recordURL, { width: 图短边 × 15% }) 解码后贴入
//       九宫格定位：边距 = 图短边 × 2%；cc 居中
//    e. 合成后 PNG 编码（pngjs write）-> 上传闭环（复制生成包 upload_all -> tmp_download_url）
//    f. 收集 { name: `${原名}-wm.png`, content: tmpUrl, contentType: 'attachment/url', width, height }
// 4. 返回 { code: Success, data: 水印附件数组 }
// 异常 -> FieldCode.Error + debugLog（禁记 token/URL 查询参数/水印内容）
```

**关键实现约束**（探针结论，勿绕开）：
- 文字渲染：`font.getPath` 输出已是像素单位屏幕坐标（y 向下），**禁二次缩放、禁 y 取负**；基线偏移 = `-bb.y1 + 边距`
- 字体加载：opentype.js **不支持 TTC**；包内字体为 GB2312 子集 OTF（3.3MB）
- 字体文件随包分发形态：FaaS 沙箱 `fs` 可用性未验证——**字体转 base64 内嵌 .ts 模块**（`src/font-data.ts`，约 4.4MB 文本），`Buffer.from(b64, 'base64')` 喂 opentype.parse，零 fs 依赖
- GB2312 外字符（emoji/生僻字）渲染为空白：可预期降级，debugLog 记录 codePoint，不报错
- 图片防线（10MB / 4096px / 1600 万像素 / IHDR+SOF 预检）与识别包同口径，代码直接复制

**复用清单**（复制不重构，系列先例）：
- `download.ts` ← 识别包（完整复制，含 MAX_BYTES/防线/回退）
- `decode.ts` 的图片解码半部（sniff/IHDR/SOF/decodeImage/compositeWhite）← 识别包（裁掉 zxing/jsQR 部分）
- 上传闭环 + 凭据回退 + sanitizeFileName + normalizeSourceValue/normalizeSelectValue ← 生成包
- i18n 三语结构 + debugLog 口径 + config.local.json 机制

## Acceptance Criteria

1. 捷径上架后可配置：附件字段 + 水印类型 + 文字来源 + 位置/字号/颜色/透明度
2. 文字水印：PNG 照片 + 文字字段「订单编号 A-1024 巡检合格」→ 右下角白字 70% 透明，字形完整无缺笔（人工目检截图）
3. 中文 + 英文 + 数字混合文案渲染正确
4. 记录二维码水印：qr 模式 → 图片右下出现可扫二维码，扫码内容为该记录链接（生产 recordURL，Task 0 验证；调试模式 recordURL 空 -> 返回空数组 + debugLog，不报错）
5. 多附件单元格（3 张图）→ 返回 3 张水印图，顺序与源一致
6. 混合单元格（2 图 + 1 docx）→ 返回 2 张水印图，docx 跳过不报错
7. 非图片全量单元格（仅 docx）→ FieldCode.Error + debugLog（单元格显示错误，不静默）
8. 空附件字段 → 返回空数组（对齐生成包空值行为）
9. JPG 源图 → 水印图输出（PNG 格式统一）
10. 超限附件（>10MB 或 >4096px）→ 跳过 + debugLog，其余附件正常
11. 九宫格 9 个位置 × 3 档字号定位正确（参数化单测覆盖）
12. 全部单测通过（vitest，0 skip）；test:real 真实表格「图片 → 水印 → 回读验证水印存在」留证

## Testing Plan

| 层 | 内容 | 数量 |
|---|---|---|
| 单元 | 路径展平（M/L/Q/C/Z + 多轮廓 + 空心字形如「口」） | +4 |
| 单元 | 扫描线填充（奇偶规则、孔洞、边界裁剪） | +3 |
| 单元 | renderText：中英文混排 / 字号比例 / 4x 超采样边缘（半透明像素存在） | +3 |
| 单元 | 九宫格定位 + 边距计算（9 位置 × 3 图尺寸参数化） | +4 |
| 单元 | 水印合成：文字贴入 alpha 混合（不透明/半透明/边缘像素） | +3 |
| 单元 | QR 水印：recordURL -> QR 位图 -> 贴入 -> 贴出图可被 jsQR 解出（回环） | +2 |
| 单元 | GB2312 外字符降级（emoji -> 空白 + 不抛错） | +1 |
| 单元 | execute mock：文字/QR/多附件/混合附件/全非图片/空附件/超限跳过/文字缺失 InvalidArgument | +8 |
| 真实链路 | test:real：真实照片上传 -> 文字+QR 两种水印 -> 下载回读（jsQR 解 QR 水印回环 + 目检截图） | 3 项 |

## Task 0（云端/生产未验证项，实施第一步探针闭环）

1. 字体 base64 内嵌后 pack 体积（约 4.5MB 文本进 output.zip）是否超上架限制——pack 实测 + 上架表单规则查证
2. `context.recordURL` 生产形态（调试用空值；空值时 qr 模式返回空数组的行为验证）
3. 沙箱 Node 14.16 运行时冒烟（opentype.js + 渲染管线；静态兼容分析先行，与识别包同口径）
4. 大表「自动更新」触发批量重算时的执行时长（单图渲染 ~50ms + 下载上传 ~2s，沙箱超时预算）

## Rollback Plan

纯新增顶层目录 `feishu_img_watermark_shortcut/`，不触碰前两包任何文件。本地回滚 = 删目录；上架后回滚 = 后台下架版本。

## Effort Estimate

- 包骨架 + 共享件复制（download/decode 半部/上传闭环/validation/i18n 骨架）：0.5 天
- text-render.ts（展平 + 填充 + 超采样 + base64 字体模块生成脚本）：1 天（探针已趟平）
- watermark.ts（九宫格 + 文字/QR 合成 + 多附件编排）：0.5 天
- execute + formItems + i18n：0.5 天
- 单测 + Task 0 探针 + test:real + 目检：1 天
- 上架材料（复用系列模板）：0.5 天
- 合计 ~4 天（CC 执行数小时）

## Files Reference

| 文件 | 动作 |
|---|---|
| `feishu_img_watermark_shortcut/src/index.ts` | 新建：addField 注册（水印，addDomainList + resultType Attachment） |
| `feishu_img_watermark_shortcut/src/text-render.ts` | 新建：opentype 展平 + 扫描线填充 + 4x 超采样（探针代码产品化） |
| `feishu_img_watermark_shortcut/src/watermark.ts` | 新建：九宫格定位 + 文字/QR 合成 |
| `feishu_img_watermark_shortcut/src/font-data.ts` | 新建：GB2312 子集 OTF base64 内嵌（scripts/gen-font-data.ts 生成） |
| `feishu_img_watermark_shortcut/src/download.ts` | 复制自识别包（完整） |
| `feishu_img_watermark_shortcut/src/decode.ts` | 复制自识别包（裁 zxing/jsQR，留图片解码半部） |
| `feishu_img_watermark_shortcut/src/upload.ts` | 复制自生成包上传闭环（抽函数） |
| `feishu_img_watermark_shortcut/src/validation.ts` | 复制生成包 normalizeSourceValue/normalizeSelectValue/sanitizeFileName + 识别包 normalizeAttachments |
| `feishu_img_watermark_shortcut/src/i18n-messages.ts` | 新建：三语文案（约 20 key） |
| `feishu_img_watermark_shortcut/assets/OFL.txt` | 新建：Noto 字体许可证（OFL 合规） |
| `feishu_img_watermark_shortcut/scripts/gen-font-data.ts` | 新建：OTF -> base64 .ts 生成脚本（含子集化说明） |
| `feishu_img_watermark_shortcut/tests/*.test.ts` | 新建：单测 |
| `feishu_qr_shortcut/` `feishu_qr_scan_shortcut/` | **不动** |

## Out of Scope

- PDF 水印（recusqpwxc 已判冷：2024-02 同一人 +1×3；pdf.js 需 Canvas 另行探针）
- 平铺防伪水印（整图斜排重复；v2 候选）
- 自由坐标/旋转/Logo 图片水印/字体族选择（v2 候选，等用户反馈）
- 水印相机（拍摄时加水印，recroPiNYM 已判冷 2024-02；需移动端能力，平台不开放）
- 时间地点自动读取（定位字段支持 + 防伪存证链；文字水印预设文案可手动覆盖部分场景）
- GB2312 外字符兜底字体（emoji 渲染为空白，v1 接受降级）

## Related

- 识别捷径 SPEC：docs/specs/2026-09-01-scan-shortcut-v1.md（下载/解码复用源）
- 生成捷径 SPEC：docs/specs/2026-08-31-qr-shortcut-v1.md（上传闭环复用源）
- 需求板：recL0pxwAk / recHfb0xCV / rec276O74Tmjtn
- 探针证据：/tmp/wm-probe（中文渲染 44ms、子集 3.3MB、TTC 不支持、getPath 三坑）
