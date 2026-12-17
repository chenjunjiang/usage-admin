#!/usr/bin/env bash
# 原型签退前的一道总检查：七项依次跑，任何一项不过就停，退出码非 0。
#
#   1. 脚本语法与类名引用   公共脚本、体检脚本、各页内联脚本能解析；页面用到的类名在本页加载的样式表里都有定义
#   2. 图标            页面里没有内联图标，引用的名字都在雪碧图里
#   3. 对比度          令牌的文字与背景组合在浅色、深色下都达标
#   4. 三语词典        页面文字都有英日译文，并重新生成 copy.json
#   5. 页面体检        24 个页面 × 两种宽度 × 两种主题 × 三种语言，另含交互与各状态参数；带参数 --no-shots 不截图
#   6. 文字版          重新导出 design/outline.md（每个页面状态的文字与控件）
#   7. 设计文件夹      design-flow 的 pack 检查：页面、每页两张截图、状态、写死颜色（页面与公共样式表）、变量、DESIGN.md
#
# 用法：bash tools/check.sh              七项全跑（签退前用这一条）
#       bash tools/check.sh --no-shots   不截图，只跑前五项
#       bash tools/check.sh --pages a.html b.html   只体检指定页面，只跑前五项
#       第六、七项是完整运行才做的事：一个跟着页面重新导出，一个要有每页的两张截图。
# 预览服务没启动时会通过 tools/preview.sh 拉起。
set -euo pipefail
cd "$(dirname "$0")/.."

echo "① 脚本语法与类名引用"
python3 -I tools/check-syntax.py .
echo "② 图标"
python3 -I tools/build-icons.py - . --check
echo "③ 对比度"
python3 -I tools/check-contrast.py design/tokens.css
echo "④ 三语词典"
python3 -I tools/build-copy.py design | tail -n 1
echo "⑤ 页面体检"
python3 -I tools/check-prototype.py "$@"

if [ "$#" -eq 0 ]; then
  echo "⑥ 文字版"
  python3 -I tools/dump-outline.py
  echo "⑦ 设计文件夹"
  node "$HOME/.claude/skills/design-flow/scripts/check-design.mjs" pack design
fi
