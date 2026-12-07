# 项目交接：飞书多维表格插件（方向已切换：二维码活码字段捷径）

> 2026-08-24 从 feishu_pro 主会话交接至此。新会话先读本文档。
> **2026-09-01 方向切换**：PDF 工具箱方向废弃（需求池付费意愿弱：30 条中 13 条希望免费，近 90 天零活跃）。新方向 = 二维码活码字段捷径（PRD.md v2.0）。下方 PDF 内容保留为历史档案，勿再作为方向依据。

## 当前方向（2026-09-01 起）

- **产品**：二维码/条形码活码字段捷径（QR/Code128/EAN-13，字段变码变，输出真图片附件）
- **依据**：需求板二维码簇 34 条，付费意愿远优于 PDF（非免费 24/34）；竞品全部未完成附件闭环
- **SPEC/Plan**：docs/specs/2026-08-31-qr-shortcut-v1.md、docs/plans/2026-08-31-qr-shortcut-v1.md
- **代码**：feishu_qr_shortcut/（FaaS 字段捷径，@lark-opdev/block-basekit-server-api）
- **上架/更新表单**（**已停用，勿再使用**）：首次上架 https://feishu.feishu.cn/share/base/form/shrcnwTXnFVAbMPOSeaOFwIAnbf ；版本更新 https://bytedance.larkoffice.com/share/base/form/shrcn8nl0khEF0QQA3zptS3vYhg ——两条表单渠道随新版开发者中心迁移于 2026-10-28 关闭（上架更早），发布/更新一律走新版开发者中心（见下条）
- **状态**：**识别器 v5 已重新提审过审（2026-10-19 15:17 老表单通道，「插件已更新」官方通知；走的不兼容更新路线，新运行时包 ID `replit_3e4a086586ade3e3`，归属个人飞书账号）。此前 10-19 三包提审被拒原因：v3 线上包声明 feishu_user_auth 凭证、v4/v5 删除声明被判破坏性变更「需要补回」。⚠️ 遗留：①（已撤回）此前判断「配置面板仍显示关联账号必填」系误判——用户截图实证线上 v5 listing 面板无授权项；②生产 corrupt 事故与修复见下条；③表单更新途径 2026-10-29 0 时起停用；开发者中心入驻（企业身份）办理中，未入驻则之后无法更新/管理。另：print_dock 2026-10-14 绑定 `print-dock.snapdiff.app`（大陆直连验证 200），上架表单待提交（运行地址填新域名）**
- **生产 corrupt 事故复盘（2026-10-20，已定位+已修复待提审）**：现象=识别器生产沙箱对所有 PNG 附件报「⚠️图片损坏或格式不支持」（Cv5Y 表 5/5 行、打印台测试 5/5 行），同代码本地调试全成功。**根因=生产沙箱 `context.fetch` 下载 tmp_url 响应体被平台网络层截断（200+半截 PNG）**——实证链：①渲染服务出图 vs 用户下载附件逐字节相同（平台转存无损）；②Node 14.21.3（Rosetta x64，生产 14.16 同大版本）+ 打包产物 decode 完整字节全成功（运行时排除）；③截断字节复现出与生产完全一致的 `kind=corrupt`「PNG 解析失败」签名，而 chunk 垃圾/gzip 均为 `notImage`（签名不符排除）。**修复（已进源码 61 测试绿，待提审 v5.1）**：download.ts 收体后校验「实收 < Content-Length → status:'truncated' 系统级失败」，不再把半截文件当图片下发；index.ts decode_corrupt 增加 len+magic16+解析器原文诊断日志。**排查陷阱备忘（下次勿踩）**：①字段捷径中心同名 listing 实为 2 个且都是自家的——9 月 v1 老包 `replit_325c23119f6caf54`（仍在架上，不兼容更新+永久下架只清理 10-19 更新链路的旧版 `replit_322f9344be2defc6`，不碰更早的独立 listing，需单独下架）+ 10-19 新 v5 包 `replit_3229c244f6ee6f08`；查 listing 真身用字段捷径中心搜索接口 search_fields/mget_detail 抓包（pack/usable/check 的 id 无关会误导）；②调试字段（FaaS 调试下拉可见者）自动重算跑沙箱缓存调试 bundle，非本地服务、非商店包，其日志不挂在商店包 id 下；③生产日志已打通：**真包 id = search_fields 抓包里的 packID**，用开发者个人账号（陈先生/飞书个人版）在开发助手日志页查询，两账号里只有个人账号是 pack admin；④日志仅 6h、单次 500 条上限，复现后立即查。QA 全记录 `docs/qa/2026-10-20-scan-prod-corrupt.md`
- **新版开发者中心 = 唯一发布/更新通道（2026-11-17 核实官方迁移文档）**：**入驻已完成**（企业主体：成都墨久宇科技有限公司，**2026-11-17 认证通过**；此前全部发布走老表单渠道、挂在个人飞书账号下）。官方流程文档：迁移说明 https://bytedance.larkoffice.com/wiki/E9JawjBhXiHMcKkubEpcmdOjnfe 、入驻指南 https://feishu.feishu.cn/wiki/D0KLw4vNhiSgiSkylqQcMUDTngb 。**要点**：①后台入口 `feishu.feishu.cn/base/developer`（多维表格首页 → 右上角头像 → 开发者中心），菜单=商品管理/订单管理/开发者信息（入驻信息+开户信息）；②**更新存量插件**=商品列表 → 编辑 → 重新上传插件代码包（zip/json）→ 可顺带改名称/配图 → 发布；③**首次上架**=创建商品 → 类型选「插件」→ 选对应插件类型 → 按提示上传；④审核分级：**个人可见=系统自动过审即时上架（30 分钟内部署）、企业可见=企业「多维表格管理员」审批（审批入口飞书审批，角色取法：多维表格管理员→工作台管理员→超级管理员，取前五）、公开可见=平台审核**；官方建议公开发布前先发个人可见版测试；⑤平台分批迁移存量插件：插件 ID/基本信息/包不变、用户无感知、不下架；未完成入驻则迁移卡住（正是此前无法更新的原因，现已解除）；⑥开发者显示名称在「开发者中心 - 入驻信息 - 应用市场展示信息」设置（租户管理员操作），**已发布插件需再次 修改-发布 才刷新显示名**；⑦付费插件才需「开户信息」；⑧发布报错看「多维表格插件 - 上架报错排查指南」。**迁移落地（2026-11-20）**：飞书工作人员人工把插件和字段捷径迁入了企业开发者中心（跨身份问题官方侧解决）。已核实二维码 listing 编辑页 `wcnf30iu3pin.feishu.cn/base/developer/app/7710126773094272241`：类型=插件/字段捷径（FaaS）、代码包 1575.zip（迁移时线上包）、发布范围锁死「公开」（个人/企业可见灰置——**没法先发个人可见测试**）、三语名称/一句话介绍/详情介绍+图标+封面图+2 个演示视频+联系开发者（applink 群）+付费模式=免费均已带过来；一次性/按周期付费灰置（未开户所致，免费不影响）。**编辑页新增 6 个必填空缺**：①场景（下拉）②帮助文档（链接）③插件模板（5-10 行示例数据的演示多维表格，分享开「互联网获得链接可访问」）④用户协议（官方模板可改）⑤隐私协议 ⑥合规自检清单（参考官方「多维表格应用 & 插件上线及自检清单」）；选填：分类/客服电话/客服邮箱。**两步发布法**：第一次发布只补 metadata 不动代码包（验证新审核管道）→ 过审后第二次发布换 v5 包（换包前先用调试助手/单独个人可见 listing 真表验证 v5，规避 10-19「删凭证声明被判破坏性变更」同类拒绝）。水印/识别/压缩 listing 各自同样补这 6 项（帮助文档/协议/合规清单可复用，模板表各建各的）。**沿用决策（2026-11-17 定）**：三捷径新包一律走「编辑已有 listing 更新」，不重新首发（老用户在旧包上，重发=弃他们于坏版本）
- **第四包·图片压缩器（2026-10-19 真表主路径验证通过，待上架材料+提交）**：SPEC `docs/specs/2026-10-14-compress-shortcut-v1.md`（v2，codex 门控 2 轮 **7/10** 通过，放行条件 P1×3/P2×3 写入 SPEC）。两包落地：`compress-render-api/`（判定矩阵 + 体积单调防线 + re-serve ≤4MB + SSRF 白名单，39 测试绿）+ `feishu_img_compress_shortcut/`（v5 薄壳同构水印包，5 项配置，21 测试绿）。服务已上线 `cmp.snapdiff.app`。**真表验证通过（QA 记录 docs/qa/2026-10-19-compress-realtable.md）**：4000×3000/4.1MB → 1080×810/46KB（源 1.1%），生产产物与本地自测逐字节相同（确定性实证）；过程修复 2 个真表暴露缺陷：①体读取超时缺口（fetch 10s 护头不护体 → 挂死 504）②jpeg-js maxMemoryUsageInMB=64 误拒 12MP（识别包小码图参数误植，提至 1024MB）。**上架材料已齐（store-assets 四件套 + 合规材料），代码仓库已建：github.com/chenjunjiang/feishu-img-compress-shortcut（2026-12-07 镜像：捷径包 + compress-render-api 两目录，材料代码地址已指向它）；上架走新版开发者中心「创建商品」→ 字段捷径（FaaS）→ 个人可见先测再公开；上架后：批量整列/逐行重算。调试期验证全过（主路径/re-serve/EXIF Orientation=6/混合单元格 AC7 决策门）。⚠️ 平台转换「一格全有或全无」语义（AC7 实证）→ 水印包 v5.1 同款隐患待修（非图片附件会拖垮整格，已提审先不动）；需求依据：需求板压缩簇 4 条（待认领 +3「大批量」差异化）**。print_dock 小票打印 2026-10-16 加「纸张宽度」三档（58/40/80mm，选一次按表格持久化）+ **打印改独立窗口架构**：真机实测飞书边栏 iframe 内打印时页面尺寸/边距由外层框架决定（iframe 内 @page 够不着，落 Letter+默认边距），且旧 visibility:hidden 打印 CSS 不释放布局高度出空白页（3 页后 2 页空）；新架构=点打印开独立窗口（只含小票 + 自带两长度合法 @page 宽=所选/高=实测内容，打印完自动关窗），弹窗被拦则退化原地打印（beforeprint 克隆到 #pd-print-root + 其余子树 display:none）。旧根因备查：`58mm auto` 不合 CSS 规范被 Chrome 丢弃（独立页 printToPDF 实测两长度写法 MediaBox=113pt=40mm 精确生效）。测试 103 全绿 + 本地浏览器验证通过；**待真机复验：对话框纸张自动 40mm、单页无空白、XP-58 出纸格式正确后随上架包提交**。**2026-10-28 客户真机反馈复盘（白卷+字模糊）**：①证实 @page 声明在客户 Windows 驱动上不生效（驱动纸张规格仍是默认值→与卷纸不一致→白卷），「无需调驱动」文案废弃，改为如实引导「打印首选项里把纸张规格设为与卷纸一致（一次即可）+ 偏淡调高打印浓度」；②新增「打印字号」三档（标准×1/大×1.25/特大×1.5，默认大，随表格持久化，旧存档无 fontScaleId 回退大）——参照 POS 小票（客户对比图：字号大+近粗体+纯黑=清晰）；③清晰度：小票正文整体 600 字重（203dpi 热敏头细笔画打虚）、标语 #555→纯黑、数字列去 monospace 细笔画字体；④40mm 档废除 ×0.667 缩字号（7.3px≈1.9mm 是"小且糊"推手），改 POS 实践字号恒定+商品名换行（engine 删 ReceiptPaperSpec.fontScale）。测试 106 全绿 + typecheck + build + 无头浏览器冒烟（6/6 视觉验收：字号下拉默认大/三档齐/新文案含打印首选项·白卷·打印浓度）；**2026-10-30 用户本机 Chrome 复验通过并坐实根因**：另存为 PDF 通道 @page 两长度写法精确生效（预览=58mm 宽×内容实测高窄条、小票铺满页宽、无页眉页脚、大档 600 粗体）；打印机目标通道预览落驱动默认 A4+页眉页脚——印证「@page 管内容排版、纸张选择归驱动/对话框」的网页能力边界，与客户 Windows 白卷反馈因果闭环。已提交 75508ac 并经 subtree split→GitHub main（53326c2）→Vercel 生产部署验证（直连 200 + 新 bundle + 生产页面字号下拉/文案实测）**；真机出票待客户按驱动指引（打印首选项纸张规格=卷纸宽度）复验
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
