# 飞书多维表格 PDF 工具箱插件

产品形态: C端
项目阶段: 0→1（2026-08-24 判定）

## 概述

飞书多维表格边栏插件：PDF 操作四件套（拆分/合并/转图片/水印），纯前端零后端，免费层引流 + AI 提取付费层（后续）。背景与已验证结论见 [CONTEXT.md](CONTEXT.md)。

## 快速命令

（待技术栈落地后补充）

## 关键约定

- 纯前端实现，零数据外发（审核红线，也是卖点）
- 官方开发指南全文存档：[docs/官方边栏插件开发指南.md](docs/官方边栏插件开发指南.md)（开发必读；要点：UI 规范 410px 垂直布局/深浅主题兼容、实时监听数据变化、批量接口、初始化配置逻辑、发布材料清单）
- 上架要求：i18n 中/英/日三语、hash 路由、vite base:'./'、package.json output:"dist"
- 技术栈：pdf-lib（拆分/合并/水印）+ pdf.js（转图片）；中文水印用 canvas→PNG→embedPng 方案
- SDK：@lark-base-open/js-sdk；附件写回用 AttachmentField.setValue 直接传文件（官方指南已确认）
- 官方模板：github.com/Lark-Base-Team/react-template

## 流程

C端轻流程（不跑 OpenSpec/门控 1A/1B/3）：/office-hours → /prd → /spec → /design-html → /autoplan → 实现 → /qa → /ship-prep → /ship。底线原则（5/8/9/12/13/14/16/17/20/21/22/25）不豁免。
