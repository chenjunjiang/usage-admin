# SPEC：飞书多维表格·附件图片压缩字段捷径（v2 草稿）

> 状态：**门控通过**（codex 2 轮：R1 6/10 九条歧义全修订 → R2 **7/10**；R2 余项以「放行条件」闭环，见下）
> 日期：2026-10-14 起草；**2026-10-19 按v5 render-url 架构全量重写**（v1 草稿的 v3 上传管线架构已废弃，见 CONTEXT.md 2026-10-15）
>
> **门控放行条件（R2 余项，实施期闭环）**：
> P1 错误契约：服务错误响应 = `{"error":"<machine key>"}` JSON（同 wm-render-api 现状）；machine key 集 = `invalid src url`/`edge out of range`/`source too large`/`not decodable: <kind>`/`overserve`；用户可见文案依赖平台对非 200 的呈现（AC7 决策门一并确认）
> P1 白名单显式列：`feishu.cn` / `feishucdn.com` / `larkoffice.com` / `larksuite.com`（https only，`redirect: follow` 同水印 renderSource 现值——tmp_url 签名域在白名单内，重定向目标仍受最终 host 校验约束：解引用后不二次校验属已知继承行为，实施时在单测中固化）
> P1 性能预算：单图（4096px 上限）服务端处理 P95 < 15s（maxDuration 30s 的一半，含源拉取）；内存峰值 < 1GB（Vercel hobby 3GB 内）；超预算不新增防线（Vercel 时限自然兜底），仅记录耗时日志供观察
> P2 质量档提示：i18n 中 quality 三档 label 附注「仅 JPG 输出生效」（字段捷径表单为静态配置，无动态提示能力）；fmt=keep + 达标 JPG → q 不生效 = 判定矩阵既定语义，不提示不报错
> P2 真表样本规格：AC2 用 iPhone 主摄 12MP 照片（4000×3000 附近），AC10 批量 20 行同规格；失败行通过「字段捷径开发助手」日志归因（6h 内 500 条限制已知）
> P2 交付边界定义：本 change 交付 = ①两包本地 `npm test`/`typecheck` 全绿 ②`compress-render-api` 部署线上且 `cmp.snapdiff.app` 断代理直连 200 ③真表双路径证据落 `docs/qa/`；**上架表单提交为人工后续动作，不含在本 change**
> 日期：2026-10-14 起草；**2026-10-19 按v5 render-url 架构全量重写**（v1 草稿的 v3 上传管线架构已废弃，见 CONTEXT.md 2026-10-15）
>
> **已确认决策（2026-10-19，依据需求池证据）**：
> ① 默认 **1920px + 中档 q75**——高频痛点是「图片大→表格打开慢」，1920 已把 5-10MB 压到 ~400KB（10-20 倍）；1080 桌面查看会糊，反伤「查看体验不好」诉求。1080 留作激进选项
> ② **保留「原图尺寸 keep」**——需求原话「压缩到预设的分辨率/大小」为两维度；截图/扫描件只压体积不缩尺寸是真实场景（keep edge + jpg）
> ③ **Out of Scope 维持**——目标体积上限仅 1 条弱证据且属「链接转附件」他包场景；HEIC/WEBP 零需求条目（飞书上传已转 JPG）；水印+压缩协同无需求条目
> 上游：需求板压缩簇 4 条 + 水印捷径 v5（已提审）+ wm-render-api（36 例测试绿）
> 形态：字段捷径（薄壳拼 URL）+ **自建渲染服务 compress-render-api**（系列第四包，与 qr/wm 服务同构）

---

## Context

手机拍照直传多维表格后附件动辄 5-10MB，整表上百条记录打开极慢。竞品边栏插件批量压缩上限约 10 张，整列无法使用。需求池证据（2026-10-14 查证）：

| 需求 | +1 | 状态 | 付费意愿 | 要点 |
|---|---|---|---|---|
| rec（2025-11-12）优化图片压缩 | 3 | **待认领** | 咖啡 | 原插件 ≤10 张限制，上百条整列无法用，**要大批量** |
| rec（2023-11-04）图片压缩插件 | 3 | 已认领 | — | 自动压缩到预设分辨率/大小，降低加载时间 |
| rec（2024-05-16）表单附件压缩 | 0 | 新 | 咖啡 | 手机拍照大图致打开慢；压缩档位【高/中/低】 |
| rec（2024-08-27）链接转附件自动压缩 | 1 | 新 | 免费 | 20M 以内（弱相关，附注） |

**差异化 = 字段捷径形态**：一次配置整列生效（源字段变→捷径列自动重算），无选中上限——正中「大批量」痛点。系列闭环补最后一块：生成（字段→码图）、识别（图片→码）、水印（图片+字段→带标图）、**压缩（图片→小图）**。

## Verified Current State（证据链，2026-10-19 查证）

| 事实 | 证据 |
|---|---|
| v5 render-url 架构已真表实证：execute 拼直链返回 → 平台服务端 GET → 转存持久附件；tmp_url 签名直链匿名可 GET（服务端在 execute+平台拉取窗口内拉取成功） | CONTEXT.md 2026-10-15：qr v4 / wm v5 / scan v5 真表全验证，测试 47+36+57+15 全绿，已提审 |
| 捷径侧骨架极薄（水印包 v5 全包 392 行）：无 authorizations、无 baseLink；`normalizeAttachments` → 逐附件 `tmp_url` → 拼服务 URL → `attachment/url` 返回；缺 tmp_url 跳过该条目 | feishu_img_watermark_shortcut/src/index.ts:130-223、render-url.ts |
| 服务侧骨架现成：SSRF 白名单（仅飞书系域名 https）/ 体积预检（Content-Length+收体 10MB）/ 解码（**EXIF 8 档归一化 + 保留 alpha**，DecodeError 四分类 notImage/oversize/tooSmall/corrupt）/ RenderError(400|422) 语义 / 平台按条目失败不拖垮同批 | wm-render-api/lib/render.ts:37-74、decode.ts:9-16,68-133、api/watermark.ts:31 |
| 服务端拉取/解码/渲染/编码 maxDuration=30s（hobby fluid 上限内），真表实证充分 | wm-render-api/api/watermark.ts:8 |
| **Vercel serverless 响应体上限 ~4.5MB**：压缩产物（1080p JPEG 通常 <500KB）安全；**re-serve 原图路径必须卡 4MB** | Vercel 官方 limits（实施时复认）；水印 MAX_OUT_BYTES=10MB 未触发是因水印产物实测小于该值 |
| 字段捷径输出 = 捷径字段本身（resultType Attachment），源附件列不动——**天然非破坏性** | watermark index.ts:54 + 真表实证 |

## Proposed Change

新建两个顶层目录（系列先例，复制不重构）：

- **`feishu_img_compress_shortcut/`**（插件名「图片压缩器」）：水印包 v5 薄壳同构——formItems 5 项，execute 纯拼 URL，392 行量级
- **`compress-render-api/`**（域名 `cmp.snapdiff.app`）：wm-render-api 骨架复制 + 新增 resize/encode 两模块

数据流：捷径 execute 校验参数 → 逐附件拼 `https://cmp.snapdiff.app/api/compress?src={tmp_url}&edge=&q=&fmt=` 返回 → 平台拉取 → 服务按判定矩阵输出（压缩产物 / 原样 re-serve）→ 平台转存为捷径列附件。**源列原图永不动**；服务无状态瞬时处理不落盘。

### Implementation Details

**formItems**（execute 内白名单复核，非法值 -> InvalidArgument）：

```ts
[
  { key: 'attachmentField', label: t('source'), component: FieldComponent.FieldSelect,
    props: { supportType: [FieldType.Attachment] }, validator: { required: true } },
  { key: 'maxEdge', label: t('maxEdge'), component: FieldComponent.SingleSelect,   // 最长边目标
    props: { options: [
      { label: t('edgeKeep'), value: 'keep' },     // 不缩尺寸（仅转格式/质量压缩）
      { label: '1920px', value: '1920' },          // 默认：保清晰度偏安全
      { label: '1080px', value: '1080' },
      { label: t('edgeCustom'), value: 'custom' },
    ], defaultValue: '1920' }, validator: { required: true } },
  { key: 'maxEdgeCustom', label: t('edgeCustomVal'), component: FieldComponent.Input,
    props: { placeholder: '600' }, validator: { required: false } },               // custom 模式必填（execute 内校验，先例=水印 textField）
  { key: 'quality', label: t('quality'), component: FieldComponent.SingleSelect,   // 高/中/低（需求原话档位）
    props: { options: [
      { label: t('qHigh'), value: '85' }, { label: t('qMid'), value: '75' }, { label: t('qLow'), value: '60' },
    ], defaultValue: '75' } },                                                       // 仅 JPEG 编码生效
  { key: 'outputFormat', label: t('outFmt'), component: FieldComponent.SingleSelect,
    props: { options: [
      { label: t('fmtKeep'), value: 'keep' },      // PNG→PNG（保透明）；JPG→JPG
      { label: t('fmtJpg'), value: 'jpg' },        // 统一 JPG（alpha 合成白底）
    ], defaultValue: 'keep' }, validator: { required: true } },
]
```

**URL 参数契约**（捷径与服务双侧逐条对齐校验，水印先例）：

```
GET /api/compress?src={tmp_url}&edge={keep|1920|1080|<100-8000整数>}&q={85|75|60}&fmt={keep|jpg}
```

**判定矩阵（服务侧 `lib/compress.ts` 核心，捷径无法预知尺寸故全在服务判；门控 R1 修正：jpg 重编码语义）**：

```
needsResize    = edge != keep && max(w,h) > edge              （解码后判定）
needsTranscode = fmt == jpg                                   （PNG 源=白底转格式；JPG 源=按 q 档重编码压质量
                                                                ——「只压质量不缩尺寸」= edge=keep + fmt=jpg，两源型都生效）
合规（两者皆否）→ re-serve：原字节 Content-Type 原样返回（re-serve 上限 4MB，见防线 R3）
```

**兜底优先级锁（门控 R1 修正）**：体积单调防线与 R1-R3 防线是**最高优先级规则**，触发时输出=源字节或 422，**豁免**一切产物形态类验收（fmt=jpg/白底/尺寸目标/扩展名）。各 AC 的预期均以「未触发防线」为前提；AC4 专锁防线行为本身。

**服务端处理流**（`render.ts` 骨架复制 + 差异点）：

1. `normalizeQuery`：src SSRF 白名单（同水印四域名 https only）/ edge 白名单+custom 整数 100-8000 / q∈{85,75,60} / fmt∈{keep,jpg}——非法 400
2. `fetchSource`（复制）：10MB 预检+收体复核，非 200/超时/空体 422
3. `decodeImage`（复制，EXIF 归一化 + 保 alpha）。**检查顺序继承 decode.ts 现状（边长上限→总像素→短边下限），不改序**（门控 R1 修正：tooSmall 不越过 oversize）：
   - `tooSmall`（短边 <100px，且已通过 oversize 检查）→ **不报错，转 re-serve**（小图天然合规；50×5000 类窄长图按现有顺序先命中 oversize → 422，不适用本条）
   - `oversize`（>4096px/1600 万像素）/ `notImage` / `corrupt` → 422（该附件条目失败可见，不拖垮同批——水印同口径）
4. 判定矩阵 → 合规走 re-serve；否则：
   - **`resize.ts`（新）**：area-average box filter 降采样（纯 JS，仅缩小无放大分支；**premultiplied alpha 加权平均**防透明边缘光晕；长边等比缩至 edge）
   - **`encode.ts`（新）**：fmt=keep → PNG 源 pngjs write（alpha 保留）/ JPG 源 jpeg-js encode q{85|75|60}；fmt=jpg → alpha 合成白底后统一 jpeg-js（PNG 源忽略 q 之外还受 q 影响？否——PNG→JPG 用 q 档，SPEC 锁定：jpg 模式一律按 q 档编码）
5. **体积单调防线**：编码产物 bytes ≥ 源 bytes → 弃产物走 re-serve（捷径列体积永不大于源列）
6. 输出防线：
   - **R1** 编码产物 > 4MB → 弃产物走 re-serve（正常不可达，防御性）
   - **R2** re-serve 源字节 > 4MB → 422 `overserve`（Vercel 响应体上限内；仅「合规但 >4MB」或「压不小且 >4MB」可达，错误信息提示改用 jpg/更小 edge）
   - **R3** 命中 re-serve 的字节上限常量 `RE_SERVE_MAX_BYTES = 4MB`（< 4.5MB 平台限制，留余量）
7. 响应：200 + **产物实际格式**对应 Content-Type（压缩产物按产物 mime；re-serve 按源 mime——门控 R1 修正）+ `Cache-Control: public, max-age=86400, immutable`（URL 确定性：tmp_url 字节固定 + 参数纯函数——同水印先例）

**实现细节锁定清单**（门控 R1 修正，禁实现时自行决策）：
- 缩放后宽高取整 = `floor` 且 ≥1px；目标长边 = edge 精确值（等比另一边 floor）
- MB 字节定义 = 1024²；两常量 `MAX_SRC_BYTES = 10×1024×1024 = 10,485,760`、`RE_SERVE_MAX_BYTES = 4×1024×1024 = 4,194,304`
- 重复 query 参数取**首个**（URLSearchParams/平台拼接语义）
- 源图下载超时 10s（source-fetch 现值不动）
- EXIF 元数据：重编码产物**不含 EXIF**（pngjs/jpeg-js 天然不写入；像素已按 Orientation 归一化，方向信息 baked-in，转存附件无方向标签属预期行为）
- 编排归属：判定矩阵与防线在 `lib/compress.ts`（领域核心）；`lib/render.ts` 仅做 query↔领域层转换与 RenderError 映射（对齐水印包分层）；`api/compress.ts` 薄路由

**附件命名一致性取舍**（门控 R1 修正）：附件 name 由捷径静态给出（平台不回传服务端响应头），re-serve 兜底时扩展名可能与实际内容不符（如 .jpg 名配 PNG 字节）——**接受该已知取舍**：飞书附件以内容字节为准，扩展名仅显示层；命名规则 fmt=jpg→`.jpg` / keep→源格式推断（水印 index.ts:196 同款），re-serve 概率随配置而低（仅合规/防线触发）。

**交付物定位**（门控 R1 修正）：两包各含 `package.json`（name/private/scripts 对齐 wm-render-api：`test`=vitest、`typecheck`；捷径包另含 `pack` 对齐水印包）；服务测试在 `compress-render-api/__tests__/`、捷径测试在 `feishu_img_compress_shortcut/tests/`（各自系列先例位置）；真表验证证据存 `docs/qa/`（系列先例路径）。

**捷径侧 execute**（水印 v5 骨架逐行同构，仅差异）：附件归一化（空→空数组）→ 参数白名单（custom 模式未填/非 100-8000 整数 → InvalidArgument）→ 逐附件缺 `tmp_url` 跳过（>10 只前 10 + debugLog）→ 拼 URL 返回 `{name: outputFileName(att.name, ext, i), content, contentType: 'attachment/url'}`（ext 按 fmt：jpg→jpg，keep→源格式推断同水印 index.ts:196）；全跳过 → 空数组 + debugLog；异常 → FieldCode.Error。**零下载零解码零上传，execute 微秒级**。

**复用清单**（复制不重构）：捷径侧 = 水印包 v5 的 `validation.ts`/`attachment.ts`/`i18n-messages.ts` 结构/`index.ts` 骨架；服务侧 = wm-render-api 的 `api/*.ts` 路由骨架/`lib/render.ts` 的 fetchSource+白名单/`lib/decode.ts` 完整/`lib/source-fetch.ts`。**新增代码面仅 `resize.ts`（~80 行）+ `encode.ts`（~90 行）+ 判定编排（~100 行）+ formItems/render-url（~100 行）**。依赖 pngjs+jpeg-js（双端已用，零新增）。

## Acceptance Criteria

1. 捷径可配置 5 项；custom 非法值/未填 → InvalidArgument；无需授权、无需贴表格链接（配置面板仅字段选择+下拉项）
2. 4000×3000 手机照片 JPG（3-8MB，12MP 在 4096/16MP 限内——门控 R1 修正原 5000×3000 与上限冲突）+ 1080 + 中档 → 捷径列输出长边 1080、**体积 ≤ 源 25%**（相对阈值可复现；1080/q75 典型压缩比 >10 倍，25% 含裕量；实测值回写本 SPEC）
3. **幂等重跑**：已合规图（长边 ≤ 目标且 fmt=keep）→ 服务 re-serve 原字节，捷径列得到原画质附件（真表验证 re-serve 条目转存成功）
4. **体积单调**：构造压不小用例（小图高质量 PNG）→ 捷径列体积 ≤ 源列（re-serve 兜底生效；本条验证防线最高优先级，允许产物偏离 fmt/尺寸形态）
5. PNG 透明图 keep 模式 + 超标触发缩放 → 输出 PNG 透明区仍透明（premultiplied 降采样无白边光晕）；jpg 模式 → 白底合成无透明（均以未触发防线为前提，见优先级锁）
6. EXIF 旋转照片（Orientation=6 竖拍）→ 压缩后方向与肉眼一致（重编码产物无 EXIF 标签属预期，方向已 baked-in）
7. 混合单元格（图 + docx）→ **docx 条目在捷径侧被跳过**（mimeType/扩展名判型，debugLog skip_not_image），图条目正常出图。**AC7 决策门结论（2026-10-19 真表实证）：平台转换为「一格全有或全无」语义**——任何条目转换 422 都拖垮整格（实测 docx 条目 422 → transform cell value fail 800004775，图条目连带不出），因此非图片必须在捷径侧过滤，服务端 422 仅为防御纵深
8. 空附件字段 → 空数组；>10 附件只处理前 10 + debugLog；缺 tmp_url 条目跳过
9. 大门防线：>10MB 源 422；>4096px/16MP 422（含 50×5000 窄长图按检查顺序命中 oversize）；re-serve>4MB 422（错误信息含改参建议：更小 edge 或 fmt=jpg）
10. **批量整列**（「大批量」核心卖点，门控 R1 补）：真表 20 行照片列全量触发 → ≥19 行捷径列得到有效附件（条目失败 ≤1；平台逐行调度，耗时取决于平台非捷径侧）
11. 「只压质量」：2000×1500 JPG（约 1.5x 目标内不缩）+ edge=keep + fmt=jpg → 输出 JPG 同尺寸、体积下降（q 档重编码生效）；PNG 源同配置 → 白底 JPG
12. 全部单测通过（vitest，0 skip）；真表验证「上传→压缩→回读」+「已达标→re-serve」双路径留证（真表 = 生产语义，调试助手只跑第一行的限制已知，CONTEXT.md 结论 7）

## Testing Plan

| 层 | 内容 | 数量 |
|---|---|---|
| 服务单测 | resize.ts：均匀图均值不变 / 2:1 缩数值断言 / premultiplied alpha（半透明红白边界无粉色溢出）/ 非整除边界 / 1px 图 | +6 |
| 服务单测 | 判定矩阵：edge(keep/超标/达标)×fmt(keep/jpg)×源型(PNG/JPG) 关键组合（含 JPG+keep+jpg 重编码、PNG+keep+jpg 白底转换、keep+keep 合规 re-serve）| +8 |
| 服务单测 | 单调防线：JPG 变大 / PNG 同尺寸重编码变大 / 恰好相等（相等→re-serve） | +3 |
| 服务单测 | encode：白底合成 / q 档映射 / PNG 保 alpha | +3 |
| 服务单测 | tooSmall→re-serve / oversize→422 / notImage→422 / corrupt→422 | +4 |
| 服务单测 | 防线 R1-R3：产物>4MB→re-serve / re-serve>4MB→422 overserve / 常量边界 | +3 |
| 服务单测 | normalizeQuery：edge custom 边界（99/100/8000/8001/非整数）/ q 非法 / fmt 非法 / src 白名单外 400 | +5 |
| 捷径单测 | 参数白名单 / custom 校验 / 缺 tmp_url 跳过 / >10 截断 / 空→空数组 / URL 拼接快照（含中文文件名 ext 推断） | +8 |
| 真表 | 横/竖/方形手机照片 3 张 → 1080 中档；已达标图 → re-serve；混合 docx 单元格 | 3 项 |

## Rollback Plan

纯新增两个顶层目录，不触碰已提审的三包与两个在跑服务。本地回滚 = 删目录；服务回滚 = Vercel 项目删减；上架后回滚 = 后台下架版本。

## Effort Estimate

- compress-render-api：骨架复制 + resize/encode/判定 + 单测：1 天
- feishu_img_compress_shortcut：水印薄壳同构 + 单测：0.5 天
- 部署（Vercel 项目 + `cmp.snapdiff.app` CNAME 绑定 + 断代理直连验证，照 wm 先例）：0.5 天
- 真表双路径验证 + 上架材料（首次上架表单；若走更新表单渠道受 10-28 大限——新包不受影响，走新开发者中心）：0.5 天
- 合计 ~2.5 天（CC 执行数小时）

## Files Reference

| 文件 | 动作 |
|---|---|
| `compress-render-api/api/compress.ts` | 新建：Vercel 薄路由（api/watermark.ts 同构，maxDuration 30，query→领域层透传） |
| `compress-render-api/lib/render.ts` | 复制改造：仅 query 校验归一（normalizeQuery 换压缩参数）+ RenderError 映射，**不含判定矩阵** |
| `compress-render-api/lib/compress.ts` | 新建：判定矩阵 + 防线编排（领域核心，render 调用） |
| `compress-render-api/lib/resize.ts` | 新建：area-average 降采样（premultiplied alpha） |
| `compress-render-api/lib/encode.ts` | 新建：格式判定 + 白底合成 + jpeg-js/pngjs 编码 |
| `compress-render-api/lib/decode.ts` `source-fetch.ts` | 复制自 wm-render-api（完整，零修改） |
| `feishu_img_compress_shortcut/src/index.ts` `render-url.ts` | 新建：水印 v5 薄壳同构（formItems 5 项） |
| `feishu_img_compress_shortcut/src/validation.ts` `attachment.ts` `i18n-messages.ts` | 复制/新建三语（~12 key） |
| `wm-render-api/` `qr-render-api/` `feishu_img_watermark_shortcut/` 等既有包 | **不动** |

## Out of Scope

- 目标体积上限迭代压缩（压到 ≤N MB 多轮二分；v1.1 候选，需求证据「20M 以内」）
- HEIC / WEBP / GIF 输入（pngjs/jpeg-js 不支持；notImage→422 条目失败，错误提示列明支持格式）
- PDF 压缩；图片浏览器/表单附件数量限制（rec2024-05-16 的 ①② 非本包形态）
- 水印+压缩一步（v2 协同候选：wm-render-api 加 compress 参数，指向本包 encode 复用）
- 服务端 jpg→PNG 反向转换（只缩不升：JPG→PNG 体积爆炸无意义，keep=源格式）

## Related

- 水印捷径 SPEC：docs/specs/2026-09-02-watermark-shortcut-v1.md（v1.8 门控 9 轮；架构演进 v3→v5 见 CONTEXT.md）
- 需求板：优化图片压缩（待认领）/ 图片压缩插件 / 表单附件压缩 / 链接转附件压缩
- 竞品差异化：边栏批量 ≤10 张 vs 字段捷径整列自动
- v1 草稿（v3 架构）修订记录：架构作废重写，需求证据与配置形态（最长边/高中低档/格式）沿用
