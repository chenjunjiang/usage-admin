# 飞书多维表格·二维码活码字段捷径

产品形态: C端
项目阶段: 0→1（2026-09-01 方向切换自 PDF 工具箱，历史见 CONTEXT.md）

> 分目录看产品形态（2026-12-11）：上面的「C端」只管本文件写的二维码等字段捷径。子目录 `feishu_split_merge/`（合并 ↔ 拆分套件）是 **B端**，项目方确认，有自己的 [CLAUDE.md](feishu_split_merge/CLAUDE.md)，在那个目录里干活时以它为准。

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
- **大陆可达性**：`*.vercel.app` 被墙（DNS 污染，2026-10-14 客户反馈实测）——发给客户/填审核表单的链接统一用 `snapdiff.app` 子域名（print_dock=`print-dock.snapdiff.app`、qr-render-api=`qr.snapdiff.app` 均已绑并验证直连 200；wm-render-api=`wm.snapdiff.app`；split_merge 拟用 `split-merge.snapdiff.app`，2026-12-11 项目方确认沿用，见 feishu_split_merge/PRD.md 的 Q17；2026-12-14 经 M0-04 查实 Vercel 每账号限 1 个 Hobby 团队后，项目方拍板直接在现有 Hobby 团队下新建项目、以硬限额、50%/70% 自动告警与 75%/80% 保护性熔断管控同团队连带暂停风险，见其 PRD 第 9 节与 Q28），Vercel 绑定后照抄面板显示的**项目专属 CNAME**（统一 `8b5fe152724480f1.vercel-dns-017.com`，非 cname.vercel-dns.com），发链接前断代理直连验证；上架后生产为飞书官方托管，vercel 仅开发/审核通道，字段捷径不受影响
- i18n 中/英/日三语（`src/i18n-messages.ts` 单文件 17 key）
- 需求数据源：`多维表格插件需求收集.xlsx`（后续功能：图片批量水印/表单打印/附件管理）

## 流程

C端轻流程（不跑 OpenSpec/门控 1A/1B/3）：/office-hours → /prd → /spec → /design-html → /autoplan → 实现 → /qa → /ship-prep → /ship。底线原则（5/8/9/12/13/14/16/17/20/21/22/25）不豁免。
