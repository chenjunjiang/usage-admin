# Plan：二维码活码字段捷径 v1（writing-plans 产物）

> 日期：2026-09-01
> 上游 SPEC：docs/specs/2026-08-31-qr-shortcut-v1.md（门控 7/10 通过）
> 执行约束：严格按 Task 顺序，每 Task 完成即验证，失败不得继续（偏离立即回退 plan 修正）
> **执行状态（2026-09-01）**：T1-T8 代码与验证全部完成（单测 51/51、真实凭据全链路三码型通过、打包 output.zip 已出）。两处实施期事实修正：(1) 附件上传改手动 multipart upload_all（SDK uploadAttachments 为 action 场景专用，详见 docs/qa/2026-09-01-task0-verification.md 关键发现 1）；(2) FieldSelect supportType 去掉 AutoNumber（运行时白名单不含）；(3) sanitizeFileName 增加 URL 协议头剥除。待办：上架材料（store-assets 五件）与提交捷径插件表单。
> 测试纪律：全部 passed 0 skip（原则 17）；沙箱实测禁 mock（原则 9）

---

## Task 1：项目骨架与依赖锁定

**产出**：`feishu_qr_shortcut/` 目录可 `npm install` 成功、`tsc --noEmit` 零错误。

文件清单：

1. `feishu_qr_shortcut/package.json`：

```json
{
  "name": "feishu-qr-shortcut",
  "version": "1.0.0",
  "description": "飞书多维表格字段捷径：字段内容活码生成二维码/条形码图片附件",
  "main": "src/index.ts",
  "scripts": {
    "start": "block-basekit-cli start:field",
    "build": "block-basekit-cli build:field",
    "pack": "block-basekit-cli pack:field",
    "dev": "block-basekit-cli dev:field",
    "typecheck": "tsc --noEmit",
    "test": "vitest run"
  },
  "engines": { "node": "^14 || ^16 || ^18 || ^20 || ^22 || ^24" },
  "dependencies": {
    "@lark-opdev/block-basekit-server-api": "1.0.6",
    "qrcode": "1.5.4",
    "bwip-js": "4.11.4"
  },
  "devDependencies": {
    "@lark-opdev/block-basekit-cli": "1.0.5",
    "@types/node": "^18.0.0",
    "@types/qrcode": "^1.5.0",
    "typescript": "^4.9.5",
    "vitest": "^1.6.1"
  }
}
```

（vitest 放该子项目本地 devDep，独立于主仓 React 测试栈；跑测试用 `cd feishu_qr_shortcut && npm test`。）

2. `feishu_qr_shortcut/tsconfig.json`：

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "module": "commonjs",
    "moduleResolution": "node",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "noEmit": true,
    "types": ["node"]
  },
  "include": ["src/**/*", "test/**/*", "tests/**/*"]
}
```

3. `feishu_qr_shortcut/config.json`：对齐官方 field-demo 格式（`{"authorizations": []}`，本地调试无外部授权需求）。

4. `.gitignore` 追加：`feishu_qr_shortcut/node_modules/`、`feishu_qr_shortcut/output/`。

**验证命令**：
```bash
cd feishu_qr_shortcut && npm install && npm run typecheck
```

**注意**：block-basekit-cli 1.0.5 的 `start:field` 依赖与本机 Node 24 的兼容性未知；若 install 报 engines 冲突，用 `npm install --legacy-peer-deps` 或调整 engines 字段，**不改依赖版本号**（SPEC 锁定）。

---

## Task 2：validation.ts（TDD 先红后绿）

**产出**：三码型输入校验，全部函数纯函数可单测。

`feishu_qr_shortcut/src/validation.ts` 接口（实施签名）：

```ts
// 校验结果：错误码 + i18n key（文案不进这层，execute 层查表翻译）
export type ValidateResult = { ok: true; normalized: string; checkDigit?: string }
  | { ok: false; i18nKey: string; params?: Record<string, string> };

export function normalizeSourceValue(v: unknown): ValidateResult;       // 字段值归一化（含未知对象结构拒绝）
export function validateQr(text: string): ValidateResult;               // trim 后非空且 ≤1000
export function validateCode128(text: string): ValidateResult;          // ≤80 且 ASCII 0x20-0x7E
export function validateEan13(text: string): ValidateResult;            // 12/13 位数字，13 位验校验位；返回 checkDigit
export function ean13CheckDigit(d12: string): string;                   // 奇位×1 偶位×3 补 10 倍数
export function normalizeSelectValue(v: unknown): string;               // SingleSelect 表单值 {value,label} 或 string
export function sanitizeFileName(text: string): string;                 // 去路径/换行/特殊字符，截断 40
```

**测试先行**：`tests/validation.test.ts` 用例矩阵（先写测试，跑红，再实现）：

| 用例 | 输入 | 期望 |
|---|---|---|
| EAN 校验位 | `400638133393` | ok，checkDigit `1` |
| EAN 13 位全码 | `4006381333931` | ok，normalized `400638133393`（剥末位） |
| EAN 13 位错码 | `4006381333932` | fail，i18nKey errorEanCheck，params 含期望 `1` |
| EAN 非数字 | `40063abc3393` | fail，errorEanInvalid |
| EAN 超长 | 14 位 | fail，errorEanInvalid |
| QR 合法 | 1000 字符 | ok |
| QR 超长 | 1001 字符 | fail，errorTooLong |
| QR 空白 | `"  "` | fail，errorEmpty |
| C128 合法 | `ABC-1234567890` | ok |
| C128 中文 | `物料A001` | fail，errorCode128Ascii |
| C128 超长 | 81 字符 | fail，errorTooLong |
| 归一化 string | `"A001"` | ok |
| 归一化 number | `6901234` | ok `"6901234"` |
| 归一化对象 | `{value:'x'}` / `{link:'x'}` / `{text:'x'}` | ok 取对应值 |
| 归一化未知对象 | `{foo:1}` | fail，errorFieldValueFormat |
| 归一化 null/undefined | 空 | fail，errorEmpty |
| select 对象形态 | `{value:'400',label:'中'}` | `"400"` |
| select 字符串形态 | `"400"` | `"400"` |
| 文件名 | `"a/b\nc?*:<>|测试"` | 无路径/换行/特殊字符，≤40 |
| 文件名超长 | 100 字符 | 截断 40 |

（20 用例；SPEC Testing Plan 的「+8 校验」+「+6 归一化」合计与此矩阵对齐。）

**验证**：`npm test -- validation` 全绿。

---

## Task 3：codes.ts（码型分发）

`feishu_qr_shortcut/src/codes.ts`：

```ts
import * as QRCode from 'qrcode';
import * as bwip from 'bwip-js';

export type CodeMode = 'qr' | 'code128' | 'ean13';
export interface GenOptions { size: string; errorCorrection: string }  // size: '300'|'400'|'500'
export interface GenResult { buffer: Buffer; width: number; height: number; fullCode: string }  // fullCode 含 EAN 校验位

// 分发函数：mode -> 库调用；PNG 尺寸从 IHDR 读取（readUInt32BE(16)/readUInt32BE(20)）
export async function generateCode(mode: CodeMode, text: string, opts: GenOptions): Promise<GenResult>;
```

实现要点（对齐 SPEC）：
- `qr`：`QRCode.toBuffer(text, { width: Number(size), margin: 1, errorCorrectionLevel: opts.errorCorrection, color: { dark: '#000000', light: '#ffffff' } })`
- `code128`：`bwip.toBuffer({ bcid: 'code128', text, scale: { '300':3, '400':4, '500':5 }[size], height: 10, includetext: false })`
- `ean13`：入参 text 为 12 位（validation 已归一），`bwip.toBuffer({ bcid: 'ean13', text, includetext: true, textxalign: 'center' })`；fullCode = text + ean13CheckDigit(text)
- `width/height` 从 buffer IHDR 读取，不预计算
- 库抛出的任何异常向上抛，由 execute 层 catch 转 FieldCode.Error

**测试**：`tests/codes.test.ts`（真库真渲染，非 mock）：
- 三码型各生成 1 张，断言 PNG magic number（前 8 字节 `89 50 4E 47`）+ 尺寸 > 0
- ean13：断言 fullCode === '4006381333931'
- 已知尺寸回归：code128 'ABC-1234567890' scale3 h10 -> 435x86（SPEC 实测锚点，容差 ±2px）
- qr 400px -> 400x400

**验证**：`npm test -- codes` 全绿。

---

## Task 4：i18n-messages.ts（18 key × 3 语）

`feishu_qr_shortcut/src/i18n-messages.ts`：直接导出 `basekit.addField({ i18n: { messages: { 'zh-CN': {...}, 'en-US': {...}, 'ja-JP': {...} } } })` 所需的 messages 对象。key 清单（SPEC AC8 锁定 18 个）：

source, mode, size, ecLevel, qr, code128, ean13, small, medium, large, errorEmpty, errorTooLong, errorEanInvalid, errorEanCheck, errorCode128Ascii, errorFieldValueFormat, uploadFailed, sizeInvalid

（errorEanCheck 含 `{expected}` 插值；errorEanCheck 日文/英文翻译人工核对，不机翻关键术语。）

**测试**：`tests/i18n.test.ts`：三语对象 key 集合完全一致（18 key × 3）、无空字符串值。AC8 的截图验收在沙箱阶段做。

**验证**：`npm test -- i18n` 全绿。

---

## Task 5：index.ts（addField 注册 + execute 附件闭环）

`feishu_qr_shortcut/src/index.ts`（对齐 SPEC Implementation Details）：

```ts
import { basekit, FieldType, FieldComponent, FieldCode, uploadAttachments } from '@lark-opdev/block-basekit-server-api';
const { t } = field;  // 注意：field 从包内具名导出（官方 demo 写法 const { t } = field）

basekit.addDomainList(['feishu.cn', 'feishucdn.com', 'open.feishu.cn']);

basekit.addField({
  i18n: { messages },                     // Task 4 产物
  formItems: [ /* SPEC 四项：sourceField/mode/size/errorCorrection */ ],
  resultType: { type: FieldType.Attachment },
  execute: async (formItemParams, context) => { /* SPEC 六步 */ },
});
export default basekit;
```

execute 六步（按 SPEC，伪码已精确到可直接翻译）：
1. `normalizeSourceValue(formItemParams.sourceField)` 失败 -> InvalidArgument
2. 按 mode 调 validateQr/validateCode128/validateEan13，失败 -> InvalidArgument（i18nKey 带 params）
3. `normalizeSelectValue(formItemParams.mode/size/errorCorrection)`
4. `generateCode(...)`（Task 3）
5. `uploadAttachments([{ name: `${sanitizeFileName(...)}-label.png`, mimeType: 'image/png', file: buffer }], { context, env: 'feishu' })` -> `attachments[0].id` 即 file_token
6. `context.fetch('https://open.feishu.cn/open-apis/drive/v1/medias/batch_get_tmp_download_url?file_tokens=' + token, { headers: { Authorization: 'Bearer ' + context.token } })` -> `.json().data.tmp_download_urls[0].tmp_download_url` -> 返回 Success + data

错误路径：空值 -> Success + data: []；库/上传异常 -> FieldCode.Error + `console.log(JSON.stringify({ logID: context.logID }))`（官方 debugLog 口径）。

**测试**：`tests/execute.test.ts`（mock context，仅 mock 网络层——单测层允许，沙箱层禁）：
- 三码型各 1 用例：断言返回 code 0、data[0].contentType === 'attachment/url'、content 是 http 字符串、name 含预期文件名片段
- 空值用例：code 0 + data: []
- EAN 错校验位用例：code 1254406
- 上传抛异常用例：code 1254500

**验证**：`npm test`（全部 4 个测试文件）全绿 0 skip；`npm run typecheck` 零错误。

---

## Task 6：本地 dev 冒烟（Task 0 风险项的前半）

`feishu_qr_shortcut/test/index.ts`（官方钩子）：

```ts
import { testField, createFieldContext } from '@lark-opdev/block-basekit-server-api';
async function run() {
  const context = await createFieldContext();
  testField({ sourceField: '400638133393', mode: 'ean13', size: '400', errorCorrection: 'M' }, context);
}
run();
```

命令：`npm run dev`（cli 模拟 execute，观察控制台返回值结构）。

**⚠️ 用户交互点**：沙箱实测（`npm start` + 登录飞书网页版 + 字段捷径调试助手）需要用户登录飞书账号并创建测试多维表格。CC 无法代办登录；到该步骤时把操作步骤给用户（建表->装调试助手->运行->贴控制台输出/截图回来）。

---

## Task 7：沙箱实测 + 证据落盘（SPEC Task 0 全项）

逐项实测并落盘 `docs/qa/`：

| 项 | 方法 | 证据文件 |
|---|---|---|
| zlib/沙箱库可用 | npm start 真实沙箱跑 ean13 | task0-sandbox-console.png |
| tmp_download_url 闭环 | 沙箱 execute 返回 Success + 附件出图 | task0-attachment-field.png |
| 403 风险 | 观察 step 6 fetch 响应 | 同上控制台输出 |
| 活码重算 | 改一行源字段值，观察附件更新 + 记录秒数 | task0-live-recode.png + 时长记录 |
| 三码型出图 | qr/code128/ean13 各一行 | task0-three-modes.png |
| EAN 手机扫码 | 手机扫 ean13 PNG == 4006381333931 | task0-phone-scan.jpg |
| 自动化写记录链接 | 用户配「新增记录->记录链接写超链接字段」，截图 | task0-automation-link.png |

**失败分支决策**（对齐 SPEC fallback）：
- zlib 被禁 -> 停止，回退 plan 增补自研 PNG 编码 Task（不得自行改方案）
- tmp_download_url 403 -> 停止，回退 plan 重定附件通道（不得降级为 Text 自行决定）
- 活码不触发 -> 标注降级「半活码」，文案如实改（此项不阻塞，但须记录）

---

## Task 8：打包与上架材料

1. `npm run pack` -> `feishu_qr_shortcut/output/output.zip`（路径以实测为准记录）
2. `store-assets/` 五文件（SPEC AC11 清单：icon-128.png / name.md / description.md / demo.mp4 / category.md）
3. `PRD.md`/`CONTEXT.md` 同步方向切换说明（PRD 已是 v2.0 二维码方向，只需校对遗留「PDF 工具箱」措辞并补状态行）

**验证**：output.zip 存在且非空；store-assets 文件齐备内容非空。

---

## Task 依赖图

```
T1 骨架 ──> T2 validation ──> T3 codes ──> T5 index(execute) ──> T6 dev冒烟 ──> T7 沙箱实测 ──> T8 打包上架
                └──────────> T4 i18n ──┘
                     (T2/T3/T4 互不依赖，顺序执行即可)
```

## 覆盖矩阵（SPEC AC -> Task）

| SPEC AC | Task |
|---|---|
| AC1 配置表单可选字段/码型/尺寸 | T5（formItems）+ T7 实测 |
| AC2 存量/新增行自动生成 + 改值更新 | T7（活码重算项） |
| AC3 QR ≤1000 超限报错 | T2 + T5 + T7 |
| AC4 Code128 ASCII ≤80 | T2 + T5 + T7 |
| AC5 EAN 校验位四层断言 | T2 + T3 + T7（含手机扫码） |
| AC6 空值不报错 | T2 + T5 |
| AC7 真图片附件 | T3（PNG magic）+ T7 |
| AC8 三语 18 key | T4 + T7（截图） |
| AC9 单测 0 skip + Task 0 留证 | T2-T5 + T7 |
| AC10 output.zip | T8 |
| AC11 store-assets 五文件 | T8 |

矩阵结论：11/11 AC 全覆盖，无遗漏。
