# 墨格原型三语文案：翻译约定

本目录是原型界面文字（中 / 英 / 日）的维护入口。原型的页面只写中文，英文和日文译文放在这里，
由 `tools/build-copy.py` 生成 `design/copy.json`，页面脚本 `design/proto.js` 在切换语言时按「中文原文」逐项替换。

抽取的范围：

- 各页面的文字，以及 `placeholder`、`title`、`aria-label`、`data-tip`、`data-tip-disabled` 五个提示属性（后两个是点击之后的轻提示：按钮能点时提示 `data-tip`，置灰时提示 `data-tip-disabled`）；
- 各页内联脚本里完整的中文字符串（页面脚本会把它们写进界面：计数、提示语、状态标签）；
- 公共脚本 `design/*.js` 里的中文字符串（几个页面共用的界面，例如本机配置的导入、导出弹窗和选数据表，只在这里写一份）。

不收的：`<pre>`、`<code>`、带 `data-no-i18n` 的元素；脚本里夹在 `/* i18n-off */` 和 `/* i18n-on */` 之间的内容，那是只当样例数据用的中文（例如导出配置的 JSON 样例），不是界面文字。

## 目录内容

| 文件 | 作用 |
|---|---|
| `TRANSLATE.md` | 本文件：翻译约定与术语表 |
| `copy.tsv` | 译文源文件，一行一条：`唯一前缀` + Tab + `中文原文` + Tab + `English` + Tab + `日本語` |
| `patterns.tsv` | 脚本里拼出来的句子用的模板：`中文模板‖English‖日本語`，数字和「引号里的内容」写成 `{0}`、`{1}`… |
| `source-*.tsv`、`part-*.tsv` | 首次批量翻译时的待译清单与分份译文（留作记录，日常维护用 `--merge`） |
| `copy.json` | 生成物：`{ "en": { "中文原文": "English" }, "ja": { "中文原文": "日本語" } }`，另有两份模板表 `en-patterns`、`ja-patterns` |

「唯一前缀」是中文原文的最短唯一前缀（至少 6 个字，不以空格结尾），只作为稳定的对照键使用；页面运行时用的是完整中文原文。
页面文字改了之后跑 `--merge`，前缀会按当前全部原文重算；没改过文字的条目，前缀不会变。

## 命令

```bash
cd docs/sdd/moge-suite
# 日常维护（页面文字有增删或修改时）：把新增原文的译文写进一个文件（每行：中文原文‖English‖日本語），然后
python3 -I tools/build-copy.py design --merge <新译文文件>              # 去掉页面上已不存在的条目、并入新译文、重算前缀
python3 -I tools/build-copy.py design                                   # 校验 copy.tsv 并生成 copy.json；还有没译的原文时退出码为 1
# 首次大批量翻译时用（已经做完，留作记录）：
python3 -I tools/build-copy.py design --sources 4                       # 重新生成待译清单 source-N.tsv
python3 -I tools/build-copy.py design --check design/i18n/part-1.tsv   # 校验一份译文（前缀‖English‖日本語）
python3 -I tools/build-copy.py design --assemble                        # 把 part-*.tsv 并入 copy.tsv
```

要改一条已有译文的英日文，直接改 `copy.tsv` 里那一行的后两栏（中文原文不要动）。

译文行用「‖」（U+2016）做分隔符，是因为手写时制表符容易被编辑器换成空格；制表符分隔的行也能读。

## 翻译约定

1. **译文要是自然、简洁的产品文案。** 英文用飞书 / Lark 国际版的口吻：按钮和标签用句首大写（sentence case），不用感叹号；
   日文说明句用「です・ます」，标签用名词短语。英文一般比中文长 1.3～2 倍，这是正常的，不要为了短而硬压。
2. **用户数据原样保留中文，不翻译。** 包括示例里的数据表名、字段名、选项值、人名、记录编号、文件名、执行编号、数字和日期。
   例：「订单明细」「全国汇总总表」「华东门店日报」「加急」「周敏」在英文和日文界面里仍然是中文。
3. **系统固定英文不翻译。** `Source Record ID`、`Source Split Index`、`Source Parent ID`、`Source Table`、`RECORD_ID`、`JSON`、`POST`、
   `Webhook URL`、`webhook_url`、`PersonalBaseToken`、`SQL`、`CSV`、`RECORD_ID()`、`RUN-` 开头的执行编号。
   代码框里的请求地址、请求体和参数名（`sync_single_value`、`delete_not_in_source`、`dispatch_by` 这类）原样保留，也不进词典。
4. **不增不减信息。** 保留原有的「·」分隔和标点结构；单元格里不能有换行和制表符。
5. **引号。** 中文里用「」引用界面上的名称时，英文用弯引号 “ ”，日文沿用「」。
6. **量词。** 行 → rows / 行；条 → records / 件；张（表）→ tables / 张（日文「1 张数据表」写成「データテーブル 1 件」）；个 → 不译或「件」。
7. **产品名（暂定，上架时按平台多语言规范定稿）。** 英文名沿用 PRD 第 5 节决策记录里的拟定名：墨格多表汇总 → MoGe Multi-table Rollup；
   墨格字段拆行 → MoGe Split to Rows；单独出现「墨格」→ MoGe。日文名 PRD 没有拟定，原型里暂用：モグ 複数テーブル統合、モグ フィールド行分割、モグ。
8. **底栏按钮和顶栏标题在 360px 宽度下放不下时，译文改用更短的说法**（而不是缩小字号或让按钮换行）。
   例：返回修改规则 → Edit rules；修复后重新预检 → Re-run checks；导入原版参数 / 导入旧参数 → Import old params；定时合并 · 参数生成 → Scheduled merge。
   顶栏右侧的标签同理：2 项阻断 · 3 项跳过预警 → 3 blockers · 2 skip warnings。
9. **公司名。** 成都墨久宇科技有限公司 → Chengdu Mojiuyu Technology Co., Ltd. / 成都墨久宇科技有限公司（日文保留中文注册名）。
10. **界面标签前后要一致。** 同一个中文词在同一份清单里只译成一种说法；引用某个按钮或选项名时，用该按钮的译法。
    2026-12-15 统一过三处：「任务管理凭据」一律 task credential（曾有两条写成 task-management credential）；按值分表里「值与表的配对」
    一律 mapped / unmapped（曾与 paired 混用；合并向导里字段的「按位置配对」仍是 pair by position）；回执状态「授权失效」一律 Token invalid / 認証無効，
    「授权码已失效，暂时不能查看和终止任务」那句页面标题除外（Token is no longer valid）。
    界面里已经不再出现的词：签发（改说「创建」）、命中（改说「识别出」）、ARRAYJOIN。

## 术语表

| 中文 | English | 日本語 |
|---|---|---|
| 多维表格 | Base | ベース |
| 数据表 | data table | データテーブル |
| 视图 | view | ビュー |
| 字段 | field | フィールド |
| 记录 | record | レコード |
| 自动化 | automation | オートメーション |
| 授权码 | personal base token | パーソナルベーストークン |
| 管理凭据 / 任务管理凭据 | task credential | タスク管理資格情報 |
| 合并 | merge | 統合 |
| 汇总（动作）/ 总表 | roll up / summary table | 集計 / 集計テーブル |
| 源表 / 源记录 | source table / source record | ソーステーブル / ソースレコード |
| 目标表 | target table | ターゲットテーブル |
| 分表 | sub-table | 分割テーブル |
| 去重 | deduplicate | 重複排除 |
| 索引字段 / 更新索引字段 | index field / update key field | インデックスフィールド / 更新キーフィールド |
| 同步删除 | sync deletions | 削除の同期 |
| 清空目标表 | clear the target table | ターゲットテーブルをクリア |
| 人工列 | manual columns | 手入力列 |
| 拆分 / 拆行 | split | 分割 |
| 待拆分字段 | field to split | 分割対象フィールド |
| 同步写入字段 | fields to carry over | 同期書き込みフィールド |
| 映射 / 按位置配对（字段） | mapping / pair by position | マッピング / 位置でペアリング |
| 配对（值与数据表）/ 配到表 | mapped / mapped to a table | ペアリング / 対応付け |
| 独立记录 / 子记录 | standalone record / child record | 独立レコード / 子レコード |
| 父记录字段 | parent record field | 親レコードフィールド |
| 原始记录 | original record | 元レコード |
| 溯源字段 | source-tracking fields | トレースフィールド |
| 分隔符 | delimiter | 区切り文字 |
| 按位置配对 | pair by position | 位置でペアリング |
| 两两组合 | all combinations | 全組み合わせ |
| 按值分表 | distribute by value | 値ごとにテーブルへ振り分け |
| 分发 | distribute | 振り分け |
| 分发到已有表 | Distribute to existing tables | 既存のテーブルに振り分け |
| 自动建表 | auto-create tables | テーブルを自動作成 |
| 待新建（的表） | To be created / Tables to be created | 作成予定 / 作成するテーブル |
| 留在源表 | stay in the source table | ソーステーブルに残る |
| 整张表 / 按视图 / 按新增记录（触发范围） | Whole table / By view / By new records | テーブル全体 / ビュー単位 / 新規レコード単位 |
| 老用户首跑 | existing users' first run | 既存ユーザーの初回実行 |
| 大表抽样 | large-table sampling | 大規模テーブルのサンプリング |
| 触顶中止 / 触发熔断的源记录 | Stopped at limit / source records that triggered the hard stop | 上限で停止 / 強制停止をトリガーしたソースレコード |
| 已阻断 | Blocked | ブロック済み |
| 两个分隔符之间是空的 | Nothing between two delimiters | 2 つの区切り文字の間が空の場合 |
| 补齐（上次没写完的行） | fill in (rows left unfinished last time) | 補完 |
| 未匹配值 | unmatched value | 未一致の値 |
| 回执 | receipt | 実行結果レシート |
| 执行编号 | run ID | 実行 ID |
| 终止 | stop | 終了 |
| 预检 | pre-check | 事前チェック |
| 阻断 | blocked | ブロック |
| 上限 / 熔断 | limit / hard stop | 上限 / 強制停止 |
| 预览 | preview | プレビュー |
| 执行报告 | run report | 実行レポート |
| 支持群 | support group | サポートグループ |
| 使用指引 | user guide | ご利用ガイド |
| 更新日志与已知问题 | changelog & known issues | 更新履歴と既知の問題 |
| 本机配置 | local settings | 端末内の設定 |
| 导入 / 导出 | import / export | 読み込み / 書き出し |
| 限频 | rate limit | レート制限 |
| 侧边栏 / 面板 | sidebar / panel | サイドバー / パネル |
| 群机器人 | group bot | グループロボット |
| 管理员 / 文档所有者 | admin / document owner | 管理者 / ドキュメント所有者 |
| 单选 / 多选 | single select / multi-select | 単一選択 / 複数選択 |
| 查找引用 / 公式 | lookup / formula | ルックアップ / 数式 |
| 双向关联 / 单向关联 | two-way / one-way link | 双方向リンク / 一方向リンク |
| 人员 / 附件 | people / attachment | 人物 / 添付ファイル |
| 自动编号 | auto number | 自動採番 |
| 创建时间 / 创建人 | created time / created by | 作成日時 / 作成者 |
| 首次运行 | first run | 初回実行 |
| 老用户 / 原版 | existing users / the original plugin | 既存ユーザー / 旧プラグイン |
| 合并一次 | Merge once | 1 回だけ統合 |
| 拆分一次 | Split once | 1 回だけ分割 |
| 定时合并 | scheduled merge | 定期統合 |
| 自动化参数 / 参数模式 | automation params / parameter mode | オートメーションのパラメータ / パラメータモード |
| 从原版迁移 | migrate from the original plugin | 旧プラグインから移行 |
| 最近的执行 | Recent runs | 最近の実行 |
| 终止 / 终止中 | stop / stopping | 終了 / 終了中 |
| 停止（手动执行） | stop | 停止 |
| 授权已失效 | Token is no longer valid | 認証が無効 |
| 创建（任务管理凭据）/ 验证 | create / verify | 作成 / 検証 |
| 回执状态：失败 / 授权失效 / 已终止 | Failed / Token invalid / Stopped | 失敗 / 認証無効 / 停止済み |
| 仅异常时 / 每次都推（回执推送时机） | On errors only / Every run | 異常時のみ / 毎回送信 |
| 同步执行 / 异步执行 / 异步回执地址 | Sync execution / Async execution / Async receipt URL | 同期実行 / 非同期実行 / 非同期レシート URL |
| 失败明细 | failure details | 失敗明細 |
| 跳过 | skip / skipped | スキップ |
| 高危警示 | high-risk warning | 高危険度の警告 |
| 已知晓无法撤销 | I understand this cannot be undone | 元に戻せないことを了解しました |
| 首跑保护 / 第一次运行 | first-run protection / first run | 初回実行の保護 / 初回実行 |
| 插件市场 / 自定义插件 / 获取授权码 | plugin market / custom plugins / get token | プラグインマーケット / カスタムプラグイン / パーソナルベーストークンを取得 |
| 原型演示（不属于产品界面） | Prototype demo (not part of the product UI) | 試作デモ（製品 UI には含まれません） |
| 已受理（任务状态） | Accepted | 受付済み |
| 已处理（报告数字第一格，没跑完的报告） | Processed | 処理済み |
| 去重略过 | Skipped by dedup | 重複排除でスキップ |
| 填回 / 确认填回 | fill back in / Apply to page | ページに反映 / ページに反映 |
| 导入原版参数 | Import old params | 旧パラメータを読み込む |
| 更新规则 / 写入方式 | Update rule / Write mode | 更新ルール / 書き込み方式 |
| 有则更新、无则新增 | Update if exists, add if not | あれば更新、なければ追加 |
| 每次都新增 | Always add new | 毎回新規追加 |
| 字段预检 | Field pre-check | フィールドの事前チェック |
| 长任务 / 调用上限 | long task / call limit | 長時間タスク / 呼び出し上限 |
| 选择合并方式 / 选择拆分方式 | Choose how to merge / Choose how to split | 統合方法を選ぶ / 分割方法を選ぶ |
