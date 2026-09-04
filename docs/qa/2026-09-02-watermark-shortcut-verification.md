# 水印捷径验证记录（2026-09-02）

## 单测 + 构建 + 打包

- vitest **83/83 全绿 0 skip**（text-render/watermark/decode/download/upload/execute/i18n 七文件）
- `tsc --noEmit` 通过；`block-basekit-cli pack:field` 成功，**output.zip = 3.18MB**（base64 字体 4.4MB 文本压到 3.2MB，Task 0.1 体积证据）
- Node 14 静态兼容证据：构建产物 + 五依赖（opentype.js/abort-controller/qrcode/pngjs/jpeg-js）dist 零 ES2021+ 语法；engines 全部兼容 Node 14.16（opentype >=8、abort-controller >=6.5、qrcode >=10.13、pngjs >=12.13、jpeg-js 无声明）；云端运行时冒烟待上架后验证（系列同口径）
- abort-controller 依赖最终未使用（polyfill signal 非原生实例，undici 抛错；真实取消由 reader.cancel + Promise.race 承担），已从 dependencies 移除

## test:real 真实凭据全链路（user_access_token）—— 6/6 全绿

| 用例 | 结果 |
|---|---|
| 源图上传（upload_all 生产路径） | ✅ file_token 正常 |
| 文字水印 execute（生产鉴权下载 → 水印 → 上传 → 批量换 URL） | ✅ 返回 wm-src-photo.png |
| 右下角水印像素验证（与源图 diff） | ✅ 4567 像素差异；目检 /tmp/wm-real-text.png（「订单编号 A-1024 巡检合格」白字黑边 70%） |
| 尺寸不变（800×600） | ✅ |
| QR 水印 execute（recordURL 模拟生产） | ✅ 返回水印图 |
| QR 水印 jsQR 回扫 | ✅ 解出完整 recordURL；目检 /tmp/wm-real-qr.png（不透明黑码白底白静区） |

命令：`cd feishu_img_watermark_shortcut && npm run test:real`

## CPU 阶段阈值实测（Task 0 标定，4096×3000 上限图 ×10 次，本机 Node 24）

| 阶段 | P95 | P95+50% 裕量 | SPEC 初值（维持） |
|---|---|---|---|
| decode | 116ms | 200ms | 2000ms |
| render | 108ms | 200ms | 1000ms |
| encode | 321ms | 500ms | 2000ms |

结论：实测远低于初值；沙箱 Node 14 更慢且初值即保守设计（准入阈值宁高不低），**维持 SPEC 初值 2000/1000/2000 不降**。

## 实现期踩坑记录（勿重踩）

1. **fillPolys 必须全轮廓统一配对**（even-odd）：逐轮廓独立填充会把「口/单/编/格」内孔填实——探针阶段未发现（目检图太小），单测抓住
2. **font-data 必须单字符串字面量**：5.8 万段拼接会撑爆 esbuild AST（vitest "The service was stopped"）
3. **opentype.js 在 vitest 下须原生 CJS require**：`import * as` 触发 UMD 冻结互操作错误（Cannot assign to read only property 'load'）
4. **abort-controller polyfill 的 signal 不能传给 undici fetch**（非原生 AbortSignal 实例抛错）：真实取消靠 reader.cancel + Promise.race
5. **test context 须带 baseToken**（生产 FieldContext.baseToken = 表格 app_token，上传 parent_node 用）

## 遗留（待上架后验证，与 SPEC Task 0 对齐）

- recordURL 生产形态（QR_MODE_ENABLED 发布决策门；调试模式空值已验证返回空数组不报错）
- 云端沙箱 Node 14.16 运行时冒烟（opentype + 渲染管线）
- 平台附件数组上限（多元素返回落库行为，调试助手验证）
- 沙箱 execute 时限（总 deadline 50s 校准）
- upload_all 单文件体积上限
