# 飞书多维表格·二维码活码字段捷径

产品形态: C端
项目阶段: 0→1（2026-09-01 方向切换自 PDF 工具箱，历史见 CONTEXT.md）

## 概述

飞书多维表格 FaaS 字段捷径：字段内容自动生成二维码/Code128/EAN-13 条码图片写入附件字段（活码，字段变码变），纯飞书内闭环零数据外发。背景与已验证结论见 [CONTEXT.md](CONTEXT.md)，产品定义见 [PRD.md](PRD.md)。

## 快速命令

```bash
cd feishu_qr_shortcut
npm install        # 装依赖
npm test           # vitest 单测（51 例）
npm run typecheck  # TS 检查
npm start          # 本地调试服务 :8080（配合「字段捷径开发助手」）
npm run dev        # CLI 模拟 execute
npm run pack       # 打包 output/output_*.zip（上架提交物）
npm run oauth      # 换 user_access_token 写入 config.local.json
npm run test:real  # 真实凭据全链路验证（需 config.local.json）
```

## 关键约定

- 技术栈：`@lark-opdev/block-basekit-server-api`（FaaS 字段捷径，Node.js+TS，跑飞书沙箱）+ qrcode + bwip-js
- **附件闭环**（勿改回 SDK uploadAttachments，它是 action 场景专用）：手动 multipart `upload_all`（Bearer context.token）→ `batch_get_tmp_download_url` → `attachment/url` 返回
- FieldSelect 文本字段传值 = 富文本段数组 `[{type:'text',text:'...'}]`；supportType 运行时白名单仅 8 种（无 AutoNumber）
- 本地调试凭据回退：`config.local.json`（gitignore + 0600，只在本机生效，云端自动失效）
- 上架：代码仓库 github.com/chenjunjiang/feishu-qr-shortcut（subtree split 推送）；材料在 `feishu_qr_shortcut/store-assets/`；表单见 CONTEXT.md
- **大陆可达性**：`*.vercel.app` 被墙（DNS 污染，2026-10-14 客户反馈实测）——边栏插件（print_dock/split_merge）发给客户/填审核表单的链接统一用 `snapdiff.app` 子域名（print_dock 已绑 `print-dock.snapdiff.app` 并验证直连 200；split_merge 用 `split-merge.snapdiff.app`），Vercel 绑定后照抄面板显示的**项目专属 CNAME**（非 cname.vercel-dns.com），发链接前断代理直连验证；上架后生产为飞书官方托管，vercel 仅开发/审核通道，字段捷径不受影响
- i18n 中/英/日三语（`src/i18n-messages.ts` 单文件 18 key）
- 需求数据源：`多维表格插件需求收集.xlsx`（后续功能：图片批量水印/表单打印/附件管理）

## 流程

C端轻流程（不跑 OpenSpec/门控 1A/1B/3）：/office-hours → /prd → /spec → /design-html → /autoplan → 实现 → /qa → /ship-prep → /ship。底线原则（5/8/9/12/13/14/16/17/20/21/22/25）不豁免。
