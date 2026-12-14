# 外部事实原文摘录

> 存档说明：这是评审方看到的 `external-facts.md`。原文件末尾还有「研发流程规范的原文」一部分，摘自本机的全局规范（个人配置），不存进项目仓库；PRD 第 14 节引用的那几行流程条文，PRD 里已经照录。其余部分原样保留，由脚本拼接。

> 本文件由脚本拼接。甲到丁是第三轮评审时给评审方看的摘录，原样沿用；戊、己是之后起草时补查的；庚是所在工作区现状的补充摘录；辛是研发流程规范的条文。各部分内部的结构保持原文件的样子。

> 存档说明：这是第三轮评审方看到的 `external-facts.md`。原文件还有「戊、研发流程规范的原文」一部分，摘自本机的全局规范（个人配置），不存进项目仓库；PRD 第 14 节引用的那两行流程原文，PRD 里已经照录。其余四个部分原样保留。

> 本文件由脚本机械拼装，没有任何人工筛选或解读。分五部分：甲、第二轮评审时摘录的 Vercel 官方文档与服务条款；
> 乙、PRD v2.4 改定 Pro 档时新摘录的两页 Vercel 官方文档；丙、npm 版本信息；丁、PRD 所在工作区的现状；戊、研发流程规范的原文。
> 甲、乙两份原样并入，各自的「来源」编号从 1 起各编一套，网址和抓取日期写在一起。
> PRD 里关于外部的陈述是中文转述；评审时请逐条回到这里的英文或中文原文核对。
> 没有被关键词命中的内容不代表文档里没有；需要上下文时以网址为准。本工作区无法联网。

## 甲、第二轮评审时摘录的 Vercel 官方文档与服务条款（原文件全文）

# 外部事实原文摘录

> 本文件由脚本机械生成，没有任何人工筛选或解读。
> 来源是 Vercel 官方文档与 Vercel 服务条款，抓取于 2026-12-11（见每节的网址）。
> 摘录方式：按关键词从官方文档原文里**整行**摘出命中行，`L行号|` 之后是原文，未改写、未翻译。过长的行截断到 2500 字符并注明。
> PRD 里关于 Vercel 的陈述是中文转述；评审时请逐条回到这里的英文原文核对，转述是否准确由评审方判断。
> 没有被关键词命中的内容不代表文档里没有；需要上下文时以网址为准。本工作区无法联网。

## 来源 1：Vercel Hobby Plan（免费档说明与两档对比表）

- 网址：https://vercel.com/docs/plans/hobby
- 文件：官方文档的 Markdown 版本（在网址后加 `.md`），共 137 行

```text
L21| > **💡 Note:** All prices shown are in USD and exclude value-added tax (VAT), goods and services tax (GST), and other applicable taxes. Taxes are calculated based on your billing address and added to your invoice where required by law. [Learn more about taxes](/docs/pricing/taxes).
L45| As the Hobby plan is a free tier there are no billing cycles. In most cases, if you exceed your usage limits on the Hobby plan, you will have to wait until 30 days have passed before you can use the feature again.
L30| | [Active CPU](/docs/functions/usage-and-pricing)                                                     | 4 CPU-hrs            |
L31| | [Provisioned Memory](/docs/functions/usage-and-pricing)                                             | 360 GB-hrs           |
L32| | [Function Invocations](/docs/functions/usage-and-pricing)                                           | First 1,000,000      |
L38| | [Workflow Events](/docs/workflows/pricing)                                                           | 50,000 events / month included |
L39| | [Workflow Data Written](/docs/workflows/pricing)                                                     | 1 GB                          |
L61| | Vercel Function maximum duration | 300s (5 minutes) | 300s (default) - [configurable up to 800s](/docs/functions/configuring-functions/duration); [extended max duration up to 1800s](/docs/functions/configuring-functions/duration#extended-max-duration-beta) (30 minutes, beta) |
L75| | [Storage](/docs/storage) | Blob | Blob |
L77| | [Runtime Logs](/docs/logs/runtime) | 1 hour of logs | 1 day of logs |
L96| 4. Optionally, add team members. Developer seats cost **$20 per user / month**, while Viewer seats are free
```

## 来源 2：Fair Use Guidelines（合理使用准则）

- 网址：https://vercel.com/docs/limits/fair-use-guidelines
- 文件：官方文档的 Markdown 版本（在网址后加 `.md`），共 116 行

```text
L47| Vercel can pause a Hobby team that exceeds its included usage limits. In most cases, a Hobby team must wait until 30 days have passed before it can use the feature whose limit it exceeded, as described in [Hobby billing cycle](/docs/plans/hobby#hobby-billing-cycle), and a paused Hobby team doesn't resume on its own when that period ends. To learn how to restore access, see the [guide to paused accounts and deployments](/kb/guide/why-is-my-account-deployment-blocked). For the fluid compute allowances, see [What happens when a Hobby team exceeds its fluid compute allowance](/docs/functions/usage-and-pricing#what-happens-when-a-hobby-team-exceeds-its-fluid-compute-allowance).
L36| | [Active CPU](/docs/functions/usage-and-pricing#active-cpu) | Usage-based | 4 hours |
L37| | [Provisioned Memory](/docs/functions/usage-and-pricing#provisioned-memory) | Usage-based | 360 GB-hrs |
L57| Pro plan members can use a pay-as-you-go model for additional usage, giving you greater flexibility and control over your usage. Vercel automatically charges usage at the following rates once you use your credit:
```

## 来源 3：Global network and regions（区域列表与大陆可达性说明）

- 网址：https://vercel.com/docs/regions
- 文件：官方文档的 Markdown 版本（在网址后加 `.md`），共 195 行

```text
L80| Vercel has no regions or Points of Presence in mainland China. Sites hosted on Vercel can load slowly or fail to load for visitors there, and Vercel can't guarantee availability or performance in mainland China.
L86| | No infrastructure in mainland China | Requests from mainland China travel to Vercel infrastructure outside it, which adds latency |
L87| | Network controls | China's network controls, often called the Great Firewall, can block or throttle traffic to domains hosted outside the country, including `.vercel.app` domains. Traffic that isn't blocked still passes through international gateways, which slows connections. Blocking applies per domain, can differ between internet service providers, and can change without notice |
L88| | Licensing | Hosting a site in mainland China requires an Internet Content Provider (ICP) license. Vercel doesn't offer hosting in mainland China or support for ICP licensing |
L92| A site hosted outside mainland China can't be made reliably reachable there, but these approaches reduce slow and blocked requests.
L96| | Use a custom domain | None | No | Least effort, but the domain can still be blocked |
L102| - **Use a custom domain**: [Add a custom domain](/docs/domains/working-with-domains/add-a-domain) to your project and share that domain instead of the `.vercel.app` domain. A custom domain is less likely to be blocked than a `.vercel.app` domain.
L105| - **Deploy a separate version in mainland China**: Run a separate version of the site on hosting infrastructure in mainland China. This gives visitors there the most reliable access, but requires an ICP license and a second site to maintain.
L108| Start with a custom domain and self-hosted resources, because neither needs new infrastructure. If you need to improve access further, compare a static mirror, a separate mainland deployment, and a managed delivery service based on routing, maintenance, and ICP requirements.
```

## 来源 4：Configuring regions for Vercel Functions（函数区域配置）

- 网址：https://vercel.com/docs/functions/configuring-functions/region
- 文件：官方文档的 Markdown 版本（在网址后加 `.md`），共 188 行

```text
L23| - By default, Vercel Functions execute in [*Washington, D.C., USA* (`iad1`)](/docs/pricing/regional-pricing/iad1) **for all new projects** to ensure they are located close to most external data sources, which are hosted on the East Coast of the USA. You can set a new default region through your [project's settings on Vercel](#setting-your-default-region)
L54| Additionally, Pro and Enterprise teams can deploy Vercel Functions to multiple regions. See [Limits](#limits) for the number of regions available on each plan.
L98| | Hobby      | Single region    |
L99| | Pro        | 5 regions        |
L100| | Enterprise | All regions      |
```

## 来源 5：Usage & Pricing for Cron Jobs（定时触发的档位限制）

- 网址：https://vercel.com/docs/cron-jobs/usage-and-pricing
- 文件：官方文档的 Markdown 版本（在网址后加 `.md`），共 95 行

```text
L34| | **Hobby**      | 100 cron jobs                       | Once per day         | Per-hour (±59 min)       |
L35| | **Pro**        | 100 cron jobs                       | Once per minute      | Per-minute               |
L40| > **💡 Note:** Hobby accounts are limited to cron jobs that run **once per day**. Cron
L43| Hobby plans have two restrictions on cron jobs:
L45| 1. **Daily execution limit**: Cron jobs can only run once per day. Expressions like `0 * * * *` (per-hour) or `*/30 * * * *` (every 30 minutes) will fail deployment with the error:
L48| 2. **Timing precision**: Vercel cannot assure a timely cron job invocation. For example, a cron job configured as `0 1 * * *` (every day at 1 am) will trigger anywhere between 1:00 am and 1:59 am.
```

## 来源 6：@vercel/functions API Reference（waitUntil 的说明）

- 网址：https://vercel.com/docs/functions/functions-api-reference/vercel-functions-package
- 文件：官方文档的 Markdown 版本（在网址后加 `.md`），共 700 行

```text
L107| ### `waitUntil`
L109| **Description**: Extends the lifetime of the request handler for the lifetime of the given Promise. The `waitUntil()` method enqueues an asynchronous task to be performed during the lifecycle of the request. You can use it for anything that can be done after the response is sent, such as logging, sending analytics, or updating a cache, without blocking the response. `waitUntil()` is available in Node.js and in the [Edge Runtime](/docs/functions/runtimes/edge).
L111| Promises passed to `waitUntil()` will have the same timeout as the function itself. If the function times out, the promises will be cancelled.
L153| **Description**: Returns the shared invocation deadline for the current function invocation as a [`Date`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date) object. The deadline is the time when Vercel will terminate the invocation if it has not completed, based on the function's configured [`maxDuration`](/docs/functions/configuring-functions/duration). This includes request processing and asynchronous `waitUntil` tasks.
```

## 来源 7：Vercel Workflows（长任务方案的概述）

- 网址：https://vercel.com/docs/workflows
- 文件：官方文档的 Markdown 版本（在网址后加 `.md`），共 248 行

```text
L21| Vercel Workflows runs multi-step logic as durable code that can retry failed steps, wait for external events, and resume across crashes and deployments.
L44| - **Resumable**: Pause for minutes or months, then resume from the exact point.
L45| - **Durable**: Survive deployments and crashes with deterministic replays.
L177| Use Workflows when a job has several steps whose results must survive crashes and deployments, waits for minutes to months, or pauses until an external event or approval arrives. Use [Vercel Queues](/docs/queues) for independent jobs that each need delivery with retries, and [Vercel Schedules](/docs/schedules) to start work on a cron schedule or once at a specific time. The services work together: a schedule can [start a workflow](/docs/schedules/workflows) each time it fires, and Workflows uses Queues to dispatch its steps. Compare every option in [Background workers](/docs/background-workers).
```

## 来源 8：Workflow Pricing and Limits（Workflows 的计费与限制）

- 网址：https://vercel.com/docs/workflows/pricing
- 文件：官方文档的 Markdown 版本（在网址后加 `.md`），共 167 行

```text
L21| - **Workflow Events**: Every state transition in a workflow run is persisted as an event. See [Events](#events) for more details.
L22| - **Workflow Data Written**: The amount of data written to managed persistence for workflow state and event logs, including stream data.
L23| - **Workflow Data Retained**: The amount of data stored per month in managed persistence.
L25| Vercel bills each resource based on usage. Hobby includes monthly allowances for Workflow Events and Workflow Data Written. Workflow Data Retained is not available on Hobby, and Vercel bills Pro usage on demand.
L29| | Workflow Events | 50,000 events / month included | $0.02 per 1K events |
L30| | Workflow Data Written | 1 GB | $0.50 per GB |
L31| | Workflow Data Retained | — | $0.50 per GB-month |
L104| | Hobby      | 50,000              |
L112| A run's cost depends on how many events it records and how much data it writes and keeps. Vercel bills it as Workflow Events, Workflow Data Written, and Workflow Data Retained at the rates in the table above. The functions that execute your workflow and steps are billed at [Vercel Functions rates](/docs/functions/usage-and-pricing), and the messages that dispatch them at [Vercel Queues rates](/docs/queues/pricing). To estimate events, count three for the run itself (created, started, and completed or failed), three for each step that succeeds on its first attempt, at least one more for each retry, two for each `sleep()`, and at least two for each hook. To see how much data a finished run wrote, open it on the Workflows page in the dashboard.
L114| ### Can I use Vercel Workflows on the Hobby plan?
L116| Yes. Hobby includes a monthly allowance of Workflow Events and Workflow Data Written, listed in the table above. Workflow Data Retained isn't available on Hobby. On Pro, Vercel bills all three resources on demand at the rates in the table.
L120| No. A suspended run doesn't invoke any functions, so it uses no compute while it sleeps or waits on a hook, even for days or months. Creating and completing the sleep or hook records events, which count toward Workflow Events.
```

## 来源 9：Vercel Functions Limits（函数时长与内存限制）

- 网址：https://vercel.com/docs/functions/limitations
- 文件：官方文档的 Markdown 版本（在网址后加 `.md`），共 334 行

```text
L23| | [Maximum memory](/docs/functions/limitations#memory-size-limits)                 | Hobby: 2 GB, Pro and Ent: 4 GB                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
L24| | [Maximum duration](/docs/functions/limitations#max-duration)                     | Hobby: 300s default and maximum. Pro and Enterprise: 300s default, 800s maximum, and 1800s extended maximum Beta. See [max duration](/docs/functions/limitations#max-duration) for requirements and configuration.                                                                                                                                                                                                        |
L163| | Hobby      | 300s (5 minutes) | 300s (5 minutes) | - |
L164| | Pro        | 300s (5 minutes) | 800s | 1800s (30 minutes) Beta |
L167| > **💡 Note:** The 800 second maximum is generally available for Pro and Enterprise teams.
L271| The Hobby plan offers functions for free, within [limits](/docs/limits). The Pro plan extends these limits, and charges usage based on active CPU time and provisioned memory time for Vercel Functions.
L187| Vercel Functions have the following defaults and maximum limits:
L191| | Hobby            | 2 GB / 1 vCPU | 2 GB / 1 vCPU |
L192| | Pro / Enterprise | 2 GB / 1 vCPU | 4 GB / 2 vCPU |
```

## 来源 10：Vercel Terms of Service（服务条款）

- 网址：https://vercel.com/legal/terms
- 文件：HTML 页面，脚本去掉标签后截取「4. Hobby Plan」小节开头

```text
4. Hobby Plan We offer a free Hobby plan at our sole discretion. The Hobby plan is subject to all provisions of these Terms of Service, unless expressly stated otherwise. You shall only use the Services under a Hobby plan for your personal or non-commercial use. We may change the features, limitations, or other conditions applicable to the Hobby plan or discontinue offering the Hobby plan at any time. We reserve the right to disable or remove any Project or website deployment on the Hobby plan with or without notice at our sole discretion. We may shut down and terminate projects or deployments using the Hobby plan without notice for any reason or no reason. We may shut down affected projects or deployments on the Hobby plan in case of any delays or performance problems including, without limitation, those caused by a malicious attack on a project or deployment. 5. Teams and Projects You 
```

## 来源 11：Fair Use Guidelines（合理使用准则）网页版

- 网址：https://vercel.com/docs/limits/fair-use-guidelines
- 文件：HTML 页面，脚本去掉标签后截取「什么是合理使用、什么从来不算」两组清单

```text
rule-of-thumb for determining which projects fall within our definition of "fair use" and which do not. Examples of fair use Static sites Hybrid apps Frontend apps Single page applications Functions that query DBs or APIs Blogs, ecommerce, and marketing sites Never fair use Proxies and VPNs Media hosting for hot-linking Scrapers Crypto Mining Load Testing without authorization Penetration testing Usage guidelines As a guideline for our community, we expect most users to fall within the below ranges for each plan. These guidelines are not Pro plan entitlements; Vercel bills Pro usage through included credit and on-demand rates. We will notify you if your usage is an outlier. Vercel aims to be as permissive as possible without allowing an unreasonable burden on our infrastructure. Where possible, we'll reach out before taking action to address unreasonable usage and work with you to correc
```

## PRD 中出现相关字样的行

> 同样是机械命中：PRD 里含以下任一字样的行——Vercel、Hobby、免费档、Pro 档、Workflows、waitUntil、hkg1、ICP、snapdiff、vercel.app、node-sdk。行内只截取前 400 字符。

```text
PRD L14| > - 工作区级结论：`../CLAUDE.md`（含 `*.vercel.app` 在大陆被 DNS 污染的结论）、`../CONTEXT.md`（新版开发者中心入驻情况）、`../docs/market-ai-inventory-20261207.txt`（12 月应用市场盘点，只盘了 AI 类商品）。
PRD L20| 同日的第二次修订，起因是项目方的两点反馈和一次手册补采；项目方追问两个待确认事项的含义后补了两处（第 5、6 行），又追问能否部署在 Vercel 上，按官方文档核实后改了 Q4（第 7 行）；随后定案拆分的自动化模式和合并一起做，Q3 结案（第 8 行）；稍后又定了三件事：不再围绕作者安排工作、部署先用 Vercel 免费档、免费期不设成本预算（第 9–11 行）。
PRD L30| | 7 | **Q4 给出建议：先上 Vercel 的 Pro 档**，并写明档位、函数区域、域名、超长任务、数据库五件事 | 项目方问「不能部署到 Vercel 上吗」。上一版把常驻进程和 Serverless 并列成待比较项；按官方文档核实后，Vercel 是起步阶段更合适的选择 | 第 9 节「部署在哪里」、Q4 |
PRD L33| | 10 | **Q4 结案：部署在 Vercel，先用免费档（Hobby），后期再议 Pro。** 起草方原建议直接用 Pro 档；查到免费档的五个限制，逐条写了应对，并把「收费前升 Pro」写成硬条件 | 项目方原话「现在部署到 Vercel 的免费版就行，后期再说 Pro」 | 第 9 节「部署在哪里」、决策记录、第 8 节、第 13 节 H6、第 15 节、M0、M4、Q4 |
PRD L274| - **上线前，容量按保守值设硬限额。** 单任务行数、单账号次数、并发数三项，数值由起草方在 M0 实测后提（第 8 节）。限额的作用是不管存量多大，稳定性都兜得住，并且不撞上 Vercel 免费档的用量额度（超出额度会被暂停服务，见第 9 节）；数值不依赖对存量的估计，也不以控制成本为目的。
PRD L312| | 2026-12-11 | **部署位置** | Vercel，先用免费档（Hobby），后期再议 Pro | 项目方决定（原话「现在部署到 Vercel 的免费版就行，后期再说 Pro」）。起草方原建议直接用 Pro 档 | 免费档的五个限制和升级条件见第 9 节。其中「只限个人或非商业用途」与公司运营的商业插件有出入，已向项目方提示；开始收费前必须升 Pro |
PRD L313| | 2026-12-11 | **免费期的成本** | 不设成本预算；先免费运行几个月看实际成本，收费时再定 | 项目方决定（原话「免费期不要管成本，后续收费的时候再看，先跑几个月免费 看成本」） | 限额仍做，目的改为防滥用、保可用；每月出一张用量与成本对账。免费档的用量额度见第 9 节 |
PRD L429| - **计量**：服务端按租户精确计数，以租户标识的哈希区分，记录执行次数和记录数，并按任务记下 CPU 时间和运行时长（用来和 Vercel 的用量对账），不含表格内容。对外上报的埋点仍然只有事件类型与计数。保留期待定。
PRD L433| - **开收费的前置条件**：第 10 节的可靠性指标达标；收费渠道与平台规则核实完毕（见第 16 节 Q7）；手上有几个月的用量与成本对账（起草方建议不少于 3 个月）；Vercel 已升到 Pro 档（免费档的条款只限个人或非商业用途，见第 9 节）。
PRD L452| | 大陆可达 | 工作区既有结论：`*.vercel.app` 在大陆被 DNS 污染。Vercel 官方文档也写明在大陆没有节点，不保证可用性和性能 | 服务必须绑自定义域名，并做无代理直连验证；上线后把可达性当作主要监控项（见本节「部署在哪里」） |
PRD L456| **服务端是什么形态**（2026-12-11 项目方问询后写明）：是一个 **Node.js 接口服务**，不是 Next.js 这类带页面的 Web 应用。它只做三件事：接收多维表格自动化发来的合并请求和拆分请求（「拆分多行」的自动化模式与合并共用这个服务）；调用多维表格接口读写数据；把执行结果回执出去。插件界面是 React 打出来的静态包，运行在飞书的插件容器里，不需要服务端渲染页面。调用多维表格接口可以用官方的 Node.js SDK（`@lark-base-open/node-sdk`，npm 现行版本 1.0.1，2026-12-04 更新）。
PRD L461| 2. **Serverless 函数单次调用有时长上限。** 以 Vercel 为例，官方文档写明函数默认 300 秒，Hobby 档最长 300 秒，Pro 及以上最长 800 秒。群里有 9,000 条单次跑不完的反馈（#12100），另有 4.6 万条的合并（#12074）。上限之内可以用「先响应、后台继续跑」的方式做完（官方的 `waitUntil`；后台任务同样受这个上限约束，超时会被取消）。超过上限的任务怎么办，见下面「部署在哪里」。
PRD L463| **部署在哪里：Vercel，先用免费档（Hobby）**（2026-12-11 项目方决定，原话「现在部署到 Vercel 的免费版就行，后期再说 Pro」。起草方原建议直接用 Pro 档，项目方改为先免费、后视情况升级）。以下每条都以 Vercel 官方文档和服务条款为据：
PRD L466| - **函数区域要手动设到香港（`hkg1`）。** 新项目默认在美国东部，而合并任务要反复调用飞书接口，默认区域每次都要跨太平洋。免费档只能选一个区域，够用。
PRD L467| - **域名用 `snapdiff.app` 的子域名。** Vercel 在大陆没有节点，官方明确写明不保证大陆的可用性和性能，只说自定义域名被屏蔽的可能性较小。现有渲染服务的子域名从大陆无代理直连验证过（见 `../CLAUDE.md`），但这是实测结论，不是官方担保。
PRD L468| - **超长任务用 Vercel 的 Workflows。** 这是官方给长任务的方案：可暂停、可续跑，崩溃或重新部署后能恢复。免费档每月带 5 万个 Workflow 事件和 1 GB 写入量的额度。成熟度和具体限制还没有查透，M0 查证，并在免费档上用真实大表实测。实测不过，再考虑升 Pro 档换取更长的单次时长，或者迁到香港或内地的常驻主机（内地托管需要 ICP 备案）。
PRD L469| - **需要一个托管的小数据库。** 任务状态、计量计数、限额都要落库。免费档下 Vercel 自家的存储只有 Blob（对象存储），数据库要另选，放 M0。
PRD L471| 免费档的五个限制，以及各自的应对：
PRD L475| | 单次调用最长 300 秒 | 免费档不能调高；Pro 档可配到 800 秒 | 超过 5 分钟的任务只能靠 Workflows 或切段续跑，「调大上限」这条退路在免费档上没有 | M0 必须在免费档上实测；跑不顺就升 Pro |
PRD L477| | 定时触发一天只有一次 | 免费档的定时任务每天只能触发一次，而且不保证准时（配在 1 点的任务可能在 1:00 到 1:59 之间触发） | 卡住任务的巡检不能靠每分钟定时 | 续跑和重试改靠 Workflows 自带的等待与重试（挂起期间不占计算，但每次等待记 2 个事件），是否够用在 M0 验证 |
PRD L478| | 运行日志只保留 1 小时 | 免费档的运行日志保留 1 小时（Pro 档 1 天） | 出了问题不能回头翻平台日志 | 执行报告的元数据自己落库（见下面的数据处理清单） |
PRD L479| | 只限个人或非商业用途 | 服务条款第 4 节：Hobby 档只能用于 personal or non-commercial use，Vercel 可自行决定是否提供 | 本产品由公司运营、将来收费，严格讲不属于这一类；免费期内也可能被认定不符 | 已向项目方提示，决定权在项目方。开始收费前必须升 Pro 档（第 8 节）；账号受限时的退路是升 Pro 或迁到香港主机，已暂停的功能能否立即恢复没有核实 |
PRD L481| **什么时候升 Pro**（起草方建议，数值在 M0 实测后定）：满足任一条就升。一是月用量到了免费档额度的七成；二是有任务在 300 秒内做不完、Workflows 也跑不顺；三是开始收费。Pro 的开发者席位是每席每月 20 美元（不含税），其余按量计费。
PRD L483| **免费档的额度够不够**（粗算，待实测）：按下面的容量假设，每月约 7,200 次执行。三项额度折合到每次执行是：
PRD L487| - **Workflows 事件**：额度每月 5 万个。官方的估算是每次运行至少 3 个事件、每个步骤 3 个、每次等待 2 个，一个切得很细的长任务一次就要几十个事件。
PRD L489| 三项都可能在容量假设的量级上用完。M0 在免费档上量出单次执行的真实消耗，再定硬限额。
PRD L566| 技术栈沿用既有结论（出处：`../CONTEXT.md`）：前端 React + UIBuilder、hash 路由、i18n 中英日；拆分插件的手动模式是纯前端、零外部请求；「拆分多行」保留自动化参数模式（2026-12-11 定案），插件包本身仍不发外部请求，只生成参数，请求由服务端处理；服务端是 Node.js 接口服务（调用多维表格接口用官方的 `@lark-base-open/node-sdk`），同时承接合并的参数模式和「拆分多行」的自动化模式，形态见第 9 节；部署在 Vercel，先用免费档（2026-12-11 定案），在免费档上跑得通与否在 M0 验证。
PRD L579| | H6 | 免费档撑得过免费期 | 每月的用量与成本对账（第 8 节） | 月用量到免费档额度的七成，或服务被平台暂停：升 Pro |
PRD L586| | M0 | 技术方案与难点预研 | 授权方案、大容量表读取、托管形态、异步与回执；定稿数据处理清单、权限与身份模型、容量假设、接口兼容评估；评估能否复用作者的代码与配置语义；定拆分自动化模式的参数范围，并验证拆分规则能否写成插件和服务端共用的一份；在 Vercel 免费档上量出单次执行的 CPU 时间和运行时长，对照免费额度 |
PRD L591| | M4 | 开启收费 | 免费运行几个月之后，按积累的用量与成本对账定额度与价格；前置条件见第 8 节，其中一条是先升到 Vercel 的 Pro 档 |
PRD L604| | 免费档的限制 | 高 | 高 | 超出用量额度会被暂停，多数要等 30 天；条款只限个人或非商业用途。对策见第 9 节：服务端限额低于平台额度；用量到额度七成或任务跑不顺就升 Pro；收费前必须升 Pro |
PRD L617| | Q4 | ~~服务端部署在哪里~~ 已决定（2026-12-11） | 项目方 | — | **Vercel，先用免费档（Hobby），后期再议 Pro。** 起草方原建议直接用 Pro 档。函数区域设香港、域名用 `snapdiff.app` 子域名、超长任务用 Workflows、数据库另选，四件事不变。已知短板：Vercel 不保证大陆可达性。免费档的五个限制和升级条件见第 9 节「部署在哪里」。保留编号只为引用方便 |
```

---

合计：官方文档摘录 66 处；PRD 相关行 32 行。

## npm：官方 Node.js SDK 的版本信息

- 查询命令：`npm view @lark-base-open/node-sdk name version time.modified`，执行于 2026-12-11

```text
name = '@lark-base-open/node-sdk'
version = '1.0.1'
time.modified = '2026-12-04T02:56:52.423Z'
```

## 所在工作区的现状说明（PRD 引用的 `../CLAUDE.md`、`../CONTEXT.md` 与现有渲染服务）

- 这些是 PRD 所在仓库里的文件原文摘录，由脚本按键词整行摘出，未改写。PRD 用相对路径 `../CLAUDE.md`、`../CONTEXT.md` 引用它们；本工作区没有放原文件。

### `feishu_table/CLAUDE.md` 中提到大陆可达性的那一句

```text
**大陆可达性**：`*.vercel.app` 被墙（DNS 污染，2026-10-14 客户反馈实测）
```

### `feishu_table/CONTEXT.md` 中含 hash、i18n、UIBuilder、相对路径 的行

```text
L90| - i18n 必须中/英/日三语（官方提供翻译工具）
L91| - hash 路由，禁止 history 路由
L92| - 打包产物相对路径（vite base:'./'），package.json 设 output:"dist"
```

### 现有渲染服务 `feishu_table/qr-render-api` 的目录与依赖

```text
顶层条目：.env.local、.gitignore、.vercel、README.md、api、dev-server.ts、lib、node_modules、package-lock.json、package.json、tsconfig.json
api/ 目录下的文件：code.ts
vercel.json 是否存在：False
package.json 的 dependencies：{"bwip-js": "4.11.4", "qrcode": "1.5.4"}
package.json 的 devDependencies：{"@types/node": "^18.0.0", "@types/qrcode": "^1.5.0", "@vercel/node": "^3.0.0", "typescript": "^4.9.5", "vite-node": "^1.6.1", "vitest": "^1.6.1"}
```

## 乙、PRD v2.4 新增事实的原文摘录（原文件全文）

# PRD v2.4 新增外部事实的原文摘录

> 用途：PRD v2.4 把部署改定为 Vercel 的 Pro 档之后，新写进去的几条说法（平台费的构成、每月用量额度、支出管理能做什么、不能做什么）要有原文可核。
> 做法与第二轮评审用的 `2026-12-11-review-prd-v2.2-external-facts.md` 相同：脚本机械摘录，按关键词从官方文档原文里**整行**摘出命中行，`L行号|` 之后是原文，未改写、未翻译。
> 抓取时间：2026-12-11 17:40 前后。来源是官方文档的 Markdown 版本（网址后加 `.md`）。过长的行截断到 900 字符并注明。
> Workflows 在 Pro 档的单价（事件每千个 0.02 美元、写入每 GB 0.50 美元、留存每 GB·月 0.50 美元）已在上述第二轮的摘录文件「来源 8」里，这里不重复。
> 没有被关键词命中的内容不代表文档里没有；需要上下文时以网址为准。

## 来源 1：Vercel Pro Plan（Pro 档的计费方式：平台费、席位、每月用量额度）

- 网址：https://vercel.com/docs/plans/pro-plan
- 页面标注的最后更新：2026-09-15；抓取于 2026-12-11；共 180 行；抓取内容的 sha256 前 16 位 `407981cf0919c159`

```text
L26| - **[Credit-based billing](#monthly-credit)**: Pro includes monthly credit that can be used flexibly across [usage dimensions](/docs/pricing#managed-infrastructure-billable-resources)
L47| You can use your monthly credit across all infrastructure resources. Once you have used your monthly credit, Vercel bills additional usage on-demand.
L49| The monthly credit applies to all [managed infrastructure billable resources](/docs/pricing#managed-infrastructure-billable-resources) from the first unit you use.
L53| - **Monthly credit**: Every Pro plan has $20 in monthly credit.
L62| You will receive automatic notifications when your usage has reached 75% of your monthly credit. Once you exceed the monthly credit, Vercel switches your team to on-demand usage and you will receive daily and weekly summary emails of your usage.
L64| You can also set up alerts and automatic actions when your account hits a certain spend threshold as described in the [spend management documentation](/docs/spend-management). This can be useful to manage your spend amount once you have used your included credit.
L66| > **💡 Note:** By default, Vercel enables spend management notifications for new customers at
L67| > a spend amount of $200 per billing cycle.
L71| The Pro plan is billed monthly based on the number of deploying team seats, paid add-ons, and any on-demand usage during the billing period. Each product has its own pricing structure, and includes both included resources and extra usage charges. The [platform fee](#platform-fee) is a fixed monthly fee that includes $20 in usage credit.
L75| - $20/month Pro platform fee
L76|   - 1 deploying team seat included
L77|   - $20/month in usage credit
L87| - Additional paid seats ([Owner](/docs/rbac/access-roles#owner-role) or [Member](/docs/rbac/access-roles#member-role) roles) for $20/month each
L90| Your team can also gain a paid seat without an invitation. With [Auto Approval](/docs/accounts#auto-approval) on, Vercel adds a commit author to your team as a [Developer](/docs/rbac/access-roles#developer-role) seat with no confirmation step. Each Developer seat costs $20/month. This happens when the commit author:
L110| - Seats with [Owner](/docs/rbac/access-roles#owner-role) or [Member](/docs/rbac/access-roles#member-role) roles: $20/month each
L120| - **[Password Protection](/docs/deployment-protection/methods-to-protect-deployments/password-protection)**: $20 per month per protected project
```

## 来源 2：Vercel Spend Management（支出管理：预算、通知、暂停生产部署）

- 网址：https://vercel.com/docs/spend-management
- 页面标注的最后更新：2026-09-18；抓取于 2026-12-11；共 250 行；抓取内容的 sha256 前 16 位 `075f832ccd329968`

```text
L19| > Spend Management is available on Enterprise and Pro plans (Enterprise teams require the Flexible Commitment plan)
L27| - [Pause production deployments](/docs/spend-management#pausing-projects), for team and project budgets
L29|   > **💡 Note:** Setting a budget does not stop usage on its own. To stop incurring
L34| Spend Management is available at no additional cost to [Pro](/docs/plans/pro-plan) teams and to [Enterprise](/docs/plans/enterprise) teams on the [Flexible Commitment](/docs/pricing/flex-commit) plan.
L36| Each budget is an amount in USD per billing cycle.
L44| - **Pro**: metered usage that goes beyond your Pro plan [monthly credit](/docs/plans/pro-plan#monthly-credit)
L54| | Project      | Metered usage of one project. On Pro, this is usage before the [monthly credit](/docs/plans/pro-plan#monthly-credit)                                                                                                                                   | That project              |
L55| | Product      | Metered usage of one product across the team, such as Fast Data Transfer. On Pro, this is usage before the [monthly credit](/docs/plans/pro-plan#monthly-credit) | No                        |
L60| On Pro, a team budget only counts usage beyond the monthly credit, while project and product budgets count all of their usage, including usage the credit covers. A project or product budget can therefore be reached before the team budget counts any spend.
L64| Vercel checks your metered resource usage often to determine if your spend is approaching or has exceeded a budget amount. This check happens every few minutes.
L95| When you create a budget, Vercel automatically enables web and email notifications for it. These get triggered when spend reaches **50%, 75%, and 100%** of the budget. You can also receive [SMS notifications](/docs/spend-management#sms-notifications) when spend reaches **100%** of a budget. To manage your notifications:
L122| Team and project budgets can automatically pause production deployments when the budget is reached. A team budget pauses every project on the team, and a project budget pauses only that project. Product and organization budgets can't pause deployments. While paused, your production deployments stop serving traffic: your websites, APIs, and functions are unavailable to visitors until you resume each project.
L125| 2. Turn on **Pause production deployments** (**Pause production** for a project budget) and follow the prompts to confirm
L128| On Pro, a project budget counts usage before the [monthly credit](/docs/plans/pro-plan#monthly-credit), so it can pause a project while the credit still covers that project's usage.
L130| > **💡 Note:** Pausing is not instantaneous. Because Vercel [checks your spend](#how-vercel-checks-your-spend-amount) every few minutes, projects can keep serving traffic and accruing usage for several minutes after your spend reaches the budget amount.
L132| Pausing does not stop [AI Gateway](/docs/ai-gateway) API key usage or v0 usage billed to your team. AI Gateway spend can be managed with [AI Gateway budgets](/docs/ai-gateway/observability-and-spend/budgets). Stored resources are not deleted, so any storage-related charges will continue to be billed to your team, including:
L140| When visitors access your production deployment while it is paused, they will see a [503 DEPLOYMENT\_PAUSED error](/docs/errors/deployment_paused).
L166| Sent when spend reaches 50%, 75%, and 100% of a budget. For budgets created before September 2025, this is only sent at 100%. If spend continues past the budget, Vercel also sends this event each time the spend crosses another 100% of the budget, from 200% up to 1,000%. For these events, `thresholdPercent` is greater than 100.
```


## 丙、npm：官方 Node.js SDK 的版本信息

- 查询命令：`npm view @lark-base-open/node-sdk name version time.modified`，执行于 2026-12-11

```text
name = '@lark-base-open/node-sdk'
version = '1.0.1'
time.modified = '2026-12-04T02:56:52.423Z'
```

## 丁、所在工作区的现状（PRD 引用的 `../CLAUDE.md`、`../CONTEXT.md` 与现有渲染服务）

- 这些是 PRD 所在仓库里的文件原文摘录，由脚本按键词整行摘出，未改写。PRD 用相对路径 `../CLAUDE.md`、`../CONTEXT.md` 引用它们；本工作区没有放原文件。

### `feishu_table/CLAUDE.md` 的首部与提到大陆可达性、拆分套件域名的句子

```text
L1| # 飞书多维表格·二维码活码字段捷径
L3| 产品形态: C端
L4| 项目阶段: 0→1（2026-09-01 方向切换自 PDF 工具箱，历史见 CONTEXT.md）
L6| > 分目录看产品形态（2026-12-11）：上面的「C端」只管本文件写的二维码等字段捷径。子目录 `feishu_split_merge/`（合并 ↔ 拆分套件）是 **B端**，项目方确认，有自己的 [CLAUDE.md](feishu_split_merge/CLAUDE.md)，在那个目录里干活时以它为准。
L37| - **大陆可达性**：`*.vercel.app` 被墙（DNS 污染，2026-10-14 客户反馈实测）——发给客户/填审核表单的链接统一用 `snapdiff.app` 子域名（print_dock=`print-dock.snapdiff.app`、qr-render-api=`qr.snapdiff.app` 均已绑并验证直连 200；wm-render-api=`wm.snapdiff.app`；split_merge 原定 `split-merge.snapdiff.app`，2026-12-11 起改用公司名下可在内地备案的域名，具体待定，见 feishu_split_merge/PRD.md 的 Q17），Vercel 绑定后照抄面板显示的**项目专属 CNAME**（统一 `8b5fe152724480f1.vercel-dns-017.com`，非 cname.vercel-dns.com），发链接前断代理直连验证；上架后生产为飞书官方托管，vercel 仅开发/审核通道，字段捷径不受影响
```

### `feishu_table/CONTEXT.md` 中含 hash、i18n、UIBuilder、相对路径 的行

```text
L90| - i18n 必须中/英/日三语（官方提供翻译工具）
L91| - hash 路由，禁止 history 路由
L92| - 打包产物相对路径（vite base:'./'），package.json 设 output:"dist"
```

### 现有渲染服务 `feishu_table/qr-render-api` 的目录与依赖

```text
顶层条目：.env.local、.gitignore、.vercel、README.md、api、dev-server.ts、lib、node_modules、package-lock.json、package.json、tsconfig.json
api/ 目录下的文件：code.ts
vercel.json 是否存在：False
package.json 的 dependencies：{"bwip-js": "4.11.4", "qrcode": "1.5.4"}
package.json 的 devDependencies：{"@types/node": "^18.0.0", "@types/qrcode": "^1.5.0", "@vercel/node": "^3.0.0", "typescript": "^4.9.5", "vite-node": "^1.6.1", "vitest": "^1.6.1"}
```

---

# 戊、PRD v2.5 新增事实的原文摘录（原文件全文）

> 用途：PRD v2.5 的第 9 节「什么时候切 Pro」写了几条此前没有写过的说法，这里给它们留下原文可核的依据：
> ① 档位是按团队算的，升级时选一个团队或者新建团队；② 开着「自动加入」时，往连了 Vercel 的私有仓库提交过代码、并且关联了 Vercel 账号的人，会被自动加成付费的开发者席位，不需要任何人确认；③ 支出管理的预算到达阈值时可以触发 webhook，暂停之后要逐个项目手动恢复；④ 从免费档升到 Pro 档的操作步骤；⑤ Pro 档的标价不含税。
> 其中 ② 的后果和 ③，是第三轮评审指出起草方漏读之后才写进 PRD 的（PRD「第三轮评审回填记录」P0-2 一行）。
> 做法与 `2026-12-11-prd-v2.4-external-facts.md` 相同：脚本机械摘录，`L行号|` 之后是官方文档原文的整行，未改写、未翻译；超过 900 字符的行截断并注明。
> 来源是官方文档的 Markdown 版本（网址后加 `.md`）。支出管理文档里团队级暂停会停掉团队里的所有项目、项目级预算算的是含每月额度在内的全部用量这两条，原文已经在 `2026-12-11-prd-v2.4-external-facts.md` 的来源 2 里（L60、L122、L128），这里不重复。
> 没有被行号范围或关键词命中的内容不代表文档里没有；需要上下文时以网址为准。

### 来源 1：Vercel Account Management（团队与计划的关系、自动加入与手动审批）

- 网址：https://vercel.com/docs/accounts
- 页面标注的最后更新：2026-09-21；抓取于 2026-12-11 18:19 前后；共 412 行；抓取内容的 sha256 前 16 位 `4333acb63335812f`
- 摘录方式：按行号范围 L87–L89、L139–L141、L198、L257–L265、L285、L294；共 18 行

~~~text
L87| Your Hobby team on Vercel can have only one login connection per third-party service. For example, you can only log into your Hobby team with a single GitHub account.
L88| 
L89| For multiple logins from the same service, create a new Vercel Hobby team.
L139| 4. Depending on the types of team plans that you have already created, you'll be able to select a team plan option:
L140| 
L141| ![Selecting a team plan.](https://7nyt0uhk7sse4zvn.public.blob.vercel-storage.com/docs-assets/static/docs/concepts/teams/new-team-light.png)
L198| You can join a Vercel team through an invitation from a [team owner](/docs/rbac/access-roles#owner-role), automatic addition by a team's [identity provider](/docs/saml), or by pushing a commit to a private Git repository owned by the team. If you have a Vercel account linked to your Git provider, and the team has enabled **Auto Approval**, you'll be automatically added to the team. If the team has enabled **Manual Approval**, a [team Owner](/docs/rbac/access-roles/team-level-roles) must approve your membership first.
L257| There are two approval modes: **Auto Approval** and **Manual Approval**. Both modes are available on [Pro](/docs/plans/pro-plan) and [Enterprise](/docs/plans/enterprise) teams.
L258| 
L259| ### Auto approval
L260| 
L261| When a commit author has a Vercel account linked to their Git provider, Vercel automatically adds them to your team with the [Developer role](/docs/rbac/access-roles#developer-role). Their deployment then continues immediately.
L262| 
L263| On the [Pro](/docs/plans/pro-plan) and [Enterprise](/docs/plans/enterprise) plans, the Developer role is a paid seat. With **Auto Approval** enabled, anyone who pushes a commit to a private repository connected to one of your team's projects, and has a Vercel account linked to their Git provider, is added to your team as a billed Developer seat with no confirmation step. If you want to decide who becomes a paid member of your team, use [Manual approval](#manual-approval) instead.
L264| 
L265| Team owners receive a notification when a new member is added through auto approval.
L285| - **Auto approval**: Vercel sends a notification when a new member is automatically added to the team.
L294| - **Auto Approval**: a new Developer seat is added, and billed, as soon as an eligible commit author is automatically added to your team.
~~~

### 来源 2：Vercel Spend Management（预算到达时触发 webhook）

- 网址：https://vercel.com/docs/spend-management
- 页面标注的最后更新：2026-09-18；抓取于 2026-12-11 17:40 前后；共 250 行；抓取内容的 sha256 前 16 位 `075f832ccd329968`
- 摘录方式：按行号范围 L144–L146，另加关键词 `/webhook/i` 命中整行；共 19 行

~~~text
L3| description: Set budgets for your team, projects, products, or organization, and get notified, trigger a webhook, or pause deployments when spend reaches them.
L26| - [Trigger a webhook](/docs/spend-management#configuring-a-webhook)
L66| Because these checks are not continuous, notifications, webhooks, and project pausing can trigger several minutes after your spend reaches the budget amount. Plan for this delay if you are relying on Spend Management to cap usage, and consider setting your budget amount below the absolute maximum you are willing to spend.
L74| 5. Choose what happens when the budget is reached: [pause production deployments](#pausing-projects) or [trigger a webhook URL](#configuring-a-webhook). [Notifications](#managing-alert-threshold-notifications) are on for every budget
L85| vercel billing budgets set --amount 200 --pause --webhook https://example.com/spend
L91| `vercel billing budgets` lists every budget, and `inspect` shows this cycle's spend against one. `set` creates or updates a budget, and `remove` deletes it. They act on the team's budget unless you pass `--project`, `--product`, or `--organization`. `--pause` pauses production deployments when the budget is reached, and `--webhook` triggers an HTTPS POST at spend thresholds. `alerts` lists the alert history. For the full reference, see [`vercel billing budgets`](/docs/cli/budgets).
L144| Projects need to be resumed on an individual basis, either [through the dashboard](/docs/projects/managing-projects#resuming-a-project), with **Resume Project** in the project budget's menu on the Spend Management page, or with the [Vercel REST API](/docs/rest-api/projects/unpause-a-project).
L145| 
L146| Projects won't automatically unpause if you increase the budget amount, so you must resume each project manually. When you raise a paused project's budget above its current spend on the Spend Management page, the page offers to resume the project.
L148| ## Configuring a webhook
L150| You can configure a webhook URL to trigger events such as serving a static version of your site, [pausing a project](/docs/projects/managing-projects#pausing-a-project), or sending a Slack notification.
L152| Each budget has its own webhook URL. Vercel sends an [HTTPS POST request](#webhook-payload) to it [when spend reaches one of the budget's thresholds](#spend-amount), and the payload says which budget it's for.
L154| To configure a webhook for spend management:
L157| 2. Enter the webhook URL for the endpoint that will receive a POST request. To be accessible, make sure your endpoints are public
L158| 3. Secure your webhooks by checking the [`x-vercel-signature`](/docs/headers/request-headers#x-vercel-signature) request header. The header contains an HMAC-SHA1 hash of the request body, created with the secret that Vercel shows when you first save your webhook. To learn more, see the [securing webhooks](/docs/webhooks/webhooks-api#securing-webhooks) documentation
L160| ### Webhook payload
L162| The webhook URL receives an HTTP POST request with the following JSON payload for each event:
L179| Vercel sends these parameters inside the `payload` object of the request body. The request body uses the same format as other [webhook payloads](/docs/webhooks/webhooks-api#payload), and the event type is `budget.reached`:
L181| ```json filename="webhook-payload.json"
~~~

### 来源 3：Vercel Hobby Plan（从免费档升到 Pro 的操作步骤）

- 网址：https://vercel.com/docs/plans/hobby
- 页面标注的最后更新：2026-11-12；抓取于 2026-12-11 18:19 前后；共 137 行；抓取内容的 sha256 前 16 位 `c8b14a9b462ad310`
- 摘录方式：按行号范围 L91–L98；共 8 行

~~~text
L91| To upgrade from a Hobby plan:
L92| 
L93| 1. Go to your [dashboard](/dashboard). If you're upgrading a team, make sure to select the team you want to upgrade
L94| 2. Open **Settings** in the sidebar and select [**Billing**](https://vercel.com/d?to=%2F%5Bteam%5D%2F%7E%2Fsettings%2Fbilling\&title=Go+to+Billing)
L95| 3. Under **Plan**, if your team is eligible for an upgrade, you can click the **Upgrade** button. Or, you may need to create or select a team to upgrade. In that case, you can click **Create a Team** or **Upgrade a Team**
L96| 4. Optionally, add team members. Developer seats cost **$20 per user / month**, while Viewer seats are free
L97| 5. Enter your card details
L98| 6. Click **Confirm and Upgrade**
~~~

### 来源 4：Vercel Pro Plan（标价不含税）

- 网址：https://vercel.com/docs/plans/pro-plan
- 页面标注的最后更新：2026-09-15；抓取于 2026-12-11 17:40 前后；共 180 行；抓取内容的 sha256 前 16 位 `407981cf0919c159`
- 摘录方式：按行号范围 L21；共 1 行

~~~text
L21| > **💡 Note:** All prices shown are in USD and exclude value-added tax (VAT), goods and services tax (GST), and other applicable taxes. Taxes are calculated based on your billing address and added to your invoice where required by law. [Learn more about taxes](/docs/pricing/taxes).
~~~

---

# 己、PRD v2.6 新增事实的原文摘录（原文件全文）

> 用途：PRD v2.6 新写进去两条与 Vercel 有关的说法，这里给它们留下原文可核的依据：
> ① 档位和免费额度是按团队算的：免费档的团队超出用量额度会被暂停，暂停期间团队里全部的部署（新的和已有的）都停掉，而且不会自己恢复。据此起草方建议给本产品单独建一个 Vercel 团队，免得连累同一团队里的其他服务（PRD 第 9 节「部署在哪里」、第 15 节）。
> ② 按官方单价折算成本时用的香港区域价格：CPU 每小时 0.176 美元，内存每 GB·小时 0.0146 美元，调用每百万次 0.60 美元（PRD 第 9 节「免费档的额度够不够」）。
> 做法与 `2026-12-11-prd-v2.4-external-facts.md`、`2026-12-11-prd-v2.5-external-facts.md` 相同：脚本机械摘录，`L行号|` 之后是官方文档原文的整行，未改写、未翻译；超过 900 字符的行截断并注明。来源是官方文档的 Markdown 版本（网址后加 `.md`）。
> 「可以新建一个免费档的团队」的原文在 `2026-12-11-prd-v2.5-external-facts.md` 的来源 1（L87–L89），这里不重复。
> 没有被行号范围命中的内容不代表文档里没有；需要上下文时以网址为准。

### 来源 1：Vercel Fluid compute pricing（函数的额度、单价，以及免费档团队超额后被暂停的后果）

- 网址：https://vercel.com/docs/functions/usage-and-pricing
- 页面标注的最后更新：2026-06-16；抓取于 2026-12-11 19:25 前后；共 168 行；抓取内容的 sha256 前 16 位 `c860f88f3700115c`
- 摘录方式：按行号范围 L19、L21–L28、L63、L75、L108–L114、L119–L127；共 27 行

~~~text
L19| Vercel prices Functions on fluid compute based on your plan and resource usage. Hobby includes monthly allowances for Active CPU, Provisioned Memory, and Invocations. Vercel bills Pro usage on demand, and your monthly Pro usage credit can offset those charges:
L21| | Resource | Hobby | Pro |
L22| | --- | --- | --- |
L23| | **Active CPU** | 4 hours included | N/A |
L24| | *On-demand Active CPU* | - | Costs vary by region |
L25| | **Provisioned Memory** | 360 GB-hrs included | N/A |
L26| | *On-demand Provisioned Memory* | - | Costs vary by region |
L27| | **Invocations** | 1 million included | N/A |
L28| | *On-demand Invocations* | - | N/A |
L63| For example: If your function receives 1.5 million requests on a Pro plan, Vercel bills those invocations at $0.60 per million, subject to your monthly Pro usage credit.
L75| | Hong Kong (hkg1) | $0.176 | $0.0146 |
L108| ## What happens when a Hobby team exceeds its fluid compute allowance
L109| 
L110| Exceeding the usage limits of your plan is one cause of a paused deployment. A paused production deployment stops serving traffic, and visitors see a `503 DEPLOYMENT_PAUSED` error. For the other causes and how to resolve each one, see [Why has my account or deployment been paused?](/kb/guide/why-is-my-account-deployment-blocked).
L111| 
L112| In most cases, a Hobby team that exceeds its usage limits must wait until 30 days have passed before it can use fluid compute again, as described in [Hobby billing cycle](/docs/plans/hobby#hobby-billing-cycle). A paused Hobby team doesn't resume on its own when that period ends.
L113| 
L114| When your [Hobby team](/docs/plans/hobby) is set to **paused**, it remains in this state indefinitely unless you take action. This means **all** new and existing [deployments](/docs/deployments) will be paused.
L119| To unpause your account, you have two main options:
L120| 
L121| - **Contact Support**: You can reach out to our [support team](/help) to discuss the reason for the pause and potential resolutions
L122| - **Transfer to a Pro team**:
L123|   If your Hobby team is paused, you won't have the option to initiate a [Pro trial](/docs/plans/pro-plan/trials). Instead, you can set up a Pro team:
L124|   1. [Create a Pro team account](/docs/accounts#creating-a-team)
L125|   2. Add a valid credit card to this account. Open **Settings** in the sidebar, then select [**Billing**](https://vercel.com/d?to=%2F%5Bteam%5D%2F%7E%2Fsettings%2Fbilling\&title=Go+to+Billing) and **Payment Method**
L126| 
L127| Once set up, a transfer modal will appear, prompting you to [transfer your previous Hobby projects](/docs/projects/transferring-projects) to this new team. After transferring, you can continue with your projects as usual.
~~~

---

# 庚、所在工作区现状的补充摘录（2026-12-14 重新摘录）

上面「丁」是此前摘的。之后上一级目录的 CLAUDE.md 改过一处（合并拆分产品的域名说明），这里按关键词重新摘录，以这里为准。

- 来源文件：CLAUDE.md；共 44 行；sha256 前 16 位 `b4aeaede581790e6`；按关键词 `/snapdiff\.app|vercel\.app/` 命中整行，共 3 行

~~~text
L10| 飞书多维表格 FaaS 字段捷径三件套：①二维码·条形码活码生成器（feishu_qr_shortcut）②附件条码识别器（feishu_qr_scan_shortcut）③图片批量水印（feishu_img_watermark_shortcut）。写图片的两个捷径走「渲染 URL 直链」架构（官方 faas.md「返回附件字段」标准姿势）：沙箱零凭据零上传，图片由自有渲染服务即时生成——`qr.snapdiff.app`（qr-render-api）/ `wm.snapdiff.app`（wm-render-api），内容瞬时处理不落盘；识别捷径走附件 tmp_url 签名直链直拉（无凭据）。背景与已验证结论见 [CONTEXT.md](CONTEXT.md)，产品定义见 [PRD.md](PRD.md)。
L33| - **附件输出 = 渲染 URL 直链**（v4/v5，官方 faas.md「返回附件字段」标准姿势）：写图片的捷径 execute 校验后拼 `https://qr.snapdiff.app/api/code` / `https://wm.snapdiff.app/api/watermark` 直链返回 `attachment/url`，飞书平台服务端拉取转存为真附件；源图经附件自带 tmp_url 签名直链传给渲染服务（匿名可 GET）。**勿加回 authorizations/上传闭环**（v3 凭据注入架构 2026-10-15 废弃：配置面板被迫出现「关联账号+粘贴表格链接」两步，且 feishu_user 授权在个人开发者模式下关联失败，根因未查）
L37| - **大陆可达性**：`*.vercel.app` 被墙（DNS 污染，2026-10-14 客户反馈实测）——发给客户/填审核表单的链接统一用 `snapdiff.app` 子域名（print_dock=`print-dock.snapdiff.app`、qr-render-api=`qr.snapdiff.app` 均已绑并验证直连 200；wm-render-api=`wm.snapdiff.app`；split_merge 拟用 `split-merge.snapdiff.app`，2026-12-11 项目方确认沿用，见 feishu_split_merge/PRD.md 的 Q17；2026-12-14 经 M0-04 查实 Vercel 每账号限 1 个 Hobby 团队后，项目方拍板直接在现有 Hobby 团队下新建项目、以硬限额与 50%/70% 自动告警管控同团队连带暂停风险，见其 PRD 第 9 节与 Q28），Vercel 绑定后照抄面板显示的**项目专属 CNAME**（统一 `8b5fe152724480f1.vercel-dns-017.com`，非 cname.vercel-dns.com），发链接前断代理直连验证；上架后生产为飞书官方托管，vercel 仅开发/审核通道，字段捷径不受影响
~~~

- 来源文件：CONTEXT.md；共 108 行；sha256 前 16 位 `c5dbe687ded4cee0`；按关键词 `/认证通过|入驻已完成/` 命中整行，共 1 行

~~~text
L15| - **新版开发者中心 = 唯一发布/更新通道（2026-11-17 核实官方迁移文档）**：**入驻已完成**（企业主体：成都墨久宇科技有限公司，**2026-11-17 认证通过**；此前全部发布走老表单渠道、挂在个人飞书账号下）。官方流程文档：迁移说明 https://bytedance.larkoffice.com/wiki/E9JawjBhXiHMcKkubEpcmdOjnfe 、入驻指南 https://feishu.feishu.cn/wiki/D0KLw4vNhiSgiSkylqQcMUDTngb 。**要点**：①后台入口 `feishu.feishu.cn/base/developer`（多维表格首页 → 右上角头像 → 开发者中心），菜单=商品管理/订单管理/开发者信息（入驻信息+开户信息）；②**更新存量插件**=商品列表 → 编辑 → 重新上传插件代码包（zip/json）→ 可顺带改名称/配图 → 发布；③**首次上架**=创建商品 → 类型选「插件」→ 选对应插件类型 → 按提示上传；④审核分级：**个人可见=系统自动过审即时上架（30 分钟内部署）、企业可见=企业「多维表格管理员」审批（审批入口飞书审批，角色取法：多维表格管理员→工作台管理员→超级管理员，取前五）、公开可见=平台审核**；官方建议公开发布前先发个人可见版测试；⑤平台分批迁移存量插件：插件 ID/基本信息/包不变、用户无感知、不下架；未完成入驻则迁移卡住（正是此前无法更新的原因，现已解除）；⑥开发者显示名称在「开发者中心 - 入驻信息 - 应用市场展示信息」设置（租户管理员操作），**已发布插件需再次 修改-发布 才刷新显示名**；⑦付费插件才需「开户信息」；⑧发布报错看「多维表格插件 - 上架报错排查指南」。**迁移落地（2026-11-20）**：飞书工作人员人工把插件和字段捷径迁入了企业开发者中心（跨身份问题官方侧解决）。已核实二维码 listing 编辑页 `wcnf30iu3pin.feishu.cn/base/developer/app/7710126773094272241`：类型=插件/字段捷径（FaaS）、代码包 1575.zip（迁移时线上包）、发布范围锁死「公开」（个人/企业可见灰置——**没法先发个人可见测试**）、三语名称/一句话介绍/详情介绍+图标+封面图+2 个演示视频+联系开发者（applink 群）+付费模式=免费均已带过来；一次性/按周期付费灰置（未开户所致，免费不影响）。**编辑页新增 6 个必填空缺**：①场景（下拉）②帮助文档（链接）③插件模板（5-10 行示例数据的演示多维表格，分享开「互联网获得链接可访问」）④用户协议（官方模板可改）⑤隐私协议 ⑥合规自检清单（参考官方「多维表格应用 & 插件上线及自检清单」）；选填：分类/客服电话/客服邮箱。**两步发布法**：第一次发布只补 metadata 不动代码包（验证新审核管道）→ 过审后第二次发布换 v5 包（换包前先用调试助手/单独个人可见 listing 真表验证 v5，规避 10-19「删凭证声明被判破坏性变更」同类拒绝）。水印/识别/压缩 listing 各自同样补这 6 项（帮助文档/协议/合规清单可复用，模板表各建各的）。**沿用决策（2026-11-17 定）**：三捷径新包一律走「编辑已有 listing 更新」，不重新首发（老用户在旧包上，重发=弃他们于坏版本）
~~~
