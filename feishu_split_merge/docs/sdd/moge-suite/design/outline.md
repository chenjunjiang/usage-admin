# 墨格原型文字版

> 由 `tools/dump-outline.py` 于 2026-12-17 11:40 从页面渲染结果导出，不要手改；改了页面就重新导出。
> 每个页面先是默认状态，带「?参数」的是同一页的另一个状态。〔〕里是控件的当前状态，「↳ 平时不显示」下面是收起的弹窗、菜单。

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
        ［链接］→index.html 〔悬停提示：返回选择合并方式〕 返回选择合并方式
    div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
      span.demo-tag 原型演示
        ［按钮］〔当前〕 1. 没有数据表
        ［按钮］ 2. 无编辑权限
        ［按钮］ 3. 表是空的
        ［按钮］ 4. 上次意外中断
      span.demo-note 这组标签只用于在原型里切换四类空状态；实际打开时只会显示命中的那一类。
      section.panel#panel-no-table
          h1.empty-title 还没有可以写入的目标表
          p.empty-desc 「合并一次」要有一张你能写入的目标表。先新建一张汇总表再回来；没有建表权限的话，请文档所有者开通，或者改用定时合并（需要文档所有者生成的授权码，也要有编辑自动化的权限）。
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
          p.empty-desc 选中的源表与视图合计 0 条记录，合并不会写入任何行；只要有一个视图有数据就会照常合并。你可以换选其他视图，或者先录入数据。
            ［链接］→merge-once.html  重新选择源表与视图
      ↳ 平时不显示（section.panel#panel-interrupted）：
      section.panel#panel-interrupted
          h1.empty-title 上次手动合并中途意外中断
          p.empty-desc 上一次合并（2026-12-14 14:22）因为页面被关闭而中断，已经写入的行都保留着。
              div.alert-title 已写入 1,208 / 2,150 行（停在华东门店日报）
              p.alert-desc 按「有则更新、无则新增」重新合并不会出现重复行，已写入的记录按订单编号更新；如果当时选的是「每次都新增」，重跑前要先删掉这次已写入的行。
            ［链接］→merge-once.html  按原配置重跑补齐
            ［链接］→merge-report.html?interrupted=1  查看中断报告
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## index.html

```
      section〔选择合并方式〕
        h1.intro-title 选择合并方式
        p.intro-sub 选一种方式开始；之后随时可以从顶部菜单切换
      section.primary-card〔合并一次（免授权码）〕
              span.item-title 合并一次
              span.tag 免授权码
            p.item-desc 选源表和目标表，预览后直接写入总表
          span.primary-hint 保留人工列 · 不经过我们的服务器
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## merge-once--error.html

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
              span.err-loc 全国汇总总表 · 毛利（公式列）
              span.tag 写不进去
            p.err-reason 原因：「华北门店日报」的「毛利」要写进目标表的同名列，可目标表这一列是公式列，公式列不能写入。
            p.err-fix 修法：在第 2 步取消勾选「毛利」，或把目标表的这一列改成数字字段。
      section.sec〔写入时跳过的字段〕
          h2.sec-title 写入时会跳过的字段（2 个）
          span.tag 跳过字段
              span.err-loc 华东门店日报 · 所属区域（单选用了引用选项）
              span.tag 不写这一列
            p.err-reason 原因：源表的「所属区域」是引用选项，目标表的普通单选接不住。
            p.err-fix 修法：想带上这一列，先把源表的选项改成普通选项。这一列跳过，记录的其它字段照常写入。
              ［按钮］〔点击后提示：已取消勾选「所属区域」，可以重新预检〕 跳过这个字段
              span.err-loc 华南门店日报 · 客户电话（文本 → 附件）
              span.tag 类型接不住
            p.err-reason 原因：源字段是文本，目标表的「客户电话」却是附件，文本转不成附件。
            p.err-fix 修法：把目标表的这一列改成文本字段，或在第 2 步取消勾选它。这一列跳过，记录的其它字段照常写入。
              ［按钮］〔点击后提示：已取消勾选「客户电话」，可以重新预检〕 跳过这个字段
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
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
          p.alert-desc 离开或关闭侧边栏前会先确认。即使意外中断，已经写入的行也会保留；按「有则更新、无则新增」重新合并不会重复新增。
      ↳ 平时不显示（div.alert#clearAlert）：
          div.alert-title 合并前已清空全国汇总总表（删掉 1,098 行）
          p.alert-desc 现在目标表里只有这次已经写入的行。停下或中断后要重新合并一次，数据才完整。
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
          span.stat-lab 去重略过
          span.stat-num 0
          span.stat-lab 失败
          div.alert-title 飞书暂时限制了写入速度，正在自动重试
          p.alert-desc 无需刷新页面，稍等片刻会自动继续写入第 8 批。
      ［按钮］ 停止
        ［链接］→merge-report.html 〔悬停提示：原型演示：这个按钮要等执行完成后才出现〕#btnReport 查看完成报告
  ↳ 平时不显示（div.overlay#stopModal）：
  div.overlay#stopModal
      h2.modal-title#stopTitle 确认停止本次合并？
        p 停止后，当前这一批（第 8 批）写完就停下，不再写后面的批次。停下时写入的行数会比现在显示的多。
        p.hint 已经写入目标表的 1,448 行会保留（不会撤销）；按规则跳过的 2 行没有写入。之后按相同配置重新合并不会重复新增，已写入的行按「订单编号」更新。
            div.alert-title 这次合并开了「合并前清空目标表」
            p.alert-desc 停下后目标表里只剩这次已经写入的行，要重新合并一次才完整。
        ［按钮］ 继续执行
        ［按钮］#btnStopConfirm 确认停止
```

### merge-once--loading.html?clear=1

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
          p.alert-desc 离开或关闭侧边栏前会先确认。即使意外中断，已经写入的行也会保留；按「有则更新、无则新增」重新合并不会重复新增。
          div.alert-title 合并前已清空全国汇总总表（删掉 1,098 行）
          p.alert-desc 现在目标表里只有这次已经写入的行。停下或中断后要重新合并一次，数据才完整。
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
          span.stat-num 1,448
          span.stat-lab 已新增
          span.stat-num 0
          span.stat-lab 已更新
          span.stat-num 2
          span.stat-lab 去重略过
          span.stat-num 0
          span.stat-lab 失败
          div.alert-title 飞书暂时限制了写入速度，正在自动重试
          p.alert-desc 无需刷新页面，稍等片刻会自动继续写入第 8 批。
      ［按钮］ 停止
        ［链接］→merge-report.html 〔悬停提示：原型演示：这个按钮要等执行完成后才出现〕#btnReport 查看完成报告
  ↳ 平时不显示（div.overlay#stopModal）：
  div.overlay#stopModal
      h2.modal-title#stopTitle 确认停止本次合并？
        p 停止后，当前这一批（第 8 批）写完就停下，不再写后面的批次。停下时写入的行数会比现在显示的多。
        p.hint 已经写入目标表的 1,448 行会保留（不会撤销）；按规则跳过的 2 行没有写入。之后按相同配置重新合并不会重复新增，已写入的行按「订单编号」更新。
            div.alert-title 这次合并开了「合并前清空目标表」
            p.alert-desc 停下后目标表里只剩这次已经写入的行，要重新合并一次才完整。
        ［按钮］ 继续执行
        ［按钮］#btnStopConfirm 确认停止
```

## merge-once.html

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
        span.tag 免授权码
      ［按钮］〔当前〕 1 选数据
      ［按钮］ 2 配规则
      ［按钮］ 3 预览
        span.step-dot 4
        span 执行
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
                  ［下拉「全部记录（449 行）」］ 全部记录（449 行） 本月已审（77 行）
                  ［按钮］ 上移华南门店日报
                  ［按钮·不可点］〔不可点〕 下移华南门店日报
                ［复选框·未勾］ 西南大区周报
                span.count-pill 326 行
                ［复选框·未勾］ 线上渠道订单
                span.count-pill 318 行
                ［复选框·未勾］〔点击后提示：这张表已失效，不能选。如果它只是改了名，请重新勾选改名后的那张表〕 华西门店日报
                span.tag 已失效
                span 上次选过这张表，它现在已被删除或改名。点「移除」，或者重新勾选改名后的那张表，才能继续。
                ［按钮］ 移除
          p.hint 按以上顺序合并，用箭头调整先后；每张表可以指定一个视图，只合并视图里的记录，视图里没有记录的表自动跳过、不报错。目标表自己设了排序时，显示顺序由目标表决定。
      ↳ 平时不显示（section.step-pane#step-2）：
      section.step-pane#step-2
        div.demo-bar〔原型演示：跳到另一个状态（不属于产品界面）〕
          span.demo-tag 原型演示
          ［链接］→merge-once--error.html  预检没有通过时
            span.label 目标数据表
            ［下拉「全国汇总总表（已有 1,098 行）」］ 全国汇总总表（已有 1,098 行） Q4 财务核对表（空表）
          p.hint 目标表独有的列（如「人工复核备注」）在「有则更新、无则新增」时原样保留。
            span.label 写入字段
            span.sec-aux#fieldStat 已选 6 / 9 个
            ［按钮］ 订单编号
            ［按钮］ 所属区域
            ［按钮］ 门店名称
            ［按钮］ 金额
            ［按钮］ 负责人
            ［按钮］ 下单日期
            ［按钮］ 内部草稿
            ［按钮］ 毛利
            ［按钮］ 客户电话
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
            ［按钮］ 抽样加载中
            ［按钮］ 超限拦截
            ［按钮］ 有任务在执行
            ［按钮］ 清空确认弹窗
            span.demo-note 真实产品里显示哪一种由数据量和目标表当时的状态决定；清空确认弹窗在开了「合并前清空目标表」后才会出现。
              span.stat-num 2,150
              span.stat-lab 源表读取
              span.stat-num#pvAdd 1,612
              span.stat-lab 将新增
              span.stat-num#pvUpd 534
              span.stat-lab 将更新
              span.stat-num#pvSkip 4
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
                span.label 正在抽样估算
                span.sec-aux 已读取 1,500 / 2,000 条
              ［按钮］〔点击后提示：已取消，回到上一步〕 取消
                div.alert-title 源表共 63,400 行，超过浏览器合并上限 50,000 行
                p.alert-desc 「合并一次」不能执行这次合并。请缩小源表或视图范围，分几次合并；定时合并的单次上限也是这个量级，一次同样合并不了这么多。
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
              span#sumLine 3 张源表 → 全国汇总总表，预计新增 1,612 行、更新 534 行、去重略过 4 行。
              span#sumTail 表格内容只在浏览器与多维表格之间传输，不会上传到我们的服务器。
            span.tag 源
            span 华东门店日报 · 全部记录（1,286）
            span.tag 源
            span 华北门店日报 · 全部记录（415）
            span.tag 源
            span 华南门店日报 · 全部记录（449）
            span.tag 目标
            span 全国汇总总表 · 已有 1,098 行
            span.tag 规则
            span#dedupSumText 按「订单编号」去重，重跑不会产生重复行
            span.tag 写入方式
            span 每次都新增：同一个配置重跑会出现重复行
            span.tag 清空
            span 合并前删除全国汇总总表现有的 1,098 行（连人工列一起，不可撤销）
      ↳ 平时不显示（button.btn-secondary#btnPrev）：
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 1 / 4 步
        ［按钮·不可点］〔不可点〕#btnNext 下一步
        ↳ 平时不显示（button.btn-primary#btnRun）：
        ［按钮］#btnRun 开始合并
  ↳ 平时不显示（div.overlay#clearModal）：
  div.overlay#clearModal
      h2.modal-title#clearModalTitle 清空目标表后合并
            div.alert-title 将永久删除《全国汇总总表》当前全部 1,098 行
            p.alert-desc 目标表里的人工列会随行一起删除，此操作不可撤销。
        ［复选框·未勾］#ackCheck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#confirmClearBtn 确认清空并合并
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 改用「每次都新增」？
            div.alert-title 以后每次合并都会把源表数据原样新增一遍
            p.alert-desc 不按订单编号更新，同一个配置重跑一次，目标表就会多出一批重复的行。只适合目标表每次都是空表的情况。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认使用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-once.html?step=2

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
        span.tag 免授权码
      ［按钮］ 1 选数据
      ［按钮］〔当前〕 2 配规则
      ［按钮］ 3 预览
        span.step-dot 4
        span 执行
      ↳ 平时不显示（section.step-pane#step-1）：
      section.step-pane#step-1
            h2.sec-title 源数据表与视图
            span.sec-aux#selectedStat 已选 3 张 · 共 2,150 行，另有 1 张已失效
          ［输入框（提示：搜索数据表（当前多维表格共 31 张））］ 搜索源数据表
                ［复选框·已勾］〔已选〕 华东门店日报
                span.count-pill 1,286 行
                span.sec-aux 视图
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
                  ［按钮·不可点］〔不可点〕 上移华东门店日报
                  ［按钮］ 下移华东门店日报
                ［复选框·已勾］〔已选〕 华北门店日报
                span.count-pill 415 行
                span.sec-aux 视图
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
                  ［按钮］ 上移华北门店日报
                  ［按钮］ 下移华北门店日报
                ［复选框·已勾］〔已选〕 华南门店日报
                span.count-pill 449 行
                span.sec-aux 视图
                  ［下拉「全部记录（449 行）」］ 全部记录（449 行）本月已审（77 行）
                  ［按钮］ 上移华南门店日报
                  ［按钮·不可点］〔不可点〕 下移华南门店日报
                ［复选框·未勾］ 西南大区周报
                span.count-pill 326 行
                ［复选框·未勾］ 线上渠道订单
                span.count-pill 318 行
                ［复选框·未勾］〔点击后提示：这张表已失效，不能选。如果它只是改了名，请重新勾选改名后的那张表〕 华西门店日报
                span.tag 已失效
                span 上次选过这张表，它现在已被删除或改名。点「移除」，或者重新勾选改名后的那张表，才能继续。
                ［按钮］ 移除
          p.hint 按以上顺序合并，用箭头调整先后；每张表可以指定一个视图，只合并视图里的记录，视图里没有记录的表自动跳过、不报错。目标表自己设了排序时，显示顺序由目标表决定。
      section.step-pane#step-2
        div.demo-bar〔原型演示：跳到另一个状态（不属于产品界面）〕
          span.demo-tag 原型演示
          ［链接］→merge-once--error.html  预检没有通过时
            span.label 目标数据表
            ［下拉「全国汇总总表（已有 1,098 行）」］ 全国汇总总表（已有 1,098 行） Q4 财务核对表（空表）
          p.hint 目标表独有的列（如「人工复核备注」）在「有则更新、无则新增」时原样保留。
            span.label 写入字段
            span.sec-aux#fieldStat 已选 6 / 9 个
            ［按钮］ 订单编号
            ［按钮］ 所属区域
            ［按钮］ 门店名称
            ［按钮］ 金额
            ［按钮］ 负责人
            ［按钮］ 下单日期
            ［按钮］ 内部草稿
            ［按钮］ 毛利
            ［按钮］ 客户电话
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
                ↳ 平时不显示（div.alert#alignAlert）：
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
            ［按钮］ 抽样加载中
            ［按钮］ 超限拦截
            ［按钮］ 有任务在执行
            ［按钮］ 清空确认弹窗
            span.demo-note 真实产品里显示哪一种由数据量和目标表当时的状态决定；清空确认弹窗在开了「合并前清空目标表」后才会出现。
              span.stat-num 2,150
              span.stat-lab 源表读取
              span.stat-num#pvAdd 1,612
              span.stat-lab 将新增
              span.stat-num#pvUpd 534
              span.stat-lab 将更新
              span.stat-num#pvSkip 4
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
                span.label 正在抽样估算
                span.sec-aux 已读取 1,500 / 2,000 条
              ［按钮］〔点击后提示：已取消，回到上一步〕 取消
                div.alert-title 源表共 63,400 行，超过浏览器合并上限 50,000 行
                p.alert-desc 「合并一次」不能执行这次合并。请缩小源表或视图范围，分几次合并；定时合并的单次上限也是这个量级，一次同样合并不了这么多。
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
              span#sumLine 3 张源表 → 全国汇总总表，预计新增 1,612 行、更新 534 行、去重略过 4 行。
              span#sumTail 表格内容只在浏览器与多维表格之间传输，不会上传到我们的服务器。
            span.tag 源
            span 华东门店日报 · 全部记录（1,286）
            span.tag 源
            span 华北门店日报 · 全部记录（415）
            span.tag 源
            span 华南门店日报 · 全部记录（449）
            span.tag 目标
            span 全国汇总总表 · 已有 1,098 行
            span.tag 规则
            span#dedupSumText 按「订单编号」去重，重跑不会产生重复行
            span.tag 写入方式
            span 每次都新增：同一个配置重跑会出现重复行
            span.tag 清空
            span 合并前删除全国汇总总表现有的 1,098 行（连人工列一起，不可撤销）
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 2 / 4 步
        ［按钮］#btnNext 预览
        ↳ 平时不显示（button.btn-primary#btnRun）：
        ［按钮］#btnRun 开始合并
  ↳ 平时不显示（div.overlay#clearModal）：
  div.overlay#clearModal
      h2.modal-title#clearModalTitle 清空目标表后合并
            div.alert-title 将永久删除《全国汇总总表》当前全部 1,098 行
            p.alert-desc 目标表里的人工列会随行一起删除，此操作不可撤销。
        ［复选框·未勾］#ackCheck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#confirmClearBtn 确认清空并合并
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 改用「每次都新增」？
            div.alert-title 以后每次合并都会把源表数据原样新增一遍
            p.alert-desc 不按订单编号更新，同一个配置重跑一次，目标表就会多出一批重复的行。只适合目标表每次都是空表的情况。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认使用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-once.html?step=3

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
        span.tag 免授权码
      ［按钮］ 1 选数据
      ［按钮］ 2 配规则
      ［按钮］〔当前〕 3 预览
        span.step-dot 4
        span 执行
      ↳ 平时不显示（section.step-pane#step-1）：
      section.step-pane#step-1
            h2.sec-title 源数据表与视图
            span.sec-aux#selectedStat 已选 3 张 · 共 2,150 行，另有 1 张已失效
          ［输入框（提示：搜索数据表（当前多维表格共 31 张））］ 搜索源数据表
                ［复选框·已勾］〔已选〕 华东门店日报
                span.count-pill 1,286 行
                span.sec-aux 视图
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
                  ［按钮·不可点］〔不可点〕 上移华东门店日报
                  ［按钮］ 下移华东门店日报
                ［复选框·已勾］〔已选〕 华北门店日报
                span.count-pill 415 行
                span.sec-aux 视图
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
                  ［按钮］ 上移华北门店日报
                  ［按钮］ 下移华北门店日报
                ［复选框·已勾］〔已选〕 华南门店日报
                span.count-pill 449 行
                span.sec-aux 视图
                  ［下拉「全部记录（449 行）」］ 全部记录（449 行）本月已审（77 行）
                  ［按钮］ 上移华南门店日报
                  ［按钮·不可点］〔不可点〕 下移华南门店日报
                ［复选框·未勾］ 西南大区周报
                span.count-pill 326 行
                ［复选框·未勾］ 线上渠道订单
                span.count-pill 318 行
                ［复选框·未勾］〔点击后提示：这张表已失效，不能选。如果它只是改了名，请重新勾选改名后的那张表〕 华西门店日报
                span.tag 已失效
                span 上次选过这张表，它现在已被删除或改名。点「移除」，或者重新勾选改名后的那张表，才能继续。
                ［按钮］ 移除
          p.hint 按以上顺序合并，用箭头调整先后；每张表可以指定一个视图，只合并视图里的记录，视图里没有记录的表自动跳过、不报错。目标表自己设了排序时，显示顺序由目标表决定。
      ↳ 平时不显示（section.step-pane#step-2）：
      section.step-pane#step-2
        div.demo-bar〔原型演示：跳到另一个状态（不属于产品界面）〕
          span.demo-tag 原型演示
          ［链接］→merge-once--error.html  预检没有通过时
            span.label 目标数据表
            ［下拉「全国汇总总表（已有 1,098 行）」］ 全国汇总总表（已有 1,098 行） Q4 财务核对表（空表）
          p.hint 目标表独有的列（如「人工复核备注」）在「有则更新、无则新增」时原样保留。
            span.label 写入字段
            span.sec-aux#fieldStat 已选 6 / 9 个
            ［按钮］ 订单编号
            ［按钮］ 所属区域
            ［按钮］ 门店名称
            ［按钮］ 金额
            ［按钮］ 负责人
            ［按钮］ 下单日期
            ［按钮］ 内部草稿
            ［按钮］ 毛利
            ［按钮］ 客户电话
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
      section.step-pane#step-3
            h2.sec-title 合并前预览
          div.demo-bar〔原型演示：切换预览状态（不属于产品界面）〕
            span.demo-tag 原型演示
            ［按钮］ 精确
            ［按钮］ 大表抽样
            ［按钮］ 抽样加载中
            ［按钮］ 超限拦截
            ［按钮］ 有任务在执行
            ［按钮］ 清空确认弹窗
            span.demo-note 真实产品里显示哪一种由数据量和目标表当时的状态决定；清空确认弹窗在开了「合并前清空目标表」后才会出现。
              span.stat-num 2,150
              span.stat-lab 源表读取
              span.stat-num#pvAdd 1,612
              span.stat-lab 将新增
              span.stat-num#pvUpd 534
              span.stat-lab 将更新
              span.stat-num#pvSkip 4
              span.stat-lab 去重略过
          ↳ 平时不显示（div）：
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
          ↳ 平时不显示（div）：
                span.label 正在抽样估算
                span.sec-aux 已读取 1,500 / 2,000 条
              ［按钮］〔点击后提示：已取消，回到上一步〕 取消
          ↳ 平时不显示（div）：
                div.alert-title 源表共 63,400 行，超过浏览器合并上限 50,000 行
                p.alert-desc 「合并一次」不能执行这次合并。请缩小源表或视图范围，分几次合并；定时合并的单次上限也是这个量级，一次同样合并不了这么多。
                  ［链接］→merge-once.html?step=1  缩小视图范围
          ↳ 平时不显示（div）：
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
              ↳ 平时不显示（div）：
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
              ↳ 平时不显示（div）：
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
              span#sumLine 3 张源表 → 全国汇总总表，预计新增 1,612 行、更新 534 行、去重略过 4 行。
              span#sumTail 表格内容只在浏览器与多维表格之间传输，不会上传到我们的服务器。
            span.tag 源
            span 华东门店日报 · 全部记录（1,286）
            span.tag 源
            span 华北门店日报 · 全部记录（415）
            span.tag 源
            span 华南门店日报 · 全部记录（449）
            span.tag 目标
            span 全国汇总总表 · 已有 1,098 行
            span.tag 规则
            span#dedupSumText 按「订单编号」去重，重跑不会产生重复行
            span.tag 写入方式
            span 每次都新增：同一个配置重跑会出现重复行
            span.tag 清空
            span 合并前删除全国汇总总表现有的 1,098 行（连人工列一起，不可撤销）
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 3 / 4 步
        ［按钮］#btnNext 去执行
        ↳ 平时不显示（button.btn-primary#btnRun）：
        ［按钮］#btnRun 开始合并
  ↳ 平时不显示（div.overlay#clearModal）：
  div.overlay#clearModal
      h2.modal-title#clearModalTitle 清空目标表后合并
            div.alert-title 将永久删除《全国汇总总表》当前全部 1,098 行
            p.alert-desc 目标表里的人工列会随行一起删除，此操作不可撤销。
        ［复选框·未勾］#ackCheck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#confirmClearBtn 确认清空并合并
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 改用「每次都新增」？
            div.alert-title 以后每次合并都会把源表数据原样新增一遍
            p.alert-desc 不按订单编号更新，同一个配置重跑一次，目标表就会多出一批重复的行。只适合目标表每次都是空表的情况。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认使用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-once.html?step=4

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
        span.tag 免授权码
      ［按钮］ 1 选数据
      ［按钮］ 2 配规则
      ［按钮］ 3 预览
        span.step-dot 4
        span 执行
      ↳ 平时不显示（section.step-pane#step-1）：
      section.step-pane#step-1
            h2.sec-title 源数据表与视图
            span.sec-aux#selectedStat 已选 3 张 · 共 2,150 行，另有 1 张已失效
          ［输入框（提示：搜索数据表（当前多维表格共 31 张））］ 搜索源数据表
                ［复选框·已勾］〔已选〕 华东门店日报
                span.count-pill 1,286 行
                span.sec-aux 视图
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
                  ［按钮·不可点］〔不可点〕 上移华东门店日报
                  ［按钮］ 下移华东门店日报
                ［复选框·已勾］〔已选〕 华北门店日报
                span.count-pill 415 行
                span.sec-aux 视图
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
                  ［按钮］ 上移华北门店日报
                  ［按钮］ 下移华北门店日报
                ［复选框·已勾］〔已选〕 华南门店日报
                span.count-pill 449 行
                span.sec-aux 视图
                  ［下拉「全部记录（449 行）」］ 全部记录（449 行）本月已审（77 行）
                  ［按钮］ 上移华南门店日报
                  ［按钮·不可点］〔不可点〕 下移华南门店日报
                ［复选框·未勾］ 西南大区周报
                span.count-pill 326 行
                ［复选框·未勾］ 线上渠道订单
                span.count-pill 318 行
                ［复选框·未勾］〔点击后提示：这张表已失效，不能选。如果它只是改了名，请重新勾选改名后的那张表〕 华西门店日报
                span.tag 已失效
                span 上次选过这张表，它现在已被删除或改名。点「移除」，或者重新勾选改名后的那张表，才能继续。
                ［按钮］ 移除
          p.hint 按以上顺序合并，用箭头调整先后；每张表可以指定一个视图，只合并视图里的记录，视图里没有记录的表自动跳过、不报错。目标表自己设了排序时，显示顺序由目标表决定。
      ↳ 平时不显示（section.step-pane#step-2）：
      section.step-pane#step-2
        div.demo-bar〔原型演示：跳到另一个状态（不属于产品界面）〕
          span.demo-tag 原型演示
          ［链接］→merge-once--error.html  预检没有通过时
            span.label 目标数据表
            ［下拉「全国汇总总表（已有 1,098 行）」］ 全国汇总总表（已有 1,098 行） Q4 财务核对表（空表）
          p.hint 目标表独有的列（如「人工复核备注」）在「有则更新、无则新增」时原样保留。
            span.label 写入字段
            span.sec-aux#fieldStat 已选 6 / 9 个
            ［按钮］ 订单编号
            ［按钮］ 所属区域
            ［按钮］ 门店名称
            ［按钮］ 金额
            ［按钮］ 负责人
            ［按钮］ 下单日期
            ［按钮］ 内部草稿
            ［按钮］ 毛利
            ［按钮］ 客户电话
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
            ［按钮］ 抽样加载中
            ［按钮］ 超限拦截
            ［按钮］ 有任务在执行
            ［按钮］ 清空确认弹窗
            span.demo-note 真实产品里显示哪一种由数据量和目标表当时的状态决定；清空确认弹窗在开了「合并前清空目标表」后才会出现。
              span.stat-num 2,150
              span.stat-lab 源表读取
              span.stat-num#pvAdd 1,612
              span.stat-lab 将新增
              span.stat-num#pvUpd 534
              span.stat-lab 将更新
              span.stat-num#pvSkip 4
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
                span.label 正在抽样估算
                span.sec-aux 已读取 1,500 / 2,000 条
              ［按钮］〔点击后提示：已取消，回到上一步〕 取消
                div.alert-title 源表共 63,400 行，超过浏览器合并上限 50,000 行
                p.alert-desc 「合并一次」不能执行这次合并。请缩小源表或视图范围，分几次合并；定时合并的单次上限也是这个量级，一次同样合并不了这么多。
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
      section.step-pane#step-4
            div.alert-title 配置已就绪
              span#sumLine 3 张源表 → 全国汇总总表，预计新增 1,612 行、更新 534 行、去重略过 4 行。
              span#sumTail 表格内容只在浏览器与多维表格之间传输，不会上传到我们的服务器。
            span.tag 源
            span 华东门店日报 · 全部记录（1,286）
            span.tag 源
            span 华北门店日报 · 全部记录（415）
            span.tag 源
            span 华南门店日报 · 全部记录（449）
            span.tag 目标
            span 全国汇总总表 · 已有 1,098 行
            span.tag 规则
            span#dedupSumText 按「订单编号」去重，重跑不会产生重复行
          ↳ 平时不显示（div.issue-row#alwaysNewRow）：
            span.tag 写入方式
            span 每次都新增：同一个配置重跑会出现重复行
          ↳ 平时不显示（div.issue-row#clearRowSummary）：
            span.tag 清空
            span 合并前删除全国汇总总表现有的 1,098 行（连人工列一起，不可撤销）
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 4 / 4 步
        ↳ 平时不显示（button.btn-primary#btnNext）：
        ［按钮］#btnNext
        ［按钮］#btnRun 开始合并
  ↳ 平时不显示（div.overlay#clearModal）：
  div.overlay#clearModal
      h2.modal-title#clearModalTitle 清空目标表后合并
            div.alert-title 将永久删除《全国汇总总表》当前全部 1,098 行
            p.alert-desc 目标表里的人工列会随行一起删除，此操作不可撤销。
        ［复选框·未勾］#ackCheck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#confirmClearBtn 确认清空并合并
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 改用「每次都新增」？
            div.alert-title 以后每次合并都会把源表数据原样新增一遍
            p.alert-desc 不按订单编号更新，同一个配置重跑一次，目标表就会多出一批重复的行。只适合目标表每次都是空表的情况。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认使用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-once.html?step=3&pm=loading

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
        span.tag 免授权码
      ［按钮］ 1 选数据
      ［按钮］ 2 配规则
      ［按钮］〔当前〕 3 预览
        span.step-dot 4
        span 执行
      ↳ 平时不显示（section.step-pane#step-1）：
      section.step-pane#step-1
            h2.sec-title 源数据表与视图
            span.sec-aux#selectedStat 已选 3 张 · 共 2,150 行，另有 1 张已失效
          ［输入框（提示：搜索数据表（当前多维表格共 31 张））］ 搜索源数据表
                ［复选框·已勾］〔已选〕 华东门店日报
                span.count-pill 1,286 行
                span.sec-aux 视图
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
                  ［按钮·不可点］〔不可点〕 上移华东门店日报
                  ［按钮］ 下移华东门店日报
                ［复选框·已勾］〔已选〕 华北门店日报
                span.count-pill 415 行
                span.sec-aux 视图
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
                  ［按钮］ 上移华北门店日报
                  ［按钮］ 下移华北门店日报
                ［复选框·已勾］〔已选〕 华南门店日报
                span.count-pill 449 行
                span.sec-aux 视图
                  ［下拉「全部记录（449 行）」］ 全部记录（449 行）本月已审（77 行）
                  ［按钮］ 上移华南门店日报
                  ［按钮·不可点］〔不可点〕 下移华南门店日报
                ［复选框·未勾］ 西南大区周报
                span.count-pill 326 行
                ［复选框·未勾］ 线上渠道订单
                span.count-pill 318 行
                ［复选框·未勾］〔点击后提示：这张表已失效，不能选。如果它只是改了名，请重新勾选改名后的那张表〕 华西门店日报
                span.tag 已失效
                span 上次选过这张表，它现在已被删除或改名。点「移除」，或者重新勾选改名后的那张表，才能继续。
                ［按钮］ 移除
          p.hint 按以上顺序合并，用箭头调整先后；每张表可以指定一个视图，只合并视图里的记录，视图里没有记录的表自动跳过、不报错。目标表自己设了排序时，显示顺序由目标表决定。
      ↳ 平时不显示（section.step-pane#step-2）：
      section.step-pane#step-2
        div.demo-bar〔原型演示：跳到另一个状态（不属于产品界面）〕
          span.demo-tag 原型演示
          ［链接］→merge-once--error.html  预检没有通过时
            span.label 目标数据表
            ［下拉「全国汇总总表（已有 1,098 行）」］ 全国汇总总表（已有 1,098 行） Q4 财务核对表（空表）
          p.hint 目标表独有的列（如「人工复核备注」）在「有则更新、无则新增」时原样保留。
            span.label 写入字段
            span.sec-aux#fieldStat 已选 6 / 9 个
            ［按钮］ 订单编号
            ［按钮］ 所属区域
            ［按钮］ 门店名称
            ［按钮］ 金额
            ［按钮］ 负责人
            ［按钮］ 下单日期
            ［按钮］ 内部草稿
            ［按钮］ 毛利
            ［按钮］ 客户电话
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
      section.step-pane#step-3
            h2.sec-title 合并前预览
          div.demo-bar〔原型演示：切换预览状态（不属于产品界面）〕
            span.demo-tag 原型演示
            ［按钮］ 精确
            ［按钮］ 大表抽样
            ［按钮］ 抽样加载中
            ［按钮］ 超限拦截
            ［按钮］ 有任务在执行
            ［按钮］ 清空确认弹窗
            span.demo-note 真实产品里显示哪一种由数据量和目标表当时的状态决定；清空确认弹窗在开了「合并前清空目标表」后才会出现。
          ↳ 平时不显示（div.stats）：
              span.stat-num 2,150
              span.stat-lab 源表读取
              span.stat-num#pvAdd 1,612
              span.stat-lab 将新增
              span.stat-num#pvUpd 534
              span.stat-lab 将更新
              span.stat-num#pvSkip 4
              span.stat-lab 去重略过
          ↳ 平时不显示（div）：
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
                span.label 正在抽样估算
                span.sec-aux 已读取 1,500 / 2,000 条
              ［按钮］〔点击后提示：已取消，回到上一步〕 取消
          ↳ 平时不显示（div）：
                div.alert-title 源表共 63,400 行，超过浏览器合并上限 50,000 行
                p.alert-desc 「合并一次」不能执行这次合并。请缩小源表或视图范围，分几次合并；定时合并的单次上限也是这个量级，一次同样合并不了这么多。
                  ［链接］→merge-once.html?step=1  缩小视图范围
          ↳ 平时不显示（div）：
                div.alert-title 全国汇总总表正在执行定时合并（18:02 开始）
                p.alert-desc 同一张表同时只能有一个任务写入，这次手动合并不能开始。等那个任务结束后再点「开始合并」。
                  ［链接］→runs.html  去「最近的执行」看进度
          ↳ 平时不显示（div）：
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
              span#sumLine 3 张源表 → 全国汇总总表，预计新增 1,612 行、更新 534 行、去重略过 4 行。
              span#sumTail 表格内容只在浏览器与多维表格之间传输，不会上传到我们的服务器。
            span.tag 源
            span 华东门店日报 · 全部记录（1,286）
            span.tag 源
            span 华北门店日报 · 全部记录（415）
            span.tag 源
            span 华南门店日报 · 全部记录（449）
            span.tag 目标
            span 全国汇总总表 · 已有 1,098 行
            span.tag 规则
            span#dedupSumText 按「订单编号」去重，重跑不会产生重复行
            span.tag 写入方式
            span 每次都新增：同一个配置重跑会出现重复行
            span.tag 清空
            span 合并前删除全国汇总总表现有的 1,098 行（连人工列一起，不可撤销）
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 3 / 4 步
        ［按钮·不可点］〔不可点〕#btnNext 去执行
        ↳ 平时不显示（button.btn-primary#btnRun）：
        ［按钮］#btnRun 开始合并
  ↳ 平时不显示（div.overlay#clearModal）：
  div.overlay#clearModal
      h2.modal-title#clearModalTitle 清空目标表后合并
            div.alert-title 将永久删除《全国汇总总表》当前全部 1,098 行
            p.alert-desc 目标表里的人工列会随行一起删除，此操作不可撤销。
        ［复选框·未勾］#ackCheck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#confirmClearBtn 确认清空并合并
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 改用「每次都新增」？
            div.alert-title 以后每次合并都会把源表数据原样新增一遍
            p.alert-desc 不按订单编号更新，同一个配置重跑一次，目标表就会多出一批重复的行。只适合目标表每次都是空表的情况。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认使用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-once.html?step=4&write=new&clear=1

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
        span.tag 免授权码
      ［按钮］ 1 选数据
      ［按钮］ 2 配规则
      ［按钮］ 3 预览
        span.step-dot 4
        span 执行
      ↳ 平时不显示（section.step-pane#step-1）：
      section.step-pane#step-1
            h2.sec-title 源数据表与视图
            span.sec-aux#selectedStat 已选 3 张 · 共 2,150 行，另有 1 张已失效
          ［输入框（提示：搜索数据表（当前多维表格共 31 张））］ 搜索源数据表
                ［复选框·已勾］〔已选〕 华东门店日报
                span.count-pill 1,286 行
                span.sec-aux 视图
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
                  ［按钮·不可点］〔不可点〕 上移华东门店日报
                  ［按钮］ 下移华东门店日报
                ［复选框·已勾］〔已选〕 华北门店日报
                span.count-pill 415 行
                span.sec-aux 视图
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
                  ［按钮］ 上移华北门店日报
                  ［按钮］ 下移华北门店日报
                ［复选框·已勾］〔已选〕 华南门店日报
                span.count-pill 449 行
                span.sec-aux 视图
                  ［下拉「全部记录（449 行）」］ 全部记录（449 行）本月已审（77 行）
                  ［按钮］ 上移华南门店日报
                  ［按钮·不可点］〔不可点〕 下移华南门店日报
                ［复选框·未勾］ 西南大区周报
                span.count-pill 326 行
                ［复选框·未勾］ 线上渠道订单
                span.count-pill 318 行
                ［复选框·未勾］〔点击后提示：这张表已失效，不能选。如果它只是改了名，请重新勾选改名后的那张表〕 华西门店日报
                span.tag 已失效
                span 上次选过这张表，它现在已被删除或改名。点「移除」，或者重新勾选改名后的那张表，才能继续。
                ［按钮］ 移除
          p.hint 按以上顺序合并，用箭头调整先后；每张表可以指定一个视图，只合并视图里的记录，视图里没有记录的表自动跳过、不报错。目标表自己设了排序时，显示顺序由目标表决定。
      ↳ 平时不显示（section.step-pane#step-2）：
      section.step-pane#step-2
        div.demo-bar〔原型演示：跳到另一个状态（不属于产品界面）〕
          span.demo-tag 原型演示
          ［链接］→merge-once--error.html  预检没有通过时
            span.label 目标数据表
            ［下拉「全国汇总总表（已有 1,098 行）」］ 全国汇总总表（已有 1,098 行） Q4 财务核对表（空表）
          p.hint 目标表独有的列（如「人工复核备注」）在「有则更新、无则新增」时原样保留。
            span.label 写入字段
            span.sec-aux#fieldStat 已选 6 / 9 个
            ［按钮］ 订单编号
            ［按钮］ 所属区域
            ［按钮］ 门店名称
            ［按钮］ 金额
            ［按钮］ 负责人
            ［按钮］ 下单日期
            ［按钮］ 内部草稿
            ［按钮］ 毛利
            ［按钮］ 客户电话
          p.hint 同名同类型的字段自动配对；「下单日期」在华南门店日报里是公式，结果是日期，会自动转换后写入。
          h2.sec-title 更新规则
                div.label 按字段去重
                span.check-desc 同一键值在源数据里出现多次时，只保留读取顺序靠后的一条（手动合并拿不到修改时间）。
              ［按钮］#dedupSwitch 按字段去重
                div.label 去重依据字段
                  ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
                span.check-desc 可用类型：文本、公式、自动编号、数字、单选、电话、邮箱。去重字段为空的记录不参与去重，按 Source Record ID 更新。
                div.label 更新索引字段
                  ［下拉「Source Record ID」］#indexField 订单编号 门店名称 Source Record ID
                span.check-desc#indexDesc 没有开启去重时，默认按 Source Record ID 更新。
                    div.alert-title 去重依据与更新索引不是同一字段
                    p.alert-desc 目标表没有按去重依据更新，同一键值的旧行不会被覆盖，可能新增重复行。
                      ［按钮］#btnAlign 一键对齐为「订单编号」
                div.label 写入方式
                    span 有则更新、无则新增（默认）
                    span 每次都新增
                span.check-desc#alwaysNewDesc 「每次都新增」重复运行会产生重复数据，需单独确认。
                div.label 单选 / 多选选项自动合并
                span.check-desc 各分表的选项自动并入目标表。
              ［按钮］ 单选多选选项自动合并
                div.label 同步父子记录层级
                span.check-desc 合并后保留父子关系，复用或新建 Source Parent ID。
              ［按钮］ 同步父子记录层级
                div.label 合并前清空目标表
                span.check-desc#clearDesc 会先删除《全国汇总总表》现有的 1,098 行（连「人工复核备注」这些人工列一起），执行前还要再确认一次，不可撤销。
              ［按钮］#clearSwitch 合并前清空目标表
      ↳ 平时不显示（section.step-pane#step-3）：
      section.step-pane#step-3
            h2.sec-title 合并前预览
          div.demo-bar〔原型演示：切换预览状态（不属于产品界面）〕
            span.demo-tag 原型演示
            ［按钮］ 精确
            ［按钮］ 大表抽样
            ［按钮］ 抽样加载中
            ［按钮］ 超限拦截
            ［按钮］ 有任务在执行
            ［按钮］ 清空确认弹窗
            span.demo-note 真实产品里显示哪一种由数据量和目标表当时的状态决定；清空确认弹窗在开了「合并前清空目标表」后才会出现。
              span.stat-num 2,150
              span.stat-lab 源表读取
              span.stat-num#pvAdd 2,150
              span.stat-lab 将新增
              span.stat-num#pvUpd 0
              span.stat-lab 将更新
              span.stat-num#pvSkip 0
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
                span.label 正在抽样估算
                span.sec-aux 已读取 1,500 / 2,000 条
              ［按钮］〔点击后提示：已取消，回到上一步〕 取消
                div.alert-title 源表共 63,400 行，超过浏览器合并上限 50,000 行
                p.alert-desc 「合并一次」不能执行这次合并。请缩小源表或视图范围，分几次合并；定时合并的单次上限也是这个量级，一次同样合并不了这么多。
                  ［链接］→merge-once.html?step=1  缩小视图范围
                div.alert-title 全国汇总总表正在执行定时合并（18:02 开始）
                p.alert-desc 同一张表同时只能有一个任务写入，这次手动合并不能开始。等那个任务结束后再点「开始合并」。
                  ［链接］→runs.html  去「最近的执行」看进度
                span.label 样例对比
                  span.tag 预检通过
                div.seg〔样例类型〕
                  ［按钮］ 将更新
                  ［按钮］〔当前〕 将新增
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
      section.step-pane#step-4
            div.alert-title 配置已就绪
              span#sumLine 3 张源表 → 全国汇总总表，预计新增 2,150 行。
              span#sumTail 表格内容只在浏览器与多维表格之间传输，不会上传到我们的服务器。
            span.tag 源
            span 华东门店日报 · 全部记录（1,286）
            span.tag 源
            span 华北门店日报 · 全部记录（415）
            span.tag 源
            span 华南门店日报 · 全部记录（449）
            span.tag 目标
            span 全国汇总总表 · 已有 1,098 行
          ↳ 平时不显示（div.issue-row#dedupRowSummary）：
            span.tag 规则
            span#dedupSumText 按 Source Record ID 更新，重跑不会产生重复行
            span.tag 写入方式
            span 每次都新增：同一个配置重跑会出现重复行
            span.tag 清空
            span 合并前删除全国汇总总表现有的 1,098 行（连人工列一起，不可撤销）
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 4 / 4 步
        ↳ 平时不显示（button.btn-primary#btnNext）：
        ［按钮］#btnNext
        ［按钮］#btnRun 开始合并
  ↳ 平时不显示（div.overlay#clearModal）：
  div.overlay#clearModal
      h2.modal-title#clearModalTitle 清空目标表后合并
            div.alert-title 将永久删除《全国汇总总表》当前全部 1,098 行
            p.alert-desc 目标表里的人工列会随行一起删除，此操作不可撤销。
        ［复选框·未勾］#ackCheck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#confirmClearBtn 确认清空并合并
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 改用「每次都新增」？
            div.alert-title 以后每次合并都会把源表数据原样新增一遍
            p.alert-desc 不按订单编号更新，同一个配置重跑一次，目标表就会多出一批重复的行。只适合目标表每次都是空表的情况。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认使用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-once.html?step=3&pm=blocked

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
        span.tag 免授权码
      ［按钮］ 1 选数据
      ［按钮］ 2 配规则
      ［按钮］〔当前〕 3 预览
        span.step-dot 4
        span 执行
      ↳ 平时不显示（section.step-pane#step-1）：
      section.step-pane#step-1
            h2.sec-title 源数据表与视图
            span.sec-aux#selectedStat 已选 3 张 · 共 2,150 行，另有 1 张已失效
          ［输入框（提示：搜索数据表（当前多维表格共 31 张））］ 搜索源数据表
                ［复选框·已勾］〔已选〕 华东门店日报
                span.count-pill 1,286 行
                span.sec-aux 视图
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
                  ［按钮·不可点］〔不可点〕 上移华东门店日报
                  ［按钮］ 下移华东门店日报
                ［复选框·已勾］〔已选〕 华北门店日报
                span.count-pill 415 行
                span.sec-aux 视图
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
                  ［按钮］ 上移华北门店日报
                  ［按钮］ 下移华北门店日报
                ［复选框·已勾］〔已选〕 华南门店日报
                span.count-pill 449 行
                span.sec-aux 视图
                  ［下拉「全部记录（449 行）」］ 全部记录（449 行）本月已审（77 行）
                  ［按钮］ 上移华南门店日报
                  ［按钮·不可点］〔不可点〕 下移华南门店日报
                ［复选框·未勾］ 西南大区周报
                span.count-pill 326 行
                ［复选框·未勾］ 线上渠道订单
                span.count-pill 318 行
                ［复选框·未勾］〔点击后提示：这张表已失效，不能选。如果它只是改了名，请重新勾选改名后的那张表〕 华西门店日报
                span.tag 已失效
                span 上次选过这张表，它现在已被删除或改名。点「移除」，或者重新勾选改名后的那张表，才能继续。
                ［按钮］ 移除
          p.hint 按以上顺序合并，用箭头调整先后；每张表可以指定一个视图，只合并视图里的记录，视图里没有记录的表自动跳过、不报错。目标表自己设了排序时，显示顺序由目标表决定。
      ↳ 平时不显示（section.step-pane#step-2）：
      section.step-pane#step-2
        div.demo-bar〔原型演示：跳到另一个状态（不属于产品界面）〕
          span.demo-tag 原型演示
          ［链接］→merge-once--error.html  预检没有通过时
            span.label 目标数据表
            ［下拉「全国汇总总表（已有 1,098 行）」］ 全国汇总总表（已有 1,098 行） Q4 财务核对表（空表）
          p.hint 目标表独有的列（如「人工复核备注」）在「有则更新、无则新增」时原样保留。
            span.label 写入字段
            span.sec-aux#fieldStat 已选 6 / 9 个
            ［按钮］ 订单编号
            ［按钮］ 所属区域
            ［按钮］ 门店名称
            ［按钮］ 金额
            ［按钮］ 负责人
            ［按钮］ 下单日期
            ［按钮］ 内部草稿
            ［按钮］ 毛利
            ［按钮］ 客户电话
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
      section.step-pane#step-3
            h2.sec-title 合并前预览
          div.demo-bar〔原型演示：切换预览状态（不属于产品界面）〕
            span.demo-tag 原型演示
            ［按钮］ 精确
            ［按钮］ 大表抽样
            ［按钮］ 抽样加载中
            ［按钮］ 超限拦截
            ［按钮］ 有任务在执行
            ［按钮］ 清空确认弹窗
            span.demo-note 真实产品里显示哪一种由数据量和目标表当时的状态决定；清空确认弹窗在开了「合并前清空目标表」后才会出现。
          ↳ 平时不显示（div.stats）：
              span.stat-num 2,150
              span.stat-lab 源表读取
              span.stat-num#pvAdd 1,612
              span.stat-lab 将新增
              span.stat-num#pvUpd 534
              span.stat-lab 将更新
              span.stat-num#pvSkip 4
              span.stat-lab 去重略过
          ↳ 平时不显示（div）：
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
          ↳ 平时不显示（div）：
                span.label 正在抽样估算
                span.sec-aux 已读取 1,500 / 2,000 条
              ［按钮］〔点击后提示：已取消，回到上一步〕 取消
                div.alert-title 源表共 63,400 行，超过浏览器合并上限 50,000 行
                p.alert-desc 「合并一次」不能执行这次合并。请缩小源表或视图范围，分几次合并；定时合并的单次上限也是这个量级，一次同样合并不了这么多。
                  ［链接］→merge-once.html?step=1  缩小视图范围
          ↳ 平时不显示（div）：
                div.alert-title 全国汇总总表正在执行定时合并（18:02 开始）
                p.alert-desc 同一张表同时只能有一个任务写入，这次手动合并不能开始。等那个任务结束后再点「开始合并」。
                  ［链接］→runs.html  去「最近的执行」看进度
          ↳ 平时不显示（div）：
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
              span#sumLine 3 张源表 → 全国汇总总表，预计新增 1,612 行、更新 534 行、去重略过 4 行。
              span#sumTail 表格内容只在浏览器与多维表格之间传输，不会上传到我们的服务器。
            span.tag 源
            span 华东门店日报 · 全部记录（1,286）
            span.tag 源
            span 华北门店日报 · 全部记录（415）
            span.tag 源
            span 华南门店日报 · 全部记录（449）
            span.tag 目标
            span 全国汇总总表 · 已有 1,098 行
            span.tag 规则
            span#dedupSumText 按「订单编号」去重，重跑不会产生重复行
            span.tag 写入方式
            span 每次都新增：同一个配置重跑会出现重复行
            span.tag 清空
            span 合并前删除全国汇总总表现有的 1,098 行（连人工列一起，不可撤销）
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 3 / 4 步
        ［按钮·不可点］〔不可点〕#btnNext 去执行
        ↳ 平时不显示（button.btn-primary#btnRun）：
        ［按钮］#btnRun 开始合并
  ↳ 平时不显示（div.overlay#clearModal）：
  div.overlay#clearModal
      h2.modal-title#clearModalTitle 清空目标表后合并
            div.alert-title 将永久删除《全国汇总总表》当前全部 1,098 行
            p.alert-desc 目标表里的人工列会随行一起删除，此操作不可撤销。
        ［复选框·未勾］#ackCheck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#confirmClearBtn 确认清空并合并
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 改用「每次都新增」？
            div.alert-title 以后每次合并都会把源表数据原样新增一遍
            p.alert-desc 不按订单编号更新，同一个配置重跑一次，目标表就会多出一批重复的行。只适合目标表每次都是空表的情况。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认使用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-once.html?step=3&pm=sample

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
        span.tag 免授权码
      ［按钮］ 1 选数据
      ［按钮］ 2 配规则
      ［按钮］〔当前〕 3 预览
        span.step-dot 4
        span 执行
      ↳ 平时不显示（section.step-pane#step-1）：
      section.step-pane#step-1
            h2.sec-title 源数据表与视图
            span.sec-aux#selectedStat 已选 3 张 · 共 2,150 行，另有 1 张已失效
          ［输入框（提示：搜索数据表（当前多维表格共 31 张））］ 搜索源数据表
                ［复选框·已勾］〔已选〕 华东门店日报
                span.count-pill 1,286 行
                span.sec-aux 视图
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
                  ［按钮·不可点］〔不可点〕 上移华东门店日报
                  ［按钮］ 下移华东门店日报
                ［复选框·已勾］〔已选〕 华北门店日报
                span.count-pill 415 行
                span.sec-aux 视图
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
                  ［按钮］ 上移华北门店日报
                  ［按钮］ 下移华北门店日报
                ［复选框·已勾］〔已选〕 华南门店日报
                span.count-pill 449 行
                span.sec-aux 视图
                  ［下拉「全部记录（449 行）」］ 全部记录（449 行）本月已审（77 行）
                  ［按钮］ 上移华南门店日报
                  ［按钮·不可点］〔不可点〕 下移华南门店日报
                ［复选框·未勾］ 西南大区周报
                span.count-pill 326 行
                ［复选框·未勾］ 线上渠道订单
                span.count-pill 318 行
                ［复选框·未勾］〔点击后提示：这张表已失效，不能选。如果它只是改了名，请重新勾选改名后的那张表〕 华西门店日报
                span.tag 已失效
                span 上次选过这张表，它现在已被删除或改名。点「移除」，或者重新勾选改名后的那张表，才能继续。
                ［按钮］ 移除
          p.hint 按以上顺序合并，用箭头调整先后；每张表可以指定一个视图，只合并视图里的记录，视图里没有记录的表自动跳过、不报错。目标表自己设了排序时，显示顺序由目标表决定。
      ↳ 平时不显示（section.step-pane#step-2）：
      section.step-pane#step-2
        div.demo-bar〔原型演示：跳到另一个状态（不属于产品界面）〕
          span.demo-tag 原型演示
          ［链接］→merge-once--error.html  预检没有通过时
            span.label 目标数据表
            ［下拉「全国汇总总表（已有 1,098 行）」］ 全国汇总总表（已有 1,098 行） Q4 财务核对表（空表）
          p.hint 目标表独有的列（如「人工复核备注」）在「有则更新、无则新增」时原样保留。
            span.label 写入字段
            span.sec-aux#fieldStat 已选 6 / 9 个
            ［按钮］ 订单编号
            ［按钮］ 所属区域
            ［按钮］ 门店名称
            ［按钮］ 金额
            ［按钮］ 负责人
            ［按钮］ 下单日期
            ［按钮］ 内部草稿
            ［按钮］ 毛利
            ［按钮］ 客户电话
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
      section.step-pane#step-3
            h2.sec-title 合并前预览
          div.demo-bar〔原型演示：切换预览状态（不属于产品界面）〕
            span.demo-tag 原型演示
            ［按钮］ 精确
            ［按钮］ 大表抽样
            ［按钮］ 抽样加载中
            ［按钮］ 超限拦截
            ［按钮］ 有任务在执行
            ［按钮］ 清空确认弹窗
            span.demo-note 真实产品里显示哪一种由数据量和目标表当时的状态决定；清空确认弹窗在开了「合并前清空目标表」后才会出现。
          ↳ 平时不显示（div.stats）：
              span.stat-num 2,150
              span.stat-lab 源表读取
              span.stat-num#pvAdd 1,612
              span.stat-lab 将新增
              span.stat-num#pvUpd 534
              span.stat-lab 将更新
              span.stat-num#pvSkip 4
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
          ↳ 平时不显示（div）：
                span.label 正在抽样估算
                span.sec-aux 已读取 1,500 / 2,000 条
              ［按钮］〔点击后提示：已取消，回到上一步〕 取消
          ↳ 平时不显示（div）：
                div.alert-title 源表共 63,400 行，超过浏览器合并上限 50,000 行
                p.alert-desc 「合并一次」不能执行这次合并。请缩小源表或视图范围，分几次合并；定时合并的单次上限也是这个量级，一次同样合并不了这么多。
                  ［链接］→merge-once.html?step=1  缩小视图范围
          ↳ 平时不显示（div）：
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
              ↳ 平时不显示（div）：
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
              ↳ 平时不显示（div）：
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
              span#sumLine 3 张源表 → 全国汇总总表，预计新增 1,612 行、更新 534 行、去重略过 4 行。
              span#sumTail 表格内容只在浏览器与多维表格之间传输，不会上传到我们的服务器。
            span.tag 源
            span 华东门店日报 · 全部记录（1,286）
            span.tag 源
            span 华北门店日报 · 全部记录（415）
            span.tag 源
            span 华南门店日报 · 全部记录（449）
            span.tag 目标
            span 全国汇总总表 · 已有 1,098 行
            span.tag 规则
            span#dedupSumText 按「订单编号」去重，重跑不会产生重复行
            span.tag 写入方式
            span 每次都新增：同一个配置重跑会出现重复行
            span.tag 清空
            span 合并前删除全国汇总总表现有的 1,098 行（连人工列一起，不可撤销）
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 3 / 4 步
        ［按钮］#btnNext 去执行
        ↳ 平时不显示（button.btn-primary#btnRun）：
        ［按钮］#btnRun 开始合并
  ↳ 平时不显示（div.overlay#clearModal）：
  div.overlay#clearModal
      h2.modal-title#clearModalTitle 清空目标表后合并
            div.alert-title 将永久删除《全国汇总总表》当前全部 1,098 行
            p.alert-desc 目标表里的人工列会随行一起删除，此操作不可撤销。
        ［复选框·未勾］#ackCheck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#confirmClearBtn 确认清空并合并
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 改用「每次都新增」？
            div.alert-title 以后每次合并都会把源表数据原样新增一遍
            p.alert-desc 不按订单编号更新，同一个配置重跑一次，目标表就会多出一批重复的行。只适合目标表每次都是空表的情况。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认使用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-once.html?step=3&pm=busy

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
        span.tag 免授权码
      ［按钮］ 1 选数据
      ［按钮］ 2 配规则
      ［按钮］〔当前〕 3 预览
        span.step-dot 4
        span 执行
      ↳ 平时不显示（section.step-pane#step-1）：
      section.step-pane#step-1
            h2.sec-title 源数据表与视图
            span.sec-aux#selectedStat 已选 3 张 · 共 2,150 行，另有 1 张已失效
          ［输入框（提示：搜索数据表（当前多维表格共 31 张））］ 搜索源数据表
                ［复选框·已勾］〔已选〕 华东门店日报
                span.count-pill 1,286 行
                span.sec-aux 视图
                  ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
                  ［按钮·不可点］〔不可点〕 上移华东门店日报
                  ［按钮］ 下移华东门店日报
                ［复选框·已勾］〔已选〕 华北门店日报
                span.count-pill 415 行
                span.sec-aux 视图
                  ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
                  ［按钮］ 上移华北门店日报
                  ［按钮］ 下移华北门店日报
                ［复选框·已勾］〔已选〕 华南门店日报
                span.count-pill 449 行
                span.sec-aux 视图
                  ［下拉「全部记录（449 行）」］ 全部记录（449 行）本月已审（77 行）
                  ［按钮］ 上移华南门店日报
                  ［按钮·不可点］〔不可点〕 下移华南门店日报
                ［复选框·未勾］ 西南大区周报
                span.count-pill 326 行
                ［复选框·未勾］ 线上渠道订单
                span.count-pill 318 行
                ［复选框·未勾］〔点击后提示：这张表已失效，不能选。如果它只是改了名，请重新勾选改名后的那张表〕 华西门店日报
                span.tag 已失效
                span 上次选过这张表，它现在已被删除或改名。点「移除」，或者重新勾选改名后的那张表，才能继续。
                ［按钮］ 移除
          p.hint 按以上顺序合并，用箭头调整先后；每张表可以指定一个视图，只合并视图里的记录，视图里没有记录的表自动跳过、不报错。目标表自己设了排序时，显示顺序由目标表决定。
      ↳ 平时不显示（section.step-pane#step-2）：
      section.step-pane#step-2
        div.demo-bar〔原型演示：跳到另一个状态（不属于产品界面）〕
          span.demo-tag 原型演示
          ［链接］→merge-once--error.html  预检没有通过时
            span.label 目标数据表
            ［下拉「全国汇总总表（已有 1,098 行）」］ 全国汇总总表（已有 1,098 行） Q4 财务核对表（空表）
          p.hint 目标表独有的列（如「人工复核备注」）在「有则更新、无则新增」时原样保留。
            span.label 写入字段
            span.sec-aux#fieldStat 已选 6 / 9 个
            ［按钮］ 订单编号
            ［按钮］ 所属区域
            ［按钮］ 门店名称
            ［按钮］ 金额
            ［按钮］ 负责人
            ［按钮］ 下单日期
            ［按钮］ 内部草稿
            ［按钮］ 毛利
            ［按钮］ 客户电话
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
      section.step-pane#step-3
            h2.sec-title 合并前预览
          div.demo-bar〔原型演示：切换预览状态（不属于产品界面）〕
            span.demo-tag 原型演示
            ［按钮］ 精确
            ［按钮］ 大表抽样
            ［按钮］ 抽样加载中
            ［按钮］ 超限拦截
            ［按钮］ 有任务在执行
            ［按钮］ 清空确认弹窗
            span.demo-note 真实产品里显示哪一种由数据量和目标表当时的状态决定；清空确认弹窗在开了「合并前清空目标表」后才会出现。
          ↳ 平时不显示（div.stats）：
              span.stat-num 2,150
              span.stat-lab 源表读取
              span.stat-num#pvAdd 1,612
              span.stat-lab 将新增
              span.stat-num#pvUpd 534
              span.stat-lab 将更新
              span.stat-num#pvSkip 4
              span.stat-lab 去重略过
          ↳ 平时不显示（div）：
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
          ↳ 平时不显示（div）：
                span.label 正在抽样估算
                span.sec-aux 已读取 1,500 / 2,000 条
              ［按钮］〔点击后提示：已取消，回到上一步〕 取消
          ↳ 平时不显示（div）：
                div.alert-title 源表共 63,400 行，超过浏览器合并上限 50,000 行
                p.alert-desc 「合并一次」不能执行这次合并。请缩小源表或视图范围，分几次合并；定时合并的单次上限也是这个量级，一次同样合并不了这么多。
                  ［链接］→merge-once.html?step=1  缩小视图范围
                div.alert-title 全国汇总总表正在执行定时合并（18:02 开始）
                p.alert-desc 同一张表同时只能有一个任务写入，这次手动合并不能开始。等那个任务结束后再点「开始合并」。
                  ［链接］→runs.html  去「最近的执行」看进度
          ↳ 平时不显示（div）：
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
              span#sumLine 3 张源表 → 全国汇总总表，预计新增 1,612 行、更新 534 行、去重略过 4 行。
              span#sumTail 表格内容只在浏览器与多维表格之间传输，不会上传到我们的服务器。
            span.tag 源
            span 华东门店日报 · 全部记录（1,286）
            span.tag 源
            span 华北门店日报 · 全部记录（415）
            span.tag 源
            span 华南门店日报 · 全部记录（449）
            span.tag 目标
            span 全国汇总总表 · 已有 1,098 行
            span.tag 规则
            span#dedupSumText 按「订单编号」去重，重跑不会产生重复行
            span.tag 写入方式
            span 每次都新增：同一个配置重跑会出现重复行
            span.tag 清空
            span 合并前删除全国汇总总表现有的 1,098 行（连人工列一起，不可撤销）
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 3 / 4 步
        ［按钮·不可点］〔不可点〕#btnNext 去执行
        ↳ 平时不显示（button.btn-primary#btnRun）：
        ［按钮］#btnRun 开始合并
  ↳ 平时不显示（div.overlay#clearModal）：
  div.overlay#clearModal
      h2.modal-title#clearModalTitle 清空目标表后合并
            div.alert-title 将永久删除《全国汇总总表》当前全部 1,098 行
            p.alert-desc 目标表里的人工列会随行一起删除，此操作不可撤销。
        ［复选框·未勾］#ackCheck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#confirmClearBtn 确认清空并合并
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 改用「每次都新增」？
            div.alert-title 以后每次合并都会把源表数据原样新增一遍
            p.alert-desc 不按订单编号更新，同一个配置重跑一次，目标表就会多出一批重复的行。只适合目标表每次都是空表的情况。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认使用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## merge-params.html

```
        ［按钮］ 定时合并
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
        ［按钮］ 导入原版参数
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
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
          label.label 自动纳入的表用的视图名（可不填）
          ［输入框「本月已审」］
          p.hint 多个视图名用逗号分开。自动纳入的表按先后顺序，取它里面找得到的第一个；都找不到就合并整张表，回执里写明每张表用的是哪个视图。
              span.row-title 华东门店日报
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
              span.row-title 华北门店日报
                ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
              span.row-title 华南门店日报
                ［下拉「全部记录（449 行）」］ 全部记录（449 行） 本月已审（77 行）
                span.row-title 其它多维表格的 3 张表
                span.row-desc 来自下面粘贴的外部文件 · 4,650 行
              span.row-title 华西门店日报
              span.gone-why 以前选过，现在已被删除或改名。处理之后才能复制参数。
              ［按钮］〔点击后提示：已重新选了改名后的「华西门店周报」〕#btnReselectGone 重新选表
          p.hint 每张源表可以选一个视图；不选就按全部记录。
            span.sec-aux 来自其它多维表格的源表：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格的信息，可以粘贴到另一个文件的配置里〕 导出本表信息
            ［按钮］〔点击后提示：已展开粘贴框：把另一个多维表格导出的信息贴进来〕 粘贴其它文件的信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：只能在同一个目标多维表格里多选；写几张表，就算几次调用〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」去重更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 3 个字段 · 金额与日期 · 按「订单编号」去重更新 配置字段
        p.hint 点任意一张目标表的卡片，进去单独配字段映射、清空和更新索引。这次要写 2 张表，按 2 次调用计；其中任何一张正有任务在执行时，这次合并不启动。
        ↳ 平时不显示（div.alert#limitAlert）：
            div.alert-title 快到调用上限：今天这个多维表格的长任务已用 8 次，上限 10 次
            p.alert-desc 这次执行再占 1 次。到了上限，新的请求会被拒绝，回执里会写明原因；每小时的长任务也不超过 4 次。
      section.sec〔更新规则〕
          h2.sec-title 更新规则
          span.sec-aux 对两张目标表都生效
              span.label 按字段去重
              span.check-desc 源数据里同一个键值出现多次时，只保留读取顺序靠后的一条。
            ［按钮］#dedupSwitch 按字段去重
              span.label 去重依据字段
                ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
              span.check-desc 开着时，每张目标表的更新索引默认对应这个字段；和高级选项里的「不同表的字段合并到同一行」不能同时开。
        p.hint 写入方式是每张目标表自己的选项，点上面的卡片进去选：选了更新索引字段，就是有则更新、无则新增；选「不按索引更新」，就是每次都新增。
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。适合数据量小的合并。
        ↳ 平时不显示（div#asyncHookRow）：
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示或隐藏异步回执地址
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
              div.alert-title 这个地址没有通过校验
              p.alert-desc 只接受飞书自动化里「Webhook 触发」的地址（HTTPS）。检查是不是复制全了，或者用错了别的网址。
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
              div.alert-title 这个机器人地址没有通过校验
              p.alert-desc 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址，而且必须是 HTTPS、路径以 /open-apis/bot/v2/hook/ 开头。检查是不是复制全了。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化原生节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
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
      section.sec〔生成参数时的字段预检〕
          h2.sec-title 字段预检
          span.tag#preTag 通过
              span.row-title 2 张目标表的写入字段都能写
              span.row-desc 公式结果是文本或数字、目标也是文本或数字的，不会被误拦。
        ↳ 平时不显示（div.listBox#preBad）：
              span.err-loc 其它多维表格 · 华东门店日报 · 凭证（附件）
              span.tag 运行时跳过这一列
            p.err-reason 原因：跨文件合并带不了附件字段。
            p.err-fix 修法：取消勾选「凭证」，或者把这张表放到和目标表同一个多维表格里。这一列跳过，记录的其它字段照常写入。
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "sync",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "auto_table_views": ["本月已审"],
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   "dedup_field": "订单编号",
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "sql_export": false
          │ }
          span#reqMode
            │ sync
          span#reqDedup
            │ "dedup_field": "订单编号",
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
      ［按钮］〔点击后提示：已添加一行映射，选好源字段和目标字段〕#btnAddMap + 添加字段映射
        label.label 本表更新索引字段
          ［下拉「对账单号（对应去重字段「订单编号」）」］#drillIndex 对账单号（对应去重字段「订单编号」） Source Record ID 不按索引更新（每次都新增）
        p.hint 开着「按字段去重」时，每张目标表的更新索引默认对应去重字段；它在这张表里的列名是「对账单号」。
        p.hint#drillDedupLock 已开启按字段去重，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        p.hint#drillSyncDelLock 已开启「同步删除」，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
            div.alert-title 更新索引和去重字段不是同一个字段
            p.alert-desc 这张表没有按「订单编号」更新，同一个键值的旧行不会被覆盖，可能多出重复行。
              ［按钮］#btnDrillAlign 一键对齐为「订单编号」
      p.hint#drillNoIndexNote 这张表每次执行都新增，不按索引更新；同一个配置每跑一次，这张表就会多出一批重复的行。
      section.listBox〔本表的选项〕
            span.label 合并前清空这张表
            span.check-desc#clearTblDesc 这张表按索引更新（有则更新、无则新增）时不能清空，二者只能选一个。要清空，先把上面的更新索引改成「不按索引更新」。
          ［按钮·不可点］〔不可点〕#clearTblSwitch 合并前清空这张表
            span.label 同步父子记录层级
            span.check-desc 合并后保留源表的父子关系。
          ［按钮］ 同步父子记录层级
            span.label 单选 / 多选选项自动合并
            span.check-desc 各源表的选项自动并进这张表。
          ［按钮］ 单选 / 多选选项自动合并
      ［链接］→runs.html  最近的执行
        ［按钮·不可点］〔不可点，点击后提示：已复制完整的请求体 JSON（里面有授权码，不要外传），置灰时点击提示：还有已失效的源表没处理，处理之后才能复制参数〕#btnCopyParams 复制参数 JSON
  ↳ 平时不显示（div.overlay#oldParamModal）：
  div.overlay#oldParamModal
      h2.modal-title#oldParamTitle 导入原版参数
        p.hint 粘贴此前生成的请求体 JSON，源表、目标表与高级选项都会填回页面，不用从头重配。
        pre.code-box
          │ {
          │   "parameters": {
          │     "base_id": "bascnDemo82k",
          │     "table_list": ["tblHdDaily01", "tblHbDaily02", "tblHnDaily03", "tblHxDaily04"],
          │     "（从略）": "目标表、写入字段等其余参数",
          │     "base_token": "pt-••••••••••••••",
          │     "delete_not_in_source": true
          │   }
          │ }
            div.alert-title 带回的参数里开着「同步删除」
            p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。填回后页面顶部会一直显示高危提示；不需要的话，在高级选项里关掉它。
        ［复选框·未勾］#oldParamAck 已知晓：填回后「同步删除」是开着的，无法撤销
              span.row-title 已带回
              span.row-desc 3 张源表、2 张目标表、9 个字段映射，以及 8 项高级功能里的「同步删除」
            span.tag 完整
              span.row-title 找不到源表「华西门店日报」
              span.row-desc 它已被删除或改名。填回后会标成「已失效」，处理之后才能复制参数，不用手改表 ID。
            span.tag 要处理
              span.row-title 暂时不支持的项
              span.row-desc 没有。遇到时会在这一行逐项列出来，不会悄悄跳过。
            span.tag 无
        ［按钮］ 取消
        ［按钮·不可点］〔不可点，点击后提示：已把旧参数填回页面，高级选项都保留，置灰时点击提示：先勾选「已知晓」才能填回〕#btnOldParamOk 确认填回
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 这张表改用「每次都新增」？
            div.alert-title 以后每次执行都会把源表数据原样新增到「财务对账快照表」
            p.alert-desc 这张表不再按索引更新，同一个配置每跑一次，它就会多出一批重复的行。只适合它每次执行前都会清空的情况；其它目标表不受影响。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认改用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-params.html?tab=migrate

```
        ［按钮］ 定时合并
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
        ［按钮］ 导入原版参数
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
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
          label.label 自动纳入的表用的视图名（可不填）
          ［输入框「本月已审」］
          p.hint 多个视图名用逗号分开。自动纳入的表按先后顺序，取它里面找得到的第一个；都找不到就合并整张表，回执里写明每张表用的是哪个视图。
              span.row-title 华东门店日报
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
              span.row-title 华北门店日报
                ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
              span.row-title 华南门店日报
                ［下拉「全部记录（449 行）」］ 全部记录（449 行） 本月已审（77 行）
                span.row-title 其它多维表格的 3 张表
                span.row-desc 来自下面粘贴的外部文件 · 4,650 行
              span.row-title 华西门店日报
              span.gone-why 以前选过，现在已被删除或改名。处理之后才能复制参数。
              ［按钮］〔点击后提示：已重新选了改名后的「华西门店周报」〕#btnReselectGone 重新选表
          p.hint 每张源表可以选一个视图；不选就按全部记录。
            span.sec-aux 来自其它多维表格的源表：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格的信息，可以粘贴到另一个文件的配置里〕 导出本表信息
            ［按钮］〔点击后提示：已展开粘贴框：把另一个多维表格导出的信息贴进来〕 粘贴其它文件的信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：只能在同一个目标多维表格里多选；写几张表，就算几次调用〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」去重更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 3 个字段 · 金额与日期 · 按「订单编号」去重更新 配置字段
        p.hint 点任意一张目标表的卡片，进去单独配字段映射、清空和更新索引。这次要写 2 张表，按 2 次调用计；其中任何一张正有任务在执行时，这次合并不启动。
        ↳ 平时不显示（div.alert#limitAlert）：
            div.alert-title 快到调用上限：今天这个多维表格的长任务已用 8 次，上限 10 次
            p.alert-desc 这次执行再占 1 次。到了上限，新的请求会被拒绝，回执里会写明原因；每小时的长任务也不超过 4 次。
      section.sec〔更新规则〕
          h2.sec-title 更新规则
          span.sec-aux 对两张目标表都生效
              span.label 按字段去重
              span.check-desc 源数据里同一个键值出现多次时，只保留读取顺序靠后的一条。
            ［按钮］#dedupSwitch 按字段去重
              span.label 去重依据字段
                ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
              span.check-desc 开着时，每张目标表的更新索引默认对应这个字段；和高级选项里的「不同表的字段合并到同一行」不能同时开。
        p.hint 写入方式是每张目标表自己的选项，点上面的卡片进去选：选了更新索引字段，就是有则更新、无则新增；选「不按索引更新」，就是每次都新增。
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。适合数据量小的合并。
        ↳ 平时不显示（div#asyncHookRow）：
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示或隐藏异步回执地址
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
              div.alert-title 这个地址没有通过校验
              p.alert-desc 只接受飞书自动化里「Webhook 触发」的地址（HTTPS）。检查是不是复制全了，或者用错了别的网址。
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
              div.alert-title 这个机器人地址没有通过校验
              p.alert-desc 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址，而且必须是 HTTPS、路径以 /open-apis/bot/v2/hook/ 开头。检查是不是复制全了。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化原生节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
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
      section.sec〔生成参数时的字段预检〕
          h2.sec-title 字段预检
          span.tag#preTag 通过
              span.row-title 2 张目标表的写入字段都能写
              span.row-desc 公式结果是文本或数字、目标也是文本或数字的，不会被误拦。
        ↳ 平时不显示（div.listBox#preBad）：
              span.err-loc 其它多维表格 · 华东门店日报 · 凭证（附件）
              span.tag 运行时跳过这一列
            p.err-reason 原因：跨文件合并带不了附件字段。
            p.err-fix 修法：取消勾选「凭证」，或者把这张表放到和目标表同一个多维表格里。这一列跳过，记录的其它字段照常写入。
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "sync",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "auto_table_views": ["本月已审"],
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   "dedup_field": "订单编号",
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "sql_export": false
          │ }
          span#reqMode
            │ sync
          span#reqDedup
            │ "dedup_field": "订单编号",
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
      ［按钮］〔点击后提示：已添加一行映射，选好源字段和目标字段〕#btnAddMap + 添加字段映射
        label.label 本表更新索引字段
          ［下拉「对账单号（对应去重字段「订单编号」）」］#drillIndex 对账单号（对应去重字段「订单编号」） Source Record ID 不按索引更新（每次都新增）
        p.hint 开着「按字段去重」时，每张目标表的更新索引默认对应去重字段；它在这张表里的列名是「对账单号」。
        p.hint#drillDedupLock 已开启按字段去重，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        p.hint#drillSyncDelLock 已开启「同步删除」，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
            div.alert-title 更新索引和去重字段不是同一个字段
            p.alert-desc 这张表没有按「订单编号」更新，同一个键值的旧行不会被覆盖，可能多出重复行。
              ［按钮］#btnDrillAlign 一键对齐为「订单编号」
      p.hint#drillNoIndexNote 这张表每次执行都新增，不按索引更新；同一个配置每跑一次，这张表就会多出一批重复的行。
      section.listBox〔本表的选项〕
            span.label 合并前清空这张表
            span.check-desc#clearTblDesc 这张表按索引更新（有则更新、无则新增）时不能清空，二者只能选一个。要清空，先把上面的更新索引改成「不按索引更新」。
          ［按钮·不可点］〔不可点〕#clearTblSwitch 合并前清空这张表
            span.label 同步父子记录层级
            span.check-desc 合并后保留源表的父子关系。
          ［按钮］ 同步父子记录层级
            span.label 单选 / 多选选项自动合并
            span.check-desc 各源表的选项自动并进这张表。
          ［按钮］ 单选 / 多选选项自动合并
      ［链接］→runs.html  最近的执行
        ［按钮·不可点］〔不可点，点击后提示：已复制完整的请求体 JSON（里面有授权码，不要外传），置灰时点击提示：还有已失效的源表没处理，处理之后才能复制参数〕#btnCopyParams 复制参数 JSON
  div.overlay#oldParamModal
      h2.modal-title#oldParamTitle 导入原版参数
        p.hint 粘贴此前生成的请求体 JSON，源表、目标表与高级选项都会填回页面，不用从头重配。
        pre.code-box
          │ {
          │   "parameters": {
          │     "base_id": "bascnDemo82k",
          │     "table_list": ["tblHdDaily01", "tblHbDaily02", "tblHnDaily03", "tblHxDaily04"],
          │     "（从略）": "目标表、写入字段等其余参数",
          │     "base_token": "pt-••••••••••••••",
          │     "delete_not_in_source": true
          │   }
          │ }
            div.alert-title 带回的参数里开着「同步删除」
            p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。填回后页面顶部会一直显示高危提示；不需要的话，在高级选项里关掉它。
        ［复选框·未勾］#oldParamAck 已知晓：填回后「同步删除」是开着的，无法撤销
              span.row-title 已带回
              span.row-desc 3 张源表、2 张目标表、9 个字段映射，以及 8 项高级功能里的「同步删除」
            span.tag 完整
              span.row-title 找不到源表「华西门店日报」
              span.row-desc 它已被删除或改名。填回后会标成「已失效」，处理之后才能复制参数，不用手改表 ID。
            span.tag 要处理
              span.row-title 暂时不支持的项
              span.row-desc 没有。遇到时会在这一行逐项列出来，不会悄悄跳过。
            span.tag 无
        ［按钮］ 取消
        ［按钮·不可点］〔不可点，点击后提示：已把旧参数填回页面，高级选项都保留，置灰时点击提示：先勾选「已知晓」才能填回〕#btnOldParamOk 确认填回
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 这张表改用「每次都新增」？
            div.alert-title 以后每次执行都会把源表数据原样新增到「财务对账快照表」
            p.alert-desc 这张表不再按索引更新，同一个配置每跑一次，它就会多出一批重复的行。只适合它每次执行前都会清空的情况；其它目标表不受影响。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认改用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-params.html?guide=token

```
        ［按钮］ 定时合并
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
        ［按钮］ 导入原版参数
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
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
          label.label 自动纳入的表用的视图名（可不填）
          ［输入框「本月已审」］
          p.hint 多个视图名用逗号分开。自动纳入的表按先后顺序，取它里面找得到的第一个；都找不到就合并整张表，回执里写明每张表用的是哪个视图。
              span.row-title 华东门店日报
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
              span.row-title 华北门店日报
                ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
              span.row-title 华南门店日报
                ［下拉「全部记录（449 行）」］ 全部记录（449 行） 本月已审（77 行）
                span.row-title 其它多维表格的 3 张表
                span.row-desc 来自下面粘贴的外部文件 · 4,650 行
              span.row-title 华西门店日报
              span.gone-why 以前选过，现在已被删除或改名。处理之后才能复制参数。
              ［按钮］〔点击后提示：已重新选了改名后的「华西门店周报」〕#btnReselectGone 重新选表
          p.hint 每张源表可以选一个视图；不选就按全部记录。
            span.sec-aux 来自其它多维表格的源表：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格的信息，可以粘贴到另一个文件的配置里〕 导出本表信息
            ［按钮］〔点击后提示：已展开粘贴框：把另一个多维表格导出的信息贴进来〕 粘贴其它文件的信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：只能在同一个目标多维表格里多选；写几张表，就算几次调用〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」去重更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 3 个字段 · 金额与日期 · 按「订单编号」去重更新 配置字段
        p.hint 点任意一张目标表的卡片，进去单独配字段映射、清空和更新索引。这次要写 2 张表，按 2 次调用计；其中任何一张正有任务在执行时，这次合并不启动。
        ↳ 平时不显示（div.alert#limitAlert）：
            div.alert-title 快到调用上限：今天这个多维表格的长任务已用 8 次，上限 10 次
            p.alert-desc 这次执行再占 1 次。到了上限，新的请求会被拒绝，回执里会写明原因；每小时的长任务也不超过 4 次。
      section.sec〔更新规则〕
          h2.sec-title 更新规则
          span.sec-aux 对两张目标表都生效
              span.label 按字段去重
              span.check-desc 源数据里同一个键值出现多次时，只保留读取顺序靠后的一条。
            ［按钮］#dedupSwitch 按字段去重
              span.label 去重依据字段
                ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
              span.check-desc 开着时，每张目标表的更新索引默认对应这个字段；和高级选项里的「不同表的字段合并到同一行」不能同时开。
        p.hint 写入方式是每张目标表自己的选项，点上面的卡片进去选：选了更新索引字段，就是有则更新、无则新增；选「不按索引更新」，就是每次都新增。
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。适合数据量小的合并。
        ↳ 平时不显示（div#asyncHookRow）：
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示或隐藏异步回执地址
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
              div.alert-title 这个地址没有通过校验
              p.alert-desc 只接受飞书自动化里「Webhook 触发」的地址（HTTPS）。检查是不是复制全了，或者用错了别的网址。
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
              div.alert-title 这个机器人地址没有通过校验
              p.alert-desc 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址，而且必须是 HTTPS、路径以 /open-apis/bot/v2/hook/ 开头。检查是不是复制全了。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化原生节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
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
      section.sec〔生成参数时的字段预检〕
          h2.sec-title 字段预检
          span.tag#preTag 通过
              span.row-title 2 张目标表的写入字段都能写
              span.row-desc 公式结果是文本或数字、目标也是文本或数字的，不会被误拦。
        ↳ 平时不显示（div.listBox#preBad）：
              span.err-loc 其它多维表格 · 华东门店日报 · 凭证（附件）
              span.tag 运行时跳过这一列
            p.err-reason 原因：跨文件合并带不了附件字段。
            p.err-fix 修法：取消勾选「凭证」，或者把这张表放到和目标表同一个多维表格里。这一列跳过，记录的其它字段照常写入。
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "sync",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "auto_table_views": ["本月已审"],
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   "dedup_field": "订单编号",
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "sql_export": false
          │ }
          span#reqMode
            │ sync
          span#reqDedup
            │ "dedup_field": "订单编号",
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
      ［按钮］〔点击后提示：已添加一行映射，选好源字段和目标字段〕#btnAddMap + 添加字段映射
        label.label 本表更新索引字段
          ［下拉「对账单号（对应去重字段「订单编号」）」］#drillIndex 对账单号（对应去重字段「订单编号」） Source Record ID 不按索引更新（每次都新增）
        p.hint 开着「按字段去重」时，每张目标表的更新索引默认对应去重字段；它在这张表里的列名是「对账单号」。
        p.hint#drillDedupLock 已开启按字段去重，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        p.hint#drillSyncDelLock 已开启「同步删除」，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
            div.alert-title 更新索引和去重字段不是同一个字段
            p.alert-desc 这张表没有按「订单编号」更新，同一个键值的旧行不会被覆盖，可能多出重复行。
              ［按钮］#btnDrillAlign 一键对齐为「订单编号」
      p.hint#drillNoIndexNote 这张表每次执行都新增，不按索引更新；同一个配置每跑一次，这张表就会多出一批重复的行。
      section.listBox〔本表的选项〕
            span.label 合并前清空这张表
            span.check-desc#clearTblDesc 这张表按索引更新（有则更新、无则新增）时不能清空，二者只能选一个。要清空，先把上面的更新索引改成「不按索引更新」。
          ［按钮·不可点］〔不可点〕#clearTblSwitch 合并前清空这张表
            span.label 同步父子记录层级
            span.check-desc 合并后保留源表的父子关系。
          ［按钮］ 同步父子记录层级
            span.label 单选 / 多选选项自动合并
            span.check-desc 各源表的选项自动并进这张表。
          ［按钮］ 单选 / 多选选项自动合并
      ［链接］→runs.html  最近的执行
        ［按钮·不可点］〔不可点，点击后提示：已复制完整的请求体 JSON（里面有授权码，不要外传），置灰时点击提示：还有已失效的源表没处理，处理之后才能复制参数〕#btnCopyParams 复制参数 JSON
  ↳ 平时不显示（div.overlay#oldParamModal）：
  div.overlay#oldParamModal
      h2.modal-title#oldParamTitle 导入原版参数
        p.hint 粘贴此前生成的请求体 JSON，源表、目标表与高级选项都会填回页面，不用从头重配。
        pre.code-box
          │ {
          │   "parameters": {
          │     "base_id": "bascnDemo82k",
          │     "table_list": ["tblHdDaily01", "tblHbDaily02", "tblHnDaily03", "tblHxDaily04"],
          │     "（从略）": "目标表、写入字段等其余参数",
          │     "base_token": "pt-••••••••••••••",
          │     "delete_not_in_source": true
          │   }
          │ }
            div.alert-title 带回的参数里开着「同步删除」
            p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。填回后页面顶部会一直显示高危提示；不需要的话，在高级选项里关掉它。
        ［复选框·未勾］#oldParamAck 已知晓：填回后「同步删除」是开着的，无法撤销
              span.row-title 已带回
              span.row-desc 3 张源表、2 张目标表、9 个字段映射，以及 8 项高级功能里的「同步删除」
            span.tag 完整
              span.row-title 找不到源表「华西门店日报」
              span.row-desc 它已被删除或改名。填回后会标成「已失效」，处理之后才能复制参数，不用手改表 ID。
            span.tag 要处理
              span.row-title 暂时不支持的项
              span.row-desc 没有。遇到时会在这一行逐项列出来，不会悄悄跳过。
            span.tag 无
        ［按钮］ 取消
        ［按钮·不可点］〔不可点，点击后提示：已把旧参数填回页面，高级选项都保留，置灰时点击提示：先勾选「已知晓」才能填回〕#btnOldParamOk 确认填回
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 这张表改用「每次都新增」？
            div.alert-title 以后每次执行都会把源表数据原样新增到「财务对账快照表」
            p.alert-desc 这张表不再按索引更新，同一个配置每跑一次，它就会多出一批重复的行。只适合它每次执行前都会清空的情况；其它目标表不受影响。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认改用
  ↳ 平时不显示（div.overlay#clearTblModal）：
  div.overlay#clearTblModal
      h2.modal-title#clearTblTitle 开启「合并前清空这张表」？
            div.alert-title 每次执行都会先删掉《财务对账快照表》里的全部行，连人工列一起，此操作不可撤销
            p.alert-desc 已经删掉的行找不回来。任务中途被终止时，这张表会停在只剩一部分数据的状态。
        ［复选框·未勾］#clearTblAck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#btnClearTblConfirm 确认开启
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-params.html?drill=1

```
        ［按钮］ 定时合并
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
        ［按钮］ 导入原版参数
    ↳ 平时不显示（div.body#mainView）：
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
          div.alert-title 高危参数：已开启「同步删除」
          p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。让自动化跑起来之前，先并行对账。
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
          label.label 自动纳入的表用的视图名（可不填）
          ［输入框「本月已审」］
          p.hint 多个视图名用逗号分开。自动纳入的表按先后顺序，取它里面找得到的第一个；都找不到就合并整张表，回执里写明每张表用的是哪个视图。
              span.row-title 华东门店日报
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
              span.row-title 华北门店日报
                ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
              span.row-title 华南门店日报
                ［下拉「全部记录（449 行）」］ 全部记录（449 行）本月已审（77 行）
                span.row-title 其它多维表格的 3 张表
                span.row-desc 来自下面粘贴的外部文件 · 4,650 行
              span.row-title 华西门店日报
              span.gone-why 以前选过，现在已被删除或改名。处理之后才能复制参数。
              ［按钮］〔点击后提示：已重新选了改名后的「华西门店周报」〕#btnReselectGone 重新选表
          p.hint 每张源表可以选一个视图；不选就按全部记录。
            span.sec-aux 来自其它多维表格的源表：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格的信息，可以粘贴到另一个文件的配置里〕 导出本表信息
            ［按钮］〔点击后提示：已展开粘贴框：把另一个多维表格导出的信息贴进来〕 粘贴其它文件的信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：只能在同一个目标多维表格里多选；写几张表，就算几次调用〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」去重更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 3 个字段 · 金额与日期 · 按「订单编号」去重更新 配置字段
        p.hint 点任意一张目标表的卡片，进去单独配字段映射、清空和更新索引。这次要写 2 张表，按 2 次调用计；其中任何一张正有任务在执行时，这次合并不启动。
            div.alert-title 快到调用上限：今天这个多维表格的长任务已用 8 次，上限 10 次
            p.alert-desc 这次执行再占 1 次。到了上限，新的请求会被拒绝，回执里会写明原因；每小时的长任务也不超过 4 次。
      section.sec〔更新规则〕
          h2.sec-title 更新规则
          span.sec-aux 对两张目标表都生效
              span.label 按字段去重
              span.check-desc 源数据里同一个键值出现多次时，只保留读取顺序靠后的一条。
            ［按钮］#dedupSwitch 按字段去重
              span.label 去重依据字段
                ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
              span.check-desc 开着时，每张目标表的更新索引默认对应这个字段；和高级选项里的「不同表的字段合并到同一行」不能同时开。
        p.hint 写入方式是每张目标表自己的选项，点上面的卡片进去选：选了更新索引字段，就是有则更新、无则新增；选「不按索引更新」，就是每次都新增。
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。适合数据量小的合并。
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示或隐藏异步回执地址
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
              div.alert-title 这个地址没有通过校验
              p.alert-desc 只接受飞书自动化里「Webhook 触发」的地址（HTTPS）。检查是不是复制全了，或者用错了别的网址。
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
          label.label 飞书群自定义机器人 Webhook URL
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0000」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示或隐藏 Webhook URL
          p.hint 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址。地址只随请求内容发送，不会出现在网址里。
              div.alert-title 这个机器人地址没有通过校验
              p.alert-desc 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址，而且必须是 HTTPS、路径以 /open-apis/bot/v2/hook/ 开头。检查是不是复制全了。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化原生节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
      section.listBox〔高级选项〕
        ［按钮］〔未展开〕 高级选项（8 项）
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
      section.sec〔生成参数时的字段预检〕
          h2.sec-title 字段预检
          span.tag#preTag 通过
              span.row-title 2 张目标表的写入字段都能写
              span.row-desc 公式结果是文本或数字、目标也是文本或数字的，不会被误拦。
              span.err-loc 其它多维表格 · 华东门店日报 · 凭证（附件）
              span.tag 运行时跳过这一列
            p.err-reason 原因：跨文件合并带不了附件字段。
            p.err-fix 修法：取消勾选「凭证」，或者把这张表放到和目标表同一个多维表格里。这一列跳过，记录的其它字段照常写入。
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "sync",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "auto_table_views": ["本月已审"],
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   "dedup_field": "订单编号",
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "webhook_url": "••••••••••••••",
          │   "sql_export": false
          │ }
          span#reqMode
            │ sync
          span#reqDedup
            │ "dedup_field": "订单编号",
          span#reqHook
            │ "webhook_url": "••••••••••••••",
      ↳ 平时不显示（div.alert#dangerTopBarDrill）：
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
      ［按钮］〔点击后提示：已添加一行映射，选好源字段和目标字段〕#btnAddMap + 添加字段映射
        label.label 本表更新索引字段
          ［下拉「对账单号（对应去重字段「订单编号」）」］#drillIndex 对账单号（对应去重字段「订单编号」） Source Record ID 不按索引更新（每次都新增）
        p.hint 开着「按字段去重」时，每张目标表的更新索引默认对应去重字段；它在这张表里的列名是「对账单号」。
        p.hint#drillDedupLock 已开启按字段去重，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        ↳ 平时不显示（p.hint#drillSyncDelLock）：
        p.hint#drillSyncDelLock 已开启「同步删除」，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        ↳ 平时不显示（div.alert#drillAlignAlert）：
            div.alert-title 更新索引和去重字段不是同一个字段
            p.alert-desc 这张表没有按「订单编号」更新，同一个键值的旧行不会被覆盖，可能多出重复行。
              ［按钮］#btnDrillAlign 一键对齐为「订单编号」
      ↳ 平时不显示（p.hint#drillNoIndexNote）：
      p.hint#drillNoIndexNote 这张表每次执行都新增，不按索引更新；同一个配置每跑一次，这张表就会多出一批重复的行。
      section.listBox〔本表的选项〕
            span.label 合并前清空这张表
            span.check-desc#clearTblDesc 这张表按索引更新（有则更新、无则新增）时不能清空，二者只能选一个。要清空，先把上面的更新索引改成「不按索引更新」。
          ［按钮·不可点］〔不可点〕#clearTblSwitch 合并前清空这张表
            span.label 同步父子记录层级
            span.check-desc 合并后保留源表的父子关系。
          ［按钮］ 同步父子记录层级
            span.label 单选 / 多选选项自动合并
            span.check-desc 各源表的选项自动并进这张表。
          ［按钮］ 单选 / 多选选项自动合并
      ［链接］→runs.html  最近的执行
        ［按钮·不可点］〔不可点，点击后提示：已复制完整的请求体 JSON（里面有授权码，不要外传），置灰时点击提示：还有已失效的源表没处理，处理之后才能复制参数〕#btnCopyParams 复制参数 JSON
  ↳ 平时不显示（div.overlay#oldParamModal）：
  div.overlay#oldParamModal
      h2.modal-title#oldParamTitle 导入原版参数
        p.hint 粘贴此前生成的请求体 JSON，源表、目标表与高级选项都会填回页面，不用从头重配。
        pre.code-box
          │ {
          │   "parameters": {
          │     "base_id": "bascnDemo82k",
          │     "table_list": ["tblHdDaily01", "tblHbDaily02", "tblHnDaily03", "tblHxDaily04"],
          │     "（从略）": "目标表、写入字段等其余参数",
          │     "base_token": "pt-••••••••••••••",
          │     "delete_not_in_source": true
          │   }
          │ }
            div.alert-title 带回的参数里开着「同步删除」
            p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。填回后页面顶部会一直显示高危提示；不需要的话，在高级选项里关掉它。
        ［复选框·未勾］#oldParamAck 已知晓：填回后「同步删除」是开着的，无法撤销
              span.row-title 已带回
              span.row-desc 3 张源表、2 张目标表、9 个字段映射，以及 8 项高级功能里的「同步删除」
            span.tag 完整
              span.row-title 找不到源表「华西门店日报」
              span.row-desc 它已被删除或改名。填回后会标成「已失效」，处理之后才能复制参数，不用手改表 ID。
            span.tag 要处理
              span.row-title 暂时不支持的项
              span.row-desc 没有。遇到时会在这一行逐项列出来，不会悄悄跳过。
            span.tag 无
        ［按钮］ 取消
        ［按钮·不可点］〔不可点，点击后提示：已把旧参数填回页面，高级选项都保留，置灰时点击提示：先勾选「已知晓」才能填回〕#btnOldParamOk 确认填回
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 这张表改用「每次都新增」？
            div.alert-title 以后每次执行都会把源表数据原样新增到「财务对账快照表」
            p.alert-desc 这张表不再按索引更新，同一个配置每跑一次，它就会多出一批重复的行。只适合它每次执行前都会清空的情况；其它目标表不受影响。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认改用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-params.html?adv=1

```
        ［按钮］ 定时合并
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
        ［按钮］ 导入原版参数
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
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
          label.label 自动纳入的表用的视图名（可不填）
          ［输入框「本月已审」］
          p.hint 多个视图名用逗号分开。自动纳入的表按先后顺序，取它里面找得到的第一个；都找不到就合并整张表，回执里写明每张表用的是哪个视图。
              span.row-title 华东门店日报
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
              span.row-title 华北门店日报
                ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
              span.row-title 华南门店日报
                ［下拉「全部记录（449 行）」］ 全部记录（449 行） 本月已审（77 行）
                span.row-title 其它多维表格的 3 张表
                span.row-desc 来自下面粘贴的外部文件 · 4,650 行
              span.row-title 华西门店日报
              span.gone-why 以前选过，现在已被删除或改名。处理之后才能复制参数。
              ［按钮］〔点击后提示：已重新选了改名后的「华西门店周报」〕#btnReselectGone 重新选表
          p.hint 每张源表可以选一个视图；不选就按全部记录。
            span.sec-aux 来自其它多维表格的源表：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格的信息，可以粘贴到另一个文件的配置里〕 导出本表信息
            ［按钮］〔点击后提示：已展开粘贴框：把另一个多维表格导出的信息贴进来〕 粘贴其它文件的信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：只能在同一个目标多维表格里多选；写几张表，就算几次调用〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」去重更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 3 个字段 · 金额与日期 · 按「订单编号」去重更新 配置字段
        p.hint 点任意一张目标表的卡片，进去单独配字段映射、清空和更新索引。这次要写 2 张表，按 2 次调用计；其中任何一张正有任务在执行时，这次合并不启动。
        ↳ 平时不显示（div.alert#limitAlert）：
            div.alert-title 快到调用上限：今天这个多维表格的长任务已用 8 次，上限 10 次
            p.alert-desc 这次执行再占 1 次。到了上限，新的请求会被拒绝，回执里会写明原因；每小时的长任务也不超过 4 次。
      section.sec〔更新规则〕
          h2.sec-title 更新规则
          span.sec-aux 对两张目标表都生效
              span.label 按字段去重
              span.check-desc 源数据里同一个键值出现多次时，只保留读取顺序靠后的一条。
            ［按钮］#dedupSwitch 按字段去重
              span.label 去重依据字段
                ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
              span.check-desc 开着时，每张目标表的更新索引默认对应这个字段；和高级选项里的「不同表的字段合并到同一行」不能同时开。
        p.hint 写入方式是每张目标表自己的选项，点上面的卡片进去选：选了更新索引字段，就是有则更新、无则新增；选「不按索引更新」，就是每次都新增。
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。适合数据量小的合并。
        ↳ 平时不显示（div#asyncHookRow）：
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示或隐藏异步回执地址
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
              div.alert-title 这个地址没有通过校验
              p.alert-desc 只接受飞书自动化里「Webhook 触发」的地址（HTTPS）。检查是不是复制全了，或者用错了别的网址。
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
              div.alert-title 这个机器人地址没有通过校验
              p.alert-desc 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址，而且必须是 HTTPS、路径以 /open-apis/bot/v2/hook/ 开头。检查是不是复制全了。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化原生节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
      section.listBox〔高级选项〕
        ［按钮］〔已展开〕 高级选项（8 项）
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
      section.sec〔生成参数时的字段预检〕
          h2.sec-title 字段预检
          span.tag#preTag 通过
              span.row-title 2 张目标表的写入字段都能写
              span.row-desc 公式结果是文本或数字、目标也是文本或数字的，不会被误拦。
        ↳ 平时不显示（div.listBox#preBad）：
              span.err-loc 其它多维表格 · 华东门店日报 · 凭证（附件）
              span.tag 运行时跳过这一列
            p.err-reason 原因：跨文件合并带不了附件字段。
            p.err-fix 修法：取消勾选「凭证」，或者把这张表放到和目标表同一个多维表格里。这一列跳过，记录的其它字段照常写入。
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "sync",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "auto_table_views": ["本月已审"],
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   "dedup_field": "订单编号",
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "sql_export": false
          │ }
          span#reqMode
            │ sync
          span#reqDedup
            │ "dedup_field": "订单编号",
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
      ［按钮］〔点击后提示：已添加一行映射，选好源字段和目标字段〕#btnAddMap + 添加字段映射
        label.label 本表更新索引字段
          ［下拉「对账单号（对应去重字段「订单编号」）」］#drillIndex 对账单号（对应去重字段「订单编号」） Source Record ID 不按索引更新（每次都新增）
        p.hint 开着「按字段去重」时，每张目标表的更新索引默认对应去重字段；它在这张表里的列名是「对账单号」。
        p.hint#drillDedupLock 已开启按字段去重，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        p.hint#drillSyncDelLock 已开启「同步删除」，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
            div.alert-title 更新索引和去重字段不是同一个字段
            p.alert-desc 这张表没有按「订单编号」更新，同一个键值的旧行不会被覆盖，可能多出重复行。
              ［按钮］#btnDrillAlign 一键对齐为「订单编号」
      p.hint#drillNoIndexNote 这张表每次执行都新增，不按索引更新；同一个配置每跑一次，这张表就会多出一批重复的行。
      section.listBox〔本表的选项〕
            span.label 合并前清空这张表
            span.check-desc#clearTblDesc 这张表按索引更新（有则更新、无则新增）时不能清空，二者只能选一个。要清空，先把上面的更新索引改成「不按索引更新」。
          ［按钮·不可点］〔不可点〕#clearTblSwitch 合并前清空这张表
            span.label 同步父子记录层级
            span.check-desc 合并后保留源表的父子关系。
          ［按钮］ 同步父子记录层级
            span.label 单选 / 多选选项自动合并
            span.check-desc 各源表的选项自动并进这张表。
          ［按钮］ 单选 / 多选选项自动合并
      ［链接］→runs.html  最近的执行
        ［按钮·不可点］〔不可点，点击后提示：已复制完整的请求体 JSON（里面有授权码，不要外传），置灰时点击提示：还有已失效的源表没处理，处理之后才能复制参数〕#btnCopyParams 复制参数 JSON
  ↳ 平时不显示（div.overlay#oldParamModal）：
  div.overlay#oldParamModal
      h2.modal-title#oldParamTitle 导入原版参数
        p.hint 粘贴此前生成的请求体 JSON，源表、目标表与高级选项都会填回页面，不用从头重配。
        pre.code-box
          │ {
          │   "parameters": {
          │     "base_id": "bascnDemo82k",
          │     "table_list": ["tblHdDaily01", "tblHbDaily02", "tblHnDaily03", "tblHxDaily04"],
          │     "（从略）": "目标表、写入字段等其余参数",
          │     "base_token": "pt-••••••••••••••",
          │     "delete_not_in_source": true
          │   }
          │ }
            div.alert-title 带回的参数里开着「同步删除」
            p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。填回后页面顶部会一直显示高危提示；不需要的话，在高级选项里关掉它。
        ［复选框·未勾］#oldParamAck 已知晓：填回后「同步删除」是开着的，无法撤销
              span.row-title 已带回
              span.row-desc 3 张源表、2 张目标表、9 个字段映射，以及 8 项高级功能里的「同步删除」
            span.tag 完整
              span.row-title 找不到源表「华西门店日报」
              span.row-desc 它已被删除或改名。填回后会标成「已失效」，处理之后才能复制参数，不用手改表 ID。
            span.tag 要处理
              span.row-title 暂时不支持的项
              span.row-desc 没有。遇到时会在这一行逐项列出来，不会悄悄跳过。
            span.tag 无
        ［按钮］ 取消
        ［按钮·不可点］〔不可点，点击后提示：已把旧参数填回页面，高级选项都保留，置灰时点击提示：先勾选「已知晓」才能填回〕#btnOldParamOk 确认填回
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 这张表改用「每次都新增」？
            div.alert-title 以后每次执行都会把源表数据原样新增到「财务对账快照表」
            p.alert-desc 这张表不再按索引更新，同一个配置每跑一次，它就会多出一批重复的行。只适合它每次执行前都会清空的情况；其它目标表不受影响。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认改用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-params.html?d6=1

```
        ［按钮］ 定时合并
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
        ［按钮］ 导入原版参数
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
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
          label.label 自动纳入的表用的视图名（可不填）
          ［输入框「本月已审」］
          p.hint 多个视图名用逗号分开。自动纳入的表按先后顺序，取它里面找得到的第一个；都找不到就合并整张表，回执里写明每张表用的是哪个视图。
              span.row-title 华东门店日报
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
              span.row-title 华北门店日报
                ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
              span.row-title 华南门店日报
                ［下拉「全部记录（449 行）」］ 全部记录（449 行） 本月已审（77 行）
                span.row-title 其它多维表格的 3 张表
                span.row-desc 来自下面粘贴的外部文件 · 4,650 行
              span.row-title 华西门店日报
              span.gone-why 以前选过，现在已被删除或改名。处理之后才能复制参数。
              ［按钮］〔点击后提示：已重新选了改名后的「华西门店周报」〕#btnReselectGone 重新选表
          p.hint 每张源表可以选一个视图；不选就按全部记录。
            span.sec-aux 来自其它多维表格的源表：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格的信息，可以粘贴到另一个文件的配置里〕 导出本表信息
            ［按钮］〔点击后提示：已展开粘贴框：把另一个多维表格导出的信息贴进来〕 粘贴其它文件的信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：只能在同一个目标多维表格里多选；写几张表，就算几次调用〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」去重更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 3 个字段 · 金额与日期 · 按「订单编号」去重更新 配置字段
        p.hint 点任意一张目标表的卡片，进去单独配字段映射、清空和更新索引。这次要写 2 张表，按 2 次调用计；其中任何一张正有任务在执行时，这次合并不启动。
        ↳ 平时不显示（div.alert#limitAlert）：
            div.alert-title 快到调用上限：今天这个多维表格的长任务已用 8 次，上限 10 次
            p.alert-desc 这次执行再占 1 次。到了上限，新的请求会被拒绝，回执里会写明原因；每小时的长任务也不超过 4 次。
      section.sec〔更新规则〕
          h2.sec-title 更新规则
          span.sec-aux 对两张目标表都生效
              span.label 按字段去重
              span.check-desc 源数据里同一个键值出现多次时，只保留读取顺序靠后的一条。
            ［按钮］#dedupSwitch 按字段去重
              span.label 去重依据字段
                ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
              span.check-desc 开着时，每张目标表的更新索引默认对应这个字段；和高级选项里的「不同表的字段合并到同一行」不能同时开。
        p.hint 写入方式是每张目标表自己的选项，点上面的卡片进去选：选了更新索引字段，就是有则更新、无则新增；选「不按索引更新」，就是每次都新增。
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。适合数据量小的合并。
        ↳ 平时不显示（div#asyncHookRow）：
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示或隐藏异步回执地址
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
              div.alert-title 这个地址没有通过校验
              p.alert-desc 只接受飞书自动化里「Webhook 触发」的地址（HTTPS）。检查是不是复制全了，或者用错了别的网址。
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
        ［按钮］〔已展开〕 飞书群机器人回执推送（可选） 仅异常时推送
          label.label 飞书群自定义机器人 Webhook URL
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0000」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示或隐藏 Webhook URL
          p.hint 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址。地址只随请求内容发送，不会出现在网址里。
          ↳ 平时不显示（div.alert#botHookErr）：
              div.alert-title 这个机器人地址没有通过校验
              p.alert-desc 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址，而且必须是 HTTPS、路径以 /open-apis/bot/v2/hook/ 开头。检查是不是复制全了。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化原生节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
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
      section.sec〔生成参数时的字段预检〕
          h2.sec-title 字段预检
          span.tag#preTag 通过
              span.row-title 2 张目标表的写入字段都能写
              span.row-desc 公式结果是文本或数字、目标也是文本或数字的，不会被误拦。
        ↳ 平时不显示（div.listBox#preBad）：
              span.err-loc 其它多维表格 · 华东门店日报 · 凭证（附件）
              span.tag 运行时跳过这一列
            p.err-reason 原因：跨文件合并带不了附件字段。
            p.err-fix 修法：取消勾选「凭证」，或者把这张表放到和目标表同一个多维表格里。这一列跳过，记录的其它字段照常写入。
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "sync",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "auto_table_views": ["本月已审"],
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   "dedup_field": "订单编号",
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "sql_export": false
          │ }
          span#reqMode
            │ sync
          span#reqDedup
            │ "dedup_field": "订单编号",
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
      ［按钮］〔点击后提示：已添加一行映射，选好源字段和目标字段〕#btnAddMap + 添加字段映射
        label.label 本表更新索引字段
          ［下拉「对账单号（对应去重字段「订单编号」）」］#drillIndex 对账单号（对应去重字段「订单编号」） Source Record ID 不按索引更新（每次都新增）
        p.hint 开着「按字段去重」时，每张目标表的更新索引默认对应去重字段；它在这张表里的列名是「对账单号」。
        p.hint#drillDedupLock 已开启按字段去重，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        p.hint#drillSyncDelLock 已开启「同步删除」，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
            div.alert-title 更新索引和去重字段不是同一个字段
            p.alert-desc 这张表没有按「订单编号」更新，同一个键值的旧行不会被覆盖，可能多出重复行。
              ［按钮］#btnDrillAlign 一键对齐为「订单编号」
      p.hint#drillNoIndexNote 这张表每次执行都新增，不按索引更新；同一个配置每跑一次，这张表就会多出一批重复的行。
      section.listBox〔本表的选项〕
            span.label 合并前清空这张表
            span.check-desc#clearTblDesc 这张表按索引更新（有则更新、无则新增）时不能清空，二者只能选一个。要清空，先把上面的更新索引改成「不按索引更新」。
          ［按钮·不可点］〔不可点〕#clearTblSwitch 合并前清空这张表
            span.label 同步父子记录层级
            span.check-desc 合并后保留源表的父子关系。
          ［按钮］ 同步父子记录层级
            span.label 单选 / 多选选项自动合并
            span.check-desc 各源表的选项自动并进这张表。
          ［按钮］ 单选 / 多选选项自动合并
      ［链接］→runs.html  最近的执行
        ［按钮·不可点］〔不可点，点击后提示：已复制完整的请求体 JSON（里面有授权码，不要外传），置灰时点击提示：还有已失效的源表没处理，处理之后才能复制参数〕#btnCopyParams 复制参数 JSON
  ↳ 平时不显示（div.overlay#oldParamModal）：
  div.overlay#oldParamModal
      h2.modal-title#oldParamTitle 导入原版参数
        p.hint 粘贴此前生成的请求体 JSON，源表、目标表与高级选项都会填回页面，不用从头重配。
        pre.code-box
          │ {
          │   "parameters": {
          │     "base_id": "bascnDemo82k",
          │     "table_list": ["tblHdDaily01", "tblHbDaily02", "tblHnDaily03", "tblHxDaily04"],
          │     "（从略）": "目标表、写入字段等其余参数",
          │     "base_token": "pt-••••••••••••••",
          │     "delete_not_in_source": true
          │   }
          │ }
            div.alert-title 带回的参数里开着「同步删除」
            p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。填回后页面顶部会一直显示高危提示；不需要的话，在高级选项里关掉它。
        ［复选框·未勾］#oldParamAck 已知晓：填回后「同步删除」是开着的，无法撤销
              span.row-title 已带回
              span.row-desc 3 张源表、2 张目标表、9 个字段映射，以及 8 项高级功能里的「同步删除」
            span.tag 完整
              span.row-title 找不到源表「华西门店日报」
              span.row-desc 它已被删除或改名。填回后会标成「已失效」，处理之后才能复制参数，不用手改表 ID。
            span.tag 要处理
              span.row-title 暂时不支持的项
              span.row-desc 没有。遇到时会在这一行逐项列出来，不会悄悄跳过。
            span.tag 无
        ［按钮］ 取消
        ［按钮·不可点］〔不可点，点击后提示：已把旧参数填回页面，高级选项都保留，置灰时点击提示：先勾选「已知晓」才能填回〕#btnOldParamOk 确认填回
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 这张表改用「每次都新增」？
            div.alert-title 以后每次执行都会把源表数据原样新增到「财务对账快照表」
            p.alert-desc 这张表不再按索引更新，同一个配置每跑一次，它就会多出一批重复的行。只适合它每次执行前都会清空的情况；其它目标表不受影响。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认改用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-params.html?limit=1

```
        ［按钮］ 定时合并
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
        ［按钮］ 导入原版参数
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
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
          label.label 自动纳入的表用的视图名（可不填）
          ［输入框「本月已审」］
          p.hint 多个视图名用逗号分开。自动纳入的表按先后顺序，取它里面找得到的第一个；都找不到就合并整张表，回执里写明每张表用的是哪个视图。
              span.row-title 华东门店日报
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
              span.row-title 华北门店日报
                ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
              span.row-title 华南门店日报
                ［下拉「全部记录（449 行）」］ 全部记录（449 行） 本月已审（77 行）
                span.row-title 其它多维表格的 3 张表
                span.row-desc 来自下面粘贴的外部文件 · 4,650 行
              span.row-title 华西门店日报
              span.gone-why 以前选过，现在已被删除或改名。处理之后才能复制参数。
              ［按钮］〔点击后提示：已重新选了改名后的「华西门店周报」〕#btnReselectGone 重新选表
          p.hint 每张源表可以选一个视图；不选就按全部记录。
            span.sec-aux 来自其它多维表格的源表：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格的信息，可以粘贴到另一个文件的配置里〕 导出本表信息
            ［按钮］〔点击后提示：已展开粘贴框：把另一个多维表格导出的信息贴进来〕 粘贴其它文件的信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：只能在同一个目标多维表格里多选；写几张表，就算几次调用〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」去重更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 3 个字段 · 金额与日期 · 按「订单编号」去重更新 配置字段
        p.hint 点任意一张目标表的卡片，进去单独配字段映射、清空和更新索引。这次要写 2 张表，按 2 次调用计；其中任何一张正有任务在执行时，这次合并不启动。
            div.alert-title 快到调用上限：今天这个多维表格的长任务已用 8 次，上限 10 次
            p.alert-desc 这次执行再占 1 次。到了上限，新的请求会被拒绝，回执里会写明原因；每小时的长任务也不超过 4 次。
      section.sec〔更新规则〕
          h2.sec-title 更新规则
          span.sec-aux 对两张目标表都生效
              span.label 按字段去重
              span.check-desc 源数据里同一个键值出现多次时，只保留读取顺序靠后的一条。
            ［按钮］#dedupSwitch 按字段去重
              span.label 去重依据字段
                ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
              span.check-desc 开着时，每张目标表的更新索引默认对应这个字段；和高级选项里的「不同表的字段合并到同一行」不能同时开。
        p.hint 写入方式是每张目标表自己的选项，点上面的卡片进去选：选了更新索引字段，就是有则更新、无则新增；选「不按索引更新」，就是每次都新增。
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。适合数据量小的合并。
        ↳ 平时不显示（div#asyncHookRow）：
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示或隐藏异步回执地址
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
              div.alert-title 这个地址没有通过校验
              p.alert-desc 只接受飞书自动化里「Webhook 触发」的地址（HTTPS）。检查是不是复制全了，或者用错了别的网址。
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
              div.alert-title 这个机器人地址没有通过校验
              p.alert-desc 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址，而且必须是 HTTPS、路径以 /open-apis/bot/v2/hook/ 开头。检查是不是复制全了。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化原生节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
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
      section.sec〔生成参数时的字段预检〕
          h2.sec-title 字段预检
          span.tag#preTag 通过
              span.row-title 2 张目标表的写入字段都能写
              span.row-desc 公式结果是文本或数字、目标也是文本或数字的，不会被误拦。
        ↳ 平时不显示（div.listBox#preBad）：
              span.err-loc 其它多维表格 · 华东门店日报 · 凭证（附件）
              span.tag 运行时跳过这一列
            p.err-reason 原因：跨文件合并带不了附件字段。
            p.err-fix 修法：取消勾选「凭证」，或者把这张表放到和目标表同一个多维表格里。这一列跳过，记录的其它字段照常写入。
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "sync",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "auto_table_views": ["本月已审"],
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   "dedup_field": "订单编号",
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "sql_export": false
          │ }
          span#reqMode
            │ sync
          span#reqDedup
            │ "dedup_field": "订单编号",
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
      ［按钮］〔点击后提示：已添加一行映射，选好源字段和目标字段〕#btnAddMap + 添加字段映射
        label.label 本表更新索引字段
          ［下拉「对账单号（对应去重字段「订单编号」）」］#drillIndex 对账单号（对应去重字段「订单编号」） Source Record ID 不按索引更新（每次都新增）
        p.hint 开着「按字段去重」时，每张目标表的更新索引默认对应去重字段；它在这张表里的列名是「对账单号」。
        p.hint#drillDedupLock 已开启按字段去重，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        p.hint#drillSyncDelLock 已开启「同步删除」，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
            div.alert-title 更新索引和去重字段不是同一个字段
            p.alert-desc 这张表没有按「订单编号」更新，同一个键值的旧行不会被覆盖，可能多出重复行。
              ［按钮］#btnDrillAlign 一键对齐为「订单编号」
      p.hint#drillNoIndexNote 这张表每次执行都新增，不按索引更新；同一个配置每跑一次，这张表就会多出一批重复的行。
      section.listBox〔本表的选项〕
            span.label 合并前清空这张表
            span.check-desc#clearTblDesc 这张表按索引更新（有则更新、无则新增）时不能清空，二者只能选一个。要清空，先把上面的更新索引改成「不按索引更新」。
          ［按钮·不可点］〔不可点〕#clearTblSwitch 合并前清空这张表
            span.label 同步父子记录层级
            span.check-desc 合并后保留源表的父子关系。
          ［按钮］ 同步父子记录层级
            span.label 单选 / 多选选项自动合并
            span.check-desc 各源表的选项自动并进这张表。
          ［按钮］ 单选 / 多选选项自动合并
      ［链接］→runs.html  最近的执行
        ［按钮·不可点］〔不可点，点击后提示：已复制完整的请求体 JSON（里面有授权码，不要外传），置灰时点击提示：还有已失效的源表没处理，处理之后才能复制参数〕#btnCopyParams 复制参数 JSON
  ↳ 平时不显示（div.overlay#oldParamModal）：
  div.overlay#oldParamModal
      h2.modal-title#oldParamTitle 导入原版参数
        p.hint 粘贴此前生成的请求体 JSON，源表、目标表与高级选项都会填回页面，不用从头重配。
        pre.code-box
          │ {
          │   "parameters": {
          │     "base_id": "bascnDemo82k",
          │     "table_list": ["tblHdDaily01", "tblHbDaily02", "tblHnDaily03", "tblHxDaily04"],
          │     "（从略）": "目标表、写入字段等其余参数",
          │     "base_token": "pt-••••••••••••••",
          │     "delete_not_in_source": true
          │   }
          │ }
            div.alert-title 带回的参数里开着「同步删除」
            p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。填回后页面顶部会一直显示高危提示；不需要的话，在高级选项里关掉它。
        ［复选框·未勾］#oldParamAck 已知晓：填回后「同步删除」是开着的，无法撤销
              span.row-title 已带回
              span.row-desc 3 张源表、2 张目标表、9 个字段映射，以及 8 项高级功能里的「同步删除」
            span.tag 完整
              span.row-title 找不到源表「华西门店日报」
              span.row-desc 它已被删除或改名。填回后会标成「已失效」，处理之后才能复制参数，不用手改表 ID。
            span.tag 要处理
              span.row-title 暂时不支持的项
              span.row-desc 没有。遇到时会在这一行逐项列出来，不会悄悄跳过。
            span.tag 无
        ［按钮］ 取消
        ［按钮·不可点］〔不可点，点击后提示：已把旧参数填回页面，高级选项都保留，置灰时点击提示：先勾选「已知晓」才能填回〕#btnOldParamOk 确认填回
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 这张表改用「每次都新增」？
            div.alert-title 以后每次执行都会把源表数据原样新增到「财务对账快照表」
            p.alert-desc 这张表不再按索引更新，同一个配置每跑一次，它就会多出一批重复的行。只适合它每次执行前都会清空的情况；其它目标表不受影响。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认改用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-params.html?d6=1&hook=bad

```
        ［按钮］ 定时合并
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
        ［按钮］ 导入原版参数
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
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
          label.label 自动纳入的表用的视图名（可不填）
          ［输入框「本月已审」］
          p.hint 多个视图名用逗号分开。自动纳入的表按先后顺序，取它里面找得到的第一个；都找不到就合并整张表，回执里写明每张表用的是哪个视图。
              span.row-title 华东门店日报
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
              span.row-title 华北门店日报
                ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
              span.row-title 华南门店日报
                ［下拉「全部记录（449 行）」］ 全部记录（449 行） 本月已审（77 行）
                span.row-title 其它多维表格的 3 张表
                span.row-desc 来自下面粘贴的外部文件 · 4,650 行
              span.row-title 华西门店日报
              span.gone-why 以前选过，现在已被删除或改名。处理之后才能复制参数。
              ［按钮］〔点击后提示：已重新选了改名后的「华西门店周报」〕#btnReselectGone 重新选表
          p.hint 每张源表可以选一个视图；不选就按全部记录。
            span.sec-aux 来自其它多维表格的源表：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格的信息，可以粘贴到另一个文件的配置里〕 导出本表信息
            ［按钮］〔点击后提示：已展开粘贴框：把另一个多维表格导出的信息贴进来〕 粘贴其它文件的信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：只能在同一个目标多维表格里多选；写几张表，就算几次调用〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」去重更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 3 个字段 · 金额与日期 · 按「订单编号」去重更新 配置字段
        p.hint 点任意一张目标表的卡片，进去单独配字段映射、清空和更新索引。这次要写 2 张表，按 2 次调用计；其中任何一张正有任务在执行时，这次合并不启动。
        ↳ 平时不显示（div.alert#limitAlert）：
            div.alert-title 快到调用上限：今天这个多维表格的长任务已用 8 次，上限 10 次
            p.alert-desc 这次执行再占 1 次。到了上限，新的请求会被拒绝，回执里会写明原因；每小时的长任务也不超过 4 次。
      section.sec〔更新规则〕
          h2.sec-title 更新规则
          span.sec-aux 对两张目标表都生效
              span.label 按字段去重
              span.check-desc 源数据里同一个键值出现多次时，只保留读取顺序靠后的一条。
            ［按钮］#dedupSwitch 按字段去重
              span.label 去重依据字段
                ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
              span.check-desc 开着时，每张目标表的更新索引默认对应这个字段；和高级选项里的「不同表的字段合并到同一行」不能同时开。
        p.hint 写入方式是每张目标表自己的选项，点上面的卡片进去选：选了更新索引字段，就是有则更新、无则新增；选「不按索引更新」，就是每次都新增。
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。适合数据量小的合并。
        ↳ 平时不显示（div#asyncHookRow）：
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示或隐藏异步回执地址
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
              div.alert-title 这个地址没有通过校验
              p.alert-desc 只接受飞书自动化里「Webhook 触发」的地址（HTTPS）。检查是不是复制全了，或者用错了别的网址。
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
        ［按钮］〔已展开〕 飞书群机器人回执推送（可选） 仅异常时推送
          label.label 飞书群自定义机器人 Webhook URL
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0000」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示或隐藏 Webhook URL
          p.hint 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址。地址只随请求内容发送，不会出现在网址里。
              div.alert-title 这个机器人地址没有通过校验
              p.alert-desc 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址，而且必须是 HTTPS、路径以 /open-apis/bot/v2/hook/ 开头。检查是不是复制全了。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化原生节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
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
      section.sec〔生成参数时的字段预检〕
          h2.sec-title 字段预检
          span.tag#preTag 通过
              span.row-title 2 张目标表的写入字段都能写
              span.row-desc 公式结果是文本或数字、目标也是文本或数字的，不会被误拦。
        ↳ 平时不显示（div.listBox#preBad）：
              span.err-loc 其它多维表格 · 华东门店日报 · 凭证（附件）
              span.tag 运行时跳过这一列
            p.err-reason 原因：跨文件合并带不了附件字段。
            p.err-fix 修法：取消勾选「凭证」，或者把这张表放到和目标表同一个多维表格里。这一列跳过，记录的其它字段照常写入。
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "sync",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "auto_table_views": ["本月已审"],
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   "dedup_field": "订单编号",
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "sql_export": false
          │ }
          span#reqMode
            │ sync
          span#reqDedup
            │ "dedup_field": "订单编号",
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
      ［按钮］〔点击后提示：已添加一行映射，选好源字段和目标字段〕#btnAddMap + 添加字段映射
        label.label 本表更新索引字段
          ［下拉「对账单号（对应去重字段「订单编号」）」］#drillIndex 对账单号（对应去重字段「订单编号」） Source Record ID 不按索引更新（每次都新增）
        p.hint 开着「按字段去重」时，每张目标表的更新索引默认对应去重字段；它在这张表里的列名是「对账单号」。
        p.hint#drillDedupLock 已开启按字段去重，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        p.hint#drillSyncDelLock 已开启「同步删除」，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
            div.alert-title 更新索引和去重字段不是同一个字段
            p.alert-desc 这张表没有按「订单编号」更新，同一个键值的旧行不会被覆盖，可能多出重复行。
              ［按钮］#btnDrillAlign 一键对齐为「订单编号」
      p.hint#drillNoIndexNote 这张表每次执行都新增，不按索引更新；同一个配置每跑一次，这张表就会多出一批重复的行。
      section.listBox〔本表的选项〕
            span.label 合并前清空这张表
            span.check-desc#clearTblDesc 这张表按索引更新（有则更新、无则新增）时不能清空，二者只能选一个。要清空，先把上面的更新索引改成「不按索引更新」。
          ［按钮·不可点］〔不可点〕#clearTblSwitch 合并前清空这张表
            span.label 同步父子记录层级
            span.check-desc 合并后保留源表的父子关系。
          ［按钮］ 同步父子记录层级
            span.label 单选 / 多选选项自动合并
            span.check-desc 各源表的选项自动并进这张表。
          ［按钮］ 单选 / 多选选项自动合并
      ［链接］→runs.html  最近的执行
        ［按钮·不可点］〔不可点，点击后提示：已复制完整的请求体 JSON（里面有授权码，不要外传），置灰时点击提示：还有已失效的源表没处理，处理之后才能复制参数〕#btnCopyParams 复制参数 JSON
  ↳ 平时不显示（div.overlay#oldParamModal）：
  div.overlay#oldParamModal
      h2.modal-title#oldParamTitle 导入原版参数
        p.hint 粘贴此前生成的请求体 JSON，源表、目标表与高级选项都会填回页面，不用从头重配。
        pre.code-box
          │ {
          │   "parameters": {
          │     "base_id": "bascnDemo82k",
          │     "table_list": ["tblHdDaily01", "tblHbDaily02", "tblHnDaily03", "tblHxDaily04"],
          │     "（从略）": "目标表、写入字段等其余参数",
          │     "base_token": "pt-••••••••••••••",
          │     "delete_not_in_source": true
          │   }
          │ }
            div.alert-title 带回的参数里开着「同步删除」
            p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。填回后页面顶部会一直显示高危提示；不需要的话，在高级选项里关掉它。
        ［复选框·未勾］#oldParamAck 已知晓：填回后「同步删除」是开着的，无法撤销
              span.row-title 已带回
              span.row-desc 3 张源表、2 张目标表、9 个字段映射，以及 8 项高级功能里的「同步删除」
            span.tag 完整
              span.row-title 找不到源表「华西门店日报」
              span.row-desc 它已被删除或改名。填回后会标成「已失效」，处理之后才能复制参数，不用手改表 ID。
            span.tag 要处理
              span.row-title 暂时不支持的项
              span.row-desc 没有。遇到时会在这一行逐项列出来，不会悄悄跳过。
            span.tag 无
        ［按钮］ 取消
        ［按钮·不可点］〔不可点，点击后提示：已把旧参数填回页面，高级选项都保留，置灰时点击提示：先勾选「已知晓」才能填回〕#btnOldParamOk 确认填回
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 这张表改用「每次都新增」？
            div.alert-title 以后每次执行都会把源表数据原样新增到「财务对账快照表」
            p.alert-desc 这张表不再按索引更新，同一个配置每跑一次，它就会多出一批重复的行。只适合它每次执行前都会清空的情况；其它目标表不受影响。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认改用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-params.html?em=async&hook=bad

```
        ［按钮］ 定时合并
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
        ［按钮］ 导入原版参数
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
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
          label.label 自动纳入的表用的视图名（可不填）
          ［输入框「本月已审」］
          p.hint 多个视图名用逗号分开。自动纳入的表按先后顺序，取它里面找得到的第一个；都找不到就合并整张表，回执里写明每张表用的是哪个视图。
              span.row-title 华东门店日报
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
              span.row-title 华北门店日报
                ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
              span.row-title 华南门店日报
                ［下拉「全部记录（449 行）」］ 全部记录（449 行） 本月已审（77 行）
                span.row-title 其它多维表格的 3 张表
                span.row-desc 来自下面粘贴的外部文件 · 4,650 行
              span.row-title 华西门店日报
              span.gone-why 以前选过，现在已被删除或改名。处理之后才能复制参数。
              ［按钮］〔点击后提示：已重新选了改名后的「华西门店周报」〕#btnReselectGone 重新选表
          p.hint 每张源表可以选一个视图；不选就按全部记录。
            span.sec-aux 来自其它多维表格的源表：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格的信息，可以粘贴到另一个文件的配置里〕 导出本表信息
            ［按钮］〔点击后提示：已展开粘贴框：把另一个多维表格导出的信息贴进来〕 粘贴其它文件的信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：只能在同一个目标多维表格里多选；写几张表，就算几次调用〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」去重更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 3 个字段 · 金额与日期 · 按「订单编号」去重更新 配置字段
        p.hint 点任意一张目标表的卡片，进去单独配字段映射、清空和更新索引。这次要写 2 张表，按 2 次调用计；其中任何一张正有任务在执行时，这次合并不启动。
        ↳ 平时不显示（div.alert#limitAlert）：
            div.alert-title 快到调用上限：今天这个多维表格的长任务已用 8 次，上限 10 次
            p.alert-desc 这次执行再占 1 次。到了上限，新的请求会被拒绝，回执里会写明原因；每小时的长任务也不超过 4 次。
      section.sec〔更新规则〕
          h2.sec-title 更新规则
          span.sec-aux 对两张目标表都生效
              span.label 按字段去重
              span.check-desc 源数据里同一个键值出现多次时，只保留读取顺序靠后的一条。
            ［按钮］#dedupSwitch 按字段去重
              span.label 去重依据字段
                ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
              span.check-desc 开着时，每张目标表的更新索引默认对应这个字段；和高级选项里的「不同表的字段合并到同一行」不能同时开。
        p.hint 写入方式是每张目标表自己的选项，点上面的卡片进去选：选了更新索引字段，就是有则更新、无则新增；选「不按索引更新」，就是每次都新增。
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］ 同步
            ［按钮］〔当前〕 异步
        p.hint#execHint 异步：请求马上返回，服务端在后台执行，完成后把结果回执到你填的地址。适合数据量大的合并。
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示或隐藏异步回执地址
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
              div.alert-title 这个地址没有通过校验
              p.alert-desc 只接受飞书自动化里「Webhook 触发」的地址（HTTPS）。检查是不是复制全了，或者用错了别的网址。
          div.alert-title#sizeTitle 已按异步执行生成参数
          p.alert-desc#sizeDesc 这次有 6,800 行，超过 3,000 行，适合异步。
          ↳ 平时不显示（div.alert-actions）：
            ［按钮］#btnUseAsync 改用异步执行
      section.sec〔授权码配置〕
          label.label 多维表格授权码（PersonalBaseToken）
            span.req *
          ［按钮］ 拿不到授权码？
          ［输入框「DEMO-TOKEN-0000000000」］#tokenInput 多维表格授权码
          ［按钮］ 显示或隐藏授权码
        p.hint 仅文档所有者/管理员可在多维表格网页端生成；第一次查看「最近的执行」时还要用它验证一次，创建任务管理凭据。
      section.listBox〔执行回执消息推送配置〕
        ［按钮］〔已展开〕 飞书群机器人回执推送（可选） 仅异常时推送
          label.label 飞书群自定义机器人 Webhook URL
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0000」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示或隐藏 Webhook URL
          p.hint 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址。地址只随请求内容发送，不会出现在网址里。
              div.alert-title 这个机器人地址没有通过校验
              p.alert-desc 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址，而且必须是 HTTPS、路径以 /open-apis/bot/v2/hook/ 开头。检查是不是复制全了。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化原生节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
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
      section.sec〔生成参数时的字段预检〕
          h2.sec-title 字段预检
          span.tag#preTag 通过
              span.row-title 2 张目标表的写入字段都能写
              span.row-desc 公式结果是文本或数字、目标也是文本或数字的，不会被误拦。
        ↳ 平时不显示（div.listBox#preBad）：
              span.err-loc 其它多维表格 · 华东门店日报 · 凭证（附件）
              span.tag 运行时跳过这一列
            p.err-reason 原因：跨文件合并带不了附件字段。
            p.err-fix 修法：取消勾选「凭证」，或者把这张表放到和目标表同一个多维表格里。这一列跳过，记录的其它字段照常写入。
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "async",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "auto_table_views": ["本月已审"],
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   "dedup_field": "订单编号",
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "webhook_url": "••••••••••••••",
          │   "sql_export": false
          │ }
          span#reqMode
            │ async
          span#reqDedup
            │ "dedup_field": "订单编号",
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
      ［按钮］〔点击后提示：已添加一行映射，选好源字段和目标字段〕#btnAddMap + 添加字段映射
        label.label 本表更新索引字段
          ［下拉「对账单号（对应去重字段「订单编号」）」］#drillIndex 对账单号（对应去重字段「订单编号」） Source Record ID 不按索引更新（每次都新增）
        p.hint 开着「按字段去重」时，每张目标表的更新索引默认对应去重字段；它在这张表里的列名是「对账单号」。
        p.hint#drillDedupLock 已开启按字段去重，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        p.hint#drillSyncDelLock 已开启「同步删除」，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
            div.alert-title 更新索引和去重字段不是同一个字段
            p.alert-desc 这张表没有按「订单编号」更新，同一个键值的旧行不会被覆盖，可能多出重复行。
              ［按钮］#btnDrillAlign 一键对齐为「订单编号」
      p.hint#drillNoIndexNote 这张表每次执行都新增，不按索引更新；同一个配置每跑一次，这张表就会多出一批重复的行。
      section.listBox〔本表的选项〕
            span.label 合并前清空这张表
            span.check-desc#clearTblDesc 这张表按索引更新（有则更新、无则新增）时不能清空，二者只能选一个。要清空，先把上面的更新索引改成「不按索引更新」。
          ［按钮·不可点］〔不可点〕#clearTblSwitch 合并前清空这张表
            span.label 同步父子记录层级
            span.check-desc 合并后保留源表的父子关系。
          ［按钮］ 同步父子记录层级
            span.label 单选 / 多选选项自动合并
            span.check-desc 各源表的选项自动并进这张表。
          ［按钮］ 单选 / 多选选项自动合并
      ［链接］→runs.html  最近的执行
        ［按钮·不可点］〔不可点，点击后提示：已复制完整的请求体 JSON（里面有授权码，不要外传），置灰时点击提示：还有已失效的源表没处理，处理之后才能复制参数〕#btnCopyParams 复制参数 JSON
  ↳ 平时不显示（div.overlay#oldParamModal）：
  div.overlay#oldParamModal
      h2.modal-title#oldParamTitle 导入原版参数
        p.hint 粘贴此前生成的请求体 JSON，源表、目标表与高级选项都会填回页面，不用从头重配。
        pre.code-box
          │ {
          │   "parameters": {
          │     "base_id": "bascnDemo82k",
          │     "table_list": ["tblHdDaily01", "tblHbDaily02", "tblHnDaily03", "tblHxDaily04"],
          │     "（从略）": "目标表、写入字段等其余参数",
          │     "base_token": "pt-••••••••••••••",
          │     "delete_not_in_source": true
          │   }
          │ }
            div.alert-title 带回的参数里开着「同步删除」
            p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。填回后页面顶部会一直显示高危提示；不需要的话，在高级选项里关掉它。
        ［复选框·未勾］#oldParamAck 已知晓：填回后「同步删除」是开着的，无法撤销
              span.row-title 已带回
              span.row-desc 3 张源表、2 张目标表、9 个字段映射，以及 8 项高级功能里的「同步删除」
            span.tag 完整
              span.row-title 找不到源表「华西门店日报」
              span.row-desc 它已被删除或改名。填回后会标成「已失效」，处理之后才能复制参数，不用手改表 ID。
            span.tag 要处理
              span.row-title 暂时不支持的项
              span.row-desc 没有。遇到时会在这一行逐项列出来，不会悄悄跳过。
            span.tag 无
        ［按钮］ 取消
        ［按钮·不可点］〔不可点，点击后提示：已把旧参数填回页面，高级选项都保留，置灰时点击提示：先勾选「已知晓」才能填回〕#btnOldParamOk 确认填回
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 这张表改用「每次都新增」？
            div.alert-title 以后每次执行都会把源表数据原样新增到「财务对账快照表」
            p.alert-desc 这张表不再按索引更新，同一个配置每跑一次，它就会多出一批重复的行。只适合它每次执行前都会清空的情况；其它目标表不受影响。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认改用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-params.html?precheck=fail

```
        ［按钮］ 定时合并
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
        ［按钮］ 导入原版参数
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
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
          label.label 自动纳入的表用的视图名（可不填）
          ［输入框「本月已审」］
          p.hint 多个视图名用逗号分开。自动纳入的表按先后顺序，取它里面找得到的第一个；都找不到就合并整张表，回执里写明每张表用的是哪个视图。
              span.row-title 华东门店日报
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
              span.row-title 华北门店日报
                ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
              span.row-title 华南门店日报
                ［下拉「全部记录（449 行）」］ 全部记录（449 行） 本月已审（77 行）
                span.row-title 其它多维表格的 3 张表
                span.row-desc 来自下面粘贴的外部文件 · 4,650 行
              span.row-title 华西门店日报
              span.gone-why 以前选过，现在已被删除或改名。处理之后才能复制参数。
              ［按钮］〔点击后提示：已重新选了改名后的「华西门店周报」〕#btnReselectGone 重新选表
          p.hint 每张源表可以选一个视图；不选就按全部记录。
            span.sec-aux 来自其它多维表格的源表：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格的信息，可以粘贴到另一个文件的配置里〕 导出本表信息
            ［按钮］〔点击后提示：已展开粘贴框：把另一个多维表格导出的信息贴进来〕 粘贴其它文件的信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：只能在同一个目标多维表格里多选；写几张表，就算几次调用〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」去重更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 3 个字段 · 金额与日期 · 按「订单编号」去重更新 配置字段
        p.hint 点任意一张目标表的卡片，进去单独配字段映射、清空和更新索引。这次要写 2 张表，按 2 次调用计；其中任何一张正有任务在执行时，这次合并不启动。
        ↳ 平时不显示（div.alert#limitAlert）：
            div.alert-title 快到调用上限：今天这个多维表格的长任务已用 8 次，上限 10 次
            p.alert-desc 这次执行再占 1 次。到了上限，新的请求会被拒绝，回执里会写明原因；每小时的长任务也不超过 4 次。
      section.sec〔更新规则〕
          h2.sec-title 更新规则
          span.sec-aux 对两张目标表都生效
              span.label 按字段去重
              span.check-desc 源数据里同一个键值出现多次时，只保留读取顺序靠后的一条。
            ［按钮］#dedupSwitch 按字段去重
              span.label 去重依据字段
                ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
              span.check-desc 开着时，每张目标表的更新索引默认对应这个字段；和高级选项里的「不同表的字段合并到同一行」不能同时开。
        p.hint 写入方式是每张目标表自己的选项，点上面的卡片进去选：选了更新索引字段，就是有则更新、无则新增；选「不按索引更新」，就是每次都新增。
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。适合数据量小的合并。
        ↳ 平时不显示（div#asyncHookRow）：
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示或隐藏异步回执地址
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
              div.alert-title 这个地址没有通过校验
              p.alert-desc 只接受飞书自动化里「Webhook 触发」的地址（HTTPS）。检查是不是复制全了，或者用错了别的网址。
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
              div.alert-title 这个机器人地址没有通过校验
              p.alert-desc 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址，而且必须是 HTTPS、路径以 /open-apis/bot/v2/hook/ 开头。检查是不是复制全了。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化原生节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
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
      section.sec〔生成参数时的字段预检〕
          h2.sec-title 字段预检
          span.tag#preTag 1 项要注意
        ↳ 平时不显示（div.listBox#preOk）：
              span.row-title 2 张目标表的写入字段都能写
              span.row-desc 公式结果是文本或数字、目标也是文本或数字的，不会被误拦。
              span.err-loc 其它多维表格 · 华东门店日报 · 凭证（附件）
              span.tag 运行时跳过这一列
            p.err-reason 原因：跨文件合并带不了附件字段。
            p.err-fix 修法：取消勾选「凭证」，或者把这张表放到和目标表同一个多维表格里。这一列跳过，记录的其它字段照常写入。
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "sync",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "auto_table_views": ["本月已审"],
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   "dedup_field": "订单编号",
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "sql_export": false
          │ }
          span#reqMode
            │ sync
          span#reqDedup
            │ "dedup_field": "订单编号",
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
      ［按钮］〔点击后提示：已添加一行映射，选好源字段和目标字段〕#btnAddMap + 添加字段映射
        label.label 本表更新索引字段
          ［下拉「对账单号（对应去重字段「订单编号」）」］#drillIndex 对账单号（对应去重字段「订单编号」） Source Record ID 不按索引更新（每次都新增）
        p.hint 开着「按字段去重」时，每张目标表的更新索引默认对应去重字段；它在这张表里的列名是「对账单号」。
        p.hint#drillDedupLock 已开启按字段去重，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        p.hint#drillSyncDelLock 已开启「同步删除」，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
            div.alert-title 更新索引和去重字段不是同一个字段
            p.alert-desc 这张表没有按「订单编号」更新，同一个键值的旧行不会被覆盖，可能多出重复行。
              ［按钮］#btnDrillAlign 一键对齐为「订单编号」
      p.hint#drillNoIndexNote 这张表每次执行都新增，不按索引更新；同一个配置每跑一次，这张表就会多出一批重复的行。
      section.listBox〔本表的选项〕
            span.label 合并前清空这张表
            span.check-desc#clearTblDesc 这张表按索引更新（有则更新、无则新增）时不能清空，二者只能选一个。要清空，先把上面的更新索引改成「不按索引更新」。
          ［按钮·不可点］〔不可点〕#clearTblSwitch 合并前清空这张表
            span.label 同步父子记录层级
            span.check-desc 合并后保留源表的父子关系。
          ［按钮］ 同步父子记录层级
            span.label 单选 / 多选选项自动合并
            span.check-desc 各源表的选项自动并进这张表。
          ［按钮］ 单选 / 多选选项自动合并
      ［链接］→runs.html  最近的执行
        ［按钮·不可点］〔不可点，点击后提示：已复制完整的请求体 JSON（里面有授权码，不要外传），置灰时点击提示：还有已失效的源表没处理，处理之后才能复制参数〕#btnCopyParams 复制参数 JSON
  ↳ 平时不显示（div.overlay#oldParamModal）：
  div.overlay#oldParamModal
      h2.modal-title#oldParamTitle 导入原版参数
        p.hint 粘贴此前生成的请求体 JSON，源表、目标表与高级选项都会填回页面，不用从头重配。
        pre.code-box
          │ {
          │   "parameters": {
          │     "base_id": "bascnDemo82k",
          │     "table_list": ["tblHdDaily01", "tblHbDaily02", "tblHnDaily03", "tblHxDaily04"],
          │     "（从略）": "目标表、写入字段等其余参数",
          │     "base_token": "pt-••••••••••••••",
          │     "delete_not_in_source": true
          │   }
          │ }
            div.alert-title 带回的参数里开着「同步删除」
            p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。填回后页面顶部会一直显示高危提示；不需要的话，在高级选项里关掉它。
        ［复选框·未勾］#oldParamAck 已知晓：填回后「同步删除」是开着的，无法撤销
              span.row-title 已带回
              span.row-desc 3 张源表、2 张目标表、9 个字段映射，以及 8 项高级功能里的「同步删除」
            span.tag 完整
              span.row-title 找不到源表「华西门店日报」
              span.row-desc 它已被删除或改名。填回后会标成「已失效」，处理之后才能复制参数，不用手改表 ID。
            span.tag 要处理
              span.row-title 暂时不支持的项
              span.row-desc 没有。遇到时会在这一行逐项列出来，不会悄悄跳过。
            span.tag 无
        ［按钮］ 取消
        ［按钮·不可点］〔不可点，点击后提示：已把旧参数填回页面，高级选项都保留，置灰时点击提示：先勾选「已知晓」才能填回〕#btnOldParamOk 确认填回
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 这张表改用「每次都新增」？
            div.alert-title 以后每次执行都会把源表数据原样新增到「财务对账快照表」
            p.alert-desc 这张表不再按索引更新，同一个配置每跑一次，它就会多出一批重复的行。只适合它每次执行前都会清空的情况；其它目标表不受影响。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认改用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-params.html?dedup=0

```
        ［按钮］ 定时合并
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
        ［按钮］ 导入原版参数
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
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
          label.label 自动纳入的表用的视图名（可不填）
          ［输入框「本月已审」］
          p.hint 多个视图名用逗号分开。自动纳入的表按先后顺序，取它里面找得到的第一个；都找不到就合并整张表，回执里写明每张表用的是哪个视图。
              span.row-title 华东门店日报
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
              span.row-title 华北门店日报
                ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
              span.row-title 华南门店日报
                ［下拉「全部记录（449 行）」］ 全部记录（449 行） 本月已审（77 行）
                span.row-title 其它多维表格的 3 张表
                span.row-desc 来自下面粘贴的外部文件 · 4,650 行
              span.row-title 华西门店日报
              span.gone-why 以前选过，现在已被删除或改名。处理之后才能复制参数。
              ［按钮］〔点击后提示：已重新选了改名后的「华西门店周报」〕#btnReselectGone 重新选表
          p.hint 每张源表可以选一个视图；不选就按全部记录。
            span.sec-aux 来自其它多维表格的源表：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格的信息，可以粘贴到另一个文件的配置里〕 导出本表信息
            ［按钮］〔点击后提示：已展开粘贴框：把另一个多维表格导出的信息贴进来〕 粘贴其它文件的信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：只能在同一个目标多维表格里多选；写几张表，就算几次调用〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 3 个字段 · 金额与日期 · 按「订单编号」更新 配置字段
        p.hint 点任意一张目标表的卡片，进去单独配字段映射、清空和更新索引。这次要写 2 张表，按 2 次调用计；其中任何一张正有任务在执行时，这次合并不启动。
        ↳ 平时不显示（div.alert#limitAlert）：
            div.alert-title 快到调用上限：今天这个多维表格的长任务已用 8 次，上限 10 次
            p.alert-desc 这次执行再占 1 次。到了上限，新的请求会被拒绝，回执里会写明原因；每小时的长任务也不超过 4 次。
      section.sec〔更新规则〕
          h2.sec-title 更新规则
          span.sec-aux 对两张目标表都生效
              span.label 按字段去重
              span.check-desc 源数据里同一个键值出现多次时，只保留读取顺序靠后的一条。
            ［按钮］#dedupSwitch 按字段去重
          ↳ 平时不显示（div.opt-row#dedupRow）：
              span.label 去重依据字段
                ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
              span.check-desc 开着时，每张目标表的更新索引默认对应这个字段；和高级选项里的「不同表的字段合并到同一行」不能同时开。
        p.hint 写入方式是每张目标表自己的选项，点上面的卡片进去选：选了更新索引字段，就是有则更新、无则新增；选「不按索引更新」，就是每次都新增。
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。适合数据量小的合并。
        ↳ 平时不显示（div#asyncHookRow）：
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示或隐藏异步回执地址
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
              div.alert-title 这个地址没有通过校验
              p.alert-desc 只接受飞书自动化里「Webhook 触发」的地址（HTTPS）。检查是不是复制全了，或者用错了别的网址。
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
              div.alert-title 这个机器人地址没有通过校验
              p.alert-desc 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址，而且必须是 HTTPS、路径以 /open-apis/bot/v2/hook/ 开头。检查是不是复制全了。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化原生节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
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
      section.sec〔生成参数时的字段预检〕
          h2.sec-title 字段预检
          span.tag#preTag 通过
              span.row-title 2 张目标表的写入字段都能写
              span.row-desc 公式结果是文本或数字、目标也是文本或数字的，不会被误拦。
        ↳ 平时不显示（div.listBox#preBad）：
              span.err-loc 其它多维表格 · 华东门店日报 · 凭证（附件）
              span.tag 运行时跳过这一列
            p.err-reason 原因：跨文件合并带不了附件字段。
            p.err-fix 修法：取消勾选「凭证」，或者把这张表放到和目标表同一个多维表格里。这一列跳过，记录的其它字段照常写入。
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "sync",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "auto_table_views": ["本月已审"],
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "sql_export": false
          │ }
          span#reqMode
            │ sync
          ↳ 平时不显示（span#reqDedup）：
          span#reqDedup
            │ "dedup_field": "订单编号",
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
      ［按钮］〔点击后提示：已添加一行映射，选好源字段和目标字段〕#btnAddMap + 添加字段映射
        label.label 本表更新索引字段
          ［下拉「对账单号（对应去重字段「订单编号」）」］#drillIndex 对账单号（对应去重字段「订单编号」） Source Record ID 不按索引更新（每次都新增）
        p.hint 开着「按字段去重」时，每张目标表的更新索引默认对应去重字段；它在这张表里的列名是「对账单号」。
        p.hint#drillDedupLock 已开启按字段去重，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        p.hint#drillSyncDelLock 已开启「同步删除」，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
            div.alert-title 更新索引和去重字段不是同一个字段
            p.alert-desc 这张表没有按「订单编号」更新，同一个键值的旧行不会被覆盖，可能多出重复行。
              ［按钮］#btnDrillAlign 一键对齐为「订单编号」
      p.hint#drillNoIndexNote 这张表每次执行都新增，不按索引更新；同一个配置每跑一次，这张表就会多出一批重复的行。
      section.listBox〔本表的选项〕
            span.label 合并前清空这张表
            span.check-desc#clearTblDesc 这张表按索引更新（有则更新、无则新增）时不能清空，二者只能选一个。要清空，先把上面的更新索引改成「不按索引更新」。
          ［按钮·不可点］〔不可点〕#clearTblSwitch 合并前清空这张表
            span.label 同步父子记录层级
            span.check-desc 合并后保留源表的父子关系。
          ［按钮］ 同步父子记录层级
            span.label 单选 / 多选选项自动合并
            span.check-desc 各源表的选项自动并进这张表。
          ［按钮］ 单选 / 多选选项自动合并
      ［链接］→runs.html  最近的执行
        ［按钮·不可点］〔不可点，点击后提示：已复制完整的请求体 JSON（里面有授权码，不要外传），置灰时点击提示：还有已失效的源表没处理，处理之后才能复制参数〕#btnCopyParams 复制参数 JSON
  ↳ 平时不显示（div.overlay#oldParamModal）：
  div.overlay#oldParamModal
      h2.modal-title#oldParamTitle 导入原版参数
        p.hint 粘贴此前生成的请求体 JSON，源表、目标表与高级选项都会填回页面，不用从头重配。
        pre.code-box
          │ {
          │   "parameters": {
          │     "base_id": "bascnDemo82k",
          │     "table_list": ["tblHdDaily01", "tblHbDaily02", "tblHnDaily03", "tblHxDaily04"],
          │     "（从略）": "目标表、写入字段等其余参数",
          │     "base_token": "pt-••••••••••••••",
          │     "delete_not_in_source": true
          │   }
          │ }
            div.alert-title 带回的参数里开着「同步删除」
            p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。填回后页面顶部会一直显示高危提示；不需要的话，在高级选项里关掉它。
        ［复选框·未勾］#oldParamAck 已知晓：填回后「同步删除」是开着的，无法撤销
              span.row-title 已带回
              span.row-desc 3 张源表、2 张目标表、9 个字段映射，以及 8 项高级功能里的「同步删除」
            span.tag 完整
              span.row-title 找不到源表「华西门店日报」
              span.row-desc 它已被删除或改名。填回后会标成「已失效」，处理之后才能复制参数，不用手改表 ID。
            span.tag 要处理
              span.row-title 暂时不支持的项
              span.row-desc 没有。遇到时会在这一行逐项列出来，不会悄悄跳过。
            span.tag 无
        ［按钮］ 取消
        ［按钮·不可点］〔不可点，点击后提示：已把旧参数填回页面，高级选项都保留，置灰时点击提示：先勾选「已知晓」才能填回〕#btnOldParamOk 确认填回
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 这张表改用「每次都新增」？
            div.alert-title 以后每次执行都会把源表数据原样新增到「财务对账快照表」
            p.alert-desc 这张表不再按索引更新，同一个配置每跑一次，它就会多出一批重复的行。只适合它每次执行前都会清空的情况；其它目标表不受影响。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认改用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-params.html?new=2&clear=1

```
        ［按钮］ 定时合并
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
        ［按钮］ 导入原版参数
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
      ↳ 平时不显示（div.alert#dangerTopBar）：
          div.alert-title 高危参数：已开启「同步删除」
          p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。让自动化跑起来之前，先并行对账。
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
          label.label 自动纳入的表用的视图名（可不填）
          ［输入框「本月已审」］
          p.hint 多个视图名用逗号分开。自动纳入的表按先后顺序，取它里面找得到的第一个；都找不到就合并整张表，回执里写明每张表用的是哪个视图。
              span.row-title 华东门店日报
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行） 本月已审（312 行）
              span.row-title 华北门店日报
                ［下拉「全部记录（415 行）」］ 全部记录（415 行） 本月已审（98 行）
              span.row-title 华南门店日报
                ［下拉「全部记录（449 行）」］ 全部记录（449 行） 本月已审（77 行）
                span.row-title 其它多维表格的 3 张表
                span.row-desc 来自下面粘贴的外部文件 · 4,650 行
              span.row-title 华西门店日报
              span.gone-why 以前选过，现在已被删除或改名。处理之后才能复制参数。
              ［按钮］〔点击后提示：已重新选了改名后的「华西门店周报」〕#btnReselectGone 重新选表
          p.hint 每张源表可以选一个视图；不选就按全部记录。
            span.sec-aux 来自其它多维表格的源表：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格的信息，可以粘贴到另一个文件的配置里〕 导出本表信息
            ［按钮］〔点击后提示：已展开粘贴框：把另一个多维表格导出的信息贴进来〕 粘贴其它文件的信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：只能在同一个目标多维表格里多选；写几张表，就算几次调用〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 3 个字段 · 金额与日期 · 每次都新增 · 合并前清空 配置字段
        p.hint 点任意一张目标表的卡片，进去单独配字段映射、清空和更新索引。这次要写 2 张表，按 2 次调用计；其中任何一张正有任务在执行时，这次合并不启动。
        ↳ 平时不显示（div.alert#limitAlert）：
            div.alert-title 快到调用上限：今天这个多维表格的长任务已用 8 次，上限 10 次
            p.alert-desc 这次执行再占 1 次。到了上限，新的请求会被拒绝，回执里会写明原因；每小时的长任务也不超过 4 次。
      section.sec〔更新规则〕
          h2.sec-title 更新规则
          span.sec-aux 对两张目标表都生效
              span.label 按字段去重
              span.check-desc 源数据里同一个键值出现多次时，只保留读取顺序靠后的一条。
            ［按钮］#dedupSwitch 按字段去重
          ↳ 平时不显示（div.opt-row#dedupRow）：
              span.label 去重依据字段
                ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
              span.check-desc 开着时，每张目标表的更新索引默认对应这个字段；和高级选项里的「不同表的字段合并到同一行」不能同时开。
        p.hint 写入方式是每张目标表自己的选项，点上面的卡片进去选：选了更新索引字段，就是有则更新、无则新增；选「不按索引更新」，就是每次都新增。
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。适合数据量小的合并。
        ↳ 平时不显示（div#asyncHookRow）：
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示或隐藏异步回执地址
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
              div.alert-title 这个地址没有通过校验
              p.alert-desc 只接受飞书自动化里「Webhook 触发」的地址（HTTPS）。检查是不是复制全了，或者用错了别的网址。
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
              div.alert-title 这个机器人地址没有通过校验
              p.alert-desc 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址，而且必须是 HTTPS、路径以 /open-apis/bot/v2/hook/ 开头。检查是不是复制全了。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化原生节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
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
      section.sec〔生成参数时的字段预检〕
          h2.sec-title 字段预检
          span.tag#preTag 通过
              span.row-title 2 张目标表的写入字段都能写
              span.row-desc 公式结果是文本或数字、目标也是文本或数字的，不会被误拦。
        ↳ 平时不显示（div.listBox#preBad）：
              span.err-loc 其它多维表格 · 华东门店日报 · 凭证（附件）
              span.tag 运行时跳过这一列
            p.err-reason 原因：跨文件合并带不了附件字段。
            p.err-fix 修法：取消勾选「凭证」，或者把这张表放到和目标表同一个多维表格里。这一列跳过，记录的其它字段照常写入。
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "sync",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "auto_table_views": ["本月已审"],
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "sql_export": false
          │ }
          span#reqMode
            │ sync
          ↳ 平时不显示（span#reqDedup）：
          span#reqDedup
            │ "dedup_field": "订单编号",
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
      ［按钮］〔点击后提示：已添加一行映射，选好源字段和目标字段〕#btnAddMap + 添加字段映射
        label.label 本表更新索引字段
          ［下拉「不按索引更新（每次都新增）」］#drillIndex 对账单号（对应去重字段「订单编号」） Source Record ID 不按索引更新（每次都新增）
        p.hint 开着「按字段去重」时，每张目标表的更新索引默认对应去重字段；它在这张表里的列名是「对账单号」。
        p.hint#drillDedupLock 已开启按字段去重，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        p.hint#drillSyncDelLock 已开启「同步删除」，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
            div.alert-title 更新索引和去重字段不是同一个字段
            p.alert-desc 这张表没有按「订单编号」更新，同一个键值的旧行不会被覆盖，可能多出重复行。
              ［按钮］#btnDrillAlign 一键对齐为「订单编号」
      p.hint#drillNoIndexNote 这张表每次执行都新增，不按索引更新；同一个配置每跑一次，这张表就会多出一批重复的行。
      section.listBox〔本表的选项〕
            span.label 合并前清空这张表
            span.check-desc#clearTblDesc 每次执行都会先删掉《财务对账快照表》里的全部行，连人工列一起，不可撤销。
          ［按钮］#clearTblSwitch 合并前清空这张表
            span.label 同步父子记录层级
            span.check-desc 合并后保留源表的父子关系。
          ［按钮］ 同步父子记录层级
            span.label 单选 / 多选选项自动合并
            span.check-desc 各源表的选项自动并进这张表。
          ［按钮］ 单选 / 多选选项自动合并
      ［链接］→runs.html  最近的执行
        ［按钮·不可点］〔不可点，点击后提示：已复制完整的请求体 JSON（里面有授权码，不要外传），置灰时点击提示：还有已失效的源表没处理，处理之后才能复制参数〕#btnCopyParams 复制参数 JSON
  ↳ 平时不显示（div.overlay#oldParamModal）：
  div.overlay#oldParamModal
      h2.modal-title#oldParamTitle 导入原版参数
        p.hint 粘贴此前生成的请求体 JSON，源表、目标表与高级选项都会填回页面，不用从头重配。
        pre.code-box
          │ {
          │   "parameters": {
          │     "base_id": "bascnDemo82k",
          │     "table_list": ["tblHdDaily01", "tblHbDaily02", "tblHnDaily03", "tblHxDaily04"],
          │     "（从略）": "目标表、写入字段等其余参数",
          │     "base_token": "pt-••••••••••••••",
          │     "delete_not_in_source": true
          │   }
          │ }
            div.alert-title 带回的参数里开着「同步删除」
            p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。填回后页面顶部会一直显示高危提示；不需要的话，在高级选项里关掉它。
        ［复选框·未勾］#oldParamAck 已知晓：填回后「同步删除」是开着的，无法撤销
              span.row-title 已带回
              span.row-desc 3 张源表、2 张目标表、9 个字段映射，以及 8 项高级功能里的「同步删除」
            span.tag 完整
              span.row-title 找不到源表「华西门店日报」
              span.row-desc 它已被删除或改名。填回后会标成「已失效」，处理之后才能复制参数，不用手改表 ID。
            span.tag 要处理
              span.row-title 暂时不支持的项
              span.row-desc 没有。遇到时会在这一行逐项列出来，不会悄悄跳过。
            span.tag 无
        ［按钮］ 取消
        ［按钮·不可点］〔不可点，点击后提示：已把旧参数填回页面，高级选项都保留，置灰时点击提示：先勾选「已知晓」才能填回〕#btnOldParamOk 确认填回
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 这张表改用「每次都新增」？
            div.alert-title 以后每次执行都会把源表数据原样新增到「财务对账快照表」
            p.alert-desc 这张表不再按索引更新，同一个配置每跑一次，它就会多出一批重复的行。只适合它每次执行前都会清空的情况；其它目标表不受影响。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认改用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-params.html?drill=1&new=2&clear=1

```
        ［按钮］ 定时合并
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
        ［按钮］ 导入原版参数
    ↳ 平时不显示（div.body#mainView）：
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
          div.alert-title 高危参数：已开启「同步删除」
          p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。让自动化跑起来之前，先并行对账。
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
          label.label 自动纳入的表用的视图名（可不填）
          ［输入框「本月已审」］
          p.hint 多个视图名用逗号分开。自动纳入的表按先后顺序，取它里面找得到的第一个；都找不到就合并整张表，回执里写明每张表用的是哪个视图。
              span.row-title 华东门店日报
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
              span.row-title 华北门店日报
                ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
              span.row-title 华南门店日报
                ［下拉「全部记录（449 行）」］ 全部记录（449 行）本月已审（77 行）
                span.row-title 其它多维表格的 3 张表
                span.row-desc 来自下面粘贴的外部文件 · 4,650 行
              span.row-title 华西门店日报
              span.gone-why 以前选过，现在已被删除或改名。处理之后才能复制参数。
              ［按钮］〔点击后提示：已重新选了改名后的「华西门店周报」〕#btnReselectGone 重新选表
          p.hint 每张源表可以选一个视图；不选就按全部记录。
            span.sec-aux 来自其它多维表格的源表：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格的信息，可以粘贴到另一个文件的配置里〕 导出本表信息
            ［按钮］〔点击后提示：已展开粘贴框：把另一个多维表格导出的信息贴进来〕 粘贴其它文件的信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：只能在同一个目标多维表格里多选；写几张表，就算几次调用〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 3 个字段 · 金额与日期 · 每次都新增 · 合并前清空 配置字段
        p.hint 点任意一张目标表的卡片，进去单独配字段映射、清空和更新索引。这次要写 2 张表，按 2 次调用计；其中任何一张正有任务在执行时，这次合并不启动。
            div.alert-title 快到调用上限：今天这个多维表格的长任务已用 8 次，上限 10 次
            p.alert-desc 这次执行再占 1 次。到了上限，新的请求会被拒绝，回执里会写明原因；每小时的长任务也不超过 4 次。
      section.sec〔更新规则〕
          h2.sec-title 更新规则
          span.sec-aux 对两张目标表都生效
              span.label 按字段去重
              span.check-desc 源数据里同一个键值出现多次时，只保留读取顺序靠后的一条。
            ［按钮］#dedupSwitch 按字段去重
              span.label 去重依据字段
                ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
              span.check-desc 开着时，每张目标表的更新索引默认对应这个字段；和高级选项里的「不同表的字段合并到同一行」不能同时开。
        p.hint 写入方式是每张目标表自己的选项，点上面的卡片进去选：选了更新索引字段，就是有则更新、无则新增；选「不按索引更新」，就是每次都新增。
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。适合数据量小的合并。
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示或隐藏异步回执地址
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
              div.alert-title 这个地址没有通过校验
              p.alert-desc 只接受飞书自动化里「Webhook 触发」的地址（HTTPS）。检查是不是复制全了，或者用错了别的网址。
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
          label.label 飞书群自定义机器人 Webhook URL
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0000」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示或隐藏 Webhook URL
          p.hint 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址。地址只随请求内容发送，不会出现在网址里。
              div.alert-title 这个机器人地址没有通过校验
              p.alert-desc 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址，而且必须是 HTTPS、路径以 /open-apis/bot/v2/hook/ 开头。检查是不是复制全了。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化原生节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
      section.listBox〔高级选项〕
        ［按钮］〔未展开〕 高级选项（8 项）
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
      section.sec〔生成参数时的字段预检〕
          h2.sec-title 字段预检
          span.tag#preTag 通过
              span.row-title 2 张目标表的写入字段都能写
              span.row-desc 公式结果是文本或数字、目标也是文本或数字的，不会被误拦。
              span.err-loc 其它多维表格 · 华东门店日报 · 凭证（附件）
              span.tag 运行时跳过这一列
            p.err-reason 原因：跨文件合并带不了附件字段。
            p.err-fix 修法：取消勾选「凭证」，或者把这张表放到和目标表同一个多维表格里。这一列跳过，记录的其它字段照常写入。
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "sync",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "auto_table_views": ["本月已审"],
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   "dedup_field": "订单编号",
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "webhook_url": "••••••••••••••",
          │   "sql_export": false
          │ }
          span#reqMode
            │ sync
          span#reqDedup
            │ "dedup_field": "订单编号",
          span#reqHook
            │ "webhook_url": "••••••••••••••",
      ↳ 平时不显示（div.alert#dangerTopBarDrill）：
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
      ［按钮］〔点击后提示：已添加一行映射，选好源字段和目标字段〕#btnAddMap + 添加字段映射
        label.label 本表更新索引字段
          ［下拉「不按索引更新（每次都新增）」］#drillIndex 对账单号（对应去重字段「订单编号」） Source Record ID 不按索引更新（每次都新增）
        p.hint 开着「按字段去重」时，每张目标表的更新索引默认对应去重字段；它在这张表里的列名是「对账单号」。
        ↳ 平时不显示（p.hint#drillDedupLock）：
        p.hint#drillDedupLock 已开启按字段去重，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        ↳ 平时不显示（p.hint#drillSyncDelLock）：
        p.hint#drillSyncDelLock 已开启「同步删除」，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        ↳ 平时不显示（div.alert#drillAlignAlert）：
            div.alert-title 更新索引和去重字段不是同一个字段
            p.alert-desc 这张表没有按「订单编号」更新，同一个键值的旧行不会被覆盖，可能多出重复行。
              ［按钮］#btnDrillAlign 一键对齐为「订单编号」
      p.hint#drillNoIndexNote 这张表每次执行都新增，不按索引更新；同一个配置每跑一次，这张表就会多出一批重复的行。
      section.listBox〔本表的选项〕
            span.label 合并前清空这张表
            span.check-desc#clearTblDesc 每次执行都会先删掉《财务对账快照表》里的全部行，连人工列一起，不可撤销。
          ［按钮］#clearTblSwitch 合并前清空这张表
            span.label 同步父子记录层级
            span.check-desc 合并后保留源表的父子关系。
          ［按钮］ 同步父子记录层级
            span.label 单选 / 多选选项自动合并
            span.check-desc 各源表的选项自动并进这张表。
          ［按钮］ 单选 / 多选选项自动合并
      ［链接］→runs.html  最近的执行
        ［按钮·不可点］〔不可点，点击后提示：已复制完整的请求体 JSON（里面有授权码，不要外传），置灰时点击提示：还有已失效的源表没处理，处理之后才能复制参数〕#btnCopyParams 复制参数 JSON
  ↳ 平时不显示（div.overlay#oldParamModal）：
  div.overlay#oldParamModal
      h2.modal-title#oldParamTitle 导入原版参数
        p.hint 粘贴此前生成的请求体 JSON，源表、目标表与高级选项都会填回页面，不用从头重配。
        pre.code-box
          │ {
          │   "parameters": {
          │     "base_id": "bascnDemo82k",
          │     "table_list": ["tblHdDaily01", "tblHbDaily02", "tblHnDaily03", "tblHxDaily04"],
          │     "（从略）": "目标表、写入字段等其余参数",
          │     "base_token": "pt-••••••••••••••",
          │     "delete_not_in_source": true
          │   }
          │ }
            div.alert-title 带回的参数里开着「同步删除」
            p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。填回后页面顶部会一直显示高危提示；不需要的话，在高级选项里关掉它。
        ［复选框·未勾］#oldParamAck 已知晓：填回后「同步删除」是开着的，无法撤销
              span.row-title 已带回
              span.row-desc 3 张源表、2 张目标表、9 个字段映射，以及 8 项高级功能里的「同步删除」
            span.tag 完整
              span.row-title 找不到源表「华西门店日报」
              span.row-desc 它已被删除或改名。填回后会标成「已失效」，处理之后才能复制参数，不用手改表 ID。
            span.tag 要处理
              span.row-title 暂时不支持的项
              span.row-desc 没有。遇到时会在这一行逐项列出来，不会悄悄跳过。
            span.tag 无
        ［按钮］ 取消
        ［按钮·不可点］〔不可点，点击后提示：已把旧参数填回页面，高级选项都保留，置灰时点击提示：先勾选「已知晓」才能填回〕#btnOldParamOk 确认填回
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 这张表改用「每次都新增」？
            div.alert-title 以后每次执行都会把源表数据原样新增到「财务对账快照表」
            p.alert-desc 这张表不再按索引更新，同一个配置每跑一次，它就会多出一批重复的行。只适合它每次执行前都会清空的情况；其它目标表不受影响。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认改用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-params.html?drill=1&del=1

```
        ［按钮］ 定时合并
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
        ［按钮］ 导入原版参数
    ↳ 平时不显示（div.body#mainView）：
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
          div.alert-title 高危参数：已开启「同步删除」
          p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。让自动化跑起来之前，先并行对账。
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
          label.label 自动纳入的表用的视图名（可不填）
          ［输入框「本月已审」］
          p.hint 多个视图名用逗号分开。自动纳入的表按先后顺序，取它里面找得到的第一个；都找不到就合并整张表，回执里写明每张表用的是哪个视图。
              span.row-title 华东门店日报
                ［下拉「全部记录（1,286 行）」］ 全部记录（1,286 行）本月已审（312 行）
              span.row-title 华北门店日报
                ［下拉「全部记录（415 行）」］ 全部记录（415 行）本月已审（98 行）
              span.row-title 华南门店日报
                ［下拉「全部记录（449 行）」］ 全部记录（449 行）本月已审（77 行）
                span.row-title 其它多维表格的 3 张表
                span.row-desc 来自下面粘贴的外部文件 · 4,650 行
              span.row-title 华西门店日报
              span.gone-why 以前选过，现在已被删除或改名。处理之后才能复制参数。
              ［按钮］〔点击后提示：已重新选了改名后的「华西门店周报」〕#btnReselectGone 重新选表
          p.hint 每张源表可以选一个视图；不选就按全部记录。
            span.sec-aux 来自其它多维表格的源表：已关联 1 个外部文件
            ［按钮］〔点击后提示：已复制当前多维表格的信息，可以粘贴到另一个文件的配置里〕 导出本表信息
            ［按钮］〔点击后提示：已展开粘贴框：把另一个多维表格导出的信息贴进来〕 粘贴其它文件的信息
      section.sec〔目标数据表与一对多分发〕
          h2.sec-title 目标数据表（支持一对多分发）
          ［按钮］〔点击后提示：只能在同一个目标多维表格里多选；写几张表，就算几次调用〕 + 添加目标表
          ［按钮］ 全国汇总总表 6 个字段 · 按「订单编号」去重更新 · 保留人工列 已配
          ［按钮］ 财务对账快照表 3 个字段 · 金额与日期 · 按「订单编号」去重更新 配置字段
        p.hint 点任意一张目标表的卡片，进去单独配字段映射、清空和更新索引。这次要写 2 张表，按 2 次调用计；其中任何一张正有任务在执行时，这次合并不启动。
            div.alert-title 快到调用上限：今天这个多维表格的长任务已用 8 次，上限 10 次
            p.alert-desc 这次执行再占 1 次。到了上限，新的请求会被拒绝，回执里会写明原因；每小时的长任务也不超过 4 次。
      section.sec〔更新规则〕
          h2.sec-title 更新规则
          span.sec-aux 对两张目标表都生效
              span.label 按字段去重
              span.check-desc 源数据里同一个键值出现多次时，只保留读取顺序靠后的一条。
            ［按钮］#dedupSwitch 按字段去重
              span.label 去重依据字段
                ［下拉「订单编号（文本）」］#dedupField 订单编号（文本） 门店名称（文本）
              span.check-desc 开着时，每张目标表的更新索引默认对应这个字段；和高级选项里的「不同表的字段合并到同一行」不能同时开。
        p.hint 写入方式是每张目标表自己的选项，点上面的卡片进去选：选了更新索引字段，就是有则更新、无则新增；选「不按索引更新」，就是每次都新增。
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。适合数据量小的合并。
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示或隐藏异步回执地址
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
              div.alert-title 这个地址没有通过校验
              p.alert-desc 只接受飞书自动化里「Webhook 触发」的地址（HTTPS）。检查是不是复制全了，或者用错了别的网址。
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
          label.label 飞书群自定义机器人 Webhook URL
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0000」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示或隐藏 Webhook URL
          p.hint 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址。地址只随请求内容发送，不会出现在网址里。
              div.alert-title 这个机器人地址没有通过校验
              p.alert-desc 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址，而且必须是 HTTPS、路径以 /open-apis/bot/v2/hook/ 开头。检查是不是复制全了。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化原生节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
      section.listBox〔高级选项〕
        ［按钮］〔未展开〕 高级选项（8 项）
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
      section.sec〔生成参数时的字段预检〕
          h2.sec-title 字段预检
          span.tag#preTag 通过
              span.row-title 2 张目标表的写入字段都能写
              span.row-desc 公式结果是文本或数字、目标也是文本或数字的，不会被误拦。
              span.err-loc 其它多维表格 · 华东门店日报 · 凭证（附件）
              span.tag 运行时跳过这一列
            p.err-reason 原因：跨文件合并带不了附件字段。
            p.err-fix 修法：取消勾选「凭证」，或者把这张表放到和目标表同一个多维表格里。这一列跳过，记录的其它字段照常写入。
      section.sec〔生成的自动化参数〕
          h2.sec-title 自动化请求参数（POST）
          ［按钮］〔点击后提示：已复制请求地址：https://split-merge.snapdiff.app/api/v1/merge〕 复制地址
        pre.code-box
          │ POST https://split-merge.snapdiff.app/api/v1/merge
          │ {
          │   "mode": "sync",
          │   "table_select_auto": true,
          │   "table_select_keyword": "门店日报",
          │   "auto_table_views": ["本月已审"],
          │   "targets": ["tblTotal01", "tblFinance02"],
          │   "dedup_field": "订单编号",
          │   "base_token": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "webhook_url": "••••••••••••••",
          │   "sql_export": false
          │ }
          span#reqMode
            │ sync
          span#reqDedup
            │ "dedup_field": "订单编号",
          span#reqHook
            │ "webhook_url": "••••••••••••••",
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
      ［按钮］〔点击后提示：已添加一行映射，选好源字段和目标字段〕#btnAddMap + 添加字段映射
        label.label 本表更新索引字段
          ［下拉「对账单号（对应去重字段「订单编号」）」］#drillIndex 对账单号（对应去重字段「订单编号」） Source Record ID 不按索引更新（每次都新增）
        p.hint 开着「按字段去重」时，每张目标表的更新索引默认对应去重字段；它在这张表里的列名是「对账单号」。
        p.hint#drillDedupLock 已开启按字段去重，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        p.hint#drillSyncDelLock 已开启「同步删除」，每张目标表都要按索引更新，这张表不能选「不按索引更新」。
        ↳ 平时不显示（div.alert#drillAlignAlert）：
            div.alert-title 更新索引和去重字段不是同一个字段
            p.alert-desc 这张表没有按「订单编号」更新，同一个键值的旧行不会被覆盖，可能多出重复行。
              ［按钮］#btnDrillAlign 一键对齐为「订单编号」
      ↳ 平时不显示（p.hint#drillNoIndexNote）：
      p.hint#drillNoIndexNote 这张表每次执行都新增，不按索引更新；同一个配置每跑一次，这张表就会多出一批重复的行。
      section.listBox〔本表的选项〕
            span.label 合并前清空这张表
            span.check-desc#clearTblDesc 这张表按索引更新（有则更新、无则新增）时不能清空，二者只能选一个。要清空，先把上面的更新索引改成「不按索引更新」。
          ［按钮·不可点］〔不可点〕#clearTblSwitch 合并前清空这张表
            span.label 同步父子记录层级
            span.check-desc 合并后保留源表的父子关系。
          ［按钮］ 同步父子记录层级
            span.label 单选 / 多选选项自动合并
            span.check-desc 各源表的选项自动并进这张表。
          ［按钮］ 单选 / 多选选项自动合并
      ［链接］→runs.html  最近的执行
        ［按钮·不可点］〔不可点，点击后提示：已复制完整的请求体 JSON（里面有授权码，不要外传），置灰时点击提示：还有已失效的源表没处理，处理之后才能复制参数〕#btnCopyParams 复制参数 JSON
  ↳ 平时不显示（div.overlay#oldParamModal）：
  div.overlay#oldParamModal
      h2.modal-title#oldParamTitle 导入原版参数
        p.hint 粘贴此前生成的请求体 JSON，源表、目标表与高级选项都会填回页面，不用从头重配。
        pre.code-box
          │ {
          │   "parameters": {
          │     "base_id": "bascnDemo82k",
          │     "table_list": ["tblHdDaily01", "tblHbDaily02", "tblHnDaily03", "tblHxDaily04"],
          │     "（从略）": "目标表、写入字段等其余参数",
          │     "base_token": "pt-••••••••••••••",
          │     "delete_not_in_source": true
          │   }
          │ }
            div.alert-title 带回的参数里开着「同步删除」
            p.alert-desc 源表里删掉的记录，目标表里也整行删掉（连这一行的人工列一起）。填回后页面顶部会一直显示高危提示；不需要的话，在高级选项里关掉它。
        ［复选框·未勾］#oldParamAck 已知晓：填回后「同步删除」是开着的，无法撤销
              span.row-title 已带回
              span.row-desc 3 张源表、2 张目标表、9 个字段映射，以及 8 项高级功能里的「同步删除」
            span.tag 完整
              span.row-title 找不到源表「华西门店日报」
              span.row-desc 它已被删除或改名。填回后会标成「已失效」，处理之后才能复制参数，不用手改表 ID。
            span.tag 要处理
              span.row-title 暂时不支持的项
              span.row-desc 没有。遇到时会在这一行逐项列出来，不会悄悄跳过。
            span.tag 无
        ［按钮］ 取消
        ［按钮·不可点］〔不可点，点击后提示：已把旧参数填回页面，高级选项都保留，置灰时点击提示：先勾选「已知晓」才能填回〕#btnOldParamOk 确认填回
  ↳ 平时不显示（div.overlay#alwaysNewModal）：
  div.overlay#alwaysNewModal
      h2.modal-title#alwaysNewTitle 这张表改用「每次都新增」？
            div.alert-title 以后每次执行都会把源表数据原样新增到「财务对账快照表」
            p.alert-desc 这张表不再按索引更新，同一个配置每跑一次，它就会多出一批重复的行。只适合它每次执行前都会清空的情况；其它目标表不受影响。
        ［按钮］ 取消
        ［按钮］#alwaysNewConfirm 确认改用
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## merge-report.html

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
        span.tag 执行报告
      div.demo-bar〔原型演示：切换报告状态（不属于产品界面）〕
        span.demo-tag 原型演示
        ［按钮］ 已完成
        ［按钮］ 手动停止
        ［按钮］ 意外中断
        span.demo-note 实际打开时只会显示其中一种报告。
          div.alert-title 合并完成（耗时 18.4 秒 · 3 条记录写入失败）
          p.alert-desc 全国汇总总表原有的人工列全部保留；2 条去重字段为空的记录按 Source Record ID 写入，没有参与去重。
      ↳ 平时不显示（div.alert）：
          div.alert-title 已按你的要求停止（第 8 批写完后停下，共 11 批）
          p.alert-desc 已写入的 1,598 行保留在目标表，还有 550 行没有写入。按相同配置重新合并不会重复新增，已写入的记录按订单编号更新；如果当时选的是「每次都新增」，重跑前要先删掉这次已写入的行。
      ↳ 平时不显示（div.alert）：
          div.alert-title 上次合并意外中断（页面在写入途中被关闭）
          p.alert-desc 已写入的 1,208 行保留在目标表，还有 940 行没有写入。直接重新合并不会重复新增，已写入的记录按订单编号更新；如果当时选的是「每次都新增」，重跑前要先删掉这次已写入的行。
      section.sec〔本次执行汇总数字〕
            span.stat-num 2,150
            span.stat-lab 读取
            span.stat-num 1,609
            span.stat-lab 新增
            span.stat-num 534
            span.stat-lab 更新
            span.stat-num 4
            span.stat-lab 去重略过
            span.stat-num 3
            span.stat-lab 失败
        ↳ 平时不显示（div.stats-5）：
            span.stat-num 1,600
            span.stat-lab 已处理
            span.stat-num 1,333
            span.stat-lab 新增
            span.stat-num 265
            span.stat-lab 更新
            span.stat-num 2
            span.stat-lab 去重略过
            span.stat-num 0
            span.stat-lab 失败
        ↳ 平时不显示（div.stats-5）：
            span.stat-num 1,210
            span.stat-lab 已处理
            span.stat-num 984
            span.stat-lab 新增
            span.stat-num 224
            span.stat-lab 更新
            span.stat-num 2
            span.stat-lab 去重略过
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
            span#failNoneText 这次没有写入失败的记录。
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
      p.hint 手动合并在浏览器里执行，我们这边查不到这次的明细；求助时请把执行编号和导出的失败明细一起发到支持群。
      ↳ 平时不显示（p.hint）：
      p.hint 手动合并在浏览器里执行，我们这边查不到这次的明细；求助时请把执行编号发到支持群。
        ［链接］→merge-once.html  返回再次合并
        ［链接］→merge-params.html  去生成定时合并的参数
      ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-8F3A21；求助时把它和导出的失败明细一起发到支持群〕#btnCopyRun 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-report.html?stopped=1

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
        span.tag 执行报告
      div.demo-bar〔原型演示：切换报告状态（不属于产品界面）〕
        span.demo-tag 原型演示
        ［按钮］ 已完成
        ［按钮］ 手动停止
        ［按钮］ 意外中断
        span.demo-note 实际打开时只会显示其中一种报告。
      ↳ 平时不显示（div.alert）：
          div.alert-title 合并完成（耗时 18.4 秒 · 3 条记录写入失败）
          p.alert-desc 全国汇总总表原有的人工列全部保留；2 条去重字段为空的记录按 Source Record ID 写入，没有参与去重。
          div.alert-title 已按你的要求停止（第 8 批写完后停下，共 11 批）
          p.alert-desc 已写入的 1,598 行保留在目标表，还有 550 行没有写入。按相同配置重新合并不会重复新增，已写入的记录按订单编号更新；如果当时选的是「每次都新增」，重跑前要先删掉这次已写入的行。
      ↳ 平时不显示（div.alert）：
          div.alert-title 上次合并意外中断（页面在写入途中被关闭）
          p.alert-desc 已写入的 1,208 行保留在目标表，还有 940 行没有写入。直接重新合并不会重复新增，已写入的记录按订单编号更新；如果当时选的是「每次都新增」，重跑前要先删掉这次已写入的行。
      section.sec〔本次执行汇总数字〕
        ↳ 平时不显示（div.stats-5）：
            span.stat-num 2,150
            span.stat-lab 读取
            span.stat-num 1,609
            span.stat-lab 新增
            span.stat-num 534
            span.stat-lab 更新
            span.stat-num 4
            span.stat-lab 去重略过
            span.stat-num 3
            span.stat-lab 失败
            span.stat-num 1,600
            span.stat-lab 已处理
            span.stat-num 1,333
            span.stat-lab 新增
            span.stat-num 265
            span.stat-lab 更新
            span.stat-num 2
            span.stat-lab 去重略过
            span.stat-num 0
            span.stat-lab 失败
        ↳ 平时不显示（div.stats-5）：
            span.stat-num 1,210
            span.stat-lab 已处理
            span.stat-num 984
            span.stat-lab 新增
            span.stat-num 224
            span.stat-lab 更新
            span.stat-num 2
            span.stat-lab 去重略过
            span.stat-num 0
            span.stat-lab 失败
      section.sec〔失败明细〕
          h2.sec-title#failTitle 失败明细（0 条）
          ↳ 平时不显示（button.btn-secondary#btnExportFail）：
          ［按钮］〔点击后提示：已导出失败明细 CSV（含源表、记录 ID、字段名与失败原因）〕#btnExportFail 导出明细
        ↳ 平时不显示（div.listBox#failDone）：
            ［按钮］〔已展开〕 数值格式无法解析（金额列含非数字文本） 2 条
                span 华东门店日报 · 第 48 行（金额="待确认"）
                span.mono recE48kA
                span 华北门店日报 · 第 112 行（金额="—"）
                span.mono recN112q
            ［按钮］〔已展开〕 人员字段里有当前账号看不到的成员 1 条
                span 华南门店日报 · 第 19 行（负责人含当前账号看不到的成员）
                span.mono recS019m
            span#failNoneText 已写入的部分没有失败，还有 550 行没有写入。
      section.sec〔写入时跳过的字段〕
          h2.sec-title 写入时跳过的字段（1 个）
          span.tag 已跳过
              span.err-loc 所属区域 · 单选用了引用选项
              span.tag 没有写这一列
            p.err-reason 原因：源表的「所属区域」是引用选项，目标表的普通单选接不住。
            p.err-fix 修法：想带上这一列，先把源表的选项改成普通选项，再重新合并。
        span 执行编号：
          strong.mono#runId RUN-20261214-9A4C17
        span.sec-aux#runTime 2026-12-14 16:48
      ↳ 平时不显示（p.hint）：
      p.hint 手动合并在浏览器里执行，我们这边查不到这次的明细；求助时请把执行编号和导出的失败明细一起发到支持群。
      p.hint 手动合并在浏览器里执行，我们这边查不到这次的明细；求助时请把执行编号发到支持群。
        ［链接］→merge-once.html  返回再次合并
        ［链接］→merge-params.html  去生成定时合并的参数
      ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-9A4C17；没有失败的记录，求助时把它发到支持群〕#btnCopyRun 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### merge-report.html?interrupted=1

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
        span.tag 执行报告
      div.demo-bar〔原型演示：切换报告状态（不属于产品界面）〕
        span.demo-tag 原型演示
        ［按钮］ 已完成
        ［按钮］ 手动停止
        ［按钮］ 意外中断
        span.demo-note 实际打开时只会显示其中一种报告。
      ↳ 平时不显示（div.alert）：
          div.alert-title 合并完成（耗时 18.4 秒 · 3 条记录写入失败）
          p.alert-desc 全国汇总总表原有的人工列全部保留；2 条去重字段为空的记录按 Source Record ID 写入，没有参与去重。
      ↳ 平时不显示（div.alert）：
          div.alert-title 已按你的要求停止（第 8 批写完后停下，共 11 批）
          p.alert-desc 已写入的 1,598 行保留在目标表，还有 550 行没有写入。按相同配置重新合并不会重复新增，已写入的记录按订单编号更新；如果当时选的是「每次都新增」，重跑前要先删掉这次已写入的行。
          div.alert-title 上次合并意外中断（页面在写入途中被关闭）
          p.alert-desc 已写入的 1,208 行保留在目标表，还有 940 行没有写入。直接重新合并不会重复新增，已写入的记录按订单编号更新；如果当时选的是「每次都新增」，重跑前要先删掉这次已写入的行。
      section.sec〔本次执行汇总数字〕
        ↳ 平时不显示（div.stats-5）：
            span.stat-num 2,150
            span.stat-lab 读取
            span.stat-num 1,609
            span.stat-lab 新增
            span.stat-num 534
            span.stat-lab 更新
            span.stat-num 4
            span.stat-lab 去重略过
            span.stat-num 3
            span.stat-lab 失败
        ↳ 平时不显示（div.stats-5）：
            span.stat-num 1,600
            span.stat-lab 已处理
            span.stat-num 1,333
            span.stat-lab 新增
            span.stat-num 265
            span.stat-lab 更新
            span.stat-num 2
            span.stat-lab 去重略过
            span.stat-num 0
            span.stat-lab 失败
            span.stat-num 1,210
            span.stat-lab 已处理
            span.stat-num 984
            span.stat-lab 新增
            span.stat-num 224
            span.stat-lab 更新
            span.stat-num 2
            span.stat-lab 去重略过
            span.stat-num 0
            span.stat-lab 失败
      section.sec〔失败明细〕
          h2.sec-title#failTitle 失败明细（0 条）
          ↳ 平时不显示（button.btn-secondary#btnExportFail）：
          ［按钮］〔点击后提示：已导出失败明细 CSV（含源表、记录 ID、字段名与失败原因）〕#btnExportFail 导出明细
        ↳ 平时不显示（div.listBox#failDone）：
            ［按钮］〔已展开〕 数值格式无法解析（金额列含非数字文本） 2 条
                span 华东门店日报 · 第 48 行（金额="待确认"）
                span.mono recE48kA
                span 华北门店日报 · 第 112 行（金额="—"）
                span.mono recN112q
            ［按钮］〔已展开〕 人员字段里有当前账号看不到的成员 1 条
                span 华南门店日报 · 第 19 行（负责人含当前账号看不到的成员）
                span.mono recS019m
            span#failNoneText 已写入的部分没有失败，还有 940 行没有写入。
      section.sec〔写入时跳过的字段〕
          h2.sec-title 写入时跳过的字段（1 个）
          span.tag 已跳过
              span.err-loc 所属区域 · 单选用了引用选项
              span.tag 没有写这一列
            p.err-reason 原因：源表的「所属区域」是引用选项，目标表的普通单选接不住。
            p.err-fix 修法：想带上这一列，先把源表的选项改成普通选项，再重新合并。
        span 执行编号：
          strong.mono#runId RUN-20261214-7C21B4
        span.sec-aux#runTime 2026-12-14 14:22
      ↳ 平时不显示（p.hint）：
      p.hint 手动合并在浏览器里执行，我们这边查不到这次的明细；求助时请把执行编号和导出的失败明细一起发到支持群。
      p.hint 手动合并在浏览器里执行，我们这边查不到这次的明细；求助时请把执行编号发到支持群。
        ［链接］→merge-once.html  返回再次合并
        ［链接］→merge-params.html  去生成定时合并的参数
      ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-7C21B4；没有失败的记录，求助时把它发到支持群〕#btnCopyRun 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## migrate.html

```
        ［按钮］ 从原版迁移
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
        h1.page-title 把正在运行的原版合并，迁到墨格
        p.hint 旧链路目前还在跑，但随时可能停。导入原版参数的，先并行、再对账、后切换；只想换请求地址的，先关掉原自动化流程再换地址。当前版本的全部功能都是免费的。
      section.sec〔迁移四步〕
              span.tl-dot 1
              span.tl-title 导入原版参数
              p.tl-desc 粘贴原版请求体，源表、目标表与高级选项自动填回页面；我们暂时不支持的项会明确提示，不会悄悄丢掉。
                ［链接］→merge-params.html?tab=migrate  导入原版参数
              span.tl-dot 2
              span.tl-title 新旧并行
              p.tl-desc 保留原来的自动化，另建一条用墨格参数的流程：先关掉新流程里的「同步删除」，目标表换成原目标表连数据一起复制出来的一份，原来的目标表不动；两条同时跑若干天。
              span.tl-dot 3
              span.tl-title 对账
              p.tl-desc 核对原目标表和复制表的行数与关键字段（如订单编号、金额）。每次执行都带执行编号，对不上时凭编号求助。
                ［按钮］〔点击后提示：已复制对账清单：行数、订单编号去重数、金额合计、按区域分组数〕 复制对账清单
              span.tl-dot 4
              span.tl-title 停用旧链路并切换
              p.tl-desc 确认无误后，先关掉原自动化流程，再把墨格这条流程的目标表改回原目标表；顺序不能反，否则两条流程会同时写原表。改回后的第一次执行先看回执：新增应当接近 0；确认是更新而不是整批新增之后，再按需要打开「同步删除」。要停掉墨格的某条定时任务，同样在飞书自动化里关掉那条流程即可。
      section.sec〔老用户须知〕
        h2.sec-title 老用户须知
              span.row-title 只换了请求地址
              span.row-desc 不用导入也能切换，但没有并行期：先关掉原自动化流程，再换请求地址；请求体里开着同步删除的，第一次执行先把它去掉，确认是更新而不是整批新增后再加回去。这类请求没有经过插件的预检和确认，回执里会附一句迁移提示；「最近的执行」要在本插件重新生成参数后启用。
              span.row-title 目标表里已有原版的 Source Record ID
              span.row-desc 同一个多维表格里的，直接复用，重跑不会重复写入。跨多维表格的原版参数，要先确认墨格认得出这些行，认不出之前不要切换。
              span.row-title 字段拆行的老用户
              span.row-desc 拆分的老用户都不并行（写回本表的，新流程拆出的行会触发旧流程；拆到另一张表的，两条流程读同一张源表，开着「删除原始记录」时谁先删了源记录，另一条就拆不到）：先关掉原来的自动化，再换请求地址。原版拆分不建 Source Record ID，首次运行会先拦住确认，见「墨格字段拆行」。
            ［链接］→split-preview--legacy.html  查看首跑确认（原型演示）
              span.row-title 授权失效
              span.row-desc 定时任务失败时，回执会写明是哪个多维表格的授权失效，以及更新入口。
            ［链接］→merge-params.html?guide=token  更新与关闭授权码的方法
      ［链接］→index.html  选择合并方式
        ［链接］→merge-params.html?tab=migrate  导入原版参数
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## runs--expired.html

```
        ［按钮］ 最近的执行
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
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［链接］→runs.html  常规列表
          ［链接］→runs--first.html  首次验证并创建
          ［链接］→runs--multi.html  多凭据与一键重置
          span.state-link 授权失效刷新
          ［链接］→runs--offline.html  断网异常
          div.alert-title 授权码已失效，暂时不能查看和终止任务
          p.alert-desc 《门店月度台账》的授权码已被关闭或更新，今天 18:02 的定时合并因此失败。恢复要做两步；只做第一步，下一次定时合并还是会失败。
            ［链接］→merge-params.html?guide=token  如何更新授权码
      section.card
          span.label 第 1 步 · 在这里重新验证
        p.hint 验证后可以继续查看和终止任务。
        label.label 新的授权码
          ［输入框「DEMO-TOKEN-0000000000」］#newToken 新的授权码
          ［按钮］ 显示
        ［按钮］〔点击后提示：验证通过，已重新创建任务管理凭据（90 天后到期）〕 重新验证
      section.card
          span.label 第 2 步 · 到「定时合并」里换上新授权码
        p.hint 自动化里的参数带着旧的授权码。重新填入并复制参数，再替换每条自动化里的旧参数，之后的定时合并才会正常。
        ［链接］→merge-params.html  去定时合并
      section.sec〔失效前同步到的记录〕
        h2.sec-title 失效前同步到的记录（截至 18:03:12）
            span.label 定时合并 → 全国汇总总表 + 财务对账快照表
            span.tag 失败
          p.hint 今天 18:02 · RUN-20261214-8A71C0 · 授权码已失效。就是这一次执行让管理凭据失效的。
            span.label 定时合并 → 全国汇总总表 + 财务对账快照表
            span.tag 已完成
          p.hint 昨天 09:00 · RUN-20261213-2B8F71 · 新增 5,912 · 更新 880 · 去重略过 5 · 失败 3
        p.hint 重新验证之前不能终止正在运行的任务；急用的话，先到飞书自动化里把对应的流程暂停。
      ［链接］→runs.html  返回
        ［按钮·不可点］〔不可点〕 终止运行中任务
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## runs--first.html

```
        ［按钮］ 最近的执行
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
        p.hint 凭据有效期 90 天，仅保存在本机浏览器；同一多维表格最多 5 枚并存，同事可以各自验证，凭据互不影响。同一个人在这个多维表格里用本系列的其他插件，也是这一枚，不多占。
        ［按钮］〔点击后提示：授权码验权通过，已创建任务管理凭据（有效期 90 天）〕 验证并创建管理凭据
        ↳ 平时不显示（div.alert#verifyDeny）：
            div.alert-title 授权码无权访问这个多维表格，没有创建
            p.alert-desc 请确认授权码是在当前这个多维表格里生成的；拿不到的话，向文档所有者或管理员重新申请。
          div.alert-title 之前只是把原版的请求地址换了？
          p.alert-desc 那批任务不在本插件的管理范围内。请在插件里重新生成一次参数并替换，之后的执行才能在这里查看和终止。
            ［链接］→merge-params.html  重新生成参数
      span.footbar-note 任务管理凭据不在本机配置的导出文件里。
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## runs--multi.html

```
        ［按钮］ 最近的执行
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
        span.tag 管理凭据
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
        p.hint 重置影响所有人，所以要再验证一次，确认你有这个多维表格的管理权限。授权码只用于这次验证，不会保存。
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#btnResetConfirm 验证授权码并重置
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## runs--offline.html

```
        ［按钮］ 最近的执行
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
            ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 查看已知问题公告
      section.sec〔缓存的任务列表〕
            span.label 定时合并 → 全国汇总总表 + 财务对账快照表
            span.tag 运行中
          p.hint RUN-20261214-8A71C0 · 18:02 开始 · 同步时已写入 3,120 / 6,800 行
            ［按钮·不可点］〔不可点〕 终止
            span.label 定时合并 → 全国汇总总表 + 财务对账快照表
            span.tag 已完成
          p.hint RUN-20261213-2B8F71 · 12-13 09:00 · 新增 5,912 · 更新 880 · 去重略过 5 · 失败 3
      span.footbar-note 每 5 秒自动重试刷新。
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## runs.html

```
        ［按钮］ 最近的执行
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
        h2.sec-title 运行中（4）
            span.run-title 定时合并 → 全国汇总总表 + 财务对账快照表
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
            span.run-title 定时合并 → 区域汇总表
            span.tag 已受理
          p.run-meta RUN-20261214-8A72D4 · 18:03 开始 · 已受理，排队等待写入
            ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-8A72D4〕 复制执行编号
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
          p.run-meta RUN-20261214-5C19E4 · 16:00 · 全国汇总总表成功（新增 5,912 · 更新 880）；财务对账快照表失败：目标字段「含税金额」不可写
            ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-5C19E4〕 复制执行编号
            ［按钮］〔点击后提示：已导出本批次分表明细 CSV〕 导出分表明细
            span.run-title 按值分表（自动化）→ 华东分表 + 华南分表
            span.tag 已完成
          p.run-meta RUN-20261214-11D0A7 · 15:30 · 写入 224 行 · 未匹配值留在源表 32 行
            ［按钮］〔点击后提示：已复制执行编号 RUN-20261214-11D0A7〕 复制执行编号
            span.run-title 定时合并 → 全国汇总总表 + 财务对账快照表
            span.tag 已终止
          p.run-meta RUN-20261213-9D40AA · 昨天 17:42 · 写入 4,210 行后被手动终止
            span.run-title 定时合并 → 全国汇总总表 + 财务对账快照表
            span.tag 已完成
          p.run-meta RUN-20261213-2B8F71 · 昨天 09:00 · 新增 5,912 · 更新 880 · 去重略过 5 · 失败 3
            span.hint 开了同步删除：源表已删的 12 行同步移除
            ［按钮］〔点击后提示：已复制执行编号 RUN-20261213-2B8F71〕 复制执行编号
            span.run-title 定时合并 → 全国汇总总表 + 财务对账快照表
            span.tag 失败
          p.run-meta RUN-20261212-4E7C19 · 12-12 09:00 · 当时授权码已失效（门店月度台账）；12-13 已换上新授权码，之后的执行正常
            span.hint 失败回执已推送到配置的群机器人
      span.footbar-note 终止后做完当前批次即停，已写入的批次保留。
        ［链接］→runs--multi.html  管理凭据
  ↳ 平时不显示（div.overlay#stopNormalModal）：
  div.overlay#stopNormalModal
      h2.modal-title#stopNormalTitle 终止这次合并？
        p#stopNormalMain 做完当前批次后停下，不再写入后续批次。
        p.hint#stopNormalHint 已写入的行都会保留；当前批次写完才停，停下时写入的行数会比现在显示的多。目标表释放后，新任务可以立即开始。
        p.hint#stopMultiHint 这次任务要写 2 张目标表，会一起停：已经写完的表保留，还没开始的表不再写。
        p.hint#stopAcceptedHint 这次任务还在排队，还没有写入任何行；现在终止，不会写入任何数据。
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
          │   "sources": ["华东门店日报", "华北门店日报", "华南门店日报"],
          │   "target": "全国汇总总表",
          │   "updateKey": "订单编号",
          │   "fieldMappings": {
          │     "订单编号": "订单编号", "所属区域": "所属区域", "门店名称": "门店名称",
          │     "金额": "金额", "负责人": "负责人", "下单日期": "下单日期"
          │   },
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-rollup-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## split-config.html

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
        span.tag 免授权码
      ［按钮］〔当前〕 1 选数据
      ［按钮］ 2 配规则
      ［链接］→split-preview.html  3 预览
        span.step-dot 4
        span 执行
      section.step-pane#step-1
          h2.sec-title 数据表与视图
          ［输入框（提示：搜索数据表（当前多维表格共 12 张））］ 搜索数据表
            ［单选·已选］ 订单明细 184 条
            ［单选·未选］ 采购明细 48 条
            ［单选·未选］ 退货登记 12 条
            span.g-lab 视图
              ［下拉「全部记录（184 条）」］#viewSelect 全部记录（184 条） 待拆分（126 条） 本月订单（61 条）
              span.row-title 视图内记录
            span.sec-aux#rgAll 184 条
              span.row-title 以前拆出的行
              span.row-desc 自带 Source Record ID，不再拆
            span.sec-aux#rgRows 40 条
              span.row-title 以前拆过的源记录
              span.row-desc 已经拆完，这次跳过
            span.sec-aux#rgParents 18 条
              span.row-title 本次要拆的源记录
            span.sec-aux#rgTodo 126 条
              span.row-title 没有可拆的值或按设置跳过的源记录
              span.row-desc 不拆，也不删
            span.sec-aux#rgNone 0 条
        p.hint 只处理当前视图里可见、并且还没拆过的记录。
            div.alert-title 不用自己建「已拆分」视图
            p.alert-desc 每条拆出的行都会写入 Source Record ID 与 Source Split Index 两个系统字段。重跑时自动跳过已拆过的记录，不会重复。改过某条已拆记录的待拆分字段，或手动删过它的一部分拆出行之后，要先删掉这条记录的全部旧拆出行再重跑，否则新旧值会混在一起。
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
                  div.label 两个分隔符之间是空的
                    ［下拉「按位置保留，当作空值」］〔不可点〕 忽略（默认） 拆出一个空值 按位置保留，当作空值
                span.g-lab 自定义
                ［输入框「、」］
              p.hint 示例：加急, 礼盒, 开票 → 3 个值
                span 负责人
                span.tag 人员
              p.hint 多值字段按人员逐个拆出，不需要分隔符。
                span 合计金额
                span.tag 公式
                span.g-lab 拆分后存入
                  ［下拉「新建文本字段「合计金额（拆分值）」」］ 新建文本字段「合计金额（拆分值）」 备注（文本）
              p.hint 公式结果由插件自动转成文本，不用你处理。
                span 供应商
                span.tag 查找引用
                span.g-lab 拆分后存入
                  ［下拉「新建文本字段「供应商（拆分值）」」］ 新建文本字段「供应商（拆分值）」 备注（文本）
              p.hint 查找引用的结果由插件自动转成文本，不用你处理。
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
          p.hint#posEmptyNote 按位置配对时，空的段按位置保留、当作一个空值，后面的值不会往前挪配错行；某一位上所有字段都是空的，这一位不出行。
            span.num 单条最多 20 行（上限 200）· 本次预计 312 行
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
                  ［下拉「照常拆出一行（默认）」］ 照常拆出一行（默认） 跳过不处理
                span.check-desc 照常拆出一行：这类记录也写出一行拆分结果。跳过不处理：这类记录原样留着，不写任何拆分行；开了「拆分后删除原始记录」也不会删它。
      ↳ 平时不显示（button.btn-secondary#btnPrev）：
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 1 / 2 步
        ［按钮］#btnNext 下一步
        ↳ 平时不显示（a.btn-primary#btnPreview）：
        ［链接］→split-preview.html #btnPreview 预览
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-config.html?step=2

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
        span.tag 免授权码
      ［按钮］ 1 选数据
      ［按钮］〔当前〕 2 配规则
      ［链接］→split-preview.html  3 预览
        span.step-dot 4
        span 执行
      ↳ 平时不显示（section.step-pane#step-1）：
      section.step-pane#step-1
          h2.sec-title 数据表与视图
          ［输入框（提示：搜索数据表（当前多维表格共 12 张））］ 搜索数据表
            ［单选·已选］ 订单明细 184 条
            ［单选·未选］ 采购明细 48 条
            ［单选·未选］ 退货登记 12 条
            span.g-lab 视图
              ［下拉「全部记录（184 条）」］#viewSelect 全部记录（184 条）待拆分（126 条）本月订单（61 条）
              span.row-title 视图内记录
            span.sec-aux#rgAll 184 条
              span.row-title 以前拆出的行
              span.row-desc 自带 Source Record ID，不再拆
            span.sec-aux#rgRows 40 条
              span.row-title 以前拆过的源记录
              span.row-desc 已经拆完，这次跳过
            span.sec-aux#rgParents 18 条
              span.row-title 本次要拆的源记录
            span.sec-aux#rgTodo 126 条
              span.row-title 没有可拆的值或按设置跳过的源记录
              span.row-desc 不拆，也不删
            span.sec-aux#rgNone 0 条
        p.hint 只处理当前视图里可见、并且还没拆过的记录。
            div.alert-title 不用自己建「已拆分」视图
            p.alert-desc 每条拆出的行都会写入 Source Record ID 与 Source Split Index 两个系统字段。重跑时自动跳过已拆过的记录，不会重复。改过某条已拆记录的待拆分字段，或手动删过它的一部分拆出行之后，要先删掉这条记录的全部旧拆出行再重跑，否则新旧值会混在一起。
      section.step-pane#step-2
        div.demo-bar〔原型演示：跳到另一个状态（不属于产品界面）〕
          span.demo-tag 原型演示
          ［链接］→split-preview--blocked.html  拆分结果超过上限时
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
                  div.label 两个分隔符之间是空的
                    ［下拉「按位置保留，当作空值」］〔不可点〕 忽略（默认） 拆出一个空值 按位置保留，当作空值
              ↳ 平时不显示（div.fld-grid#customDelimRow）：
                span.g-lab 自定义
                ［输入框「、」］
              p.hint 示例：加急, 礼盒, 开票 → 3 个值
                span 负责人
                span.tag 人员
              p.hint 多值字段按人员逐个拆出，不需要分隔符。
            ↳ 平时不显示（div.fld-row）：
                span 合计金额
                span.tag 公式
                span.g-lab 拆分后存入
                  ［下拉「新建文本字段「合计金额（拆分值）」」］ 新建文本字段「合计金额（拆分值）」 备注（文本）
              p.hint 公式结果由插件自动转成文本，不用你处理。
            ↳ 平时不显示（div.fld-row）：
                span 供应商
                span.tag 查找引用
                span.g-lab 拆分后存入
                  ［下拉「新建文本字段「供应商（拆分值）」」］ 新建文本字段「供应商（拆分值）」 备注（文本）
              p.hint 查找引用的结果由插件自动转成文本，不用你处理。
            ↳ 平时不显示（div.fld-row）：
                span 凭证
                span.tag 附件
              p.hint 按附件文件逐个拆出，一行一个文件。
            ↳ 平时不显示（div.fld-row）：
                span 关联订单
                span.tag 单向关联
              p.hint 按关联到的记录逐个拆出。
            h2.sec-title 多个字段怎么组合
            ［按钮］ 按位置配对 字段 1 的第 n 个值，配字段 2 的第 n 个值。 1,2,3 a,b 1 a 2 b 3 空
            ［按钮］ 两两组合 各字段的值全部组合。 1,2,3 a,b,c 9 行
                div.label 值个数不一致时
                  ［下拉「短的留空（默认）」］ 短的留空（默认） 按最短截断
                span.check-desc 本次有 4 条源记录两个字段的值个数不一致，报告里会单列。
            ↳ 平时不显示（div.opt-row）：
                div.label 某个字段为空时
                  ［下拉「跳过不产出（默认）」］ 跳过不产出（默认） 视作 1 个空项
          p.hint#posEmptyNote 按位置配对时，空的段按位置保留、当作一个空值，后面的值不会往前挪配错行；某一位上所有字段都是空的，这一位不出行。
            span.num 单条最多 20 行（上限 200）· 本次预计 312 行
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
              div.alert-title#mapAlertTitle 「渠道类型」还没勾选为同步写入字段
              p.alert-desc 映射里用到的字段，必须已经勾选在同步写入字段里。
                ［按钮］#mapFix 一键加入同步写入字段
          h2.sec-title 保存形式
                div.label 拆出的行存成
                  ［单选·已选］ 独立记录（默认）
                  ［单选·未选］#saveChildRadio 子记录
                ↳ 平时不显示（div.opt-sub#parentFieldRow）：
                  span.g-lab 父记录字段
                    ［下拉「所属订单（父记录字段）」］ 所属订单（父记录字段）
                span.check-desc#saveDesc 独立记录与原始记录没有父子关联。
                span.check-desc 拆出的行写回这张表。想把拆出的行分到别的数据表：用顶部菜单里的「按值分表」，按字段值分发；或者用「自动化拆分」，在参数里指定目标表。
                div.label 拆分后删除原始记录
                span.check-desc#delDesc 每条源记录的全部拆出行都写成功后才会删除；写了一半失败的保留原行，并在报告里列明。
              ［按钮］#delSwitch 拆分后删除原始记录
                div.label 只有一个值的记录
                  ［下拉「照常拆出一行（默认）」］ 照常拆出一行（默认） 跳过不处理
                span.check-desc 照常拆出一行：这类记录也写出一行拆分结果。跳过不处理：这类记录原样留着，不写任何拆分行；开了「拆分后删除原始记录」也不会删它。
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 2 / 2 步
        ↳ 平时不显示（button.btn-primary#btnNext）：
        ［按钮］#btnNext 下一步
        ［链接］→split-preview.html #btnPreview 预览
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-config.html?step=2&from=params

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
        span.tag 免授权码
      ［按钮］ 1 选数据
      ［按钮］〔当前〕 2 配规则
      ［链接］→split-preview.html  3 预览
        span.step-dot 4
        span 执行
      ↳ 平时不显示（section.step-pane#step-1）：
      section.step-pane#step-1
          h2.sec-title 数据表与视图
          ［输入框（提示：搜索数据表（当前多维表格共 12 张））］ 搜索数据表
            ［单选·已选］ 订单明细 184 条
            ［单选·未选］ 采购明细 48 条
            ［单选·未选］ 退货登记 12 条
            span.g-lab 视图
              ［下拉「全部记录（184 条）」］#viewSelect 全部记录（184 条）待拆分（126 条）本月订单（61 条）
              span.row-title 视图内记录
            span.sec-aux#rgAll 184 条
              span.row-title 以前拆出的行
              span.row-desc 自带 Source Record ID，不再拆
            span.sec-aux#rgRows 40 条
              span.row-title 以前拆过的源记录
              span.row-desc 已经拆完，这次跳过
            span.sec-aux#rgParents 18 条
              span.row-title 本次要拆的源记录
            span.sec-aux#rgTodo 126 条
              span.row-title 没有可拆的值或按设置跳过的源记录
              span.row-desc 不拆，也不删
            span.sec-aux#rgNone 0 条
        p.hint 只处理当前视图里可见、并且还没拆过的记录。
            div.alert-title 不用自己建「已拆分」视图
            p.alert-desc 每条拆出的行都会写入 Source Record ID 与 Source Split Index 两个系统字段。重跑时自动跳过已拆过的记录，不会重复。改过某条已拆记录的待拆分字段，或手动删过它的一部分拆出行之后，要先删掉这条记录的全部旧拆出行再重跑，否则新旧值会混在一起。
      section.step-pane#step-2
        div.demo-bar〔原型演示：跳到另一个状态（不属于产品界面）〕
          span.demo-tag 原型演示
          ［链接］→split-preview--blocked.html  拆分结果超过上限时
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
                  div.label 两个分隔符之间是空的
                    ［下拉「按位置保留，当作空值」］〔不可点〕 忽略（默认） 拆出一个空值 按位置保留，当作空值
              ↳ 平时不显示（div.fld-grid#customDelimRow）：
                span.g-lab 自定义
                ［输入框「、」］
              p.hint 示例：加急, 礼盒, 开票 → 3 个值
                span 负责人
                span.tag 人员
              p.hint 多值字段按人员逐个拆出，不需要分隔符。
            ↳ 平时不显示（div.fld-row）：
                span 合计金额
                span.tag 公式
                span.g-lab 拆分后存入
                  ［下拉「新建文本字段「合计金额（拆分值）」」］ 新建文本字段「合计金额（拆分值）」 备注（文本）
              p.hint 公式结果由插件自动转成文本，不用你处理。
            ↳ 平时不显示（div.fld-row）：
                span 供应商
                span.tag 查找引用
                span.g-lab 拆分后存入
                  ［下拉「新建文本字段「供应商（拆分值）」」］ 新建文本字段「供应商（拆分值）」 备注（文本）
              p.hint 查找引用的结果由插件自动转成文本，不用你处理。
            ↳ 平时不显示（div.fld-row）：
                span 凭证
                span.tag 附件
              p.hint 按附件文件逐个拆出，一行一个文件。
            ↳ 平时不显示（div.fld-row）：
                span 关联订单
                span.tag 单向关联
              p.hint 按关联到的记录逐个拆出。
            h2.sec-title 多个字段怎么组合
            ［按钮］ 按位置配对 字段 1 的第 n 个值，配字段 2 的第 n 个值。 1,2,3 a,b 1 a 2 b 3 空
            ［按钮］ 两两组合 各字段的值全部组合。 1,2,3 a,b,c 9 行
                div.label 值个数不一致时
                  ［下拉「短的留空（默认）」］ 短的留空（默认） 按最短截断
                span.check-desc 本次有 4 条源记录两个字段的值个数不一致，报告里会单列。
            ↳ 平时不显示（div.opt-row）：
                div.label 某个字段为空时
                  ［下拉「跳过不产出（默认）」］ 跳过不产出（默认） 视作 1 个空项
          p.hint#posEmptyNote 按位置配对时，空的段按位置保留、当作一个空值，后面的值不会往前挪配错行；某一位上所有字段都是空的，这一位不出行。
            span.num 单条最多 20 行（上限 200）· 本次预计 312 行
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
              div.alert-title#mapAlertTitle 「渠道类型」还没勾选为同步写入字段
              p.alert-desc 映射里用到的字段，必须已经勾选在同步写入字段里。
                ［按钮］#mapFix 一键加入同步写入字段
          h2.sec-title 保存形式
                div.label 拆出的行存成
                  ［单选·已选］ 独立记录（默认）
                  ［单选·未选］#saveChildRadio 子记录
                ↳ 平时不显示（div.opt-sub#parentFieldRow）：
                  span.g-lab 父记录字段
                    ［下拉「所属订单（父记录字段）」］ 所属订单（父记录字段）
                span.check-desc#saveDesc 独立记录与原始记录没有父子关联。
                span.check-desc 拆出的行写回这张表。想把拆出的行分到别的数据表：用顶部菜单里的「按值分表」，按字段值分发；或者用「自动化拆分」，在参数里指定目标表。
                div.label 拆分后删除原始记录
                span.check-desc#delDesc 每条源记录的全部拆出行都写成功后才会删除；写了一半失败的保留原行，并在报告里列明。
              ［按钮］#delSwitch 拆分后删除原始记录
                div.label 只有一个值的记录
                  ［下拉「照常拆出一行（默认）」］ 照常拆出一行（默认） 跳过不处理
                span.check-desc 照常拆出一行：这类记录也写出一行拆分结果。跳过不处理：这类记录原样留着，不写任何拆分行；开了「拆分后删除原始记录」也不会删它。
      ［按钮］#btnPrev 上一步
      span.footbar-note#footHint 第 2 / 2 步
        ↳ 平时不显示（button.btn-primary#btnNext）：
        ［按钮］#btnNext 下一步
        ［链接］→split-params.html?updated=1 #btnPreview 保存并回到自动化参数
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## split-d4.html

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
        span.tag 免授权码
        span.step-dot 1
        span 选数据
        span.step-dot 2
        span 配规则
      ［链接］→split-preview--d4.html  3 预览
        span.step-dot 4
        span 执行
        h2.sec-title 数据表与视图
        ［输入框（提示：搜索数据表（当前多维表格共 12 张））］ 搜索数据表
          ［单选·已选］ 员工花名册 256 条
          ［单选·未选］ 门店清单 48 条
          span.g-lab 视图
            ［下拉「全部记录（256 条）」］#viewSelect 全部记录（256 条） 在职（231 条）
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
        ［链接］→split-preview--d4.html #btnD4Preview 预览
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-d4.html?create=1

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
        span.tag 免授权码
        span.step-dot 1
        span 选数据
        span.step-dot 2
        span 配规则
      ［链接］→split-preview--d4.html  3 预览
        span.step-dot 4
        span 执行
        h2.sec-title 数据表与视图
        ［输入框（提示：搜索数据表（当前多维表格共 12 张））］ 搜索数据表
          ［单选·已选］ 员工花名册 256 条
          ［单选·未选］ 门店清单 48 条
          span.g-lab 视图
            ［下拉「全部记录（256 条）」］#viewSelect 全部记录（256 条） 在职（231 条）
          h2.sec-title 按哪个字段的值分发
          span.sec-aux 共 3 个值
          span.g-lab 分发依据
            ［下拉「部门（单选）」］ 部门（单选） 所属区域（多选） 岗位（文本，不能作为依据）
        p.hint 只能选单选或多选字段，单次最多 20 个值。多选字段一条记录含多个值时，会分别写入各值对应的表。
        div.seg〔分发方式〕
          ［按钮］ 分发到已有表
          ［按钮］〔当前〕 自动建表
        p.hint#d4ModeHint 没配对的值会按字段值自动建一张新表，执行前需要你再确认一次。新表照这张表的结构建，带不过去的字段类型会降级。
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
        ［链接］→split-preview--d4.html?create=1 #btnD4Preview 预览
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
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
          span#ph1MetaL 已读取「订单明细」· 其中 58 条拆过了，不再拆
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
          div.alert-title 飞书暂时限制了写入速度，正在自动重试
          p.alert-desc#retryDesc 无需刷新页面，稍等片刻会自动继续写入第 9 批。
      ↳ 平时不显示（div.alert#delNote）：
          div.alert-title#delNoteTitle 全部拆出行写成功后，才会删除对应的原始记录
          p.alert-desc#delNoteDesc 写了一半失败的源记录保留原行，报告里会列明。
      ↳ 平时不显示（div.alert#createNote）：
          div.alert-title 先建表，再写入；建表失败就不会执行
          p.alert-desc 不会建出半截表。建表期间，这个多维表格里别的新建数据表的操作要稍等一下，避免同时建出两张同名的表。
      ［按钮］#btnStop 停止
        ［链接］→split-report.html 〔悬停提示：原型演示：这个按钮要等执行完成后才出现〕#btnReport 完成并查看报告
  ↳ 平时不显示（div.overlay#stopModal）：
  div.overlay#stopModal
      h2.modal-title#stopTitle 确认停止本次拆分？
        p 停止后，当前这一批写完就停下，不再写后面的批次。停下时已写入的行数会比现在显示的多一些。
        p.hint#stopHint 已写入的 212 行保留，不会回滚。之后按相同配置重跑，只会补没写完的行，不会重复。
        p.hint#stopDelHint 已经删除的原始记录不会恢复。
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
          span#ph1MetaL 已读取「订单明细」· 其中 58 条拆过了，不再拆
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
          div.alert-title 飞书暂时限制了写入速度，正在自动重试
          p.alert-desc#retryDesc 无需刷新页面，稍等片刻会自动继续写入第 9 批。
          div.alert-title#delNoteTitle 全部拆出行写成功后，才会删除对应的原始记录
          p.alert-desc#delNoteDesc 写了一半失败的源记录保留原行，报告里会列明。
      ↳ 平时不显示（div.alert#createNote）：
          div.alert-title 先建表，再写入；建表失败就不会执行
          p.alert-desc 不会建出半截表。建表期间，这个多维表格里别的新建数据表的操作要稍等一下，避免同时建出两张同名的表。
      ［按钮］#btnStop 停止
        ［链接］→split-report.html?del=1 〔悬停提示：原型演示：这个按钮要等执行完成后才出现〕#btnReport 完成并查看报告
  ↳ 平时不显示（div.overlay#stopModal）：
  div.overlay#stopModal
      h2.modal-title#stopTitle 确认停止本次拆分？
        p 停止后，当前这一批写完就停下，不再写后面的批次。停下时已写入的行数会比现在显示的多一些。
        p.hint#stopHint 已写入的 212 行保留，不会回滚。之后按相同配置重跑，只会补没写完的行，不会重复。
        p.hint#stopDelHint 已经删除的原始记录不会恢复。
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
          span.tag#ph2Pct 75%
          span#ph2MetaL 正在写入第 4 / 4 批 · 预计剩余 2 秒
          span#ph2MetaR 168 / 224 条
          span.stat-num#stWritten 168
          span.stat-lab 已写入
          span.stat-num#stSkip 0
          span.stat-lab 已跳过
          span.stat-num#stLeft 56
          span.stat-lab 剩余
          span.stat-num 0
          span.stat-lab 失败
          div.alert-title 飞书暂时限制了写入速度，正在自动重试
          p.alert-desc#retryDesc 无需刷新页面，稍等片刻会自动继续写入第 4 批。
      ↳ 平时不显示（div.alert#delNote）：
          div.alert-title#delNoteTitle 全部拆出行写成功后，才会删除对应的原始记录
          p.alert-desc#delNoteDesc 写了一半失败的源记录保留原行，报告里会列明。
      ↳ 平时不显示（div.alert#createNote）：
          div.alert-title 先建表，再写入；建表失败就不会执行
          p.alert-desc 不会建出半截表。建表期间，这个多维表格里别的新建数据表的操作要稍等一下，避免同时建出两张同名的表。
      ［按钮］#btnStop 停止
        ［链接］→split-report.html?d4=1 〔悬停提示：原型演示：这个按钮要等执行完成后才出现〕#btnReport 完成并查看报告
  ↳ 平时不显示（div.overlay#stopModal）：
  div.overlay#stopModal
      h2.modal-title#stopTitle 确认停止本次拆分？
        p 停止后，当前这一批写完就停下，不再写后面的批次。停下时已写入的行数会比现在显示的多一些。
        p.hint#stopHint 已写入的 168 条保留，不会回滚。之后按相同配置重跑，只补写还没写入的记录，不会重复。
        p.hint#stopDelHint 已经删除的原始记录不会恢复。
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
          span.tag#ph2Pct 66%
          span#ph2MetaL 正在写入第 3 / 4 批 · 预计剩余 8 秒
          span#ph2MetaR 168 / 256 条
          span.stat-num#stWritten 168
          span.stat-lab 已写入
          span.stat-num#stSkip 0
          span.stat-lab 已跳过
          span.stat-num#stLeft 88
          span.stat-lab 剩余
          span.stat-num 0
          span.stat-lab 失败
          div.alert-title 飞书暂时限制了写入速度，正在自动重试
          p.alert-desc#retryDesc 无需刷新页面，稍等片刻会自动继续写入第 3 批。
      ↳ 平时不显示（div.alert#delNote）：
          div.alert-title#delNoteTitle 全部拆出行写成功后，才会删除对应的原始记录
          p.alert-desc#delNoteDesc 写了一半失败的源记录保留原行，报告里会列明。
          div.alert-title 先建表，再写入；建表失败就不会执行
          p.alert-desc 不会建出半截表。建表期间，这个多维表格里别的新建数据表的操作要稍等一下，避免同时建出两张同名的表。
      ［按钮］#btnStop 停止
        ［链接］→split-report.html?d4=1&create=1 〔悬停提示：原型演示：这个按钮要等执行完成后才出现〕#btnReport 完成并查看报告
  ↳ 平时不显示（div.overlay#stopModal）：
  div.overlay#stopModal
      h2.modal-title#stopTitle 确认停止本次拆分？
        p 停止后，当前这一批写完就停下，不再写后面的批次。停下时已写入的行数会比现在显示的多一些。
        p.hint#stopHint 已写入的 168 条保留，不会回滚。之后按相同配置重跑，只补写还没写入的记录，不会重复。
        p.hint#stopDelHint 已经删除的原始记录不会恢复。
        ［按钮］ 继续执行
        ［按钮］#btnStopConfirm 确认停止
```

### split-exec.html?d4=1&del=1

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
          span.tag#ph2Pct 75%
          span#ph2MetaL 正在写入第 4 / 4 批 · 预计剩余 2 秒
          span#ph2MetaR 168 / 224 条
          span.stat-num#stWritten 168
          span.stat-lab 已写入
          span.stat-num#stSkip 0
          span.stat-lab 已跳过
          span.stat-num#stLeft 56
          span.stat-lab 剩余
          span.stat-num 0
          span.stat-lab 失败
          div.alert-title 飞书暂时限制了写入速度，正在自动重试
          p.alert-desc#retryDesc 无需刷新页面，稍等片刻会自动继续写入第 4 批。
          div.alert-title#delNoteTitle 记录写进目标表之后，才会删除对应的原始记录
          p.alert-desc#delNoteDesc 值没有配到表的记录不会删除，报告里会列明。
      ↳ 平时不显示（div.alert#createNote）：
          div.alert-title 先建表，再写入；建表失败就不会执行
          p.alert-desc 不会建出半截表。建表期间，这个多维表格里别的新建数据表的操作要稍等一下，避免同时建出两张同名的表。
      ［按钮］#btnStop 停止
        ［链接］→split-report.html?d4=1&del=1 〔悬停提示：原型演示：这个按钮要等执行完成后才出现〕#btnReport 完成并查看报告
  ↳ 平时不显示（div.overlay#stopModal）：
  div.overlay#stopModal
      h2.modal-title#stopTitle 确认停止本次拆分？
        p 停止后，当前这一批写完就停下，不再写后面的批次。停下时已写入的行数会比现在显示的多一些。
        p.hint#stopHint 已写入的 168 条保留，不会回滚。之后按相同配置重跑，只补写还没写入的记录，不会重复。
        p.hint#stopDelHint 已经删除的原始记录不会恢复。
        ［按钮］ 继续执行
        ［按钮］#btnStopConfirm 确认停止
```

## split-params.html

```
        ［按钮］ 自动化拆分
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      ↳ 平时不显示（div.alert#dangerTopBar）：
          div.alert-title 高危参数：已开启「拆分后删除原始记录」
          p.alert-desc 每次执行都会在拆分成功后删除源记录；某条记录的拆出行没有全部写成功时，这条记录会保留。
      ↳ 平时不显示（div.alert#createTopBar）：
          div.alert-title 高危参数：已开启「自动建表」
          p.alert-desc 以后每次执行，遇到没配对的值都会按值名自动新建数据表，单次最多 20 张；回执里列出这次新建了哪些表。
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
        ［按钮］#demoFirst 演示：没有溯源字段的表
      section.sec〔处理范围〕
          h2.sec-title 每次拆哪些记录
        div.seg〔处理范围〕
          ［按钮］ 整张表
          ［按钮］ 按视图
          ［按钮］〔当前〕 按新增记录
        ↳ 平时不显示（div）：
          p.hint 每次触发都检查整张表，只拆还没拆过的记录。在自动化里配「定时触发」。
        ↳ 平时不显示（div）：
            span.g-lab 视图
              ［下拉「待拆分（126 条）」］ 待拆分（126 条） 全部记录（184 条）
          p.hint 只处理视图里可见、并且还没拆过的记录。在自动化里配「定时触发」。
              div.alert-title 用「新增记录」触发时，请加一道筛选
              p.alert-desc 筛选条件选「Source Record ID 为空」。这样拆出来的行不会再触发一次，也省下没必要的请求。
                span.row-title 只拆触发的那一条
                span.row-desc 新增一条拆一条，不扫全表
                span.row-title 请求体里要带上这一条的记录 ID
                span.row-desc 取法见下面的说明
                span.row-title 拆出的行再次触发时，直接跳过
                span.row-desc 这些行带着 Source Record ID，回执显示「已跳过」
          p.hint 记录 ID 这样取：先在表里加一个公式字段 RECORD_ID，公式写 RECORD_ID()；再到自动化「发送请求」节点的请求体里，把 record_id 的值换成「触发记录的 RECORD_ID」。
          p.hint 原来用原版参数、只换了请求地址的自动化不用改：原来加的 record_id、record_id_field 两个参数照样可用。
      section.sec〔拆分规则〕
          h2.sec-title 拆什么
          ［链接］→split-config.html?step=2&from=params  修改规则
        ↳ 平时不显示（div.alert#updatedAlert）：
            div.alert-title 规则已更新，请求体跟着变了
            p.alert-desc 请重新生成参数，并替换自动化里已经粘贴的旧参数。
            span 数据表
            span 订单明细
            span 待拆字段
            span 标签（逗号「,」）、负责人
            span 组合方式
            span 按位置配对（短的留空）
            span 分隔符之间是空的时
            span 按位置保留，当作空值
            span 拆出的值写到
            span 标签、负责人（原字段）
            span 同步字段
            span 订单编号、金额、下单日期（3 个）
            span 保存形式
            span 独立记录
        p.hint 这些规则和「拆分一次」共用同一份。请求体里会带全，服务端照它执行，结果和手动预览的一致。
        p.hint 改过某条已拆记录的待拆分字段，或手动删过它的一部分拆出行之后，要先删掉这条记录的全部旧拆出行再重跑，否则新旧值会混在一起。
      section.sec〔其它参数〕
        h2.sec-title 其它参数
              div.label 只有一个值的记录
                ［下拉「照常拆出一行（默认）」］#singleSelect 照常拆出一行（默认） 跳过不处理
              span.check-desc 照常拆出一行：这类记录也写出一行拆分结果。跳过不处理：这类记录原样留着，不写任何拆分行；开了「拆分后删除原始记录」也不会删它。
              div.label 写入位置
                ［下拉「写回本表」］#targetSelect 写回本表 拆到其它表「订单明细-拆分明细」 按值分表
              span.check-desc#targetDesc 拆出的行写回这张表。拆到其它表、按值分表，都在这里选。
          ↳ 平时不显示（div#dispatchBlock）：
                div.label 按哪个字段的值分发
                  ［下拉「部门（单选）」］#dispatchField 部门（单选） 所属区域（多选）
                span.check-desc 只能用单选或多选字段，单次最多 20 个值。
              span.label 分发方式
              div.seg〔分发方式〕
                ［按钮］〔当前〕 分发到已有表
                ［按钮］ 自动建表
            p.hint#d4ModeHint 只向已配对的表分发，没配对的值留在源表不动。
              span.label 每个值分发到哪张表
              ［按钮］#addValue 添加一个值
                span.val-tag 华东
                  ［下拉「华东订单表」］ 华东订单表华南订单表不分发，留在源表
                span.val-tag 华南
                  ［下拉「华南订单表」］ 华东订单表华南订单表不分发，留在源表
                span.val-tag 华北
                  ［下拉「不分发，留在源表」］ 不分发，留在源表华东订单表华南订单表
                span.val-note#unmatchedNote 新建数据表「华北」
                  span.tag 待新建
            p.hint#unmatchedHint 「华北」还没有配对的表：这 32 条记录会留在源表，回执里会写明。
                  div.label 拆出的记录写入哪些字段
                  span.check-desc 订单编号、金额、下单日期（3 个）
                ［链接］→split-d4.html  修改
              div.label 拆分后删除原始记录
              span.check-desc#delDesc 每条源记录的全部拆出行写成功后才删除。
            ［按钮］#delSwitch 拆分后删除原始记录
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。拆分量很大时会自动转为后台执行，结果在「最近的执行」里看。
        ↳ 平时不显示（div#asyncHookRow）：
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
      ↳ 平时不显示（section.sec#firstRunSec）：
      section.sec〔首次运行确认〕#firstRunSec
            div.alert-title 这张表里有历史数据，又没有 Source Record ID 字段，第一次运行会被拒绝执行
            p.alert-desc 服务端分不清哪些记录已经拆过，第一次会直接拒绝执行，并在回执里提示先做首次运行确认。处理好了再勾选下面这一项。
        ［复选框·未勾］#firstRunAck 我已确认：表里原版拆出的历史行已经清理，或者接受这一次出现重复
      ↳ 平时不显示（p.hint#traceOk）：
      p.hint#traceOk 这张表已经有 Source Record ID 字段，第一次运行不会被拒绝，不需要确认。
      section.sec〔授权码〕
          label.label 多维表格授权码（PersonalBaseToken）
            span.req *
          ［按钮］ 拿不到授权码？
          ［输入框「DEMO-TOKEN-0000000000」］#tokenInput 多维表格授权码
          ［按钮］ 显示
        p.hint 仅文档所有者/管理员可在多维表格网页端生成；第一次查看「最近的执行」时还要用它验证一次，创建任务管理凭据。
      section.listBox〔执行回执消息推送配置〕
        ［按钮］〔未展开〕 飞书群机器人回执推送（可选） 仅异常时推送
        ↳ 平时不显示（div.coll-body#d6Body）：
          label.label 飞书群自定义机器人 Webhook URL
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0001」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示
          p.hint 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址。地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化自带的节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
      section.sec〔生成的自动化参数〕#paramsSec
          h2.sec-title 自动化请求参数（POST）
        p.hint 「发送请求」节点里要填两处：请求地址填到节点的请求地址，请求体填到请求体（JSON）。
        pre.code-box#paramsPre
          │ POST https://split-merge.snapdiff.app/api/v1/split-rows
          │ {
          │   "mode": "record",
          │   "record_id": "〔插入：触发记录的 RECORD_ID〕",
          │   "app_token": "••••••••••••",
          │   "table_id": "tblOrderDm",
          │   "split_fields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "mismatch_policy": "pad_short",
          │   "empty_segment": "keep_position",
          │   "value_mappings": { "标签": "标签", "负责人": "负责人" },
          │   "sync_fields": ["订单编号", "金额", "下单日期"],
          │   "save_as": "independent",
          │   "sync_single_value": true,
          │   "target_table_id": null,
          │   "delete_source": false,
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "base_token": "••••••••••••"
          │ }
          ［按钮］〔点击后提示：已复制请求地址。粘贴到「发送请求」节点的请求地址〕 复制请求地址
          ［按钮］〔点击后提示：已复制请求体 JSON。粘贴到「发送请求」节点的请求体（授权码请填回明文）〕 复制请求体
          div.alert-title 每次执行都有回执
          p.alert-desc 写明拆了多少条、跳过多少条、失败多少条及原因。想把回执推到飞书群，在上面的「飞书群机器人回执推送」里填机器人地址。
        ［按钮］#btnGen 生成参数
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 开启「拆分后删除原始记录」？
            div.alert-title 自动化每次执行，都会在拆分成功后删除源记录，此操作不可撤销
            p.alert-desc#delScope 按新增记录触发时，每次只删触发的那一条。每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在回执里列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］#btnDelCancel 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认开启
  ↳ 平时不显示（div.overlay#createModal）：
  div.overlay#createModal
      h2.modal-title#createTitle 开启「自动建表」？
            div.alert-title 以后每次执行，遇到没配对的值都会按值名自动新建数据表，此操作不可撤销
            p.alert-desc#createScope 眼下会新建的表：「华北」。以后跑出新的值时会直接建表，单次最多 20 张；回执里列出这次新建了哪些表。
        ［复选框·未勾］#createAck 已知晓无法撤销
        ［按钮］#btnCreateCancel 取消
        ［按钮·不可点］〔不可点〕#btnCreateConfirm 确认开启
  ↳ 平时不显示（div.overlay#adminGuideModal）：
  div.overlay#adminGuideModal
      h2.modal-title#adminGuideTitle 向文档管理员获取授权码
        p.hint 授权码只能由多维表格的所有者或管理员在网页端生成。复制下面说明发给管理员即可：
        pre.code-box
          │ 你好，我正在为《订单明细》配置「墨格字段拆行」的自动化拆分，需要你协助：在飞书网页端打开这个多维表格，在「插件市场」里点「自定义插件」，再在自定义插件面板点「获取授权码」，把生成的授权码私发给我。人员离职或要收回权限时，随时可以在同一入口关闭或更新授权码。
        p.hint 授权码默认永久有效，只能在多维表格网页端关闭或更新；要停掉这条自动化，直接在飞书自动化里关掉那条流程。
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已复制向管理员申请授权码的说明话术〕 一键复制发给管理员
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-params.html?trig=view

```
        ［按钮］ 自动化拆分
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      ↳ 平时不显示（div.alert#dangerTopBar）：
          div.alert-title 高危参数：已开启「拆分后删除原始记录」
          p.alert-desc 每次执行都会在拆分成功后删除源记录；某条记录的拆出行没有全部写成功时，这条记录会保留。
      ↳ 平时不显示（div.alert#createTopBar）：
          div.alert-title 高危参数：已开启「自动建表」
          p.alert-desc 以后每次执行，遇到没配对的值都会按值名自动新建数据表，单次最多 20 张；回执里列出这次新建了哪些表。
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
        ［按钮］#demoFirst 演示：没有溯源字段的表
      section.sec〔处理范围〕
          h2.sec-title 每次拆哪些记录
        div.seg〔处理范围〕
          ［按钮］ 整张表
          ［按钮］〔当前〕 按视图
          ［按钮］ 按新增记录
        ↳ 平时不显示（div）：
          p.hint 每次触发都检查整张表，只拆还没拆过的记录。在自动化里配「定时触发」。
            span.g-lab 视图
              ［下拉「待拆分（126 条）」］ 待拆分（126 条） 全部记录（184 条）
          p.hint 只处理视图里可见、并且还没拆过的记录。在自动化里配「定时触发」。
        ↳ 平时不显示（div）：
              div.alert-title 用「新增记录」触发时，请加一道筛选
              p.alert-desc 筛选条件选「Source Record ID 为空」。这样拆出来的行不会再触发一次，也省下没必要的请求。
                span.row-title 只拆触发的那一条
                span.row-desc 新增一条拆一条，不扫全表
                span.row-title 请求体里要带上这一条的记录 ID
                span.row-desc 取法见下面的说明
                span.row-title 拆出的行再次触发时，直接跳过
                span.row-desc 这些行带着 Source Record ID，回执显示「已跳过」
          p.hint 记录 ID 这样取：先在表里加一个公式字段 RECORD_ID，公式写 RECORD_ID()；再到自动化「发送请求」节点的请求体里，把 record_id 的值换成「触发记录的 RECORD_ID」。
          p.hint 原来用原版参数、只换了请求地址的自动化不用改：原来加的 record_id、record_id_field 两个参数照样可用。
      section.sec〔拆分规则〕
          h2.sec-title 拆什么
          ［链接］→split-config.html?step=2&from=params  修改规则
        ↳ 平时不显示（div.alert#updatedAlert）：
            div.alert-title 规则已更新，请求体跟着变了
            p.alert-desc 请重新生成参数，并替换自动化里已经粘贴的旧参数。
            span 数据表
            span 订单明细
            span 待拆字段
            span 标签（逗号「,」）、负责人
            span 组合方式
            span 按位置配对（短的留空）
            span 分隔符之间是空的时
            span 按位置保留，当作空值
            span 拆出的值写到
            span 标签、负责人（原字段）
            span 同步字段
            span 订单编号、金额、下单日期（3 个）
            span 保存形式
            span 独立记录
        p.hint 这些规则和「拆分一次」共用同一份。请求体里会带全，服务端照它执行，结果和手动预览的一致。
        p.hint 改过某条已拆记录的待拆分字段，或手动删过它的一部分拆出行之后，要先删掉这条记录的全部旧拆出行再重跑，否则新旧值会混在一起。
      section.sec〔其它参数〕
        h2.sec-title 其它参数
              div.label 只有一个值的记录
                ［下拉「照常拆出一行（默认）」］#singleSelect 照常拆出一行（默认） 跳过不处理
              span.check-desc 照常拆出一行：这类记录也写出一行拆分结果。跳过不处理：这类记录原样留着，不写任何拆分行；开了「拆分后删除原始记录」也不会删它。
              div.label 写入位置
                ［下拉「写回本表」］#targetSelect 写回本表 拆到其它表「订单明细-拆分明细」 按值分表
              span.check-desc#targetDesc 拆出的行写回这张表。拆到其它表、按值分表，都在这里选。
          ↳ 平时不显示（div#dispatchBlock）：
                div.label 按哪个字段的值分发
                  ［下拉「部门（单选）」］#dispatchField 部门（单选） 所属区域（多选）
                span.check-desc 只能用单选或多选字段，单次最多 20 个值。
              span.label 分发方式
              div.seg〔分发方式〕
                ［按钮］〔当前〕 分发到已有表
                ［按钮］ 自动建表
            p.hint#d4ModeHint 只向已配对的表分发，没配对的值留在源表不动。
              span.label 每个值分发到哪张表
              ［按钮］#addValue 添加一个值
                span.val-tag 华东
                  ［下拉「华东订单表」］ 华东订单表华南订单表不分发，留在源表
                span.val-tag 华南
                  ［下拉「华南订单表」］ 华东订单表华南订单表不分发，留在源表
                span.val-tag 华北
                  ［下拉「不分发，留在源表」］ 不分发，留在源表华东订单表华南订单表
                span.val-note#unmatchedNote 新建数据表「华北」
                  span.tag 待新建
            p.hint#unmatchedHint 「华北」还没有配对的表：这 32 条记录会留在源表，回执里会写明。
                  div.label 拆出的记录写入哪些字段
                  span.check-desc 订单编号、金额、下单日期（3 个）
                ［链接］→split-d4.html  修改
              div.label 拆分后删除原始记录
              span.check-desc#delDesc 每条源记录的全部拆出行写成功后才删除。
            ［按钮］#delSwitch 拆分后删除原始记录
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。拆分量很大时会自动转为后台执行，结果在「最近的执行」里看。
        ↳ 平时不显示（div#asyncHookRow）：
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
      ↳ 平时不显示（section.sec#firstRunSec）：
      section.sec〔首次运行确认〕#firstRunSec
            div.alert-title 这张表里有历史数据，又没有 Source Record ID 字段，第一次运行会被拒绝执行
            p.alert-desc 服务端分不清哪些记录已经拆过，第一次会直接拒绝执行，并在回执里提示先做首次运行确认。处理好了再勾选下面这一项。
        ［复选框·未勾］#firstRunAck 我已确认：表里原版拆出的历史行已经清理，或者接受这一次出现重复
      p.hint#traceOk 这张表已经有 Source Record ID 字段，第一次运行不会被拒绝，不需要确认。
      section.sec〔授权码〕
          label.label 多维表格授权码（PersonalBaseToken）
            span.req *
          ［按钮］ 拿不到授权码？
          ［输入框「DEMO-TOKEN-0000000000」］#tokenInput 多维表格授权码
          ［按钮］ 显示
        p.hint 仅文档所有者/管理员可在多维表格网页端生成；第一次查看「最近的执行」时还要用它验证一次，创建任务管理凭据。
      section.listBox〔执行回执消息推送配置〕
        ［按钮］〔未展开〕 飞书群机器人回执推送（可选） 仅异常时推送
        ↳ 平时不显示（div.coll-body#d6Body）：
          label.label 飞书群自定义机器人 Webhook URL
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0001」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示
          p.hint 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址。地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化自带的节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
      section.sec〔生成的自动化参数〕#paramsSec
          h2.sec-title 自动化请求参数（POST）
        p.hint 「发送请求」节点里要填两处：请求地址填到节点的请求地址，请求体填到请求体（JSON）。
        pre.code-box#paramsPre
          │ POST https://split-merge.snapdiff.app/api/v1/split-rows
          │ {
          │   "mode": "view",
          │   "view_id": "vewPending",
          │   "app_token": "••••••••••••",
          │   "table_id": "tblOrderDm",
          │   "split_fields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "mismatch_policy": "pad_short",
          │   "empty_segment": "keep_position",
          │   "value_mappings": { "标签": "标签", "负责人": "负责人" },
          │   "sync_fields": ["订单编号", "金额", "下单日期"],
          │   "save_as": "independent",
          │   "sync_single_value": true,
          │   "target_table_id": null,
          │   "delete_source": false,
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "base_token": "••••••••••••"
          │ }
          ［按钮］〔点击后提示：已复制请求地址。粘贴到「发送请求」节点的请求地址〕 复制请求地址
          ［按钮］〔点击后提示：已复制请求体 JSON。粘贴到「发送请求」节点的请求体（授权码请填回明文）〕 复制请求体
          div.alert-title 每次执行都有回执
          p.alert-desc 写明拆了多少条、跳过多少条、失败多少条及原因。想把回执推到飞书群，在上面的「飞书群机器人回执推送」里填机器人地址。
        ［按钮］#btnGen 生成参数
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 开启「拆分后删除原始记录」？
            div.alert-title 自动化每次执行，都会在拆分成功后删除源记录，此操作不可撤销
            p.alert-desc#delScope 按新增记录触发时，每次只删触发的那一条。每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在回执里列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］#btnDelCancel 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认开启
  ↳ 平时不显示（div.overlay#createModal）：
  div.overlay#createModal
      h2.modal-title#createTitle 开启「自动建表」？
            div.alert-title 以后每次执行，遇到没配对的值都会按值名自动新建数据表，此操作不可撤销
            p.alert-desc#createScope 眼下会新建的表：「华北」。以后跑出新的值时会直接建表，单次最多 20 张；回执里列出这次新建了哪些表。
        ［复选框·未勾］#createAck 已知晓无法撤销
        ［按钮］#btnCreateCancel 取消
        ［按钮·不可点］〔不可点〕#btnCreateConfirm 确认开启
  ↳ 平时不显示（div.overlay#adminGuideModal）：
  div.overlay#adminGuideModal
      h2.modal-title#adminGuideTitle 向文档管理员获取授权码
        p.hint 授权码只能由多维表格的所有者或管理员在网页端生成。复制下面说明发给管理员即可：
        pre.code-box
          │ 你好，我正在为《订单明细》配置「墨格字段拆行」的自动化拆分，需要你协助：在飞书网页端打开这个多维表格，在「插件市场」里点「自定义插件」，再在自定义插件面板点「获取授权码」，把生成的授权码私发给我。人员离职或要收回权限时，随时可以在同一入口关闭或更新授权码。
        p.hint 授权码默认永久有效，只能在多维表格网页端关闭或更新；要停掉这条自动化，直接在飞书自动化里关掉那条流程。
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已复制向管理员申请授权码的说明话术〕 一键复制发给管理员
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-params.html?trig=view&firstrun=1

```
        ［按钮］ 自动化拆分
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      ↳ 平时不显示（div.alert#dangerTopBar）：
          div.alert-title 高危参数：已开启「拆分后删除原始记录」
          p.alert-desc 每次执行都会在拆分成功后删除源记录；某条记录的拆出行没有全部写成功时，这条记录会保留。
      ↳ 平时不显示（div.alert#createTopBar）：
          div.alert-title 高危参数：已开启「自动建表」
          p.alert-desc 以后每次执行，遇到没配对的值都会按值名自动新建数据表，单次最多 20 张；回执里列出这次新建了哪些表。
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
        ［按钮］#demoFirst 演示：没有溯源字段的表
      section.sec〔处理范围〕
          h2.sec-title 每次拆哪些记录
        div.seg〔处理范围〕
          ［按钮］ 整张表
          ［按钮］〔当前〕 按视图
          ［按钮］ 按新增记录
        ↳ 平时不显示（div）：
          p.hint 每次触发都检查整张表，只拆还没拆过的记录。在自动化里配「定时触发」。
            span.g-lab 视图
              ［下拉「待拆分（126 条）」］ 待拆分（126 条） 全部记录（184 条）
          p.hint 只处理视图里可见、并且还没拆过的记录。在自动化里配「定时触发」。
        ↳ 平时不显示（div）：
              div.alert-title 用「新增记录」触发时，请加一道筛选
              p.alert-desc 筛选条件选「Source Record ID 为空」。这样拆出来的行不会再触发一次，也省下没必要的请求。
                span.row-title 只拆触发的那一条
                span.row-desc 新增一条拆一条，不扫全表
                span.row-title 请求体里要带上这一条的记录 ID
                span.row-desc 取法见下面的说明
                span.row-title 拆出的行再次触发时，直接跳过
                span.row-desc 这些行带着 Source Record ID，回执显示「已跳过」
          p.hint 记录 ID 这样取：先在表里加一个公式字段 RECORD_ID，公式写 RECORD_ID()；再到自动化「发送请求」节点的请求体里，把 record_id 的值换成「触发记录的 RECORD_ID」。
          p.hint 原来用原版参数、只换了请求地址的自动化不用改：原来加的 record_id、record_id_field 两个参数照样可用。
      section.sec〔拆分规则〕
          h2.sec-title 拆什么
          ［链接］→split-config.html?step=2&from=params  修改规则
        ↳ 平时不显示（div.alert#updatedAlert）：
            div.alert-title 规则已更新，请求体跟着变了
            p.alert-desc 请重新生成参数，并替换自动化里已经粘贴的旧参数。
            span 数据表
            span 订单明细
            span 待拆字段
            span 标签（逗号「,」）、负责人
            span 组合方式
            span 按位置配对（短的留空）
            span 分隔符之间是空的时
            span 按位置保留，当作空值
            span 拆出的值写到
            span 标签、负责人（原字段）
            span 同步字段
            span 订单编号、金额、下单日期（3 个）
            span 保存形式
            span 独立记录
        p.hint 这些规则和「拆分一次」共用同一份。请求体里会带全，服务端照它执行，结果和手动预览的一致。
        p.hint 改过某条已拆记录的待拆分字段，或手动删过它的一部分拆出行之后，要先删掉这条记录的全部旧拆出行再重跑，否则新旧值会混在一起。
      section.sec〔其它参数〕
        h2.sec-title 其它参数
              div.label 只有一个值的记录
                ［下拉「照常拆出一行（默认）」］#singleSelect 照常拆出一行（默认） 跳过不处理
              span.check-desc 照常拆出一行：这类记录也写出一行拆分结果。跳过不处理：这类记录原样留着，不写任何拆分行；开了「拆分后删除原始记录」也不会删它。
              div.label 写入位置
                ［下拉「写回本表」］#targetSelect 写回本表 拆到其它表「订单明细-拆分明细」 按值分表
              span.check-desc#targetDesc 拆出的行写回这张表。拆到其它表、按值分表，都在这里选。
          ↳ 平时不显示（div#dispatchBlock）：
                div.label 按哪个字段的值分发
                  ［下拉「部门（单选）」］#dispatchField 部门（单选） 所属区域（多选）
                span.check-desc 只能用单选或多选字段，单次最多 20 个值。
              span.label 分发方式
              div.seg〔分发方式〕
                ［按钮］〔当前〕 分发到已有表
                ［按钮］ 自动建表
            p.hint#d4ModeHint 只向已配对的表分发，没配对的值留在源表不动。
              span.label 每个值分发到哪张表
              ［按钮］#addValue 添加一个值
                span.val-tag 华东
                  ［下拉「华东订单表」］ 华东订单表华南订单表不分发，留在源表
                span.val-tag 华南
                  ［下拉「华南订单表」］ 华东订单表华南订单表不分发，留在源表
                span.val-tag 华北
                  ［下拉「不分发，留在源表」］ 不分发，留在源表华东订单表华南订单表
                span.val-note#unmatchedNote 新建数据表「华北」
                  span.tag 待新建
            p.hint#unmatchedHint 「华北」还没有配对的表：这 32 条记录会留在源表，回执里会写明。
                  div.label 拆出的记录写入哪些字段
                  span.check-desc 订单编号、金额、下单日期（3 个）
                ［链接］→split-d4.html  修改
              div.label 拆分后删除原始记录
              span.check-desc#delDesc 每条源记录的全部拆出行写成功后才删除。
            ［按钮］#delSwitch 拆分后删除原始记录
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。拆分量很大时会自动转为后台执行，结果在「最近的执行」里看。
        ↳ 平时不显示（div#asyncHookRow）：
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
      section.sec〔首次运行确认〕#firstRunSec
            div.alert-title 这张表里有历史数据，又没有 Source Record ID 字段，第一次运行会被拒绝执行
            p.alert-desc 服务端分不清哪些记录已经拆过，第一次会直接拒绝执行，并在回执里提示先做首次运行确认。处理好了再勾选下面这一项。
        ［复选框·未勾］#firstRunAck 我已确认：表里原版拆出的历史行已经清理，或者接受这一次出现重复
      ↳ 平时不显示（p.hint#traceOk）：
      p.hint#traceOk 这张表已经有 Source Record ID 字段，第一次运行不会被拒绝，不需要确认。
      section.sec〔授权码〕
          label.label 多维表格授权码（PersonalBaseToken）
            span.req *
          ［按钮］ 拿不到授权码？
          ［输入框「DEMO-TOKEN-0000000000」］#tokenInput 多维表格授权码
          ［按钮］ 显示
        p.hint 仅文档所有者/管理员可在多维表格网页端生成；第一次查看「最近的执行」时还要用它验证一次，创建任务管理凭据。
      section.listBox〔执行回执消息推送配置〕
        ［按钮］〔未展开〕 飞书群机器人回执推送（可选） 仅异常时推送
        ↳ 平时不显示（div.coll-body#d6Body）：
          label.label 飞书群自定义机器人 Webhook URL
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0001」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示
          p.hint 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址。地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化自带的节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
      section.sec〔生成的自动化参数〕#paramsSec
          h2.sec-title 自动化请求参数（POST）
        p.hint 「发送请求」节点里要填两处：请求地址填到节点的请求地址，请求体填到请求体（JSON）。
        pre.code-box#paramsPre
          │ POST https://split-merge.snapdiff.app/api/v1/split-rows
          │ {
          │   "mode": "view",
          │   "view_id": "vewPending",
          │   "app_token": "••••••••••••",
          │   "table_id": "tblOrderDm",
          │   "split_fields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "mismatch_policy": "pad_short",
          │   "empty_segment": "keep_position",
          │   "value_mappings": { "标签": "标签", "负责人": "负责人" },
          │   "sync_fields": ["订单编号", "金额", "下单日期"],
          │   "save_as": "independent",
          │   "sync_single_value": true,
          │   "target_table_id": null,
          │   "delete_source": false,
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "first_run_ack": false,
          │   "base_token": "••••••••••••"
          │ }
          ［按钮］〔点击后提示：已复制请求地址。粘贴到「发送请求」节点的请求地址〕 复制请求地址
          ［按钮］〔点击后提示：已复制请求体 JSON。粘贴到「发送请求」节点的请求体（授权码请填回明文）〕 复制请求体
          div.alert-title 每次执行都有回执
          p.alert-desc 写明拆了多少条、跳过多少条、失败多少条及原因。想把回执推到飞书群，在上面的「飞书群机器人回执推送」里填机器人地址。
        ［按钮］#btnGen 生成参数
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 开启「拆分后删除原始记录」？
            div.alert-title 自动化每次执行，都会在拆分成功后删除源记录，此操作不可撤销
            p.alert-desc#delScope 按新增记录触发时，每次只删触发的那一条。每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在回执里列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］#btnDelCancel 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认开启
  ↳ 平时不显示（div.overlay#createModal）：
  div.overlay#createModal
      h2.modal-title#createTitle 开启「自动建表」？
            div.alert-title 以后每次执行，遇到没配对的值都会按值名自动新建数据表，此操作不可撤销
            p.alert-desc#createScope 眼下会新建的表：「华北」。以后跑出新的值时会直接建表，单次最多 20 张；回执里列出这次新建了哪些表。
        ［复选框·未勾］#createAck 已知晓无法撤销
        ［按钮］#btnCreateCancel 取消
        ［按钮·不可点］〔不可点〕#btnCreateConfirm 确认开启
  ↳ 平时不显示（div.overlay#adminGuideModal）：
  div.overlay#adminGuideModal
      h2.modal-title#adminGuideTitle 向文档管理员获取授权码
        p.hint 授权码只能由多维表格的所有者或管理员在网页端生成。复制下面说明发给管理员即可：
        pre.code-box
          │ 你好，我正在为《订单明细》配置「墨格字段拆行」的自动化拆分，需要你协助：在飞书网页端打开这个多维表格，在「插件市场」里点「自定义插件」，再在自定义插件面板点「获取授权码」，把生成的授权码私发给我。人员离职或要收回权限时，随时可以在同一入口关闭或更新授权码。
        p.hint 授权码默认永久有效，只能在多维表格网页端关闭或更新；要停掉这条自动化，直接在飞书自动化里关掉那条流程。
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已复制向管理员申请授权码的说明话术〕 一键复制发给管理员
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-params.html?exec=async

```
        ［按钮］ 自动化拆分
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      ↳ 平时不显示（div.alert#dangerTopBar）：
          div.alert-title 高危参数：已开启「拆分后删除原始记录」
          p.alert-desc 每次执行都会在拆分成功后删除源记录；某条记录的拆出行没有全部写成功时，这条记录会保留。
      ↳ 平时不显示（div.alert#createTopBar）：
          div.alert-title 高危参数：已开启「自动建表」
          p.alert-desc 以后每次执行，遇到没配对的值都会按值名自动新建数据表，单次最多 20 张；回执里列出这次新建了哪些表。
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
        ［按钮］#demoFirst 演示：没有溯源字段的表
      section.sec〔处理范围〕
          h2.sec-title 每次拆哪些记录
        div.seg〔处理范围〕
          ［按钮］ 整张表
          ［按钮］ 按视图
          ［按钮］〔当前〕 按新增记录
        ↳ 平时不显示（div）：
          p.hint 每次触发都检查整张表，只拆还没拆过的记录。在自动化里配「定时触发」。
        ↳ 平时不显示（div）：
            span.g-lab 视图
              ［下拉「待拆分（126 条）」］ 待拆分（126 条） 全部记录（184 条）
          p.hint 只处理视图里可见、并且还没拆过的记录。在自动化里配「定时触发」。
              div.alert-title 用「新增记录」触发时，请加一道筛选
              p.alert-desc 筛选条件选「Source Record ID 为空」。这样拆出来的行不会再触发一次，也省下没必要的请求。
                span.row-title 只拆触发的那一条
                span.row-desc 新增一条拆一条，不扫全表
                span.row-title 请求体里要带上这一条的记录 ID
                span.row-desc 取法见下面的说明
                span.row-title 拆出的行再次触发时，直接跳过
                span.row-desc 这些行带着 Source Record ID，回执显示「已跳过」
          p.hint 记录 ID 这样取：先在表里加一个公式字段 RECORD_ID，公式写 RECORD_ID()；再到自动化「发送请求」节点的请求体里，把 record_id 的值换成「触发记录的 RECORD_ID」。
          p.hint 原来用原版参数、只换了请求地址的自动化不用改：原来加的 record_id、record_id_field 两个参数照样可用。
      section.sec〔拆分规则〕
          h2.sec-title 拆什么
          ［链接］→split-config.html?step=2&from=params  修改规则
        ↳ 平时不显示（div.alert#updatedAlert）：
            div.alert-title 规则已更新，请求体跟着变了
            p.alert-desc 请重新生成参数，并替换自动化里已经粘贴的旧参数。
            span 数据表
            span 订单明细
            span 待拆字段
            span 标签（逗号「,」）、负责人
            span 组合方式
            span 按位置配对（短的留空）
            span 分隔符之间是空的时
            span 按位置保留，当作空值
            span 拆出的值写到
            span 标签、负责人（原字段）
            span 同步字段
            span 订单编号、金额、下单日期（3 个）
            span 保存形式
            span 独立记录
        p.hint 这些规则和「拆分一次」共用同一份。请求体里会带全，服务端照它执行，结果和手动预览的一致。
        p.hint 改过某条已拆记录的待拆分字段，或手动删过它的一部分拆出行之后，要先删掉这条记录的全部旧拆出行再重跑，否则新旧值会混在一起。
      section.sec〔其它参数〕
        h2.sec-title 其它参数
              div.label 只有一个值的记录
                ［下拉「照常拆出一行（默认）」］#singleSelect 照常拆出一行（默认） 跳过不处理
              span.check-desc 照常拆出一行：这类记录也写出一行拆分结果。跳过不处理：这类记录原样留着，不写任何拆分行；开了「拆分后删除原始记录」也不会删它。
              div.label 写入位置
                ［下拉「写回本表」］#targetSelect 写回本表 拆到其它表「订单明细-拆分明细」 按值分表
              span.check-desc#targetDesc 拆出的行写回这张表。拆到其它表、按值分表，都在这里选。
          ↳ 平时不显示（div#dispatchBlock）：
                div.label 按哪个字段的值分发
                  ［下拉「部门（单选）」］#dispatchField 部门（单选） 所属区域（多选）
                span.check-desc 只能用单选或多选字段，单次最多 20 个值。
              span.label 分发方式
              div.seg〔分发方式〕
                ［按钮］〔当前〕 分发到已有表
                ［按钮］ 自动建表
            p.hint#d4ModeHint 只向已配对的表分发，没配对的值留在源表不动。
              span.label 每个值分发到哪张表
              ［按钮］#addValue 添加一个值
                span.val-tag 华东
                  ［下拉「华东订单表」］ 华东订单表华南订单表不分发，留在源表
                span.val-tag 华南
                  ［下拉「华南订单表」］ 华东订单表华南订单表不分发，留在源表
                span.val-tag 华北
                  ［下拉「不分发，留在源表」］ 不分发，留在源表华东订单表华南订单表
                span.val-note#unmatchedNote 新建数据表「华北」
                  span.tag 待新建
            p.hint#unmatchedHint 「华北」还没有配对的表：这 32 条记录会留在源表，回执里会写明。
                  div.label 拆出的记录写入哪些字段
                  span.check-desc 订单编号、金额、下单日期（3 个）
                ［链接］→split-d4.html  修改
              div.label 拆分后删除原始记录
              span.check-desc#delDesc 每条源记录的全部拆出行写成功后才删除。
            ［按钮］#delSwitch 拆分后删除原始记录
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］ 同步
            ［按钮］〔当前〕 异步
        p.hint#execHint 异步：请求马上返回，服务端在后台执行，完成后把回执发到你填的地址。适合数据量大的拆分。
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
      ↳ 平时不显示（section.sec#firstRunSec）：
      section.sec〔首次运行确认〕#firstRunSec
            div.alert-title 这张表里有历史数据，又没有 Source Record ID 字段，第一次运行会被拒绝执行
            p.alert-desc 服务端分不清哪些记录已经拆过，第一次会直接拒绝执行，并在回执里提示先做首次运行确认。处理好了再勾选下面这一项。
        ［复选框·未勾］#firstRunAck 我已确认：表里原版拆出的历史行已经清理，或者接受这一次出现重复
      ↳ 平时不显示（p.hint#traceOk）：
      p.hint#traceOk 这张表已经有 Source Record ID 字段，第一次运行不会被拒绝，不需要确认。
      section.sec〔授权码〕
          label.label 多维表格授权码（PersonalBaseToken）
            span.req *
          ［按钮］ 拿不到授权码？
          ［输入框「DEMO-TOKEN-0000000000」］#tokenInput 多维表格授权码
          ［按钮］ 显示
        p.hint 仅文档所有者/管理员可在多维表格网页端生成；第一次查看「最近的执行」时还要用它验证一次，创建任务管理凭据。
      section.listBox〔执行回执消息推送配置〕
        ［按钮］〔未展开〕 飞书群机器人回执推送（可选） 仅异常时推送
        ↳ 平时不显示（div.coll-body#d6Body）：
          label.label 飞书群自定义机器人 Webhook URL
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0001」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示
          p.hint 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址。地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化自带的节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
      section.sec〔生成的自动化参数〕#paramsSec
          h2.sec-title 自动化请求参数（POST）
        p.hint 「发送请求」节点里要填两处：请求地址填到节点的请求地址，请求体填到请求体（JSON）。
        pre.code-box#paramsPre
          │ POST https://split-merge.snapdiff.app/api/v1/split-rows
          │ {
          │   "mode": "record",
          │   "record_id": "〔插入：触发记录的 RECORD_ID〕",
          │   "app_token": "••••••••••••",
          │   "table_id": "tblOrderDm",
          │   "split_fields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "mismatch_policy": "pad_short",
          │   "empty_segment": "keep_position",
          │   "value_mappings": { "标签": "标签", "负责人": "负责人" },
          │   "sync_fields": ["订单编号", "金额", "下单日期"],
          │   "save_as": "independent",
          │   "sync_single_value": true,
          │   "target_table_id": null,
          │   "delete_source": false,
          │   "webhook_url": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "base_token": "••••••••••••"
          │ }
          ［按钮］〔点击后提示：已复制请求地址。粘贴到「发送请求」节点的请求地址〕 复制请求地址
          ［按钮］〔点击后提示：已复制请求体 JSON。粘贴到「发送请求」节点的请求体（授权码请填回明文）〕 复制请求体
          div.alert-title 每次执行都有回执
          p.alert-desc 写明拆了多少条、跳过多少条、失败多少条及原因。想把回执推到飞书群，在上面的「飞书群机器人回执推送」里填机器人地址。
        ［按钮］#btnGen 生成参数
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 开启「拆分后删除原始记录」？
            div.alert-title 自动化每次执行，都会在拆分成功后删除源记录，此操作不可撤销
            p.alert-desc#delScope 按新增记录触发时，每次只删触发的那一条。每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在回执里列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］#btnDelCancel 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认开启
  ↳ 平时不显示（div.overlay#createModal）：
  div.overlay#createModal
      h2.modal-title#createTitle 开启「自动建表」？
            div.alert-title 以后每次执行，遇到没配对的值都会按值名自动新建数据表，此操作不可撤销
            p.alert-desc#createScope 眼下会新建的表：「华北」。以后跑出新的值时会直接建表，单次最多 20 张；回执里列出这次新建了哪些表。
        ［复选框·未勾］#createAck 已知晓无法撤销
        ［按钮］#btnCreateCancel 取消
        ［按钮·不可点］〔不可点〕#btnCreateConfirm 确认开启
  ↳ 平时不显示（div.overlay#adminGuideModal）：
  div.overlay#adminGuideModal
      h2.modal-title#adminGuideTitle 向文档管理员获取授权码
        p.hint 授权码只能由多维表格的所有者或管理员在网页端生成。复制下面说明发给管理员即可：
        pre.code-box
          │ 你好，我正在为《订单明细》配置「墨格字段拆行」的自动化拆分，需要你协助：在飞书网页端打开这个多维表格，在「插件市场」里点「自定义插件」，再在自定义插件面板点「获取授权码」，把生成的授权码私发给我。人员离职或要收回权限时，随时可以在同一入口关闭或更新授权码。
        p.hint 授权码默认永久有效，只能在多维表格网页端关闭或更新；要停掉这条自动化，直接在飞书自动化里关掉那条流程。
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已复制向管理员申请授权码的说明话术〕 一键复制发给管理员
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-params.html?d4=1&exec=async

```
        ［按钮］ 自动化拆分
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      ↳ 平时不显示（div.alert#dangerTopBar）：
          div.alert-title 高危参数：已开启「拆分后删除原始记录」
          p.alert-desc 每次执行都会在拆分成功后删除源记录；某条记录的拆出行没有全部写成功时，这条记录会保留。
      ↳ 平时不显示（div.alert#createTopBar）：
          div.alert-title 高危参数：已开启「自动建表」
          p.alert-desc 以后每次执行，遇到没配对的值都会按值名自动新建数据表，单次最多 20 张；回执里列出这次新建了哪些表。
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
        ［按钮］#demoFirst 演示：没有溯源字段的表
      section.sec〔处理范围〕
          h2.sec-title 每次拆哪些记录
        div.seg〔处理范围〕
          ［按钮］ 整张表
          ［按钮］ 按视图
          ［按钮］〔当前〕 按新增记录
        ↳ 平时不显示（div）：
          p.hint 每次触发都检查整张表，只拆还没拆过的记录。在自动化里配「定时触发」。
        ↳ 平时不显示（div）：
            span.g-lab 视图
              ［下拉「待拆分（126 条）」］ 待拆分（126 条） 全部记录（184 条）
          p.hint 只处理视图里可见、并且还没拆过的记录。在自动化里配「定时触发」。
              div.alert-title 用「新增记录」触发时，请加一道筛选
              p.alert-desc 筛选条件选「Source Record ID 为空」。这样拆出来的行不会再触发一次，也省下没必要的请求。
                span.row-title 只拆触发的那一条
                span.row-desc 新增一条拆一条，不扫全表
                span.row-title 请求体里要带上这一条的记录 ID
                span.row-desc 取法见下面的说明
                span.row-title 拆出的行再次触发时，直接跳过
                span.row-desc 这些行带着 Source Record ID，回执显示「已跳过」
          p.hint 记录 ID 这样取：先在表里加一个公式字段 RECORD_ID，公式写 RECORD_ID()；再到自动化「发送请求」节点的请求体里，把 record_id 的值换成「触发记录的 RECORD_ID」。
          p.hint 原来用原版参数、只换了请求地址的自动化不用改：原来加的 record_id、record_id_field 两个参数照样可用。
      section.sec〔拆分规则〕
          h2.sec-title 拆什么
          ［链接］→split-config.html?step=2&from=params  修改规则
        ↳ 平时不显示（div.alert#updatedAlert）：
            div.alert-title 规则已更新，请求体跟着变了
            p.alert-desc 请重新生成参数，并替换自动化里已经粘贴的旧参数。
            span 数据表
            span 订单明细
            span 待拆字段
            span 标签（逗号「,」）、负责人
            span 组合方式
            span 按位置配对（短的留空）
            span 分隔符之间是空的时
            span 按位置保留，当作空值
            span 拆出的值写到
            span 标签、负责人（原字段）
            span 同步字段
            span 订单编号、金额、下单日期（3 个）
            span 保存形式
            span 独立记录
        p.hint 这些规则和「拆分一次」共用同一份。请求体里会带全，服务端照它执行，结果和手动预览的一致。
        p.hint 改过某条已拆记录的待拆分字段，或手动删过它的一部分拆出行之后，要先删掉这条记录的全部旧拆出行再重跑，否则新旧值会混在一起。
      section.sec〔其它参数〕
        h2.sec-title 其它参数
              div.label 只有一个值的记录
                ［下拉「照常拆出一行（默认）」］#singleSelect 照常拆出一行（默认） 跳过不处理
              span.check-desc 照常拆出一行：这类记录也写出一行拆分结果。跳过不处理：这类记录原样留着，不写任何拆分行；开了「拆分后删除原始记录」也不会删它。
              div.label 写入位置
                ［下拉「按值分表」］#targetSelect 写回本表 拆到其它表「订单明细-拆分明细」 按值分表
              span.check-desc#targetDesc 拆出的行写回这张表。拆到其它表、按值分表，都在这里选。
                div.label 按哪个字段的值分发
                  ［下拉「部门（单选）」］#dispatchField 部门（单选） 所属区域（多选）
                span.check-desc 只能用单选或多选字段，单次最多 20 个值。
              span.label 分发方式
              div.seg〔分发方式〕
                ［按钮］〔当前〕 分发到已有表
                ［按钮］ 自动建表
            p.hint#d4ModeHint 只向已配对的表分发，没配对的值留在源表不动。
              span.label 每个值分发到哪张表
              ［按钮］#addValue 添加一个值
                span.val-tag 华东
                  ［下拉「华东订单表」］ 华东订单表 华南订单表 不分发，留在源表
                span.val-tag 华南
                  ［下拉「华南订单表」］ 华东订单表 华南订单表 不分发，留在源表
                span.val-tag 华北
                  ［下拉「不分发，留在源表」］ 不分发，留在源表 华东订单表 华南订单表
                ↳ 平时不显示（span.val-note#unmatchedNote）：
                span.val-note#unmatchedNote 新建数据表「华北」
                  span.tag 待新建
            p.hint#unmatchedHint 「华北」还没有配对的表：这 32 条记录会留在源表，回执里会写明。
                  div.label 拆出的记录写入哪些字段
                  span.check-desc 订单编号、金额、下单日期（3 个）
                ［链接］→split-d4.html  修改
              div.label 拆分后删除原始记录
              span.check-desc#delDesc 每条源记录的全部拆出行写成功后才删除。
            ［按钮］#delSwitch 拆分后删除原始记录
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］ 同步
            ［按钮］〔当前〕 异步
        p.hint#execHint 异步：请求马上返回，服务端在后台执行，完成后把回执发到你填的地址。适合数据量大的拆分。
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
      ↳ 平时不显示（section.sec#firstRunSec）：
      section.sec〔首次运行确认〕#firstRunSec
            div.alert-title 这张表里有历史数据，又没有 Source Record ID 字段，第一次运行会被拒绝执行
            p.alert-desc 服务端分不清哪些记录已经拆过，第一次会直接拒绝执行，并在回执里提示先做首次运行确认。处理好了再勾选下面这一项。
        ［复选框·未勾］#firstRunAck 我已确认：表里原版拆出的历史行已经清理，或者接受这一次出现重复
      ↳ 平时不显示（p.hint#traceOk）：
      p.hint#traceOk 这张表已经有 Source Record ID 字段，第一次运行不会被拒绝，不需要确认。
      section.sec〔授权码〕
          label.label 多维表格授权码（PersonalBaseToken）
            span.req *
          ［按钮］ 拿不到授权码？
          ［输入框「DEMO-TOKEN-0000000000」］#tokenInput 多维表格授权码
          ［按钮］ 显示
        p.hint 仅文档所有者/管理员可在多维表格网页端生成；第一次查看「最近的执行」时还要用它验证一次，创建任务管理凭据。
      section.listBox〔执行回执消息推送配置〕
        ［按钮］〔未展开〕 飞书群机器人回执推送（可选） 仅异常时推送
        ↳ 平时不显示（div.coll-body#d6Body）：
          label.label 飞书群自定义机器人 Webhook URL
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0001」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示
          p.hint 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址。地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化自带的节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
      section.sec〔生成的自动化参数〕#paramsSec
          h2.sec-title 自动化请求参数（POST）
        p.hint 「发送请求」节点里要填两处：请求地址填到节点的请求地址，请求体填到请求体（JSON）。
        pre.code-box#paramsPre
          │ POST https://split-merge.snapdiff.app/api/v1/split-rows
          │ {
          │   "mode": "record",
          │   "record_id": "〔插入：触发记录的 RECORD_ID〕",
          │   "app_token": "••••••••••••",
          │   "table_id": "tblOrderDm",
          │   "split_fields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "mismatch_policy": "pad_short",
          │   "empty_segment": "keep_position",
          │   "value_mappings": { "标签": "标签", "负责人": "负责人" },
          │   "sync_fields": ["订单编号", "金额", "下单日期"],
          │   "save_as": "independent",
          │   "sync_single_value": true,
          │   "target_table_id": null,
          │   "dispatch_by": "部门",
          │   "value_targets": { "华东": "tblOrderEast", "华南": "tblOrderSouth" },
          │   "create_tables": false,
          │   "delete_source": false,
          │   "webhook_url": "••••••••••••••",
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "base_token": "••••••••••••"
          │ }
          ［按钮］〔点击后提示：已复制请求地址。粘贴到「发送请求」节点的请求地址〕 复制请求地址
          ［按钮］〔点击后提示：已复制请求体 JSON。粘贴到「发送请求」节点的请求体（授权码请填回明文）〕 复制请求体
          div.alert-title 每次执行都有回执
          p.alert-desc 写明拆了多少条、跳过多少条、失败多少条及原因。想把回执推到飞书群，在上面的「飞书群机器人回执推送」里填机器人地址。
        ［按钮］#btnGen 生成参数
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 开启「拆分后删除原始记录」？
            div.alert-title 自动化每次执行，都会在拆分成功后删除源记录，此操作不可撤销
            p.alert-desc#delScope 按新增记录触发时，每次只删触发的那一条。每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在回执里列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］#btnDelCancel 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认开启
  ↳ 平时不显示（div.overlay#createModal）：
  div.overlay#createModal
      h2.modal-title#createTitle 开启「自动建表」？
            div.alert-title 以后每次执行，遇到没配对的值都会按值名自动新建数据表，此操作不可撤销
            p.alert-desc#createScope 眼下会新建的表：「华北」。以后跑出新的值时会直接建表，单次最多 20 张；回执里列出这次新建了哪些表。
        ［复选框·未勾］#createAck 已知晓无法撤销
        ［按钮］#btnCreateCancel 取消
        ［按钮·不可点］〔不可点〕#btnCreateConfirm 确认开启
  ↳ 平时不显示（div.overlay#adminGuideModal）：
  div.overlay#adminGuideModal
      h2.modal-title#adminGuideTitle 向文档管理员获取授权码
        p.hint 授权码只能由多维表格的所有者或管理员在网页端生成。复制下面说明发给管理员即可：
        pre.code-box
          │ 你好，我正在为《订单明细》配置「墨格字段拆行」的自动化拆分，需要你协助：在飞书网页端打开这个多维表格，在「插件市场」里点「自定义插件」，再在自定义插件面板点「获取授权码」，把生成的授权码私发给我。人员离职或要收回权限时，随时可以在同一入口关闭或更新授权码。
        p.hint 授权码默认永久有效，只能在多维表格网页端关闭或更新；要停掉这条自动化，直接在飞书自动化里关掉那条流程。
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已复制向管理员申请授权码的说明话术〕 一键复制发给管理员
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-params.html?d4=1&create=1

```
        ［按钮］ 自动化拆分
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      ↳ 平时不显示（div.alert#dangerTopBar）：
          div.alert-title 高危参数：已开启「拆分后删除原始记录」
          p.alert-desc 每次执行都会在拆分成功后删除源记录；某条记录的拆出行没有全部写成功时，这条记录会保留。
          div.alert-title 高危参数：已开启「自动建表」
          p.alert-desc 以后每次执行，遇到没配对的值都会按值名自动新建数据表，单次最多 20 张；回执里列出这次新建了哪些表。
          div.alert-title 含永久授权码，求助时不要截图外传
          p.alert-desc 授权码和机器人地址默认隐藏，不会写进本机导出的配置。
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
        ［按钮］#demoFirst 演示：没有溯源字段的表
      section.sec〔处理范围〕
          h2.sec-title 每次拆哪些记录
        div.seg〔处理范围〕
          ［按钮］ 整张表
          ［按钮］ 按视图
          ［按钮］〔当前〕 按新增记录
        ↳ 平时不显示（div）：
          p.hint 每次触发都检查整张表，只拆还没拆过的记录。在自动化里配「定时触发」。
        ↳ 平时不显示（div）：
            span.g-lab 视图
              ［下拉「待拆分（126 条）」］ 待拆分（126 条） 全部记录（184 条）
          p.hint 只处理视图里可见、并且还没拆过的记录。在自动化里配「定时触发」。
              div.alert-title 用「新增记录」触发时，请加一道筛选
              p.alert-desc 筛选条件选「Source Record ID 为空」。这样拆出来的行不会再触发一次，也省下没必要的请求。
                span.row-title 只拆触发的那一条
                span.row-desc 新增一条拆一条，不扫全表
                span.row-title 请求体里要带上这一条的记录 ID
                span.row-desc 取法见下面的说明
                span.row-title 拆出的行再次触发时，直接跳过
                span.row-desc 这些行带着 Source Record ID，回执显示「已跳过」
          p.hint 记录 ID 这样取：先在表里加一个公式字段 RECORD_ID，公式写 RECORD_ID()；再到自动化「发送请求」节点的请求体里，把 record_id 的值换成「触发记录的 RECORD_ID」。
          p.hint 原来用原版参数、只换了请求地址的自动化不用改：原来加的 record_id、record_id_field 两个参数照样可用。
      section.sec〔拆分规则〕
          h2.sec-title 拆什么
          ［链接］→split-config.html?step=2&from=params  修改规则
        ↳ 平时不显示（div.alert#updatedAlert）：
            div.alert-title 规则已更新，请求体跟着变了
            p.alert-desc 请重新生成参数，并替换自动化里已经粘贴的旧参数。
            span 数据表
            span 订单明细
            span 待拆字段
            span 标签（逗号「,」）、负责人
            span 组合方式
            span 按位置配对（短的留空）
            span 分隔符之间是空的时
            span 按位置保留，当作空值
            span 拆出的值写到
            span 标签、负责人（原字段）
            span 同步字段
            span 订单编号、金额、下单日期（3 个）
            span 保存形式
            span 独立记录
        p.hint 这些规则和「拆分一次」共用同一份。请求体里会带全，服务端照它执行，结果和手动预览的一致。
        p.hint 改过某条已拆记录的待拆分字段，或手动删过它的一部分拆出行之后，要先删掉这条记录的全部旧拆出行再重跑，否则新旧值会混在一起。
      section.sec〔其它参数〕
        h2.sec-title 其它参数
              div.label 只有一个值的记录
                ［下拉「照常拆出一行（默认）」］#singleSelect 照常拆出一行（默认） 跳过不处理
              span.check-desc 照常拆出一行：这类记录也写出一行拆分结果。跳过不处理：这类记录原样留着，不写任何拆分行；开了「拆分后删除原始记录」也不会删它。
              div.label 写入位置
                ［下拉「按值分表」］#targetSelect 写回本表 拆到其它表「订单明细-拆分明细」 按值分表
              span.check-desc#targetDesc 拆出的行写回这张表。拆到其它表、按值分表，都在这里选。
                div.label 按哪个字段的值分发
                  ［下拉「部门（单选）」］#dispatchField 部门（单选） 所属区域（多选）
                span.check-desc 只能用单选或多选字段，单次最多 20 个值。
              span.label 分发方式
              div.seg〔分发方式〕
                ［按钮］ 分发到已有表
                ［按钮］〔当前〕 自动建表
            p.hint#d4ModeHint 没配对的值会按字段值自动建一张新表。新表照源表的结构建，带不过去的字段类型会降级；服务端没有建表权限时整次不执行。
              span.label 每个值分发到哪张表
              ［按钮］#addValue 添加一个值
                span.val-tag 华东
                  ［下拉「华东订单表」］ 华东订单表 华南订单表 不分发，留在源表
                span.val-tag 华南
                  ［下拉「华南订单表」］ 华东订单表 华南订单表 不分发，留在源表
                span.val-tag 华北
                ↳ 平时不显示（div.select-wrap#unmatchedSelect）：
                  ［下拉「不分发，留在源表」］ 不分发，留在源表华东订单表华南订单表
                span.val-note#unmatchedNote 新建数据表「华北」
                  span.tag 待新建
            p.hint#unmatchedHint 「华北」没有已配对的表：会自动新建数据表「华北」，并写入 32 条记录。
                  div.label 拆出的记录写入哪些字段
                  span.check-desc 订单编号、金额、下单日期（3 个）
                ［链接］→split-d4.html  修改
              div.label 拆分后删除原始记录
              span.check-desc#delDesc 每条源记录的全部拆出行写成功后才删除。
            ［按钮］#delSwitch 拆分后删除原始记录
      section.sec〔执行方式〕
          span.label 执行方式
          div.seg〔执行方式〕
            ［按钮］〔当前〕 同步
            ［按钮］ 异步
        p.hint#execHint 同步：飞书自动化发出请求后等结果，最多等 1 分钟。拆分量很大时会自动转为后台执行，结果在「最近的执行」里看。
        ↳ 平时不显示（div#asyncHookRow）：
          label.label 异步回执地址
            ［输入框「DEMO-ASYNC-WEBHOOK-URL」］#asyncHook 异步回执地址
            ［按钮］ 显示
          p.hint 这是另一条飞书自动化的 Webhook 触发地址：新建一条流程，触发器选「Webhook 触发」，把它的地址贴到这里。这条流程负责接收回执，可以把结果写进你指定的数据表。
          p.hint 回执地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
      ↳ 平时不显示（section.sec#firstRunSec）：
      section.sec〔首次运行确认〕#firstRunSec
            div.alert-title 这张表里有历史数据，又没有 Source Record ID 字段，第一次运行会被拒绝执行
            p.alert-desc 服务端分不清哪些记录已经拆过，第一次会直接拒绝执行，并在回执里提示先做首次运行确认。处理好了再勾选下面这一项。
        ［复选框·未勾］#firstRunAck 我已确认：表里原版拆出的历史行已经清理，或者接受这一次出现重复
      ↳ 平时不显示（p.hint#traceOk）：
      p.hint#traceOk 这张表已经有 Source Record ID 字段，第一次运行不会被拒绝，不需要确认。
      section.sec〔授权码〕
          label.label 多维表格授权码（PersonalBaseToken）
            span.req *
          ［按钮］ 拿不到授权码？
          ［输入框「DEMO-TOKEN-0000000000」］#tokenInput 多维表格授权码
          ［按钮］ 显示
        p.hint 仅文档所有者/管理员可在多维表格网页端生成；第一次查看「最近的执行」时还要用它验证一次，创建任务管理凭据。
      section.listBox〔执行回执消息推送配置〕
        ［按钮］〔未展开〕 飞书群机器人回执推送（可选） 仅异常时推送
        ↳ 平时不显示（div.coll-body#d6Body）：
          label.label 飞书群自定义机器人 Webhook URL
            ［输入框「https://open.feishu.cn/open-apis/bot/v2/hook/DEMO-0000-0000-0001」］#botHook 飞书群机器人 Webhook URL
            ［按钮］ 显示
          p.hint 只接受 open.feishu.cn 或 open.larksuite.com 的机器人地址。地址只随请求内容发送，不会出现在网址里，也不会写进本机导出的配置。
            span.label 推送时机
            div.seg〔群机器人推送时机〕
              ［按钮］〔当前〕 仅异常时
              ［按钮］ 每次都推
          p.hint 异常指回执状态是「失败」「授权失效」或「已终止」。
              div.alert-title 需要通知到个人？用飞书自动化自带的节点
              p.alert-desc 改成异步执行后，服务端会把回执发到你填的「异步回执地址」，这条接收回执的流程被触发。在它的末尾加一个「发送飞书消息」节点，条件设为回执状态是「失败」或「授权失效」，收到时 @ 负责人。
      section.sec〔生成的自动化参数〕#paramsSec
          h2.sec-title 自动化请求参数（POST）
        p.hint 「发送请求」节点里要填两处：请求地址填到节点的请求地址，请求体填到请求体（JSON）。
        pre.code-box#paramsPre
          │ POST https://split-merge.snapdiff.app/api/v1/split-rows
          │ {
          │   "mode": "record",
          │   "record_id": "〔插入：触发记录的 RECORD_ID〕",
          │   "app_token": "••••••••••••",
          │   "table_id": "tblOrderDm",
          │   "split_fields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "mismatch_policy": "pad_short",
          │   "empty_segment": "keep_position",
          │   "value_mappings": { "标签": "标签", "负责人": "负责人" },
          │   "sync_fields": ["订单编号", "金额", "下单日期"],
          │   "save_as": "independent",
          │   "sync_single_value": true,
          │   "target_table_id": null,
          │   "dispatch_by": "部门",
          │   "value_targets": { "华东": "tblOrderEast", "华南": "tblOrderSouth", "华北": "__new__" },
          │   "create_tables": true,
          │   "delete_source": false,
          │   "bot_webhook": "https://open.feishu.cn/••••••••••••••",
          │   "base_token": "••••••••••••"
          │ }
          ［按钮］〔点击后提示：已复制请求地址。粘贴到「发送请求」节点的请求地址〕 复制请求地址
          ［按钮］〔点击后提示：已复制请求体 JSON。粘贴到「发送请求」节点的请求体（授权码请填回明文）〕 复制请求体
          div.alert-title 每次执行都有回执
          p.alert-desc 写明拆了多少条、跳过多少条、失败多少条及原因。想把回执推到飞书群，在上面的「飞书群机器人回执推送」里填机器人地址。
        ［按钮］#btnGen 生成参数
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 开启「拆分后删除原始记录」？
            div.alert-title 自动化每次执行，都会在拆分成功后删除源记录，此操作不可撤销
            p.alert-desc#delScope 按新增记录触发时，每次只删触发的那一条。每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在回执里列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］#btnDelCancel 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认开启
  ↳ 平时不显示（div.overlay#createModal）：
  div.overlay#createModal
      h2.modal-title#createTitle 开启「自动建表」？
            div.alert-title 以后每次执行，遇到没配对的值都会按值名自动新建数据表，此操作不可撤销
            p.alert-desc#createScope 眼下会新建的表：「华北」。以后跑出新的值时会直接建表，单次最多 20 张；回执里列出这次新建了哪些表。
        ［复选框·未勾］#createAck 已知晓无法撤销
        ［按钮］#btnCreateCancel 取消
        ［按钮·不可点］〔不可点〕#btnCreateConfirm 确认开启
  ↳ 平时不显示（div.overlay#adminGuideModal）：
  div.overlay#adminGuideModal
      h2.modal-title#adminGuideTitle 向文档管理员获取授权码
        p.hint 授权码只能由多维表格的所有者或管理员在网页端生成。复制下面说明发给管理员即可：
        pre.code-box
          │ 你好，我正在为《订单明细》配置「墨格字段拆行」的自动化拆分，需要你协助：在飞书网页端打开这个多维表格，在「插件市场」里点「自定义插件」，再在自定义插件面板点「获取授权码」，把生成的授权码私发给我。人员离职或要收回权限时，随时可以在同一入口关闭或更新授权码。
        p.hint 授权码默认永久有效，只能在多维表格网页端关闭或更新；要停掉这条自动化，直接在飞书自动化里关掉那条流程。
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已复制向管理员申请授权码的说明话术〕 一键复制发给管理员
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## split-preview--blocked.html

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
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
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## split-preview--d4.html

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
        span.tag 免授权码
        span.step-dot 1
        span 选数据
      ［链接］→split-d4.html #stepRule 2 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
        h1.page-title 按值分表 · 预览
        span.tag#stateTag 预检通过
      div.demo-bar〔原型演示：切换分发方式与预检状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 分发到已有表
          ［按钮］ 自动建表
        ［按钮］#demoBlock 演示：自动建表被预检拦住
        span.demo-note 分发方式在「配规则」里选，真实产品里预览页只显示结果，要改点「修改」。
      ↳ 平时不显示（div.alert#blockAlert）：
          div.alert-title#blockTitle 当前账号没有新建数据表的权限，这次分发不会执行
          p.alert-desc#blockDesc 自动建表需要这个多维表格的「新建数据表」权限。请文档所有者开通后再试，或者改回「分发到已有表」。
            ［按钮］〔点击后提示：已复制说明，发给文档所有者就能开通新建数据表的权限〕#blockCopy 复制给文档所有者的说明
            ［链接］→split-d4.html #blockBack 回去修改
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
            span.row-title#modeTitle 分发到已有表
            span.row-desc#modeDesc 只向已配对的表分发，没配对的值留在源表
          ［链接］→split-d4.html #modeEdit 修改
        ↳ 平时不显示（div.row#createHow）：
            span.row-title 新表照这张表的结构建
            span.row-desc 带不过去的字段类型会降级
            span.row-title 溯源字段
            span.row-desc#traceDesc 华东分表、华南分表：Source Record ID 已存在（文本）
          span.tag#traceTag 已就绪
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
          p.hint 其余可写的数据字段照这张表原样建列。记录只写入配规则时选的 5 个字段，其余列留空。
          div.alert-title#copyTitle 默认是复制，源表记录保留
          p.alert-desc#copyDesc 重跑时按 Source Record ID 判断，每张目标表第二次都新增 0 行。记录后来改了值，只会写进新值对应的表，旧表里的行不会自动搬走。
      ［链接］→split-d4.html #btnPrev 上一步
        ［按钮］#btnGo 确认并分发
        ↳ 平时不显示（button.btn-primary#btnGoCreate）：
        ［按钮］#btnGoCreate 确认新建并分发
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 分发后删除 224 条原始记录？
            div.alert-title#delImpact 将永久删除《员工花名册》里的 224 条原始记录，此操作不可撤销；「华北」的 32 条没有配对的表，不会删除
            p.alert-desc 记录写进目标表之后才会删除。写失败的记录保留原行，报告里会列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］#btnDelCancel 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认分发并删除原始记录
  ↳ 平时不显示（div.overlay#createModal）：
  div.overlay#createModal
      h2.modal-title#createTitle 将新建 1 张数据表「华北」？
            div.alert-title 会在这个多维表格里新建 1 张数据表，并写入 32 条记录
            p.alert-desc 需要你有新建数据表的权限。没有权限时预检会先拦住，不会建出半截表。
        ［复选框·未勾］#createAck 已知晓将新建 1 张数据表
        ［按钮］#btnCreateCancel 取消
        ［按钮·不可点］〔不可点〕#btnCreateConfirm 确认新建并分发
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-preview--d4.html?create=1

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
        span.tag 免授权码
        span.step-dot 1
        span 选数据
      ［链接］→split-d4.html?create=1 #stepRule 2 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
        h1.page-title 按值分表 · 预览
        span.tag#stateTag 预检通过
      div.demo-bar〔原型演示：切换分发方式与预检状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 分发到已有表
          ［按钮］ 自动建表
        ［按钮］#demoBlock 演示：自动建表被预检拦住
        span.demo-note 分发方式在「配规则」里选，真实产品里预览页只显示结果，要改点「修改」。
      ↳ 平时不显示（div.alert#blockAlert）：
          div.alert-title#blockTitle 当前账号没有新建数据表的权限，这次分发不会执行
          p.alert-desc#blockDesc 自动建表需要这个多维表格的「新建数据表」权限。请文档所有者开通后再试，或者改回「分发到已有表」。
            ［按钮］〔点击后提示：已复制说明，发给文档所有者就能开通新建数据表的权限〕#blockCopy 复制给文档所有者的说明
            ［链接］→split-d4.html #blockBack 回去修改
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
            span.row-title#modeTitle 自动建表
            span.row-desc#modeDesc 没配对的值按字段值自动建一张新表，执行前需要再确认一次
          ［链接］→split-d4.html?create=1 #modeEdit 修改
            span.row-title 新表照这张表的结构建
            span.row-desc 带不过去的字段类型会降级
            span.row-title 溯源字段
            span.row-desc#traceDesc 华东分表、华南分表：已存在（文本）；新表「华北」会自动带上
          span.tag#traceTag 已就绪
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
          p.hint 其余可写的数据字段照这张表原样建列。记录只写入配规则时选的 5 个字段，其余列留空。
          div.alert-title#copyTitle 默认是复制，源表记录保留
          p.alert-desc#copyDesc 重跑时按 Source Record ID 判断，每张目标表第二次都新增 0 行。记录后来改了值，只会写进新值对应的表，旧表里的行不会自动搬走。
      ［链接］→split-d4.html?create=1 #btnPrev 上一步
        ↳ 平时不显示（button.btn-primary#btnGo）：
        ［按钮］#btnGo 确认并分发
        ［按钮］#btnGoCreate 确认新建并分发
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 分发后删除 256 条原始记录？
            div.alert-title#delImpact 将永久删除《员工花名册》里的 256 条原始记录，此操作不可撤销
            p.alert-desc 记录写进目标表之后才会删除。写失败的记录保留原行，报告里会列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］#btnDelCancel 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认分发并删除原始记录
  ↳ 平时不显示（div.overlay#createModal）：
  div.overlay#createModal
      h2.modal-title#createTitle 将新建 1 张数据表「华北」？
            div.alert-title 会在这个多维表格里新建 1 张数据表，并写入 32 条记录
            p.alert-desc 需要你有新建数据表的权限。没有权限时预检会先拦住，不会建出半截表。
        ［复选框·未勾］#createAck 已知晓将新建 1 张数据表
        ［按钮］#btnCreateCancel 取消
        ［按钮·不可点］〔不可点〕#btnCreateConfirm 确认新建并分发
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-preview--d4.html?del=1

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
        span.tag 免授权码
        span.step-dot 1
        span 选数据
      ［链接］→split-d4.html?del=1 #stepRule 2 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
        h1.page-title 按值分表 · 预览
        span.tag#stateTag 预检通过
      div.demo-bar〔原型演示：切换分发方式与预检状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 分发到已有表
          ［按钮］ 自动建表
        ［按钮］#demoBlock 演示：自动建表被预检拦住
        span.demo-note 分发方式在「配规则」里选，真实产品里预览页只显示结果，要改点「修改」。
      ↳ 平时不显示（div.alert#blockAlert）：
          div.alert-title#blockTitle 当前账号没有新建数据表的权限，这次分发不会执行
          p.alert-desc#blockDesc 自动建表需要这个多维表格的「新建数据表」权限。请文档所有者开通后再试，或者改回「分发到已有表」。
            ［按钮］〔点击后提示：已复制说明，发给文档所有者就能开通新建数据表的权限〕#blockCopy 复制给文档所有者的说明
            ［链接］→split-d4.html #blockBack 回去修改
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
            span.row-title#modeTitle 分发到已有表
            span.row-desc#modeDesc 只向已配对的表分发，没配对的值留在源表
          ［链接］→split-d4.html?del=1 #modeEdit 修改
        ↳ 平时不显示（div.row#createHow）：
            span.row-title 新表照这张表的结构建
            span.row-desc 带不过去的字段类型会降级
            span.row-title 溯源字段
            span.row-desc#traceDesc 华东分表、华南分表：Source Record ID 已存在（文本）
          span.tag#traceTag 已就绪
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
          p.hint 其余可写的数据字段照这张表原样建列。记录只写入配规则时选的 5 个字段，其余列留空。
          div.alert-title#copyTitle 分发后会删除原始记录，无法撤销
          p.alert-desc#copyDesc 各值都写进目标表之后，才删除对应的原始记录。值没有配到表的记录不会删除，留在源表。重跑时按 Source Record ID 判断，不会重复写入。
      ［链接］→split-d4.html?del=1 #btnPrev 上一步
        ［按钮］#btnGo 确认并分发
        ↳ 平时不显示（button.btn-primary#btnGoCreate）：
        ［按钮］#btnGoCreate 下一步：确认删除原始记录
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 分发后删除 224 条原始记录？
            div.alert-title#delImpact 将永久删除《员工花名册》里的 224 条原始记录，此操作不可撤销；「华北」的 32 条没有配对的表，不会删除
            p.alert-desc 记录写进目标表之后才会删除。写失败的记录保留原行，报告里会列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］#btnDelCancel 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认分发并删除原始记录
  ↳ 平时不显示（div.overlay#createModal）：
  div.overlay#createModal
      h2.modal-title#createTitle 第 1 / 2 步 · 将新建 1 张数据表「华北」？
            div.alert-title 会在这个多维表格里新建 1 张数据表，并写入 32 条记录
            p.alert-desc 需要你有新建数据表的权限。没有权限时预检会先拦住，不会建出半截表。
        ［复选框·未勾］#createAck 已知晓将新建 1 张数据表
        ［按钮］#btnCreateCancel 取消
        ［按钮·不可点］〔不可点〕#btnCreateConfirm 下一步：确认删除原始记录
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-preview--d4.html?create=1&del=1

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
        span.tag 免授权码
        span.step-dot 1
        span 选数据
      ［链接］→split-d4.html?create=1&del=1 #stepRule 2 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
        h1.page-title 按值分表 · 预览
        span.tag#stateTag 预检通过
      div.demo-bar〔原型演示：切换分发方式与预检状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 分发到已有表
          ［按钮］ 自动建表
        ［按钮］#demoBlock 演示：自动建表被预检拦住
        span.demo-note 分发方式在「配规则」里选，真实产品里预览页只显示结果，要改点「修改」。
      ↳ 平时不显示（div.alert#blockAlert）：
          div.alert-title#blockTitle 当前账号没有新建数据表的权限，这次分发不会执行
          p.alert-desc#blockDesc 自动建表需要这个多维表格的「新建数据表」权限。请文档所有者开通后再试，或者改回「分发到已有表」。
            ［按钮］〔点击后提示：已复制说明，发给文档所有者就能开通新建数据表的权限〕#blockCopy 复制给文档所有者的说明
            ［链接］→split-d4.html #blockBack 回去修改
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
            span.row-title#modeTitle 自动建表
            span.row-desc#modeDesc 没配对的值按字段值自动建一张新表，执行前需要再确认一次
          ［链接］→split-d4.html?create=1&del=1 #modeEdit 修改
            span.row-title 新表照这张表的结构建
            span.row-desc 带不过去的字段类型会降级
            span.row-title 溯源字段
            span.row-desc#traceDesc 华东分表、华南分表：已存在（文本）；新表「华北」会自动带上
          span.tag#traceTag 已就绪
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
          p.hint 其余可写的数据字段照这张表原样建列。记录只写入配规则时选的 5 个字段，其余列留空。
          div.alert-title#copyTitle 分发后会删除原始记录，无法撤销
          p.alert-desc#copyDesc 各值都写进目标表之后，才删除对应的原始记录。值没有配到表的记录不会删除，留在源表。重跑时按 Source Record ID 判断，不会重复写入。
      ［链接］→split-d4.html?create=1&del=1 #btnPrev 上一步
        ↳ 平时不显示（button.btn-primary#btnGo）：
        ［按钮］#btnGo 确认并分发
        ［按钮］#btnGoCreate 下一步：确认删除原始记录
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 第 2 / 2 步 · 分发后删除 256 条原始记录？
            div.alert-title#delImpact 将永久删除《员工花名册》里的 256 条原始记录，此操作不可撤销
            p.alert-desc 记录写进目标表之后才会删除。写失败的记录保留原行，报告里会列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］#btnDelCancel 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认分发并删除原始记录
  ↳ 平时不显示（div.overlay#createModal）：
  div.overlay#createModal
      h2.modal-title#createTitle 第 1 / 2 步 · 将新建 1 张数据表「华北」？
            div.alert-title 会在这个多维表格里新建 1 张数据表，并写入 32 条记录
            p.alert-desc 需要你有新建数据表的权限。没有权限时预检会先拦住，不会建出半截表。
        ［复选框·未勾］#createAck 已知晓将新建 1 张数据表
        ［按钮］#btnCreateCancel 取消
        ［按钮·不可点］〔不可点〕#btnCreateConfirm 下一步：确认删除原始记录
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-preview--d4.html?create=1&block=noperm

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
        span.tag 免授权码
        span.step-dot 1
        span 选数据
      ［链接］→split-d4.html?create=1 #stepRule 2 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
        h1.page-title 按值分表 · 预览
        span.tag#stateTag 预检未通过
      div.demo-bar〔原型演示：切换分发方式与预检状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 分发到已有表
          ［按钮］ 自动建表
        ［按钮］#demoBlock 演示：自动建表被预检拦住
        span.demo-note 分发方式在「配规则」里选，真实产品里预览页只显示结果，要改点「修改」。
          div.alert-title#blockTitle 当前账号没有新建数据表的权限，这次分发不会执行
          p.alert-desc#blockDesc 自动建表需要这个多维表格的「新建数据表」权限。请文档所有者开通后再试，或者改回「分发到已有表」。
            ［按钮］〔点击后提示：已复制说明，发给文档所有者就能开通新建数据表的权限〕#blockCopy 复制给文档所有者的说明
            ［链接］→split-preview--d4.html #blockBack 改回分发到已有表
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
            span.row-title#modeTitle 自动建表
            span.row-desc#modeDesc 没配对的值按字段值自动建一张新表，执行前需要再确认一次
          ［链接］→split-d4.html?create=1 #modeEdit 修改
            span.row-title 新表照这张表的结构建
            span.row-desc 带不过去的字段类型会降级
            span.row-title 溯源字段
            span.row-desc#traceDesc 华东分表、华南分表：已存在（文本）；新表「华北」会自动带上
          span.tag#traceTag 已就绪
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
          p.hint 其余可写的数据字段照这张表原样建列。记录只写入配规则时选的 5 个字段，其余列留空。
          div.alert-title#copyTitle 默认是复制，源表记录保留
          p.alert-desc#copyDesc 重跑时按 Source Record ID 判断，每张目标表第二次都新增 0 行。记录后来改了值，只会写进新值对应的表，旧表里的行不会自动搬走。
      ［链接］→split-d4.html?create=1 #btnPrev 上一步
        ↳ 平时不显示（button.btn-primary#btnGo）：
        ［按钮·不可点］〔不可点〕#btnGo 确认并分发
        ［按钮·不可点］〔不可点〕#btnGoCreate 确认新建并分发
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 分发后删除 256 条原始记录？
            div.alert-title#delImpact 将永久删除《员工花名册》里的 256 条原始记录，此操作不可撤销
            p.alert-desc 记录写进目标表之后才会删除。写失败的记录保留原行，报告里会列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］#btnDelCancel 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认分发并删除原始记录
  ↳ 平时不显示（div.overlay#createModal）：
  div.overlay#createModal
      h2.modal-title#createTitle 将新建 1 张数据表「华北」？
            div.alert-title 会在这个多维表格里新建 1 张数据表，并写入 32 条记录
            p.alert-desc 需要你有新建数据表的权限。没有权限时预检会先拦住，不会建出半截表。
        ［复选框·未勾］#createAck 已知晓将新建 1 张数据表
        ［按钮］#btnCreateCancel 取消
        ［按钮·不可点］〔不可点〕#btnCreateConfirm 确认新建并分发
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## split-preview--error.html

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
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
              ［按钮］〔点击后提示：已打开这张表的字段设置：把 Source Split Index 改成数字类型〕 去改字段类型
              span.err-loc 订单明细 · 没有编辑权限
              span.tag 无权限
            p.err-reason 当前账号只能查看这张表，不能新增和编辑记录。
              span.err-k 原因：
            p.err-fix 请文档所有者给你开通这张表的编辑权限。
              span.err-k 修法：
              ［按钮］〔点击后提示：已复制说明，发给文档所有者就能开通编辑权限〕 复制给文档所有者的说明
      section.sec〔不拦截的提醒〕
          h2.sec-title 不拦截，执行时会这样处理（2 项）
          span.tag 提醒
              span.err-loc 6 条记录的「标签」是空的
            p.err-fix 按位置配对时「标签」这一列留空，其它字段照常拆分。
              span.err-loc 9 条记录的「标签」和「负责人」都只有 1 个值
            p.err-fix 只拆出 1 行。这类记录也照常写出一行拆分结果，和其它记录一样带上溯源字段。
      ［链接］→split-config.html  返回修改
        ［按钮］〔点击后提示：重新预检：仍有 2 项未处理，已拦截〕 重新预检
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## split-preview--legacy.html

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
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
          div.alert-title 这张表里有 184 条记录，但没有 Source Record ID 字段
          p.alert-desc 里面可能有以前拆出的行。没有溯源字段，插件分不清哪些记录拆过，当前视图里的 184 条会全部再拆一遍。想避开重复，可以换一个只含未拆记录的视图。
            ［链接］→split-config.html  改选只含未拆记录的视图
      section.card〔继续后的影响〕
        div.label 继续之后会发生什么
              span.row-title 对全部 184 条记录执行拆分
              span.row-desc 视图里全部可见的记录，可能有以前拆出的行
              span.row-title 以前拆出的行会再拆一遍
              span.row-desc 这一次会出现重复行
            span.tag 注意
              span.row-title 执行时自动新建两个溯源字段
              span.row-desc 之后再重跑，就不会再重复
        ［复选框·未勾］#legacyAck 我已确认：表里原版拆出的历史行已经清理，或者接受这一次出现重复
          div.alert-title 自动化拆分遇到同样情况，第一次会直接拒绝执行
          p.alert-desc 回执里会提示先做首次运行确认：在自动化拆分的参数页勾选确认后，才会执行。
            ［链接］→split-params.html?trig=all&firstrun=1  去生成自动化参数
      ［链接］→split-config.html?step=2  返回修改
        ［链接·不可点］→split-preview.html?legacy=1 〔不可点〕#btnContinue 确认并继续
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## split-preview.html

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
        span.tag 免授权码
      ［链接］→split-config.html  1 选数据
      ［链接］→split-config.html?step=2  2 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
        h1.page-title 拆分前预览
        span.tag#stateTag 预检通过
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          span.state-link 预览通过
          ［链接］→split-preview--blocked.html  超限阻断
          ［链接］→split-preview--error.html  预检报错
          ［链接］→split-preview--legacy.html  老用户首跑
        ［按钮］ 精确
        ［按钮］ 大表抽样
        ［按钮］ 抽样加载中
        ［按钮］#demoDel 演示：删除原始记录的确认
        span.demo-note#demoNote 精确还是抽样，真实产品里由源表的行数决定；删除确认在勾了「拆分后删除原始记录」后才会出现。
      ↳ 平时不显示（div.card#loadCard）：
          span.label 正在抽样估算
          span.sec-aux 已读取 150 / 200 条
          ［按钮］〔点击后提示：已取消预览，回到配规则〕 取消
      ↳ 平时不显示（div.alert#delAlert）：
          div.alert-title#delAlertTitle 拆分完成后会删除 127 条原始记录，此操作不可撤销
          p.alert-desc#delAlertDesc 其中 126 条是这次要拆的；另有 1 条上次已经拆完但没有删成，这次一并删除。每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在报告里列明。
          span.stat-num#stSrc 126
          span.stat-lab 待拆源记录
          span.stat-num#stRows 312
          span.stat-lab 将新增行
          span.stat-num#stSkip 58
          span.stat-lab 跳过
          span.stat-num 0
          span.stat-lab 预计失败
      p.hint#skipNote 视图里共 184 条：126 条待拆，58 条跳过（以前拆出的行 40 条、以前拆过的源记录 18 条）。
      p.hint#repairNote 将新增的 312 行里，有 2 行是补齐上次中断时没写完的。
      ↳ 平时不显示（div.alert#sampleAlert）：
          div.alert-title 源表超过 20,000 行，数字是抽样估算的
          p.alert-desc 抽了前 200 条源记录试算，平均每条拆出 2.0 行，再乘以行数得出下面的数字。执行时按实际拆出的行数计数，到了上限会立即停下，报告里列出触顶的源记录。在浏览器里拆这么多行要十几分钟，中途关掉面板会中断。
            ［链接］→split-params.html  改用自动化拆分
      section.sec〔样例拆分结果〕#sampleSec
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
        span.num#fuseNum 单条最多 20 行（上限 200）· 本次合计 312 行
        span#fuseState 正常
          div.alert-title#misTitle 4 条源记录的两个字段值个数不一样
          p.alert-desc#misDesc 按「短的留空」处理，报告里会单列这 4 条。
          h2.sec-title 写入方式
          ［链接］→split-config.html?step=2  修改
              span.row-title 写回本表 · 存为独立记录
              span.row-desc#wayDesc 原始记录保留
              span.row-title#traceTitle 溯源字段已就绪
              span.row-desc Source Record ID、Source Split Index
            span.tag#traceTag 已存在
              span.row-title 重跑不会重复
              span.row-desc 按溯源字段判断，再跑一次新增 0 行
        p.hint 改过某条已拆记录的待拆分字段，或手动删过它的一部分拆出行之后，要先删掉这条记录的全部旧拆出行再重跑，否则新旧值会混在一起。
      ［链接］→split-config.html?step=2  上一步
        ［链接］→split-exec.html #btnStart 开始拆分
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 拆分后删除 127 条原始记录？
            div.alert-title#delImpact 将永久删除《订单明细》当前视图里的 127 条原始记录，此操作不可撤销
            p.alert-desc#delDesc 其中 126 条是这次要拆的；另有 1 条上次已经拆完但没有删成，这次一并删除。每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在报告里列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认拆分并删除原始记录
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-preview.html?sample=1

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
        span.tag 免授权码
      ［链接］→split-config.html  1 选数据
      ［链接］→split-config.html?step=2  2 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
        h1.page-title 拆分前预览
        span.tag#stateTag 预检通过
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          span.state-link 预览通过
          ［链接］→split-preview--blocked.html  超限阻断
          ［链接］→split-preview--error.html  预检报错
          ［链接］→split-preview--legacy.html  老用户首跑
        ［按钮］ 精确
        ［按钮］ 大表抽样
        ［按钮］ 抽样加载中
        ［按钮］#demoDel 演示：删除原始记录的确认
        span.demo-note#demoNote 精确还是抽样，真实产品里由源表的行数决定；删除确认在勾了「拆分后删除原始记录」后才会出现。
      ↳ 平时不显示（div.card#loadCard）：
          span.label 正在抽样估算
          span.sec-aux 已读取 150 / 200 条
          ［按钮］〔点击后提示：已取消预览，回到配规则〕 取消
      ↳ 平时不显示（div.alert#delAlert）：
          div.alert-title#delAlertTitle 拆分完成后会删除 127 条原始记录，此操作不可撤销
          p.alert-desc#delAlertDesc 其中 126 条是这次要拆的；另有 1 条上次已经拆完但没有删成，这次一并删除。每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在报告里列明。
          span.stat-num#stSrc 22,500
          span.stat-lab 待拆源记录
          span.stat-num#stRows 45,000
          span.stat-lab 将新增行
          span.stat-num#stSkip 2,100
          span.stat-lab 跳过
          span.stat-num 0
          span.stat-lab 预计失败
      p.hint#skipNote 这三个数字是抽样估算的约数。
          div.alert-title 源表超过 20,000 行，数字是抽样估算的
          p.alert-desc 抽了前 200 条源记录试算，平均每条拆出 2.0 行，再乘以行数得出下面的数字。执行时按实际拆出的行数计数，到了上限会立即停下，报告里列出触顶的源记录。在浏览器里拆这么多行要十几分钟，中途关掉面板会中断。
            ［链接］→split-params.html  改用自动化拆分
      section.sec〔样例拆分结果〕#sampleSec
          h2.sec-title#sampleTitle 样例 · 抽样的前 2 条源记录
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
        span.num#fuseNum 抽样里单条最多 6 行（上限 200）· 本次合计约 45,000 行（上限 50,000）
        span#fuseState 已到 90%，接近上限
          div.alert-title#misTitle 抽样里有 7 条源记录的两个字段值个数不一样
          p.alert-desc#misDesc 按「短的留空」处理，报告里会单列全部这样的记录。
          h2.sec-title 写入方式
          ［链接］→split-config.html?step=2  修改
              span.row-title 写回本表 · 存为独立记录
              span.row-desc#wayDesc 原始记录保留
              span.row-title#traceTitle 溯源字段已就绪
              span.row-desc Source Record ID、Source Split Index
            span.tag#traceTag 已存在
              span.row-title 重跑不会重复
              span.row-desc 按溯源字段判断，再跑一次新增 0 行
        p.hint 改过某条已拆记录的待拆分字段，或手动删过它的一部分拆出行之后，要先删掉这条记录的全部旧拆出行再重跑，否则新旧值会混在一起。
      ［链接］→split-config.html?step=2  上一步
        ［链接］→split-exec.html #btnStart 开始拆分
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 拆分后删除 127 条原始记录？
            div.alert-title#delImpact 将永久删除《订单明细》当前视图里的 127 条原始记录，此操作不可撤销
            p.alert-desc#delDesc 其中 126 条是这次要拆的；另有 1 条上次已经拆完但没有删成，这次一并删除。每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在报告里列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认拆分并删除原始记录
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-preview.html?del=1

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
        span.tag 免授权码
      ［链接］→split-config.html  1 选数据
      ［链接］→split-config.html?step=2  2 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
        h1.page-title 拆分前预览
        span.tag#stateTag 预检通过
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          span.state-link 预览通过
          ［链接］→split-preview--blocked.html  超限阻断
          ［链接］→split-preview--error.html  预检报错
          ［链接］→split-preview--legacy.html  老用户首跑
        ［按钮］ 精确
        ［按钮］ 大表抽样
        ［按钮］ 抽样加载中
        ↳ 平时不显示（button.state-link#demoDel）：
        ［按钮］#demoDel 演示：删除原始记录的确认
        span.demo-note#demoNote 这一页是勾了「拆分后删除原始记录」之后的样子：点「开始拆分」会先弹删除确认。
      ↳ 平时不显示（div.card#loadCard）：
          span.label 正在抽样估算
          span.sec-aux 已读取 150 / 200 条
          ［按钮］〔点击后提示：已取消预览，回到配规则〕 取消
          div.alert-title#delAlertTitle 拆分完成后会删除 127 条原始记录，此操作不可撤销
          p.alert-desc#delAlertDesc 其中 126 条是这次要拆的；另有 1 条上次已经拆完但没有删成，这次一并删除。每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在报告里列明。
          span.stat-num#stSrc 126
          span.stat-lab 待拆源记录
          span.stat-num#stRows 312
          span.stat-lab 将新增行
          span.stat-num#stSkip 58
          span.stat-lab 跳过
          span.stat-num 0
          span.stat-lab 预计失败
      p.hint#skipNote 视图里共 184 条：126 条待拆，58 条跳过（以前拆出的行 40 条、以前拆过的源记录 18 条）。
      p.hint#repairNote 将新增的 312 行里，有 2 行是补齐上次中断时没写完的。
      ↳ 平时不显示（div.alert#sampleAlert）：
          div.alert-title 源表超过 20,000 行，数字是抽样估算的
          p.alert-desc 抽了前 200 条源记录试算，平均每条拆出 2.0 行，再乘以行数得出下面的数字。执行时按实际拆出的行数计数，到了上限会立即停下，报告里列出触顶的源记录。在浏览器里拆这么多行要十几分钟，中途关掉面板会中断。
            ［链接］→split-params.html  改用自动化拆分
      section.sec〔样例拆分结果〕#sampleSec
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
        span.num#fuseNum 单条最多 20 行（上限 200）· 本次合计 312 行
        span#fuseState 正常
          div.alert-title#misTitle 4 条源记录的两个字段值个数不一样
          p.alert-desc#misDesc 按「短的留空」处理，报告里会单列这 4 条。
          h2.sec-title 写入方式
          ［链接］→split-config.html?step=2  修改
              span.row-title 写回本表 · 存为独立记录
              span.row-desc#wayDesc 拆分后删除原始记录
              span.row-title#traceTitle 溯源字段已就绪
              span.row-desc Source Record ID、Source Split Index
            span.tag#traceTag 已存在
              span.row-title 重跑不会重复
              span.row-desc 按溯源字段判断，再跑一次新增 0 行
        p.hint 改过某条已拆记录的待拆分字段，或手动删过它的一部分拆出行之后，要先删掉这条记录的全部旧拆出行再重跑，否则新旧值会混在一起。
      ［链接］→split-config.html?step=2  上一步
        ［链接］→split-exec.html #btnStart 开始拆分
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 拆分后删除 127 条原始记录？
            div.alert-title#delImpact 将永久删除《订单明细》当前视图里的 127 条原始记录，此操作不可撤销
            p.alert-desc#delDesc 其中 126 条是这次要拆的；另有 1 条上次已经拆完但没有删成，这次一并删除。每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在报告里列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认拆分并删除原始记录
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-preview.html?legacy=1

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
        span.tag 免授权码
      ［链接］→split-config.html  1 选数据
      ［链接］→split-config.html?step=2  2 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
        h1.page-title 拆分前预览
        span.tag#stateTag 老用户首跑
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          span.state-link 预览通过
          ［链接］→split-preview--blocked.html  超限阻断
          ［链接］→split-preview--error.html  预检报错
          ［链接］→split-preview--legacy.html  老用户首跑
        ［按钮］ 精确
        ［按钮］ 大表抽样
        ［按钮］ 抽样加载中
        ［按钮］#demoDel 演示：删除原始记录的确认
        span.demo-note#demoNote 精确还是抽样，真实产品里由源表的行数决定；删除确认在勾了「拆分后删除原始记录」后才会出现。
      ↳ 平时不显示（div.card#loadCard）：
          span.label 正在抽样估算
          span.sec-aux 已读取 150 / 200 条
          ［按钮］〔点击后提示：已取消预览，回到配规则〕 取消
      ↳ 平时不显示（div.alert#delAlert）：
          div.alert-title#delAlertTitle 拆分完成后会删除 127 条原始记录，此操作不可撤销
          p.alert-desc#delAlertDesc 其中 126 条是这次要拆的；另有 1 条上次已经拆完但没有删成，这次一并删除。每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在报告里列明。
          span.stat-num#stSrc 184
          span.stat-lab 待拆源记录
          span.stat-num#stRows 392
          span.stat-lab 将新增行
          span.stat-num#stSkip 0
          span.stat-lab 跳过
          span.stat-num 0
          span.stat-lab 预计失败
      p.hint#skipNote 这张表没有 Source Record ID 字段，184 条记录都会拆一遍，其中可能有以前拆出的行，会出现重复行。
      ↳ 平时不显示（div.alert#sampleAlert）：
          div.alert-title 源表超过 20,000 行，数字是抽样估算的
          p.alert-desc 抽了前 200 条源记录试算，平均每条拆出 2.0 行，再乘以行数得出下面的数字。执行时按实际拆出的行数计数，到了上限会立即停下，报告里列出触顶的源记录。在浏览器里拆这么多行要十几分钟，中途关掉面板会中断。
            ［链接］→split-params.html  改用自动化拆分
      section.sec〔样例拆分结果〕#sampleSec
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
        span.num#fuseNum 单条最多 20 行（上限 200）· 本次合计 392 行
        span#fuseState 正常
          div.alert-title#misTitle 6 条源记录的两个字段值个数不一样
          p.alert-desc#misDesc 按「短的留空」处理，报告里会单列这 6 条。
          h2.sec-title 写入方式
          ［链接］→split-config.html?step=2  修改
              span.row-title 写回本表 · 存为独立记录
              span.row-desc#wayDesc 原始记录保留
              span.row-title#traceTitle 执行时自动新建溯源字段
              span.row-desc Source Record ID、Source Split Index
            span.tag#traceTag 将新建
              span.row-title 重跑不会重复
              span.row-desc 按溯源字段判断，再跑一次新增 0 行
        p.hint 改过某条已拆记录的待拆分字段，或手动删过它的一部分拆出行之后，要先删掉这条记录的全部旧拆出行再重跑，否则新旧值会混在一起。
      ［链接］→split-config.html?step=2  上一步
        ［链接］→split-exec.html #btnStart 开始拆分
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 拆分后删除 127 条原始记录？
            div.alert-title#delImpact 将永久删除《订单明细》当前视图里的 127 条原始记录，此操作不可撤销
            p.alert-desc#delDesc 其中 126 条是这次要拆的；另有 1 条上次已经拆完但没有删成，这次一并删除。每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在报告里列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认拆分并删除原始记录
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-preview.html?loading=1

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html  拆分一次
          ［链接］→split-d4.html  按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
        span.tag 免授权码
      ［链接］→split-config.html  1 选数据
      ［链接］→split-config.html?step=2  2 配规则
        span.step-dot 3
        span 预览
        span.step-dot 4
        span 执行
        h1.page-title 拆分前预览
        span.tag#stateTag 预检通过
      div.demo-bar〔原型演示：切换页面状态（不属于产品界面）〕
        span.demo-tag 原型演示
          span.state-link 预览通过
          ［链接］→split-preview--blocked.html  超限阻断
          ［链接］→split-preview--error.html  预检报错
          ［链接］→split-preview--legacy.html  老用户首跑
        ［按钮］ 精确
        ［按钮］ 大表抽样
        ［按钮］ 抽样加载中
        ［按钮］#demoDel 演示：删除原始记录的确认
        span.demo-note#demoNote 精确还是抽样，真实产品里由源表的行数决定；删除确认在勾了「拆分后删除原始记录」后才会出现。
          span.label 正在抽样估算
          span.sec-aux 已读取 150 / 200 条
          ［按钮］〔点击后提示：已取消预览，回到配规则〕 取消
      ↳ 平时不显示（div.alert#delAlert）：
          div.alert-title#delAlertTitle 拆分完成后会删除 127 条原始记录，此操作不可撤销
          p.alert-desc#delAlertDesc 其中 126 条是这次要拆的；另有 1 条上次已经拆完但没有删成，这次一并删除。每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在报告里列明。
      ↳ 平时不显示（div.stats#statsBar）：
          span.stat-num#stSrc 126
          span.stat-lab 待拆源记录
          span.stat-num#stRows 312
          span.stat-lab 将新增行
          span.stat-num#stSkip 58
          span.stat-lab 跳过
          span.stat-num 0
          span.stat-lab 预计失败
      ↳ 平时不显示（p.hint#skipNote）：
      p.hint#skipNote 视图里共 184 条：126 条待拆，58 条跳过（以前拆出的行 40 条、以前拆过的源记录 18 条）。
      ↳ 平时不显示（p.hint#repairNote）：
      p.hint#repairNote 将新增的 312 行里，有 2 行是补齐上次中断时没写完的。
      ↳ 平时不显示（div.alert#sampleAlert）：
          div.alert-title 源表超过 20,000 行，数字是抽样估算的
          p.alert-desc 抽了前 200 条源记录试算，平均每条拆出 2.0 行，再乘以行数得出下面的数字。执行时按实际拆出的行数计数，到了上限会立即停下，报告里列出触顶的源记录。在浏览器里拆这么多行要十几分钟，中途关掉面板会中断。
            ［链接］→split-params.html  改用自动化拆分
      ↳ 平时不显示（section.sec#sampleSec）：
      section.sec〔样例拆分结果〕#sampleSec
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
      ↳ 平时不显示（div.fuse#fuseRow）：
        span.num#fuseNum 单条最多 20 行（上限 200）· 本次合计 312 行
        span#fuseState 正常
      ↳ 平时不显示（div.alert#misAlert）：
          div.alert-title#misTitle 4 条源记录的两个字段值个数不一样
          p.alert-desc#misDesc 按「短的留空」处理，报告里会单列这 4 条。
      ↳ 平时不显示（div.sec#waySec）：
          h2.sec-title 写入方式
          ［链接］→split-config.html?step=2  修改
              span.row-title 写回本表 · 存为独立记录
              span.row-desc#wayDesc 原始记录保留
              span.row-title#traceTitle 溯源字段已就绪
              span.row-desc Source Record ID、Source Split Index
            span.tag#traceTag 已存在
              span.row-title 重跑不会重复
              span.row-desc 按溯源字段判断，再跑一次新增 0 行
        p.hint 改过某条已拆记录的待拆分字段，或手动删过它的一部分拆出行之后，要先删掉这条记录的全部旧拆出行再重跑，否则新旧值会混在一起。
      ［链接］→split-config.html?step=2  上一步
        ［链接］→split-exec.html #btnStart 开始拆分
  ↳ 平时不显示（div.overlay#delModal）：
  div.overlay#delModal
      h2.modal-title#delTitle 拆分后删除 127 条原始记录？
            div.alert-title#delImpact 将永久删除《订单明细》当前视图里的 127 条原始记录，此操作不可撤销
            p.alert-desc#delDesc 其中 126 条是这次要拆的；另有 1 条上次已经拆完但没有删成，这次一并删除。每条源记录的全部拆出行都写成功之后才会删除；写了一半失败的保留原行，并在报告里列明。
        ［复选框·未勾］#delAck 已知晓无法撤销
        ［按钮］ 取消
        ［按钮·不可点］〔不可点〕#btnDelConfirm 确认拆分并删除原始记录
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## split-report.html

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html #miSplit 拆分一次
          ［链接］→split-d4.html #miD4 按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      div.demo-bar〔原型演示：切换报告状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 已完成
          ［按钮］ 手动停止
          ［按钮］ 意外中断
          ［按钮］ 触顶中止
        span.demo-note 实际只会出现其中一种报告。
          div.alert-title#rmTitle 拆分完成（耗时 31 秒）
          p.alert-desc#rmDesc 312 行已写入「订单明细」，原始记录保留。再跑一次不会新增任何行。
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 126
            span.stat-lab#s1l 源记录
            span.stat-num#s2n 312
            span.stat-lab#s2l 新增行
            span.stat-num#s3n 2
            span.stat-lab#s3l 其中补齐
            span.stat-num#s4n 58
            span.stat-lab#s4l 跳过
            span.stat-num#s5n 0
            span.stat-lab#s5l 失败
      section.sec〔处理明细〕
          h2.sec-title 明细
              span.row-title 两个字段值个数不一致
              span.row-desc 短的留空，没有丢值
            span.tag 4 条
              span.row-title 补齐上次没写完的行
              span.row-desc 上次中断时没写完的 2 行，这次已补齐，计入新增行
            span.tag 1 条记录
          ↳ 平时不显示（div.row#rowUndeleted）：
              span.row-title 补删上次没删成的原始记录
              span.row-desc 上次拆完但删除没有成功，这次已删除，计入上面删除的条数
            span.tag 1 条
          ↳ 平时不显示（div.row#rowFuse）：
              span.row-title#fuseRecTitle ORD-2026-1121 再拆就要超过上限
              span.row-desc#fuseRecDesc 这条记录要拆出 3 行，写下去会超过 50,000 行；它和后面的 1,300 条都没有拆
            span.tag 触发上限
          ↳ 平时不显示（div.row#rowPartial）：
              span.row-title 有值没配到表的记录
              span.row-desc 「华东、华北」只配了华东：已写入华东分表，原始记录没有删除
            span.tag 3 条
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
            ↳ 平时不显示（span.tag#failTag）：
            span.tag#failTag 已写入的部分没有失败
        span 执行编号：
          strong.mono#runId RUN-20261214-9B4E07
        span.sec-aux#runTime 2026-12-14 18:26
        ［链接］→split-config.html #btnAgain 返回再次拆分
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号。求助时把它和导出的执行明细一起发到支持群〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-report.html?stopped=1

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html #miSplit 拆分一次
          ［链接］→split-d4.html #miD4 按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      div.demo-bar〔原型演示：切换报告状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 已完成
          ［按钮］ 手动停止
          ［按钮］ 意外中断
          ［按钮］ 触顶中止
        span.demo-note 实际只会出现其中一种报告。
          div.alert-title#rmTitle 已按你的要求停止（第 9 批写完后停下，共 13 批）
          p.alert-desc#rmDesc 已写入的 236 行保留，剩余 76 行未写入；按相同配置重跑只会补齐这些行，不会重复。
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 126
            span.stat-lab#s1l 源记录
            span.stat-num#s2n 236
            span.stat-lab#s2l 新增行
            span.stat-num#s3n 76
            span.stat-lab#s3l 未写入
            span.stat-num#s4n 58
            span.stat-lab#s4l 跳过
            span.stat-num#s5n 0
            span.stat-lab#s5l 失败
      section.sec〔处理明细〕
          h2.sec-title 明细
              span.row-title 两个字段值个数不一致
              span.row-desc 短的留空，没有丢值
            span.tag 4 条
          ↳ 平时不显示（div.row#rowRepair）：
              span.row-title 补齐上次没写完的行
              span.row-desc 上次中断时没写完的 2 行，这次已补齐，计入新增行
            span.tag 1 条记录
          ↳ 平时不显示（div.row#rowUndeleted）：
              span.row-title 补删上次没删成的原始记录
              span.row-desc 上次拆完但删除没有成功，这次已删除，计入上面删除的条数
            span.tag 1 条
          ↳ 平时不显示（div.row#rowFuse）：
              span.row-title#fuseRecTitle ORD-2026-1121 再拆就要超过上限
              span.row-desc#fuseRecDesc 这条记录要拆出 3 行，写下去会超过 50,000 行；它和后面的 1,300 条都没有拆
            span.tag 触发上限
          ↳ 平时不显示（div.row#rowPartial）：
              span.row-title 有值没配到表的记录
              span.row-desc 「华东、华北」只配了华东：已写入华东分表，原始记录没有删除
            span.tag 3 条
          ↳ 平时不显示（div.row#rowUnmatched）：
              span.row-title 未匹配值「华北」
              span.row-desc 没有配对的表，记录留在源表
            span.tag 32 条
          ↳ 平时不显示（div.row#rowNewTable）：
              span.row-title 新建数据表「华北」
              span.row-desc#newTableDesc 已建好，还没有写入记录；重跑时会把 32 条写进去
            span.tag#newTableTag 已建好
              span.row-title#rowOriginTitle 原始记录
              span.row-desc#rowOriginDesc 没有开启「拆分后删除原始记录」，全部保留
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 0 条）
          ［按钮］〔点击后提示：已导出执行明细 CSV（含源记录 ID、拆出行序号与失败原因）〕 导出明细
              span.row-title 没有失败的记录
            span.tag#failTag 已写入的部分没有失败
        span 执行编号：
          strong.mono#runId RUN-20261214-9C41A8
        span.sec-aux#runTime 2026-12-14 18:40
        ［链接］→split-config.html #btnAgain 返回再次拆分
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号。求助时把它和导出的执行明细一起发到支持群〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-report.html?d4=1

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html #miSplit 拆分一次
          ［链接］→split-d4.html #miD4 按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      div.demo-bar〔原型演示：切换报告状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 已完成
          ［按钮］ 手动停止
          ［按钮］ 意外中断
          ［按钮］ 触顶中止
        span.demo-note 实际只会出现其中一种报告。
          div.alert-title#rmTitle 分发完成（耗时 24 秒）
          p.alert-desc#rmDesc 224 条记录已分发到「华东分表」「华南分表」，「华北」的 32 条没有配对的表，留在源表。源表记录保留，重跑不会重复。
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 256
            span.stat-lab#s1l 源记录
            span.stat-num#s2n 224
            span.stat-lab#s2l 写入
            span.stat-num#s3n 32
            span.stat-lab#s3l 留在源表
            span.stat-num#s4n 0
            span.stat-lab#s4l 跳过
            span.stat-num#s5n 0
            span.stat-lab#s5l 失败
      section.sec〔处理明细〕
          h2.sec-title 明细
          ↳ 平时不显示（div.row#rowMismatch）：
              span.row-title 两个字段值个数不一致
              span.row-desc 短的留空，没有丢值
            span.tag 4 条
          ↳ 平时不显示（div.row#rowRepair）：
              span.row-title 补齐上次没写完的行
              span.row-desc 上次中断时没写完的 2 行，这次已补齐，计入新增行
            span.tag 1 条记录
          ↳ 平时不显示（div.row#rowUndeleted）：
              span.row-title 补删上次没删成的原始记录
              span.row-desc 上次拆完但删除没有成功，这次已删除，计入上面删除的条数
            span.tag 1 条
          ↳ 平时不显示（div.row#rowFuse）：
              span.row-title#fuseRecTitle EMP-0317 再写就要超过上限
              span.row-desc#fuseRecDesc 这条记录写下去会超过 50,000 条；它和后面的 100 条都没有分发
            span.tag 触发上限
          ↳ 平时不显示（div.row#rowPartial）：
              span.row-title 有值没配到表的记录
              span.row-desc 「华东、华北」只配了华东：已写入华东分表，原始记录没有删除
            span.tag 3 条
              span.row-title 未匹配值「华北」
              span.row-desc 没有配对的表，记录留在源表
            span.tag 32 条
          ↳ 平时不显示（div.row#rowNewTable）：
              span.row-title 新建数据表「华北」
              span.row-desc#newTableDesc 写入 32 条记录
            span.tag#newTableTag 1 张
              span.row-title#rowOriginTitle 原始记录
              span.row-desc#rowOriginDesc 默认是复制，没有开启「分发后删除原始记录」，源表记录全部保留
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 0 条）
          ［按钮］〔点击后提示：已导出执行明细 CSV（含源记录 ID、拆出行序号与失败原因）〕 导出明细
              span.row-title 没有失败的记录
            ↳ 平时不显示（span.tag#failTag）：
            span.tag#failTag 已写入的部分没有失败
        span 执行编号：
          strong.mono#runId RUN-20261214-9E73C4
        span.sec-aux#runTime 2026-12-14 18:33
        ［链接］→split-d4.html #btnAgain 返回再次分发
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号。求助时把它和导出的执行明细一起发到支持群〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-report.html?d4=1&create=1&stopped=1

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html #miSplit 拆分一次
          ［链接］→split-d4.html #miD4 按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      div.demo-bar〔原型演示：切换报告状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 已完成
          ［按钮］ 手动停止
          ［按钮］ 意外中断
          ［按钮］ 触顶中止
        span.demo-note 实际只会出现其中一种报告。
          div.alert-title#rmTitle 已按你的要求停止（第 3 批写完后停下，共 4 批）
          p.alert-desc#rmDesc 已写入的 192 条保留，剩余 64 条未写入。数据表「华北」已经建好，还没有写入记录；按相同配置重跑只补写剩下的记录，不会再建一张表。
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 256
            span.stat-lab#s1l 源记录
            span.stat-num#s2n 192
            span.stat-lab#s2l 写入
            span.stat-num#s3n 64
            span.stat-lab#s3l 未写入
            span.stat-num#s4n 0
            span.stat-lab#s4l 跳过
            span.stat-num#s5n 0
            span.stat-lab#s5l 失败
      section.sec〔处理明细〕
          h2.sec-title 明细
          ↳ 平时不显示（div.row#rowMismatch）：
              span.row-title 两个字段值个数不一致
              span.row-desc 短的留空，没有丢值
            span.tag 4 条
          ↳ 平时不显示（div.row#rowRepair）：
              span.row-title 补齐上次没写完的行
              span.row-desc 上次中断时没写完的 2 行，这次已补齐，计入新增行
            span.tag 1 条记录
          ↳ 平时不显示（div.row#rowUndeleted）：
              span.row-title 补删上次没删成的原始记录
              span.row-desc 上次拆完但删除没有成功，这次已删除，计入上面删除的条数
            span.tag 1 条
          ↳ 平时不显示（div.row#rowFuse）：
              span.row-title#fuseRecTitle EMP-0317 再写就要超过上限
              span.row-desc#fuseRecDesc 这条记录写下去会超过 50,000 条；它和后面的 100 条都没有分发
            span.tag 触发上限
          ↳ 平时不显示（div.row#rowPartial）：
              span.row-title 有值没配到表的记录
              span.row-desc 「华东、华北」只配了华东：已写入华东分表，原始记录没有删除
            span.tag 3 条
          ↳ 平时不显示（div.row#rowUnmatched）：
              span.row-title 未匹配值「华北」
              span.row-desc 没有配对的表，记录留在源表
            span.tag 32 条
              span.row-title 新建数据表「华北」
              span.row-desc#newTableDesc 已建好，还没有写入记录；重跑时会把 32 条写进去
            span.tag#newTableTag 已建好
              span.row-title#rowOriginTitle 原始记录
              span.row-desc#rowOriginDesc 默认是复制，没有开启「分发后删除原始记录」，源表记录全部保留
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 0 条）
          ［按钮］〔点击后提示：已导出执行明细 CSV（含源记录 ID、拆出行序号与失败原因）〕 导出明细
              span.row-title 没有失败的记录
            span.tag#failTag 已写入的部分没有失败
        span 执行编号：
          strong.mono#runId RUN-20261214-9F14D9
        span.sec-aux#runTime 2026-12-14 18:45
        ［链接］→split-d4.html #btnAgain 返回再次分发
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号。求助时把它和导出的执行明细一起发到支持群〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-report.html?del=1

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html #miSplit 拆分一次
          ［链接］→split-d4.html #miD4 按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      div.demo-bar〔原型演示：切换报告状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 已完成
          ［按钮］ 手动停止
          ［按钮］ 意外中断
          ［按钮］ 触顶中止
        span.demo-note 实际只会出现其中一种报告。
          div.alert-title#rmTitle 拆分完成（耗时 31 秒）
          p.alert-desc#rmDesc 312 行已写入「订单明细」，127 条原始记录已删除。
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 126
            span.stat-lab#s1l 源记录
            span.stat-num#s2n 312
            span.stat-lab#s2l 新增行
            span.stat-num#s3n 2
            span.stat-lab#s3l 其中补齐
            span.stat-num#s4n 58
            span.stat-lab#s4l 跳过
            span.stat-num#s5n 0
            span.stat-lab#s5l 失败
      section.sec〔处理明细〕
          h2.sec-title 明细
              span.row-title 两个字段值个数不一致
              span.row-desc 短的留空，没有丢值
            span.tag 4 条
              span.row-title 补齐上次没写完的行
              span.row-desc 上次中断时没写完的 2 行，这次已补齐，计入新增行
            span.tag 1 条记录
              span.row-title 补删上次没删成的原始记录
              span.row-desc 上次拆完但删除没有成功，这次已删除，计入上面删除的条数
            span.tag 1 条
          ↳ 平时不显示（div.row#rowFuse）：
              span.row-title#fuseRecTitle ORD-2026-1121 再拆就要超过上限
              span.row-desc#fuseRecDesc 这条记录要拆出 3 行，写下去会超过 50,000 行；它和后面的 1,300 条都没有拆
            span.tag 触发上限
          ↳ 平时不显示（div.row#rowPartial）：
              span.row-title 有值没配到表的记录
              span.row-desc 「华东、华北」只配了华东：已写入华东分表，原始记录没有删除
            span.tag 3 条
          ↳ 平时不显示（div.row#rowUnmatched）：
              span.row-title 未匹配值「华北」
              span.row-desc 没有配对的表，记录留在源表
            span.tag 32 条
          ↳ 平时不显示（div.row#rowNewTable）：
              span.row-title 新建数据表「华北」
              span.row-desc#newTableDesc 写入 32 条记录
            span.tag#newTableTag 1 张
              span.row-title#rowOriginTitle 已删除 127 条原始记录
              span.row-desc#rowOriginDesc 其中 126 条是这次拆的，另有 1 条上次拆完但没有删成，这次一并删除
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 0 条）
          ［按钮］〔点击后提示：已导出执行明细 CSV（含源记录 ID、拆出行序号与失败原因）〕 导出明细
              span.row-title 没有失败的记录
            ↳ 平时不显示（span.tag#failTag）：
            span.tag#failTag 已写入的部分没有失败
        span 执行编号：
          strong.mono#runId RUN-20261214-9B4E07
        span.sec-aux#runTime 2026-12-14 18:26
        ［链接］→split-config.html #btnAgain 返回再次拆分
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号。求助时把它和导出的执行明细一起发到支持群〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-report.html?d4=1&del=1

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html #miSplit 拆分一次
          ［链接］→split-d4.html #miD4 按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      div.demo-bar〔原型演示：切换报告状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 已完成
          ［按钮］ 手动停止
          ［按钮］ 意外中断
          ［按钮］ 触顶中止
        span.demo-note 实际只会出现其中一种报告。
          div.alert-title#rmTitle 分发完成（耗时 24 秒）
          p.alert-desc#rmDesc 224 条记录已分发到「华东分表」「华南分表」，「华北」的 32 条没有配对的表，留在源表。已写入记录对应的原始记录已删除。
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 256
            span.stat-lab#s1l 源记录
            span.stat-num#s2n 224
            span.stat-lab#s2l 写入
            span.stat-num#s3n 32
            span.stat-lab#s3l 留在源表
            span.stat-num#s4n 0
            span.stat-lab#s4l 跳过
            span.stat-num#s5n 0
            span.stat-lab#s5l 失败
      section.sec〔处理明细〕
          h2.sec-title 明细
          ↳ 平时不显示（div.row#rowMismatch）：
              span.row-title 两个字段值个数不一致
              span.row-desc 短的留空，没有丢值
            span.tag 4 条
          ↳ 平时不显示（div.row#rowRepair）：
              span.row-title 补齐上次没写完的行
              span.row-desc 上次中断时没写完的 2 行，这次已补齐，计入新增行
            span.tag 1 条记录
          ↳ 平时不显示（div.row#rowUndeleted）：
              span.row-title 补删上次没删成的原始记录
              span.row-desc 上次拆完但删除没有成功，这次已删除，计入上面删除的条数
            span.tag 1 条
          ↳ 平时不显示（div.row#rowFuse）：
              span.row-title#fuseRecTitle EMP-0317 再写就要超过上限
              span.row-desc#fuseRecDesc 这条记录写下去会超过 50,000 条；它和后面的 100 条都没有分发
            span.tag 触发上限
          ↳ 平时不显示（div.row#rowPartial）：
              span.row-title 有值没配到表的记录
              span.row-desc 「华东、华北」只配了华东：已写入华东分表，原始记录没有删除
            span.tag 3 条
              span.row-title 未匹配值「华北」
              span.row-desc 没有配对的表，记录留在源表
            span.tag 32 条
          ↳ 平时不显示（div.row#rowNewTable）：
              span.row-title 新建数据表「华北」
              span.row-desc#newTableDesc 写入 32 条记录
            span.tag#newTableTag 1 张
              span.row-title#rowOriginTitle 已删除 224 条原始记录，其余 32 条保留
              span.row-desc#rowOriginDesc 「华北」的 32 条没有配对的表，没有分发，留在源表
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 0 条）
          ［按钮］〔点击后提示：已导出执行明细 CSV（含源记录 ID、拆出行序号与失败原因）〕 导出明细
              span.row-title 没有失败的记录
            ↳ 平时不显示（span.tag#failTag）：
            span.tag#failTag 已写入的部分没有失败
        span 执行编号：
          strong.mono#runId RUN-20261214-9E73C4
        span.sec-aux#runTime 2026-12-14 18:33
        ［链接］→split-d4.html #btnAgain 返回再次分发
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号。求助时把它和导出的执行明细一起发到支持群〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-report.html?d4=1&create=1&del=1&stopped=1

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html #miSplit 拆分一次
          ［链接］→split-d4.html #miD4 按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      div.demo-bar〔原型演示：切换报告状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 已完成
          ［按钮］ 手动停止
          ［按钮］ 意外中断
          ［按钮］ 触顶中止
        span.demo-note 实际只会出现其中一种报告。
          div.alert-title#rmTitle 已按你的要求停止（第 3 批写完后停下，共 4 批）
          p.alert-desc#rmDesc 已写入的 192 条保留，剩余 64 条未写入。数据表「华北」已经建好，还没有写入记录；按相同配置重跑只补写剩下的记录，不会再建一张表。
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 256
            span.stat-lab#s1l 源记录
            span.stat-num#s2n 192
            span.stat-lab#s2l 写入
            span.stat-num#s3n 64
            span.stat-lab#s3l 未写入
            span.stat-num#s4n 0
            span.stat-lab#s4l 跳过
            span.stat-num#s5n 0
            span.stat-lab#s5l 失败
      section.sec〔处理明细〕
          h2.sec-title 明细
          ↳ 平时不显示（div.row#rowMismatch）：
              span.row-title 两个字段值个数不一致
              span.row-desc 短的留空，没有丢值
            span.tag 4 条
          ↳ 平时不显示（div.row#rowRepair）：
              span.row-title 补齐上次没写完的行
              span.row-desc 上次中断时没写完的 2 行，这次已补齐，计入新增行
            span.tag 1 条记录
          ↳ 平时不显示（div.row#rowUndeleted）：
              span.row-title 补删上次没删成的原始记录
              span.row-desc 上次拆完但删除没有成功，这次已删除，计入上面删除的条数
            span.tag 1 条
          ↳ 平时不显示（div.row#rowFuse）：
              span.row-title#fuseRecTitle EMP-0317 再写就要超过上限
              span.row-desc#fuseRecDesc 这条记录写下去会超过 50,000 条；它和后面的 100 条都没有分发
            span.tag 触发上限
          ↳ 平时不显示（div.row#rowPartial）：
              span.row-title 有值没配到表的记录
              span.row-desc 「华东、华北」只配了华东：已写入华东分表，原始记录没有删除
            span.tag 3 条
          ↳ 平时不显示（div.row#rowUnmatched）：
              span.row-title 未匹配值「华北」
              span.row-desc 没有配对的表，记录留在源表
            span.tag 32 条
              span.row-title 新建数据表「华北」
              span.row-desc#newTableDesc 已建好，还没有写入记录；重跑时会把 32 条写进去
            span.tag#newTableTag 已建好
              span.row-title#rowOriginTitle 已删除 192 条原始记录，其余 64 条保留
              span.row-desc#rowOriginDesc 只删了已经写进目标表的记录；没写完的保留原行，重跑时接着分发
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 0 条）
          ［按钮］〔点击后提示：已导出执行明细 CSV（含源记录 ID、拆出行序号与失败原因）〕 导出明细
              span.row-title 没有失败的记录
            span.tag#failTag 已写入的部分没有失败
        span 执行编号：
          strong.mono#runId RUN-20261214-9F14D9
        span.sec-aux#runTime 2026-12-14 18:45
        ［链接］→split-d4.html #btnAgain 返回再次分发
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号。求助时把它和导出的执行明细一起发到支持群〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-report.html?interrupted=1

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html #miSplit 拆分一次
          ［链接］→split-d4.html #miD4 按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      div.demo-bar〔原型演示：切换报告状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 已完成
          ［按钮］ 手动停止
          ［按钮］ 意外中断
          ［按钮］ 触顶中止
        span.demo-note 实际只会出现其中一种报告。
          div.alert-title#rmTitle 上次拆分意外中断（页面在写入途中被关闭）
          p.alert-desc#rmDesc 已写入的 236 行保留，剩余 76 行未写入；按相同配置重跑只会补齐这些行，不会重复。
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 126
            span.stat-lab#s1l 源记录
            span.stat-num#s2n 236
            span.stat-lab#s2l 新增行
            span.stat-num#s3n 76
            span.stat-lab#s3l 未写入
            span.stat-num#s4n 58
            span.stat-lab#s4l 跳过
            span.stat-num#s5n 0
            span.stat-lab#s5l 失败
      section.sec〔处理明细〕
          h2.sec-title 明细
              span.row-title 两个字段值个数不一致
              span.row-desc 短的留空，没有丢值
            span.tag 4 条
          ↳ 平时不显示（div.row#rowRepair）：
              span.row-title 补齐上次没写完的行
              span.row-desc 上次中断时没写完的 2 行，这次已补齐，计入新增行
            span.tag 1 条记录
          ↳ 平时不显示（div.row#rowUndeleted）：
              span.row-title 补删上次没删成的原始记录
              span.row-desc 上次拆完但删除没有成功，这次已删除，计入上面删除的条数
            span.tag 1 条
          ↳ 平时不显示（div.row#rowFuse）：
              span.row-title#fuseRecTitle ORD-2026-1121 再拆就要超过上限
              span.row-desc#fuseRecDesc 这条记录要拆出 3 行，写下去会超过 50,000 行；它和后面的 1,300 条都没有拆
            span.tag 触发上限
          ↳ 平时不显示（div.row#rowPartial）：
              span.row-title 有值没配到表的记录
              span.row-desc 「华东、华北」只配了华东：已写入华东分表，原始记录没有删除
            span.tag 3 条
          ↳ 平时不显示（div.row#rowUnmatched）：
              span.row-title 未匹配值「华北」
              span.row-desc 没有配对的表，记录留在源表
            span.tag 32 条
          ↳ 平时不显示（div.row#rowNewTable）：
              span.row-title 新建数据表「华北」
              span.row-desc#newTableDesc 已建好，还没有写入记录；重跑时会把 32 条写进去
            span.tag#newTableTag 已建好
              span.row-title#rowOriginTitle 原始记录
              span.row-desc#rowOriginDesc 没有开启「拆分后删除原始记录」，全部保留
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 0 条）
          ［按钮］〔点击后提示：已导出执行明细 CSV（含源记录 ID、拆出行序号与失败原因）〕 导出明细
              span.row-title 没有失败的记录
            span.tag#failTag 已写入的部分没有失败
        span 执行编号：
          strong.mono#runId RUN-20261214-9D22B0
        span.sec-aux#runTime 2026-12-14 18:52
        ［链接］→split-config.html #btnAgain 返回再次拆分
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号。求助时把它和导出的执行明细一起发到支持群〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-report.html?fused=1

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html #miSplit 拆分一次
          ［链接］→split-d4.html #miD4 按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      div.demo-bar〔原型演示：切换报告状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 已完成
          ［按钮］ 手动停止
          ［按钮］ 意外中断
          ［按钮］ 触顶中止
        span.demo-note 实际只会出现其中一种报告。
          div.alert-title#rmTitle 已到单次上限，自动停止（写入 50,000 行）
          p.alert-desc#rmDesc 单次最多拆出 50,000 行。已写入的行保留；剩下 1,300 条源记录还没有拆，按相同配置重跑会接着拆。
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 22,500
            span.stat-lab#s1l 待拆源记录
            span.stat-num#s2n 50,000
            span.stat-lab#s2l 已写入
            span.stat-num#s3n 1,300
            span.stat-lab#s3l 未处理
            span.stat-num#s4n 2,100
            span.stat-lab#s4l 跳过
            span.stat-num#s5n 0
            span.stat-lab#s5l 失败
      section.sec〔处理明细〕
          h2.sec-title 明细
          ↳ 平时不显示（div.row#rowMismatch）：
              span.row-title 两个字段值个数不一致
              span.row-desc 短的留空，没有丢值
            span.tag 4 条
          ↳ 平时不显示（div.row#rowRepair）：
              span.row-title 补齐上次没写完的行
              span.row-desc 上次中断时没写完的 2 行，这次已补齐，计入新增行
            span.tag 1 条记录
          ↳ 平时不显示（div.row#rowUndeleted）：
              span.row-title 补删上次没删成的原始记录
              span.row-desc 上次拆完但删除没有成功，这次已删除，计入上面删除的条数
            span.tag 1 条
              span.row-title#fuseRecTitle ORD-2026-1121 再拆就要超过上限
              span.row-desc#fuseRecDesc 这条记录要拆出 3 行，写下去会超过 50,000 行；它和后面的 1,300 条都没有拆
            span.tag 触发上限
          ↳ 平时不显示（div.row#rowPartial）：
              span.row-title 有值没配到表的记录
              span.row-desc 「华东、华北」只配了华东：已写入华东分表，原始记录没有删除
            span.tag 3 条
          ↳ 平时不显示（div.row#rowUnmatched）：
              span.row-title 未匹配值「华北」
              span.row-desc 没有配对的表，记录留在源表
            span.tag 32 条
          ↳ 平时不显示（div.row#rowNewTable）：
              span.row-title 新建数据表「华北」
              span.row-desc#newTableDesc 已建好，还没有写入记录；重跑时会把 32 条写进去
            span.tag#newTableTag 已建好
              span.row-title#rowOriginTitle 原始记录
              span.row-desc#rowOriginDesc 没有开启「拆分后删除原始记录」，全部保留
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 0 条）
          ［按钮］〔点击后提示：已导出执行明细 CSV（含源记录 ID、拆出行序号与失败原因）〕 导出明细
              span.row-title 没有失败的记录
            span.tag#failTag 已写入的部分没有失败
        span 执行编号：
          strong.mono#runId RUN-20261214-A1F390
        span.sec-aux#runTime 2026-12-14 19:05
        ［链接］→split-config.html #btnAgain 返回再次拆分
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号。求助时把它和导出的执行明细一起发到支持群〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-report.html?del=1&stopped=1

```
        ［按钮］ 拆分一次
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html #miSplit 拆分一次
          ［链接］→split-d4.html #miD4 按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      div.demo-bar〔原型演示：切换报告状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 已完成
          ［按钮］ 手动停止
          ［按钮］ 意外中断
          ［按钮］ 触顶中止
        span.demo-note 实际只会出现其中一种报告。
          div.alert-title#rmTitle 已按你的要求停止（第 9 批写完后停下，共 13 批）
          p.alert-desc#rmDesc 已写入的 236 行保留，剩余 76 行未写入；按相同配置重跑只会补齐这些行，不会重复。
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 126
            span.stat-lab#s1l 源记录
            span.stat-num#s2n 236
            span.stat-lab#s2l 新增行
            span.stat-num#s3n 76
            span.stat-lab#s3l 未写入
            span.stat-num#s4n 58
            span.stat-lab#s4l 跳过
            span.stat-num#s5n 0
            span.stat-lab#s5l 失败
      section.sec〔处理明细〕
          h2.sec-title 明细
              span.row-title 两个字段值个数不一致
              span.row-desc 短的留空，没有丢值
            span.tag 4 条
          ↳ 平时不显示（div.row#rowRepair）：
              span.row-title 补齐上次没写完的行
              span.row-desc 上次中断时没写完的 2 行，这次已补齐，计入新增行
            span.tag 1 条记录
          ↳ 平时不显示（div.row#rowUndeleted）：
              span.row-title 补删上次没删成的原始记录
              span.row-desc 上次拆完但删除没有成功，这次已删除，计入上面删除的条数
            span.tag 1 条
          ↳ 平时不显示（div.row#rowFuse）：
              span.row-title#fuseRecTitle ORD-2026-1121 再拆就要超过上限
              span.row-desc#fuseRecDesc 这条记录要拆出 3 行，写下去会超过 50,000 行；它和后面的 1,300 条都没有拆
            span.tag 触发上限
          ↳ 平时不显示（div.row#rowPartial）：
              span.row-title 有值没配到表的记录
              span.row-desc 「华东、华北」只配了华东：已写入华东分表，原始记录没有删除
            span.tag 3 条
          ↳ 平时不显示（div.row#rowUnmatched）：
              span.row-title 未匹配值「华北」
              span.row-desc 没有配对的表，记录留在源表
            span.tag 32 条
          ↳ 平时不显示（div.row#rowNewTable）：
              span.row-title 新建数据表「华北」
              span.row-desc#newTableDesc 已建好，还没有写入记录；重跑时会把 32 条写进去
            span.tag#newTableTag 已建好
              span.row-title#rowOriginTitle 已删除 95 条原始记录，其余 31 条保留
              span.row-desc#rowOriginDesc 只删了全部拆出行都写成功的源记录；没写完的保留原行，重跑时接着拆
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 0 条）
          ［按钮］〔点击后提示：已导出执行明细 CSV（含源记录 ID、拆出行序号与失败原因）〕 导出明细
              span.row-title 没有失败的记录
            span.tag#failTag 已写入的部分没有失败
        span 执行编号：
          strong.mono#runId RUN-20261214-9C41A8
        span.sec-aux#runTime 2026-12-14 18:40
        ［链接］→split-config.html #btnAgain 返回再次拆分
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号。求助时把它和导出的执行明细一起发到支持群〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-report.html?d4=1&stopped=1

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html #miSplit 拆分一次
          ［链接］→split-d4.html #miD4 按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      div.demo-bar〔原型演示：切换报告状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 已完成
          ［按钮］ 手动停止
          ［按钮］ 意外中断
          ［按钮］ 触顶中止
        span.demo-note 实际只会出现其中一种报告。
          div.alert-title#rmTitle 已按你的要求停止（第 3 批写完后停下，共 4 批）
          p.alert-desc#rmDesc 已写入的 168 条保留，剩余 56 条未写入；按相同配置重跑只补写剩下的记录，不会重复。
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 256
            span.stat-lab#s1l 源记录
            span.stat-num#s2n 168
            span.stat-lab#s2l 写入
            span.stat-num#s3n 56
            span.stat-lab#s3l 未写入
            span.stat-num#s4n 32
            span.stat-lab#s4l 留在源表
            span.stat-num#s5n 0
            span.stat-lab#s5l 失败
      section.sec〔处理明细〕
          h2.sec-title 明细
          ↳ 平时不显示（div.row#rowMismatch）：
              span.row-title 两个字段值个数不一致
              span.row-desc 短的留空，没有丢值
            span.tag 4 条
          ↳ 平时不显示（div.row#rowRepair）：
              span.row-title 补齐上次没写完的行
              span.row-desc 上次中断时没写完的 2 行，这次已补齐，计入新增行
            span.tag 1 条记录
          ↳ 平时不显示（div.row#rowUndeleted）：
              span.row-title 补删上次没删成的原始记录
              span.row-desc 上次拆完但删除没有成功，这次已删除，计入上面删除的条数
            span.tag 1 条
          ↳ 平时不显示（div.row#rowFuse）：
              span.row-title#fuseRecTitle EMP-0317 再写就要超过上限
              span.row-desc#fuseRecDesc 这条记录写下去会超过 50,000 条；它和后面的 100 条都没有分发
            span.tag 触发上限
          ↳ 平时不显示（div.row#rowPartial）：
              span.row-title 有值没配到表的记录
              span.row-desc 「华东、华北」只配了华东：已写入华东分表，原始记录没有删除
            span.tag 3 条
              span.row-title 未匹配值「华北」
              span.row-desc 没有配对的表，记录留在源表
            span.tag 32 条
          ↳ 平时不显示（div.row#rowNewTable）：
              span.row-title 新建数据表「华北」
              span.row-desc#newTableDesc 已建好，还没有写入记录；重跑时会把 32 条写进去
            span.tag#newTableTag 已建好
              span.row-title#rowOriginTitle 原始记录
              span.row-desc#rowOriginDesc 默认是复制，没有开启「分发后删除原始记录」，源表记录全部保留
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 0 条）
          ［按钮］〔点击后提示：已导出执行明细 CSV（含源记录 ID、拆出行序号与失败原因）〕 导出明细
              span.row-title 没有失败的记录
            span.tag#failTag 已写入的部分没有失败
        span 执行编号：
          strong.mono#runId RUN-20261214-9F14D9
        span.sec-aux#runTime 2026-12-14 18:45
        ［链接］→split-d4.html #btnAgain 返回再次分发
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号。求助时把它和导出的执行明细一起发到支持群〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

### split-report.html?d4=1&del=1&multi=1

```
        ［按钮］ 按值分表
        ↳ 平时不显示（div.menu#modeMenu）：
          ［链接］→split-config.html #miSplit 拆分一次
          ［链接］→split-d4.html #miD4 按值分表
          ［链接］→split-params.html  自动化拆分
          ［链接］→runs.html  最近的执行
          ［链接］→split-rows.html  选择拆分方式
          ［按钮］ 导入本机配置
          ［按钮］ 导出本机配置
          ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
          ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
          ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
          ［链接］→merge-once.html  墨格多表汇总（原型演示）
      div.demo-bar〔原型演示：切换报告状态（不属于产品界面）〕
        span.demo-tag 原型演示
          ［按钮］ 已完成
          ［按钮］ 手动停止
          ［按钮］ 意外中断
          ［按钮］ 触顶中止
        span.demo-note 实际只会出现其中一种报告。
          div.alert-title#rmTitle 分发完成（耗时 24 秒）
          p.alert-desc#rmDesc 224 条记录已分发到「华东分表」「华南分表」，「华北」的 32 条没有配对的表，留在源表。已写入记录对应的原始记录已删除。
      section.sec〔本次执行汇总数字〕
            span.stat-num#s1n 256
            span.stat-lab#s1l 源记录
            span.stat-num#s2n 224
            span.stat-lab#s2l 写入
            span.stat-num#s3n 32
            span.stat-lab#s3l 留在源表
            span.stat-num#s4n 0
            span.stat-lab#s4l 跳过
            span.stat-num#s5n 0
            span.stat-lab#s5l 失败
      section.sec〔处理明细〕
          h2.sec-title 明细
          ↳ 平时不显示（div.row#rowMismatch）：
              span.row-title 两个字段值个数不一致
              span.row-desc 短的留空，没有丢值
            span.tag 4 条
          ↳ 平时不显示（div.row#rowRepair）：
              span.row-title 补齐上次没写完的行
              span.row-desc 上次中断时没写完的 2 行，这次已补齐，计入新增行
            span.tag 1 条记录
          ↳ 平时不显示（div.row#rowUndeleted）：
              span.row-title 补删上次没删成的原始记录
              span.row-desc 上次拆完但删除没有成功，这次已删除，计入上面删除的条数
            span.tag 1 条
          ↳ 平时不显示（div.row#rowFuse）：
              span.row-title#fuseRecTitle EMP-0317 再写就要超过上限
              span.row-desc#fuseRecDesc 这条记录写下去会超过 50,000 条；它和后面的 100 条都没有分发
            span.tag 触发上限
              span.row-title 有值没配到表的记录
              span.row-desc 「华东、华北」只配了华东：已写入华东分表，原始记录没有删除
            span.tag 3 条
              span.row-title 未匹配值「华北」
              span.row-desc 没有配对的表，记录留在源表
            span.tag 32 条
          ↳ 平时不显示（div.row#rowNewTable）：
              span.row-title 新建数据表「华北」
              span.row-desc#newTableDesc 写入 32 条记录
            span.tag#newTableTag 1 张
              span.row-title#rowOriginTitle 已删除 221 条原始记录，其余 35 条保留
              span.row-desc#rowOriginDesc 「华北」的 32 条没有配对的表，没有分发；另有 3 条有值没配到表，没有删除
      section.sec〔失败明细分组〕
          h2.sec-title 失败明细（按原因分组 · 0 条）
          ［按钮］〔点击后提示：已导出执行明细 CSV（含源记录 ID、拆出行序号与失败原因）〕 导出明细
              span.row-title 没有失败的记录
            ↳ 平时不显示（span.tag#failTag）：
            span.tag#failTag 已写入的部分没有失败
        span 执行编号：
          strong.mono#runId RUN-20261214-9E73C4
        span.sec-aux#runTime 2026-12-14 18:33
        ［链接］→split-d4.html #btnAgain 返回再次分发
        ［链接］→split-params.html #btnToParams 去生成自动化参数
      ［按钮］〔点击后提示：已复制执行编号。求助时把它和导出的执行明细一起发到支持群〕 复制执行编号
        ［按钮］〔点击后提示：已打开成都墨久宇官方用户支持群（求助请附执行编号，勿截图授权码）〕 去支持群
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

## split-rows.html

```
      section〔选择拆分方式〕
        h1.intro-title 选择拆分方式
        p.intro-sub 选一种方式开始；之后随时可以从顶部菜单切换
      section.primary-card〔拆分一次（免授权码）〕
              span.item-title 拆分一次
              span.tag 免授权码
            p.item-desc 一条记录里的多个值，拆成多行
          span.primary-hint 重跑不重复 · 不经过我们的服务器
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
          p.config-note 导出不含授权码、任务管理凭据和两类回执地址
        ［按钮］〔点击后提示：打开公开《使用指引》文档〕 使用指引
        ［按钮］〔点击后提示：加入成都墨久宇官方用户支持群〕 加入支持群
        ［按钮］〔点击后提示：打开独立托管的《更新日志与已知问题》公告页〕 更新日志与已知问题
      p.bottom-corp 成都墨久宇科技有限公司
  ↳ 平时不显示（div.overlay#cfgImportModal）：
  div.overlay#cfgImportModal
      h2.modal-title#cfgImportTitle 导入本机配置 JSON
        p.hint 用于跨设备迁移或恢复已保存的数据表、待拆分字段与映射规则。导入时会校验当前多维表格里的表名和字段是否仍然有效。
            div.alert-title 已校验样例文件：moge-split-rows-config.json
            p.alert-desc 识别出 1 张数据表、2 个待拆分字段和 2 条映射，没有失效的字段。
        ［按钮］ 取消
        ［按钮］〔点击后提示：已导入本机配置（2 个待拆分字段、2 条映射）〕 确认导入
  ↳ 平时不显示（div.overlay#cfgExportModal）：
  div.overlay#cfgExportModal
      h2.modal-title#cfgExportTitle 导出本机配置 JSON
            div.alert-title 已自动剔除全部敏感字段
            p.alert-desc 不含多维表格授权码、任务管理凭据、异步回执地址与群机器人地址，可放心留存或跨设备分享。
        pre.json-preview
          │ {
          │   "schema": "moge-config-v1",
          │   "plugin": "moge-split-rows",
          │   "table": "订单明细",
          │   "view": "全部记录",
          │   "splitFields": [
          │     { "field": "标签", "delimiter": "," },
          │     { "field": "负责人" }
          │   ],
          │   "combine": "pair_by_position",
          │   "syncFields": ["订单编号", "金额", "下单日期"],
          │   "valueMappings": { "标签": "标签", "负责人": "负责人" },
          │   "saveAs": "independent",
          │   "secretsStripped": true
          │ }
        ［按钮］ 关闭
        ［按钮］〔点击后提示：已下载 moge-split-rows-config.json（已剔除凭据与回执地址）〕 下载 JSON
```

