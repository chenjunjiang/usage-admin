# feishu_table · 飞书多维表格插件家族

产品形态: B端（2026-12-21 项目方明确：所有飞书项目一律 B端，原「C端」判法作废）
项目阶段: 存量（2026-09-01 方向切换自 PDF 工具箱，历史见 CONTEXT.md）

> 本文件是**家族层**：只放目录索引、项目归属规则与跨产品共性约定；各产品细节在各自目录的 CLAUDE.md。全体系 B端（2026-12-21 项目方改判，覆盖本目录及全部子项目）。

## 目录索引

| 目录 | 产品/系统 | 状态 |
|---|---|---|
| `feishu_qr_shortcut/` + `qr-render-api/` | 二维码·条形码活码捷径 + 渲染服务（qr.snapdiff.app） | 已上架；细节暂存本文件下方（懒拆分待迁移） |
| `feishu_img_watermark_shortcut/` + `wm-render-api/` | 图片批量水印捷径 + 渲染服务（wm.snapdiff.app） | 已上架 |
| `feishu_img_compress_shortcut/` + `compress-render-api/` | 图片压缩捷径 + 渲染服务（cmp.snapdiff.app） | 材料齐待提交 |
| `feishu_qr_scan_shortcut/` | 附件条码识别捷径（tmp_url 直拉架构） | 已上架 |
| `feishu_print_dock/` | 打印台：标签/Word 套打/写回（print-dock.snapdiff.app） | 浏览器端应用 |
| `feishu_split_merge/` | 合并 ↔ 拆分套件 | 独立 B端项目，见其 [CLAUDE.md](feishu_split_merge/CLAUDE.md) |
| `usage_admin/` | 用量埋点管道 + 管理后台（admin.snapdiff.app） | 独立 B端项目，见其 [CLAUDE.md](usage_admin/CLAUDE.md) |

## 目录与项目归属规则（2026-12-21 项目方确认）

1. **一个独立产品/系统 = 一个一级子目录**，自带 CLAUDE.md（AGENTS.md 软链），形态声明写各自首部（全体系 B端）
2. **OpenSpec root 跟项目走，不建在家族层**：需要完整 B端闭环的项目才建自己的 `openspec/`（split_merge、usage_admin 为先例）
3. **跨仓库 change 归「拥有这套系统」的项目**：其他仓库的配套插桩（以新增业务源码模块为主、≤2 个模块文件，行级接线与测试文档不计入）按轻量任务实施、不建 openspec，由该 change 的 tasks 索引
4. **本文件懒拆分瘦身**：产品细节在各产品实际动到时迁移至其目录 CLAUDE.md；下方 QR 线细节为待迁移内容，迁移前仍然有效

## 概述（QR 捷径线·懒拆分待迁移）

## 概述

飞书多维表格 FaaS 字段捷径三件套：①二维码·条形码活码生成器（feishu_qr_shortcut）②附件条码识别器（feishu_qr_scan_shortcut）③图片批量水印（feishu_img_watermark_shortcut）。写图片的两个捷径走「渲染 URL 直链」架构（官方 faas.md「返回附件字段」标准姿势）：沙箱零凭据零上传，图片由自有渲染服务即时生成——`qr.snapdiff.app`（qr-render-api）/ `wm.snapdiff.app`（wm-render-api），内容瞬时处理不落盘；识别捷径走附件 tmp_url 签名直链直拉（无凭据）。背景与已验证结论见 [CONTEXT.md](CONTEXT.md)，产品定义见 [PRD.md](PRD.md)。

## 快速命令

```bash
cd feishu_qr_shortcut
npm install        # 装依赖
npm test           # vitest 单测（47 例）
npm run typecheck  # TS 检查
npm start          # 本地调试服务 :8080（配合「字段捷径开发助手」）
npm run dev        # CLI 模拟 execute
npm run pack       # 打包 output/output_*.zip（上架提交物）

cd ../qr-render-api && npm test        # 二维码渲染服务单测（11 例）
cd ../wm-render-api && npm test        # 水印渲染服务单测（36 例）
cd ../feishu_qr_scan_shortcut && npm test   # 识别捷径单测（57 例）
cd ../compress-render-api && npm test       # 压缩渲染服务单测（38 例）
cd ../feishu_img_compress_shortcut && npm test   # 压缩捷径单测（21 例）
```

## 关键约定

- 技术栈：捷径 `@lark-opdev/block-basekit-server-api`（FaaS，Node.js+TS，跑飞书沙箱）；渲染服务 qr-render-api（qrcode+bwip-js）/ wm-render-api（pngjs+jpeg-js+opentype.js+qrcode，中文字体 Noto Sans CJK 子集）——校验/档位规则与捷径逐条对齐，改任一侧双端同步跑测试
- **附件输出 = 渲染 URL 直链**（v4/v5，官方 faas.md「返回附件字段」标准姿势）：写图片的捷径 execute 校验后拼 `https://qr.snapdiff.app/api/code` / `https://wm.snapdiff.app/api/watermark` 直链返回 `attachment/url`，飞书平台服务端拉取转存为真附件；源图经附件自带 tmp_url 签名直链传给渲染服务（匿名可 GET）。**勿加回 authorizations/上传闭环**（v3 凭据注入架构 2026-10-15 废弃：配置面板被迫出现「关联账号+粘贴表格链接」两步，且 feishu_user 授权在个人开发者模式下关联失败，根因未查）
- **识别捷径 = tmp_url 直拉**（v5）：附件运行时形态自带 tmp_url 签名直链，匿名 GET 下载后本地解码；缺 tmp_url → ⚠️ 提示重传附件
- FieldSelect 文本字段传值 = 富文本段数组 `[{type:'text',text:'...'}]`；supportType 运行时白名单仅 8 种（无 AutoNumber）
- 上架：代码仓库 github.com/chenjunjiang/feishu-qr-shortcut（subtree split 推送）；材料在 `feishu_qr_shortcut/store-assets/`；表单见 CONTEXT.md
- **大陆可达性**：`*.vercel.app` 被墙（DNS 污染，2026-10-14 客户反馈实测）——发给客户/填审核表单的链接统一用 `snapdiff.app` 子域名（print_dock=`print-dock.snapdiff.app`、qr-render-api=`qr.snapdiff.app` 均已绑并验证直连 200；wm-render-api=`wm.snapdiff.app`；split_merge 拟用 `split-merge.snapdiff.app`，2026-12-11 项目方确认沿用，见 feishu_split_merge/PRD.md 的 Q17；2026-12-14 经 M0-04 查实 Vercel 每账号限 1 个 Hobby 团队后，项目方拍板直接在现有 Hobby 团队下新建项目、以硬限额、50%/70% 自动告警与 75%/80% 保护性熔断管控同团队连带暂停风险，见其 PRD 第 9 节与 Q28），Vercel 绑定后照抄面板显示的**项目专属 CNAME**（`*.vercel-dns-017.com`，非 cname.vercel-dns.com；**推荐值按项目/时间轮换**——旧记录为 `8b5fe152724480f1…`，2026-12-22 usage-admin 实测拿到 `71ad028d0d3df290…`，勿沿用历史值，每次绑定以面板/`vercel domains verify` 当前推荐为准），发链接前断代理直连验证；上架后生产为飞书官方托管，vercel 仅开发/审核通道，字段捷径不受影响
- i18n 中/英/日三语（`src/i18n-messages.ts` 单文件 17 key）
- 需求数据源：`多维表格插件需求收集.xlsx`（后续功能：图片批量水印/表单打印/附件管理）

## 流程

B端存量流程：需求澄清 → /opsx:propose → 门控1 → writing-plans（docs/plans/）→ executing-plans（TDD）→ 门控2（QA）→ 门控3（/opsx:verify）→ 独立 Review → 授权 archive → 架构回顾。切轨点与门控细节见全局 CLAUDE.md 第四节与 ~/.claude/docs/workflow-guide.md。合并 master 后对账 e2e 清单并跑完整 e2e，全通过才 push。
