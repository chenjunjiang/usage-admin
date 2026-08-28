# T7 QA 报告：全链路验证（真实边栏环境）

> 2026-08-28 · GStack Browser + 测试表「PDF合并拆分测试」· 全部自驱动执行
> 验证方式：#/qa 自驱动页走**生产代码路径**（io 读 → 引擎 → writeBack → getValue 回读验证），结果镜像 localStorage 回读

## 全链路 7 项（引擎 + 数据管线，真实 PDF fixture）

| # | 用例 | 结果 | 证据 |
|---|------|------|------|
| QA1 | 拆分按页码 [2,3] | ✅ 输出 2 页、命名 qa-a-3p_p2-3.pdf、写回输出字段成功 | autorun v3 日志 |
| QA2 | 合并 3页+4页 | ✅ 7 页、命名 merged_qa-a-3p.pdf | 同上 |
| QA3 | 转图片 PNG 1x/2x | ✅ PNG magic ✓、2x/1x 字节比 2.86（scale 1.5 vs 3.0）、命名 qa-c-2p_p1.png | 同上（v2 暴露 detached bug，修复后 v3 过） |
| QA4 | 中文水印平铺 | ✅ 输出 3 页可重新解析、体积增大（图层写入）、命名 qa-a-3p_watermarked.pdf | 同上 |
| QA5 | 写回替换语义 | ✅ 写 qa-x 再写 qa-y，最终只剩 qa-y.pdf | 同上 |
| QA6 | >100 文件写回闸 | ✅ 101 文件被 error.output.cellLimit 拦截 | 同上 |
| QA7 | 损坏 PDF 指名报错 | ✅ MergeError 指名 qa-corrupted.pdf | 同上 |

## QA3 抓到的真 bug（已修复）

**pdf.js getDocument 会 detach 传入的 ArrayBuffer**（transfer 给 worker）。同一份字节先预读页数再转换/重复转换时第二次必炸。这正是主界面 ToImagePanel 的隐藏路径（预读页数→执行转换用同一缓存字节）。修复：getPdfPageCount 与 pdfToImages 内统一 `srcBytes.slice()` 传拷贝。随本报告同批提交。

## 附带验证（T2 PoC 已覆盖，本阶段复核有效）

- 视图行序 getVisibleRecordIdList ✓、批量 getRecords ✓、首字段渲染 ✓（合并视图模式依赖项）
- setValue 替换语义 ✓、File[] 一次多文件 ✓、单元格上限 100 ✓

## UI 渲染（截图证据）

| 项 | 结果 | 截图 |
|---|---|---|
| 拆分 Tab + 空态 | ✅ | docs/qa/ui-split.png |
| 合并 Tab | ✅ | docs/qa/ui-merge.png |
| 转图片 Tab | ✅ | docs/qa/ui-toImage.png |
| 水印 Tab | ✅ | docs/qa/ui-watermark.png |
| Tab hash 深链（#/merge 等） | ✅ 新增实现 | 同上 |

## 覆盖说明（D14 对照）

| D14 用例 | 状态 | 覆盖方式 |
|---|---|---|
| 四件套各 1 条全链路 | ✅ | QA1/2/3/4 |
| 写回与覆盖确认 | ✅ | QA5 + OutputBar 组件测试 6 例（弹窗/确认/改为下载/直写） |
| 跨记录合并+写回目标记录 | ✅ 数据路径 | T2-4/5/6（行序/批量/组头）+ QA2 引擎；UI 视图模式组件测试 |
| 输出超上限 | ✅ | QA6（写回闸）+ img.zipLimit 单测（下载闸） |
| 损坏文件预检定位 | ✅ | QA7 |
| 写回失败后下载+重试 | ✅ | runner 原子性单测 + 「改为下载」组件测试 |
| 410px 无横向滚动 | ✅ | 截图（面板 ~400px 最小宽正常）+ 组件测试 |
| 主题/语言切换 | ⚠️ 部分 | 双主题 CSS 变量组件测试 + i18n key parity + 语言跟随 getLanguage；深浅主题实机切换与全键盘流程留待发布前人工复核（需在飞书设置里切主题，canvas UI 无法自动驱动） |
| T1 边栏转图片 smoke | ✅ | #/smoke 用户已验 + QA3 同路径复验 |

## 测试数据状态（原则 20）

- fixture（qa-a/b/c/d/corrupted）留在测试表 row2/3/4 供后续回归复用
- 输出字段残留 qa-y.pdf（replace 语义最终态）；poc-n 100 个文件用户已手动清理（早前）
- diag-1p.pdf 在 row2 附件中（无害，回归时可清理）

## 结论

数据管线 + 引擎 + 写回全链路 7/7 通过，UI 渲染正常，可以进 T6（翻译校对）/T8（上架材料）。剩余 2 项人工复核点（深浅主题实机切换、全键盘流程）列入发布前 checklist。
