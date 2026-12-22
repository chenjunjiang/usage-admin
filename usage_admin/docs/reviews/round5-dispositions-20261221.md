# 第五轮定点确认处置表（2026-12-21）

评审方同前四轮（Claude Opus 5.5 High 单次调用）。结论：**未清零——0 P0 / 1 P1（新，为上一轮 P3-12 自愈方案的谓词缺陷）** + 6 部分解决 + 4×P2 + 9×P3。全部并入 v2.4：

| 发现 | 判定 | 处置（v2.4 落点） |
|---|---|---|
| **P1-1 deadline 自愈 upsert 谓词缺陷**（不看来件，deadline 自身重试会把真实错误翻成成功；跨线同 event_id 可改写） | 成立 | 谓词改 `WHERE events.err_kind='deadline' AND EXCLUDED.ok AND EXCLUDED.err_kind IS NULL AND events.product_line = EXCLUDED.product_line`；补两条 Scenario（deadline 重试不自翻 / 跨线不改写） |
| P2-1 六-13 已撤回结论残留（proposal/spec/OQ⑤） | 成立 | 三处改引六-13 修正版；spec 第二层补 SHALL「注册代码以 addDomainList 声明 admin.snapdiff.app 并提审申报」 |
| P2-2 addDomainList 可能波及识别主流程 | 成立 | 7.2 先查现有注册代码（已有则只追加、无则实测枚举 tmp_url host 族）；7.3 补识别主流程多租户多 host 回归 |
| P2-3 test 桶无上限可被 localhost Origin 绕过 | 成立 | 生产 ingest 不接受 localhost Origin（本地开发连本地 ingest+测试分支）；test 上限另设较小值，prod/test 各自计量 |
| P2-4 契约断言执行环境未定义 | 成立 | 命名套件 `test:contract`，须家族 monorepo 检出执行、进门控 3 命令清单；兄弟仓改拷贝提交前必跑；镜像仓 CI 以拉取检出方式运行不靠跳过 |
| P3-1 once 与补发矛盾/405 无作用对象/「除外」无对象/「残余极小」过头 | 采纳 | once 只约束正常上报路径（补发为修正动作不受限）；405 在安装前无看门狗（表述改）；删「除外」括注；改「补发共享函数超时，越晚完成越可能未自愈（偏差=错误略多记）」 |
| P3-2 design 残留（D5/Migration/Risks/D7/D4 标题） | 采纳 | 五处逐一回填 |
| P3-3 tasks 2.2 删行授权 | 采纳 | 2.2 标【生产删行需项目方授权】 |
| P3-4 X-Event-Id 被缓存连带 | 采纳 | 测试 URL 用唯一 data 哨兵；删行前核对 ts 窗口与档位组合（4.2/D7） |
| P3-5 5.2 ts 窗口可能误删真实行 | 采纳 | 改按 event_id 精确定位（DevTools 读 beacon 请求体） |
| P3-6 counters CTE 写法 | 采纳 | 单条 CTE（HTTP 驱动仅支持非交互式事务）——递增/判限/插入一条语句（D1/spec/1.3） |
| P3-7 scan beacon 无超时约束 | 采纳 | spec 补「短超时、不重试、吞错、不影响 execute 返回值」 |
| P3-8 tasks 1.2 括注歧义 | 采纳 | 改「独立的 _TEST 键（不参与轮换）」 |
| P3-9 测试分支派生带入生产数据 | 采纳 | schema-only/空分支派生（支持性 OQ ⑬），测试前后按原则 7 清空 |
| OQ ⑦ 补 lib/render 包装项 | 采纳 | 已落 OQ ⑦ |

起草方同步修正第五轮材料七两处「说了没做」：Risks 的 deadline 误记句改为自愈表述；「偏差清单该项删除」实况=Risks 已删、spec 偏差清单保留「deadline 误记经补发自愈（残余窗口）」条目（如实呈现残余）。
