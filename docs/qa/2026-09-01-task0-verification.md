# Task 0 沙箱冒烟验证记录（2026-09-01）

## 真实凭据全链路（user_access_token，真实测试表）—— 全部通过

| 码型 | 输入 | 返回 | 文件名 | 尺寸 | 临时 URL 下载 |
|---|---|---|---|---|---|
| EAN-13 | 400638133393 | code 0 | 4006381333931-label.png | 190x161 | 200 PNG 2636B |
| Code128 | ABC-1234567890 | code 0 | ABC-1234567890-label.png | 580x114 | 200 PNG 6300B |
| QR | https://example.com/product/12345 | code 0 | example.com-product-12345-label.png | 400x400 | 200 PNG 2585B |

命令：`cd feishu_qr_shortcut && npm run test:real`（凭据在 config.local.json，已 gitignore）

## 三个风险验证项结论

1. **zlib/沙箱库可用性**：qrcode/bwip-js 在 CLI 本地编译运行环境出图正常；云端沙箱（Node 14.16）待上架后首验
2. **tmp_download_url 403 风险**：用真实 user_access_token 调 batch_get_tmp_download_url 返回 200，URL 可直接 GET 出真 PNG
3. **活码重算**：调试助手配置表单存在「自动更新」官方开关（截图见会话），云端生效性待上架后验证（调试模式不支持自动更新）

## 调试助手本地调试（开发助手）

- 表单配置/参数解析/校验/归一化/真渲染：全部实测通过
- 上传环节：调试模式 context 无凭据（disableCredential），execute 按预期返回 Error（no_credential），属调试模式设计限制，非代码问题

## 关键发现（影响架构的事实）

1. SDK uploadAttachments 是 action 场景专用（需 app.token + tenantAccessToken），字段捷径 FieldContext 没有这两个字段——必须手动调 upload_all（multipart）
2. FieldSelect 传值形态：文本字段 = 富文本段数组 [{type:'text',text:'...'}]（官方文档未载，实测确认）
3. 调试 context 含 recordID/recordURL/baseURL 字段（空值）——生产可能填充，记录链接码有潜在原生通道
4. FieldSelect supportType 运行时白名单 = Text/Number/SingleSelect/MultiSelect/DateTime/Checkbox/Url/Attachment（AutoNumber 不在列，d.ts 枚举 ≠ 运行时校验）

## 调试助手 UI 端到端（2026-09-01 17:04 追加）

- 表格「条码标签」附件字段成功显示 EAN-13 条形码缩略图（截图见会话留档）
- execute 返回：code 0，4006381333931-label.png，190x161，attachment/url
- 本地调试凭据回退机制（config.local.json 存在时生效，云端自动失效，凭据不进包）验证通过
