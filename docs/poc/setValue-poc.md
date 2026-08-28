# T2 SDK 行为 PoC 报告（go/no-go 检查点）

> 2026-08-28 在真实多维表格边栏环境实测（GStack Browser + 测试表「PDF合并拆分测试」）。
> 执行方式：PocPage 自驱动（`#/poc?autorun=1`），结果镜像 localStorage 回读。测试后已尝试清理（见文末残留说明）。

## 结论汇总

| # | 验证项 | 结果 | 设计影响 |
|---|--------|------|----------|
| T2-1 | `setValue(recordId, File)` 语义 | **替换**：写 poc-a 后 [poc-a.pdf]；再写 poc-b 后 [poc-b.pdf]（a 消失） | D9 覆盖确认文案按「现有 N 个附件将被移除」**正确，无需翻转** |
| T2-1b | `setValue(recordId, File[])` 多文件 | ✅ 一次写 2 个，getValue 返回 2 个 | 多结果一次写回可行 |
| T2-2 | 单元格附件数上限 | **150 失败（code 25）/ 100 成功**。上限在 100-150 之间，**按 100 设计** | 新增写回闸：输出 >100 文件时阻止写回、引导下载（见下） |
| T2-3 | 单附件上传大小上限 | 未测（大文件梯度未勾选） | 残留风险低：输入侧已有 200MB 闸；合并输出单文件 ≤ 总输入 200MB。列入 e2e 补充验证 |
| T2-4 | 视图行序 `getVisibleRecordIdList()` | ✅ 返回顺序与视图行序一致（5/5 对照 xxx/yyy/zzz/www/rrrr） | 合并视图模式「按行序」成立 |
| T2-5 | 批量读取 `getRecords` | ✅ pageSize/hasMore 正常 | 视图收集用批量接口（官方性能要求）合规 |
| T2-6 | 首字段值渲染规则 | 文本字段（type=1）值为 **array 形态**，`renderFirstField` 的 array 分支（text 提取/JSON 兜底）实测正确（输出 xxx/yyy/zzz/www/rrrr） | 合并分组组头可用 |

## 关键附带发现

1. **选中记录语义**（本会话实测 + SDK 类型注释双证）：
   - `bitable.base.getSelection()` 的 `recordId` **仅 itemview（展开记录详情）返回**，网格视图永远为 undefined
   - 网格视图正确 API：`table.getActiveView().getSelectedRecordIdList()`（返回勾选行 + 活动记录）
   - **勾行首复选框不会触发 `onSelectionChange` 事件**（用户实测）；点内容单元格才使该记录成为活动记录
   - 已落地：`src/lib/selection.ts` 的 `resolveSelectedRecordIds`（网格勾选/活动记录 + itemview 兜底）
2. **清空附件单元格**：`setValue(recordId, [])` 挂起无响应（替换语义不接受空数组）。清空只能手动 UI 操作。写回前如需「先清空再写」不可用——直接替换写入即可（替换语义本身就覆盖）
3. **存储跨域**：插件 iframe（localhost）与同源顶级标签页共享 localStorage（本 Chromium 未分区），PoC 自驱动方案可行；生产环境不依赖此行为

## go/no-go 判定：**go**

无决策翻转。唯一新增工程项：**写回附件数闸（>100 阻止写回引导下载）**，已在 io.ts `MAX_CELL_ATTACHMENTS` 落地（随本报告同批提交）。

## 测试数据残留

- 测试表「处理结果」字段残留 ~100 个 poc-*.pdf（T2-2 写入）。`setValue([])` 清空无效（挂起），**需手动在表格 UI 中清空该单元格**（原则 20 的例外记录：SDK 无清空路径）
- 测试表「附件」字段的输入 PDF 保留（后续 e2e 复用）
