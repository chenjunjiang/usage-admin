# QA：附件条码识别器生产「图片损坏或格式不支持」事故复盘（2026-10-20）

## 结论

生产沙箱 `context.fetch` 下载 tmp_url 时**响应体被平台网络层截断（200 + 半截 PNG）**。半截文件魔数检查通过、pngjs 读到 EOF 抛 `DecodeError('corrupt')` → 捷径正确输出 `⚠️图片损坏或格式不支持`。字节源、代码逻辑、Node 运行时均无问题；已修复下载层缺口（实收 < Content-Length 判截断），待提审 v5.1。

## 现象

- 时予表 `Cv5Y/tblVBk4Og4HFvPVH` 5/5 行、打印台测试 `tblHPf3eecXa7yjd`（商店安装字段）5/5 行全部 ⚠️。
- 同一附件（`400638133391-label.png`，2527B）本地调试通道（v5 源码 + 本地 fetch）识别成功 `400638133391`。

## 实证链（全部当日实测）

| # | 实验 | 结果 | 排除/指向 |
|---|---|---|---|
| 1 | 渲染服务出图 vs 用户下载附件 `cmp` 逐字节对比 | **IDENTICAL** | 平台转存无损，字节源排除 |
| 2 | 真实附件字节 + 现行 v5 源码本地解码 | 识别成功 | 代码逻辑排除 |
| 3 | 10-15 v5 重构前代码（196da8c）解同一附件 | 识别成功 | 版本退化排除 |
| 4 | Node 14.21.3（x64/Rosetta，生产 14.16 同大版本）+ 打包产物 `output/private/build/decode.js` + 完整字节（2527B/10724B） | **全部 OK** | 沙箱运行时版本排除 |
| 5 | 同环境截断字节（512/1024/2048/4096/8192） | **`kind=corrupt`「PNG 解析失败」——与生产签名完全一致** | **指向截断** |
| 6 | 同环境 chunk-size 垃圾混入流 / gzip 未解压 | `kind=notImage`（对应「仅支持 PNG/JPG」文案） | 签名不符，排除 |

## 代码缺口与修复（feishu_qr_scan_shortcut，61 测试绿）

- 缺口：`download.ts readBody` 流式读到「流结束」即收工，**不校验实收字节数 vs Content-Length**，服务端提前断流时静默接受半截文件下发解码。
- 修复 1：`tryFetch` 收体后 `cl !== null && body.length < cl → { kind:'http', status:'truncated' }`（系统级失败 → FieldCode.Error，符合 SPEC 语义）。
- 修复 2：`index.ts` decode_corrupt 诊断日志（len + magic16 + 解析器报错原文，无码内容合规）——下版本生产复现时一条日志定位。
- 回归测试 4 例（流式截断/整取截断/完整不受影响/chunked 无 CL 不误伤）。

## 为什么之前查不到日志（三个叠加原因）

1. 查询用的 `replit_322f9344be2defc6` 是旧链路包 id（admin 校验通过）——已被永久下架，今日 0 执行。
2. `pack/usable/check` 返回的 `replit_3e4a086586ade3e3` 是**无关包**（两账号查询均报 not pack admin），误导排查——真正的运行时包 id 要从字段捷径中心搜索接口（`search_fields`/`mget_detail`）拿。
3. 日志仅保留 6h。

## 字段捷径中心同名 listing 对账（search_fields 抓包实证）

| packID | developer | 代码指纹（生产日志实证） | 状态 |
|---|---|---|---|
| `replit_325c23119f6caf54` | 陈先生 | `v:'v1'`（9 月第一版） | **仍在架上**——「永久下架」不覆盖这条独立 listing，需单独下架 |
| `replit_3229c244f6ee6f08` | 陈先生 | `v:'v5-no-auth'`（10-19 新上架 v5） | 线上在跑，**每执行必 decode_corrupt**（日志 500 条上限打满） |
| `replit_322f9344be2defc6` | 陈先生 | v3 | ✅ 已永久下架（搜索无） |

**生产日志实锤（3229c2 × tblHPf3eecXa7yjd，2026-10-20）**：`start(v5-no-auth)` → `decode_corrupt` 循环，无 download_failed（下载均 200）→ 配合本地四象限矩阵，**截断根因定案**。

## 遗留事项

1. **v5.1 提审**（老表单 10-29 前可用）：`output_2026_10_20_14_21_58.zip`，含截断防线 + 诊断日志。
2. **下架 9 月 v1 listing**（`replit_325c23119f6caf54`）：单独走更新表单或联系运营，避免用户装到老代码。
3. **官方工单**（找对接人梁鸿涛/插件运营）：①生产 fetch 截断 tmp_url 响应体（附本报告 + packID `replit_3229c244f6ee6f08` + 表 ID + 时间窗 + logID）；②「不兼容更新+永久下架」后同开发者更早的独立 listing 不会被提示清理，易造成新旧混淆。
4. ~~自家 listing「关联账号」必填~~（误判，已撤回：用户截图实证线上 v5 listing `replit_3229c244f6ee6f08` 配置面板无授权项；带「关联账号」面板的是另一条老 entry，与主 listing 无关。）
