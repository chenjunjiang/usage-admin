# 墨格套件 · 可交互原型（里程碑 M0.5a）

「墨格多表汇总」「墨格字段拆行」两个插件的 24 个可交互页面，按飞书多维表格侧边栏插件的真实宽度（约 360px）和飞书原生风格做成，覆盖深色模式与中英日三语。

需求规格是仓库根目录的 [PRD.md](../../../PRD.md)（v2.15；原型评审带出的规则已回填并经三轮增量评审收口，见仓库的 `CHANGELOG.md`），入口见 [spec.md](spec.md)；页面范围与退出标准在 PRD 第 14 节的 M0.5 一行。外观以 `design/pages/` 为准，页面没画到的以 [design/DESIGN.md](design/DESIGN.md) 为准，功能以 PRD 为准。

## 怎么看

在 `feishu_split_merge/` 目录下运行：

```bash
docs/sdd/moge-suite/tools/preview.sh                                                  # 套着模拟的飞书侧边栏，打开合并线首页
docs/sdd/moge-suite/tools/preview.sh "?page=split-rows.html&theme=dark&lang=ja&width=360"
docs/sdd/moge-suite/tools/preview.sh design/pages/merge-once.html                      # 不套外壳，直接看插件单页
```

- 必须通过本机服务打开（`http://127.0.0.1:4173/…`），不要直接双击 HTML 文件。页面要加载公共样式、脚本和三语词典，用 `file://` 打开会被浏览器拦掉。
- 地址参数：`page=` 是页面文件名，`theme=dark` 是深色模式，`lang=en` 或 `ja` 切换语言，`width=360` 把侧边栏收窄到真实宽度。插件单页也接受 `theme=` 和 `lang=`；一部分页面另有状态参数，例如 `?step=2`、`?del=1`、`?create=1`，55 个带参数的状态都在 `tools/check-prototype.py` 的 `VARIANTS` 里，各页的含义见 [design/states.md](design/states.md)。
- 带虚线框和「原型演示」标签的控件只用于演示，不是产品界面（[design/DESIGN.md](design/DESIGN.md) 第 7 节）。
- 外壳里飞书自己的网格区只是示意，用来还原插件在飞书里的位置和尺寸；要确认的是侧边栏里的插件界面。

## 怎么查

```bash
bash docs/sdd/moge-suite/tools/check.sh              # 七项全跑，带截图，约 1 分半；退出码 0 才算过
bash docs/sdd/moge-suite/tools/check.sh --no-shots   # 改动途中的快速检查，不截图，只跑前五项
```

| 项 | 查什么 |
|---|---|
| 脚本语法与类名引用 | 公共脚本、体检脚本、各页内联脚本能否解析；页面用到的类名，在它自己加载的样式表里都有定义（改过这个脚本后跑 `python3 -I tools/check-syntax.py --self-test`） |
| 图标 | 页面里没有内联图标；引用的图标都在雪碧图里；雪碧图里没有多余的符号 |
| 对比度 | 令牌的文字与背景组合，在浅色、深色下都不低于 4.5:1 |
| 三语词典 | 页面文字都有英日译文；重新生成 `design/copy.json` |
| 页面体检 | 24 页 × 360px / 410px × 浅色 / 深色 × 中 / 英 / 日，另含 55 个带参数的状态（平时收起的折叠区、二级页、出错与停止等各种形态也在这里）。查横向溢出、文字裁切（含「界面自己的标题不许被截成省略号」，按词典判断，用户数据的标题除外）、底栏、顶栏、内链、漏译、控制台报错，以及每页的交互（向导翻页、弹窗、破坏性确认、数字联动、三语切换后句子仍然对得上）。同时生成 `design/shots/` 下的截图和 `check-report.md` |
| 文字版 | 重新导出 `design/outline.md`。只导出，不做判断 |
| 设计文件夹 | design-flow 的 pack 检查：页面齐不齐、每页两张截图、状态、有没有写死颜色（页面与公共样式表都查）、变量、DESIGN.md |

页面体检用无头浏览器，需要本机预览服务，没启动时会自动拉起。最新一次的结果、查出了什么、还留着什么，见 [self-check-20261215.md](self-check-20261215.md)。

## 目录

```
spec.md                   规格指针：PRD 的入口和首屏输入的摘录
self-check-20261215.md    自查记录
design/
  pages/                  24 个页面，首页是 index.html；文件名带 -- 的是同一页的另一个状态
  tokens.css              令牌：颜色、字体、字号、间距、控件尺寸、圆角
  base.css form.css home.css   公共样式：骨架与基础组件、表单与报告类组件、首屏
  proto.js                原型交互：主题、三语、菜单、弹窗、轻提示；几处每个页面都要用的界面也只在这里写一份（选数据表、本机配置的导入 / 导出弹窗），页面里只放一个触发按钮
  DESIGN.md               设计规范，从页面里提炼
  states.md               各页有哪些状态，哪些状态不会出现及理由
  brief.md                设计简报与首页定稿日期
  copy.json               三语词典（生成物，不要手改）
  outline.md              文字版：每个页面状态看得见的文字与控件，按层次排（生成物，不要手改；给不方便开浏览器的人通读）
  i18n/                   译文源文件和翻译规则 TRANSLATE.md
  assets/                 icons.svg 图标雪碧图，以及来源说明
  shots/                  每页六张截图（390、1440、360、360 深色、360 英文、360 日文）与体检报告；页面太高的（超过整页截图约 2000px 的上限，目前是两个参数页）另有 1:1 的分段截图 <名字>-part1.png、-part2.png……，原文件名那一张是等比缩小的整页总览
tools/
  preview.sh serve.py     本机预览服务
  lark-host.html          模拟的飞书侧边栏外壳
  check.sh                总检查
  check-syntax.py build-icons.py check-contrast.py build-copy.py check-prototype.py   各项检查与生成脚本
  dump-outline.py         导出文字版
  checks/dom-checks.js    体检时注入页面执行的脚本
  checks/dump-outline.js  导出文字版时注入页面执行的脚本
```

## 页面（24 个）

| 线 | 页面 | 内容 |
|---|---|---|
| 共用 | index.html | 合并线首次打开：选择合并方式 |
| 共用 | index--empty.html | 空状态：没有数据表、无编辑权限、表是空的、上次执行意外中断 |
| 合并 | merge-once.html | 一次性合并向导：选数据、配规则、预览、执行四步 |
| 合并 | merge-once--loading.html | 合并执行中：两段进度 |
| 合并 | merge-once--error.html | 预检没有通过：阻断项、提醒项和修法 |
| 合并 | merge-params.html | 定时合并：生成自动化参数 |
| 合并 | merge-report.html | 合并的执行报告 |
| 合并 | migrate.html | 从原版迁移 |
| 共用 | runs.html | 最近的执行：进度与终止 |
| 共用 | runs--first.html | 第一次查看：验证授权码、创建任务管理凭据 |
| 共用 | runs--multi.html | 任务管理凭据：多枚并存与一键重置 |
| 共用 | runs--expired.html | 授权失效，等待刷新 |
| 共用 | runs--offline.html | 断网 |
| 拆分 | split-rows.html | 拆分线首次打开：选择拆分方式 |
| 拆分 | split-config.html | 拆分一次向导：选数据、配规则、预览、执行四步 |
| 拆分 | split-preview.html | 拆分前预览 |
| 拆分 | split-preview--error.html | 预览里的预检问题 |
| 拆分 | split-preview--blocked.html | 组合数超限，拦截 |
| 拆分 | split-preview--legacy.html | 老用户首跑确认 |
| 拆分 | split-preview--d4.html | 按值分表的预览 |
| 拆分 | split-d4.html | 按值分表：配规则（分发到已有表 / 自动建表，值与表的配对，是否删除原始记录） |
| 拆分 | split-exec.html | 拆分执行中 |
| 拆分 | split-report.html | 拆分的执行报告 |
| 拆分 | split-params.html | 自动化拆分：生成参数 |

每个页面的顶部菜单里都有三个固定入口（使用指引、加入支持群、更新日志与已知问题）和本机配置的导入、导出；导入、导出弹窗由 `design/proto.js` 生成，不在各页里重复写。破坏性确认弹窗在各自的流程页里。

同一件事在几个页面里都出现时，说法和数字要一致，例如拆分一次「订单明细」的 184 = 126 条待拆 + 58 条跳过、新增 312 行、开启删除后删 127 条，在配规则页、预览页、执行页、报告页、自动化参数页是同一组数；合并一次「门店日报 → 全国汇总总表」的 2,150 = 1,612 + 534 + 4（停止在第 8 批后是 1,600 = 1,333 + 265 + 2 + 0，意外中断是 1,210 = 984 + 224 + 2 + 0），定时合并（两张目标表、6,800 行）是 5,912 + 880 + 5 + 3，在向导的预览和摘要、执行页、报告页、「最近的执行」里是同一组数。改其中一处要连着改其余几处和 `tools/checks/dom-checks.js` 里的断言。向导里预览的数字跟着第 2 步的规则变（开着去重 1,612 + 534 + 4；没开去重 1,612 + 538；每次都新增 2,150），这段联动写在页面脚本里，改规则时一起改。

## 改页面、加文字时

1. 页面只写中文。颜色、字号、间距一律写 `var(--…)`，新数值先加进 `tokens.css`。
2. 图标写成 `<svg class="ico" aria-hidden="true"><use href="../assets/icons.svg#名字"/></svg>`，不加内联图标。要新图标时改 `tools/build-icons.py` 重新生成雪碧图，来源见 `design/assets/README.md`。
3. 新写的中文句子要补译文，否则总检查的第四项不过。把译文写进一个文件（每行：中文原文‖English‖日本語），运行 `python3 -I tools/build-copy.py design --merge <文件>`。翻译规则和术语表见 [design/i18n/TRANSLATE.md](design/i18n/TRANSLATE.md)。
4. 改完运行 `bash tools/check.sh`。英日文比中文长，360px 下放不下时优先改用更短的译文，不缩小字号。
5. 样式只写一份：页面要链接 `../form.css`，页面专用的样式写在页内的 `<style>` 里，不在页内重复公共样式表已有的规则。类名只用来配样式，脚本找元素、标记状态用 `data-*` 属性。
6. 平时看不到的内容（默认折叠的区块、点进去才有的二级页、带网址参数才出现的状态）不在截图里，版面检查也看不到。新加这类内容时给它一个网址参数，登记到 `tools/check-prototype.py` 的 `VARIANTS`，并在 `tools/checks/dom-checks.js` 里写上它的检查。
7. 脚本里给页面用的句子写成整句（几种情况各写一句字面量），不要用加号拼接：译文是按整句替换的，拼出来的句子对不上词典。数字会变的句子在 `design/i18n/patterns.tsv` 里补一条模板。
8. 公共脚本 `design/proto.js` 里的界面文字同样要补译文（抽取时会连同各页的内联脚本一起收）。脚本里只是样例数据的中文字符串（例如导出配置的 JSON 样例）不是界面文字，用 `/* i18n-off */` 和 `/* i18n-on */` 两个注释把它夹起来，抽取时跳过。
9. 几个页面共用的界面（弹窗、选表列表）只写进 `design/proto.js` 一份，页面里只放触发它的按钮或容器，不要在各页重复写。
10. 列表行的标题如果是界面自己的话（不是表名、字段名这类用户数据），列表容器加 `listBox--wrap`，标题放不下就换行；不加的话标题会截成省略号，英日文下多半会被体检拦下。
11. 带「点击后提示」（`data-tip`）的按钮默认置灰时，再加一个 `data-tip-disabled`，写明现在为什么不能点：公共脚本在按钮置灰时只提示这一句，不提示「已复制…」那种点了才成立的话。
12. 体检脚本报语法错误时，`tools/check-syntax.py` 会给出块内行号、错误消息和出错的那一行源码；报「体检脚本没有返回结果」先跑它。
13. 带「点击后提示」（`data-tip`）的按钮，点了之后公共脚本会在按钮自己的处理函数之后再弹一次 `data-tip` 里的那句话，把处理函数里弹的轻提示盖掉。处理函数里想让用户看到的话（例如导入旧参数时「同步删除没有带回」的原因），写进 `data-tip`，不要另外调 `mogeToast`。
14. 新登记一个带参数的状态之后，通用的交互检查默认还是从页面的默认状态出发。这个状态和默认不同时，在 `tools/checks/dom-checks.js` 里先验一句它自己的样子，再切回默认状态往下查。
15. 平时收起的状态要看外观时，用页面自己的网址参数打开（例如合并向导的超限拦截是 `?step=3&pm=blocked`），不要用脚本把收起的区块直接显示出来：那样会绕过页面的联动（底部的按钮该置灰的没置灰）。
