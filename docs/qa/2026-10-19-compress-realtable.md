# QA 记录：图片压缩器真表验证（2026-10-19）

> SPEC：docs/specs/2026-10-14-compress-shortcut-v1.md（v2，门控 7/10）
> 测试表：https://vcn8s8va1sdp.feishu.cn/base/Cv5YbgxiTay19gswLTpcGvgQn4c?table=tblWzxxkkAnyQzD3 （调试模式，只跑第 1 行）
> 测试图：test-photo-4000x3000.jpg（4000×3000 JPEG，4.33MB，本机生成）

## 结论

**主路径（AC2）真表验证通过**。过程中发现并修复 2 个真实缺陷（均由真表暴露，单测无法覆盖）。

## 缺陷与修复（真表暴露）

| # | 现象 | 根因 | 修复 | 回归锁 |
|---|---|---|---|---|
| 1 | 首次配置后平台转换 504（函数挂起 30s 被 Vercel 掐断） | `source-fetch` 的 10s 超时只护住 fetch()，**响应体 `arrayBuffer()` 在超时窗口外**，体挂流永久等待 | 体读取纳入 15s 超时（Promise.race，对齐 v3 双保险口径），`BODY_TIMEOUT_MS` 导出 | 既有体超时用例 + 生产验证 |
| 2 | 4.1MB/12MP 图 → `transform cell value fail`（800004775） | `decode.ts` 复制自识别包的 jpeg-js `maxMemoryUsageInMB: 64`——小码图参数，12MP 解码需 ~200MB 被误拒 → 误分类 oversize → 422 | 提至 1024MB（覆盖全部预检合法输入，峰值 <1GB 合 SPEC P1），注释锁定「有意修改」 | 单测「12MP 4096×3000 解码并压缩」+39 例全绿 |

## 主路径证据（AC2，2026-10-19 15:19）

生产函数日志（compress-render-2wyobtzrt 部署，cmp.snapdiff.app）：

```
[15:19:15] {"step":"fetched","bytes":4330260,"ms":2353}
[15:19:18] {"step":"encoded","src":[4000,3000],"dst":[1080,810],"outBytes":47225,"encMs":170}
[15:19:18] {"step":"done","mode":"compressed","ms":5520}
[15:19:39] 二次调用（转换器确认）同样成功 done mode=compressed ms=4069
```

- 源 4,330,260B（4.1MB）→ 产物 **47,225B（46KB）= 源的 1.1%**（AC 阈值 ≤25%）
- 尺寸 4000×3000 → **1080×810**（长边精确 1080，等比 floor）
- 端到端 5.5s（含源拉取 2.4s）< maxDuration 30s
- 调试助手 execute 返回 `code:0`，data[0] = `{name:"test-photo-4000x3000.jpg", content:"https://cmp.snapdiff.app/api/compress?src=https%3A%2F%2Finternal-api-drive-stream.feishu.cn%2F...", contentType:"attachment/url"}`——tmp_url 域名 `internal-api-drive-stream.feishu.cn` 命中 SSRF 白名单
- **确定性实证**：生产产物 47,225B 与本地自测（同参数 dev-server）**逐字节相同**——同参数恒同输出成立，`Cache-Control: immutable` 设计前提验证
- 表格截图：本目录 `compress-realtable-grid.jpg`（vision 判定：原图/压缩图两列第 1 行均有缩略图、内容一致、无错误标记）

## 附带验证

- **re-serve 路径（AC3 前半）**：15:52 首张小图（1.25MB，≤1080px）→ `done mode=reserved reason=compliant ms=5083`（服务端成功；当时格子空是调试死会话残留，非服务问题）
- **只压质量（AC11）**：本地 dev-server 用同张 4.1MB 图自测：edge=keep + fmt=jpg → 4000×3000 不变、4.1MB→1.83MB ✓
- **生产管线**：fetch→decode→判型→422 notImage（x.feishu.cn 404 页实测）；SSRF 白名单外 400、非 https 400、非法 edge 400、POST 405

## AC 状态

| AC | 状态 | 备注 |
|---|---|---|
| 1 配置面板 | ✅ | 5 项渲染正确（截图留档对话），custom 校验单测覆盖 |
| 2 主路径压缩 | ✅ **真表通过** | 1.1% vs 阈值 25% |
| 3 幂等 re-serve | ✅ 服务端验证 | 真表 reserved compliant；完整重跑语义上架后全表确认 |
| 4 体积单调 | ✅ 单测 | 生产 reserved 路径已实际触发（小图） |
| 5 PNG alpha | ✅ 单测 | 真表未测（样本为 JPG） |
| 6 EXIF | ✅ **真表通过** | 注入 Orientation=6 的 4000×3000 横存图 → 生产日志 `src=[3000,4000] dst=[810,1080]`（画布归一化成竖向、产物竖图 15:50）|
| 7 混合单元格 | ✅ **决策门闭环** | 真表实证：平台为「一格全有或全无」语义（docx 条目 422 → transform cell value fail 800004775，图条目连带失败）→ 修正产品：非图片附件捷径侧跳过（mimeType+扩展名双判，+2 单测 23/23），服务端 422 转防御纵深。复验：原图格 2 附件（docx+图）→ 压缩列仅图、正常出图（15:51 `src=[3000,4000] dst=[810,1080]`）。SPEC AC7 已按实证改写 |
| 8 空附件/>10 截断 | ✅ 单测 | |
| 9 大门防线 | ✅ 单测+生产 | notImage 422 生产实测 |
| 10 批量整列 | ⏸ 上架后 | 调试只跑第 1 行（官方语义） |
| 11 只压质量 | ✅ 本地自测 | 可选真表复验 |
| 12 全部单测 | ✅ 39+21 全绿 | |

## 遗留

- AC7 混合单元格：第 1 行放「图+docx」重建字段观察 docx 条目呈现（可在调试模式做）
- 上架后：AC10 批量、EXIF 真机照片、逐行自动重算
