# 第七轮定点确认处置表（2026-12-21）

评审方：**Gemini 4 Neon xhigh**（单次调用，7 分 48 秒；周额度 24%→23%、五小时窗口 59%→56%——Claude 周额度本日耗尽，按预案切模型）。结论：**0 P0 / 0 P1（第六轮 P1-R 确认解决）**，暂不签发清零：1 未解决 + 3 部分解决 + 2×P2 + 4×P3。全部并入 v2.6：

| 发现 | 判定 | 处置（v2.6 落点） |
|---|---|---|
| P3-1 四处未落盘残留（D6 单测 405 / tasks 4.1 once / tasks 1.3「除外」/ tasks 3.3「残余极小」） | 成立 | 四处逐一落盘（v2.6 tasks/design 对应行） |
| **P2-1 D4 counters 表漏 `env` 列、`line` 命名不一致** | 成立 | D4 改 `counters(env, product_line, day, n)`，列名与 `events.product_line` 对齐 |
| **P2-2 测试令牌生产/测试分支角色三处冲突 + 冒烟后去留空白** | 成立 | 角色写实（D2/spec/1.4/2.2 四处）：生产 env 保留测试令牌**仅用于发布后冒烟自检**（受 test 日上限约束）；集成测试一律本地 ingest + Neon 测试分支，不用生产令牌 |
| P3-1(new) 自愈谓词缺 env 匹配（X-Event-Id 公开可致跨环境改写） | 成立 | 谓词追加 `AND events.env = EXCLUDED.env`（spec/design/1.3 三处同步）+ Scenario 升级为「跨线/跨环境」 |
| P3-2(new) test:contract 门控 3 自卡死（捷径仓拷贝尚不存在） | 成立 | D4 校验仓清单分期：门控 3 时=三渲染仓+print_dock；组 7 落地后更新清单纳入；「缺失即失败」按当期清单判 |
| P3-3(new) scan beacon 载荷漏 `event_id`、D4 漏 scan params 规则 | 成立 | spec 第二层载荷补 event_id（16hex 三端统一）；D4 params 补「scan 无 params」 |
| P3-4(new) tasks 2.1 未显式承接 Preview env 清零检查 | 成立 | 2.1 补显式核对（无生产库/无令牌/开关未设） |
| 令牌解析边界 spec 未补 | 成立 | spec 正文+「令牌与轮换」Scenario 补 trim/丢弃空段/常量时间比较（含尾逗号空段用例）；D2 同步 |
| 测试分支肯定式守卫 tasks 未补（材料七漏列项） | 成立 | tasks 1.2 初始化标记表 + 1.4 肯定式断言 |

跨模型观察：Claude（六轮）抓同步与规范冲突见长；Gemini 首轮即补上 schema 建表细节（counters 漏列）与跨环境改写口——两模型互补，混合送审有增益。
