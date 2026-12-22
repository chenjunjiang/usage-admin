# 第六轮定点确认处置表（2026-12-21）

评审方同前五轮（Claude Opus 5.5 High 单次调用）。结论：**未清零——0 P0 / 1 P1-R（第五轮 P1-1 的残留，非新引入：spec 已改对、design D6 仍留坏谓词）** + 4 部分解决 + 1×P2 + 7×P3。全部并入 v2.5：

| 发现 | 判定 | 处置（v2.5 落点） |
|---|---|---|
| **P1-R D6 坏谓词残留 + tasks 1.3 缺谓词与 Scenario** | 成立 | D6 谓词改为与 spec 逐字一致（限定 EXCLUDED.ok + 同线），删「偏差清单该项删除」改「保留自愈（残余窗口）条目如实呈现」；1.3 点名两条 Scenario（deadline 重试不自翻 / 跨线不改写） |
| P2-1 localhost 剔除没贯通 + 生产/本地开关未定义 + Preview 库绑定 | 成立 | D2 浏览器白名单仅剩 print-dock.snapdiff.app；localhost 经显式开关 `ALLOW_LOCALHOST_ORIGIN`（仅本地 .env，默认拒绝）；1.2 补 prod/test 上限各自 env 键 + 开关键；**Preview 不绑生产 DATABASE_URL、不配 ingest 令牌与库**（Neon 集成注入则显式覆盖为空） |
| P3-1 once/405/除外/残余极小残留 | 采纳 | spec Scenario 删 405（安装前无定时器可清，表述留档）；D6/4.1 同步；tasks 1.3 删「除外」；spec 计数口径与 3.3 的「极小」改「残余窗口：补发共享函数超时，越晚完成越可能未自愈」；D6 补「once 只约束正常上报路径」 |
| P3-2 cmp 无自由文本参数破不了缓存 | 采纳 | D7/4.5 写明 cmp 用新 tmp_url 或加 nonce 查询参数（渲染侧归一化剥离，不进 params） |
| P3-3 print_dock 空串口径三处不一 | 采纳 | 统一「出现即拒（含空串）」：ingest 通则加浏览器通道例外；Scenario 表述配合 |
| P3-4 令牌解析边界 | 采纳 | 1.3 补「trim/丢弃空段/常量时间比较」 |
| P3-5 契约提交前机制未定 | 采纳（如实代码化到可行层） | `test:contract` 命名套件进门控 3 命令清单；兄弟仓改拷贝的提交以「test:contract 通过」为 checklist 项 + 门控 3 复核（跨仓 hook 不可行，如实声明，不假装自动化） |
| P3-6 scan beacon 约束未落测试 | 采纳 | 7.2 点名单测四项（短超时/不重试/吞错/不影响返回值）；spec 补「scan beacon 失败隔离」Scenario |
| P3-7 测试令牌冒烟后存留未写 | 采纳 | 写明冒烟后保留（受 test 上限约束，供集成测试使用） |

起草方记录：本轮「材料七站不住理由」三条全部属实——「全部并入 v2.4」的声明超出实际同步面（D6/Migration/Risks/D7 未跟齐），处置表自第六轮起逐条列明落点文件与措辞，不再使用打包式声明。
