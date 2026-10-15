# wm-render-api

图片水印即时渲染服务。飞书字段捷径「图片批量水印」（feishu_img_watermark_shortcut）的图片数据源。

## 架构定位（2026-10-15 v5，与 qr-render-api 同构）

官方 faas.md「返回附件字段」规范：attachment/url 的 content 必须是「可通过 http.Get 直接下载的公共资源 URL」，**飞书平台服务端会拉取该 URL 并转存为持久附件**。水印捷径沙箱不再下载/渲染/上传，直接返回本服务的渲染 URL：

```
字段值变更 -> 捷径 execute 逐附件拼本服务 URL（src=附件 tmp_url 签名直链）
          -> 飞书平台 GET 本服务 -> 加水印图片转存为附件（此后不再依赖本 URL）
```

- 源图经飞书附件自带 tmp_url 签名直链传入（匿名可 GET），**域名白名单仅飞书系**（SSRF 防护）
- 隐私口径：源图与水印内容仅用于本次即时渲染，**不落盘、不存储**
- 中文字体：Noto Sans CJK SC GB2312 子集（6976 字，OFL 1.1，见 OFL.txt），与旧沙箱内嵌字体同源

## 接口

`GET /api/watermark?src=<源图直链>&type=text|qr&text=<文字或记录URL>&pos=br&size=m&color=white&opacity=70`

| 参数 | 必填 | 说明 |
|---|---|---|
| src | 是 | 源图直链；**仅允许飞书系域名**（feishu.cn/feishucdn.com/larkoffice.com/larksuite.com，https） |
| type | 否（默认 text） | text=文字水印；qr=二维码水印（视觉锁：恒黑码白底，忽略 color/opacity） |
| text | 是 | text 模式=水印文字（≤50 字符截断，GB2312 外字符空白计数）；qr 模式=记录 URL（>200 字符或图太小容纳不下返回 422） |
| pos | 否（默认 br） | 九宫格 tl/tc/tr/cl/cc/cr/bl/bc/br |
| size | 否（默认 m） | 字号 s/m/l（图短边 4%/6%/9%，clamp 12px~12%） |
| color | 否（默认 white） | white/black/red/yellow（描边色自动配对） |
| opacity | 否（默认 70） | 100/70/50/30 |

成功：`200 image/png 或 image/jpeg`（保留源格式）；失败：4xx JSON `{error}`（源图拉取失败/非图片/太小/损坏/QR 容纳不下/输出超 10MB）。

## 本地验证

```bash
npm install
npm test        # vitest：渲染主链路 + 移植的 decode/text-render 全套
npm run dev     # WM_DEV_LOCAL=1 起 :3002，允许 localhost 图源
node -e "const{PNG}=require('pngjs');const p=new PNG({width:640,height:480});p.data.fill(200);require('fs').writeFileSync('__tests__/fixtures/dev-sample.png',PNG.sync.write(p))"
curl -s -o /tmp/wm.png "http://localhost:3002/api/watermark?src=http%3A%2F%2Flocalhost%3A3002%2Ffixtures%2Fdev-sample.png&type=text&text=%E6%9C%BA%E5%AF%86&pos=br&color=red" && file /tmp/wm.png
```

## 部署（Vercel）+ 域名

1. `vercel --prod`（项目名 wm-render-api）
2. Vercel 后台绑定 `wm.snapdiff.app`，DNS 加 CNAME `wm -> 8b5fe152724480f1.vercel-dns-017.com`（与 print-dock/qr 同一专属目标）
3. 绑定后断代理直连验证 200

## 与捷径的版本对应

| 本服务 | 捷径版本 | 说明 |
|---|---|---|
| 渲染规则 v1 | feishu_img_watermark_shortcut v5（render-url 架构） | 参数档位/跳过语义与捷径 v3 逐条对齐，改任一侧必须双端同步跑测试 |
