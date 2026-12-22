# 第四轮定点确认处置表（2026-12-21）

评审方同前三轮（Claude Opus 5.5 High 单次调用）。结论：**未清零——0 P0 / 1 P1（新）** + 6 条部分解决 + 12×P2/P3。全部并入 v2.3：

| 发现 | 判定 | 处置（v2.3 落点） |
|---|---|---|
| **P1-1 契约测试「镜像仓跳过」违反原则 6** | 成立 | 每仓携带本仓拷贝（JSON+校验和）、本仓测试只比本仓拷贝**零跳过**；usage_admin 测试套件硬断言兄弟仓拷贝校验和一致、缺失即失败，纳入门控 3（D4/1.1） |
| P2-1 tasks/版本头未同步 | 成立 | tasks 1.5→92 天、2.3→边界句+保守表述+print_dock listing、3.2→冷却30/应急解锁/密码校验/Origin 校验、3.3→偏差清单补 deadline 自愈与触顶；proposal 版本头统一 v2.3 |
| P2-2 看门狗只覆盖成功路径 | 成立 | spec/D6：method 检查后安装、`finally` 全退出路径 settle；4.1 fake timers 四路径断言 |
| P2-5 counters「不额外查库」夸大 | 成立 | 措辞改「收敛存储与 INSERT；超限仍访问库并唤醒（独立项目可接受）」；counters 按 env×线×日（Asia/Shanghai）、test 不占 prod 上限、重复 event_id 与超限同样递增（如实） |
| P2-7/P2-8 外联依据 | 成立（部分） | **本地 dist 实测推翻起草方证伪**：SDK 确含 `addDomainList` 与白名单包装（六-13 修正版，含勘正记录）；Context 撤 M0-12（M0-12 适用对象=print_dock 边栏插件，2.3 覆盖其 listing）；7.2 预案=注册代码加 addDomainList 一行+实测+提审申报 |
| P3-3 scan/通道判定缺口 | 采纳 | scan 线非空 subject_hash 4xx；有 Authorization 即令牌通道忽略 Origin |
| P3-5 测试行定位 | 采纳 | 渲染响应附 `X-Event-Id` 响应头（无身份信息）；2.2/4.2/5.2 生产删行标【需项目方授权】 |
| P3-6 render 口径 | 采纳 | 口径注明 `render` 含用户输入非法（4xx）致占比偏高 |
| P3-7 平均时长判据不可判定 | 采纳 | 改「函数时长增量 ≤ 上报耗时（对部署前基线）」，4.2 部署前采基线 |
| P3-8 测试令牌轮换歧义 | 采纳 | 测试令牌改独立 env 键，不参与逗号轮换 |
| P3-9 admin 细节 | 采纳 | Origin 校验进 admin spec 与 3.2；应急解锁改「清理窗口内全部失败行」 |
| P3-10 qr maxDuration 取值/余量 | 采纳 | qr=60、wm/cmp=30；看门狗 −8s；启动断言 `maxDuration−8 > 5` |
| P3-11 测试分支守卫 | 采纳 | `DATABASE_URL_TEST` 必设且 ≠ 生产库否则失败、不回退（1.4） |
| P3-12 deadline 误记自愈（可选） | 采纳 | 完成路径同 event_id 补发 ok=true，ingest `DO UPDATE WHERE err_kind='deadline'`；偏差清单该项删除、标「自愈（残余极小）」 |
| P3-1 编号陈旧 | 采纳 | design 全文 4.5→4.3 勘正 |
| 未能验证项并入 | — | OQ ⑦ 补「`lib/render` 是否包装上游中止」（决定 upstream_timeout 映射是否如实调整）；其余原有 OQ 保留 |

起草方被评审方纠正两次的记录：第一轮不采纳看门狗（第三轮被正确推翻）；第四轮以「文档检索零命中」证伪 `addDomainList`（本轮被 dist 实测推翻）——两处均已如实记入处置表与六-13。
