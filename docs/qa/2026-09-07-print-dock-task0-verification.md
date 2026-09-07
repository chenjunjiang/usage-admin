# 打印台 Task 0 阻断项实测验证（2026-09-07）

## Task 0.1 托管链路（Vercel）补测（同日傍晚，无头浏览器自动化）

链路定稿：GitHub `chenjunjiang/feishu-print-dock`（subtree split 推送，dist 随源码入库）→ Vercel 导入 → https://feishu-print-dock.vercel.app/ → 测试表「自定义插件」加载。

| 验证点 | 结果 | 证据 |
|---|---|---|
| 托管探针 | 200 + 无 X-Frame-Options/frame-ancestors（iframe 可嵌入）+ 资源 ACAO:* | curl 响应头 |
| 插件加载 | 插件面板完整渲染（双标签页/字段下拉/执行按钮） | 09-vercel-plugin-loaded.jpg |
| 字段清单 API | 附件字段 2 个 + 文本字段 5 个正确列出 | iframe DOM 实测 |
| 选中记录读取 | 「已选择 3 条记录」→ 插件拿到 3 个正确 recordId | iframe DOM（data-cell-record） |
| 码图渲染 | 3 张 img complete，条码+标题排版正确 | 08-vercel-layout-labels.jpg |
| 写回附件列 | 状态「完成 (3)」+ 网络日志 prepare/merge_block/finish ×3 全 200（mount_point=bitable_image）+ 附件列缩略图在 | 07-vercel-writeback-network.txt |

**结论：Vercel 托管版全链路可用，Task 0.1 通过（个人版可装性待上架后实测）。**

自动化过程中确认的 js-sdk 行为（回写 0.3 残留）：`getSelectedRecordIdList` **只认行复选框的整行选择**，单元格区域选择（Shift+方向键）不返回记录（插件报「请先选择记录」）。

环境：Chrome（桌面浏览器，非飞书桌面客户端）+ vite dev server :3000 + 测试表 `WEIzbSfOtaVLfqsDqOtcnwRsnjd/tblHPf3eecXa7yjd`，插件经「插件面板 → 自定义插件 → 新增插件 → localhost:3000」加载。
证据截图：`docs/qa/screenshots/2026-09-07-print-dock-task0/`

## 结论总表

| Task 0 项 | 结论 | 证据 |
|---|---|---|
| 0.5 window.print 在 iframe | ✅ **通过**（Chrome）：执行排版后点「打印」正常弹出系统打印对话框，预览排版正确 | 03-print-dialog.png |
| 0.2 setValue 覆盖/追加语义 | ✅ **覆盖语义**：第二次写回替换原附件，不追加 | 实测反馈 + 04（bug 图即覆盖产物） |
| 0.4 附件 tmp URL Canvas 链路 | ✅ **CORS 通过，但踩中 html2canvas 静默丢图坑**（已修复，见下） | 探针 + 变体矩阵（下文） |
| B 功能 Word 占位解析（实测点③） | ✅ `{字段名}` 占位识别 + 记录值替换正确，预览版式完整 | 05-word-merge-preview.png |
| 0.3 选中记录顺序 | ⚠️ 3 行勾选排版顺序与视图一致（弱证据，未做排序/筛选后乱序注入测试） | 02-layout-3labels.png |

## 0.4 根因定位与修复（本次最大发现）

**现象**：写回附件的 PNG 只剩虚线边框 + 标题文本，码图丢失（04-writeback-bug-missing-image.png）。

**排查链**：
1. 怀疑 tmp URL 缺 CORS 头 → curl 探针带 `Origin` 头实测：`Access-Control-Allow-Origin: *` 存在，`fetch(mode:'cors')` 200 —— 否定该假设
2. 本地复现页（html2canvas + 同一 tmp URL + 同形态 DOM）→ 无头浏览器复现丢图，无 console 报错、`toDataURL` 正常（canvas 未污染）
3. 四变体像素级判定（数导出 canvas 上部 60% 暗像素，条码≈8000/缺失=0）：
   - A 现状复刻（默认参数）：darkPx=0 ❌
   - B 无 crossOrigin 属性：darkPx=0 ❌
   - C blob: URL：darkPx=8112 ✅
   - D `useCORS: true`：darkPx=8112 ✅

**根因**：html2canvas 默认 `useCORS: false`，遇跨域图片**静默跳过**（不报错、不污染 canvas），与服务器 CORS 头无关。

**修复**：`LabelPrint.tsx` 两处 + `WordMerge.tsx` 一处 html2canvas 调用全部加 `useCORS: true`；新增 `tests/html2canvas-cors.test.ts` 源码扫描回归守卫（所有调用点必须显式 useCORS:true）。64 单测全绿 + typecheck 通过。提交 `ba81a1d`。

**对 SPEC 0.4 决策的影响**：原决策「CORS 不通则 C 功能暂缓」不触发——CORS 通；但「图片一律走 fetch→Blob→ObjectURL」的链路设计仍保留价值（拿得到状态码做过期重取），当前实现 `<img crossOrigin>` + `useCORS:true` 已验证可用，作为 v1 定稿。

## 0.2 决策表定稿（覆盖语义，SPEC 唯一规则）

实测确认 setValue 为**覆盖语义**，按 SPEC Task 0.2 覆盖分支执行：

- 先读现有附件 → 含非本插件产物（命名不含 `-label.`/`-套打`/`-wm.`）→ 弹窗确认「将替换现有附件」
- 纯本插件产物 → 直接覆盖（天然幂等）

**0.2 残留未测**（不阻断 v1，列入上架前清单）：
- `setValue File[]` 多附件原子写能力（多页写回契约选择依据，当前 v1 单页单文件不受影响）
- 附件删除 API 存在性、文件数/大小限制

## 0.5 残留

飞书**桌面客户端**未测（本次仅 Chrome）。上架前需桌面端复测 window.print + 选中顺序（0.3）。

## 测试数据状态

- 原 3 行（recwbhWtOq/recuuqAQn5/recKKwfOTv）附件列已被 bug 版写回覆盖成纯文本图
- 新造 3 行（recvuwmdo2K7bk/recvuwmeQJzzq2/recvuwmfUYdKY1）附件列含重新生成的码图（EAN-13 ×2、Code128 ×1），文本列有值，供后续测试使用
- 凭据备注：oauth scope 五件套**缺 `base:record:update`**（开放 API 改记录需补 scope 重新授权）；本次用 record:create 绕开
