# SPEC：飞书多维表格·附件图片水印字段捷径（v1.8）

> 状态：**门控通过**（codex 9 轮评分 5→6×7→**7**，≥7 达标；放行条件 2 项已闭环，见下）
> 日期：2026-09-02（v1.8 修订 2026-09-02）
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
| **无 Canvas 中文渲染可行**：opentype.js@1.3.4（engines node>=8，纯 JS）+ Noto Sans CJK SC + 手写扫描线 even-odd 填充（4x 超采样抗锯齿，**仅文字包围盒局部缓冲**，非整图），96px 一行渲染 44ms，字形完整无缺笔 | live probe：/tmp/wm-probe（Read 截图人工确认「订单编号 A-1024 巡检合格」清晰） |
| **字体子集化**：GB2312 全字符集 6976 字（含全角标点）→ OTF 3.3MB（全量 16.4MB 的 1/5） | pyftsubset 实测 |
| **opentype.js 不支持 TTC**（ttcf 签名报错），必须用单文件 OTF/TTF | live probe：STHeiti Medium.ttc 加载报错 |
| **opentype getPath 三坑已趟平**：输出已是像素单位（禁二次缩放）、y 轴已转屏幕坐标（禁再取负）、基线偏移 = -bb.y1 | live probe 两次翻转/裁剪修正 |
| GB2312 外字符（emoji/生僻字）渲染为空白——可预期降级，非错误 | live probe：✅ 消失 |
| 附件下载防线（tmp_url feature-detect + medias/download + 状态→体积→收体）已在识别包落地并有 10 项下载单测——**直接复制** | feishu_qr_scan_shortcut/src/download.ts |
| 附件上传闭环（multipart upload_all → batch_get_tmp_download_url → attachment/url）已在生成包落地并经真实凭据+UI 验证，但**是 index.ts 内联单文件实现**——本包须抽成独立可测模块并支持**多 file_token 一次批量换 URL** | feishu_qr_shortcut/src/index.ts:168-209 |
| FieldSelect 附件字段传 Attachment[]（含 attachmentToken；调试模式带 tmp_url）；API 形态附件对象含 tmp_url | 识别包 test:real 12/12 留证 |
| resultType Attachment 的 data 为附件数组；**平台附件数上限/多元素顺序落库未验证**（生成包仅返 1 元素，列 Task 0） | 生成包 execute 返回形态 + codex 门控指出 |
| context.recordURL 调试模式为空值，**生产填充未验证**（qr 模式内容源，列 Task 0；不可用时发布决策门砍 qr 模式） | 生成包 QA 记录 docs/qa/2026-09-01-task0-verification.md:28 |
| Noto Sans CJK SC 采用 SIL OFL 1.1 许可，无 Reserved Font Name，允许随软件捆绑分发（须附 OFL.txt） | 字体包 LICENSE 文件 |
| 识别包 `decodeImage` 会把透明 PNG 强制合成白底——**水印包不可直接复制该行为**（会丢源图透明度），须用保留原 alpha 的裁剪版 | feishu_qr_scan_shortcut/src/decode.ts + codex 门控指出 |

## Proposed Change

新建独立顶层包 `feishu_img_watermark_shortcut/`（系列第三包，插件名「图片水印器」）。流程：附件字段（源图）+ 文字字段（或记录链接二维码）→ 下载图片 → 水印合成 → 上传 → 写回附件字段。**单元格全附件处理**（用户已拍板）：多附件单元格逐张加水印，返回数组。

**MVP 范围**（用户已锁定）：水印类型 = 文字 / 记录链接二维码两种；PNG/JPG 源图；九宫格位置；样式预设（字号/颜色/透明度分档）。PDF 水印、平铺防伪、自由坐标、Logo 图片水印、旋转全部出范围。

### Implementation Details

**formItems**（全部枚举值 execute 内白名单复核，非法值 -> InvalidArgument）：

```ts
[
  { key: 'attachmentField', label: t('source'), component: FieldComponent.FieldSelect,
    props: { supportType: [FieldType.Attachment] }, validator: { required: true } },
  { key: 'watermarkType', label: t('wmType'), component: FieldComponent.SingleSelect,
    props: { options: [
      { label: t('optText'), value: 'text' },     // 文字水印
      { label: t('optQr'), value: 'qr' },          // 记录二维码水印
    ], defaultValue: 'text' }, validator: { required: true } },
  { key: 'textField', label: t('textSource'), component: FieldComponent.FieldSelect,
    props: { supportType: [FieldType.Text, FieldType.Url, FieldType.Number] },
    validator: { required: false } },              // text 模式必填（execute 内按当前模式校验，见下）
  { key: 'position', label: t('position'), component: FieldComponent.SingleSelect,
    props: { options: [
      { label: t('posTL'), value: 'tl' }, { label: t('posTC'), value: 'tc' }, { label: t('posTR'), value: 'tr' },
      { label: t('posCL'), value: 'cl' }, { label: t('posCC'), value: 'cc' }, { label: t('posCR'), value: 'cr' },
      { label: t('posBL'), value: 'bl' }, { label: t('posBC'), value: 'bc' }, { label: t('posBR'), value: 'br' },
    ], defaultValue: 'br' } },
  { key: 'fontSize', label: t('fontSize'), component: FieldComponent.SingleSelect,
    props: { options: [
      { label: t('sizeS'), value: 's' }, { label: t('sizeM'), value: 'm' }, { label: t('sizeL'), value: 'l' },
    ], defaultValue: 'm' } },                      // 文字按图短边比例：s=4% / m=6% / l=9%（二维码固定 15%，此项仅文字）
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
//    附件数 > 10 -> 只处理前 10 个，其余跳过 + debugLog（上限锁定，超时防线）
// 2. 参数归一化（normalizeSelectValue 两形态）+ 枚举白名单复核（非法值 -> InvalidArgument）
//    按当前模式校验依赖字段（codex 修正：只校验相关字段）：
//    text 模式：未配置 textField -> InvalidArgument（配置错误，对齐生成包）；
//              该行文字 trim 后为空 -> 该记录返回空数组 + debugLog（行级空值，区别于未配置）
//    qr 模式：内容 = context.recordURL；空 -> 该记录返回空数组 + debugLog
//            （Task 0 若证生产不可用 -> 发布决策门砍 qr 模式，见 Task 0.2）
// 3. 逐附件串行处理（不并发，确定性；总 deadline 50s——沙箱时限 Task 0 查证；
//    **双截止时间模型锁**：processingDeadline = totalDeadline - 8s，
//    网络阶段超时预算分两段锁（codex 修正自相矛盾）：
//    下载/上传 = min(单阶段预算, processingDeadline - now)（不侵收尾区）；
//    **批量换 URL = min(5s, totalDeadline - now)**（独占收尾 8s，预算不受 processingDeadline 约束；
//    processingDeadline 前后启动换 URL 的边界用例覆盖）；
//    **同步 CPU 阶段（解码/渲染/编码）准入控制**（Promise.race 无法抢占同步代码）：
//    进入每个 CPU 阶段前检查 剩余(processingDeadline) > 该阶段准入阈值 T_decode/T_render/T_encode，
//    不足则跳过该附件 + debugLog；**阈值标定规则锁**：Task 0 样本矩阵（PNG/JPEG × 模式 × 最坏合法输入——
//    文字模式最短/50 字文案、**QR 模式最短/200 字符 recordURL**，4096px 上限图）× 10 次重复取 P95，
//    再加 50% 安全裕量；冷启动首次（字体加载）单独测量计入 T_render；
//    标定值回写 SPEC（初值估计：解码 2s / 渲染 1s / 编码 2s）——
//    保证任何阶段启动后最坏情形也不侵入收尾 8s（慢解码/渲染/编码边界用例覆盖）；
//    **最后 8s 由批量换 URL 独占**（已完成 token 照常换 URL 返回）；
//    收尾阶段失败（换 URL 超时/失败）归系统失败 -> 整体 Error
//    （边界用例：剩余 8.1s 启动的附件预算被夹到 0.1s 内，慢上传回归覆盖，禁退化为静默空数组））：
//    超时机制锁定（codex 两轮修正：Node 14.16 无 AbortSignal.timeout **也无全局 AbortController**）：
//    控制器来源 = `abort-controller` npm polyfill（纯 JS，Node>=8，显式锁为运行时依赖）；
//    每个网络阶段（下载/上传/换 URL）= polyfill AbortController + setTimeout(剩余预算)
//    **外加 Promise.race 超时拒绝双保险**：race 必须包住**完整网络阶段**
//    （响应头 + 收体 reader.read()/arrayBuffer() + json() 解析），finally 清理定时器；
//    signal 不被 context.fetch 支持时 race 仍按时拒绝，取消尽力而为；
//    signal 支持性列 Task 0.8；Node 14.16 运行时超时用例列入沙箱冒烟；
//    超时归系统失败 -> 整体 FieldCode.Error（与 http 非 200 同桶），挂起请求测试覆盖
//    a. 元数据体积预检（size > 10MB 跳过，可预期）
//    b. downloadAttachment（识别包 download.ts **复制后修改**——三处改动锁定：
//       ① 流式累计 >10MB 立即 `reader.cancel()` 并触发 abort（禁直接返回留连接），
//          测试断言取消动作发生
//       ② 生产流式门控：Response.body 可流式 -> 流式累计 + cancel；
//          不可流式且 Content-Length 缺失/非法 -> **失败关闭拒收**（禁 arrayBuffer 整取敞口；
//          与识别包现行为不同，属有意修改，补缺失/非法 Content-Length 拒收测试）
//       ③ 各网络阶段 polyfill AbortController + setTimeout(剩余预算) + Promise.race 双保险
//       oversize -> 跳过（可预期）；http 系统失败/超时/拒收 -> 整体 FieldCode.Error
//       （失败语义锁定：可预期失败=跳过+debugLog【非图片/超限/小图/损坏/QR 容纳不下】；
//        系统失败（下载非 200/超时/拒收/上传失败）= 整体 Error，禁部分成功掩盖系统问题）
//    c. 魔数判型（下载后 Buffer，顺序锁：先下载后判型）：非 PNG/JPG -> 跳过（可预期）+ debugLog
//    d. IHDR/SOF 尺寸预检（超限跳过）；最小源图短边 100px（不足跳过 + debugLog）
//    e. 解码（裁剪版 decode.ts：**保留原 alpha 不合成白底**；损坏（corrupt）-> 跳过（可预期）+ debugLog；
//       JPEG 手工解析 EXIF APP1 Orientation，8 档全支持（旋转+镜像），归一化画布后再加水印）
//    f. 水印合成 watermark.ts：
//       text -> renderText（opentype 展平 + 扫描线填充 + 4x 超采样，仅文字位图局部缓冲）
//              字号 = clamp(图短边 × {s:4%, m:6%, l:9%}, 12px, 图短边×12%)
//              文案边界优先级锁（codex 修正 12px 与 80% 宽冲突）：
//              ① >50 code points 先截断至 50 + debugLog
//              ② 渲染宽 > 图宽×80% -> 等比缩字号，下限 12px
//              ③ 12px 仍超宽 -> 逐字截断文案至容纳 + debugLog（不跳过附件、不折行）
//              描边：文字位图 alpha 外扩 1px 染对比色垫底，映射锁（浅色字深边/深色字浅边）：
//              白->黑边、黑->白边、红->白边、黄->黑边；描边 alpha 与文字同 opacity（像素级测试覆盖四色）
//       qr   -> recordURL 长度 > 200 字符 -> 跳过 + debugLog（过长 URL 的 QR 不可扫）
//              **QR 视觉锁定（codex 修正）：忽略 color/opacity 表单参数，
//              恒为不透明黑码 + 不透明白底 + 白色四模块静区**（qrcode color:{dark:'#000000ff', light:'#ffffffff'}），
//              深色/纹理照片上也保证可扫（复杂背景回扫测试覆盖）；
//              **从最终编码矩阵读实际模块数**（qrcode.create(url, {errorCorrectionLevel:'L'}).modules.size，
//              禁按内容长度估版本——与编码器实际模式可能不一致）；
//              pxPerModule = max(2, floor(图短边×15% / (M + 2×4 静区))) 取整数（禁非整数模块像素）；
//              目标尺寸 = (M + 8) × pxPerModule；目标 > 图短边×40% -> 跳过该附件 + debugLog
//              （不可扫的码不如不印；回扫测试针对最终编码产物 + 版本边界用例）
//       九宫格定位：边距 = max(8px, 图短边×2%)；cc 居中
//    g. 输出编码：**保留源格式**（PNG 源 -> pngjs write；JPG 源 -> jpeg-js encode q90，
//       避免 JPG->无损 PNG 体积爆炸撞 upload_all 上限）；输出 > 10MB -> 该附件跳过 + debugLog
//    h. 上传（upload.ts 抽模块，复制生成包闭环并改多附件 + 判据收紧）：
//       **内存生命周期锁定**：单附件 解码→合成→编码→upload_all→立即释放 Buffer（仅保留 file_token），
//       全部成功后最后一次 batch_get_tmp_download_url 批量换 URL——禁先攒全部编码 Buffer；
//       成功判据 = HTTP 200 **且** 飞书业务 code === 0（双查，429/5xx/200+业务失败/非 JSON 均为失败）；
//       批量换 URL 请求形态锁：`file_tokens=${tokens.join(',')}` 单 query 参数逗号拼接
//       （与生成包现网验证过的单 token 形态同构；3-token 真实响应契约列 Task 0）；
//       响应 data.tmp_download_urls 按 file_token 映射（禁依赖数组第 0 项）；
//       上传/换 URL 失败 -> 整体 FieldCode.Error；
//       **孤儿 file_token 策略锁**：上传成功但后续失败的 token 不主动删除——
//       upload_all(parent_type=bitable_file) 产物未被记录引用时由平台定期回收
//       （上架前向平台文档/工单求证回收周期，证据写入 QA 记录）；
//       debugLog 记录孤儿 token 数量（不记 token 本体）供可观测告警
//    i. 收集 { name: 文件名兜底（原名缺失或 sanitize 后为空 -> `watermarked-${序号}.${ext}`，无敏感信息）,
//         content: tmpUrl, contentType: 'attachment/url', width, height }
// 4. 返回 { code: Success, data: 水印附件数组 }（顺序与源附件一致，跳过的占位剔除）
//    全部附件被跳过（可预期类）-> 返回空数组 + debugLog；空数组语义 = 「没有可处理的图」
// 异常 -> FieldCode.Error + debugLog（禁记 token/URL 查询参数/水印内容/缺字 codePoint——缺字只记数量）
```

**关键实现约束**（探针结论，勿绕开）：
- 文字渲染：`font.getPath` 输出已是像素单位屏幕坐标（y 向下），**禁二次缩放、禁 y 取负**；基线偏移 = `-bb.y1 + 边距`
- 字体加载：opentype.js **不支持 TTC**；包内字体为 GB2312 子集 OTF（3.3MB）
- 运行时依赖新增锁定：`opentype.js@1.3.4`（engines node>=8）、`abort-controller` polyfill（Node 14.16 无全局 AbortController，Node>=8 纯 JS）；`qrcode@1.5.4`（QR 水印，生成包同款）
- 字体分发（资源门控，codex 修正——判据未查清前不得视为既定）：
  首选 **base64 内嵌 `src/font-data.ts`**（`Buffer.from(b64,'base64')` 喂 opentype.parse，零 fs 依赖）；
  Task 0 必须实测：output.zip 体积与上架限制、沙箱冷启动加载耗时、运行时堆峰值
  （预算锁定：b64 字符串 ~4.4MB + Buffer 3.3MB + font 对象 + 路径缓存，总增量 < 100MB；
  4x 超采样仅文字位图局部，96px 文案约 4.5MB 临时缓冲）
  备选：沙箱 fs 可用则 fs.readFileSync 直读 OTF；超限兜底 = 发布 ASCII-only 版（砍中文字体）
- GB2312 外字符（emoji/生僻字）渲染为空白：可预期降级，debugLog 只记缺字**数量**（不记 codePoint，避免水印内容外泄）
- 图片防线（10MB / 4096px / 1600 万像素 / IHDR+SOF 预检）与识别包同口径
- 峰值内存预算（4096×4096 上限图）：输入 RGBA 64MB + 输出编码缓冲 ~64MB + 文字位图（超采样档位自适应，见下）；单附件峰值 < 300MB；逐附件串行处理后释放（不累积，生命周期见 execute 主流程 h）
- **文字超采样档位公式锁**（codex 两轮修正）：设文字位图 1x 面积 A，**选满足 A × scale² ≤ 32MiB 的最高档位**（scale ∈ {4,2,1}）；A > 32MiB 时用 1x 且先缩字号至 A ≤ 32MiB（不跳过附件）；测试直接断言实际分配字节数 ≤ 32MiB；Task 0 加最坏长文案（50 字 × L 档 × 4096px 图）实测

**复用清单**（复制不重构，系列先例）：
- `download.ts` ← 识别包（**复制后修改**：流式超限 reader.cancel()、不可流式缺失/非法 Content-Length 失败关闭、超时 AbortController 包装——三处有意改动，见 execute 主流程 b）
- `decode.ts` ← 识别包**裁剪版**：留 sniff/IHDR/SOF/pngjs+jpeg 解码，**去掉 alpha 合成白底**（保留原透明度），加 EXIF Orientation 归一化
- `upload.ts` ← 生成包上传闭环抽模块（multipart upload_all + 批量 tmp_download_url + 凭据回退）
- `validation.ts` ← 生成包 normalizeSourceValue/normalizeSelectValue/sanitizeFileName + 识别包 normalizeAttachments
- i18n 三语结构 + debugLog 口径（敏感字段脱敏：禁记 token/URL 参数/内容/codePoint）+ config.local.json 机制

## Acceptance Criteria

1. 捷径上架后可配置：附件字段 + 水印类型 + 文字来源 + 位置/字号/颜色/透明度
2. 文字水印：PNG 照片 + 文字字段「订单编号 A-1024 巡检合格」→ 右下角白字黑边 70% 透明，字形完整无缺笔（人工目检截图）
3. 中文 + 英文 + 数字混合文案渲染正确；30% 透明度档可读性目检通过
4. 记录二维码水印：qr 模式 → 图片右下出现**不透明黑码+白底+白静区**可扫二维码（忽略 color/opacity 参数，深色照片背景 jsQR 回扫通过），扫码内容为该记录链接（生产 recordURL，Task 0 验证；空 -> 返回空数组 + debugLog）
5. 多附件单元格（3 张图）→ 返回 3 张水印图，顺序与源一致；>10 附件只处理前 10
6. 混合单元格（2 图 + 1 docx）→ 返回 2 张水印图，docx 跳过不报错
7. 全部附件不可处理（仅 docx / 全超限 / 全 <100px / 全损坏）→ 返回空数组 + debugLog；正常图+损坏图混合 → 正常件返回（损坏跳过）；下载/上传系统失败或超时 → FieldCode.Error（不被部分成功掩盖）
8. 空附件字段 → 返回空数组（对齐生成包空值行为）
9. JPG 源图 → 输出保持 JPEG；PNG 源图（含透明）→ 输出 PNG 且**水印覆盖区外 alpha 逐像素不变、覆盖区内按 source-over 公式合成、禁整图白底化**
10. EXIF 旋转照片（手机 90° 拍摄）→ 水印位置与肉眼所见方向一致
11. 小图防线：短边 <100px 跳过；100px 最小图九宫格定位正确；QR 按模块数算尺寸且最终编码产物回扫可读
12. 长文案边界：>50 字截断；12px 下限仍超 80% 宽 → 逐字截断至容纳，不越界不报错不跳过
13. 全部单测通过（vitest，0 skip）；test:real 真实表格「图片 → 水印 → 回读验证」留证

## Testing Plan

| 层 | 内容 | 数量 |
|---|---|---|
| 单元 | 路径展平（M/L/Q/C/Z + 多轮廓 + 空心字形如「口」） | +4 |
| 单元 | 扫描线填充（奇偶规则、孔洞、边界裁剪） | +3 |
| 单元 | renderText：中英文混排 / 字号 clamp / 4x 超采样边缘（半透明像素存在）/ 50 字截断 / 80% 宽缩字号 / 12px 下限逐字截断 | +6 |
| 单元 | 描边：alpha 外扩 1px 对比色垫底 | +2 |
| 单元 | 九宫格定位 + 边距 max(8px,2%)（9 位置 × 3 图尺寸参数化，含 100px 最小图） | +4 |
| 单元 | 水印合成：文字贴入 alpha 混合（不透明/半透明/边缘像素）；透明 PNG 覆盖区外 alpha 逐像素不变 | +4 |
| 单元 | 下载改动：流式超限 reader.cancel()+abort 断言 / 不可流式+缺失 Content-Length 拒收 / 不可流式+非法 Content-Length 拒收 / 超时 AbortController 挂起请求 / 超时归系统失败 | +5 |
| 单元 | QR 水印：最终编码矩阵实际模块数（版本边界用例）/ pxPerModule 整数 ≥2 / 容纳 >40% 跳过 / URL >200 跳过 / 最终编码产物（PNG/JPEG q90）jsQR 回扫 | +5 |
| 单元 | EXIF Orientation 8 档归一化（含镜像档） | +4 |
| 单元 | GB2312 外字符降级（emoji -> 空白 + 不抛错 + 日志只记数量） | +1 |
| 单元 | 枚举白名单全量（watermarkType/position/fontSize/color/opacity 非法值 -> InvalidArgument） | +2 |
| 单元 | 上传模块：HTTP 200+业务 code≠0 判失败 / 429/5xx / 非 JSON 响应 / 批量换 URL 响应乱序按 file_token 映射 / 缺失 token / 部分上传失败整体 Error / 批量参数序列化 / PNG 与 JPEG Content-Type / 单附件编码后 Buffer 释放（不累积） | +9 |
| 单元 | QR_MODE_ENABLED=false：formItems 无 qr 选项 + execute 拒 qr 参数 InvalidArgument | +2 |
| 单元 | QR 视觉锁：忽略 color/opacity 恒不透明黑码白底白静区 / 深色纹理背景回扫 | +2 |
| 单元 | 附件名兜底（原名缺失/清洗后为空 -> watermarked-N.ext） | +1 |
| 单元 | 超采样公式（A×scale² ≤ 32MiB 选最高档 / A>32MiB 缩字号后 1x / 断言实际分配字节数） | +3 |
| 单元 | 描边四色映射（白黑/黑白/红白/黄黑）+ 描边 alpha 随 opacity | +2 |
| 单元 | 双截止模型：下载/上传预算夹 processingDeadline / 换 URL 预算夹 totalDeadline（前后两边界）/ 剩余 8.1s 启动附件预算夹到 0.1s / 慢上传收尾失败归 Error | +4 |
| 单元 | CPU 准入控制：剩余不足 T_decode/T_render/T_encode 跳过 / 慢解码/慢渲染/慢编码跨线边界（mock 耗时函数） | +3 |
| 单元 | 批量换 URL 请求形态：单 query 逗号拼接 / 响应乱序映射 / 部分失效 token | +3 |
| 单元 | 超时 race 包完整阶段（headers 已返但 read/arrayBuffer/json 挂起）+ finally 清定时器（下载/上传/换 URL 三处） | +3 |
| 单元 | execute mock：文字/QR/多附件/混合附件/正常+损坏混合/全不可处理/空附件/超限跳过/<100px 跳过/系统失败整体 Error/文字未配置 InvalidArgument/行级文字空 -> 空数组 | +12 |
| 真实链路 | test:real：真实照片上传 -> 文字+QR 两种水印 -> 下载回读（jsQR 解 QR 水印回环 + 目检截图） | 3 项 |

## Task 0（云端/生产未验证项，实施第一步探针闭环）

1. **字体资源门控**：base64 内嵌后 pack 实测 output.zip 体积 + 上架包体限制规则查证 + 沙箱冷启动加载耗时 + 堆峰值（预算 <100MB 增量）；超限时启用备选（fs 直读 / ASCII-only 降级）
2. **recordURL 生产形态**：调试空值已知；生产填充不可验证（预上架）时——**发布决策门**：qr 模式暂缓上架。关闭机制锁定：`QR_MODE_ENABLED` 编译期常量 = false 时 ① formItems 移除 qr 选项（用户看不到）② execute 收到 qr 参数（历史配置/伪造）-> InvalidArgument + debugLog ③ 单测覆盖两种形态；生产验证 recordURL 可用后翻 true 重新上架
3. **平台附件数上限**：resultType Attachment 返回多元素（3/10 个）的落库行为（调试助手验证顺序与上限）+ **3-token 批量换 URL 真实响应契约**（逗号拼接形态/乱序映射/部分失效 token）
4. **沙箱执行时限**：单次 execute 时限查证（决定总 deadline 50s 取值）+ 3 张上限图（4096px）全链路实测时长 + **CPU 阶段准入阈值实测**（T_decode/T_render/T_encode @4096px，实测值回写 SPEC）
5. 沙箱 Node 14.16 运行时冒烟（opentype.js + 渲染管线 + **abort-controller polyfill 超时用例**；静态兼容分析先行，与识别包同口径）+ **最坏长文案内存实测**（50 字 × L 档 × 4096px 图，验证超采样降档与峰值 <300MB）
6. upload_all 单文件体积上限查证（决定输出 10MB 门控取值）
7. **生产流式门控**（继承识别包 Task 0.5 同一验证）：context.fetch Response.body 可流式 -> 累计 >10MB 立即中止；不可流式 -> 缺失/非法 Content-Length 失败关闭（拒收）
8. **context.fetch 是否支持 AbortSignal**：支持 -> 各网络阶段剩余预算手动 AbortController 取消；不支持 -> 取消尽力而为，体积门控 + 沙箱硬超时兜底（语义已锁，见 execute 主流程）

## Rollback Plan

纯新增顶层目录 `feishu_img_watermark_shortcut/`，不触碰前两包任何文件。本地回滚 = 删目录；上架后回滚 = 后台下架版本。

## Effort Estimate

- 包骨架 + 共享件复制（download/decode 裁剪/upload 抽模块/validation/i18n 骨架）：1 天
- text-render.ts（展平 + 填充 + 超采样 + 描边 + base64 字体模块生成脚本）：1 天（探针已趟平）
- watermark.ts（九宫格 + 文字/QR 合成 + EXIF 归一化 + 多附件编排）：1 天
- execute + formItems + i18n：0.5 天
- 单测 + Task 0 探针 + test:real + 目检：1 天
- 上架材料（复用系列模板）：0.5 天
- 合计 ~5 天（CC 执行数小时）

## Files Reference

| 文件 | 动作 |
|---|---|
| `feishu_img_watermark_shortcut/src/index.ts` | 新建：addField 注册（水印，addDomainList + resultType Attachment） |
| `feishu_img_watermark_shortcut/src/text-render.ts` | 新建：opentype 展平 + 扫描线填充 + 4x 超采样 + 描边（探针代码产品化） |
| `feishu_img_watermark_shortcut/src/watermark.ts` | 新建：九宫格定位 + 文字/QR 合成 + 多附件编排 |
| `feishu_img_watermark_shortcut/src/font-data.ts` | 新建：GB2312 子集 OTF base64 内嵌（scripts/gen-font-data.ts 生成） |
| `feishu_img_watermark_shortcut/src/download.ts` | 复制自识别包（完整） |
| `feishu_img_watermark_shortcut/src/decode.ts` | 复制自识别包裁剪版（去 alpha 白底合成，加 EXIF Orientation） |
| `feishu_img_watermark_shortcut/src/upload.ts` | 生成包上传闭环抽模块（多附件批量换 URL） |
| `feishu_img_watermark_shortcut/src/validation.ts` | 复制生成包三件 + 识别包 normalizeAttachments |
| `feishu_img_watermark_shortcut/src/i18n-messages.ts` | 新建：三语文案（约 20 key） |
| `feishu_img_watermark_shortcut/assets/OFL.txt` | 新建：Noto 字体许可证（OFL 合规） |
| `feishu_img_watermark_shortcut/scripts/gen-font-data.ts` | 新建：OTF -> base64 .ts 生成脚本 |
| `feishu_img_watermark_shortcut/scripts/FONT-REPRODUCE.md` | 新建：字体可复现锁定——输入 OTF 版本 URL + sha256、fonttools/pyftsubset 版本与完整参数、GB2312 字符集 sha256、子集产物 sha256 |
| `feishu_img_watermark_shortcut/tests/fixtures/gb2312-chars.txt` | 新建：子集化字符集（可复现证据） |
| `feishu_img_watermark_shortcut/tests/*.test.ts` | 新建：单测 |
| `feishu_qr_shortcut/` `feishu_qr_scan_shortcut/` | **不动** |

## Out of Scope

- PDF 水印（recusqpwxc 已判冷：2024-02 同一人 +1×3；pdf.js 需 Canvas 另行探针）
- 平铺防伪水印（整图斜排重复；v2 候选）
- 自由坐标/旋转/Logo 图片水印/字体族选择/多行折行（v2 候选，等用户反馈）
- 水印相机（拍摄时加水印，recroPiNYM 已判冷 2024-02；需移动端能力，平台不开放）
- 时间地点自动读取（定位字段支持 + 防伪存证链；文字水印预设文案可手动覆盖部分场景）
- GB2312 外字符兜底字体（emoji 渲染为空白，v1 接受降级）

## Related

- 识别捷径 SPEC：docs/specs/2026-09-01-scan-shortcut-v1.md（下载/解码复用源）
- 生成捷径 SPEC：docs/specs/2026-08-31-qr-shortcut-v1.md（上传闭环复用源）
- 需求板：recL0pxwAk / recHfb0xCV / rec276O74Tmjtn
- 探针证据：/tmp/wm-probe（中文渲染 44ms、子集 3.3MB、TTC 不支持、getPath 三坑）
- codex 门控：第 1 轮 5/10（9 P1+6 P2，v1.1）；第 2 轮 6/10（4 P1+5 P2，v1.2）；第 3 轮 6/10（3 P1+3 P2，v1.3）；第 4 轮 6/10（1 P1：Node 14.16 无全局 AbortController -> abort-controller polyfill + Promise.race 双保险；3 P2：QR 视觉锁、超采样档位、附件名兜底，v1.4）；第 5 轮 6/10（1 P1：超采样公式改 A×scale²≤32MiB 选档+字节数断言；3 P2：8s 收尾预算、race 包完整网络阶段、描边四色映射，v1.5）；第 6 轮 6/10（1 P1：双截止模型 processingDeadline=total-8s 各阶段预算夹取+最后 8s 批量换 URL 独占；1 P2：多 token 逗号拼接+3-token 契约入 Task 0，v1.6）；第 7 轮 6/10（1 P1：同步 CPU 阶段准入控制——Promise.race 无法抢占，进入解码/渲染/编码前按实测阈值检查剩余预算，Task 0 实测 4096px 阈值回写，v1.7）；第 8 轮 6/10（1 P1：换 URL 预算改夹 totalDeadline 消自相矛盾；1 P2：CPU 阈值标定规则锁，v1.8）；第 9 轮 **7/10 放行**（0 P1；放行条件 2 项已闭环：QR 标定矩阵改 200 字符 recordURL 最坏输入、孤儿 file_token 策略锁【平台回收求证+数量可观测】）
