# 设计素材与图标授权清单

## 图标库（对齐飞书官方指南推荐）

- **名称**：IconPark（`@icon-park/svg` v1.4.2，字节跳动开源图标库，飞书《官方边栏插件开发指南》第 174 行明确推荐）
- **风格**：统一 `outline` 线框风格（`viewBox="0 0 48 48"`，`stroke="currentColor"`，`stroke-width="3.5"`，`stroke-linecap="round"`，`stroke-linejoin="round"`），与飞书原生图标粗细和圆头风格一致。
- **来源**：https://github.com/bytedance/IconPark （npm `@icon-park/svg@1.4.2`）
- **授权协议**：Apache License 2.0，允许免费商用与修改。
- **获取日期**：2026-12-14（2026-12-15 重新下载核对）
- **落盘方式**：全部图标收在一份雪碧图 `icons.svg` 里，由 `tools/build-icons.py` 从 IconPark 包直接生成；页面只写
  `<svg class="ico" aria-hidden="true"><use href="../assets/icons.svg#图标名"/></svg>`，不在页面里内联矢量路径，也没有手画的图形。
  个别图标自带的遮罩在生成时去掉、只留图形本身（雪碧图里多份文档共用 id 会串）。正式 React 前端可直接安装 `@icon-park/react`，按同名组件调用。
- **核对**：`python3 -I tools/build-icons.py - . --check` 查「页面里没有内联图标、引用的名字都在雪碧图里、雪碧图里没有多余的符号」。

## 不属于图标集的两类图形

- **复选框对勾**（12 处）：`.check .box` 里的 11×11 小勾，线宽 5，是控件自带的图形，保持内联。
- **模拟宿主外壳里的三个按钮图标**（仅 `tools/lark-host.html`）：`share-two`、`more`、`close`，用来模拟飞书侧边栏顶栏的样子，
  只在预览外壳里出现，不是本产品的界面。

## 雪碧图图标索引（共 28 个，按页面实际用到的收录）

| 图标名 | IconPark 组件 | 用途 |
|---|---|---|
| `attention` | Attention | 警告、阻断、高危提醒的图标（警告条、危险条、空状态「意外中断」） |
| `branch-one` | BranchOne | 「墨格字段拆行」的标识（拆行首屏、模拟外壳的标题图标） |
| `check-one` | CheckOne | 成功提示条、完成状态 |
| `close` | Close | 模拟外壳顶栏的关闭按钮 |
| `close-small` | CloseSmall | 映射行的删除按钮、验权被拒的错误提示 |
| `copy` | Copy | 「复制执行编号」 |
| `down` | Down | 顶栏模式下拉箭头、下拉框箭头、折叠块箭头 |
| `download` | Download | 导出本机配置、导出明细 |
| `file-text` | FileText | 空状态「表是空的」 |
| `forbid` | Forbid | 超限拦截、预检阻断的危险提示条 |
| `history` | History | 「最近的执行」入口 |
| `info` | Info | 说明条 |
| `left` | Left | 返回上一级 |
| `lock` | Lock | 授权码、权限相关的提醒与空状态 |
| `merge-cells` | MergeCells | 「合并一次」主推入口 |
| `more` | More | 模拟外壳顶栏的「更多」按钮 |
| `plus` | Plus | 「添加一条」映射 |
| `preview-open` | PreviewOpen | 授权码与 Webhook 地址的「显示 / 隐藏」 |
| `refresh` | Refresh | 执行中的阶段标题（读源表、写目标表）、刷新列表 |
| `right` | Right | 列表行右指示箭头 |
| `search` | Search | 选表搜索 |
| `send` | Send | 「发飞书消息」指引 |
| `share-two` | ShareTwo | 模拟外壳顶栏的分享按钮 |
| `table-file` | TableFile | 空状态「没有数据表」、模拟外壳的多维表格图标 |
| `time` | Time | 「定时合并」入口 |
| `transfer-data` | TransferData | 「从原版迁移」入口 |
| `tree-diagram` | TreeDiagram | 「按值分表」入口（拆行首屏） |
| `upload` | Upload | 导入本机配置 |

尺寸类：`.ico` 16px（默认）、`.ico-sm` 14px、`.ico-lg` 20px、`.ico-xl` 28px（空状态）。

## 字体（零外链，照录飞书官方指南第 215 行）

- 中英文环境：`-apple-system, BlinkMacSystemFont, "Helvetica Neue", Tahoma, "PingFang SC", "Microsoft Yahei", Arial, "Hiragino Sans GB", sans-serif`
- 日文环境：`"ヒラギノ角ゴ Pro W3", "Hiragino Kaku Gothic Pro", "Yu Gothic UI", "游ゴシック体", "Noto Sans Japanese", "Microsoft Jhenghei UI", "Microsoft Yahei UI", "ＭＳ Ｐゴシック", Arial, sans-serif`
- 数字与编号：`"SF Mono", ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`；统计数字用等宽数字（`font-variant-numeric: tabular-nums`）

## 图片与插画

没有。原型里不用插画、不用生成的图片，空状态只用一枚 28px 的线性图标。
