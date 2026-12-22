# 门控 3 独立评审处置表（2026-12-22，Gemini xhigh 单次调用，29,223 字节报告）

- 送审材料：146,939 字节（spec 全文×2 + 后端/site 全源码 + 关键集成测试 + 机器事实源）；头部「禁用一切工具」
- 报告：6 P0 / 11 P1 / 5 P2；逐条回查代码核实，分「成立 / 部分成立 / 不成立」
- 修复提交：见分支 b 系列后续提交；修复后须清零复核（只送改动）

## P0（6/6 成立，全部修复）

| # | 判定 | 修法落点 |
|---|---|---|
| P0-1 全局冷却 min(ts)+30min 可被旧锚点+快速失败瘫痪（评审攻击场景回查成立：n≥20 且 earliest 为 31min 前锚点 → retry≤0 放行爆破）；集成测试把漏洞固化 | 成立 | login-guard 改 `max(ts) AS latest`，`latest+30min>now` 才锁，retry 由 SQL 侧 `EXTRACT(EPOCH ...)` 计算；测试改为「19 当前+1 条 31min 前→仍 423」「全部回拨→200」「DELETE 后立即 200（应急解锁）」 |
| P0-2 date_trunc 产出无时区 timestamp，Vercel TZ=UTC 下小时桶漂移 8h（本机 Asia/Shanghai 假绿；runCleanup 有正确先例佐证系遗漏） | 成立（代码语义判定；线上无事件未直接观测） | queryCurves hour/day 两处补第二次 `AT TIME ZONE 'Asia/Shanghai'` 转回 timestamptz；测试断言 bucket epoch 与 now 差 <1h |
| P0-3 幂等重试（touched=0）被 track 误判 429 daily_limit_reached | 成立 | recordEvent 返回 `{ rateLimited, n }`；track 仅 rateLimited 返 429，未超限幂等重试返 200 ok；补 HTTP 层重放用例 |
| P0-4 api/track 按 env 切库——生产冒烟（test 令牌）必 500；prod/test 应同库按 env 列分桶 | 成立（批次 A 设计混淆：集成测试库 ≠ 生产 test 桶） | createTrackHandler(sql) 工厂 + 默认惰性 getProdSql()（try/catch → 503）；集成注入测试库；补 prod 令牌 HTTP 端到端用例 |
| P0-5 锁定按客户端 username 计数落库（违反 spec「固定管理员账号」；密码误填用户名框会明文落库 24h；无长度上限） | 成立 | login.ts 统一以 `USAGE_ADMIN_USER` 为 account 维度；username/password ≤200 字符超限 400；测试同步改 |
| P0-6 SESSION_SECRET 未启动校验——缺失时登录成功但永远 401（静默死循环） | 成立 | credentialsReady 加 SESSION_SECRET 非空且 ≥32 字符 → 503；补缺失/短密钥用例 |

## P1（9 成立 / 2 部分成立）

| # | 判定 | 处置 |
|---|---|---|
| P1-1 logout 无 Origin 校验（spec 明文要求登录/登出都校验） | 成立 | originAllowed 抽 lib/origin.ts 共用；logout 加校验+测试 |
| P1-2 令牌遍历含 origin 线（误配才触发）；test 令牌参与逗号拆分 | 成立（防御性） | channel 只遍历 `channel==='server'` 线；test 整值 trim 不拆分 |
| P1-3 浏览器通道 `"subject_hash": null` 逃逸「出现即拒」 | 成立 | ingest 前置 `Object.hasOwn(input,'subject_hash')` 即拒（origin 通道）；补 null 用例 |
| P1-4 2KB 检查可绕过（bodyParser config 为 Next.js 专属；stringify 测长非原始字节）；损坏 JSON 未捕获 500 | 部分成立（绕过面=大 payload 消耗；损坏 JSON 500 真） | content-length 头预检查短路 413；body 读取 try/catch → 400 |
| P1-5 `in` 操作符原型链绕过（stats line 校验、ingest 线/params 查找） | 成立 | 统一 Object.hasOwn |
| P1-6 周视图缺失（spec「周视图由日桶在前端聚合」SHALL） | 成立 | fill.ts 周聚合（上海周一始）+ 30/90 天「日/周」切换 + CSV 同粒度 |
| P1-7 后端滚动窗口横跨 8 个上海日历日 vs 前端 7 日桶——首日残缺桶丢弃致瓦片与分布/主体口径分裂 | 成立 | 三查询起点对齐上海日界（day: 今天-(days-1)；hour: 最近 24 整点） |
| P1-8 加载/故障态 vol 画全 0 平线（原 P3 观感项升级） | 成立 | current=null 时序列为空 → LineChart 空态 |
| P1-9 触顶文案把 counters.n（含超限与重复）说成「已落库」；401 不登出困住管理员 | 成立 | 文案改「今日写入计数 N（含超限与重复尝试）」；stats 捕获 401/403 → onLogout() |
| P1-10 XFF 首段可伪造；检查-写入 TOCTOU；双时钟 | 部分成立（OQ ⑫ 正是实施期核实项） | ipHashOf 改取 XFF **末段**（Vercel 追加真实 IP）；retry 移 SQL 侧；TOCTOU 记 OQ 留观察（密码 ≥20 位高熵为主防线，全局 20/h 兜底） |
| P1-11 测试假绿系列（cleanup 91/93 天不卡上海日界；hour 无跨小时样本；login 固化漏洞；track 无 prod HTTP 用例等） | 成立 | 随上述修复同步改测试（见各行） |

## P2（5 条：4 修 / 1 部分采纳）

| # | 判定 | 处置 |
|---|---|---|
| P2-1 Dashboard 杂项（last '—' 覆盖真实时间、axis 跨小时不刷新、主体 Top100 未标注、硬编码 admin、死三元、无 AbortController） | 成立（除 AbortController 降后置） | 逐项修；stats 返回 user 改为顶栏仅「管理员」（不暴露账号名——比评审建议更收敛）；Top100 文案标注 |
| P2-2 登录缺 Origin 放行 | 部分采纳 | 保留（curl/同源表单场景），文档注明；不加 Content-Type 校验（fetch 场景已带 Origin） |
| P2-3 parseCookieHeader 注释不符/多值头 | 成立 | 修实现与注释 |
| P2-4 events 缺 (ts) 索引；令牌循环早退时序差 | 成立 | schema.sql 加 `idx_events_ts ON events(ts)`（IF NOT EXISTS；生产库一次性 DDL 应用）；channel 遍历统一返回 |
| P2-5 csvCell 漏 \r；charts 除零 | 成立 | 正则补 \r；pointermove 加宽高守卫；图表 props 引用问题记观察（重渲染成本当前可接受） |

## 未能核实项的归属（评审方列的 6 条）

1. schema-constants.json 未入包 → 已有 contract 测试+信息_schema 断言承载（评审盲区，非缺陷）
2. 单元/契约测试与 helpers 未入包 → 同上
3. site 组件测试与部署配置未入包 → 同上；CSP/HSTS 头未配置——记 follow-up（P3）
4. 生产 env 实配 → 运维侧核对（DATABASE_URL_TEST 生产未配置——P0-4 修复后不再需要）
5. 渲染仓/beacon/捷径实现 → 组 4/5/7 分期（评审范围外，符合送审声明）
6. 验收脚本与手册原文 → docs/evidence/ 已入库；应急解锁运维步骤记入 CLAUDE.md 待补（P3）

## 修复落地记录（同日）

- 修复提交：e58212c（P0×6+P1×11+P2×5 全量修复，91/91 测试绿）+ 8a2b712（schema 注释位置——provision 多语句切分被行内注释破坏的实施坑）
- 生产库 DDL：`idx_events_ts ON events(ts)` 经 provision 幂等应用（专用角色无 DDL 权限，走管理连接——must be owner 实录）
- 修复过程中新发现并修正的实施坑：**本 PG 实例的 `(date) AT TIME ZONE 'Asia/Shanghai'` 产出 UTC 午夜+8h（=上海 08:00 日界）而非文档语义的上海午夜**——窗口起点、cleanup 边界、测试植入统一改为显式 `|| ' 00:00:00+08'` 偏移字符串构造，与版本行为解耦（EPOCH 实测一锤定音）
- 线上复验：7/7 全过（登录链路/hour 桶轴止于当前上海小时 17:00——时区无漂移实证/日周粒度切换/周桶标注/顶栏无账号名/90 天渲染/退出）；后端 91/91 + site 13/13
- 清零复核：已送审（材料 100,283 字节=原报告全文+处置表+修复 diff+复验结果）

## 第二轮清零复核（同日晚，报告 gate3-r2-clearance-review-20261222.md，23,793 字节）

- 结论：**不通过（暂缓清零放行）**——原 22 项：已解决 11 / 部分解决 10 / 未解决 0 / **回归 1**；修复 diff 新检出 **1 P0 / 3 P1 / 5 P2**
- 新 P0-1（P1-7 回归）：`queryCurves` 日桶分支漏调 `windowStartExpr`，仍内联已证伪的 `(date) AT TIME ZONE` 构造 → 起始日静默丢 8~16h 且与分布/主体口径分裂
- 其余新发现：track `extractRawBody` 漏 try/catch、ingest `in` 原型链两处漏修、stats hour 用例假绿+console.log 残留、处置表承诺的 5+2 个测试用例未落地、login 两条用例误置 describe 外、P2 系列 6 小项

## 第二轮修复（提交 c461826）与第三轮定点确认（报告 gate3-r3-final-review-20261222.md，9,753 字节）

- 8 项修复清单：7 项确认闭环 + 1 项（未采纳说明）接受——**但 P2 修补新引入 2 处 1 行确定性回归**
  - 回归 1：Dashboard.tsx CSV 文件名拼接写反（`_weekd`/丢 `d`）
  - 回归 2：channel.ts `!hit` 前置短路抵消全遍历防早退
- **最终放行判定：有条件放行（P0=0、P1=0，全部阻断项已闭环；2 行微修后免第四轮直接放行）**

## 终态：2 处回归一行修（提交 00f980f）+ 最终版线上快验

- 回归 1/2 按评审建议原样采纳修复（CSV 文件名改 `usage_${line ?? 'all'}_${range}d${weekly ? '_week' : ''}.csv`；channel 改 `candidate !== '' && timingSafeStringEqual(...) && !hit`），测试基线**后端 97/97 + site 15/15**
- 部署 00f980f 后线上资产 `index-BQ-xML84.js`（最终版）；快验 **10/10 全过**（evidence/final-live-check-20261222.md）：30 天切按周后瓦片副行/请求量卡副标题/表格行首列（`2026-11-23~2026-11-29` 周区间）同随周粒度切换；导出文件名 `usage_all_30d_week.csv` / `usage_all_30d.csv` / `usage_all_7d.csv` 全符合评审核对清单；错误率卡零流量「暂无数据」口径正确
- 评审方「包外顺带确认」两条均已闭环：生产 Neon 库 `idx_events_ts` 已应用（前录）；本轮快验覆盖周/日口径与导出文件名
- **门控 3 评审闭环：三轮递进收敛（6 P0/11 P1/5 P2 → 1 P0/3 P1/5 P2 → 0 P0/0 P1+2 行回归已修），放行条件全部满足**
