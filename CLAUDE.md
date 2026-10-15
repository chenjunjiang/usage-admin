# 飞书多维表格·二维码活码字段捷径

产品形态: C端
项目阶段: 0→1（2026-09-01 方向切换自 PDF 工具箱，历史见 CONTEXT.md）

## 概述

飞书多维表格 FaaS 字段捷径：字段内容自动生成二维码/Code128/EAN-13 条码图片写入附件字段（活码，字段变码变）。v4 起图片由自有渲染服务 `qr.snapdiff.app`（qr-render-api，Vercel）即时生成，沙箱零凭据零上传，官方 attachment/url 直链模式。背景与已验证结论见 [CONTEXT.md](CONTEXT.md)，产品定义见 [PRD.md](PRD.md)。

## 快速命令

```bash
cd feishu_qr_shortcut
npm install        # 装依赖
npm test           # vitest 单测（47 例）
npm run typecheck  # TS 检查
npm start          # 本地调试服务 :8080（配合「字段捷径开发助手」）
npm run dev        # CLI 模拟 execute
npm run pack       # 打包 output/output_*.zip（上架提交物）

cd ../qr-render-api
npm test           # 渲染服务单测（11 例，真库渲染三码型）
npm run dev        # 渲染服务本地 :3001（vite-node），curl 出图自测
```

## 关键约定

- 技术栈：捷径 `@lark-opdev/block-basekit-server-api`（FaaS，Node.js+TS，跑飞书沙箱）；渲染服务 qrcode + bwip-js（Vercel Node 函数，与捷径校验规则逐条对齐，改任一侧双端同步跑测试）
- **附件输出 = 渲染 URL 直链**（v4，官方 faas.md「返回附件字段」标准姿势）：execute 校验后拼 `https://qr.snapdiff.app/api/code?type=…&data=…` 直接返回 `attachment/url`，飞书平台服务端拉取转存为真附件。**勿加回 authorizations/上传闭环**（v3 凭据注入架构 2026-10-15 废弃：配置面板被迫出现「关联账号+粘贴表格链接」两步，且 feishu_user 授权在个人开发者模式下关联失败，根因未查）
- FieldSelect 文本字段传值 = 富文本段数组 `[{type:'text',text:'...'}]`；supportType 运行时白名单仅 8 种（无 AutoNumber）
- 上架：代码仓库 github.com/chenjunjiang/feishu-qr-shortcut（subtree split 推送）；材料在 `feishu_qr_shortcut/store-assets/`；表单见 CONTEXT.md
- **大陆可达性**：`*.vercel.app` 被墙（DNS 污染，2026-10-14 客户反馈实测）——发给客户/填审核表单的链接统一用 `snapdiff.app` 子域名（print_dock=`print-dock.snapdiff.app`、qr-render-api=`qr.snapdiff.app` 均已绑并验证直连 200；split_merge 用 `split-merge.snapdiff.app`），Vercel 绑定后照抄面板显示的**项目专属 CNAME**（非 cname.vercel-dns.com），发链接前断代理直连验证；上架后生产为飞书官方托管，vercel 仅开发/审核通道，字段捷径不受影响
- i18n 中/英/日三语（`src/i18n-messages.ts` 单文件 17 key）
- 需求数据源：`多维表格插件需求收集.xlsx`（后续功能：图片批量水印/表单打印/附件管理）

## 流程

C端轻流程（不跑 OpenSpec/门控 1A/1B/3）：/office-hours → /prd → /spec → /design-html → /autoplan → 实现 → /qa → /ship-prep → /ship。底线原则（5/8/9/12/13/14/16/17/20/21/22/25）不豁免。
