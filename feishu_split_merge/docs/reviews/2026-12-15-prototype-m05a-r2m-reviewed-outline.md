# 原型文字版（精简版）

> 由 scripts/review/build_prototype_review_pack.py 从 design/outline.md 摘出。页面文件名带 `--` 的是同一页的另一个状态。
> 每个页面先列默认状态的全部内容；带 `?参数` 的状态只列与默认状态不同的行：先是这个状态里新增或变化的行，再是默认状态里有、这个状态里不再显示的行。〔〕里是控件的当前状态，「↳ 平时不显示」下面是收起的弹窗、菜单。
> 每个页面都有的顶部菜单、本机配置的导入 / 导出弹窗，内容相同，只在第一次出现的页面列全，其余页面写「内容与某页里的相同，从略」。

## index.html

```
      section〔首次打开说明〕
        h1.intro-title 选择合并方式
        p.intro-sub 第一次打开时显示；之后直接进入上次的页面，也可以从顶部菜单回到这里
      section.primary-card〔合并一次（免授权码）〕
              span.item-title 合并一次
              span.tag 免授权码
            p.item-desc 选源表和目标表，预览后直接写入总表
          span.primary-hint 保留人工列 · 内容不出浏览器
          ［链接］→merge-once.html  开始合并
      section〔其他方式〕
        h2.sec-label 更多方式
          ［链接］→merge-params.html  定时合并 自动化参数 生成参数，贴到自动化里定时跑
          ［链接］→migrate.html  从原版迁移 导入原版参数，先对账再切换
          ［链接］→runs.html  最近的执行 查看回执与执行编号，可终止任务
      section〔本机配置管理〕
            span.config-title 本机配置
              ［按钮］ 导入 JSON
              ［按钮］ 导出 JSON
          p.config-note 导出不含授权码、任务管理凭据和两类回执地址
        ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
        ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
        ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
      p.bottom-corp 成都墨久宇科技有限公司
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的源表、目标表与字段映射规则。导入时会校验当前多维表格中的表名与字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-rollup-config.json
            p.alert-desc 识别出 3 张源表、1 张目标表和 6 条字段映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（3 张源表、6 条字段映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-rollup",
          │   "sources": ["华东门店日报", "华南门店日报", "华北门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "门店": "门店", "日期": "日期",
          │     "金额": "含税金额", "数量": "数量", "备注": "备注"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## index--empty.html

```
        ［按钮］ 合并一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→merge-once.html  合并一次
          ［链接］→merge-params.html  定时合并
          ［链接］→migrate.html  从原版迁移
          ［链接］→runs.html  最近的执行
          ［链接］→index.html  选择合并方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→split-rows.html  墨格字段拆行（原型演示）
        ［链接］→index.html 〔悬停提示：返回首屏〕 返回首屏
    div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
      span.demo-tag 原型演示
        ［按钮］〔当前〕 1. 没有数据表
        ［按钮］ 2. 无编辑权限
        ［按钮］ 3. 表是空的
        ［按钮］ 4. 上次意外中断
      span.demo-note 这组标签只用于在原型里切换四类空状态；实际打开时只会显示命中的那一类。
      section.panel#panel-no-table
          h1.empty-title 还没有可以写入的目标表
          p.empty-desc 「合并一次」要有一张能写入的目标表。先新建一张汇总表再回来；或者用定时合并，把其他多维表格里的数据汇总过来。
            ［按钮］〔点击后提示：已刷新当前多维表格的数据表列表〕 刷新表列表
            ［链接］→merge-params.html  改用定时合并
      ↳ 平时不显示（section.panel#panel-no-perm）：
      section.panel#panel-no-perm
          h1.empty-title 你对当前多维表格没有编辑权限
          p.empty-desc 合并写入需要目标表的编辑权限；配置定时合并需要文档所有者或管理员在网页端生成的授权码。
            ［按钮］〔点击后提示：已复制发给文档管理员的权限申请说明〕 复制向管理员申请说明
            ［按钮］〔点击后提示：已重新检测当前账号权限〕 重新检测权限
      ↳ 平时不显示（section.panel#panel-empty-rows）：
      section.panel#panel-empty-rows
          h1.empty-title 所选的源表和视图里都没有记录
          p.empty-desc 选中的源表与视图合计 0 条记录，合并不会写入任何行；只要有一个视图有数据就会照常合并。你可以换选其他视图、先录入数据，或先去生成定时合并的参数。
            ［链接］→merge-once.html  重新选择源表与视图
            ［链接］→merge-params.html  去生成定时合并参数
      ↳ 平时不显示（section.panel#panel-interrupted）：
      section.panel#panel-interrupted
          h1.empty-title 上次手动合并中途意外中断
          p.empty-desc 上一次合并（2026-12-14 14:22）因为页面被关闭而中断，已经写入的行都保留着。
              div.alert-title 已写入 1,208 / 2,150 行（停在华北门店日报）
              p.alert-desc 已经写入的行带着来源记录 ID，直接重新合并不会出现重复行。
            ［链接］→merge-once.html  按原配置重跑补齐
            ［链接］→merge-report.html?interrupted=1  查看中断报告
  ↳ 平时不显示（div.overlay#cfgImportModal）：内容与 index.html 里的相同，从略
  ↳ 平时不显示（div.overlay#cfgExportModal）：内容与 index.html 里的相同，从略
```

## merge-once--error.html

```
        ［按钮］ 预检未通过
        ↳ 平时不显示（div.menu#modeMenu）：内容与 index--empty.html 里的相同，从略
        span.tag 3 项阻断 · 3 项提醒
      ［链接］→merge-once.html?step=1  1 选数据
      ［链接］→merge-once.html?step=2  2 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
          div.alert-title 已拦住这次合并，没有写入任何数据
          p.alert-desc 有 3 项必须先修复。另外，2 个字段在写入时会被跳过，1 个字段会让含它的记录整条写入失败，各自的后果见下面的说明。
      section.sec〔必须修复的问题〕
          h2.sec-title 必须先修复（3 项）
          span.tag 阻断
              span.err-loc 华西门店日报 · 源表缺失
              span.tag 已失效
            p.err-reason 原因：上次选的「华西门店日报」已被删除或改名，现在找不到它。
            p.err-fix 修法：回第 1 步把它移除，或重新勾选改名后的那张表，不用手改表 ID。
              ［链接］→merge-once.html?step=1  去第 1 步重新选表
              span.err-loc 全国汇总总表 · Source Record ID
              span.tag 类型冲突
            p.err-reason 原因：目标表里已经有一列你自己建的「Source Record ID」，类型是数字；系统要求它是文本。
            p.err-fix 修法：不会去动你的同名列。把这一列改个名，或改成文本类型，再重新预检。
              span.err-loc 华北门店日报 · 金额（目标表里是公式列）
              span.tag 写不进去
            p.err-reason 原因：目标表的「金额」是公式列，公式列不能写入。
            p.err-fix 修法：在第 2 步取消勾选「金额」，或把目标表的这一列改成数字字段。
      section.sec〔写入时跳过的字段〕
          h2.sec-title 写入时会跳过的字段（2 个）
          span.tag 跳过字段
              span.err-loc 华东门店日报 · 所属区域（单选用了引用选项）
              span.tag 不写这一列
            p.err-reason 原因：源表的「所属区域」是引用选项，目标表的普通单选接不住。
            p.err-fix 修法：想带上这一列，先把源表的选项改成普通选项。这一列跳过，记录的其它字段照常写入。
              ［按钮］〔点击后提示：已取消勾选「所属区域」，可以重新预检〕 跳过这个字段
              span.err-loc 华南门店日报 · 下单日期（日期 → 附件）
              span.tag 类型接不住
            p.err-reason 原因：源字段是日期，目标表的「下单日期」却是附件，日期转不成附件。
            p.err-fix 修法：把目标表的这一列改成日期字段，或在第 2 步取消勾选它。这一列跳过，记录的其它字段照常写入。
              ［按钮］〔点击后提示：已取消勾选「下单日期」，可以重新预检〕 跳过这个字段
      section.sec〔会让记录写入失败的字段〕
          h2.sec-title 会让整条记录写入失败的字段（1 个）
          span.tag 记录失败
              span.err-loc 华南门店日报 · 负责人（人员字段）
              span.tag 有看不见的成员
            p.err-reason 原因：「负责人」里有 2 位当前账号看不到的成员（已离职或不在通讯录）。含这类成员的记录会整条写入失败，其它记录照常写入。
            p.err-fix 修法：想让这些记录也写进去，先把源表里看不到的成员换成在职同事；或者取消勾选「负责人」。
              ［按钮］〔点击后提示：已取消勾选「负责人」，可以重新预检〕 取消勾选「负责人」
      p.hint 公式字段的结果是文本、目标字段也是文本时，不会被误拦。
      ［链接］→merge-once.html?step=2  返回修改规则
        ［按钮］〔点击后提示：已重新执行字段与权限预检〕 修复后重新预检
  ↳ 平时不显示（div.overlay#cfgImportModal）：内容与 index.html 里的相同，从略
  ↳ 平时不显示（div.overlay#cfgExportModal）：内容与 index.html 里的相同，从略
```

## merge-once--loading.html

```
        span.topbar-mode 正在合并 · 请勿关闭面板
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
          p.alert-desc 离开或关闭侧边栏前会先确认。即使意外中断，已经写入的行也会保留，重新合并时不会重复新增。
      section.phase-card〔阶段 1 读源表进度〕
            span 阶段 1 / 2 · 分页读取源表
          span.tag 已完成
          span 已读取 3 张源表（华东 / 华北 / 华南）
          span 2,150 / 2,150 行
      section.phase-card〔阶段 2 写目标表进度〕
            span 阶段 2 / 2 · 写入全国汇总总表
          span.tag 67%
          span 正在写入第 8 / 11 批 · 预计剩余 12 秒
          span 1,450 / 2,150 行
          span.stat-num 1,208
          span.stat-lab 已新增
          span.stat-num 240
          span.stat-lab 已更新
          span.stat-num 2
          span.stat-lab 已跳过
          span.stat-num 0
          span.stat-lab 失败
          div.alert-title 接口短暂限频，正在自动重试（第 1 次）
          p.alert-desc 无需刷新页面，稍等片刻会自动继续写入第 8 批。
      ［按钮］ 停止
        ［链接］→merge-report.html #btnReport 查看完成报告
  ↳ 平时不显示（div.overlay#stopModal）：
  div.overlay#stopModal
      h2.modal-title#stopTitle 确认停止本次合并？
        p 停止后，将在完成当前正在写入的第 8 批后立即停下，不再写入后续批次。
        p.hint 已经写入目标表的 1,448 行会保留（不会撤销）；按规则跳过的 2 行没有写入。之后按相同配置重新合并不会重复新增。
        ［按钮］ 继续执行
        ［按钮］#btnStopConfirm 确认停止
```

## merge-once.html

```
        ［按钮］ 合并一次
        ↳ 平时不显示（div.menu#modeMenu）：内容与 index--empty.html 里的相同，从略
        span.tag 免授权码
      ［按钮］〔当前〕 1 选数据
      ［按钮］ 2 配规则
      ［按钮］ 3 预览
      ［按钮］ 4 执行
      section.step-pane#step-1
            h2.sec-title 源数据表与视图
            span.sec-aux#selectedStat 已选 3 张 · 共 2,150 行，另有 1 张已失效
          ［输入框（提示：搜索数据表（当前多维表格共 31 张））］ 搜索源数据表
                ［复选框·已勾］〔已选〕 华东门店日报
                span.count-pill 1,286 行
                span.sec-aux 视图
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
                  ［按钮·不可点］〔不可点〕 上移华东门店日报
                  ［按钮］ 下移华东门店日报
                ［复选框·已勾］〔已选〕 华北门店日报
                span.count-pill 415 行
                span.sec-aux 视图
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
                  ［按钮］ 上移华北门店日报
                  ［按钮］ 下移华北门店日报
                ［复选框·已勾］〔已选〕 华南门店日报
                span.count-pill 449 行
                span.sec-aux 视图
                  ［下拉「全部记录（449 行）」］ 全部记录（449 行） 3 个视图（0 + 21 + 56 = 77 行）
                  ［按钮］ 上移华南门店日报
                  ［按钮·不可点］〔不可点〕 下移华南门店日报
                ［复选框·未勾］ 西南大区周报
                span.count-pill 77 行
                ［复选框·未勾］ 线上渠道订单
                span.count-pill 318 行
                ［复选框·未勾］〔点击后提示：这张表已失效，不能选。如果它只是改了名，请重新勾选改名后的那张表〕 华西门店日报
                span.tag 已失效
                span 上次选过这张表，它现在已被删除或改名，不会参与这次合并。
                ［按钮］ 移除
          p.hint 按以上顺序合并，用箭头调整先后；同一张表选多个视图时，条数为各视图有效条数之和，空视图自动跳过不报错。目标表自己设了排序时，显示顺序由目标表决定。
      ↳ 平时不显示（section.step-pane#step-2）：
      section.step-pane#step-2
        div.demo-bar〔原型演示：跳到另一个状态（不属于产品界面）〕
          span.demo-tag 原型演示
          ［链接］→merge-once--error.html  预检没有通过时
            span.label 目标数据表
            ［下拉「全国汇总总表（已有 1,098 行）」］ 全国汇总总表（已有 1,098 行） Q4 财务核对表（空表）
          p.hint 目标表独有的列（如「人工复核备注」）在「有则更新、无则新增」时原样保留。
            span.label 写入字段
            span.sec-aux#fieldStat 已选 6 / 7 个
            ［按钮］ 订单编号
            ［按钮］ 所属区域
            ［按钮］ 门店名称
            ［按钮］ 金额
            ［按钮］ 负责人
            ［按钮］ 下单日期
            ［按钮］ 内部草稿
          p.hint 同名同类型的字段自动配对；「下单日期」在华南门店日报里是公式，结果是日期，会自动转换后写入。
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
                    div.alert-title 去重依据与更新索引不是同一字段
                    p.alert-desc 目标表没有按去重依据更新，同一键值的旧行不会被覆盖，可能新增重复行。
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
                span.check-desc#clearDesc 开着「有则更新、无则新增」时不能开启。要开启，先关闭「按字段去重」，再把写入方式改成「每次都新增」。
              ［按钮·不可点］〔不可点〕#clearSwitch 合并前清空目标表
      ↳ 平时不显示（section.step-pane#step-3）：
      section.step-pane#step-3
            h2.sec-title 合并前预览
          div.demo-bar〔原型演示：切换预览状态（不属于产品界面）〕
            span.demo-tag 原型演示
            ［按钮］ 精确
            ［按钮］ 大表抽样
            ［按钮］ 超限拦截
            ［按钮］ 有任务在执行
            ［按钮］ 清空确认弹窗
            span.demo-note 真实产品里显示哪一种由数据量和目标表当时的状态决定；清空确认弹窗在开了「合并前清空目标表」后才会出现。
              span.stat-num 2,150
              span.stat-lab 源表读取
              span.stat-num 1,612
              span.stat-lab 将新增
              span.stat-num 534
              span.stat-lab 将更新
              span.stat-num 4
              span.stat-lab 去重略过
                span.stat-num 24,600
                span.stat-lab 源表总行数
                span.stat-num 19,300
                span.stat-lab 将新增
                span.stat-num 5,200
                span.stat-lab 将更新
                span.stat-num 100
                span.stat-lab 去重略过
                div.alert-title 源表超过 20,000 行，后三个数字是抽样估算的约数
                p.alert-desc 抽了前面的记录试算，再按比例推算。浏览器写入预计 3 分钟以上，页面关闭会中断。建议改用定时合并，由服务端后台执行。
                  ［链接］→merge-params.html  改用定时合并
                div.alert-title 源表共 63,400 行，超过浏览器合并上限 50,000 行
                p.alert-desc 「合并一次」不能执行这次合并。请改用定时合并，由服务端后台执行，或缩小源表视图范围。
                  ［链接］→merge-params.html  改用定时合并
                  ［链接］→merge-once.html?step=1  缩小视图范围
                div.alert-title 全国汇总总表正在执行定时合并（18:02 开始）
                p.alert-desc 同一张表同时只能有一个任务写入，这次手动合并不能开始。等那个任务结束后再点「开始合并」。
                  ［链接］→runs.html  去「最近的执行」看进度
                span.label 样例对比
                  span.tag 预检通过
                div.seg〔样例类型〕
                  ［按钮］〔当前〕 将更新
                  ［按钮］ 将新增
                  ［按钮］ 去重略过
                    div.compare-head 源 · 华东门店日报
                      span.compare-k 订单编号
                      span.compare-v ORD-2026-001
                      span.compare-k 门店名称
                      span.compare-v 杭州西湖店
                      span.compare-k 金额
                      span.compare-v 12,800
                      span.compare-k 负责人
                      span.compare-v 周敏
                    div.compare-head 目标 · 全国汇总总表
                      span.compare-k 订单编号
                      span.compare-v ORD-2026-001
                      span.compare-k 门店名称
                      span.compare-v 杭州西湖店
                      span.compare-k 金额
                      span.compare-v → 12,800
                        s.compare-old 12,000
                      span.compare-k 负责人
                      span.compare-v → 周敏
                        s.compare-old 吴倩
                      span.compare-k 人工复核备注
                      span.compare-v 已核对 · 保留不动
                p.hint 目标表里按订单编号找到这一行并更新，划线的是旧值；「人工复核备注」这类目标表自己的列不会被动。
                    div.compare-head 源 · 华北门店日报
                      span.compare-k 订单编号
                      span.compare-v ORD-2026-412
                      span.compare-k 门店名称
                      span.compare-v 天津和平店
                      span.compare-k 金额
                      span.compare-v 9,600
                      span.compare-k 负责人
                      span.compare-v 李伟
                    div.compare-head 目标 · 全国汇总总表
                      span.compare-k 订单编号
                      span.compare-v ORD-2026-412
                      span.compare-k 门店名称
                      span.compare-v 天津和平店
                      span.compare-k 金额
                      span.compare-v 9,600
                      span.compare-k 负责人
                      span.compare-v 李伟
                      span.compare-k 人工复核备注
                      span.compare-v 空
                p.hint 目标表里没有这个订单编号，会新增一行；目标表自己的列先留空。
                    div.compare-head 源 · 第 9 行 · 保留
                      span.compare-k 订单编号
                      span.compare-v ORD-2026-007
                      span.compare-k 金额
                      span.compare-v 6,300
                      span.compare-k 负责人
                      span.compare-v 周敏
                    div.compare-head 源 · 第 3 行 · 略过
                      span.compare-k 订单编号
                      span.compare-v ORD-2026-007
                      span.compare-k 金额
                      span.compare-v 5,900
                      span.compare-k 负责人
                      span.compare-v 周敏
                p.hint 同一个订单编号在华东门店日报里出现两次，只保留读取顺序靠后的那条；手动合并拿不到修改时间。
                div.alert-title 沿用目标表里已有的 Source Record ID、Source Table
                p.alert-desc 这两列是系统字段，目标表里已经有，这次直接沿用，不重复新建。
                div.alert-title 这张表也在定时合并的范围内
                p.alert-desc 自动化每天 09:00 会合并一次，其它时间也可能被触发。如果点「开始合并」时碰上它正在写入，会被拦住，等它结束再试。
      ↳ 平时不显示（section.step-pane#step-4）：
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
            span.tag 写入方式
            span 每次都新增：同一个配置重跑会出现重复行
      ↳ 平时不显示（button.btn-secondary#btnPrev）：
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 1 / 4 步
        ［按钮］#btnNext 下一步
        ↳ 平时不显示（a.btn-primary#btnRun）：
        ［链接］→merge-once--loading.html #btnRun 开始合并
  ↳ 平时不显示（div.overlay#clearModal）：
  div.overlay#clearModal
      h2.modal-title#clearModalTitle 清空目标表后合并
            div.alert-title 将永久删除《全国汇总总表》当前全部 1,098 行
            p.alert-desc 目标表里的人工列会随行一起删除，此操作不可撤销。
        ［复选框·未勾］#ackCheck 已知晓无法撤销
        ［按钮］ 取消
        ［链接·不可点］→merge-once--loading.html 〔不可点〕#confirmClearBtn 确认清空并合并
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 改用「每次都新增」？
            div.alert-title 以后每次合并都会把源表数据原样新增一遍
            p.alert-desc 不按订单编号更新，同一个配置重跑一次，目标表就会多出一批重复的行。只适合目标表每次都是空表的情况。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认使用
  ↳ 平时不显示（div.overlay#cfgImportModal）：内容与 index.html 里的相同，从略
  ↳ 平时不显示（div.overlay#cfgExportModal）：内容与 index.html 里的相同，从略
```

### merge-once.html?step=2（与默认状态不同的地方）

这个状态里新增或变化的行：

      ［按钮］ 1 选数据
      ［按钮］〔当前〕 2 配规则
      ↳ 平时不显示（section.step-pane#step-1）：
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
                  ［下拉「全部记录（449 行）」］ 全部记录（449 行）3 个视图（0 + 21 + 56 = 77 行）
                ↳ 平时不显示（div.alert#alignAlert）：
      span.footbar-note#footHint 第 2 / 4 步
        ［按钮］#btnNext 预览

默认状态里有、这个状态里不再显示的行：

      ［按钮］〔当前〕 1 选数据
      ［按钮］ 2 配规则
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
                  ［下拉「全部记录（449 行）」］ 全部记录（449 行） 3 个视图（0 + 21 + 56 = 77 行）
      ↳ 平时不显示（section.step-pane#step-2）：
      ↳ 平时不显示（button.btn-secondary#btnPrev）：
      span.footbar-note#footHint 第 1 / 4 步
        ［按钮］#btnNext 下一步

### merge-once.html?step=3（与默认状态不同的地方）

这个状态里新增或变化的行：

      ［按钮］ 1 选数据
      ［按钮］〔当前〕 3 预览
      ↳ 平时不显示（section.step-pane#step-1）：
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
                  ［下拉「全部记录（449 行）」］ 全部记录（449 行）3 个视图（0 + 21 + 56 = 77 行）
          ↳ 平时不显示（div）：
          ↳ 平时不显示（div）：
          ↳ 平时不显示（div）：
              ↳ 平时不显示（div）：
              ↳ 平时不显示（div）：
      span.footbar-note#footHint 第 3 / 4 步
        ［按钮］#btnNext 去执行

默认状态里有、这个状态里不再显示的行：

      ［按钮］〔当前〕 1 选数据
      ［按钮］ 3 预览
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
                  ［下拉「全部记录（449 行）」］ 全部记录（449 行） 3 个视图（0 + 21 + 56 = 77 行）
      ↳ 平时不显示（section.step-pane#step-3）：
      ↳ 平时不显示（button.btn-secondary#btnPrev）：
      span.footbar-note#footHint 第 1 / 4 步
        ［按钮］#btnNext 下一步

### merge-once.html?step=4（与默认状态不同的地方）

这个状态里新增或变化的行：

      ［按钮］ 1 选数据
      ［按钮］〔当前〕 4 执行
      ↳ 平时不显示（section.step-pane#step-1）：
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
                  ［下拉「全部记录（449 行）」］ 全部记录（449 行）3 个视图（0 + 21 + 56 = 77 行）
          ↳ 平时不显示（div.issue-row#alwaysNewRow）：
      span.footbar-note#footHint 第 4 / 4 步
        ↳ 平时不显示（button.btn-primary#btnNext）：
        ［按钮］#btnNext

默认状态里有、这个状态里不再显示的行：

      ［按钮］〔当前〕 1 选数据
      ［按钮］ 4 执行
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
                  ［下拉「全部记录（449 行）」］ 全部记录（449 行） 3 个视图（0 + 21 + 56 = 77 行）
      ↳ 平时不显示（section.step-pane#step-4）：
      ↳ 平时不显示（button.btn-secondary#btnPrev）：
      span.footbar-note#footHint 第 1 / 4 步
        ［按钮］#btnNext 下一步
        ↳ 平时不显示（a.btn-primary#btnRun）：

## merge-params.html

```
        ［按钮］ 定时合并
        ↳ 平时不显示（div.menu#modeMenu）：内容与 index--empty.html 里的相同，从略
        ［按钮］ 导入旧参数
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认掩码显示，不会写进本机导出的配置。
      ↳ 平时不显示（div.alert#dangerTopBar）：
          div.alert-title 高危参数：已开启「同步删除」
          p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。让自动化跑起来之前，先并行对账。
      ↳ 平时不显示（div.alert#dangerTopBar2）：
          div.alert-title 高危参数：已开启「合并前清空目标表」
          p.alert-desc 「财务对账快照表」每次执行都会先被清空，连人工列一起，不可撤销。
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
          p.hint 以后新增的表，名字里带「门店日报」就会自动纳入，不用重新生成参数。
              span.row-title 华东门店日报
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
              span.row-title 华北门店日报
                ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
              span.row-title 华南门店日报
                ［下拉「全部记录（449 行）」］ 全部记录（449 行） 本月已审（77 行）
                span.row-title 其它多维表格的 3 张表
                span.row-desc 来自下面粘贴的外部文件 · 4,650 行
              span.row-title 华西门店日报
              span.gone-why 以前选过，现在已被删除或改名，不会带进这次合并。
              ［按钮］〔点击后提示：已重新选了改名后的「华西门店周报」〕 重新选表
          p.hint 每张源表可以选一个视图；不选就按全部记录。
            span.sec-aux 跨多维表格多源：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格的信息，可以粘贴到另一个文件的配置里〕 导出本表信息
            ［按钮］〔点击后提示：已展开粘贴框：把另一个多维表格导出的信息贴进来〕 粘贴其它文件的信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：只能在同一个目标多维表格里多选；写几张表，就算几次调用〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」去重更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 3 个字段 · 金额与日期 · 按「订单编号」更新 配置字段
        p.hint 点任意一张目标表的卡片，进去单独配字段映射、清空和更新索引。这次要写 2 张表，按 2 次调用计；其中任何一张正有任务在执行时，这次合并不启动。
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。适合数据量小的合并。
        ↳ 平时不显示（div#asyncHookRow）：
          label.label 异步回执地址（默认掩码）
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示或隐藏异步回执地址
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
          div.alert-title#sizeTitle 数据量提醒：预计 6,800 行 × 6 列，建议改用异步执行
          p.alert-desc#sizeDesc 超过 3,000 行。同步执行可能超过飞书自动化的 1 分钟上限；改成异步后由服务端在后台执行，完成后自动回执。
            ［按钮］#btnUseAsync 改用异步执行
      section.sec〔授权码配置〕
          label.label 多维表格授权码（PersonalBaseToken）
            span.req *
          ［按钮］ 拿不到授权码？
          ［输入框「DEMO-TOKEN-0000000000」］#tokenInput 多维表格授权码
          ［按钮］ 显示或隐藏授权码
        p.hint 仅文档所有者/管理员可在多维表格网页端生成；第一次查看「最近的执行」时还要用它验证一次，创建任务管理凭据。
      section.listBox〔执行回执消息推送配置〕
        ［按钮］〔未展开〕 飞书群机器人回执推送（可选） 仅异常时推送
        ↳ 平时不显示（div.coll-body#d6Body）：
          label.label 飞书群自定义机器人 Webhook URL
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0000」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示或隐藏 Webhook URL
          p.hint 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址。地址只随请求内容发送，不会出现在网址里。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化原生节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，那条自动化流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
      section.listBox〔高级选项〕
        ［按钮］〔未展开〕 高级选项（8 项）
        ↳ 平时不显示（div.coll-body#advBody）：
          p.hint 这些功能沿用原版的 8 项高级功能，平时不用动。
              span.label 源表字段被清空时，保留目标表原来的值
              span.check-desc 默认开启。关掉后，源表里清空的字段在目标表也跟着清空。
            ［按钮］ 源表字段被清空时，保留目标表原来的值
              span.label 源表字段为空时写入默认值
              span.check-desc 给指定字段设一个默认值，新增或更新时源表为空就写它。
            ［按钮］ 源表字段为空时写入默认值
              span.label 字段引用映射
              span.check-desc 目标表的某个字段直接取另一个源字段的值。
            ［按钮］ 字段引用映射
              span.label 不同表的字段合并到同一行
              span.check-desc 多张源表按索引字段拼成一行。和「按字段去重」不能同时开。
            ［按钮］ 不同表的字段合并到同一行
              span.label 同步删除
              span.check-desc 源表里已经删掉的记录，目标表里也整行删掉。任何一张源表读不到时，这次不会执行同步删除。开启后，页面顶部会一直显示高危提示。
            ［按钮］#syncDelSwitch 同步删除
              span.label 只合并触发的那一条记录
              span.check-desc 由表格按钮或表单提交触发，只合并触发的这一条，适合实时合并。
            ［按钮］ 只合并触发的那一条记录
              span.label 合并时按字段拆分
              span.check-desc 多值字段先按分隔符拆成多行，再写入目标表。
            ［按钮］ 合并时按字段拆分
              span.label SQL 导出
              span.check-desc 用 SQL 语句把结果导出成 CSV 文件：文件加密暂存，下载链接 24 小时内自动删除；也可以直接写进一张数据表。
            ［按钮］ SQL 导出
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "sync",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   "dedup_field": "订单编号",
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "sql_export": false
          │ }
          span#reqMode
            │ sync
          ↳ 平时不显示（span#reqHook）：
          span#reqHook
            │ "webhook_url": "••••••••••••••",
    ↳ 平时不显示（div.body#drillView）：
          div.alert-title 高危参数：已开启「同步删除」
          p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。让自动化跑起来之前，先并行对账。
        ［按钮］#btnBackMain 返回目标表列表
        span.tag 一对多单表配置
      h2.page-title#drillTitle 财务对账快照表
      p.hint 这张表的写入字段、更新索引和下面的选项只对它自己生效，不影响其它目标表。
          span.tag 1
          span 订单编号
          span.map-arrow →
          span 对账单号
          ［按钮］〔点击后提示：已移除「订单编号」映射〕 ×
          span.tag 2
          span 金额
          span.map-arrow →
          span 含税金额
          ［按钮］〔点击后提示：已移除「金额」映射〕 ×
          span.tag 3
          span 下单日期
          span.map-arrow →
          span 入账日期
          ［按钮］〔点击后提示：已移除「下单日期」映射〕 ×
        label.label 本表更新索引字段
          ［下拉「对账单号（对应去重字段「订单编号」）」］#drillIndex 对账单号（对应去重字段「订单编号」） Source Record ID
        p.hint 开着「按字段去重」时，每张目标表的更新索引默认对应去重字段；它在这张表里的列名是「对账单号」。
            div.alert-title 更新索引和去重字段不是同一个字段
            p.alert-desc 这张表没有按「订单编号」更新，同一个键值的旧行不会被覆盖，可能多出重复行。
              ［按钮］#btnDrillAlign 一键对齐为「订单编号」
      section.listBox〔本表的选项〕
            span.label 合并前清空这张表
            span.check-desc 每次执行都先删掉《财务对账快照表》里的全部行，连人工列一起，不可撤销。这张表选了更新索引字段时不能开启。
          ［按钮］#clearTblSwitch 合并前清空这张表
            span.label 同步父子记录层级
            span.check-desc 合并后保留源表的父子关系。
          ［按钮］ 同步父子记录层级
            span.label 单选 / 多选选项自动合并
            span.check-desc 各源表的选项自动并进这张表。
          ［按钮］ 单选 / 多选选项自动合并
      ［链接］→runs.html  最近的执行
        ［按钮］〔点击后提示：已复制完整的请求体 JSON（里面有授权码，不要外传）〕 复制参数 JSON
  ↳ 平时不显示（div.overlay#oldParamModal）：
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
            p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。回显后页面顶部会一直显示高危提示；不需要的话，在高级选项里关掉它。
              span.row-title 已带回
              span.row-desc 3 张源表、1 张目标表、6 个字段映射，以及 8 项高级功能里的「同步删除」
            span.tag 完整
              span.row-title 找不到源表「华西门店日报」
              span.row-desc 它已被删除或改名。回显后会标成「已失效」，重新选一张表就行，不用手改表 ID。
            span.tag 要处理
              span.row-title 暂时不支持的项
              span.row-desc 没有。遇到时会在这一行逐项列出来，不会悄悄跳过。
            span.tag 无
        ［按钮］ 取消
        ［按钮］〔点击后提示：已回显历史参数并保留高级选项〕 确认回显
  ↳ 平时不显示（div.overlay#clearTblModal）：
  div.overlay#clearTblModal
      h2.modal-title#clearTblTitle 开启「合并前清空这张表」？
            div.alert-title 每次执行都会先删掉《财务对账快照表》里的全部行，连人工列一起，此操作不可撤销
            p.alert-desc 已经删掉的行找不回来。任务中途被终止时，这张表会停在只剩一部分数据的状态。
        ［复选框·未勾］#clearTblAck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#btnClearTblConfirm 确认开启
  ↳ 平时不显示（div.overlay#adminGuideModal）：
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
      h2.modal-title#syncDelTitle 开启「同步删除」？
            div.alert-title 源表里删掉的记录，目标表会整行删除（含这一行的人工列），此操作不可撤销
            p.alert-desc 任何一张源表读不到时，这次不会执行同步删除。开启后，页面顶部会一直显示高危提示。
        ［复选框·未勾］#syncDelAck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#btnSyncDelConfirm 确认开启
  ↳ 平时不显示（div.overlay#cfgImportModal）：内容与 index.html 里的相同，从略
  ↳ 平时不显示（div.overlay#cfgExportModal）：内容与 index.html 里的相同，从略
```

### merge-params.html?tab=migrate（与默认状态不同的地方）

这个状态里没有新增或变化的行。

默认状态里有、这个状态里不再显示的行：

  ↳ 平时不显示（div.overlay#oldParamModal）：

### merge-params.html?guide=token（与默认状态不同的地方）

这个状态里没有新增或变化的行。

默认状态里有、这个状态里不再显示的行：

  ↳ 平时不显示（div.overlay#adminGuideModal）：

### merge-params.html?drill=1（与默认状态不同的地方）

这个状态里新增或变化的行：

    ↳ 平时不显示（div.body#mainView）：
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
                ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
                ［下拉「全部记录（449 行）」］ 全部记录（449 行）本月已审（77 行）
          │   "webhook_url": "••••••••••••••",
      ↳ 平时不显示（div.alert#dangerTopBarDrill）：
        ↳ 平时不显示（div.alert#drillAlignAlert）：

默认状态里有、这个状态里不再显示的行：

      ↳ 平时不显示（div.alert#dangerTopBar）：
      ↳ 平时不显示（div.alert#dangerTopBar2）：
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
                ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
                ［下拉「全部记录（449 行）」］ 全部记录（449 行） 本月已审（77 行）
        ↳ 平时不显示（div#asyncHookRow）：
        ↳ 平时不显示（div.coll-body#d6Body）：
        ↳ 平时不显示（div.coll-body#advBody）：
          ↳ 平时不显示（span#reqHook）：
    ↳ 平时不显示（div.body#drillView）：

### merge-params.html?adv=1（与默认状态不同的地方）

这个状态里新增或变化的行：

        ［按钮］〔已展开〕 高级选项（8 项）

默认状态里有、这个状态里不再显示的行：

        ［按钮］〔未展开〕 高级选项（8 项）
        ↳ 平时不显示（div.coll-body#advBody）：

### merge-params.html?d6=1（与默认状态不同的地方）

这个状态里新增或变化的行：

        ［按钮］〔已展开〕 飞书群机器人回执推送（可选） 仅异常时推送

默认状态里有、这个状态里不再显示的行：

        ［按钮］〔未展开〕 飞书群机器人回执推送（可选） 仅异常时推送
        ↳ 平时不显示（div.coll-body#d6Body）：

## merge-report.html

```
        ［按钮］ 执行报告
        ↳ 平时不显示（div.menu#modeMenu）：内容与 index--empty.html 里的相同，从略
      div.demo-bar〔原型演示：切换报告状态（不属于产品界面）〕
        span.demo-tag 原型演示
        ［按钮］ 已完成
        ［按钮］ 手动停止
        ［按钮］ 意外中断
        span.demo-note 实际打开时只会显示其中一种报告。
          div.alert-title 合并完成（耗时 18.4 秒 · 3 条记录写入失败）
          p.alert-desc 全国汇总总表原有的人工列全部保留；2 条去重字段为空的记录按 Source Record ID 写入，没有参与去重。
      ↳ 平时不显示（div.alert）：
          div.alert-title 已按你的要求停止（写完第 8 批后停下，当时在写华北门店日报）
          p.alert-desc 已写入的 1,448 行保留在目标表，还有 700 行没有写入。按相同配置重新合并不会重复新增，已写入的记录按订单编号更新。
      ↳ 平时不显示（div.alert）：
          div.alert-title 上次合并意外中断（页面在写入途中被关闭）
          p.alert-desc 已写入的 1,208 行保留在目标表，还有 940 行没有写入。直接重新合并不会重复新增，已写入的记录按订单编号更新。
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
        ↳ 平时不显示（div.stats-5）：
            span.stat-num 1,450
            span.stat-lab 读取
            span.stat-num 1,208
            span.stat-lab 新增
            span.stat-num 240
            span.stat-lab 更新
            span.stat-num 2
            span.stat-lab 跳过
            span.stat-num 0
            span.stat-lab 失败
        ↳ 平时不显示（div.stats-5）：
            span.stat-num 1,210
            span.stat-lab 读取
            span.stat-num 984
            span.stat-lab 新增
            span.stat-num 224
            span.stat-lab 更新
            span.stat-num 2
            span.stat-lab 跳过
            span.stat-num 0
            span.stat-lab 失败
      section.sec〔失败明细〕
          h2.sec-title#failTitle 失败明细（按原因分组 · 3 条）
          ［按钮］〔点击后提示：已导出失败明细 CSV（含源表、记录 ID、字段名与失败原因）〕#btnExportFail 导出明细
            ［按钮］〔已展开〕 数值格式无法解析（金额列含非数字文本） 2 条
                span 华东门店日报 · 第 48 行（金额="待确认"）
                span.mono recE48kA
                span 华北门店日报 · 第 112 行（金额="—"）
                span.mono recN112q
            ［按钮］〔已展开〕 人员字段里有当前账号看不到的成员 1 条
                span 华南门店日报 · 第 19 行（负责人含当前账号看不到的成员）
                span.mono recS019m
        ↳ 平时不显示（div.listBox#failNone）：
            span 这次没有写入失败的记录。
      section.sec〔写入时跳过的字段〕
          h2.sec-title 写入时跳过的字段（1 个）
          span.tag 已跳过
              span.err-loc 所属区域 · 单选用了引用选项
              span.tag 没有写这一列
            p.err-reason 原因：源表的「所属区域」是引用选项，目标表的普通单选接不住。
            p.err-fix 修法：想带上这一列，先把源表的选项改成普通选项，再重新合并。
        span 执行编号：
          strong.mono#runId RUN-20261214-8F3A21
        span.sec-aux#runTime 2026-12-14 17:20
        ［链接］→merge-once.html  返回再次合并
        ［链接］→merge-params.html  去生成定时合并的参数
      ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-8F3A21；求助时把它和导出的失败明细一起发到支持群〕#btnCopyRun 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
  ↳ 平时不显示（div.overlay#cfgImportModal）：内容与 index.html 里的相同，从略
  ↳ 平时不显示（div.overlay#cfgExportModal）：内容与 index.html 里的相同，从略
```

### merge-report.html?stopped=1（与默认状态不同的地方）

这个状态里新增或变化的行：

          h2.sec-title#failTitle 失败明细（0 条）
          ↳ 平时不显示（button.btn-secondary#btnExportFail）：
        ↳ 平时不显示（div.listBox#failDone）：

默认状态里有、这个状态里不再显示的行：

          h2.sec-title#failTitle 失败明细（按原因分组 · 3 条）
        ↳ 平时不显示（div.listBox#failNone）：

### merge-report.html?interrupted=1（与默认状态不同的地方）

这个状态里新增或变化的行：

          h2.sec-title#failTitle 失败明细（0 条）
          ↳ 平时不显示（button.btn-secondary#btnExportFail）：
        ↳ 平时不显示（div.listBox#failDone）：
          strong.mono#runId RUN-20261214-7C21B4
        span.sec-aux#runTime 2026-12-14 14:22
      ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-7C21B4；求助时把它和导出的失败明细一起发到支持群〕#btnCopyRun 复制执行编号

默认状态里有、这个状态里不再显示的行：

          h2.sec-title#failTitle 失败明细（按原因分组 · 3 条）
        ↳ 平时不显示（div.listBox#failNone）：
          strong.mono#runId RUN-20261214-8F3A21
        span.sec-aux#runTime 2026-12-14 17:20
      ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-8F3A21；求助时把它和导出的失败明细一起发到支持群〕#btnCopyRun 复制执行编号

## migrate.html

```
        ［按钮］ 从原版迁移
        ↳ 平时不显示（div.menu#modeMenu）：内容与 index--empty.html 里的相同，从略
        h1.page-title 把正在运行的原版合并，迁到墨格
        p.hint 旧链路目前还在跑，但随时可能停。顺序是：先并行、再对账、后切换。当前版本的全部功能都是免费的。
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
            ［链接］→split-preview--legacy.html  查看首跑确认（原型演示）
              span.row-title 授权失效
              span.row-desc 定时任务失败时，回执会写明是哪个多维表格的授权失效，以及更新入口。
            ［链接］→merge-params.html?guide=token  更新与关闭授权码的方法
      ［链接］→index.html  回首页
        ［链接］→merge-params.html?tab=migrate  导入原版参数
  ↳ 平时不显示（div.overlay#cfgImportModal）：内容与 index.html 里的相同，从略
  ↳ 平时不显示（div.overlay#cfgExportModal）：内容与 index.html 里的相同，从略
```

## runs--expired.html

```
        ［按钮］ 最近的执行
        ↳ 平时不显示（div.menu#modeMenu）：内容与 index--empty.html 里的相同，从略
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［链接］→runs.html  常规列表
          ［链接］→runs--first.html  首次验证并创建
          ［链接］→runs--multi.html  多凭据与一键重置
          span.state-link 授权失效刷新
          ［链接］→runs--offline.html  断网异常
          div.alert-title 授权码已失效，暂时不能查看和终止任务
          p.alert-desc 《门店月度台账》的授权码已被关闭或更新，今天 18:02 的定时合并因此失败。输入新的授权码重新验证后，就能继续查看和终止。
            ［链接］→merge-params.html?guide=token  如何更新授权码
      section.card
        label.label 新的授权码
          ［输入框「DEMO-TOKEN-0000000000」］#newToken 新的授权码
          ［按钮］ 显示
        ［按钮］〔点击后提示：验证通过，已重新创建任务管理凭据（90 天后到期）〕 重新验证
      section.sec〔失效前同步到的记录〕
        h2.sec-title 失效前同步到的记录（截至 18:03:12）
            span.label 定时合并 → 全国汇总总表
            span.tag 失败
          p.hint 今天 18:02 · RUN-20261214-9D1A02 · 授权码已失效。就是这一次执行让管理凭据失效的。
            span.label 定时合并 → 全国汇总总表
            span.tag 已完成
          p.hint 昨天 09:00 · RUN-20261213-2B8F71 · 新增 1,609 · 更新 534 · 失败 3
        p.hint 重新验证之前不能终止正在运行的任务；急用的话，先到飞书自动化里把对应的流程暂停。
      ［链接］→runs.html  返回
        ［按钮·不可点］〔不可点〕 终止运行中任务
  ↳ 平时不显示（div.overlay#cfgImportModal）：内容与 index.html 里的相同，从略
  ↳ 平时不显示（div.overlay#cfgExportModal）：内容与 index.html 里的相同，从略
```

## runs--first.html

```
        ［按钮］ 最近的执行
        ↳ 平时不显示（div.menu#modeMenu）：内容与 index--empty.html 里的相同，从略
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［链接］→runs.html  常规列表
          span.state-link 首次验证并创建
          ［链接］→runs--multi.html  多凭据与一键重置
          ［链接］→runs--expired.html  授权失效刷新
          ［链接］→runs--offline.html  断网异常
        ［按钮］ 演示：授权码无权时
        h1.empty-title 首次查看，需要先验证一次授权码
        p.empty-desc 验证后会为这个多维表格创建「任务管理凭据」，之后查看和终止不再需要输入。授权码只在这一次核对权限时使用，不会被保存。
      section.card
        label.label 多维表格授权码
          ［输入框「DEMO-TOKEN-0000000000」］#verifyToken 多维表格授权码
          ［按钮］ 显示
        p.hint 凭据有效期 90 天，仅保存在本机浏览器；同一多维表格最多 5 枚并存，同事可各自验证、互不顶号。
        ［按钮］〔点击后提示：授权码验权通过，已创建任务管理凭据（有效期 90 天）〕 验证并创建管理凭据
        ↳ 平时不显示（div.alert#verifyDeny）：
            div.alert-title 授权码无权访问这个多维表格，没有创建
            p.alert-desc 请确认授权码是在当前这个多维表格里生成的；拿不到的话，向文档所有者或管理员重新申请。
          div.alert-title 之前只是把原版的请求地址换了？
          p.alert-desc 那批任务不在本插件的管理范围内。请在插件里重新生成一次参数并替换，之后的执行才能在这里查看和终止。
            ［链接］→merge-params.html  重新生成参数
      span.footbar-note 任务管理凭据不写入本地配置导出。
  ↳ 平时不显示（div.overlay#cfgImportModal）：内容与 index.html 里的相同，从略
  ↳ 平时不显示（div.overlay#cfgExportModal）：内容与 index.html 里的相同，从略
```

## runs--multi.html

```
        ［按钮］ 管理凭据
        ↳ 平时不显示（div.menu#modeMenu）：内容与 index--empty.html 里的相同，从略
        ［链接］→runs.html 〔悬停提示：返回最近的执行〕 返回最近的执行
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［链接］→runs.html  常规列表
          ［链接］→runs--first.html  首次验证并创建
          span.state-link 多凭据与一键重置
          ［链接］→runs--expired.html  授权失效刷新
          ［链接］→runs--offline.html  断网异常
        h1.page-title 本多维表格的管理凭据
        p.hint 凭据只保存在各自的浏览器里；服务端只留一份校验值，拿不回凭据本身。同事离职或被降权时，在这里一键重置即可。
          div.alert-title 已达上限 5 枚
          p.alert-desc 再验证新的凭据时，最久未用的一枚会被自动淘汰。
      section.sec〔凭据列表〕
              span.row-title 本机 · •••• 3F2A
              span.row-desc 2026-12-01 创建 · 刚刚使用 · 2027-03-01 到期
            span.tag 本机
              span.row-title •••• 9C1E
              span.row-desc 2026-12-03 创建 · 今天 09:41 使用
              span.row-title •••• 77B0
              span.row-desc 2026-12-05 创建 · 昨天 17:42 使用
              span.row-title •••• A4D8
              span.row-desc 2026-12-08 创建 · 12-11 使用
              span.row-title •••• 52E6
              span.row-desc 2026-11-28 创建 · 11-29 使用 · 下次创建时淘汰
            span.tag 最久未用
      ［按钮］ 重置本表全部管理凭据
      span.footbar-note 重置后所有人都要重新验证授权码。
  ↳ 平时不显示（div.overlay#resetModal）：
  div.overlay#resetModal
      h2.modal-title#resetTitle 重置全部 5 枚管理凭据？
            div.alert-title 包括你本机的这一枚，立即全部失效
            p.alert-desc 正在运行的任务不受影响，会继续执行到结束；所有人要查看或终止任务，需要重新验证授权码。
        label.label 授权码
          ［输入框（提示：输入这个多维表格的授权码）］#resetToken 授权码
          ［按钮］ 显示或隐藏授权码
        p.hint 重置影响所有人，所以要再验证一次，确认是你本人在操作。授权码只用于这次验证，不会保存。
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#btnResetConfirm 验证授权码并重置
  ↳ 平时不显示（div.overlay#cfgImportModal）：内容与 index.html 里的相同，从略
  ↳ 平时不显示（div.overlay#cfgExportModal）：内容与 index.html 里的相同，从略
```

## runs--offline.html

```
        ［按钮］ 最近的执行
        ↳ 平时不显示（div.menu#modeMenu）：内容与 index--empty.html 里的相同，从略
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［链接］→runs.html  常规列表
          ［链接］→runs--first.html  首次验证并创建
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
  ↳ 平时不显示（div.overlay#cfgImportModal）：内容与 index.html 里的相同，从略
  ↳ 平时不显示（div.overlay#cfgExportModal）：内容与 index.html 里的相同，从略
```

## runs.html

```
        ［按钮］ 最近的执行
        ↳ 平时不显示（div.menu#modeMenu）：内容与 index--empty.html 里的相同，从略
        span.sec-aux 每 5 秒刷新 · 18:03:12
        ［按钮］〔点击后提示：已刷新，列表每 5 秒自动同步一次，悬停提示：刷新〕 刷新列表
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          span.state-link 常规列表
          ［链接］→runs--first.html  首次验证并创建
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
          p.run-meta RUN-20261212-4E7C19 · 12-12 09:00 · 当时授权码已失效（门店月度台账）；12-13 重新验证后已恢复
            span.hint 失败回执已推送到配置的群机器人
      span.footbar-note 终止后做完当前批次即停，已写入的批次保留。
        ［链接］→runs--multi.html  管理凭据
  ↳ 平时不显示（div.overlay#stopNormalModal）：
  div.overlay#stopNormalModal
      h2.modal-title#stopNormalTitle 终止这次合并？
        p 做完当前批次后停下，不再写入后续批次。
        p.hint 已写入的 3,120 行保留；目标表释放后，新任务可以立即开始。
        ［按钮］ 继续运行
        ［按钮］ 确认终止
  ↳ 平时不显示（div.overlay#stopDangerModal）：
  div.overlay#stopDangerModal
      h2.modal-title#stopDangerTitle 终止后目标表会处于残缺状态
            div.alert-title 已清空的 2,400 行不可撤销
            p.alert-desc 「季度归档表」已清空但尚未写入新数据。现在终止，目标表会停在残缺状态，直到重新执行一次合并。
        p.hint 建议：等本次执行完成后再处理；确需终止时，请随后立刻重跑一次。
        ［按钮］ 继续运行
        ［按钮］ 确认终止
  ↳ 平时不显示（div.overlay#cfgImportModal）：内容与 index.html 里的相同，从略
  ↳ 平时不显示（div.overlay#cfgExportModal）：内容与 index.html 里的相同，从略
```
