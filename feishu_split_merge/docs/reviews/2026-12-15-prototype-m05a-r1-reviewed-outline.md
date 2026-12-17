# 墨格原型文字版

> 由 `tools/dump-outline.py` 于 2026-12-15 12:47 从页面渲染结果导出，不要手改；改了页面就重新导出。
> 每个页面先是默认状态，带「?参数」的是同一页的另一个状态。〔〕里是控件的当前状态，「↳ 平时不显示」下面是收起的弹窗、菜单。

## index--empty.html

```
        ［按钮］ 空状态验收
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
        ［链接］→index.html 〔悬停提示：返回首屏〕 返回首屏
    div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
      span.demo-tag 原型演示
        ［按钮］〔当前〕 1. 没有数据表
        ［按钮］ 2. 无编辑权限
        ［按钮］ 3. 表是空的
        ［按钮］ 4. 上次意外中断
      span.demo-note 这组标签只用于在原型里切换四类空状态；实际打开时只会显示命中的那一类。
      section.panel#panel-no-table
          h1.empty-title 当前多维表格缺少可合并的数据表
          p.empty-desc 「合并一次」要先有一张能写入的目标表。你可以先新建一张汇总表再回来，或改用定时合并跨文件汇总其他多维表格。
            ［按钮］〔点击后提示：已刷新当前多维表格的数据表列表〕 刷新表列表
            ［链接］→merge-params.html  改用跨文件参数模式
      ↳ 平时不显示（section.panel#panel-no-perm）：
      section.panel#panel-no-perm
            ［按钮］〔点击后提示：已复制发给文档管理员的权限申请说明〕 复制向管理员申请说明
            ［按钮］〔点击后提示：已重新检测当前账号权限〕 重新检测权限
      ↳ 平时不显示（section.panel#panel-empty-rows）：
      section.panel#panel-empty-rows
            ［链接］→merge-once.html  重新选择源表与视图
            ［链接］→merge-params.html  先生成定时参数
      ↳ 平时不显示（section.panel#panel-interrupted）：
      section.panel#panel-interrupted
            ［链接］→merge-once.html  按原配置重跑补齐
            ［链接］→merge-report.html  查看中断报告
```

## index.html

```
      section〔首次打开说明〕
        h1.intro-title 选择合并方式
        p.intro-sub 仅首次打开显示，之后直接进入上次的页面
      section.primary-card〔合并一次（免授权码）〕
              span.item-title 合并一次
              span.tag 免授权码
            p.item-desc 选源表和目标表，预览后直接写入总表
          span.primary-hint 保留人工列 · 内容不出浏览器
          ［链接］→merge-once.html  开始合并
      section〔其他方式〕
        h2.sec-label 更多方式
          ［链接］→merge-params.html  定时合并 自动化参数 生成参数，贴到自动化里定时跑
          ［链接］→merge-params.html?tab=migrate  从原版迁移 导入原版参数，先对账再切换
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
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（3 张源表、6 个映射字段）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与 Webhook）〕 下载 JSON
```

## merge-once--error.html

```
        ［按钮］ 预检未通过
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
        span.tag 3 项阻断 · 2 项跳过预警
      ［链接］→merge-once.html?step=1  1 选数据
      ［链接］→merge-once.html?step=2  2 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
          div.alert-title 已拦截本次执行，未写入任何数据
          p.alert-desc 检测到 3 项必须先修复的阻断问题（源表缺失、系统字段类型冲突、写入只读公式列）与 2 项字段不兼容提醒。
      section.sec〔必须修复的问题〕
          h2.sec-title 必须先修复（3 项）
          span.tag 阻断
              span.err-loc 华西门店日报 · 源表缺失
              span.tag 已失效
            p.err-reason 原因：该源表已被删除或重命名，当前多维表格中找不到表 ID tblHx92kQ。
            p.err-fix 修法：返回第 1 步移除该表，或重新勾选改名后的新表（无需手动改 ID）。
              ［链接］→merge-once.html?step=1  去第 1 步重新选表
              span.err-loc 全国汇总总表 · Source Record ID
              span.tag 类型冲突
            p.err-reason 原因：目标表已有用户自建同名字段「Source Record ID」，但当前类型为「数字」（系统要求为「文本」）。
            p.err-fix 修法：插件不会强行覆盖你的同名列；请将该列改名或改为「文本」类型后重新预检。
              span.err-loc 华北门店日报 · 订单总额（写入只读公式列）
              span.tag 不可编辑
            p.err-reason 原因：目标表的「订单总额」为公式字段，飞书接口不支持向公式列写入。
            p.err-fix 修法：取消勾选该列，或在目标表改建同名的「数字」字段来接收计算结果。
      section.sec〔字段兼容预检详情〕
          h2.sec-title 字段不兼容提醒（写入时将跳过）
          span.tag 2 项
              span.err-loc 华东门店日报 · 审批金额（附件 → 数字）
              span.tag 类型不兼容
            p.err-reason 原因：源字段为「附件」，目标字段为「数字」，附件无法转换成数字。
            p.err-fix 修法：在第 2 步取消勾选该字段，或将目标表字段改为「附件」。
              ［按钮］〔点击后提示：已取消勾选「审批金额」字段，可重新预检〕 跳过此字段
              span.err-loc 华南门店日报 · 跟进人 / 区域标签
              span.tag 人员不可见 · 引用选项
            p.err-reason 原因：① 人员字段含 2 位当前账号不可见的离职成员；② 单选列使用了引用选项。
            p.err-fix 修法：含不可见成员的记录写入时会报错跳过，并列入失败明细；可以取消勾选该字段来避开。引用选项需在目标表先建普通单选字段。
        span.hint 注：公式字段结果是文本且目标字段也是文本时，预检正常放行不误拦。
      ［链接］→merge-once.html?step=2  返回修改规则
        ［按钮］〔点击后提示：已重新执行字段与权限预检〕 修复后重新预检
```

## merge-once--loading.html

```
        span.topbar-mode 正在合并 · 请勿关闭面板
        span.tag 运行中
        span.step-dot 1
        span 选源表
        span.step-dot 2
        span 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
          div.alert-title 数据正在浏览器本地分批写入
          p.alert-desc 离开或关闭侧边栏前将弹出二次确认；即使意外中断，已写入批次保留，重跑按索引自动去重补齐。
      section.phase-card〔阶段 1 读源表进度〕
            span 阶段 1 / 2 · 分页读取源表
          span.tag 已完成
          span 已读取 3 张源表（华东 / 华北 / 华南）
          span 2,150 / 2,150 行
      section.phase-card〔阶段 2 写目标表进度〕
            span 阶段 2 / 2 · 写入全国汇总总表
          span.tag 68%
          span 正在写入第 8 / 11 批 · 预计剩余 12 秒
          span 1,450 / 2,150 行
          span.stat-num 1,210
          span.stat-lab 已新增
          span.stat-num 240
          span.stat-lab 已更新
          span.stat-num 2
          span.stat-lab 已跳过
          span.stat-num 0
          span.stat-lab 失败
          div.alert-title 接口短暂限频，正在自动重试（第 1 次）
          p.alert-desc 无需刷新页面，稍等片刻会自动继续写入第 8 批。
      ［按钮］ 停止写入
        ［链接］→merge-report.html #btnReport 查看完成报告
  ↳ 平时不显示（div.overlay#stopModal）：
  div.overlay#stopModal
        ［按钮］ 继续运行
        ［按钮］#btnStopConfirm 确认停止
```

## merge-once.html

```
        ［按钮］ 合并一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
        span.tag 免授权码
      ［按钮］〔当前〕 1 选数据
      ［按钮］ 2 配规则
      ［按钮］ 3 预览
      ［按钮］ 4 执行
      section.step-pane#step-1
            h2.sec-title 源数据表与视图
            span.sec-aux#selectedStat 已选 3 张 · 共 2,150 行
          ［输入框（提示：搜索数据表（当前多维表格共 31 张））］ 搜索源数据表
                ［复选框·已勾］〔已选〕 华东门店日报
                span.count-pill 1,286 行
                span.sec-aux 视图
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
                ［复选框·已勾］〔已选〕 华北门店日报
                span.count-pill 415 行
                span.sec-aux 视图
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
                ［复选框·已勾］〔已选〕 华南门店日报
                span.count-pill 449 行
                span.sec-aux 视图
                  ［下拉「3 个视图（0 + 21 + 56 = 77 行）」］ 3 个视图（0 + 21 + 56 = 77 行） 全部记录（449 行）
                ［复选框·未勾］ 西南大区周报
                span.count-pill 77 行
                ［复选框·未勾］ 线上渠道订单
                span.count-pill 318 行
          p.hint 按以上顺序合并；同一张表选多个视图时，条数为各视图有效条数之和，空视图自动跳过不报错。
      ↳ 平时不显示（section.step-pane#step-2）：
      section.step-pane#step-2
            ［链接］→merge-once--error.html  查看预检报错态
            ［下拉「全国汇总总表（已有 1,098 行）」］ 全国汇总总表（已有 1,098 行） Q4 财务核对表（空表）
            ［按钮］ 订单编号
            ［按钮］ 所属区域
            ［按钮］ 门店名称
            ［按钮］ 金额
            ［按钮］ 负责人
            ［按钮］ 下单日期
            ［按钮］ 内部草稿
              ［按钮］#dedupSwitch 按字段去重
                  ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
                  ［下拉「订单编号」］#indexField 订单编号 门店名称 Source Record ID
                      ［按钮］#btnAlign 一键对齐为「订单编号」
              ［按钮］ 单选多选选项自动合并
              ［按钮］ 同步父子记录层级
              ［按钮·不可点］〔不可点〕#clearSwitch 合并前清空目标表
      ↳ 平时不显示（section.step-pane#step-3）：
      section.step-pane#step-3
            div.seg〔切换预览状态〕
              ［按钮］〔当前〕 精确
              ［按钮］ 大表抽样
              ［按钮］ 超限拦截
                  ［链接］→merge-params.html  改用定时合并
                  ［链接］→merge-params.html  改用定时合并
                  ［链接］→merge-once.html?step=1  缩小视图范围
              ［按钮］ 查看确认弹窗
      ↳ 平时不显示（section.step-pane#step-4）：
      section.step-pane#step-4
      ↳ 平时不显示（button.btn-secondary#btnPrev）：
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 1 / 4 步
        ［按钮］#btnNext 下一步
        ↳ 平时不显示（a.btn-primary#btnRun）：
        ［链接］→merge-once--loading.html #btnRun 开始合并
  ↳ 平时不显示（div.overlay#clearModal）：
  div.overlay#clearModal
        ［复选框·未勾］#ackCheck 已知晓无法撤销
        ［按钮］ 取消
        ［链接·不可点］→merge-once--loading.html 〔不可点〕#confirmClearBtn 确认清空并合并
```

### merge-once.html?step=2

```
        ［按钮］ 合并一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
        span.tag 免授权码
      ［按钮］ 1 选数据
      ［按钮］〔当前〕 2 配规则
      ［按钮］ 3 预览
      ［按钮］ 4 执行
      ↳ 平时不显示（section.step-pane#step-1）：
      section.step-pane#step-1
          ［输入框（提示：搜索数据表（当前多维表格共 31 张））］ 搜索源数据表
                ［复选框·已勾］〔已选〕 华东门店日报
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
                ［复选框·已勾］〔已选〕 华北门店日报
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
                ［复选框·已勾］〔已选〕 华南门店日报
                  ［下拉「3 个视图（0 + 21 + 56 = 77 行）」］ 3 个视图（0 + 21 + 56 = 77 行）全部记录（449 行）
                ［复选框·未勾］ 西南大区周报
                ［复选框·未勾］ 线上渠道订单
      section.step-pane#step-2
            span.label 目标数据表
            ［链接］→merge-once--error.html  查看预检报错态
            ［下拉「全国汇总总表（已有 1,098 行）」］ 全国汇总总表（已有 1,098 行） Q4 财务核对表（空表）
          p.hint 目标表独有的列（如「人工复核备注」）在按索引更新时原样保留。
            span.label 写入字段
            span.sec-aux#fieldStat 已选 6 / 7 个
            ［按钮］ 订单编号
            ［按钮］ 所属区域
            ［按钮］ 门店名称
            ［按钮］ 金额
            ［按钮］ 负责人
            ［按钮］ 下单日期
            ［按钮］ 内部草稿
          p.hint 同名同类型的字段自动配对；「下单日期」在华南分表是公式，结果为日期，自动转换后写入。
          h2.sec-title 更新规则
                div.label 按字段去重
                span.check-desc 同一键值在源数据里出现多次时，只保留读取顺序靠后的一条（手动合并拿不到修改时间）。
              ［按钮］#dedupSwitch 按字段去重
                div.label 去重依据字段
                  ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
                span.check-desc 可用类型：文本、公式、自动编号、数字、单选、电话、邮箱。去重字段为空的记录不参与去重，按 Source Record ID 更新。
                div.label 更新索引字段
                  ［下拉「订单编号」］#indexField 订单编号 门店名称 Source Record ID
                span.check-desc#indexDesc 开启按字段去重时，更新索引默认与去重依据是同一个字段；改成别的字段会提示冲突。
                ↳ 平时不显示（div.alert#alignAlert）：
                      ［按钮］#btnAlign 一键对齐为「订单编号」
                div.label 写入方式
                    span 有则更新、无则新增（默认）
                    span 每次都新增
                span.check-desc#alwaysNewDesc 已开启按字段去重，「每次都新增」不可选。
                div.label 单选 / 多选选项自动合并
                span.check-desc 各分表的选项自动并入目标表。
              ［按钮］ 单选多选选项自动合并
                div.label 同步父子记录层级
                span.check-desc 合并后保留父子关系，复用或新建 Source Parent ID。
              ［按钮］ 同步父子记录层级
                div.label 合并前清空目标表
                span.check-desc#clearDesc 已选更新索引字段，清空目标表不可用；改为「每次都新增」后可开启。
              ［按钮·不可点］〔不可点〕#clearSwitch 合并前清空目标表
      ↳ 平时不显示（section.step-pane#step-3）：
      section.step-pane#step-3
            div.seg〔切换预览状态〕
              ［按钮］〔当前〕 精确
              ［按钮］ 大表抽样
              ［按钮］ 超限拦截
                  ［链接］→merge-params.html  改用定时合并
                  ［链接］→merge-params.html  改用定时合并
                  ［链接］→merge-once.html?step=1  缩小视图范围
              ［按钮］ 查看确认弹窗
      ↳ 平时不显示（section.step-pane#step-4）：
      section.step-pane#step-4
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 2 / 4 步
        ［按钮］#btnNext 预览
        ↳ 平时不显示（a.btn-primary#btnRun）：
        ［链接］→merge-once--loading.html #btnRun 开始合并
  ↳ 平时不显示（div.overlay#clearModal）：
  div.overlay#clearModal
        ［复选框·未勾］#ackCheck 已知晓无法撤销
        ［按钮］ 取消
        ［链接·不可点］→merge-once--loading.html 〔不可点〕#confirmClearBtn 确认清空并合并
```

### merge-once.html?step=3

```
        ［按钮］ 合并一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
        span.tag 免授权码
      ［按钮］ 1 选数据
      ［按钮］ 2 配规则
      ［按钮］〔当前〕 3 预览
      ［按钮］ 4 执行
      ↳ 平时不显示（section.step-pane#step-1）：
      section.step-pane#step-1
          ［输入框（提示：搜索数据表（当前多维表格共 31 张））］ 搜索源数据表
                ［复选框·已勾］〔已选〕 华东门店日报
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
                ［复选框·已勾］〔已选〕 华北门店日报
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
                ［复选框·已勾］〔已选〕 华南门店日报
                  ［下拉「3 个视图（0 + 21 + 56 = 77 行）」］ 3 个视图（0 + 21 + 56 = 77 行）全部记录（449 行）
                ［复选框·未勾］ 西南大区周报
                ［复选框·未勾］ 线上渠道订单
      ↳ 平时不显示（section.step-pane#step-2）：
      section.step-pane#step-2
            ［链接］→merge-once--error.html  查看预检报错态
            ［下拉「全国汇总总表（已有 1,098 行）」］ 全国汇总总表（已有 1,098 行） Q4 财务核对表（空表）
            ［按钮］ 订单编号
            ［按钮］ 所属区域
            ［按钮］ 门店名称
            ［按钮］ 金额
            ［按钮］ 负责人
            ［按钮］ 下单日期
            ［按钮］ 内部草稿
              ［按钮］#dedupSwitch 按字段去重
                  ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
                  ［下拉「订单编号」］#indexField 订单编号 门店名称 Source Record ID
                      ［按钮］#btnAlign 一键对齐为「订单编号」
              ［按钮］ 单选多选选项自动合并
              ［按钮］ 同步父子记录层级
              ［按钮·不可点］〔不可点〕#clearSwitch 合并前清空目标表
      section.step-pane#step-3
            h2.sec-title 合并前预览
            div.seg〔切换预览状态〕
              ［按钮］〔当前〕 精确
              ［按钮］ 大表抽样
              ［按钮］ 超限拦截
              span.stat-num 2,150
              span.stat-lab 源表读取
              span.stat-num 1,612
              span.stat-lab 将新增
              span.stat-num 534
              span.stat-lab 将更新
              span.stat-num 4
              span.stat-lab 去重略过
          ↳ 平时不显示（div）：
                  ［链接］→merge-params.html  改用定时合并
          ↳ 平时不显示（div）：
                  ［链接］→merge-params.html  改用定时合并
                  ［链接］→merge-once.html?step=1  缩小视图范围
                span.label 样例对比 · 第 1 条
                span.tag 预检通过
                  div.compare-head 源 · 华东门店日报
                    span.compare-k 订单编号
                    span.compare-v ORD-2026-001
                    span.compare-k 所属区域
                    span.compare-v 华东
                    span.compare-k 金额
                    span.compare-v 12,800
                    span.compare-k 负责人
                    span.compare-v 周敏
                  div.compare-head 目标 · 全国汇总总表
                    span.compare-k 订单编号 · 将更新
                    span.compare-v ORD-2026-001
                    span.compare-k 所属区域
                    span.compare-v 华东
                    span.compare-k 金额
                    span.compare-v 12,800
                    span.compare-k 人工复核备注
                    span.compare-v 已核对 · 保留
                div.alert-title 复用目标表已有的 Source Record ID、Source Table
                p.alert-desc 这张表有定时合并在每天 09:00 运行，手动合并请避开这个时间。
              span.hint 若规则里开启「清空目标表」，执行前会弹出阻断式确认：
              ［按钮］ 查看确认弹窗
      ↳ 平时不显示（section.step-pane#step-4）：
      section.step-pane#step-4
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 3 / 4 步
        ［按钮］#btnNext 去执行
        ↳ 平时不显示（a.btn-primary#btnRun）：
        ［链接］→merge-once--loading.html #btnRun 开始合并
  ↳ 平时不显示（div.overlay#clearModal）：
  div.overlay#clearModal
        ［复选框·未勾］#ackCheck 已知晓无法撤销
        ［按钮］ 取消
        ［链接·不可点］→merge-once--loading.html 〔不可点〕#confirmClearBtn 确认清空并合并
```

### merge-once.html?step=4

```
        ［按钮］ 合并一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
        span.tag 免授权码
      ［按钮］ 1 选数据
      ［按钮］ 2 配规则
      ［按钮］ 3 预览
      ［按钮］〔当前〕 4 执行
      ↳ 平时不显示（section.step-pane#step-1）：
      section.step-pane#step-1
          ［输入框（提示：搜索数据表（当前多维表格共 31 张））］ 搜索源数据表
                ［复选框·已勾］〔已选〕 华东门店日报
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
                ［复选框·已勾］〔已选〕 华北门店日报
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
                ［复选框·已勾］〔已选〕 华南门店日报
                  ［下拉「3 个视图（0 + 21 + 56 = 77 行）」］ 3 个视图（0 + 21 + 56 = 77 行）全部记录（449 行）
                ［复选框·未勾］ 西南大区周报
                ［复选框·未勾］ 线上渠道订单
      ↳ 平时不显示（section.step-pane#step-2）：
      section.step-pane#step-2
            ［链接］→merge-once--error.html  查看预检报错态
            ［下拉「全国汇总总表（已有 1,098 行）」］ 全国汇总总表（已有 1,098 行） Q4 财务核对表（空表）
            ［按钮］ 订单编号
            ［按钮］ 所属区域
            ［按钮］ 门店名称
            ［按钮］ 金额
            ［按钮］ 负责人
            ［按钮］ 下单日期
            ［按钮］ 内部草稿
              ［按钮］#dedupSwitch 按字段去重
                  ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
                  ［下拉「订单编号」］#indexField 订单编号 门店名称 Source Record ID
                      ［按钮］#btnAlign 一键对齐为「订单编号」
              ［按钮］ 单选多选选项自动合并
              ［按钮］ 同步父子记录层级
              ［按钮·不可点］〔不可点〕#clearSwitch 合并前清空目标表
      ↳ 平时不显示（section.step-pane#step-3）：
      section.step-pane#step-3
            div.seg〔切换预览状态〕
              ［按钮］〔当前〕 精确
              ［按钮］ 大表抽样
              ［按钮］ 超限拦截
                  ［链接］→merge-params.html  改用定时合并
                  ［链接］→merge-params.html  改用定时合并
                  ［链接］→merge-once.html?step=1  缩小视图范围
              ［按钮］ 查看确认弹窗
      section.step-pane#step-4
            div.alert-title 配置已就绪
            p.alert-desc 3 张源表 → 全国汇总总表，预计新增 1,612 行、更新 534 行、去重略过 4 行。表格内容只在浏览器与多维表格之间传输，不会上传到我们的服务器。
            span.tag 源
            span 华东门店日报 · 全部记录（1,286）
            span.tag 源
            span 华北门店日报 · 全部记录（415）
            span.tag 源
            span 华南门店日报 · 全部记录（449）
            span.tag 目标
            span 全国汇总总表 · 已有 1,098 行
            span.tag 规则
            span 按「订单编号」去重，重跑不会产生重复行
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 4 / 4 步
        ↳ 平时不显示（button.btn-primary#btnNext）：
        ［按钮］#btnNext
        ［链接］→merge-once--loading.html #btnRun 开始合并
  ↳ 平时不显示（div.overlay#clearModal）：
  div.overlay#clearModal
        ［复选框·未勾］#ackCheck 已知晓无法撤销
        ［按钮］ 取消
        ［链接·不可点］→merge-once--loading.html 〔不可点〕#confirmClearBtn 确认清空并合并
```

## merge-params.html

```
        ［按钮］ 定时合并 · 参数生成
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
        ［按钮］ 导入旧参数
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码与 Webhook 地址默认掩码显示，且不写入本地导出 JSON。
      ↳ 平时不显示（div.alert#dangerTopBar）：
      section.sec〔预置场景模板〕
          h2.sec-title 预置场景模板
          span.sec-aux 一键填入默认规则
          ［按钮］〔当前〕 纯汇总
          ［按钮］ 选项合并
          ［按钮］ 公式转值
          ［按钮］ 同行合并
          ［按钮］ 同文件合并
      section.sec〔源数据表与跨文件配置〕
          h2.sec-title 源数据表（支持跨多维表格）
          span.tag 关键词自动选表
            span.label 自动纳入含关键词的新源表
            ［按钮］#kwSwitch 关键词自动选表
          ［输入框「门店日报」］
          p.hint 已命中 3 张源表（华东 / 华北 / 华南门店日报）；后续新增含「门店日报」的表将自动纳入，无需重新生成参数。
            span.sec-aux 跨多维表格多源：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格 JSON（供粘贴到其他文件的跨表配置）〕 仅导出当前表信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：仅限同一目标多维表格内多选；按目标表数计扣调用次数〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」去重更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 4 个字段 · 仅金额与日期 · 按 Source Record ID 更新 配置字段
        p.hint 点击任意目标表卡片进入二级页单独配字段映射与清空/索引选项；本批次含 2 张目标表（计扣 2 次调用），任一表被占时整笔拒绝。
          div.alert-title 量级预检：预计 4,800 行 × 6 列（建议异步模式）
          p.alert-desc 超过 3,000 行同步阈值，建议改用异步执行：完成后自动回执，避免触发飞书自动化 1 分钟超时。
      section.sec〔授权码配置〕
          label.label 多维表格授权码（PersonalBaseToken）
            span.req *
          ［按钮］ 拿不到授权码？
          ［输入框「DEMO-TOKEN-0000000000」］#tokenInput 多维表格授权码
          ［按钮］ 显示或隐藏授权码
        p.hint 仅文档所有者/管理员可在多维表格网页端生成；第一次查看「最近的执行」时还要用它验证一次，签发任务管理凭据。
      section.listBox〔执行回执消息推送配置〕
        ［按钮］〔未展开〕 飞书群机器人回执推送（可选） 仅异常推送
        ↳ 平时不显示（div.coll-body#d6Body）：
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0000」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示或隐藏 Webhook URL
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅失败/失效/终止
              ［按钮］ 每次都推
      section.listBox〔高级选项〕
        ［按钮］〔未展开〕 高级选项（同步删除、异步回执、SQL 导出）
        ↳ 平时不显示（div.coll-body#advBody）：
            ［按钮］#syncDelSwitch 同步删除
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执 webhook_url
            ［按钮］ 显示或隐藏异步回调地址
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "async",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   "dedup_field": "订单编号",
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••"
          │ }
    ↳ 平时不显示（div.body#drillView）：
        ［按钮］#btnBackMain 返回目标表列表
          ［按钮］〔点击后提示：已移除「订单编号」映射〕 ×
          ［按钮］〔点击后提示：已移除「金额」映射〕 ×
          ［按钮］〔点击后提示：已移除「下单日期」映射〕 ×
          ［下拉「对账单号（与去重字段对齐）」］ 对账单号（与去重字段对齐） Source Record ID
      ［链接］→runs.html  最近的执行
        ［按钮］〔点击后提示：已复制完整自动化请求体 JSON（含真实授权码，切勿外传）〕 复制参数 JSON
  ↳ 平时不显示（div.overlay#oldParamModal）：
  div.overlay#oldParamModal
        ［按钮］ 取消
        ［按钮］〔点击后提示：已回显历史参数并保留高级选项〕 确认回显
  ↳ 平时不显示（div.overlay#adminGuideModal）：
  div.overlay#adminGuideModal
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已复制向管理员申请授权码的说明话术〕 一键复制发给管理员
  ↳ 平时不显示（div.overlay#syncDelModal）：
  div.overlay#syncDelModal
        ［复选框·未勾］#syncDelAck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#btnSyncDelConfirm 确认开启
```

### merge-params.html?tab=migrate

```
        ［按钮］ 定时合并 · 参数生成
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
        ［按钮］ 导入旧参数
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码与 Webhook 地址默认掩码显示，且不写入本地导出 JSON。
      ↳ 平时不显示（div.alert#dangerTopBar）：
      section.sec〔预置场景模板〕
          h2.sec-title 预置场景模板
          span.sec-aux 一键填入默认规则
          ［按钮］〔当前〕 纯汇总
          ［按钮］ 选项合并
          ［按钮］ 公式转值
          ［按钮］ 同行合并
          ［按钮］ 同文件合并
      section.sec〔源数据表与跨文件配置〕
          h2.sec-title 源数据表（支持跨多维表格）
          span.tag 关键词自动选表
            span.label 自动纳入含关键词的新源表
            ［按钮］#kwSwitch 关键词自动选表
          ［输入框「门店日报」］
          p.hint 已命中 3 张源表（华东 / 华北 / 华南门店日报）；后续新增含「门店日报」的表将自动纳入，无需重新生成参数。
            span.sec-aux 跨多维表格多源：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格 JSON（供粘贴到其他文件的跨表配置）〕 仅导出当前表信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：仅限同一目标多维表格内多选；按目标表数计扣调用次数〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」去重更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 4 个字段 · 仅金额与日期 · 按 Source Record ID 更新 配置字段
        p.hint 点击任意目标表卡片进入二级页单独配字段映射与清空/索引选项；本批次含 2 张目标表（计扣 2 次调用），任一表被占时整笔拒绝。
          div.alert-title 量级预检：预计 4,800 行 × 6 列（建议异步模式）
          p.alert-desc 超过 3,000 行同步阈值，建议改用异步执行：完成后自动回执，避免触发飞书自动化 1 分钟超时。
      section.sec〔授权码配置〕
          label.label 多维表格授权码（PersonalBaseToken）
            span.req *
          ［按钮］ 拿不到授权码？
          ［输入框「DEMO-TOKEN-0000000000」］#tokenInput 多维表格授权码
          ［按钮］ 显示或隐藏授权码
        p.hint 仅文档所有者/管理员可在多维表格网页端生成；第一次查看「最近的执行」时还要用它验证一次，签发任务管理凭据。
      section.listBox〔执行回执消息推送配置〕
        ［按钮］〔未展开〕 飞书群机器人回执推送（可选） 仅异常推送
        ↳ 平时不显示（div.coll-body#d6Body）：
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0000」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示或隐藏 Webhook URL
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅失败/失效/终止
              ［按钮］ 每次都推
      section.listBox〔高级选项〕
        ［按钮］〔未展开〕 高级选项（同步删除、异步回执、SQL 导出）
        ↳ 平时不显示（div.coll-body#advBody）：
            ［按钮］#syncDelSwitch 同步删除
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执 webhook_url
            ［按钮］ 显示或隐藏异步回调地址
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "async",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   "dedup_field": "订单编号",
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••"
          │ }
    ↳ 平时不显示（div.body#drillView）：
        ［按钮］#btnBackMain 返回目标表列表
          ［按钮］〔点击后提示：已移除「订单编号」映射〕 ×
          ［按钮］〔点击后提示：已移除「金额」映射〕 ×
          ［按钮］〔点击后提示：已移除「下单日期」映射〕 ×
          ［下拉「对账单号（与去重字段对齐）」］ 对账单号（与去重字段对齐） Source Record ID
      ［链接］→runs.html  最近的执行
        ［按钮］〔点击后提示：已复制完整自动化请求体 JSON（含真实授权码，切勿外传）〕 复制参数 JSON
  div.overlay#oldParamModal
      h2.modal-title#oldParamTitle 导入原版或历史参数
        p.hint 粘贴此前生成的请求体 JSON，回显全部源表、目标表与高级选项，无需从头重配。
        pre.code-box
          │ {
          │   "parameters": {
          │     "base_id": "bascnDemo82k",
          │     "table_list": ["tblHdDaily01", "tblHbDaily02", "tblHnDaily03"],
          │     "base_token": "pt-••••••••••••••",
          │     "delete_not_in_source": true
          │   }
          │ }
            div.alert-title 带回的参数里开着「同步删除」
            p.alert-desc 源表里删掉的记录，会在目标表整行删除（连这一行的人工列一起）。回显后页面顶部会一直显示高危警示；不需要的话，在高级选项里关掉它。其余配置与高级选项已完整带回。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已回显历史参数并保留高级选项〕 确认回显
  ↳ 平时不显示（div.overlay#adminGuideModal）：
  div.overlay#adminGuideModal
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已复制向管理员申请授权码的说明话术〕 一键复制发给管理员
  ↳ 平时不显示（div.overlay#syncDelModal）：
  div.overlay#syncDelModal
        ［复选框·未勾］#syncDelAck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#btnSyncDelConfirm 确认开启
```

### merge-params.html?guide=token

```
        ［按钮］ 定时合并 · 参数生成
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
        ［按钮］ 导入旧参数
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码与 Webhook 地址默认掩码显示，且不写入本地导出 JSON。
      ↳ 平时不显示（div.alert#dangerTopBar）：
      section.sec〔预置场景模板〕
          h2.sec-title 预置场景模板
          span.sec-aux 一键填入默认规则
          ［按钮］〔当前〕 纯汇总
          ［按钮］ 选项合并
          ［按钮］ 公式转值
          ［按钮］ 同行合并
          ［按钮］ 同文件合并
      section.sec〔源数据表与跨文件配置〕
          h2.sec-title 源数据表（支持跨多维表格）
          span.tag 关键词自动选表
            span.label 自动纳入含关键词的新源表
            ［按钮］#kwSwitch 关键词自动选表
          ［输入框「门店日报」］
          p.hint 已命中 3 张源表（华东 / 华北 / 华南门店日报）；后续新增含「门店日报」的表将自动纳入，无需重新生成参数。
            span.sec-aux 跨多维表格多源：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格 JSON（供粘贴到其他文件的跨表配置）〕 仅导出当前表信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：仅限同一目标多维表格内多选；按目标表数计扣调用次数〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」去重更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 4 个字段 · 仅金额与日期 · 按 Source Record ID 更新 配置字段
        p.hint 点击任意目标表卡片进入二级页单独配字段映射与清空/索引选项；本批次含 2 张目标表（计扣 2 次调用），任一表被占时整笔拒绝。
          div.alert-title 量级预检：预计 4,800 行 × 6 列（建议异步模式）
          p.alert-desc 超过 3,000 行同步阈值，建议改用异步执行：完成后自动回执，避免触发飞书自动化 1 分钟超时。
      section.sec〔授权码配置〕
          label.label 多维表格授权码（PersonalBaseToken）
            span.req *
          ［按钮］ 拿不到授权码？
          ［输入框「DEMO-TOKEN-0000000000」］#tokenInput 多维表格授权码
          ［按钮］ 显示或隐藏授权码
        p.hint 仅文档所有者/管理员可在多维表格网页端生成；第一次查看「最近的执行」时还要用它验证一次，签发任务管理凭据。
      section.listBox〔执行回执消息推送配置〕
        ［按钮］〔未展开〕 飞书群机器人回执推送（可选） 仅异常推送
        ↳ 平时不显示（div.coll-body#d6Body）：
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0000」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示或隐藏 Webhook URL
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅失败/失效/终止
              ［按钮］ 每次都推
      section.listBox〔高级选项〕
        ［按钮］〔未展开〕 高级选项（同步删除、异步回执、SQL 导出）
        ↳ 平时不显示（div.coll-body#advBody）：
            ［按钮］#syncDelSwitch 同步删除
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执 webhook_url
            ［按钮］ 显示或隐藏异步回调地址
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "async",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   "dedup_field": "订单编号",
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••"
          │ }
    ↳ 平时不显示（div.body#drillView）：
        ［按钮］#btnBackMain 返回目标表列表
          ［按钮］〔点击后提示：已移除「订单编号」映射〕 ×
          ［按钮］〔点击后提示：已移除「金额」映射〕 ×
          ［按钮］〔点击后提示：已移除「下单日期」映射〕 ×
          ［下拉「对账单号（与去重字段对齐）」］ 对账单号（与去重字段对齐） Source Record ID
      ［链接］→runs.html  最近的执行
        ［按钮］〔点击后提示：已复制完整自动化请求体 JSON（含真实授权码，切勿外传）〕 复制参数 JSON
  ↳ 平时不显示（div.overlay#oldParamModal）：
  div.overlay#oldParamModal
        ［按钮］ 取消
        ［按钮］〔点击后提示：已回显历史参数并保留高级选项〕 确认回显
  div.overlay#adminGuideModal
      h2.modal-title#adminGuideTitle 向文档管理员获取授权码
        p.hint 授权码只能由多维表格的所有者或管理员在网页端生成。复制下面说明发给管理员即可：
        pre.code-box
          │ 你好，我正在为《门店月度台账》配置「墨格多表汇总」定时合并，需要你协助：在飞书网页端打开这个多维表格，在「插件市场」里点「自定义插件」，再在自定义插件面板点「获取授权码」，把生成的授权码私发给我。人员离职或要收回权限时，随时可以在同一入口关闭或更新授权码。
        p.hint 授权码默认永久有效，只能在多维表格网页端关闭或更新；要停掉某条定时任务，直接在飞书自动化里关掉那条流程。
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已复制向管理员申请授权码的说明话术〕 一键复制发给管理员
  ↳ 平时不显示（div.overlay#syncDelModal）：
  div.overlay#syncDelModal
        ［复选框·未勾］#syncDelAck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#btnSyncDelConfirm 确认开启
```

## merge-report.html

```
        ［按钮］ 执行报告
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
        div.seg〔切换报告状态〕
          ［按钮］〔当前〕#tabDone 已完成
          ［按钮］#tabStopped 手动停止
          div.alert-title 合并完成（耗时 18.4 秒 · 3 条记录存在字段写入异常）
          p.alert-desc 全国汇总总表原有人工列已全部保留；2 条去重字段为空的记录已按 Source Record ID 写入（未参与源内去重）。
      ↳ 平时不显示（div.alert#bannerStopped）：
      section.sec〔本次执行汇总数字〕
            span.stat-num 2,150
            span.stat-lab 读取
            span.stat-num 1,609
            span.stat-lab 新增
            span.stat-num 534
            span.stat-lab 更新
            span.stat-num 4
            span.stat-lab 跳过
            span.stat-num 3
            span.stat-lab 失败
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 3 条）
          ［按钮］〔点击后提示：已导出失败明细 CSV（含源表、记录 ID、字段名与失败原因）〕 导出明细
            ［按钮］〔已展开〕 数值格式无法解析（金额列含非数字文本） 2 条
                span 华东门店日报 · 第 48 行（金额="待确认"）
                span.mono recE48kA
                span 华北门店日报 · 第 112 行（金额="—"）
                span.mono recN112q
            ［按钮］〔已展开〕 人员字段包含当前账号不可见成员 1 条
                span 华南门店日报 · 第 19 行（负责人含当前账号不可见的成员）
                span.mono recS019m
        span 执行编号：
          strong.mono RUN-20261214-8F3A21
        span.sec-aux 2026-12-14 18:10
        ［链接］→merge-once.html  返回再次合并
        ［链接］→merge-params.html  去生成定时合并参数
      ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-8F3A21，发给支持群即可定位本次日志〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
```

### merge-report.html?stopped=1

```
        ［按钮］ 执行报告
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
        div.seg〔切换报告状态〕
          ［按钮］#tabDone 已完成
          ［按钮］〔当前〕#tabStopped 手动停止
      ↳ 平时不显示（div.alert#bannerDone）：
          div.alert-title 已按你的要求停止（停在第 8 / 11 批，华南门店日报）
          p.alert-desc 已写入的 1,450 行保留在目标表，剩余 696 行未写入；按相同配置重跑不会重复新增，已写入的记录按更新索引字段更新。
      section.sec〔本次执行汇总数字〕
            span.stat-num 2,150
            span.stat-lab 读取
            span.stat-num 1,609
            span.stat-lab 新增
            span.stat-num 534
            span.stat-lab 更新
            span.stat-num 4
            span.stat-lab 跳过
            span.stat-num 3
            span.stat-lab 失败
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 3 条）
          ［按钮］〔点击后提示：已导出失败明细 CSV（含源表、记录 ID、字段名与失败原因）〕 导出明细
            ［按钮］〔已展开〕 数值格式无法解析（金额列含非数字文本） 2 条
                span 华东门店日报 · 第 48 行（金额="待确认"）
                span.mono recE48kA
                span 华北门店日报 · 第 112 行（金额="—"）
                span.mono recN112q
            ［按钮］〔已展开〕 人员字段包含当前账号不可见成员 1 条
                span 华南门店日报 · 第 19 行（负责人含当前账号不可见的成员）
                span.mono recS019m
        span 执行编号：
          strong.mono RUN-20261214-8F3A21
        span.sec-aux 2026-12-14 18:10
        ［链接］→merge-once.html  返回再次合并
        ［链接］→merge-params.html  去生成定时合并参数
      ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-8F3A21，发给支持群即可定位本次日志〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
```

## migrate.html

```
        ［按钮］ 从原版迁移
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
        h1.page-title 把正在运行的原版合并，迁到墨格
        p.hint 旧链路目前还在跑，但随时可能停。顺序是：先并行、再对账、后切换，迁移期免费。
      section.sec〔迁移四步〕
              span.tl-dot 1
              span.tl-title 导入原版参数
              p.tl-desc 粘贴原版请求体，自动回显源表、目标表与高级选项；我们暂时不支持的项会明确提示，不会悄悄丢掉。
                ［链接］→merge-params.html?tab=migrate  导入原版参数
              span.tl-dot 2
              span.tl-title 新旧并行
              p.tl-desc 保留原来的自动化，另建一条用墨格参数的流程，两条同时跑若干天。
              span.tl-dot 3
              span.tl-title 对账
              p.tl-desc 核对两张目标表的行数与关键字段（如订单编号、金额）。每次执行都带执行编号，对不上时凭编号求助。
                ［按钮］〔点击后提示：已复制对账清单：行数、订单编号去重数、金额合计、按区域分组数〕 复制对账清单
              span.tl-dot 4
              span.tl-title 切换并停用旧链路
              p.tl-desc 确认无误后关掉原自动化流程。要停掉墨格的某条定时任务，同样在飞书自动化里关掉那条流程即可。
      section.sec〔老用户须知〕
        h2.sec-title 老用户须知
              span.row-title 只换了请求地址
              span.row-desc 这类请求没有经过插件的预检和确认，回执里会附一句迁移提示；「最近的执行」需在本插件重新生成参数后启用。
              span.row-title 目标表里已有原版的 Source Record ID
              span.row-desc 直接复用，重跑不会重复写入。
              span.row-title 字段拆行的老用户
              span.row-desc 原版拆分不建 Source Record ID，首次运行会先拦住确认，见「墨格字段拆行」。
            ［链接］→split-preview--legacy.html  查看首跑确认
              span.row-title 授权失效
              span.row-desc 定时任务失败时，回执会写明是哪个多维表格的授权失效，以及更新入口。
            ［链接］→merge-params.html?guide=token  更新与关闭授权码的方法
      ［链接］→index.html  回首页
        ［链接］→merge-params.html?tab=migrate  导入原版参数
```

## runs--expired.html

```
        ［按钮］ 最近的执行
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［链接］→runs.html  常规列表
          ［链接］→runs--first.html  首次验权签发
          ［链接］→runs--multi.html  多凭据与一键重置
          span.state-link 授权失效刷新
          ［链接］→runs--offline.html  断网异常
          div.alert-title 授权已失效，任务管理凭据已失效
          p.alert-desc 《门店月度台账》的授权码已被关闭或更新。输入新的授权码重新验证后，可继续查看和终止。
            ［链接］→merge-params.html?guide=token  如何更新授权码
      section.card
        label.label 新的授权码
          ［输入框「DEMO-TOKEN-0000000000」］#newToken 新的授权码
          ［按钮］ 显示
        ［按钮］〔点击后提示：验证通过，已重新签发任务管理凭据（90 天后到期）〕 重新验证
      section.sec〔历史记录〕
        h2.sec-title 上次同步到的记录（18:03:12）
            span.label 定时合并 → 全国汇总总表
            span.tag 失败
          p.hint RUN-20261212-4E7C19 · 12-12 09:00 · 授权已失效（门店月度台账）
            span.label 定时合并 → 全国汇总总表
            span.tag 已完成
          p.hint RUN-20261213-2B8F71 · 12-13 09:00 · 新增 1,609 · 更新 534 · 失败 3
        p.hint 凭据恢复前无法终止运行中的任务；急用时可先在飞书自动化里暂停对应流程。
      ［链接］→runs.html  返回
        ［按钮·不可点］〔不可点〕 终止运行中任务
```

## runs--first.html

```
        ［按钮］ 最近的执行
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［链接］→runs.html  常规列表
          span.state-link 首次验权签发
          ［链接］→runs--multi.html  多凭据与一键重置
          ［链接］→runs--expired.html  授权失效刷新
          ［链接］→runs--offline.html  断网异常
        ［按钮］ 演示：授权码无权时
        h1.empty-title 首次查看，需要先验证一次授权码
        p.empty-desc 验证后签发本多维表格的「任务管理凭据」，之后查看和终止不再需要输入。授权码只在这一次核对权限时使用，不会被保存。
      section.card
        label.label 多维表格授权码
          ［输入框「DEMO-TOKEN-0000000000」］#verifyToken 多维表格授权码
          ［按钮］ 显示
        p.hint 凭据有效期 90 天，仅保存在本机浏览器；同一多维表格最多 5 枚并存，同事可各自验证、互不顶号。
        ［按钮］〔点击后提示：授权码验权通过，已签发任务管理凭据（有效期 90 天）〕 验证并签发管理凭据
        ↳ 平时不显示（div.alert#verifyDeny）：
          div.alert-title 之前只是把原版的请求地址换了？
          p.alert-desc 那批任务不在本插件的管理范围内。请在插件里重新生成一次参数并替换，之后的执行才能在这里查看和终止。
            ［链接］→merge-params.html  重新生成参数
      span.footbar-note 任务管理凭据不写入本地配置导出。
```

## runs--multi.html

```
        ［按钮］ 管理凭据
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
        ［链接］→runs.html 〔悬停提示：返回最近的执行〕 返回最近的执行
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［链接］→runs.html  常规列表
          ［链接］→runs--first.html  首次验权签发
          span.state-link 多凭据与一键重置
          ［链接］→runs--expired.html  授权失效刷新
          ［链接］→runs--offline.html  断网异常
        h1.page-title 本多维表格的管理凭据
        p.hint 凭据只保存在各自浏览器里；服务端只存哈希。同事离职或被降权时，在这里一键重置即可。
          div.alert-title 已达上限 5 枚
          p.alert-desc 再验证新的凭据时，最久未用的一枚会被自动淘汰。
      section.sec〔凭据列表〕
              span.row-title 本机 · •••• 3F2A
              span.row-desc 2026-12-01 签发 · 刚刚使用 · 2027-03-01 到期
            span.tag 本机
              span.row-title •••• 9C1E
              span.row-desc 2026-12-03 签发 · 今天 09:41 使用
              span.row-title •••• 77B0
              span.row-desc 2026-12-05 签发 · 昨天 17:42 使用
              span.row-title •••• A4D8
              span.row-desc 2026-12-08 签发 · 12-11 使用
              span.row-title •••• 52E6
              span.row-desc 2026-11-28 签发 · 11-29 使用 · 下次签发时淘汰
            span.tag 最久未用
      ［按钮］ 重置本表全部管理凭据
      span.footbar-note 重置后所有人都要重新验证授权码。
  ↳ 平时不显示（div.overlay#resetModal）：
  div.overlay#resetModal
        ［按钮］ 取消
        ［按钮］〔点击后提示：已重置：5 枚旧凭据全部失效〕 确认重置
```

## runs--offline.html

```
        ［按钮］ 最近的执行
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［链接］→runs.html  常规列表
          ［链接］→runs--first.html  首次验权签发
          ［链接］→runs--multi.html  多凭据与一键重置
          ［链接］→runs--expired.html  授权失效刷新
          span.state-link 断网异常
          div.alert-title 连不上服务端，下面是 18:03:12 同步到的结果
          p.alert-desc 网络恢复后会自动继续刷新。断网期间无法终止任务，定时任务本身不受影响，仍会在服务端继续执行。
            ［按钮］〔点击后提示：重试中……仍无法连接，请检查网络后稍后再试〕 立即重试
            ［链接］→index.html  查看故障公告入口
      section.sec〔缓存的任务列表〕
            span.label 定时合并 → 全国汇总总表
            span.tag 运行中
          p.hint RUN-20261214-8A71C0 · 18:02 开始 · 同步时已写入 3,120 / 6,800 行
            ［按钮·不可点］〔不可点〕 终止
            span.label 定时合并 → 全国汇总总表
            span.tag 已完成
          p.hint RUN-20261213-2B8F71 · 12-13 09:00 · 新增 1,609 · 更新 534 · 失败 3
      span.footbar-note 每 5 秒自动重试刷新。
```

## runs.html

```
        ［按钮］ 最近的执行
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次（免授权码）
          ［链接］→merge-params.html  定时合并（自动化参数）
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  墨格字段拆行
          ［链接］→index.html  首次打开 · 场景分流
        span.sec-aux 每 5 秒刷新 · 18:03:12
        ［按钮］〔点击后提示：已刷新，列表每 5 秒自动同步一次，悬停提示：刷新〕 刷新列表
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          span.state-link 常规列表
          ［链接］→runs--first.html  首次验权签发
          ［链接］→runs--multi.html  多凭据与一键重置
          ［链接］→runs--expired.html  授权失效刷新
          ［链接］→runs--offline.html  断网异常
        h1.page-title 最近的执行
        div.seg〔筛选任务〕
          ［按钮］〔当前〕 全部
          ［按钮］ 运行中
          ［按钮］ 已结束
      section.sec〔运行中的任务〕
        h2.sec-title 运行中（3）
            span.run-title 定时合并 → 全国汇总总表
            span.tag 运行中
          p.run-meta RUN-20261214-8A71C0 · 18:02 开始 · 由自动化触发
            span.sec-aux 3,120 / 6,800 行
            ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-8A71C0〕 复制执行编号
            ［按钮］ 终止
            span.run-title 定时合并 → 季度归档表（清空目标表）
            span.tag 运行中
          p.run-meta RUN-20261214-8A6E55 · 18:03 开始 · 已清空 2,400 行，等待写入
            span.tag 清空目标表
            ［按钮］ 终止
            span.run-title 自动化拆分 → 订单明细
            span.tag 终止中
          p.run-meta RUN-20261214-7F02BB · 已发送终止，做完当前批次后停下；已写入的 840 行保留
            span.hint 进度不会再前进
            ［按钮·不可点］〔不可点〕 终止中…
      section.sec〔已结束的任务〕
        h2.sec-title 已结束
            span.run-title 定时合并 → 全国汇总总表 + 财务对账快照表
            span.tag 部分成功
          p.run-meta RUN-20261214-5C19E4 · 16:00 · 全国汇总总表成功（新增 1,609 · 更新 534）；财务对账快照表失败：目标字段「含税金额」不可写
            ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-5C19E4〕 复制执行编号
            ［按钮］〔点击后提示：已导出本批次分表明细 CSV〕 导出分表明细
            span.run-title 按值分表（自动化）→ 华东分表 + 华南分表
            span.tag 已完成
          p.run-meta RUN-20261214-11D0A7 · 15:30 · 写入 224 行 · 未匹配值留在源表 32 行
            ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-11D0A7〕 复制执行编号
            span.run-title 定时合并 → 全国汇总总表
            span.tag 已终止
          p.run-meta RUN-20261213-9D40AA · 昨天 17:42 · 写入 4,210 行后由管理员终止
            span.run-title 定时合并 → 全国汇总总表
            span.tag 已完成
          p.run-meta RUN-20261213-2B8F71 · 昨天 09:00 · 新增 1,609 · 更新 534 · 失败 3
            span.hint 开了同步删除：源表已删的 12 行同步移除
            ［按钮］〔点击后提示：已复制执行编号 RUN-20261213-2B8F71〕 复制执行编号
            span.run-title 定时合并 → 全国汇总总表
            span.tag 失败
          p.run-meta RUN-20261212-4E7C19 · 12-12 09:00 · 授权已失效（门店月度台账）· 请更新授权码后重试
            span.hint 回执已推送至所配置的群机器人
            ［链接］→runs--expired.html  更新授权码
      span.footbar-note 终止后做完当前批次即停，已写入的批次保留。
        ［链接］→runs--multi.html  管理凭据
  ↳ 平时不显示（div.overlay#stopNormalModal）：
  div.overlay#stopNormalModal
        ［按钮］ 再想想
        ［按钮］ 确认终止
  ↳ 平时不显示（div.overlay#stopDangerModal）：
  div.overlay#stopDangerModal
        ［按钮］ 继续运行
        ［按钮］ 仍要终止
```

## split-config.html

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次（免授权码）
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分（参数）
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总
          ［链接］→split-rows.html  首次打开 · 场景分流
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
            ［按钮］ 标签文本
            ［按钮］ 负责人人员
            ［按钮］ 合计金额公式
            ［按钮］ 供应商查找引用
            ［按钮］ 凭证附件
            ［按钮］ 关联订单单向关联
            ［按钮·不可点］〔悬停提示：单选字段只有一个值，不需要拆分〕 部门单选
                  ［下拉「逗号「,」」］ 逗号「,」 分号「;」 竖线「|」 换行符 空格 自定义…
                  ［下拉「跳过（默认）」］ 跳过（默认） 保留一行
                ［输入框「、」］
                  ［下拉「新建文本字段「文本分行（自动添加）」」］ 新建文本字段「文本分行（自动添加）」 备注（文本）
                  ［下拉「新建文本字段「文本分行（自动添加）」」］ 新建文本字段「文本分行（自动添加）」 备注（文本）
            ［链接］→split-preview--blocked.html  查看超限阻断
            ［按钮］ 按位置配对 字段 1 的第 n 个值，配字段 2 的第 n 个值。 1,2,3a,b 1a 2b 3空
            ［按钮］ 两两组合 各字段的值全部组合。 1,2,3a,b,c 9 行
                  ［下拉「短的留空（默认）」］ 短的留空（默认） 按最短截断
                  ［下拉「跳过不产出（默认）」］ 跳过不产出（默认） 视作 1 个空项
            ［按钮］ 订单编号文本
            ［按钮］ 金额数字
            ［按钮］ 下单日期日期
            ［按钮］ 客户文本
            ［按钮］ 渠道类型文本
            ［按钮·不可点］〔悬停提示：待拆分的字段不能同步写入〕 标签文本
            ［按钮·不可点］〔悬停提示：待拆分的字段不能同步写入〕 负责人人员
            ［按钮］#addMap 添加一条
                ［下拉「标签」］ 标签负责人
                ［下拉「标签（原字段）」］ 标签（原字段）渠道类型（文本）客户（文本）
              ［按钮］ 删除这条映射
                ［下拉「负责人」］ 标签负责人
                ［下拉「负责人（原字段）」］ 负责人（原字段）
              ［按钮］ 删除这条映射
                ［按钮］#mapFix 一键加入同步写入字段
                  ［单选·已选］ 独立记录（默认）
                  ［单选·未选］#saveChildRadio 子记录
                    ［下拉「所属订单（父记录字段）」］ 所属订单（父记录字段）
              ［按钮］#delSwitch 拆分后删除原始记录
                  ［下拉「保留一行（默认）」］ 保留一行（默认） 跳过不处理
      ［链接］→split-rows.html #btnCancel 取消
        ↳ 平时不显示（button.btn-secondary#btnPrev）：
        ［按钮］#btnPrev 上一步
        ［按钮］#btnNext 下一步
        ↳ 平时不显示（a.btn-primary#btnPreview）：
        ［链接］→split-preview.html #btnPreview 预览
```

### split-config.html?step=2

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次（免授权码）
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分（参数）
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总
          ［链接］→split-rows.html  首次打开 · 场景分流
        span.tag 免授权码
      ［按钮］ 1 选数据
      ［按钮］〔当前〕 2 配规则
      ［链接］→split-preview.html  3 预览
        span.step-dot 4
        span 执行
      ↳ 平时不显示（section.step-pane#step-1）：
      section.step-pane#step-1
              ［下拉「订单明细（184 条）」］ 订单明细（184 条） 采购明细（48 条） 退货登记（12 条）
              ［下拉「全部记录（184 条）」］ 全部记录（184 条） 待拆分（126 条） 已拆分的行（58 条）
      section.step-pane#step-2
            h2.sec-title 待拆分字段
            span.sec-aux#splitStat 已选 2 / 3 个
            ［按钮］ 标签 文本
            ［按钮］ 负责人 人员
            ［按钮］ 合计金额 公式
            ［按钮］ 供应商 查找引用
            ［按钮］ 凭证 附件
            ［按钮］ 关联订单 单向关联
            ［按钮·不可点］〔悬停提示：单选字段只有一个值，不需要拆分〕 部门 单选
                span 标签
                span.tag 文本
                span.g-lab 分隔符
                  ［下拉「逗号「,」」］ 逗号「,」 分号「;」 竖线「|」 换行符 空格 自定义…
                span.g-lab 空段
                  ［下拉「跳过（默认）」］ 跳过（默认） 保留一行
              ↳ 平时不显示（div.fld-grid#customDelimRow）：
                ［输入框「、」］
              p.hint 示例：加急, 礼盒, 开票 → 3 个值
                span 负责人
                span.tag 人员
              p.hint 多值字段按人员逐个拆出，不需要分隔符。
            ↳ 平时不显示（div.fld-row）：
                  ［下拉「新建文本字段「文本分行（自动添加）」」］ 新建文本字段「文本分行（自动添加）」 备注（文本）
            ↳ 平时不显示（div.fld-row）：
                  ［下拉「新建文本字段「文本分行（自动添加）」」］ 新建文本字段「文本分行（自动添加）」 备注（文本）
            ↳ 平时不显示（div.fld-row）：
            ↳ 平时不显示（div.fld-row）：
            h2.sec-title 多个字段怎么组合
            ［链接］→split-preview--blocked.html  查看超限阻断
            ［按钮］ 按位置配对 字段 1 的第 n 个值，配字段 2 的第 n 个值。 1,2,3 a,b 1 a 2 b 3 空
            ［按钮］ 两两组合 各字段的值全部组合。 1,2,3 a,b,c 9 行
                div.label 值个数不一致时
                  ［下拉「短的留空（默认）」］ 短的留空（默认） 按最短截断
                span.check-desc 本次有 4 条源记录两个字段的值个数不一致，报告里会单列。
            ↳ 平时不显示（div.opt-row）：
                  ［下拉「跳过不产出（默认）」］ 跳过不产出（默认） 视作 1 个空项
            span.num 单条最多 6 行（上限 200）· 本次预计 312 行
            span 正常
            h2.sec-title 同步写入字段
            span.sec-aux#syncStat 已选 3 个
            ［按钮］ 订单编号 文本
            ［按钮］ 金额 数字
            ［按钮］ 下单日期 日期
            ［按钮］ 客户 文本
            ［按钮］ 渠道类型 文本
            ［按钮·不可点］〔悬停提示：待拆分的字段不能同步写入〕 标签 文本
            ［按钮·不可点］〔悬停提示：待拆分的字段不能同步写入〕 负责人 人员
          p.hint 拆出的每行都会带上这些字段的原值。不选则只写拆分值，其它列留空。
            h2.sec-title 拆出的值写到哪个字段
            ［按钮］#addMap 添加一条
              span.map-idx 1
                ［下拉「标签」］ 标签 负责人
                ［下拉「标签（原字段）」］ 标签（原字段） 渠道类型（文本） 客户（文本）
              ［按钮］ 删除这条映射
              span.map-idx 2
                ［下拉「负责人」］ 标签 负责人
                ［下拉「负责人（原字段）」］ 负责人（原字段）
              ［按钮］ 删除这条映射
          ↳ 平时不显示（div.alert#mapAlert）：
                ［按钮］#mapFix 一键加入同步写入字段
          h2.sec-title 保存形式
                div.label 拆出的行存成
                  ［单选·已选］ 独立记录（默认）
                  ［单选·未选］#saveChildRadio 子记录
                ↳ 平时不显示（div.opt-sub#parentFieldRow）：
                    ［下拉「所属订单（父记录字段）」］ 所属订单（父记录字段）
                span.check-desc#saveDesc 独立记录与原始记录没有父子关联。
                span.check-desc 拆出的行写回本表。要拆到其它数据表，用顶部的「按值分表」，或在自动化参数里指定目标表。
                div.label 拆分后删除原始记录
                span.check-desc#delDesc 每条源记录的全部拆出行都写成功后才会删除；写了一半失败的保留原行，并在报告里列明。
              ［按钮］#delSwitch 拆分后删除原始记录
                div.label 只有一个值的记录
                  ［下拉「保留一行（默认）」］ 保留一行（默认） 跳过不处理
      ［链接］→split-rows.html #btnCancel 回首页
        ［按钮］#btnPrev 上一步
        ↳ 平时不显示（button.btn-primary#btnNext）：
        ［按钮］#btnNext 下一步
        ［链接］→split-preview.html #btnPreview 预览
```

## split-d4.html

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次（免授权码）
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分（参数）
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总
          ［链接］→split-rows.html  首次打开 · 场景分流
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
        p.hint#unmatchedHint 「华北」还没有配对的表：这 32 条记录会留在源表，回执里会写明未匹配的值和条数。
              div.label 随记录带过去的字段
              span.check-desc 姓名、工号、岗位、入职日期、直属主管（5 个）
            ［按钮］〔点击后提示：演示：在这里勾选要带过去的字段〕 选择
              div.label 分发后删除原始记录
              span.check-desc#d4DelDesc 默认是复制：写入目标表，源表保留。
            ［按钮］#d4DelSwitch 分发后删除原始记录
        ↳ 平时不显示（div.alert#d4DelAlert）：
          div.alert-title 重跑不会重复
          p.alert-desc 按 Source Record ID 判断，每张目标表第二次都新增 0 行。记录后来改了值，只会写进新值对应的表，旧表里的行不会自动搬走。
      ［链接］→split-rows.html  回首页
        ［链接］→split-preview--d4.html #btnD4Preview 预览
```

### split-d4.html?create=1

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次（免授权码）
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分（参数）
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总
          ［链接］→split-rows.html  首次打开 · 场景分流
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
          ［按钮］ 分发到已有表
          ［按钮］〔当前〕 自动建表
        p.hint#d4ModeHint 没配对的值会按字段值自动建一张新表；执行前需要你再确认一次。
          h2.sec-title 每个值分发到哪张表
          ［按钮］〔点击后提示：已按表名自动配对 2 个值〕 按表名自动配对
            span.val-tag 华东
              ［下拉「华东分表」］ 华东分表 华南分表 不分发，留在源表
            span.val-tag 华南
              ［下拉「华南分表」］ 华东分表 华南分表 不分发，留在源表
            span.val-tag 华北
            ↳ 平时不显示（div.select-wrap#unmatchedSelect）：
              ［下拉「不分发，留在源表」］ 不分发，留在源表华东分表华南分表
            span.val-note#unmatchedNote 新建数据表「华北」
              span.tag 待新建
        p.hint#unmatchedHint 「华北」没有已配对的表：将新建数据表「华北」，并写入 32 条记录。
              div.label 随记录带过去的字段
              span.check-desc 姓名、工号、岗位、入职日期、直属主管（5 个）
            ［按钮］〔点击后提示：演示：在这里勾选要带过去的字段〕 选择
              div.label 分发后删除原始记录
              span.check-desc#d4DelDesc 默认是复制：写入目标表，源表保留。
            ［按钮］#d4DelSwitch 分发后删除原始记录
        ↳ 平时不显示（div.alert#d4DelAlert）：
          div.alert-title 重跑不会重复
          p.alert-desc 按 Source Record ID 判断，每张目标表第二次都新增 0 行。记录后来改了值，只会写进新值对应的表，旧表里的行不会自动搬走。
      ［链接］→split-rows.html  回首页
        ［链接］→split-preview--d4.html?create=1 #btnD4Preview 预览
```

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
          span#ph1MetaL 已读取「订单明细」全部记录视图
          span#ph1MetaR 126 / 126 条
      section.phase-card〔阶段 2 写入进度〕
            span#ph2Title 阶段 2 / 2 · 写入拆分行
          span.tag#ph2Pct 68%
          span#ph2MetaL 正在写入第 9 / 13 批 · 预计剩余 12 秒
          span#ph2MetaR 212 / 312 行
          span.stat-num#stWritten 212
          span.stat-lab 已写入
          span.stat-num 0
          span.stat-lab 已跳过
          span.stat-num#stLeft 100
          span.stat-lab 剩余
          span.stat-num 0
          span.stat-lab 失败
          div.alert-title 接口短暂限频，正在自动重试（第 1 次）
          p.alert-desc 无需刷新页面，稍等片刻会自动继续写入第 9 批。
      ↳ 平时不显示（div.alert#delNote）：
      ↳ 平时不显示（div.alert#createNote）：
      ［按钮］#btnStop 停止
        ［链接］→split-report.html #btnReport 完成并查看报告
  ↳ 平时不显示（div.overlay#stopModal）：
  div.overlay#stopModal
        ［按钮］ 继续执行
        ［按钮］#btnStopConfirm 确认停止
```

### split-exec.html?del=1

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
          span#ph1MetaL 已读取「订单明细」全部记录视图
          span#ph1MetaR 126 / 126 条
      section.phase-card〔阶段 2 写入进度〕
            span#ph2Title 阶段 2 / 2 · 写入拆分行
          span.tag#ph2Pct 68%
          span#ph2MetaL 正在写入第 9 / 13 批 · 预计剩余 12 秒
          span#ph2MetaR 212 / 312 行
          span.stat-num#stWritten 212
          span.stat-lab 已写入
          span.stat-num 0
          span.stat-lab 已跳过
          span.stat-num#stLeft 100
          span.stat-lab 剩余
          span.stat-num 0
          span.stat-lab 失败
          div.alert-title 接口短暂限频，正在自动重试（第 1 次）
          p.alert-desc 无需刷新页面，稍等片刻会自动继续写入第 9 批。
          div.alert-title 全部拆出行写成功后，才会删除对应的原始记录
          p.alert-desc 写了一半失败的源记录保留原行，报告里会列明。
      ↳ 平时不显示（div.alert#createNote）：
      ［按钮］#btnStop 停止
        ［链接］→split-report.html #btnReport 完成并查看报告
  ↳ 平时不显示（div.overlay#stopModal）：
  div.overlay#stopModal
        ［按钮］ 继续执行
        ［按钮］#btnStopConfirm 确认停止
```

### split-exec.html?d4=1

```
        span.topbar-mode#execTitle 正在分发 · 请勿关闭面板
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
          span#ph1MetaL 已读取「员工花名册」全部记录视图
          span#ph1MetaR 256 / 256 条
      section.phase-card〔阶段 2 写入进度〕
            span#ph2Title 阶段 2 / 2 · 写入各目标表
          span.tag#ph2Pct 68%
          span#ph2MetaL 正在写入第 3 / 4 批 · 预计剩余 6 秒
          span#ph2MetaR 168 / 224 行
          span.stat-num#stWritten 168
          span.stat-lab 已写入
          span.stat-num 0
          span.stat-lab 已跳过
          span.stat-num#stLeft 56
          span.stat-lab 剩余
          span.stat-num 0
          span.stat-lab 失败
          div.alert-title 接口短暂限频，正在自动重试（第 1 次）
          p.alert-desc 无需刷新页面，稍等片刻会自动继续写入第 9 批。
      ↳ 平时不显示（div.alert#delNote）：
      ↳ 平时不显示（div.alert#createNote）：
      ［按钮］#btnStop 停止
        ［链接］→split-report.html?d4=1 #btnReport 完成并查看报告
  ↳ 平时不显示（div.overlay#stopModal）：
  div.overlay#stopModal
        ［按钮］ 继续执行
        ［按钮］#btnStopConfirm 确认停止
```

### split-exec.html?d4=1&create=1

```
        span.topbar-mode#execTitle 正在分发 · 请勿关闭面板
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
          span#ph1MetaL 已读取「员工花名册」全部记录视图
          span#ph1MetaR 256 / 256 条
      section.phase-card〔阶段 2 写入进度〕
            span#ph2Title 阶段 2 / 2 · 写入各目标表
          span.tag#ph2Pct 68%
          span#ph2MetaL 正在写入第 3 / 4 批 · 预计剩余 6 秒
          span#ph2MetaR 168 / 224 行
          span.stat-num#stWritten 168
          span.stat-lab 已写入
          span.stat-num 0
          span.stat-lab 已跳过
          span.stat-num#stLeft 56
          span.stat-lab 剩余
          span.stat-num 0
          span.stat-lab 失败
          div.alert-title 接口短暂限频，正在自动重试（第 1 次）
          p.alert-desc 无需刷新页面，稍等片刻会自动继续写入第 9 批。
      ↳ 平时不显示（div.alert#delNote）：
          div.alert-title 先建表，再写入；建表失败则整笔不执行
          p.alert-desc 不会建出半截表。建表期间锁住这个多维表格的表结构，防止并发建出重名表。
      ［按钮］#btnStop 停止
        ［链接］→split-report.html?d4=1 #btnReport 完成并查看报告
  ↳ 平时不显示（div.overlay#stopModal）：
  div.overlay#stopModal
        ［按钮］ 继续执行
        ［按钮］#btnStopConfirm 确认停止
```

## split-params.html

```
        ［按钮］ 自动化拆分
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次（免授权码）
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分（参数）
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总
          ［链接］→split-rows.html  首次打开 · 场景分流
      ↳ 平时不显示（div.alert#dangerTopBar）：
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码默认掩码显示，且不写入本地导出 JSON。
      section.sec〔触发方式〕
          h2.sec-title 什么时候拆
        div.seg〔触发方式〕
          ［按钮］ 整张表
          ［按钮］ 按视图
          ［按钮］〔当前〕 按新增记录
        ↳ 平时不显示（div）：
        ↳ 平时不显示（div）：
              ［下拉「待拆分（126 条）」］ 待拆分（126 条） 全部记录（184 条）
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
              div.label 写入位置
                ［下拉「写回本表」］#targetSelect 写回本表 拆到其它表「订单明细-拆分明细」
              div.label 拆分后删除原始记录
              span.check-desc 每条源记录的全部拆出行写成功后才删除。
            ［按钮］#delSwitch 拆分后删除原始记录
      ↳ 平时不显示（section.sec#firstRunSec）：
      section.sec〔首次运行确认〕#firstRunSec
        ［复选框·未勾］#firstRunAck 我已确认：目标表里的历史数据都不是拆出的行
      section.sec〔授权码〕
          label.label 多维表格授权码（PersonalBaseToken）
            span.req *
          ［按钮］ 拿不到授权码？
          ［输入框「DEMO-TOKEN-0000000000」］#tokenInput 多维表格授权码
          ［按钮］ 显示
        p.hint 第一次查看「最近的执行」时，要用它在网页上验证一次，签发任务管理凭据。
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
          │   "base_token": "••••••••••••"
          │ }
          │         复制请求体
          div.alert-title 每次执行都有回执
          p.alert-desc 写明拆了多少条、跳过多少条、失败多少条及原因。想把回执推到飞书群，在「定时合并」的参数页配置群机器人。
            ［链接］→merge-params.html  去配置群机器人
      ［链接］→split-rows.html  回首页
        ［按钮］〔点击后提示：参数已生成并复制。把它粘贴到多维表格自动化的「发送请求」节点〕#btnGen 生成参数
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］#btnDelCancel 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认开启
  ↳ 平时不显示（div.overlay#adminGuideModal）：
  div.overlay#adminGuideModal
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已复制向管理员申请授权码的说明话术〕 一键复制发给管理员
```

### split-params.html?trig=view

```
        ［按钮］ 自动化拆分
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次（免授权码）
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分（参数）
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总
          ［链接］→split-rows.html  首次打开 · 场景分流
      ↳ 平时不显示（div.alert#dangerTopBar）：
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码默认掩码显示，且不写入本地导出 JSON。
      section.sec〔触发方式〕
          h2.sec-title 什么时候拆
        div.seg〔触发方式〕
          ［按钮］ 整张表
          ［按钮］〔当前〕 按视图
          ［按钮］ 按新增记录
        ↳ 平时不显示（div）：
            span.g-lab 视图
              ［下拉「待拆分（126 条）」］ 待拆分（126 条） 全部记录（184 条）
          p.hint 只处理视图里可见、并且还没拆过的记录。
        ↳ 平时不显示（div）：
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
              div.label 写入位置
                ［下拉「写回本表」］#targetSelect 写回本表 拆到其它表「订单明细-拆分明细」
              div.label 拆分后删除原始记录
              span.check-desc 每条源记录的全部拆出行写成功后才删除。
            ［按钮］#delSwitch 拆分后删除原始记录
      section.sec〔首次运行确认〕#firstRunSec
            div.alert-title 表里有历史数据时，第一次运行会被拒跑
            p.alert-desc 表非空、又没有 Source Record ID，服务端没法判断哪些记录已经拆过，会直接拒绝并在回执里说明。确认后勾选下面这一项。
        ［复选框·未勾］#firstRunAck 我已确认：目标表里的历史数据都不是拆出的行
      section.sec〔授权码〕
          label.label 多维表格授权码（PersonalBaseToken）
            span.req *
          ［按钮］ 拿不到授权码？
          ［输入框「DEMO-TOKEN-0000000000」］#tokenInput 多维表格授权码
          ［按钮］ 显示
        p.hint 第一次查看「最近的执行」时，要用它在网页上验证一次，签发任务管理凭据。
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/split-rows〕 复制地址
        pre.code-box#paramsPre
          │ POST https://split-merge.snapdiff.app/api/v1/split-rows
          │ {
          │   "mode": "view",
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
          │   "first_run_ack": false,
          │   "base_token": "••••••••••••"
          │ }
          │         复制请求体
          div.alert-title 每次执行都有回执
          p.alert-desc 写明拆了多少条、跳过多少条、失败多少条及原因。想把回执推到飞书群，在「定时合并」的参数页配置群机器人。
            ［链接］→merge-params.html  去配置群机器人
      ［链接］→split-rows.html  回首页
        ［按钮］〔点击后提示：参数已生成并复制。把它粘贴到多维表格自动化的「发送请求」节点〕#btnGen 生成参数
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］#btnDelCancel 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认开启
  ↳ 平时不显示（div.overlay#adminGuideModal）：
  div.overlay#adminGuideModal
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已复制向管理员申请授权码的说明话术〕 一键复制发给管理员
```

## split-preview--blocked.html

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次（免授权码）
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分（参数）
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总
          ［链接］→split-rows.html  首次打开 · 场景分流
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
          div.alert-title 「两两组合」预计一条记录展开 300 行，超过单条上限 200 行
          p.alert-desc 已阻断，不会写入任何行。单条源记录最多展开 200 行，这样一条记录拆出的行才能在同一批里原子写入。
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
        p.hint 也可以减少这两个字段里的值。自动化的服务端预检会做同样的拦截。
        span.num 单条最多 300 行（上限 200）
        span 已阻断
      ［链接］→split-config.html?step=2  上一步
        span.btn-primary〔不可点〕#btnStart 开始拆分
```

## split-preview--d4.html

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次（免授权码）
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分（参数）
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总
          ［链接］→split-rows.html  首次打开 · 场景分流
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
            span.check-desc 新表名用字段值，表结构照源表复制。
          ［按钮］#createSwitch 为没配对的值自动建表
      ↳ 平时不显示（div#createBlock）：
        section.sec〔待新建的表〕
        section.sec〔新表里会降级的字段〕
          div.alert-title 默认是复制，源表记录保留
          p.alert-desc 重跑时按 Source Record ID 判断，每张目标表第二次都新增 0 行。
      ［链接］→split-d4.html  上一步
        ［链接］→split-exec.html?d4=1 #btnGo 确认并分发
        ↳ 平时不显示（button.btn-primary#btnGoCreate）：
        ［按钮］#btnGoCreate 确认并分发
  ↳ 平时不显示（div.overlay#createModal）：
  div.overlay#createModal
        ［复选框·未勾］#createAck 已知晓将新建 1 张数据表
        ［按钮］#btnCreateCancel 取消
        ［按钮·不可点］〔不可点〕#btnCreateConfirm 确认新建并分发
```

### split-preview--d4.html?create=1

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次（免授权码）
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分（参数）
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总
          ［链接］→split-rows.html  首次打开 · 场景分流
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
          span.stat-num#stWrite 256
          span.stat-lab 将写入
          span.stat-num#stStay 0
          span.stat-lab 留在源表
          span.stat-num#stTables 3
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
              td#cellUnmatched 新建「华北」
              td.num 32
        p.hint#unmatchedHint 「华北」没有已配对的表：将新建数据表「华北」，并写入 32 条记录。
            div.label 为没配对的值自动建表
            span.check-desc 新表名用字段值，表结构照源表复制。
          ［按钮］#createSwitch 为没配对的值自动建表
        section.sec〔待新建的表〕
            h2.sec-title 将新建 1 张数据表
            span.tag 需确认
                span.row-title 华北
                span.row-desc 写入 32 条记录
              span.tag 待新建
          p.hint 本次 1 张（上限 20 张）。建表期间会锁住这个多维表格的表结构，防止并发建出重名表。
        section.sec〔新表里会降级的字段〕
          h2.sec-title 新表里会降级的字段
                span.row-title 工号（自动编号）
              span.sec-aux → 文本（存当前值）
                span.row-title 入职时间（创建时间）
              span.sec-aux → 日期时间
                span.row-title 录入人（创建人）
              span.sec-aux → 人员
                span.row-title 考勤记录（双向关联）
              span.sec-aux → 单向关联
                span.row-title 入职流程（流程）
              span.sec-aux 不建这一列
          p.hint 其余可写的数据字段按原样建列。
          div.alert-title 默认是复制，源表记录保留
          p.alert-desc 重跑时按 Source Record ID 判断，每张目标表第二次都新增 0 行。
      ［链接］→split-d4.html  上一步
        ↳ 平时不显示（a.btn-primary#btnGo）：
        ［链接］→split-exec.html?d4=1 #btnGo 确认并分发
        ［按钮］#btnGoCreate 确认并分发
  ↳ 平时不显示（div.overlay#createModal）：
  div.overlay#createModal
        ［复选框·未勾］#createAck 已知晓将新建 1 张数据表
        ［按钮］#btnCreateCancel 取消
        ［按钮·不可点］〔不可点〕#btnCreateConfirm 确认新建并分发
```

## split-preview--error.html

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次（免授权码）
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分（参数）
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总
          ［链接］→split-rows.html  首次打开 · 场景分流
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
              span.err-loc 目标表「订单明细-拆分明细」缺少「金额」字段
            p.err-fix 这一列会留空，其它列照常写入；想带上它，请先在目标表新建同名字段。
      ［链接］→split-config.html?step=2  返回修改
        ［按钮］〔点击后提示：重新预检：仍有 2 项未处理，已拦截〕 重新预检
```

## split-preview--legacy.html

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次（免授权码）
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分（参数）
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总
          ［链接］→split-rows.html  首次打开 · 场景分流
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
          p.alert-desc 这些行可能是用原版插件拆出来的。没有溯源字段，没法判断哪些记录已经拆过。
      section.card〔继续后的影响〕
        div.label 继续之后会发生什么
              span.row-title 对全部 126 条源记录执行拆分
              span.row-desc 当前视图里全部可见的原始记录
              span.row-title 以前拆过的源记录会再拆一遍
              span.row-desc 这一次会产生重复行
            span.tag 注意
              span.row-title 执行时自动新建两个溯源字段
              span.row-desc 之后再重跑，就不会再重复
        ［复选框·未勾］#legacyAck 我已确认：历史已拆数据已清理，或可以接受这一次重复
          div.alert-title 自动化遇到同样情况会直接拒跑
          p.alert-desc 回执会提示先确认「已排除历史已拆数据」，带上首跑确认标志后才执行。
            ［链接］→split-params.html  查看自动化参数
      ［链接］→split-config.html?step=2  返回修改
        ［链接·不可点］→split-preview.html 〔不可点〕#btnContinue 确认并继续
```

## split-preview.html

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次（免授权码）
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分（参数）
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总
          ［链接］→split-rows.html  首次打开 · 场景分流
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
        ［按钮］ 演示：删除原始记录的确认
          span.stat-num 126
          span.stat-lab 待拆源记录
          span.stat-num 312
          span.stat-lab 将新增行
          span.stat-num 58
          span.stat-lab 已拆过跳过
          span.stat-num 0
          span.stat-lab 预计失败
      section.sec〔样例拆分结果〕
          h2.sec-title 样例 · 前 2 条源记录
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
        span 正常
          div.alert-title 4 条源记录的两个字段值个数不一样
          p.alert-desc 按「短的留空」处理，报告里会单列这 4 条。
          h2.sec-title 写入方式
          ［链接］→split-config.html?step=2  修改
              span.row-title 写回本表 · 存为独立记录
              span.row-desc 原始记录保留
              span.row-title 溯源字段已就绪
              span.row-desc Source Record ID（文本）· Source Split Index（数字）
            span.tag 已存在
              span.row-title 重跑不会重复
              span.row-desc 按溯源字段判断，第二次新增 0 行
      ［链接］→split-config.html?step=2  上一步
        ［链接］→split-exec.html #btnStart 开始拆分
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认删除并拆分
```

## split-report.html

```
        ［按钮］ 执行报告
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次（免授权码）
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分（参数）
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总
          ［链接］→split-rows.html  首次打开 · 场景分流
        div.seg〔切换报告状态〕
          ［按钮］〔当前〕#tabDone 已完成
          ［按钮］#tabStopped 手动停止
          div.alert-title#doneTitle 拆分完成（耗时 9.6 秒）
          p.alert-desc#doneDesc 312 行已写入「订单明细」，原始记录保留。重跑会自动跳过这 126 条。
      ↳ 平时不显示（div.alert#bannerStopped）：
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 126
            span.stat-lab#s1l 源记录
            span.stat-num#s2n 312
            span.stat-lab#s2l 新增行
            span.stat-num#s3n 58
            span.stat-lab#s3l 跳过
            span.stat-num#s4n 2
            span.stat-lab#s4l 补齐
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
          ↳ 平时不显示（div.row#rowUnmatched）：
          ↳ 平时不显示（div.row#rowNewTable）：
              span.row-title 原始记录
              span.row-desc 没有开启「删除原始记录」，全部保留
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 0 条）
          ［按钮］〔点击后提示：已导出执行明细 CSV（含源记录 ID、拆出行序号与失败原因）〕 导出明细
              span.row-title 没有失败的记录
            span.tag 全部成功
        span 执行编号：
          strong.mono RUN-20261214-9B4E07
        span.sec-aux 2026-12-14 18:26
        ［链接］→split-config.html #btnAgain 返回再次拆分
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-9B4E07，发给支持群即可定位本次日志〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
```

### split-report.html?stopped=1

```
        ［按钮］ 执行报告
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次（免授权码）
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分（参数）
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总
          ［链接］→split-rows.html  首次打开 · 场景分流
        div.seg〔切换报告状态〕
          ［按钮］#tabDone 已完成
          ［按钮］〔当前〕#tabStopped 手动停止
      ↳ 平时不显示（div.alert#bannerDone）：
          div.alert-title#stoppedTitle 已按你的要求停止（停在第 9 / 13 批）
          p.alert-desc#stoppedDesc 已写入的 212 行保留，剩余 100 行未写入；按相同配置重跑只会补齐这些行，不会重复。
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 126
            span.stat-lab#s1l 源记录
            span.stat-num#s2n 212
            span.stat-lab#s2l 新增行
            span.stat-num#s3n 100
            span.stat-lab#s3l 未写入
            span.stat-num#s4n 0
            span.stat-lab#s4l 补齐
            span.stat-num#s5n 0
            span.stat-lab#s5l 失败
      section.sec〔处理明细〕
          h2.sec-title 明细
              span.row-title 两个字段值个数不一致
              span.row-desc 短的留空，没有丢值
            span.tag 4 条
          ↳ 平时不显示（div.row#rowRepair）：
          ↳ 平时不显示（div.row#rowUndeleted）：
          ↳ 平时不显示（div.row#rowUnmatched）：
          ↳ 平时不显示（div.row#rowNewTable）：
              span.row-title 原始记录
              span.row-desc 没有开启「删除原始记录」，全部保留
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 0 条）
          ［按钮］〔点击后提示：已导出执行明细 CSV（含源记录 ID、拆出行序号与失败原因）〕 导出明细
              span.row-title 没有失败的记录
            span.tag 全部成功
        span 执行编号：
          strong.mono RUN-20261214-9B4E07
        span.sec-aux 2026-12-14 18:26
        ［链接］→split-config.html #btnAgain 返回再次拆分
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-9B4E07，发给支持群即可定位本次日志〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
```

### split-report.html?d4=1

```
        ［按钮］ 执行报告
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次（免授权码）
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分（参数）
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总
          ［链接］→split-rows.html  首次打开 · 场景分流
        div.seg〔切换报告状态〕
          ［按钮］〔当前〕#tabDone 已完成
          ［按钮］#tabStopped 手动停止
          div.alert-title#doneTitle 分发完成（耗时 6.2 秒）
          p.alert-desc#doneDesc 224 条记录已分发到「华东分表」「华南分表」。源表记录保留，重跑不会重复。
      ↳ 平时不显示（div.alert#bannerStopped）：
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 256
            span.stat-lab#s1l 源记录
            span.stat-num#s2n 224
            span.stat-lab#s2l 写入
            span.stat-num#s3n 32
            span.stat-lab#s3l 留在源表
            span.stat-num#s4n 0
            span.stat-lab#s4l 新建表
            span.stat-num#s5n 0
            span.stat-lab#s5l 失败
      section.sec〔处理明细〕
          h2.sec-title 明细
          ↳ 平时不显示（div.row#rowMismatch）：
          ↳ 平时不显示（div.row#rowRepair）：
          ↳ 平时不显示（div.row#rowUndeleted）：
              span.row-title 未匹配值「华北」
              span.row-desc 没有配对的表，记录留在源表
            span.tag 32 条
          ↳ 平时不显示（div.row#rowNewTable）：
              span.row-title 原始记录
              span.row-desc 没有开启「删除原始记录」，全部保留
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 0 条）
          ［按钮］〔点击后提示：已导出执行明细 CSV（含源记录 ID、拆出行序号与失败原因）〕 导出明细
              span.row-title 没有失败的记录
            span.tag 全部成功
        span 执行编号：
          strong.mono RUN-20261214-9B4E07
        span.sec-aux 2026-12-14 18:26
        ［链接］→split-d4.html #btnAgain 返回再次分发
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-9B4E07，发给支持群即可定位本次日志〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
```

### split-report.html?d4=1&create=1&stopped=1

```
        ［按钮］ 执行报告
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次（免授权码）
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分（参数）
          ［链接］→runs.html  最近的执行
          ［链接］→merge-once.html  墨格多表汇总
          ［链接］→split-rows.html  首次打开 · 场景分流
        div.seg〔切换报告状态〕
          ［按钮］#tabDone 已完成
          ［按钮］〔当前〕#tabStopped 手动停止
      ↳ 平时不显示（div.alert#bannerDone）：
          div.alert-title#stoppedTitle 已按你的要求停止（停在第 3 / 4 批）
          p.alert-desc#stoppedDesc 已写入的 168 条保留，剩余 56 条未写入；按相同配置重跑只会补齐这些条，不会重复。
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 256
            span.stat-lab#s1l 源记录
            span.stat-num#s2n 168
            span.stat-lab#s2l 写入
            span.stat-num#s3n 56
            span.stat-lab#s3l 未写入
            span.stat-num#s4n 0
            span.stat-lab#s4l 新建表
            span.stat-num#s5n 0
            span.stat-lab#s5l 失败
      section.sec〔处理明细〕
          h2.sec-title 明细
          ↳ 平时不显示（div.row#rowMismatch）：
          ↳ 平时不显示（div.row#rowRepair）：
          ↳ 平时不显示（div.row#rowUndeleted）：
          ↳ 平时不显示（div.row#rowUnmatched）：
          ↳ 平时不显示（div.row#rowNewTable）：
              span.row-title 原始记录
              span.row-desc 没有开启「删除原始记录」，全部保留
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 0 条）
          ［按钮］〔点击后提示：已导出执行明细 CSV（含源记录 ID、拆出行序号与失败原因）〕 导出明细
              span.row-title 没有失败的记录
            span.tag 全部成功
        span 执行编号：
          strong.mono RUN-20261214-9B4E07
        span.sec-aux 2026-12-14 18:26
        ［链接］→split-d4.html #btnAgain 返回再次分发
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-9B4E07，发给支持群即可定位本次日志〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
```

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
          ［链接］→split-preview--legacy.html  用原版拆过的表 没有溯源列时，首次运行先确认再拆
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
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与 Webhook）〕 下载 JSON
```

