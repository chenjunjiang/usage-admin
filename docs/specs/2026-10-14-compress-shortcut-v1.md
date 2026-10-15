# SPEC：飞书多维表格·附件图片压缩字段捷径（v1 草稿）

> 状态：**草稿**（待用户确认 + codex 门控）
> 日期：2026-10-14
> 上游：需求板压缩簇 4 条 + 水印捷径 SPEC v1.8（docs/specs/2026-09-02-watermark-shortcut-v1.md）
> 形态：FaaS 字段捷径（**独立顶层包**，系列第四包；无新增 npm 依赖）

---

## Context

手机拍照直传多维表格后附件动辄 5-10MB，整表上百条记录打开极慢、逐张点开体验差（需求原话）。现状：竞品边栏插件选中批量压缩上限约 10 张，整列上百条无法使用。需求池证据（2026-10-14 查证）：

| 需求 | +1 | 状态 | 付费意愿 | 要点 |
|---|---|---|---|---|
| rec（2025-11-12）优化图片压缩 | 3 | **待认领** | 咖啡 | 原插件 ≤10 张限制，上百条整列无法用，**要大批量** |
| rec（2023-11-04）图片压缩插件 | 3 | 已认领 | — | 自动压缩到预设分辨率/大小，降低加载时间 |
| rec（2024-05-16）表单附件压缩 | 0 | 新 | 咖啡 | 手机拍照大图致打开慢；压缩档位【高/中/低】 |
| rec（2024-08-27）链接转附件自动压缩 | 1 | 新 | 免费 | 20M 以内（弱相关，附注） |

**差异化 = 字段捷径形态**：全表自动逐行（源字段变→捷径列自动重算），无选中上限，一次配置整列生效——正中「大批量」痛点。与已完成三包闭环：生成（字段→码图）、识别（图片→码）、水印（图片+字段→带标图）、**压缩（图片→小图）**。

## Verified Current State（证据链，2026-10-14 查证）

| 事实 | 证据 |
|---|---|
| 字段捷径输出 = 捷径字段本身（resultType Attachment），源附件列不动——**天然非破坏性**，无「替换原图」风险 | 水印包 index.ts:88 `resultType: { type: FieldType.Attachment }` + 61/61 测试 + 真链路 6/6 |
| 下载→解码→处理→上传全管线已在水印包落地并过审提交（20261013.zip）；双截止模型、流式 10MB 门控、EXIF 8 档归一化、alpha 白底合成（转 JPG 用）均为现成件 | docs/specs/2026-09-02-watermark-shortcut-v1.md v1.8 门控通过 |
| 生产凭据架构（authorization 声明 + context.fetch 第三参注入 + baseLink 粘贴提取 app_token）已同源修复并提交 | 水印/识别包 2026-10-13 提交记录（CONTEXT.md） |
| PNG/JPEG 解码（pngjs/jpeg-js）已在包内，无 Canvas 依赖，纯 JS 可测 | 水印包 package.json + decode.ts |
| 源附件 token 可经 batch_get_tmp_download_url 直接换下载 URL（上传闭环已用同 API）——**passthrough 跳过路径成立**（不下载不编码不上传） | upload.ts 批量换 URL 实现 + 生成/水印包真链路 |
| FaaS 沙箱 Node 14.16：无 AbortController/AbortSignal.timeout → abort-controller polyfill + Promise.race 双保险（已锁定方案，直接继承） | 水印 SPEC v1.4+ 门控修正 |

## Proposed Change

新建独立顶层包 `feishu_img_compress_shortcut/`（插件名「图片压缩器」）。流程：源附件字段 → 下载 → 解码 → 尺寸/格式判定 → （需压缩则）area-average 降采样 + 重编码 → 上传 → 捷径列输出压缩图。**源列原图永不动**；已达标图 passthrough 原附件。

### Implementation Details

**formItems**（全部枚举值 execute 内白名单复核，非法值 -> InvalidArgument）：

```ts
[
  { key: 'attachmentField', label: t('source'), component: FieldComponent.FieldSelect,
    props: { supportType: [FieldType.Attachment] }, validator: { required: true } },
  { key: 'baseLink', label: t('baseLink'), component: FieldComponent.Input,       // 同水印包：生产 app_token 提取
    props: { placeholder: t('baseLinkPlaceholder') }, validator: { required: true } },
  { key: 'maxEdge', label: t('maxEdge'), component: FieldComponent.SingleSelect,  // 最长边目标
    props: { options: [
      { label: t('edgeKeep'), value: 'keep' },     // 不缩尺寸（仅转格式/质量压缩）
      { label: '1920px', value: '1920' },
      { label: '1080px', value: '1080' },
      { label: t('edgeCustom'), value: 'custom' }, // 配合 maxEdgeCustom
    ], defaultValue: '1920' }, validator: { required: true } },
  { key: 'maxEdgeCustom', label: t('edgeCustomVal'), component: FieldComponent.Input,
    props: { placeholder: '600' }, validator: { required: false } },                // custom 模式必填（execute 内校验，先例=水印 textField）
  { key: 'quality', label: t('quality'), component: FieldComponent.SingleSelect,  // 高/中/低（需求原话档位）
    props: { options: [
      { label: t('qHigh'), value: '85' }, { label: t('qMid'), value: '75' }, { label: t('qLow'), value: '60' },
    ], defaultValue: '75' } },                                                       // 仅 JPEG 编码生效；PNG 重编码忽略
  { key: 'outputFormat', label: t('outFmt'), component: FieldComponent.SingleSelect,
    props: { options: [
      { label: t('fmtKeep'), value: 'keep' },      // PNG 源→PNG（保透明）；JPG 源→JPG
      { label: t('fmtJpg'), value: 'jpg' },        // 统一 JPG（alpha 合成白底，decode.ts 现成件）
    ], defaultValue: 'keep' }, validator: { required: true } },
]
```

**压缩判定（幂等核心，execute 内逐附件）**：

```
needsResize = maxEdge != keep && 长边 > 目标边
needsTranscode = outputFormat == jpg && 源为 PNG
跳过（passthrough）= !needsResize && !needsTranscode
  路径：源附件 token -> batch_get_tmp_download_url -> 原样返回（零下载零编码零上传）
```

**重编码产物体积单调防线**：编码后 bytes > 源 bytes → 丢弃产物，passthrough 原图 + debugLog（保证捷径列体积永不大于源列；覆盖「PNG 同尺寸重编码可能变大」「小图 q 重编码变大」两类边界）。

**execute 主流程**（继承水印包骨架，差异点标注）：

1. 附件归一化（normalizeAttachments）；空 -> Success data: []；>10 只处理前 10 + debugLog（上限锁定不变）
2. 参数归一化 + 枚举白名单；custom 模式校验 maxEdgeCustom（正整数、100–8000 区间外 InvalidArgument）
3. 逐附件串行；**双截止模型原样继承**（total 50s / processing = total−8s / 收尾 8s 批量换 URL 独占 / 网络阶段 polyfill AbortController + Promise.race 双保险 / CPU 准入控制）
4. 判定 passthrough（上式）——**命中则跳过下载解码全流程**（性能主路径：二次触发时已达标图零成本）
5. 需处理：a. 体积预检 >10MB 跳过（可预期）→ b. downloadAttachment（水印包版含流式门控，原样复制）→ c. 魔数判型，非 PNG/JPG 跳过 → d. IHDR/SOF 尺寸预检（4096px / 1600 万像素上限，超限跳过）→ e. 解码（水印包 decode.ts 原样：保留 alpha + EXIF 8 档归一化）
6. **resize（新模块 resize.ts）**：area-average box filter（纯降采样，无放大分支——放大场景已被跳过规则排除）；目标 = 长边等比缩至 maxEdge；PNG 保 alpha（逐通道加权平均）
7. **编码（新模块 encode.ts）**：keep 模式 PNG→pngjs write / JPG→jpeg-js encode q{85|75|60}；jpg 模式统一 jpeg-js（alpha 先合成白底）；**体积单调防线**（编码产物 > 源 bytes → passthrough）
8. 上传（upload.ts 原样：multipart upload_all + 批量换 URL + 孤儿 token 策略 + 双查成功判据）
9. 返回附件数组（顺序与源一致，跳过件 passthrough 原附件占位）；失败语义同水印包：可预期=跳过/passthrough + debugLog，系统失败=整体 FieldCode.Error

**新增代码面**（复用清单外仅此两件半）：

| 模块 | 内容 | 预估 |
|---|---|---|
| `resize.ts` | area-average 降采样（RGBA in/out，含 alpha 加权；参数化 40 行核心） | ~80 行 |
| `encode.ts` | 格式判定 + 白底合成（复用 decode.ts 现成 alpha 逻辑）+ jpeg-js/pngjs 编码 + 体积防线 | ~90 行 |
| `index.ts` | formItems 6 项 + 判定/编排（水印包 index.ts 裁剪改） | ~250 行 |

**复用清单**（复制不重构，系列先例）：`download.ts` / `decode.ts` / `upload.ts` / `validation.ts` ← 水印包完整复制；i18n 三语结构、debugLog 脱敏口径、config.local.json 机制、双截止模型、防线口径（10MB/4096px/1600 万像素/IHDR+SOF）全继承。

**依赖**：pngjs + jpeg-js + abort-controller（水印包全有，**零新增依赖、零字体资源**，包体 <1MB）。

## Acceptance Criteria

1. 捷径可配置：附件字段 + 表格链接 + 最长边（含自定义）+ 质量档 + 输出格式；custom 非法值 -> InvalidArgument
2. 5000×3000 JPG + 1080 目标 + 中档 → 输出 1920×1152 内（长边=1080 等比）、体积显著小于源（真链路实测值回写本 SPEC）
3. **幂等重跑**：捷径列已生成的图再次触发（源未变重算）→ 全部 passthrough，零下载零编码（debugLog 留证）
4. **体积单调**：任一编码产物 > 源 bytes → 捷径列返回原附件（构造小图 q60 变大用例 + PNG 同尺寸重编码用例）
5. 已达标图（长边 ≤ 目标）+ keep 格式 → passthrough（不重编码，下载都不发生——mock 断言）
6. PNG 透明图 keep 模式 → 输出 PNG 且覆盖流程外 alpha 逐像素不变（resize 后透明区仍透明）；jpg 模式 → 白底合成无透明
7. EXIF 旋转照片（Orientation=6）→ resize 后方向与肉眼一致（不横竖颠倒）
8. 混合单元格（2 图 + 1 docx）→ 2 图压缩返回 + docx 跳过；全不可处理 → 空数组 + debugLog；下载/上传系统失败或超时 → FieldCode.Error
9. 空附件字段 → 空数组；>10 附件只处理前 10 + debugLog
10. 手机拍照原图（4:3 竖拍 3-8MB 真实样本 3 张）→ 1080/中档输出全部 <500KB（真链路留证）
11. 全部单测通过（vitest，0 skip）；test:real 真实表格「上传→压缩→回读验证」留证

## Testing Plan

| 层 | 内容 | 数量 |
|---|---|---|
| 单元 | resize.ts：area-average 正确性（均匀图均值不变 / 2:1 缩放数值断言 / alpha 加权 / 非整除边界） | +5 |
| 单元 | 判定矩阵：keep/1920/1080/custom × 已达标/超标 × keep/jpg 格式（passthrough 与否 + 走哪条路） | +6 |
| 单元 | 体积单调防线：JPG 变大 / PNG 变大 / 恰好相等（相等=用产物） | +3 |
| 单元 | encode.ts：白底合成（透明像素→白）/ 质量档映射 85/75/60 / PNG 保 alpha | +4 |
| 单元 | custom 校验：非数字 / 0 / 负数 / >8000 / <100 → InvalidArgument；custom 未填 → InvalidArgument | +3 |
| 单元 | EXIF 归一化后 resize 方向正确（复用水印包 8 档 fixture 冒烟 2 档） | +2 |
| 单元 | 双截止/CPU 准入：预算夹取边界 2 例（继承水印包测试形态） | +2 |
| 单元 | execute mock 编排：混合附件 / 全跳过 / 空附件 / >10 截断 / 系统失败整体 Error / passthrough 零下载断言 | +6 |
| 真实链路 | test:real：真实手机照片 3 张（横/竖/方形）→ 1080 中档 → 回读验尺寸+体积 | 3 项 |

（下载/解码/上传模块直接复制水印包已过 9 轮门控的代码与测试，不重复全量测试，仅差异点冒烟。）

## Task 0（云端未验证项，实施第一步）

1. **沙箱实测压缩时长**：3 张上限图（4096px）全链路耗时——决定 total 50s 是否需收紧（水印包实测结论直接引用基线）
2. upload_all 体积上限复认（水印包 Task 0.6 结论引用 + 压缩产物必然 ≤ 源，风险更低）
3. 其余防线（流式门控/AbortSignal/Node 14.16 冒烟）**直接引用水印包已闭环结论**，不重复探针

## Rollback Plan

纯新增顶层目录 `feishu_img_compress_shortcut/`，不触碰前三包任何文件。本地回滚 = 删目录；上架后回滚 = 后台下架版本。

## Effort Estimate

- 骨架 + 共享件复制（download/decode/upload/validation/i18n）：0.5 天
- resize.ts + encode.ts + 判定编排 + formItems：1 天
- 单测 + 真链路 + 目检：0.5 天
- 上架材料（复用系列模板 + 首次上架表单）：0.5 天
- 合计 ~2.5 天（CC 执行数小时）

## Files Reference

| 文件 | 动作 |
|---|---|
| `feishu_img_compress_shortcut/src/index.ts` | 新建：addField 注册（压缩器，addDomainList + resultType Attachment） |
| `feishu_img_compress_shortcut/src/resize.ts` | 新建：area-average 降采样 |
| `feishu_img_compress_shortcut/src/encode.ts` | 新建：格式判定 + 白底合成 + 编码 + 体积防线 |
| `feishu_img_compress_shortcut/src/download.ts` `decode.ts` `upload.ts` `validation.ts` | 复制自水印包（完整，零修改） |
| `feishu_img_compress_shortcut/src/i18n-messages.ts` | 新建：三语文案（~15 key） |
| `feishu_img_compress_shortcut/tests/*.test.ts` | 新建：单测 |
| `feishu_img_watermark_shortcut/` 等前三包 | **不动** |

## Out of Scope

- 目标体积上限迭代压缩（压到 ≤N MB 的多轮二分；v1.1 候选，需求证据「20M 以内」）
- HEIC / WEBP / GIF 输入（pngjs/jpeg-js 不支持，沙箱无系统解码器；非图片跳过口径覆盖）
- PDF 压缩；图片浏览器/附件数量限制（需求 rec2024-05-16 的 ①② 是表单/边栏形态，非本包）
- 水印+压缩一步（v2 协同候选：水印包加「输出同时压缩」开关，指向本包 encode.ts 复用）
- 链接转附件插件的集成（rec2024-08-27，属他包诉求）

## Related

- 水印捷径 SPEC：docs/specs/2026-09-02-watermark-shortcut-v1.md（管线复用源，v1.8 门控 9 轮通过）
- 生成/识别捷径 SPEC：docs/specs/2026-08-31-qr-shortcut-v1.md、docs/specs/2026-09-01-scan-shortcut-v1.md
- 需求板：优化图片压缩（待认领）/ 图片压缩插件 / 表单附件压缩 / 链接转附件压缩
- 竞品差异化：边栏批量 ≤10 张 vs 字段捷径整列自动
