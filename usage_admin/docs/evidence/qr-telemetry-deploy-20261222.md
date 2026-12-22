# qr-render-api 埋点部署与真表验证记录（tasks 4.2）

- 日期：2026-12-22 20:00~20:07（北京时间，低峰窗口）；部署 commit：分支 usage-analytics-impl@2cf0518
- 部署：Vercel CLI 直推生产（`vercel deploy --prod`，READY 5s，alias qr.snapdiff.app；dpl_3eVKw7UH73cboBHn7MtL8kEqGwa6）
- env 三键（production）：TELEMETRY_URL / TELEMETRY_TOKEN（值经 stdin 注入未打印）/ USAGE_TELEMETRY=on

## 部署前基线（tasks 4.2「采函数时长基线」）

- 采样命令：`vercel metrics`（CLI 64.2 查询式；Hobby 无项目级粒度——OQ ⑨ 降级**全团队**口径）
- 全团队 30 分钟窗口（19:31~20:02 北京）：**调用 5 次**（avg 0.17/min）、**CPU 时长 avg 67ms**（min 40 / max 110）
- 试运行结束时的对照判据：函数时长增量 ≤ 上报耗时；对账时同口径全团队窗口采样

## 首验：出图回归 + waitUntil 生效性（OQ ⑦）

| 检查 | 结果 |
|---|---|
| GET /api/code 出图 200 + PNG 400×400（回归：渲染主链路无损） | PASS |
| `X-Event-Id: f5cb3dd1b93e6a0b` 响应头存在（telemetry 启用标志） | PASS |
| 事件落库（waitUntil 真实生效——OQ ⑦ 首验通过，退化路径无需实现） | PASS |
| env=prod / product_line=qr / action=render / ok=true | PASS |
| params 归一化 {ec:M,size:400,type:qr}（jsonb 键序字母序） | PASS |
| subject_hash 空（验证请求无 tk——三态之「缺失不发」） | PASS |
| data 哨兵原文不落库（隐私红线：URL 中的唯一哨兵串全库无痕） | PASS |

- 验证请求：`GET /api/code?type=qr&data=verify-deploy-20261222-unique-sentinel&size=400&ec=M`（约 8s 后查库命中）
- 落库行 f5cb3dd1b93e6a0b 与正常业务事件形态无异（data 不进库、params 即档位）——**删除与否待项目方授权**（默认可留：不影响口径）

## 4.3 停报演练（20:09~20:15，回滚手段实证）

| 步骤 | 结果 |
|---|---|
| USAGE_TELEMETRY=off + 重新部署（READY） | PASS |
| off 态出图 200 正常（停报不影响主链路） | PASS |
| off 态无 X-Event-Id 头 | PASS |
| 库侧双确认：首验事件与恢复事件之间 qr/prod 落库 **0 行**（断流实锤） | PASS |
| 恢复 on + 重新部署 → X-Event-Id 头回归、事件 8a83880e7efd89ef 落库 | PASS |
| env 重新部署生效时延实测：单次部署 ~1 分钟内 READY 生效（回滚依据） | 实测 ~60s |

- 结论：**回滚手段实证成立**（改 env + 重新部署即断流，恢复同样迅速）；4.4 试运行自恢复部署（20:15）起算 24h

## 勘误与坑

- 断言写法坑：PG jsonb 输出键序为字母序，与构造序比较字符串恒 FAIL——按字母序构造期望值
- CLI 部署输出为 JSON（成功时尾部一段 JSON 含 readyState）——`tail` 截断易误读为报错，看 head 全输出
