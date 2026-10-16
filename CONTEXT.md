# 项目交接：飞书多维表格插件（方向已切换：二维码活码字段捷径）

> 2026-08-24 从 feishu_pro 主会话交接至此。新会话先读本文档。
> **2026-09-01 方向切换**：PDF 工具箱方向废弃（需求池付费意愿弱：30 条中 13 条希望免费，近 90 天零活跃）。新方向 = 二维码活码字段捷径（PRD.md v2.0）。下方 PDF 内容保留为历史档案，勿再作为方向依据。

## 当前方向（2026-09-01 起）

- **产品**：二维码/条形码活码字段捷径（QR/Code128/EAN-13，字段变码变，输出真图片附件）
- **依据**：需求板二维码簇 34 条，付费意愿远优于 PDF（非免费 24/34）；竞品全部未完成附件闭环
- **SPEC/Plan**：docs/specs/2026-08-31-qr-shortcut-v1.md、docs/plans/2026-08-31-qr-shortcut-v1.md
- **代码**：feishu_qr_shortcut/（FaaS 字段捷径，@lark-opdev/block-basekit-server-api）
- **上架/更新表单**：首次上架 https://feishu.feishu.cn/share/base/form/shrcnwTXnFVAbMPOSeaOFwIAnbf ；**版本更新 https://bytedance.larkoffice.com/share/base/form/shrcn8nl0khEF0QQA3zptS3vYhg**（2026-10-13 官方提供，捷径更新走此表）
- **状态**：**三个捷径去凭据化完成且真表全验证（2026-10-15），待提审**：①二维码活码生成器 v4（`qr.snapdiff.app`，真表实证：4 项配置/平台拉取转存真附件/中文扫码无损）②图片批量水印 v5（`wm.snapdiff.app`，真表实证：7 项配置/带水印图产出，中文水印视觉验收通过）③附件条码识别器 v5（真表实证：2 项配置/tmp_url 匿名拉取生产可用/识别正确——**关键前提 tmp_url 已实证，读取全程飞书域内零外发**）。全部测试绿（47+36+57+15）。提审包：qr `output_2026_10_15_14_38_10.zip`、scan `output_2026_10_15_16_32_08.zip`、watermark `output_2026_10_15_16_46_08.zip`。**待办：三包提审更新表 → 过审后重建字段云端首验（重点：二维码存量行逐行出图+活码；调试模式官方只跑第一行）**。⚠️ **渠道大限（2026-10-15 获悉）**：新版「开发者中心」（feishu.feishu.cn/base/developer）全面接管插件发布管理——表单**更新**途径 10-28 关闭、上架途径已关闭；存量插件平台批量迁移（ID/信息/包不变用户无感知），但公开可见插件需完成开发者中心**入驻**（企业身份+企业管理员操作，暂不支持个人入驻）后迁移才能完成，未入驻则 10-29 后无法更新/管理（插件不下架）。用户有认证企业「时予科技」→ 入驻可行，**需尽快完成入驻**；v5 三包走表单提审（10-28 前有效）。feishu_user 授权「关联失败」根因未查（已无捷径依赖）。另：print_dock 2026-10-14 绑定 `print-dock.snapdiff.app`（大陆直连验证 200），上架表单待提交（运行地址填新域名）。print_dock 小票打印 2026-10-16 加「纸张宽度」三档（58/40/80mm，选一次按表格持久化）+ **打印改独立窗口架构**：真机实测飞书边栏 iframe 内打印时页面尺寸/边距由外层框架决定（iframe 内 @page 够不着，落 Letter+默认边距），且旧 visibility:hidden 打印 CSS 不释放布局高度出空白页（3 页后 2 页空）；新架构=点打印开独立窗口（只含小票 + 自带两长度合法 @page 宽=所选/高=实测内容，打印完自动关窗），弹窗被拦则退化原地打印（beforeprint 克隆到 #pd-print-root + 其余子树 display:none）。旧根因备查：`58mm auto` 不合 CSS 规范被 Chrome 丢弃（独立页 printToPDF 实测两长度写法 MediaBox=113pt=40mm 精确生效）。测试 103 全绿 + 本地浏览器验证通过；**待真机复验：对话框纸张自动 40mm、单页无空白、XP-58 出纸格式正确后随上架包提交**
- **关键技术结论**（勿再重复验证）：
  1. 附件闭环 = 手动 multipart upload_all -> batch_get_tmp_download_url -> attachment/url 返回。SDK uploadAttachments 是 action 场景专用，字段捷径不可用
  2. FieldSelect 文本字段传值 = 富文本段数组 [{type:'text',text:'...'}]
  3. FieldSelect supportType 运行时白名单仅 8 种（Text/Number/SingleSelect/MultiSelect/DateTime/Checkbox/Url/Attachment），AutoNumber 不在列
  4. **生产 context 无 token/baseToken/baseURL**（官方 faas.md context 字段表仅有 fetch/baseSignature/baseID/logID/tableID/packID/tenantKey/timeZone/baseOwnerID；baseID 是数字内部 id「无法定位具体表格」）。2026-10-12 云端全行 1254500 事故根因：context.token 为空走 no_credential。**附件输出正确架构（2026-10-15 v4 定稿）**：官方 faas.md「返回附件字段」= attachment/url 的 content 给「公共资源直链」，平台服务端拉取转存——沙箱不生成不上传，图片由自有渲染服务 qr-render-api（`qr.snapdiff.app`，Vercel）即时出图，零凭据零授权零贴链接。v3 凭据注入架构（feishu_user OAuth + 粘贴链接提取 app_token）已废弃：配置重，且个人开发者模式下授权「关联失败」根因未查。水印 v5 同构（wm-render-api 拉源图 tmp_url 加水印）；识别 v5 走 tmp_url 直拉（附件运行时形态自带该直链，faas.md 附件字段字段表）
  7. **调试助手语义**（faas.md 调试章节明文）：调试助手创建的字段「只会自动生成第一行的值」且「无法通过自动更新」——逐行出图/活码只能在过审后的生产环境验证，本地调试看不到属正常
  5. 自建应用 cli_aa1c350f8e78dbb6（二维码捷径测试）已建，凭据在 feishu_qr_shortcut/config.local.json（gitignore，0600）；user_access_token 约 2h 过期，过期跑 npm run oauth 刷新
  6. 云端执行日志查询：字段捷径开发助手，参数（捷径id，tableID），限制 6h 内 500 条，console.log 输出可查（debugLog 带 logID）

---

# 历史档案：PDF 工具箱（2026-08-24 交接，方向已废弃）


> 2026-08-24 从 feishu_pro 主会话交接至此。新会话先读本文档。

## 团队与背景

- 3 人小微公司，2 人开发（AI coding 为主），无 ISV 资质（不满足：商业化 6 个月 + 50 家客户），无客户资源
- 目标：围绕飞书生态做产品，先活下来再攒 ISV 资质（50 家客户 + 商业化 6 个月后可申请）

## 已确定的方向：PDF 工具箱插件

**为什么是它**（全部经过验证，勿再推翻重议）：

1. 多维表格插件中心需求板（1413 条需求）中 PDF 相关 30 条，持续新增（2026-07 还有新提交），三年无人真正解决
2. 竞品摸底：PDF 转文字/简历解析已是红海（官方 PDF 转文本 BYOK + 官方简历应用 + 4 个付费竞品 ¥68-1980）；**PDF 操作类（拆分/合并/水印/转图片/翻译）插件中心零覆盖 = 真空**
3. 上架插件中心**不需要 ISV**：填共享表单 -> 官方审核代码 -> 官方托管部署，用户自助添加试用
4. 付费锚点已验证：市场付费应用 ¥68-1980 买断在卖

## 产品形态与商业模式（已拍板）

- **形态**：边栏插件（操作类界面交互）+ 后续字段捷径（AI 提取类），同品牌
- **免费层**：操作类（拆分/合并/水印/转图片/页面提取），**纯前端实现，零后端零数据外发**--审核红线（禁止外发表格数据）天然合规，卖点"文档不离开你的电脑"
- **付费层**：AI 提取（长文档/结构化），服务端 LLM，免费额度 + 会员制（参考 iLovePDF 限量 freemium；市场锚点 ¥68-1980 买断）
- **MVP 范围（建议）**：拆分 + 合并 + 转图片 + 水印 四件套

## 技术验证（PoC 已通过，有截图证据）

- 技术栈：pdf-lib（拆分/合并/水印）+ pdf.js（渲染转图片），全部纯浏览器
- **坑：pdf-lib 内置 WinAnsi 字体写不了中文**（drawText 报 cannot encode）→ 中文水印方案已验证：canvas 渲染文字 -> toDataURL PNG -> embedPng -> drawImage
- 存量中文 PDF 的拆分/合并/水印不受影响（操作页面对象）
- PoC 文件：/tmp/pdf-poc.html（可复用）

## 需求板已认领记录（在需求表点"认领需求，开发插件"）

| 记录 ID | 需求 | +1 |
|---|---|---|
| recKsE2QWp | PDF 转图片 | 3 |
| rec27rO1phorMw | PDF 拆分合并 | 0（2026-05 新鲜） |
| rec27vLojip6wy | 提取 PDF 内容转文本 | 1 |
| rec27IoYhNOQXj | PDF 识别 | 0（2026-07 最新） |
| rec272OkkxqhrC | 文档及图片转文字（点名要字段捷径） | 0 |
| recCcUtbZi | pdf 转文字-简历提取（付费定制） | 2 |
| reclFAXnWz | 提取 PDF 中的图片 | 1 |

未认领（后续再说）：reczu7fYBs（PDF 翻译）。
已被他人认领但烂尾、产品照样覆盖：recvhfIawO(合并+2)、recNgNij6E(按页码拆分+2 付费定制)、recusqpwxc(水印+1)、rec5eoUJ5C(拆分)。

## 关键资源

- 开发指南（本地）：`~/Downloads/多维表格 - 边栏插件 - 开发指南.docx`
- 需求板：https://bytedance.larkoffice.com/base/OHmcbsiFwa38mAsqvdCckmRoncA?table=tbl4ATGBfMgtfsYd&view=vewcu8LMlq
- 需求提交表单：https://bytedance.larkoffice.com/share/base/form/shrcnKhFtxdtBSiIUkIAp43iUug
- 开发者交流群：https://applink.feishu.cn/client/chat/chatter/add_by_link?link_token=035k7e9c-83a0-44b9-8f39-45c9cfc3d997
- 上架表单：https://feishu.feishu.cn/share/base/form/shrcnwTXnFVAbMPOSeaOFwIAnbf
- Feature Requests 投票板（平台能力缺口雷达）：https://open.feishu.cn/community/features
- 开发者社区：https://open.feishu.cn/community
- 官方模板：github.com/Lark-Base-Team/react-template（或 vue-template / html-template / uibuilder-template）
- 需求板导出数据：`~/Downloads/💬 多维表格插件需求收集.xlsx`

## 上架审核要点（来自官方指南）

- i18n 必须中/英/日三语（官方提供翻译工具）
- hash 路由，禁止 history 路由
- 打包产物相对路径（vite base:'./'），package.json 设 output:"dist"
- 提交材料：插件名/代码地址/简短描述/类别/≤20s 录屏
- 官方会 Fork 仓库并托管部署

## 下一步（新会话从这里继续）

1. 起草 MVP 方案文档（功能定义/技术架构/里程碑）→ 用户确认
2. Fork react-template 跑通本地调试环境
3. 按方案实现 MVP 四件套
4. 上架材料准备 + 提交审核

## 环境备忘

- cc-web-mcp 已配 Serper（Google 索引），中文搜索可用；配置在 ~/.config/cc-web-mcp/config.json，key 在 ~/.claude.json env
- 抓飞书官方文档用原生 WebFetch（cc-web fetch 会被 403）
- 浏览器操作用 /browse；飞书多维表格是 canvas 渲染，读数据让用户导出 xlsx 解析，别试图滚动读取
