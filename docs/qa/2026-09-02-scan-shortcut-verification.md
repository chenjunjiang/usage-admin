# 识别捷径验证记录（2026-09-02）

## 单测 + 构建

- vitest **56/56 全绿 0 skip**（decode/download/execute/i18n 四文件）
- `tsc --noEmit` 通过；`block-basekit-cli build:field` 编译成功（产物 5 js）
- Node 14 静态兼容证据：构建产物 + 四依赖（jsqr/pngjs/jpeg-js/@zxing/library）dist 零 ES2021+ 语法，engines 全部兼容 Node 14.16；云端运行时冒烟待上架后验证（与生成包同口径）

## test:real 真实凭据全链路（user_access_token，真实测试表）—— 12/12 全绿

| 组 | 用例 | 结果 |
|---|---|---|
| A | 附件字段元数据读取（base:field:read） | ✅ 字段「附件」type=17 |
| A | 上传 QR + 写记录 + 读回 | ✅ 附件对象 keys: file_token,name,size,**tmp_url**,type,url |
| A | execute 既有附件识别（attachmentToken 无 tmp_url → 强制生产 medias/download Bearer 路径） | ✅ 解出 `existing-att-roundtrip` |
| B | QR 上传 → execute 识别 | ✅ `https://example.com/asset/scan-back` |
| B | Code128 上传 → execute 识别 | ✅ `ABC-1234567890` |
| B | EAN-13 上传 → execute 识别 | ✅ `4006381333931`（13 位全码） |
| 清理 | 造的记录 batch_delete 自清（base:record:delete） | ✅ |

命令：`cd feishu_qr_scan_shortcut && npm run test:real`

## 调试助手 UI 端到端（字段捷径开发助手 FaaS 调试）

| 验证点 | 结果 |
|---|---|
| 本地捷径注册加载（localhost:8080） | ✅「附件条码识别器」可添加 |
| resultType Text 注册 | ✅ 字段类型显示「文本 · 字段捷径」 |
| 表单 label 三语（t()） | ✅「附件字段」「识别码型」中文正常 |
| **option label t() 翻译（Task 0 ④）** | ✅ 下拉显示「自动（QR/条形码都试）/ 仅 QR 二维码 / 仅条形码（Code128/EAN-13）」中文，非 key |
| QR 识别（UI） | ✅ `ASSET-2026-0001`（logID …4d946da 等，len 15） |
| Code128 识别（UI） | ✅ len 14 = `ABC-1234567890`（logID …288e18） |
| EAN-13 识别（UI） | ✅ len 13 = `4006381333931`（logID …fb7389） |
| 调试模式下载通道 | ✅ `via=tmp_url`（调试附件自带 tmp_url，免鉴权） |

## 调试助手行为备忘（非代码问题）

1. **「调试捷径」固定对第 1 条记录执行**，与选中行无关；测其他码图需把图换到第 1 行附件列
2. 调试模式**不支持自动更新**（配置字段后存量行不触发重算，与生成包 QA 结论一致）
3. Chrome 142+ 需 `chrome://flags/#local-network-access-check` 设 Disabled 并完全重启浏览器，否则本地服务被拦
4. 「附件字段」未选就执行会报 `denpID is required`（平台校验，正常拦截）

## 遗留（待上架后验证，与 SPEC Task 0 对齐）

- 云端沙箱 Node 14.16 运行时冒烟（静态兼容证据已留）
- FieldSelect **生产**传值形态是否含 tmp_url（API 形态已证实含；fallback 路径已全覆盖）
- 生产 context.fetch 的 Response.body 流式能力（本地 undici 实测 ReadableStream 可用）
- 活码重算（自动更新开关云端生效性）
