# 原型文字版（精简版）

> 由 scripts/review/build_prototype_review_pack.py 从 design/outline.md 摘出。页面文件名带 `--` 的是同一页的另一个状态。
> 每个页面先列默认状态的全部内容；带 `?参数` 的状态只列与默认状态不同的行：先是这个状态里新增或变化的行，再是默认状态里有、这个状态里不再显示的行。〔〕里是控件的当前状态，「↳ 平时不显示」下面是收起的弹窗、菜单。

## split-config.html

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
          ［链接］→split-rows.html  选择拆分方式（原型演示）
        span.tag 免授权码
      ［按钮］〔当前〕 1 选数据
      ［按钮］ 2 配规则
      ［链接］→split-preview.html  3 预览
        span.step-dot 4
        span 执行
      section.step-pane#step-1
          h2.sec-title 数据表与视图
            span.g-lab 数据表
              ［下拉「订单明细（184 条）」］ 订单明细（184 条） 采购明细（48 条） 退货登记（12 条）
            span.g-lab 视图
              ［下拉「全部记录（184 条）」］ 全部记录（184 条） 待拆分（126 条） 已拆分的行（58 条）
          p.hint 只处理当前视图里可见、并且还没拆过的记录。
              span.row-title 视图内记录
            span.sec-aux 184 条
              span.row-title 以前拆出的行
              span.row-desc 自身带 Source Record ID，永不再拆
            span.sec-aux 58 条
              span.row-title 本次要拆的源记录
            span.sec-aux 126 条
            div.alert-title 不用自己建「已拆分」视图
            p.alert-desc 每条拆出的行都会写入 Source Record ID 与 Source Split Index 两个系统字段。重跑时自动跳过已拆过的记录，不会重复。
      ↳ 平时不显示（section.step-pane#step-2）：
      section.step-pane#step-2
        div.demo-bar〔原型演示：跳到另一个状态（不属于产品界面）〕
          span.demo-tag 原型演示
          ［链接］→split-preview--blocked.html  拆分结果超过上限时
            h2.sec-title 待拆分字段
            span.sec-aux#splitStat 已选 2 / 3 个
            ［按钮］ 标签文本
            ［按钮］ 负责人人员
            ［按钮］ 合计金额公式
            ［按钮］ 供应商查找引用
            ［按钮］ 凭证附件
            ［按钮］ 关联订单单向关联
            ［按钮·不可点］〔悬停提示：单选字段只有一个值，不需要拆分〕 部门单选
                span 标签
                span.tag 文本
                span.g-lab 分隔符
                  ［下拉「逗号「,」」］ 逗号「,」 分号「;」 竖线「|」 换行符 空格 自定义…
                span.g-lab 空段
                  ［下拉「跳过（默认）」］ 跳过（默认） 保留一行
                span.g-lab 自定义
                ［输入框「、」］
              p.hint 示例：加急, 礼盒, 开票 → 3 个值
                span 负责人
                span.tag 人员
              p.hint 多值字段按人员逐个拆出，不需要分隔符。
                span 合计金额
                span.tag 公式
                span.g-lab 拆分后存入
                  ［下拉「新建文本字段「文本分行（自动添加）」」］ 新建文本字段「文本分行（自动添加）」 备注（文本）
              p.hint 公式结果由插件自动转成文本，不用再手写 ARRAYJOIN。
                span 供应商
                span.tag 查找引用
                span.g-lab 拆分后存入
                  ［下拉「新建文本字段「文本分行（自动添加）」」］ 新建文本字段「文本分行（自动添加）」 备注（文本）
              p.hint 查找引用的结果由插件自动转成文本，不用再手写 ARRAYJOIN。
                span 凭证
                span.tag 附件
              p.hint 按附件文件逐个拆出，一行一个文件。
                span 关联订单
                span.tag 单向关联
              p.hint 按关联到的记录逐个拆出。
            h2.sec-title 多个字段怎么组合
            ［按钮］ 按位置配对 字段 1 的第 n 个值，配字段 2 的第 n 个值。 1,2,3a,b 1a 2b 3空
            ［按钮］ 两两组合 各字段的值全部组合。 1,2,3a,b,c 9 行
                div.label 值个数不一致时
                  ［下拉「短的留空（默认）」］ 短的留空（默认） 按最短截断
                span.check-desc 本次有 4 条源记录两个字段的值个数不一致，报告里会单列。
                div.label 某个字段为空时
                  ［下拉「跳过不产出（默认）」］ 跳过不产出（默认） 视作 1 个空项
            span.num 单条最多 6 行（上限 200）· 本次预计 312 行
            span 正常
            h2.sec-title 同步写入字段
            span.sec-aux#syncStat 已选 3 个
            ［按钮］ 订单编号文本
            ［按钮］ 金额数字
            ［按钮］ 下单日期日期
            ［按钮］ 客户文本
            ［按钮］ 渠道类型文本
            ［按钮·不可点］〔悬停提示：待拆分的字段不能同步写入〕 标签文本
            ［按钮·不可点］〔悬停提示：待拆分的字段不能同步写入〕 负责人人员
          p.hint 拆出的每行都会带上这些字段的原值。不选则只写拆分值，其它列留空。
            h2.sec-title 拆出的值写到哪个字段
            ［按钮］#addMap 添加一条
              span.map-idx 1
                ［下拉「标签」］ 标签负责人
                ［下拉「标签（原字段）」］ 标签（原字段）渠道类型（文本）客户（文本）
              ［按钮］ 删除这条映射
              span.map-idx 2
                ［下拉「负责人」］ 标签负责人
                ［下拉「负责人（原字段）」］ 负责人（原字段）
              ［按钮］ 删除这条映射
              div.alert-title#mapAlertTitle 「渠道类型」还没勾选为同步写入字段
              p.alert-desc 映射里用到的字段，必须已经勾选在同步写入字段里。
                ［按钮］#mapFix 一键加入同步写入字段
          h2.sec-title 保存形式
                div.label 拆出的行存成
                  ［单选·已选］ 独立记录（默认）
                  ［单选·未选］#saveChildRadio 子记录
                  span.g-lab 父记录字段
                    ［下拉「所属订单（父记录字段）」］ 所属订单（父记录字段）
                span.check-desc#saveDesc 独立记录与原始记录没有父子关联。
                span.check-desc 拆出的行写回这张表。想把拆出的行分到别的数据表：用顶部菜单里的「按值分表」，按字段值分发；或者用「自动化拆分」，在参数里指定目标表。
                div.label 拆分后删除原始记录
                span.check-desc#delDesc 每条源记录的全部拆出行都写成功后才会删除；写了一半失败的保留原行，并在报告里列明。
              ［按钮］#delSwitch 拆分后删除原始记录
                div.label 只有一个值的记录
                  ［下拉「保留一行（默认）」］ 保留一行（默认） 跳过不处理
                span.check-desc 保留一行：这类记录也照常写出一行拆分结果。跳过不处理：这类记录原样留着，不写任何拆分行；开了「拆分后删除原始记录」也不会删它。
      ［链接］→split-rows.html #btnCancel 取消
        ↳ 平时不显示（button.btn-secondary#btnPrev）：
        ［按钮］#btnPrev 上一步
        ［按钮］#btnNext 下一步
        ↳ 平时不显示（a.btn-primary#btnPreview）：
        ［链接］→split-preview.html #btnPreview 预览
```

### split-config.html?step=2（与默认状态不同的地方）

这个状态里新增或变化的行：

      ［按钮］ 1 选数据
      ［按钮］〔当前〕 2 配规则
      ↳ 平时不显示（section.step-pane#step-1）：
            ［按钮］ 标签 文本
            ［按钮］ 负责人 人员
            ［按钮］ 合计金额 公式
            ［按钮］ 供应商 查找引用
            ［按钮］ 凭证 附件
            ［按钮］ 关联订单 单向关联
            ［按钮·不可点］〔悬停提示：单选字段只有一个值，不需要拆分〕 部门 单选
              ↳ 平时不显示（div.fld-grid#customDelimRow）：
            ↳ 平时不显示（div.fld-row）：
            ↳ 平时不显示（div.fld-row）：
            ↳ 平时不显示（div.fld-row）：
            ↳ 平时不显示（div.fld-row）：
            ［按钮］ 按位置配对 字段 1 的第 n 个值，配字段 2 的第 n 个值。 1,2,3 a,b 1 a 2 b 3 空
            ［按钮］ 两两组合 各字段的值全部组合。 1,2,3 a,b,c 9 行
            ↳ 平时不显示（div.opt-row）：
            ［按钮］ 订单编号 文本
            ［按钮］ 金额 数字
            ［按钮］ 下单日期 日期
            ［按钮］ 客户 文本
            ［按钮］ 渠道类型 文本
            ［按钮·不可点］〔悬停提示：待拆分的字段不能同步写入〕 标签 文本
            ［按钮·不可点］〔悬停提示：待拆分的字段不能同步写入〕 负责人 人员
                ［下拉「标签」］ 标签 负责人
                ［下拉「标签（原字段）」］ 标签（原字段） 渠道类型（文本） 客户（文本）
                ［下拉「负责人」］ 标签 负责人
          ↳ 平时不显示（div.alert#mapAlert）：
                ↳ 平时不显示（div.opt-sub#parentFieldRow）：
        ↳ 平时不显示（button.btn-primary#btnNext）：

默认状态里有、这个状态里不再显示的行：

      ［按钮］〔当前〕 1 选数据
      ［按钮］ 2 配规则
      ↳ 平时不显示（section.step-pane#step-2）：
            ［按钮］ 标签文本
            ［按钮］ 负责人人员
            ［按钮］ 合计金额公式
            ［按钮］ 供应商查找引用
            ［按钮］ 凭证附件
            ［按钮］ 关联订单单向关联
            ［按钮·不可点］〔悬停提示：单选字段只有一个值，不需要拆分〕 部门单选
            ［按钮］ 按位置配对 字段 1 的第 n 个值，配字段 2 的第 n 个值。 1,2,3a,b 1a 2b 3空
            ［按钮］ 两两组合 各字段的值全部组合。 1,2,3a,b,c 9 行
            ［按钮］ 订单编号文本
            ［按钮］ 金额数字
            ［按钮］ 下单日期日期
            ［按钮］ 客户文本
            ［按钮］ 渠道类型文本
            ［按钮·不可点］〔悬停提示：待拆分的字段不能同步写入〕 标签文本
            ［按钮·不可点］〔悬停提示：待拆分的字段不能同步写入〕 负责人人员
                ［下拉「标签」］ 标签负责人
                ［下拉「标签（原字段）」］ 标签（原字段）渠道类型（文本）客户（文本）
                ［下拉「负责人」］ 标签负责人
        ↳ 平时不显示（button.btn-secondary#btnPrev）：
        ↳ 平时不显示（a.btn-primary#btnPreview）：

## split-d4.html

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
          ［链接］→split-rows.html  选择拆分方式（原型演示）
        span.tag 免授权码
        span.step-dot 1
        span 选数据
        span.step-dot 2
        span 配规则
      ［链接］→split-preview--d4.html  3 预览
        span.step-dot 4
        span 执行
        h2.sec-title 数据表与视图
          span.g-lab 数据表
            ［下拉「员工花名册（256 条）」］ 员工花名册（256 条） 门店清单（48 条）
          span.g-lab 视图
            ［下拉「全部记录（256 条）」］ 全部记录（256 条） 在职（231 条）
          h2.sec-title 按哪个字段的值分发
          span.sec-aux 共 3 个值
          span.g-lab 分发依据
            ［下拉「部门（单选）」］ 部门（单选） 所属区域（多选） 岗位（文本，不能作为依据）
        p.hint 只能选单选或多选字段，单次最多 20 个值。多选字段一条记录含多个值时，会分别写入各值对应的表。
        div.seg〔分发方式〕
          ［按钮］〔当前〕 分发到已有表
          ［按钮］ 自动建表
        p.hint#d4ModeHint 只向已配对的表分发，没配对的值留在源表不动。
          h2.sec-title 每个值分发到哪张表
          ［按钮］〔点击后提示：已按表名自动配对 2 个值〕 按表名自动配对
            span.val-tag 华东
              ［下拉「华东分表」］ 华东分表 华南分表 不分发，留在源表
            span.val-tag 华南
              ［下拉「华南分表」］ 华东分表 华南分表 不分发，留在源表
            span.val-tag 华北
              ［下拉「不分发，留在源表」］ 不分发，留在源表 华东分表 华南分表
            ↳ 平时不显示（span.val-note#unmatchedNote）：
            span.val-note#unmatchedNote 新建数据表「华北」
              span.tag 待新建
        p.hint#unmatchedHint 「华北」还没有配对的表：这 32 条记录会留在源表，回执里会写明未匹配的值和条数。
              div.label 拆出的记录写入哪些字段
              span.check-desc 姓名、工号、岗位、入职日期、直属主管（5 个）
            ［按钮］〔点击后提示：演示：在这里勾选要写入的字段〕 选择
              div.label 分发后删除原始记录
              span.check-desc#d4DelDesc 默认是复制：写入目标表，源表保留。
            ［按钮］#d4DelSwitch 分发后删除原始记录
        ↳ 平时不显示（div.alert#d4DelAlert）：
            div.alert-title 有值没配到表的记录，不会被删除
            p.alert-desc 多选字段只配了部分值时，原始记录保留，报告里会单列这些记录，避免丢数据。
          div.alert-title 重跑不会重复
          p.alert-desc 按 Source Record ID 判断，每张目标表第二次都新增 0 行。记录后来改了值，只会写进新值对应的表，旧表里的行不会自动搬走。
      ［链接］→split-rows.html  回首页
        ［链接］→split-preview--d4.html #btnD4Preview 预览
```

### split-d4.html?create=1（与默认状态不同的地方）

这个状态里新增或变化的行：

          ［按钮］ 分发到已有表
          ［按钮］〔当前〕 自动建表
        p.hint#d4ModeHint 没配对的值会按字段值自动建一张新表，执行前需要你再确认一次。新表照这张表的结构建，带不过去的字段类型会降级。
            ↳ 平时不显示（div.select-wrap#unmatchedSelect）：
              ［下拉「不分发，留在源表」］ 不分发，留在源表华东分表华南分表
        p.hint#unmatchedHint 「华北」没有已配对的表：将新建数据表「华北」，并写入 32 条记录。
        ［链接］→split-preview--d4.html?create=1 #btnD4Preview 预览

默认状态里有、这个状态里不再显示的行：

          ［按钮］〔当前〕 分发到已有表
          ［按钮］ 自动建表
        p.hint#d4ModeHint 只向已配对的表分发，没配对的值留在源表不动。
              ［下拉「不分发，留在源表」］ 不分发，留在源表 华东分表 华南分表
            ↳ 平时不显示（span.val-note#unmatchedNote）：
        p.hint#unmatchedHint 「华北」还没有配对的表：这 32 条记录会留在源表，回执里会写明未匹配的值和条数。
        ［链接］→split-preview--d4.html #btnD4Preview 预览

## split-exec.html

```
        span.topbar-mode#execTitle 正在拆分 · 请勿关闭面板
        span.tag 运行中
        span.step-dot 1
        span 选数据
        span.step-dot 2
        span 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
          div.alert-title 数据正在浏览器本地分批写入
          p.alert-desc 离开或关闭侧边栏前会弹出二次确认；即使意外中断，已写入的批次保留，重跑时只补没写完的行。
      section.phase-card〔阶段 1 读源表进度〕
            span#ph1Title 阶段 1 / 2 · 读取源记录
          span.tag 已完成
          span#ph1MetaL 已读取「订单明细」· 58 条是以前拆出的行
          span#ph1MetaR 184 / 184 条
      section.phase-card〔阶段 2 写入进度〕
            span#ph2Title 阶段 2 / 2 · 写入拆分行
          span.tag#ph2Pct 68%
          span#ph2MetaL 正在写入第 9 / 13 批 · 预计剩余 12 秒
          span#ph2MetaR 212 / 312 行
          span.stat-num#stWritten 212
          span.stat-lab 已写入
          span.stat-num#stSkip 58
          span.stat-lab 已跳过
          span.stat-num#stLeft 100
          span.stat-lab 剩余
          span.stat-num 0
          span.stat-lab 失败
          div.alert-title 接口短暂限频，正在自动重试（第 1 次）
          p.alert-desc#retryDesc 无需刷新页面，稍等片刻会自动继续写入第 9 批。
      ↳ 平时不显示（div.alert#delNote）：
          div.alert-title#delNoteTitle 全部拆出行写成功后，才会删除对应的原始记录
          p.alert-desc#delNoteDesc 写了一半失败的源记录保留原行，报告里会列明。
      ↳ 平时不显示（div.alert#createNote）：
          div.alert-title 先建表，再写入；建表失败就不会执行
          p.alert-desc 不会建出半截表。建表期间，这个多维表格里别的新建数据表的操作要稍等一下，避免同时建出两张同名的表。
      ［按钮］#btnStop 停止
        ［链接］→split-report.html #btnReport 完成并查看报告
  ↳ 平时不显示（div.overlay#stopModal）：
  div.overlay#stopModal
      h2.modal-title#stopTitle 确认停止本次拆分？
        p 停止后，做完当前这一批就停下，不再写后面的批次。
        p.hint#stopHint 已写入的 212 行保留，不会回滚。之后按相同配置重跑，只会补没写完的行，不会重复。
        ［按钮］ 继续执行
        ［按钮］#btnStopConfirm 确认停止
```

### split-exec.html?del=1（与默认状态不同的地方）

这个状态里新增或变化的行：

        ［链接］→split-report.html?del=1 #btnReport 完成并查看报告

默认状态里有、这个状态里不再显示的行：

      ↳ 平时不显示（div.alert#delNote）：
        ［链接］→split-report.html #btnReport 完成并查看报告

### split-exec.html?d4=1（与默认状态不同的地方）

这个状态里新增或变化的行：

        span.topbar-mode#execTitle 正在分发 · 请勿关闭面板
          span#ph1MetaL 已读取「员工花名册」全部记录视图
          span#ph1MetaR 256 / 256 条
            span#ph2Title 阶段 2 / 2 · 写入各目标表
          span.tag#ph2Pct 75%
          span#ph2MetaL 正在写入第 4 / 4 批 · 预计剩余 2 秒
          span#ph2MetaR 168 / 224 条
          span.stat-num#stWritten 168
          span.stat-num#stSkip 0
          span.stat-num#stLeft 56
          p.alert-desc#retryDesc 无需刷新页面，稍等片刻会自动继续写入第 4 批。
        ［链接］→split-report.html?d4=1 #btnReport 完成并查看报告
        p.hint#stopHint 已写入的 168 条保留，不会回滚。之后按相同配置重跑，只会补没写完的条，不会重复。

默认状态里有、这个状态里不再显示的行：

        span.topbar-mode#execTitle 正在拆分 · 请勿关闭面板
          span#ph1MetaL 已读取「订单明细」· 58 条是以前拆出的行
          span#ph1MetaR 184 / 184 条
            span#ph2Title 阶段 2 / 2 · 写入拆分行
          span.tag#ph2Pct 68%
          span#ph2MetaL 正在写入第 9 / 13 批 · 预计剩余 12 秒
          span#ph2MetaR 212 / 312 行
          span.stat-num#stWritten 212
          span.stat-num#stSkip 58
          span.stat-num#stLeft 100
          p.alert-desc#retryDesc 无需刷新页面，稍等片刻会自动继续写入第 9 批。
        ［链接］→split-report.html #btnReport 完成并查看报告
        p.hint#stopHint 已写入的 212 行保留，不会回滚。之后按相同配置重跑，只会补没写完的行，不会重复。

### split-exec.html?d4=1&create=1（与默认状态不同的地方）

这个状态里新增或变化的行：

        span.topbar-mode#execTitle 正在分发 · 请勿关闭面板
          span#ph1MetaL 已读取「员工花名册」全部记录视图
          span#ph1MetaR 256 / 256 条
            span#ph2Title 阶段 2 / 2 · 写入各目标表
          span.tag#ph2Pct 66%
          span#ph2MetaL 正在写入第 3 / 4 批 · 预计剩余 8 秒
          span#ph2MetaR 168 / 256 条
          span.stat-num#stWritten 168
          span.stat-num#stSkip 0
          span.stat-num#stLeft 88
          p.alert-desc#retryDesc 无需刷新页面，稍等片刻会自动继续写入第 3 批。
        ［链接］→split-report.html?d4=1&create=1 #btnReport 完成并查看报告
        p.hint#stopHint 已写入的 168 条保留，不会回滚。之后按相同配置重跑，只会补没写完的条，不会重复。

默认状态里有、这个状态里不再显示的行：

        span.topbar-mode#execTitle 正在拆分 · 请勿关闭面板
          span#ph1MetaL 已读取「订单明细」· 58 条是以前拆出的行
          span#ph1MetaR 184 / 184 条
            span#ph2Title 阶段 2 / 2 · 写入拆分行
          span.tag#ph2Pct 68%
          span#ph2MetaL 正在写入第 9 / 13 批 · 预计剩余 12 秒
          span#ph2MetaR 212 / 312 行
          span.stat-num#stWritten 212
          span.stat-num#stSkip 58
          span.stat-num#stLeft 100
          p.alert-desc#retryDesc 无需刷新页面，稍等片刻会自动继续写入第 9 批。
      ↳ 平时不显示（div.alert#createNote）：
        ［链接］→split-report.html #btnReport 完成并查看报告
        p.hint#stopHint 已写入的 212 行保留，不会回滚。之后按相同配置重跑，只会补没写完的行，不会重复。

### split-exec.html?d4=1&del=1（与默认状态不同的地方）

这个状态里新增或变化的行：

        span.topbar-mode#execTitle 正在分发 · 请勿关闭面板
          span#ph1MetaL 已读取「员工花名册」全部记录视图
          span#ph1MetaR 256 / 256 条
            span#ph2Title 阶段 2 / 2 · 写入各目标表
          span.tag#ph2Pct 75%
          span#ph2MetaL 正在写入第 4 / 4 批 · 预计剩余 2 秒
          span#ph2MetaR 168 / 224 条
          span.stat-num#stWritten 168
          span.stat-num#stSkip 0
          span.stat-num#stLeft 56
          p.alert-desc#retryDesc 无需刷新页面，稍等片刻会自动继续写入第 4 批。
          div.alert-title#delNoteTitle 记录写进目标表之后，才会删除对应的原始记录
          p.alert-desc#delNoteDesc 有值没配到表的记录不会删除，报告里会列明。
        ［链接］→split-report.html?d4=1&del=1 #btnReport 完成并查看报告
        p.hint#stopHint 已写入的 168 条保留，不会回滚。之后按相同配置重跑，只会补没写完的条，不会重复。

默认状态里有、这个状态里不再显示的行：

        span.topbar-mode#execTitle 正在拆分 · 请勿关闭面板
          span#ph1MetaL 已读取「订单明细」· 58 条是以前拆出的行
          span#ph1MetaR 184 / 184 条
            span#ph2Title 阶段 2 / 2 · 写入拆分行
          span.tag#ph2Pct 68%
          span#ph2MetaL 正在写入第 9 / 13 批 · 预计剩余 12 秒
          span#ph2MetaR 212 / 312 行
          span.stat-num#stWritten 212
          span.stat-num#stSkip 58
          span.stat-num#stLeft 100
          p.alert-desc#retryDesc 无需刷新页面，稍等片刻会自动继续写入第 9 批。
      ↳ 平时不显示（div.alert#delNote）：
          div.alert-title#delNoteTitle 全部拆出行写成功后，才会删除对应的原始记录
          p.alert-desc#delNoteDesc 写了一半失败的源记录保留原行，报告里会列明。
        ［链接］→split-report.html #btnReport 完成并查看报告
        p.hint#stopHint 已写入的 212 行保留，不会回滚。之后按相同配置重跑，只会补没写完的行，不会重复。

## split-params.html

```
        ［按钮］ 自动化拆分
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
          ［链接］→split-rows.html  选择拆分方式（原型演示）
      ↳ 平时不显示（div.alert#dangerTopBar）：
          div.alert-title 高危参数：已开启「拆分后删除原始记录」
          p.alert-desc 每次执行都会在拆分成功后删除源记录；某条记录的拆出行没有全部写成功时，这条记录会保留。
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码默认掩码显示，且不写入本地导出 JSON。
      section.sec〔触发方式〕
          h2.sec-title 什么时候拆
        div.seg〔触发方式〕
          ［按钮］ 整张表
          ［按钮］ 按视图
          ［按钮］〔当前〕 按新增记录
        ↳ 平时不显示（div）：
          p.hint 每次触发都检查整张表，只拆还没拆过的记录。适合定时触发。
        ↳ 平时不显示（div）：
            span.g-lab 视图
              ［下拉「待拆分（126 条）」］ 待拆分（126 条） 全部记录（184 条）
          p.hint 只处理视图里可见、并且还没拆过的记录。
              div.alert-title 用「新增记录」触发时，请加一道筛选
              p.alert-desc 筛选条件选「Source Record ID 为空」。这样拆出来的行不会再触发一次，也省下没必要的请求。
                span.row-title 只拆触发的那一条
                span.row-desc 不扫全表，新增一条拆一条
                span.row-title 拆出的行再次触发时，直接跳过
                span.row-desc 这些行带着 Source Record ID，回执显示「已跳过」
      section.sec〔拆分规则〕
          h2.sec-title 拆什么
          ［链接］→split-config.html?step=2  修改规则
            span 数据表
            span 订单明细
            span 待拆字段
            span 标签（逗号「,」）、负责人
            span 组合方式
            span 按位置配对
            span 同步字段
            span 订单编号、金额、下单日期（3 个）
        p.hint 规则和「拆分一次」共用同一份，手动预览看到的，就是自动化会做的。
      section.sec〔其它参数〕
        h2.sec-title 其它参数
              div.label 只有一个值的记录
                ［下拉「保留一行（默认）」］#singleSelect 保留一行（默认） 跳过不处理
              span.check-desc 保留一行：这类记录也照常写出一行拆分结果。跳过不处理：这类记录原样留着，不写任何拆分行；开了「拆分后删除原始记录」也不会删它。
              div.label 写入位置
                ［下拉「写回本表」］#targetSelect 写回本表 拆到其它表「订单明细-拆分明细」 按值分表（按「部门」分发到多张表）
              span.check-desc 拆出的行写回哪张表。按值分表是按某个字段的值，把记录分发到对应的表。
          ↳ 平时不显示（div.opt-row#dispatchRow）：
              div.label 按哪个字段的值分发
                ［下拉「部门（单选）」］#dispatchField 部门（单选） 区域（多选）
              span.check-desc 只能用单选或多选字段。没有配对的值留在源表不动，回执里会列出来。
          ↳ 平时不显示（div.listBox#dispatchMap）：
              span.tag 1
              span 部门 = 华东
              span.map-arrow →
              span 华东分表
              span.tag 2
              span 部门 = 华南
              span.map-arrow →
              span 华南分表
              div.label 拆分后删除原始记录
              span.check-desc 每条源记录的全部拆出行写成功后才删除。
            ［按钮］#delSwitch 拆分后删除原始记录
      ↳ 平时不显示（section.sec#firstRunSec）：
      section.sec〔首次运行确认〕#firstRunSec
            div.alert-title 表里有历史数据时，第一次运行会被拒绝执行
            p.alert-desc 表里有数据、又没有 Source Record ID 时，服务端分不清哪些记录已经拆过，第一次会直接拒绝执行，并在回执里提示先确认「已排除历史已拆数据」。处理好了再勾选下面这一项。
        ［复选框·未勾］#firstRunAck 我已确认：表里原版拆出的历史行已经清理，或者接受这一次出现重复
      section.sec〔授权码〕
          label.label 多维表格授权码（PersonalBaseToken）
            span.req *
          ［按钮］ 拿不到授权码？
          ［输入框「DEMO-TOKEN-0000000000」］#tokenInput 多维表格授权码
          ［按钮］ 显示
        p.hint 第一次查看「最近的执行」时，要用它在网页上验证一次，签发任务管理凭据。
      section.listBox〔执行回执消息推送配置〕
        ［按钮］〔未展开〕 飞书群机器人回执推送（可选） 仅异常推送
        ↳ 平时不显示（div.coll-body#d6Body）：
          label.label 飞书群自定义机器人 Webhook URL
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0001」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示
          p.hint 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址。地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅失败/失效/终止
              ［按钮］ 每次都推
              div.alert-title 需要通知到个人？用飞书自动化自带的节点
              p.alert-desc 在接收回执的那条自动化流程末尾，加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/split-rows〕 复制地址
        pre.code-box#paramsPre
          │ POST https://split-merge.snapdiff.app/api/v1/split-rows
          │ {
          │   "mode": "record",
          │   "app_token": "••••••••••••",
          │   "table_id": "tblOrderDm",
          │   "split_fields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "sync_fields": ["订单编号", "金额", "下单日期"],
          │   "sync_single_value": true,
          │   "target_table_id": null,
          │   "delete_source": false,
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "base_token": "••••••••••••"
          │ }
          │         复制请求体
          div.alert-title 每次执行都有回执
          p.alert-desc 写明拆了多少条、跳过多少条、失败多少条及原因。想把回执推到飞书群，在上面的「飞书群机器人回执推送」里填机器人地址。
      ［链接］→split-rows.html  回首页
        ［按钮］〔点击后提示：参数已生成并复制。把它粘贴到多维表格自动化的「发送请求」节点〕#btnGen 生成参数
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 开启「拆分后删除原始记录」？
            div.alert-title 自动化每次执行，都会在拆分成功后删除源记录，此操作不可撤销
            p.alert-desc 每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在回执里列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］#btnDelCancel 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认开启
  ↳ 平时不显示（div.overlay#adminGuideModal）：
  div.overlay#adminGuideModal
      h2.modal-title#adminGuideTitle 向文档管理员获取授权码
        p.hint 授权码只能由多维表格的所有者或管理员在网页端生成。复制下面说明发给管理员即可：
        pre.code-box
          │ 你好，我正在为《门店月度台账》配置「墨格字段拆行」的自动化拆分，需要你协助：在飞书网页端打开这个多维表格，在「插件市场」里点「自定义插件」，再在自定义插件面板点「获取授权码」，把生成的授权码私发给我。人员离职或要收回权限时，随时可以在同一入口关闭或更新授权码。
        p.hint 授权码默认永久有效，只能在多维表格网页端关闭或更新；要停掉这条自动化，直接在飞书自动化里关掉那条流程。
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已复制向管理员申请授权码的说明话术〕 一键复制发给管理员
```

### split-params.html?trig=view（与默认状态不同的地方）

这个状态里新增或变化的行：

          ［按钮］〔当前〕 按视图
          ［按钮］ 按新增记录
          │   "mode": "view",
          │   "view_id": "vewPending",
          │   "first_run_ack": false,

默认状态里有、这个状态里不再显示的行：

          ［按钮］ 按视图
          ［按钮］〔当前〕 按新增记录
      ↳ 平时不显示（section.sec#firstRunSec）：
          │   "mode": "record",

## split-preview--blocked.html

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
          ［链接］→split-rows.html  选择拆分方式（原型演示）
        span.tag 免授权码
      ［链接］→split-config.html  1 选数据
      ［链接］→split-config.html?step=2  2 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
        h1.page-title 拆分前预览
        span.tag 已阻断
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［链接］→split-preview.html  预览通过
          span.state-link 超限阻断
          ［链接］→split-preview--error.html  预检报错
          ［链接］→split-preview--legacy.html  老用户首跑
          div.alert-title 「两两组合」下有 2 条记录会超过单条上限 200 行，最多的一条拆出 300 行
          p.alert-desc 已阻断，不会写入任何行。为了让一条记录拆出的行能一次写完、不留半截，一条记录最多拆出 200 行。
            ［链接］→split-config.html?step=2  回去改为「按位置配对」
      section.sec〔触发熔断的源记录〕
        h2.sec-title 触及上限的源记录（2 条）
              span.row-title ORD-2026-117
              span.row-desc 标签 20 个值 × 负责人 15 个值 = 300 行
            span.tag 超限
              span.row-title ORD-2026-089
              span.row-desc 标签 18 个值 × 负责人 14 个值 = 252 行
            span.tag 超限
              span.row-title 其余 124 条源记录
              span.row-desc 合计 1,010 行，未超限
            span.tag 正常
        p.hint 其余 124 条都只拆出几行，超限的是值特别多的这 2 条。除了改回「按位置配对」，也可以减少这两条记录里的值。自动化拆分遇到同样的情况也会拦住。
        span.num 单条最多 300 行（上限 200）
        span 已阻断
      ［链接］→split-config.html?step=2  上一步
        span.btn-primary〔不可点〕#btnStart 开始拆分
```

## split-preview--d4.html

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
          ［链接］→split-rows.html  选择拆分方式（原型演示）
        span.tag 免授权码
        span.step-dot 1
        span 选数据
      ［链接］→split-d4.html  2 配规则
        span.step-dot 3
        span 预览
      ［链接］→split-exec.html?d4=1  4 执行
        h1.page-title 按值分表 · 预览
        span.tag 预检通过
          span.stat-num 256
          span.stat-lab 源记录
          span.stat-num#stWrite 224
          span.stat-lab 将写入
          span.stat-num#stStay 32
          span.stat-lab 留在源表
          span.stat-num#stTables 2
          span.stat-lab 涉及目标表
      section.sec〔每个值的去向〕
          h2.sec-title 每个值的去向
          span.sec-aux 按「部门」分发
              th 值
              th 目标表
              th 写入行数
              td.cell-key 华东
              td 华东分表
              td.num 128
              td.cell-key 华南
              td 华南分表
              td.num 96
              td.cell-key 华北
              td.cell-empty#cellUnmatched 未配对
              td.num 32
        p.hint#unmatchedHint 未匹配值「华北」的 32 条记录留在源表，回执里会写明。
            div.label 为没配对的值自动建表
            span.check-desc 新表名用字段值，照这张表的结构建；带不过去的字段类型会降级。
          ［按钮］#createSwitch 为没配对的值自动建表
      ↳ 平时不显示（div#createBlock）：
        section.sec〔待新建的表〕
            h2.sec-title 将新建 1 张数据表
            span.tag 需确认
                span.row-title 华北
                span.row-desc 写入 32 条记录
              span.tag 待新建
          p.hint 本次 1 张（上限 20 张）。建表期间，这个多维表格里别的新建数据表的操作要稍等一下，避免同时建出两张同名的表。
        section.sec〔新表里会降级的字段〕
          h2.sec-title 新表里会降级的字段
                span.row-title 工号（自动编号）
              span.sec-aux → 文本（存当前值）
                span.row-title 入职日期（创建时间）
              span.sec-aux → 日期时间
                span.row-title 录入人（创建人）
              span.sec-aux → 人员
                span.row-title 考勤记录（双向关联）
              span.sec-aux → 单向关联
                span.row-title 入职流程（流程）
              span.sec-aux 不建这一列
          p.hint 其余可写的数据字段照这张表原样建列。记录只写入上面勾选的 5 个字段，其余列留空。
          div.alert-title#copyTitle 默认是复制，源表记录保留
          p.alert-desc#copyDesc 重跑时按 Source Record ID 判断，每张目标表第二次都新增 0 行。
      ［链接］→split-d4.html  上一步
        ［链接］→split-exec.html?d4=1 #btnGo 确认并分发
        ↳ 平时不显示（button.btn-primary#btnGoCreate）：
        ［按钮］#btnGoCreate 确认并分发
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 分发后删除 224 条原始记录？
            div.alert-title#delImpact 将删除《员工花名册》里的 224 条原始记录，此操作不可撤销；「华北」的 32 条没有配对的表，不会删除
            p.alert-desc 记录写进目标表之后才会删除。写失败的记录保留原行，报告里会列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］#btnDelCancel 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认分发并删除原始记录
  ↳ 平时不显示（div.overlay#createModal）：
  div.overlay#createModal
      h2.modal-title#createTitle 将新建 1 张数据表「华北」？
            div.alert-title 会在这个多维表格里新建 1 张数据表，并写入 32 条记录
            p.alert-desc 需要你有新建数据表的权限。没有权限时这次分发不会执行，也不会建出半截表。
        ［复选框·未勾］#createAck 已知晓将新建 1 张数据表
        ［按钮］#btnCreateCancel 取消
        ［按钮·不可点］〔不可点〕#btnCreateConfirm 确认新建并分发
```

### split-preview--d4.html?create=1（与默认状态不同的地方）

这个状态里新增或变化的行：

          span.stat-num#stWrite 256
          span.stat-num#stStay 0
          span.stat-num#stTables 3
              td#cellUnmatched 新建「华北」
        p.hint#unmatchedHint 「华北」没有已配对的表：将新建数据表「华北」，并写入 32 条记录。
        ↳ 平时不显示（a.btn-primary#btnGo）：

默认状态里有、这个状态里不再显示的行：

          span.stat-num#stWrite 224
          span.stat-num#stStay 32
          span.stat-num#stTables 2
              td.cell-empty#cellUnmatched 未配对
        p.hint#unmatchedHint 未匹配值「华北」的 32 条记录留在源表，回执里会写明。
      ↳ 平时不显示（div#createBlock）：
        ↳ 平时不显示（button.btn-primary#btnGoCreate）：

### split-preview--d4.html?del=1（与默认状态不同的地方）

这个状态里新增或变化的行：

          div.alert-title#copyTitle 分发后会删除原始记录，无法撤销
          p.alert-desc#copyDesc 各值都写进目标表之后，才删除对应的原始记录。没有配对的值的记录不会删除，留在源表。重跑时按 Source Record ID 判断，不会重复写入。

默认状态里有、这个状态里不再显示的行：

          div.alert-title#copyTitle 默认是复制，源表记录保留
          p.alert-desc#copyDesc 重跑时按 Source Record ID 判断，每张目标表第二次都新增 0 行。

### split-preview--d4.html?create=1&del=1（与默认状态不同的地方）

这个状态里新增或变化的行：

          span.stat-num#stWrite 256
          span.stat-num#stStay 0
          span.stat-num#stTables 3
              td#cellUnmatched 新建「华北」
        p.hint#unmatchedHint 「华北」没有已配对的表：将新建数据表「华北」，并写入 32 条记录。
          div.alert-title#copyTitle 分发后会删除原始记录，无法撤销
          p.alert-desc#copyDesc 各值都写进目标表之后，才删除对应的原始记录。没有配对的值的记录不会删除，留在源表。重跑时按 Source Record ID 判断，不会重复写入。
        ↳ 平时不显示（a.btn-primary#btnGo）：

默认状态里有、这个状态里不再显示的行：

          span.stat-num#stWrite 224
          span.stat-num#stStay 32
          span.stat-num#stTables 2
              td.cell-empty#cellUnmatched 未配对
        p.hint#unmatchedHint 未匹配值「华北」的 32 条记录留在源表，回执里会写明。
      ↳ 平时不显示（div#createBlock）：
          div.alert-title#copyTitle 默认是复制，源表记录保留
          p.alert-desc#copyDesc 重跑时按 Source Record ID 判断，每张目标表第二次都新增 0 行。
        ↳ 平时不显示（button.btn-primary#btnGoCreate）：

## split-preview--error.html

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
          ［链接］→split-rows.html  选择拆分方式（原型演示）
        span.tag 免授权码
      ［链接］→split-config.html  1 选数据
      ［链接］→split-config.html?step=2  2 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
        h1.page-title 拆分前预览
        span.tag 预检未通过
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［链接］→split-preview.html  预览通过
          ［链接］→split-preview--blocked.html  超限阻断
          span.state-link 预检报错
          ［链接］→split-preview--legacy.html  老用户首跑
          div.alert-title 已拦截本次执行，未写入任何数据
          p.alert-desc 有 2 项必须先处理的问题。处理后点「重新预检」。
      section.sec〔必须先处理的问题〕
          h2.sec-title 必须先处理（2 项）
          span.tag 阻断
              span.err-loc 订单明细 · Source Split Index
              span.tag 类型冲突
            p.err-reason 表里已有同名字段，当前是「文本」。溯源字段「Source Split Index」必须是数字。
              span.err-k 原因：
            p.err-fix 把它改成「数字」类型；或改个名字，让插件重新建一个。
              span.err-k 修法：
              span.err-loc 订单明细 · 没有编辑权限
              span.tag 无权限
            p.err-reason 当前账号只能查看这张表，不能新增和编辑记录。
              span.err-k 原因：
            p.err-fix 请文档所有者给你开通这张表的编辑权限。
              span.err-k 修法：
      section.sec〔不拦截的提醒〕
          h2.sec-title 不拦截，执行时会这样处理（2 项）
          span.tag 提醒
              span.err-loc 6 条记录的「标签」是空的
            p.err-fix 按位置配对时「标签」这一列留空，其它字段照常拆分。
              span.err-loc 9 条记录的「标签」和「负责人」都只有 1 个值
            p.err-fix 只拆出 1 行。这类记录也照常保留一行拆分结果，和其它记录一样带上溯源字段。
      ［链接］→split-config.html?step=2  返回修改
        ［按钮］〔点击后提示：重新预检：仍有 2 项未处理，已拦截〕 重新预检
```

## split-preview--legacy.html

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
          ［链接］→split-rows.html  选择拆分方式（原型演示）
        span.tag 免授权码
      ［链接］→split-config.html  1 选数据
      ［链接］→split-config.html?step=2  2 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
        h1.page-title 拆分前预览
        span.tag 需要你确认
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［链接］→split-preview.html  预览通过
          ［链接］→split-preview--blocked.html  超限阻断
          ［链接］→split-preview--error.html  预检报错
          span.state-link 老用户首跑
          div.alert-title 这张表里有 412 行历史数据，但没有 Source Record ID 字段
          p.alert-desc 这些行可能是用原版插件拆出来的。没有溯源字段，插件分不清哪些记录是没拆过的，当前视图里的 184 条会全部再拆一遍。想避开重复，可以换一个只含未拆记录的视图。
            ［链接］→split-config.html  改选只含未拆记录的视图
      section.card〔继续后的影响〕
        div.label 继续之后会发生什么
              span.row-title 对全部 184 条源记录执行拆分
              span.row-desc 当前视图里全部可见的原始记录，包括以前用原版拆过的 58 条
              span.row-title 以前拆过的源记录会再拆一遍
              span.row-desc 这一次会产生重复行
            span.tag 注意
              span.row-title 执行时自动新建两个溯源字段
              span.row-desc 之后再重跑，就不会再重复
        ［复选框·未勾］#legacyAck 我已确认：表里原版拆出的历史行已经清理，或者接受这一次出现重复
          div.alert-title 自动化拆分遇到同样情况，第一次会直接拒绝执行
          p.alert-desc 回执里会提示先确认「已排除历史已拆数据」，在自动化拆分的参数页勾选确认后才执行。
            ［链接］→split-params.html  去生成自动化参数
      ［链接］→split-config.html?step=2  返回修改
        ［链接·不可点］→split-preview.html 〔不可点〕#btnContinue 确认并继续
```

## split-preview.html

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
          ［链接］→split-rows.html  选择拆分方式（原型演示）
        span.tag 免授权码
      ［链接］→split-config.html  1 选数据
      ［链接］→split-config.html?step=2  2 配规则
        span.step-dot 3
        span 预览
      ［链接］→split-exec.html  4 执行
        h1.page-title 拆分前预览
        span.tag 预检通过
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          span.state-link 预览通过
          ［链接］→split-preview--blocked.html  超限阻断
          ［链接］→split-preview--error.html  预检报错
          ［链接］→split-preview--legacy.html  老用户首跑
        ［按钮］ 精确
        ［按钮］ 大表抽样
        ［按钮］ 演示：删除原始记录的确认
        span.demo-note 精确还是抽样，真实产品里由源表的行数决定；删除确认在勾了「拆分后删除原始记录」后才会出现。
          span.stat-num#stSrc 126
          span.stat-lab 待拆源记录
          span.stat-num#stRows 312
          span.stat-lab 将新增行
          span.stat-num#stSkip 58
          span.stat-lab 已拆过跳过
          span.stat-num 0
          span.stat-lab 预计失败
      p.hint#repairNote 将新增的 312 行里，有 2 行是补齐上次中断时没写完的。
      ↳ 平时不显示（div.alert#sampleAlert）：
          div.alert-title 源表超过 20,000 行，数字是抽样估算的
          p.alert-desc 抽了前 200 条源记录试算，平均每条拆出 2.0 行，再乘以行数得出下面的数字。执行时按实际拆出的行数计数，到了上限会立即停下，报告里列出触顶的源记录。在浏览器里拆这么多行要十几分钟，中途关掉面板会中断。
            ［链接］→split-params.html  改用自动化拆分
      section.sec〔样例拆分结果〕
          h2.sec-title#sampleTitle 样例 · 前 2 条源记录
          span.sec-aux 按位置配对
            span.label ORD-2026-001
            span.tag 拆出 3 行
          p.hint 标签：加急, 礼盒, 开票（3 个值）· 负责人：周敏、李伟（2 个值）
                th 序号
                th 标签
                th 负责人
                td.cell-key 1
                td.cell-hl 加急
                td.cell-hl 周敏
                td.cell-key 2
                td.cell-hl 礼盒
                td.cell-hl 李伟
                td.cell-key 3
                td.cell-hl 开票
                td.cell-empty 空
            span.label ORD-2026-003
            span.tag 拆出 3 行
          p.hint 标签：加急, 开票（2 个值）· 负责人：王芳、赵磊、孙倩（3 个值）
                th 序号
                th 标签
                th 负责人
                td.cell-key 1
                td.cell-hl 加急
                td.cell-hl 王芳
                td.cell-key 2
                td.cell-hl 开票
                td.cell-hl 赵磊
                td.cell-key 3
                td.cell-empty 空
                td.cell-hl 孙倩
        p.hint 每行同时带上同步字段的原值（订单编号、金额、下单日期），并写入 Source Record ID 与 Source Split Index。
        span.num 单条最多 6 行（上限 200）· 本次合计 312 行
        span#fuseState 正常
          div.alert-title#misTitle 4 条源记录的两个字段值个数不一样
          p.alert-desc#misDesc 按「短的留空」处理，报告里会单列这 4 条。
          h2.sec-title 写入方式
          ［链接］→split-config.html?step=2  修改
              span.row-title 写回本表 · 存为独立记录
              span.row-desc 原始记录保留
              span.row-title 溯源字段已就绪
              span.row-desc Source Record ID、Source Split Index
            span.tag 已存在
              span.row-title 重跑不会重复
              span.row-desc 按溯源字段判断，第二次新增 0 行
      ［链接］→split-config.html?step=2  上一步
        ［链接］→split-exec.html #btnStart 开始拆分
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 拆分后删除 126 条原始记录？
            div.alert-title 将永久删除《订单明细》当前视图里的 126 条原始记录，此操作不可撤销
            p.alert-desc 每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在报告里列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认删除并拆分
```

### split-preview.html?sample=1（与默认状态不同的地方）

这个状态里新增或变化的行：

          span.stat-num#stSrc 22,500
          span.stat-num#stRows 45,000
          span.stat-num#stSkip 2,100
      p.hint#repairNote 这三个数字是抽样估算的约数，其中也含上次中断要补齐的 2 行。
          h2.sec-title#sampleTitle 样例 · 抽样的前 2 条源记录
        span.num 单条最多 6 行（上限 200）· 本次合计约 45,000 行（上限 50,000）
        span#fuseState 已到 90%，接近上限
          div.alert-title#misTitle 抽样里有 7 条源记录的两个字段值个数不一样
          p.alert-desc#misDesc 按「短的留空」处理，报告里会单列全部这样的记录。

默认状态里有、这个状态里不再显示的行：

          span.stat-num#stSrc 126
          span.stat-num#stRows 312
          span.stat-num#stSkip 58
      p.hint#repairNote 将新增的 312 行里，有 2 行是补齐上次中断时没写完的。
      ↳ 平时不显示（div.alert#sampleAlert）：
          h2.sec-title#sampleTitle 样例 · 前 2 条源记录
        span.num 单条最多 6 行（上限 200）· 本次合计 312 行
        span#fuseState 正常
          div.alert-title#misTitle 4 条源记录的两个字段值个数不一样
          p.alert-desc#misDesc 按「短的留空」处理，报告里会单列这 4 条。

## split-report.html

```
        ［按钮］ 执行报告
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
          ［链接］→split-rows.html  选择拆分方式（原型演示）
        div.seg〔切换报告状态〕
          ［按钮］〔当前〕#tabDone 已完成
          ［按钮］#tabStopped 手动停止
          div.alert-title#doneTitle 拆分完成（耗时 9.6 秒）
          p.alert-desc#doneDesc 312 行已写入「订单明细」，原始记录保留。重跑会自动跳过这 126 条。
      ↳ 平时不显示（div.alert#bannerStopped）：
          div.alert-title#stoppedTitle 已按你的要求停止（停在第 9 / 13 批）
          p.alert-desc#stoppedDesc 已写入的 212 行保留，剩余 100 行未写入；按相同配置重跑只会补齐这些行，不会重复。
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 126
            span.stat-lab#s1l 源记录
            span.stat-num#s2n 312
            span.stat-lab#s2l 新增行
            span.stat-num#s3n 58
            span.stat-lab#s3l 跳过
            span.stat-num#s4n 2
            span.stat-lab#s4l 其中补齐
            span.stat-num#s5n 0
            span.stat-lab#s5l 失败
      section.sec〔处理明细〕
          h2.sec-title 明细
              span.row-title 两个字段值个数不一致
              span.row-desc 短的留空，没有丢值
            span.tag 4 条
              span.row-title 修复补齐不完整父记录
              span.row-desc 上次中断的半组已按序号补齐，计入新增行
            span.tag 2 条
          ↳ 平时不显示（div.row#rowUndeleted）：
              span.row-title 已拆未删补删
              span.row-desc 上次拆完但没删成的源记录，这次补删
            span.tag 1 条
          ↳ 平时不显示（div.row#rowUnmatched）：
              span.row-title 未匹配值「华北」
              span.row-desc 没有配对的表，记录留在源表
            span.tag 32 条
          ↳ 平时不显示（div.row#rowNewTable）：
              span.row-title 新建数据表「华北」
              span.row-desc#newTableDesc 写入 32 条记录
            span.tag#newTableTag 1 张
              span.row-title#rowOriginTitle 原始记录
              span.row-desc#rowOriginDesc 没有开启「拆分后删除原始记录」，全部保留
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 0 条）
          ［按钮］〔点击后提示：已导出执行明细 CSV（含源记录 ID、拆出行序号与失败原因）〕 导出明细
              span.row-title 没有失败的记录
            span.tag#failTag 全部成功
        span 执行编号：
          strong.mono RUN-20261214-9B4E07
        span.sec-aux 2026-12-14 18:26
        ［链接］→split-config.html #btnAgain 返回再次拆分
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-9B4E07；求助时把它和导出的执行明细一起发到支持群〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
```

### split-report.html?stopped=1（与默认状态不同的地方）

这个状态里新增或变化的行：

          ［按钮］#tabDone 已完成
          ［按钮］〔当前〕#tabStopped 手动停止
      ↳ 平时不显示（div.alert#bannerDone）：
            span.stat-num#s2n 212
            span.stat-num#s3n 100
            span.stat-lab#s3l 未写入
            span.stat-num#s4n 58
            span.stat-lab#s4l 跳过
          ↳ 平时不显示（div.row#rowRepair）：
              span.row-desc#newTableDesc 已建好，还没有写入记录；重跑时会把 32 条写进去
            span.tag#newTableTag 已建好
            span.tag#failTag 已写入的部分没有失败

默认状态里有、这个状态里不再显示的行：

          ［按钮］〔当前〕#tabDone 已完成
          ［按钮］#tabStopped 手动停止
      ↳ 平时不显示（div.alert#bannerStopped）：
            span.stat-num#s2n 312
            span.stat-num#s3n 58
            span.stat-lab#s3l 跳过
            span.stat-num#s4n 2
            span.stat-lab#s4l 其中补齐
              span.row-desc#newTableDesc 写入 32 条记录
            span.tag#newTableTag 1 张
            span.tag#failTag 全部成功

### split-report.html?d4=1（与默认状态不同的地方）

这个状态里新增或变化的行：

          div.alert-title#doneTitle 分发完成（耗时 6.2 秒）
          p.alert-desc#doneDesc 224 条记录已分发到「华东分表」「华南分表」，「华北」的 32 条没有配对的表，留在源表。源表记录保留，重跑不会重复。
            span.stat-num#s1n 256
            span.stat-num#s2n 224
            span.stat-lab#s2l 写入
            span.stat-num#s3n 32
            span.stat-lab#s3l 留在源表
            span.stat-num#s4n 0
            span.stat-lab#s4l 新建表
          ↳ 平时不显示（div.row#rowMismatch）：
          ↳ 平时不显示（div.row#rowRepair）：
              span.row-desc#rowOriginDesc 默认是复制，没有开启「分发后删除原始记录」，源表记录全部保留
        ［链接］→split-d4.html #btnAgain 返回再次分发

默认状态里有、这个状态里不再显示的行：

          div.alert-title#doneTitle 拆分完成（耗时 9.6 秒）
          p.alert-desc#doneDesc 312 行已写入「订单明细」，原始记录保留。重跑会自动跳过这 126 条。
            span.stat-num#s1n 126
            span.stat-num#s2n 312
            span.stat-lab#s2l 新增行
            span.stat-num#s3n 58
            span.stat-lab#s3l 跳过
            span.stat-num#s4n 2
            span.stat-lab#s4l 其中补齐
          ↳ 平时不显示（div.row#rowUnmatched）：
              span.row-desc#rowOriginDesc 没有开启「拆分后删除原始记录」，全部保留
        ［链接］→split-config.html #btnAgain 返回再次拆分

### split-report.html?d4=1&create=1&stopped=1（与默认状态不同的地方）

这个状态里新增或变化的行：

          ［按钮］#tabDone 已完成
          ［按钮］〔当前〕#tabStopped 手动停止
      ↳ 平时不显示（div.alert#bannerDone）：
          div.alert-title#stoppedTitle 已按你的要求停止（停在第 3 / 4 批）
          p.alert-desc#stoppedDesc 已写入的 168 条保留，剩余 88 条未写入。数据表「华北」已经建好，还没有写入记录；按相同配置重跑只会补齐这些条，不会再建一张表。
            span.stat-num#s1n 256
            span.stat-num#s2n 168
            span.stat-lab#s2l 写入
            span.stat-num#s3n 88
            span.stat-lab#s3l 未写入
            span.stat-num#s4n 1
            span.stat-lab#s4l 新建表
          ↳ 平时不显示（div.row#rowMismatch）：
          ↳ 平时不显示（div.row#rowRepair）：
              span.row-desc#newTableDesc 已建好，还没有写入记录；重跑时会把 32 条写进去
            span.tag#newTableTag 已建好
              span.row-desc#rowOriginDesc 默认是复制，没有开启「分发后删除原始记录」，源表记录全部保留
            span.tag#failTag 已写入的部分没有失败
        ［链接］→split-d4.html #btnAgain 返回再次分发

默认状态里有、这个状态里不再显示的行：

          ［按钮］〔当前〕#tabDone 已完成
          ［按钮］#tabStopped 手动停止
      ↳ 平时不显示（div.alert#bannerStopped）：
          div.alert-title#stoppedTitle 已按你的要求停止（停在第 9 / 13 批）
          p.alert-desc#stoppedDesc 已写入的 212 行保留，剩余 100 行未写入；按相同配置重跑只会补齐这些行，不会重复。
            span.stat-num#s1n 126
            span.stat-num#s2n 312
            span.stat-lab#s2l 新增行
            span.stat-num#s3n 58
            span.stat-lab#s3l 跳过
            span.stat-num#s4n 2
            span.stat-lab#s4l 其中补齐
          ↳ 平时不显示（div.row#rowNewTable）：
              span.row-desc#newTableDesc 写入 32 条记录
            span.tag#newTableTag 1 张
              span.row-desc#rowOriginDesc 没有开启「拆分后删除原始记录」，全部保留
            span.tag#failTag 全部成功
        ［链接］→split-config.html #btnAgain 返回再次拆分

### split-report.html?del=1（与默认状态不同的地方）

这个状态里新增或变化的行：

          p.alert-desc#doneDesc 312 行已写入「订单明细」，126 条原始记录已删除。
              span.row-title#rowOriginTitle 已删除 126 条原始记录，另补删 1 条
              span.row-desc#rowOriginDesc 每条源记录的全部拆出行都写成功之后才删除；上次拆完但没删成的 1 条，这次一并删除

默认状态里有、这个状态里不再显示的行：

          p.alert-desc#doneDesc 312 行已写入「订单明细」，原始记录保留。重跑会自动跳过这 126 条。
          ↳ 平时不显示（div.row#rowUndeleted）：
              span.row-title#rowOriginTitle 原始记录
              span.row-desc#rowOriginDesc 没有开启「拆分后删除原始记录」，全部保留

### split-report.html?d4=1&del=1（与默认状态不同的地方）

这个状态里新增或变化的行：

          div.alert-title#doneTitle 分发完成（耗时 6.2 秒）
          p.alert-desc#doneDesc 224 条记录已分发到「华东分表」「华南分表」，「华北」的 32 条没有配对的表，留在源表。已写入记录对应的原始记录已删除。
            span.stat-num#s1n 256
            span.stat-num#s2n 224
            span.stat-lab#s2l 写入
            span.stat-num#s3n 32
            span.stat-lab#s3l 留在源表
            span.stat-num#s4n 0
            span.stat-lab#s4l 新建表
          ↳ 平时不显示（div.row#rowMismatch）：
          ↳ 平时不显示（div.row#rowRepair）：
              span.row-title#rowOriginTitle 已删除 224 条原始记录，其余 32 条保留
              span.row-desc#rowOriginDesc 「华北」的 32 条没有配对的表，没有分发，留在源表
        ［链接］→split-d4.html #btnAgain 返回再次分发

默认状态里有、这个状态里不再显示的行：

          div.alert-title#doneTitle 拆分完成（耗时 9.6 秒）
          p.alert-desc#doneDesc 312 行已写入「订单明细」，原始记录保留。重跑会自动跳过这 126 条。
            span.stat-num#s1n 126
            span.stat-num#s2n 312
            span.stat-lab#s2l 新增行
            span.stat-num#s3n 58
            span.stat-lab#s3l 跳过
            span.stat-num#s4n 2
            span.stat-lab#s4l 其中补齐
          ↳ 平时不显示（div.row#rowUnmatched）：
              span.row-title#rowOriginTitle 原始记录
              span.row-desc#rowOriginDesc 没有开启「拆分后删除原始记录」，全部保留
        ［链接］→split-config.html #btnAgain 返回再次拆分

### split-report.html?d4=1&create=1&del=1&stopped=1（与默认状态不同的地方）

这个状态里新增或变化的行：

          ［按钮］#tabDone 已完成
          ［按钮］〔当前〕#tabStopped 手动停止
      ↳ 平时不显示（div.alert#bannerDone）：
          div.alert-title#stoppedTitle 已按你的要求停止（停在第 3 / 4 批）
          p.alert-desc#stoppedDesc 已写入的 168 条保留，剩余 88 条未写入。数据表「华北」已经建好，还没有写入记录；按相同配置重跑只会补齐这些条，不会再建一张表。
            span.stat-num#s1n 256
            span.stat-num#s2n 168
            span.stat-lab#s2l 写入
            span.stat-num#s3n 88
            span.stat-lab#s3l 未写入
            span.stat-num#s4n 1
            span.stat-lab#s4l 新建表
          ↳ 平时不显示（div.row#rowMismatch）：
          ↳ 平时不显示（div.row#rowRepair）：
              span.row-desc#newTableDesc 已建好，还没有写入记录；重跑时会把 32 条写进去
            span.tag#newTableTag 已建好
              span.row-title#rowOriginTitle 已删除 168 条原始记录，其余 88 条保留
              span.row-desc#rowOriginDesc 只删了已经写进目标表的记录；没写完的保留原行，重跑时接着分发
            span.tag#failTag 已写入的部分没有失败
        ［链接］→split-d4.html #btnAgain 返回再次分发

默认状态里有、这个状态里不再显示的行：

          ［按钮］〔当前〕#tabDone 已完成
          ［按钮］#tabStopped 手动停止
      ↳ 平时不显示（div.alert#bannerStopped）：
          div.alert-title#stoppedTitle 已按你的要求停止（停在第 9 / 13 批）
          p.alert-desc#stoppedDesc 已写入的 212 行保留，剩余 100 行未写入；按相同配置重跑只会补齐这些行，不会重复。
            span.stat-num#s1n 126
            span.stat-num#s2n 312
            span.stat-lab#s2l 新增行
            span.stat-num#s3n 58
            span.stat-lab#s3l 跳过
            span.stat-num#s4n 2
            span.stat-lab#s4l 其中补齐
          ↳ 平时不显示（div.row#rowNewTable）：
              span.row-desc#newTableDesc 写入 32 条记录
            span.tag#newTableTag 1 张
              span.row-title#rowOriginTitle 原始记录
              span.row-desc#rowOriginDesc 没有开启「拆分后删除原始记录」，全部保留
            span.tag#failTag 全部成功
        ［链接］→split-config.html #btnAgain 返回再次拆分

## split-rows.html

```
      section〔首次打开说明〕
        h1.intro-title 选择拆分方式
        p.intro-sub 仅首次打开显示，之后直接进入上次的页面
      section.primary-card〔拆分一次（免授权码）〕
              span.item-title 拆分一次
              span.tag 免授权码
            p.item-desc 一条记录里的多个值，拆成多行
          span.primary-hint 重跑不重复 · 内容不出浏览器
          ［链接］→split-config.html  开始拆分
      section〔其他方式〕
        h2.sec-label 更多方式
          ［链接］→split-d4.html  按值分表 按字段值分发 按部门、区域，把记录分发到对应的数据表
          ［链接］→split-params.html  自动化拆分 自动化参数 生成参数，新增记录时或定时自动拆
          ［链接］→split-config.html  用原版拆过的表 没有溯源列时，首次运行先确认再拆
          ［链接］→runs.html  最近的执行 查看回执与执行编号，可终止任务
      section〔本机配置管理〕
            span.config-title 本机配置
              ［按钮］ 导入 JSON
              ［按钮］ 导出 JSON
          p.config-note 导出不含授权码、任务凭据与 Webhook 地址
        ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
        ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
        ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
      p.bottom-corp 成都墨久宇科技有限公司
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 命中 1 张数据表、2 个待拆分字段与 2 条映射，无失效字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步 webhook_url 与群机器人 Webhook 地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "待拆分",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与 Webhook）〕 下载 JSON
```
