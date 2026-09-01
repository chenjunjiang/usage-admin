# SPEC：飞书多维表格·二维码活码字段捷径（v1）

> 状态：门控通过（codex 3 轮评分 6→6→7，≥7 达标；剩余沙箱风险项已全部显式列入 Task 0）
> 日期：2026-08-31
> 上游：PRD.md v2.0（已批准方向）
> 形态：FaaS 字段捷径（`@lark-opdev/block-basekit-server-api`），非边栏插件

---

## Context

需求板 34 条二维码需求中，核心痛点是「字段内容自动变成可打印的码图片写回附件字段」（活码）。现有解法全部残缺：官方生成器是插件中心插件（非字段捷径、不支持 EAN-13）；草料插件生成固定码（字段改了码不更新）；两个个人 FaaS 捷径一个上传闭环未完成（返回假 URL），一个输出 SVG 文本而非图片附件。本 spec 定义 v1：一个字段捷径插件，QR/Code128/EAN-13 全码型活码生成，输出真图片附件。

## Verified Current State（证据链，2026-08-31 查证）

| 事实 | 证据 |
|---|---|
| SDK 最新稳定版 1.0.6（2025-08-08），npm latest | registry.npmjs.org 版本时间线 |
| `FieldContext` 无 recordID（字段捷径 execute 拿不到当前行） | `block-basekit-server-api/dist/index.d.ts:254-270`；alpha.34 同样无 |
| `uploadAttachments(attachments, {context, env})` 走 `drive/v1/medias/upload_all`，≥20MB 分块，返回 `{id, attachmentToken, name, mimeType, size}` | SDK dist/index.js 源码实现在案 |
| `resultType: FieldType.Attachment` 存在，execute 返回 `data: {name, content: url, contentType: "attachment/url", width?, height?}[]` | d.ts:499 + wwushi 竞品代码注释（格式来自官方指南） |
| FieldSelect 支持 `supportType: [FieldType.Text, FieldType.Url, FieldType.AutoNumber, ...]` | d.ts FieldType 枚举 1/15/1005 |
| qrcode@1.5.4 `toBuffer` 存在，pngjs 零原生依赖 | lib/server.js:106 + registry |
| bwip-js@4.11.4 `toBuffer` 存在，依赖 node 内置 zlib/url/stream；支持 Code128/EAN-13/EAN-8/UPC/Code39 等 100+ 码型 | dist/bwip-js-node.d.ts:201 |
| **本机 live probe（2026-09-01，Node 24）**：bwip `ean13` 12 位输入自动补校验位出图（190x145），13 位全码合法出图，**13 位错校验位报 `bwipp.ean13badCheckDigit`**，超长报 `ean13badLength`；`code128` 出图正常；qrcode 400px 出 400x400 PNG | 本会话实测，PNG 尺寸从 IHDR 字节读取 |
| **沙箱仍需验证**：沙箱（Node 14.16）与本机 Node 24 行为一致性 + zlib 可用性 | Task 0 |
| **沙箱能否 require('zlib') 未验证**（官方仅明示禁 sharp/axios/got/bcrypt/moment/jsdom） | zhidateam 指南 + 待 Task 0 实测 |
| 自动化「新增记录时写记录链接到超链接字段」原生能力未验证 | 飞书自动化产品文档声称支持，待 Task 0 实测 |
| 官方模板 `Lark-Base-Team/field-demo`：npm start 调试 / npm run pack 出 output.zip / 捷径插件表单上架 | GitHub repo README |

## Proposed Change

新建独立 FaaS 捷径项目 `feishu_qr_shortcut/`（官方 field-demo 结构），与遗留的 PDF 边栏插件代码（`src/` 等目录）物理隔离，互不影响。一个插件内用 formItems 模式选择器覆盖三码型，活码由字段捷径自动重算机制天然实现（引用字段变更 -> execute 重跑 -> 附件更新）。

```
feishu_qr_shortcut/
├── src/
│   ├── index.ts          # basekit.addField 注册入口（formItems/resultType/execute）
│   ├── codes.ts          # 码型分发：按 mode 调 qrcode 或 bwip-js，统一返回 Buffer
│   ├── validation.ts     # 输入校验：EAN-13 位数码位/Code128 长度/QR 长度，返回 FieldCode.InvalidArgument
│   └── i18n-messages.ts  # zh-CN/en-US/ja-JP 文案
├── test/
│   └── index.ts          # 官方 testField 钩子（本地 dev 模拟 execute）
├── tests/                # vitest 单测（与主仓测试体系分开放）
│   ├── codes.test.ts
│   └── validation.test.ts
├── config.json           # 本地调试授权配置
├── package.json          # block-basekit-cli start/build/pack/dev
└── tsconfig.json
```

### Implementation Details

**formItems（配置表单，全部必答项有校验）**：

```ts
[
  { key: 'sourceField', label: t('source'), component: FieldComponent.FieldSelect,
    props: { supportType: [FieldType.Text, FieldType.Url, FieldType.AutoNumber, FieldType.Number, FieldType.SingleSelect] },
    validator: { required: true } },
  { key: 'mode', label: t('mode'), component: FieldComponent.SingleSelect,
    props: { options: [
      { label: 'QR 二维码', value: 'qr' },
      { label: 'Code128 条形码', value: 'code128' },
      { label: 'EAN-13 商品条码', value: 'ean13' } ] },
    validator: { required: true } },
  { key: 'size', label: t('size'), component: FieldComponent.SingleSelect,
    props: { options: [{label:'小 300px',value:'300'},{label:'中 400px',value:'400'},{label:'大 500px',value:'500'}],
      defaultValue: '400' } },
  { key: 'errorCorrection', /* 仅 QR 模式展示含义，Q 默认 */ }
]
```

**execute 主流程**（伪码级精确，附件闭环四步）：

```ts
execute: async (formItemParams, context) => {
  // 1. sourceField 经 FieldSelect 解析为当前行字段值（string 或对象需 .value 兜底，竞品踩过此坑）
  // 2. validation.ts 校验（见下表）；失败返回 { code: FieldCode.InvalidArgument, data: [] }（错误信息走 i18n 而非 msg 字段）
  // 3. codes.ts 按 mode 生成 Buffer：
  //    qr:      QRCode.toBuffer(text, { width, margin: 1, errorCorrectionLevel, color: {dark:'#000000', light:'#ffffff'} })
  //    code128: bwip.toBuffer({ bcid: 'code128', text, scale, height, includetext: false })
  //    ean13:   bwip.toBuffer({ bcid: 'ean13', text: 12位, includetext: true })  // 显示数字便于人核对
  // 4. uploadAttachments([{ name, mimeType: 'image/png', file: buffer }], { context, env: 'feishu' })
  //    -> 得 { id: file_token, attachmentToken, ... }（SDK generateAttachment 返回，d.ts:100）
  // 5. context.fetch(
  //      `https://open.feishu.cn/open-apis/drive/v1/medias/batch_get_tmp_download_url?file_tokens=${file_token}`,
  //      { headers: { Authorization: `Bearer ${context.token}` } }
  //    ) -> data.tmp_download_urls[0].tmp_download_url（24h 有效的公网可 GET 链接）
  //    ⚠️ 这是竞品 wwushi 缺失的最后一步（其 content 填了假 URL example.com）
  // 6. return { code: FieldCode.Success, data: [{ name, content: tmp_download_url, contentType: 'attachment/url', width, height }] }
}
```

**附件闭环证据链**（每步均有独立证据）：
- uploadAttachments 返回 `{id, attachmentToken, name, mimeType, size}`：SDK dist/index.js `generateAttachment()` 源码
- `batch_get_tmp_download_url` GET 端点存在，支持多维表格 `file_token`，返回 `tmp_download_urls[].tmp_download_url`（24h 有效，`tmp_download_url` 可直接 GET 且带 content-length）：官方文档 https://open.feishu.cn/document/server-docs/docs/drive-v1/media/batch_get_tmp_download_url （2026-09-01 查证）
- `attachment/url` 的 content 要求「可直接 GET 下载的 url」：wwushi/Lancet0910 两个独立开源捷径的代码注释互相印证（Lancet 的 GPT 生图捷径实际返回 OpenAI 公网 URL 成功跑通该格式）

**Step 4 失败风险**（Task 0 实测项）：tmp_download_url 下载可能要求下载权限（403 风险，官方文档注明无权限返回 403）。fallback：若 fetch 403，改走「先下载到沙箱 buffer 再 base64 上传」不存在（attachment/url 不支持 base64）——则 fallback 为 resultType: FieldType.Text 返回 SVG（jufeng 路线，体验降级），或者调研「插件自身凭证直接下载」通道。Task 0 必须实测此步。

**errorCorrection 表单项**（QR 专属，codex 指出的缺失）：

```ts
{ key: 'errorCorrection', label: t('ecLevel'), component: FieldComponent.SingleSelect,
  props: { options: [
    { label: 'L 7%（低，内容长时用）', value: 'L' },
    { label: 'M 15%（推荐默认）', value: 'M' },
    { label: 'Q 25%（耐磨损）', value: 'Q' },
    { label: 'H 30%（最高）', value: 'H' } ],
    defaultValue: 'M' },
  validator: { required: false } }
```

合法值 L/M/Q/H（qrcode 库枚举），非 QR 模式下用户可无视（校验仅在 mode==='qr' 时读取）。注：SingleSelect 的 formItemParams 值可能为 `{value, label}` 对象或字符串（竞品 wwushi 踩坑，见其 `typeof formItemParams.size === 'object'` 兜底代码），归一化函数 `normalizeSelectValue(v)` 统一处理，单测覆盖两种形态。

**size 三档到 bwip scale 的映射**（Code128/EAN-13 无 width 直传，用 scale 推导；height 单位是「模块行数」非像素，实际像素高度 = height × scale，本机实测验证）：

| size 选项 | QR（width px 直传） | bwip（scale） | bwip height（模块数） | 实测参考（code128, 'ABC-1234567890'） |
|---|---|---|---|---|
| 小 300 | 300 | 3 | 10 | 435x86 |
| 中 400 | 400 | 4 | 10 | ~580x115 |
| 大 500 | 500 | 5 | 10 | 725x143 |

（scale = 1 模块的像素数；PNG 实际尺寸不预计算，**从生成 Buffer 的 IHDR 字节 `readUInt32BE(16)/readUInt32BE(20)` 读取**，写入返回 data 的 width/height——实测 bwip ean13 默认 190x145、includetext 后 190x161。）

**file_token 映射**（codex 指出的缺失，源码确认）：`uploadAttachments` 返回的 `id` **就是** `file_token`（SDK `generateAttachment` 中 `{id: file_token, attachmentToken: file_token}`，两者同值）。batch_get_tmp_download_url 直接传 `attachments[0].id`。

**24h URL 过期语义**：tmp_download_url 只是飞书转存附件的「搬运通道」，飞书拉取后附件持久存为多维表格附件字段值（与普通用户上传的附件同存储）。**URL 过期后已生成的附件不受影响**（Task 0 实测项 4 验证：生成后 24h 再查看附件仍可预览/下载——此验证挂在上架前回归清单）。

**校验规则（validation.ts，全部有单测；EAN 部分与 bwip 实测行为对齐）**：

| 码型 | 规则 | 失败行为 |
|---|---|---|
| QR | trim 后非空且 ≤1000 字符 | InvalidArgument |
| Code128 | 非空且 ≤80 字符。字符集：ASCII 可打印字符（0x20-0x7E），含中文/emoji 等非 ASCII 时返回 InvalidArgument（错误文案「Code128 仅支持英文字母、数字与英文符号」）——bwip-js code128 实际仅接受 ASCII，非 ASCII 会抛 `bwipp.code128badCharacter` 等异常，我们前置拦截并给出可读文案 | InvalidArgument |
| EAN-13 | 12 位纯数字（bwip 自动补校验位，实测通过）或 13 位纯数字（校验位须匹配：奇位×1 偶位×3 求和补 10 倍数；**13 位错校验位 bwip 实测报 `bwipp.ean13badCheckDigit`，我们前置校验并提示期望校验位**）；其他位数/非数字 -> InvalidArgument | InvalidArgument |

EAN-13 传法（明确）：**始终传 12 位给 bwip**（校验位由我们自己计算后拼进文件名与校验，bwip 12 位输入实测自动补码出图）。13 位输入时先本地验校验位，再剥掉末位传 12 位给 bwip。

**FieldSelect 运行时值结构**（已验证的公开情报，Task 0 实测确认）：Text 字段传 string；Url 字段传 string（链接地址）或 `{link, text}` 对象（OCR 竞品对附件的兼容写法可参考）；AutoNumber/Number 传 number；SingleSelect 传 number 或 string（选项 value）。归一化规则：`String(v)`；对象取 `.value ?? .link ?? .text`；**以上皆空的对象结构 -> 返回 InvalidArgument**（错误文案「不支持的字段值格式」），禁止裸 `.toString()` 产生 `[object Object]`。逐个形态单测（含「未知对象结构被拒」用例）。

**边界与容错**：
- 空字段值：返回 `{ code: FieldCode.Success, data: [] }`（空行不报错、不生成，对齐公式字段行为）
- SingleSelect/Number 字段值统一 `String(value)` 归一化
- 文件名 sanitize：字段值去掉路径/换行/特殊字符，截断 40 字符，避免附件名注入
- uploadAttachments 失败：返回 `{ code: FieldCode.Error, data: [] }` + debugLog 留 logID（官方口径：msg 不展示，用日志排查）

**域名白名单**：`basekit.addDomainList(['feishu.cn', 'feishucdn.com', 'open.feishu.cn'])`（上传走 open.feishu.cn，SDK 内部校验）。

**i18n**：zh-CN / en-US / ja-JP 三语全覆盖（上架硬要求），文案集中于 `i18n-messages.ts` 单文件。

## Task 0：沙箱冒烟（必须最先做，未过则 fallback）

**环境与责任**：开发者本机 Node 18+（沙箱内部为 Node 14.16，本地 dev 模拟环境需贴近；`engines.node` 写 ^14 || ^16 || ^18）；测试用多维表格由开发者创建（已有飞书账号），捷径调试助手从插件市场安装（免费），无需特殊凭据。沙箱实测需登录飞书网页版操作表格。

1. 克隆 field-demo 结构到 `feishu_qr_shortcut/`，`npm install`（qrcode + bwip-js + server-api）
2. `npm run dev` 本地跑 `QRCode.toBuffer` + `bwip.toBuffer`，确认两者在 cli 模拟环境出 Buffer
3. 真实沙箱验证（npm start + 字段捷径调试助手）：三码型各生成 1 张，确认附件字段出图
3b. **活码重算前提验证**（产品核心假设，实测）：改一行源字段值，观察该行附件是否自动更新并记录耗时（这是「活码」卖点的成立依据；若沙箱重算不触发，产品主张降级为「半活码」并在上架文案中如实标注）
4. **tmp_download_url 权限实测**（新增，附件闭环第 5 步）：uploadAttachments 拿 file_token 后调 batch_get_tmp_download_url，确认 200 且能 GET 下载（403 则触发 Step 4 风险 fallback 决策）
5. **fallback 预案**（bwip-js 的 zlib 被禁时）：改用纯 JS 自研 PNG 编码（qrcode 的 pngjs 路线，约 200 行，条形码位图手工绘制--Code128/EAN-13 的编码表是公开标准 GS1/ISO 15417）；qrcode 被禁同理。**切换判据**：沙箱里 `require('zlib')` 或库 import 报错即触发，不是「出图慢」
6. 顺带验证：飞书自动化「新增记录 -> 记录链接写入超链接字段」是否可配（记录链接码两步法的前提，人工在测试表格点一遍，截图存 `docs/qa/`）

## Acceptance Criteria

1. 捷径上架后在任意多维表格可添加字段并配置：选源字段（Text/Url/AutoNumber/Number/SingleSelect 均可选）+ 码型 + 尺寸
2. 配置完成后**存量行和新增行**均自动生成码图片附件；修改源字段值后附件**自动更新**（活码，非固定码）--判定标准：改值后 ≤60 秒内附件缩略图变化（官方重算机制触发时限，实测记录具体秒数）
3. QR：内容 ≤1000 字符生成成功，超限返回 InvalidArgument 且单元格显示错误标记（飞书原生的捷径错误展示，非崩溃无响应）
4. Code128：ASCII 可打印字符（0x20-0x7E）≤80 字符生成成功；含中文的值被拒且错误文案可读
5. EAN-13：输入 `400638133393` 生成带校验位 `1` 的条码。断言分四层：(a) 单测断言校验位算法输出 == '1'；(b) 单测断言传给 bwip 的 text == '400638133393'（12 位）；(c) 单测断言返回 data[0].name 含 '4006381333931'；(d) 沙箱实测后**人工用手机扫描附件 PNG**，验证扫出文本 == 4006381333931 且图片下方数字可读（截图存 docs/qa/）。输入 13 位错误校验位被拒（单测断言 InvalidArgument）
6. 空值行不报错不生成（data: []）
7. 生成 PNG 为真图片附件（单元格直接缩略图预览，非 SVG 文本/Unicode）；单测层断言 data[0].contentType === 'attachment/url' 且 content 是 http(s) URL
8. 三语界面：系统语言切 en-US / ja-JP 后配置表单文案正确（截图人工核对，文案清单 = i18n-messages.ts 的三语 key 全集，共 18 个 key：source/mode/size/ecLevel/qr/code128/ean13/small/medium/large/errorEmpty/errorTooLong/errorEanInvalid/errorEanCheck/errorCode128Ascii/errorFieldValueFormat/uploadFailed/sizeInvalid）
9. 全部单测通过（vitest，0 skip）；沙箱冒烟 Task 0 全过并留证（证据 = `docs/qa/task0-*.png` 截图 + 控制台日志副本）
10. 打包 `npm run pack` 产出 `feishu_qr_shortcut/output/output.zip`（与官方 field-demo 的 pack 行为一致；若 cli 实际产物路径不同，以实测为准并在 plan 里记录）
11. 上架材料齐备，存 `feishu_qr_shortcut/store-assets/`：
    - `icon-128.png`（128x128，二维码主题，remixicon/iconpark 素材避版权）
    - `name.md`（插件名三语：中「二维码·条形码活码生成器」/英/日）
    - `description.md`（一句话简述 + 200-10000 字符详细介绍，含两步法教程链接占位）
    - `demo.mp4`（≤20s 录屏：配置捷径->出码->改值->码更新，三码型各闪现）
    - `category.md`（类目备选：附件处理/内容转换/批量处理）
    - 通过标准：材料文件全部存在且内容非空，录屏可用 QuickTime 播放

## Testing Plan

| 层 | 内容 | 数量 |
|---|---|---|
| 单元 | EAN-13 校验位算法（含 400638133393->1 等已知公开向量） | +5 |
| 单元 | 各码型输入校验（空/超长/非法 EAN 位/13 位错校验位） | +8 |
| 单元 | 文件名 sanitize / 字段值归一化 / normalizeSelectValue 两种形态 | +6 |
| 单元 | execute mock context：三码型各返回合法 data 结构（contentType: attachment/url + http content） | +3 |
| 沙箱冒烟 | Task 0 清单（真实环境，禁 mock） | 6 项 |
| 上架后手动 | AC 1-8 逐条实测 + 截图存 docs/qa/ | 8 项 |

（字段捷径无浏览器 UI，配置表单截图即 UI 验收；/qa 浏览器全链路不适用本形态，以沙箱+上架后实测替代。）

**依赖与版本锁定**（codex 指出缺失）：
- `@lark-opdev/block-basekit-server-api@1.0.6`（精确版本，非 ^）
- `@lark-opdev/block-basekit-cli@1.0.5`（精确版本）
- `qrcode@1.5.4`、`bwip-js@4.11.4`（精确版本）
- TypeScript ^4.9（与沙箱 Node 14 兼容，不用 TS5 特性）
- scripts 完全对齐官方 field-demo：start/build/pack/dev = `block-basekit-cli start:field|build:field|pack:field|dev:field`

## Rollback Plan

未上架前零风险（纯新增目录）。上架后问题回滚：捷径插件后台下架版本即可（官方托管，无自管服务器）；表格侧已生成的附件是普通文件附件，不依赖插件存在，用户数据无损。

## Effort Estimate

- 沙箱冒烟 + 环境搭建：0.5 天（含 zlib 风险排查）
- 核心实现（codes/validation/execute/i18n）：1 天
- 单测：0.5 天
- 本地联调（调试助手 + 三码型实测）：0.5 天
- 上架材料（图标/介绍/录屏 ≤20s/表单）：0.5 天
- 合计 ~3 天（CC 实际执行约数小时）

## Files Reference

| 文件 | 动作 |
|---|---|
| `feishu_qr_shortcut/src/index.ts` | 新建：addField 注册（formItems/execute/resultType） |
| `feishu_qr_shortcut/src/codes.ts` | 新建：码型分发与 Buffer 生成 |
| `feishu_qr_shortcut/src/validation.ts` | 新建：三码型输入校验 |
| `feishu_qr_shortcut/src/i18n-messages.ts` | 新建：三语文案（14 key 全集见 AC8） |
| `feishu_qr_shortcut/test/index.ts` | 新建：官方 dev 测试钩子 |
| `feishu_qr_shortcut/tests/*.test.ts` | 新建：vitest 单测 |
| `feishu_qr_shortcut/package.json` | 新建：版本锁定见 Testing Plan 节 |
| `feishu_qr_shortcut/config.json` | 新建：本地调试授权配置（对齐官方 field-demo 格式） |
| `feishu_qr_shortcut/tsconfig.json` | 新建：commonjs + Node14 target |
| `feishu_qr_shortcut/store-assets/` | 新建：上架材料（图标/介绍/录屏） |
| `PRD.md` / `CONTEXT.md` | 方向切换后同步更新（另行提交） |
| `src/`（PDF 遗产） | 不动：留在 master 历史资产位，不删除 |

## Out of Scope

- 扫码枪出入库操作台（v2 边栏插件，付费钩子）
- 附件二维码识别捷径（P1，下一个 spec）
- 标签排版批量导出（PRD P0 中「批量下载多行标签」需要选中态交互，字段捷径形态无选中概念，**降级为**：用户对附件列逐个下载或用飞书附件列自带批量下载；排版打印留给 v2 边栏插件形态做）--此为 PRD 范围修订，已获用户确认
- 自定义颜色/Logo/边距（PRD P1）
- 短链服务、记录链接码原生支持（等官方 FieldContext 暴露 recordID，同时提 feature request）
- 草料式「码指向草料服务器再跳转」的活码中转（需自建后端，违背零服务器原则）

## Related

- PRD.md v2.0（定位/画像/指标）
- 需求板：rec27JLjoi18IH（官方生成器进字段捷径，+3）、recmaufu7a（列内容自动转码，+4）、rec2BcEm2y（69 码支持，+1）、recvlJxfG8（+2）、recbRqm4oB（草料固定码痛点）
- 证据存档：`/tmp/basekit-pkg/`（SDK 1.0.6 解包）、`/tmp/bwip-pkg/`、`/tmp/qrcode-pkg/`、`/tmp/ocr-shortcut.ts`、`/tmp/gpt-image.ts`（竞品源码）--实施时如需复核，npm/GitHub 拉原包即可（来源已在 Verified Current State 表列明）
