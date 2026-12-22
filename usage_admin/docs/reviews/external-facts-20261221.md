# 外部事实原文摘录（usage_admin 方案评审依据）

抓取/执行日期：2026-12-21。来源均为官方文档（经 Context7 取自 vercel.com 原文）或本机 CLI 实际执行返回。供跨模型评审核对 design.md ADR 与 proposal 的外部论断。

## 六-1 Vercel Runtime Logs 各档保留时长

来源：https://vercel.com/docs/logs/runtime （2026-12-21 抓取）

> Runtime logs are stored with the following observability limits:
>
> | Plan                                   | Retention time  |
> | -------------------------------------- | --------------- |
> | **Hobby**                              | 1 hour of logs  |
> | **Pro**                                | 1 day of logs   |
> | **Pro** with Observability Plus        | 30 days of logs |
> | **Enterprise**                         | 3 days of logs  |
> | **Enterprise** with Observability Plus | 30 days of logs |

## 六-2 Observability 回看窗口（无 Plus 时）

来源：https://vercel.com/docs/functions/usage-and-pricing （2026-12-21 抓取）

> Choose two periods of equal length within your project's Observability retention window. Without Observability Plus, you can look back 12 hours on Hobby, 1 day on Pro, or 3 days on Enterprise. With Observability Plus, you can look back 30 days and compare the same hours a week apart.

## 六-3 metrics CLI 超过 30 分钟需要 Plus（本机 CLI 实际返回）

来源：本机 `vercel metrics vercel.function_invocation.count --since 24h --project qr-render-api --scope gumu1`（Vercel CLI 64.2.0，2026-12-21 执行）

```json
{
  "error": {
    "code": "payment_required",
    "message": "Observability Plus is required for function invocations that start more than 30 minutes ago.",
    "hint": "Observability Plus is available on Pro and Enterprise. Upgrade with `vercel buy pro --scope gumu1`. The add-on cannot be purchased on Hobby.",
    "retryable": false,
    "userActionRequired": true,
    "scope": "gumu1"
  }
}
```

同日实测 `vercel logs --deployment … --since 1h` 返回：`"message":"The requested time range is outside the available retention.","hint":"Use a later --since, or omit it to search the last 30m."`（Hobby 档 runtime 日志 CLI 实测仅 30 分钟可查）

## 六-4 Vercel Blob 并发写需 ETag 条件写

来源：https://vercel.com/docs/vercel-blob 与 https://vercel.com/docs/vercel-blob/using-blob-sdk （2026-12-21 抓取）

> Use when multiple processes may update the same blob concurrently. Pass the ETag from a previous head request as ifMatch; the write only succeeds if the blob is unchanged, otherwise BlobPreconditionFailedError is thrown.

> ### Conditional writes
> Use conditional writes when multiple processes or users may update the same blob concurrently, such as shared configuration files or collaborative documents.

SDK `put` 参数表节选（原文表格）：`access`、`addRandomSuffix`、`allowOverwrite`、`cacheControlMaxAge`、`ttlDays`（1–730 天，到期自动删除）、`contentType`、`ifMatch`（"An ETag value. The operation only succeeds if the blob's current ETag matches this value. Use this for conditional writes to prevent overwriting changes made by others. Throws BlobPreconditionFailedError if the ETag doesn't match."）等；**参数表中无原子 append 语义的参数**。

## 六-5 Vercel Postgres 已并入 Neon（Marketplace）

来源：https://vercel.com/docs/postgres （2026-12-21 抓取）

> **Note:** Vercel Postgres is no longer available. If you had an existing Vercel Postgres database, we automatically moved it to [Neon](https://vercel.com/marketplace/neon) in December 2024. For new projects, install a Postgres integration from the Marketplace.

## 六-6 日志导出（Drains）仅 Pro/Enterprise

来源：https://vercel.com/docs/frameworks/frontend/create-react-app 页 Observability 节（2026-12-21 抓取）

> **[Drains](/docs/drains)**: Available on Pro and Enterprise to export logs and other observability data for debugging and analysis

## 六-7 waitUntil 支持 Node 运行时（第一轮评审后补核）

来源：https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package （2026-12-21 抓取）

> Use waitUntil() in a standalone Node.js or Edge Runtime function to run a task without blocking the response. Promises passed to waitUntil() share the function's timeout and are cancelled if the function times out.

## 六-8 Vercel cron 的 CRON_SECRET 机制

来源：https://vercel.com/docs/schedules/cron-jobs/manage-cron-jobs （2026-12-21 抓取）

> Vercel sends `CRON_SECRET` as a bearer token in the `Authorization` header when it invokes the job. In your handler, reject requests if `CRON_SECRET` is missing or the header doesn't match.

## 六-9 函数 maxDuration（Fluid 默认 300s，各档一致）

来源：https://vercel.com/docs/functions/configuring-functions/duration （2026-12-21 抓取）

> The default duration for Node.js, Bun, and Python functions with Fluid compute is 300 seconds on every plan. Vercel enables Fluid compute by default. If a function reaches its limit before it responds, Vercel returns 504 FUNCTION_INVOCATION_TIMEOUT.

## 六-10 Neon Free 挂起阈值 5 分钟且不可关闭

来源：https://neon.com/docs/introduction/plans （2026-12-21 抓取）

> Scale to zero — Suspends computes after inactivity. **Free**: 5 min inactivity; cannot disable

同页（neon.com/docs/guides/benchmarking-latency）：> Databases on the Free plan suspend after 5 minutes of inactivity. Paid plans allow you to disable the auto-suspend timeout to eliminate cold starts entirely.

## 六-11 runtime 日志 requestPath 不含查询串（本机原始输出）

来源：`vercel logs --deployment qr-render-api.vercel.app --scope gumu1 --project qr-render-api`（Vercel CLI 64.2.0，2026-12-21 执行，JSON 行节选）

```json
{"type":"log","data":{"timestamp":"2026-12-21T10:07:22.368Z","projectId":"prj_0gBARpXNHGFpTAEgkYFYN6Vqu3Xt","requestId":"wsj2t-1797847641691-dfe3dafb6c57","deploymentId":"dpl_5Z8KsitroExTdAvCpdpRSm9rZXaW","domain":"qr.snapdiff.app","environment":"production","requestPath":"/api/code","requestMethod":"GET","source":"function","region":"sin1","runtime":"nodejs24.x","level":"error","message":"(node:7) [DEP0169] DeprecationWarning: `url.parse()` behavior is not standardized...","stream":"stderr","truncated":false}}
```

`requestPath:"/api/code"` 为完整字段落档：平台日志不含 `?data=...` 查询串。区域字段同时实证 qr 函数区域为 `sin1`、runtime `nodejs24.x`。

## 六-12 飞书插件外联域名的官方口径（兄弟项目既定核对结论）

来源：feishu_split_merge CLAUDE.md §5（M0-12，2026-12-14 核对本地官方开发指南《多维表格 - 边栏插件 - 开发指南.docx》）

> 插件因此不是「零外部请求」，审核对申报域名的要求已在 **M0-12** 核对本地官方开发指南（不限 HTTPS 合法域名、红线仅禁外发表格数据），最终以公开提审实检为准。

即：官方指南不限制插件/捷径外联的域名白名单，红线仅禁外发表格数据；匿名用量上报（不含表格内容）方向与其一致，最终以提审实检为准。

## 六-13 字段捷径外联域名声明：SDK 实测含 addDomainList 机制（第四轮评审后修正）

来源：本机 `feishu_qr_shortcut/node_modules/@lark-opdev/block-basekit-server-api/dist/`（2026-12-21 直接检索）

- `dist/index.d.ts:690`：`addDomainList(domainList: string[]): void;`（basekit API）
- `dist/index.js`：SDK 自带 fetch 包装按 domainList 白名单拦截，拒绝时抛 `"... is not in request whitelist, please config the domainList"`

~~初版此节据官方文档采集文本 grep 零命中得出「无域名声明要求」——**该推断过度**（自采文本没找到 ≠ 没有要求），第四轮评审以其对 SDK 的记忆反驳，经本地 dist 实测评审方正确。~~ 现结论：**外联域名声明机制在字段捷径服务端 SDK 中确实存在**；生产沙箱的 `context.fetch` 是否强制白名单未实证（本会话已实证的生产外联仅为飞书域名 tmp_url）。处置：第二层 scan beacon 在捷径注册代码加 `basekit.addDomainList([…飞书域, 'admin.snapdiff.app'])`（一行，不增模块数），调试助手实测外联，提审时申报；最终以提审实检为准。
