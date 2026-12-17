# -*- coding: utf-8 -*-
"""给原型的跨模型独立评审搭一个自包含的只读工作区。

用法：
    python3 -I scripts/review/build_prototype_review_workspace.py --workspace /tmp/moge-review-proto-r1

和 build_review_workspace.py（评 PRD 用的）是同一个做法，材料换成了原型的：
  1. 原型文字版 design/outline.md（24 个页面和 16 个带参数状态渲染后的文字与控件，由 tools/dump-outline.py 导出）；
  2. 设计规范 DESIGN.md、状态清单 states.md；
  3. PRD 摘录：第 4、5、6、7 节整节，加上第 14 节里提到 M0.5 的行。逐行带上 PRD 行号，评审方引用的行号和仓库里的一致；
  4. 按需查阅的事实材料：竞品实测与原版复测报告、两份原版手册、M0 可行性验证报告；
  5. 工作区用的 AGENTS.md（只读边界、阅读顺序、文件清单）。

不放页面源码、样式和脚本：文字版已经把页面上看得见的内容按结构导出来了，源码又长又贵。
不放截图和三语词典。只拷贝、只摘录，不改任何内容；不放任何凭据。
最后打印每个文件的 sha256，评审结束后比对，证明评审方没有改动任何文件。
"""
import argparse
import hashlib
import os
import re
import shutil
import sys

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
SUITE = os.path.join(REPO, "docs", "sdd", "moge-suite")
# PRD 里与原型直接相关的节：(节标题的起始文字, [节号…])；节号对应 PRD 里的「## N. 」
PRD_SECTIONS = [4, 5, 6, 7]
PRD_PICK = {14: re.compile(r"M0\.5")}   # 只摘含关键字的行
COPIES = [
    ("docs/sdd/moge-suite/design/outline.md", "outline.md"),
    ("docs/sdd/moge-suite/design/DESIGN.md", "design/DESIGN.md"),
    ("docs/sdd/moge-suite/design/states.md", "design/states.md"),
    ("docs/m1-market-and-retest-20261214.md", None),
    ("docs/m0/m0-feasibility-report-20261214.md", None),
    ("docs/manual-merge-plugin.txt", None),
    ("docs/manual-split-rows.txt", None),
]


def sha256_file(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def prd_excerpt(path):
    """按「## N. 」切出各节，带行号输出选中的节。"""
    lines = open(path, encoding="utf-8").read().split("\n")
    heads = [(i, int(m.group(1))) for i, l in enumerate(lines) for m in [re.match(r"^## (\d+)\. ", l)] if m]
    out = ["# PRD 摘录（逐行对应仓库里的 PRD.md，行首数字是 PRD 行号）", "",
           "只摘了与原型直接相关的几节。表格式Markdown 在这里当纯文本看。引用时写「PRD 第 N 行」。", ""]
    for k, (start, no) in enumerate(heads):
        end = heads[k + 1][0] if k + 1 < len(heads) else len(lines)
        if no not in PRD_SECTIONS and no not in PRD_PICK:
            continue
        out += ["", "=" * 8, lines[start].strip() + "（PRD 第 %d–%d 行）" % (start + 1, end), "=" * 8]
        if no in PRD_SECTIONS:
            for i in range(start, end):
                out.append("%d|%s" % (i + 1, lines[i]))
        else:
            hit = [i for i in range(start, end) if PRD_PICK[no].search(lines[i])]
            if hit:
                out += ["（本节只摘含「%s」的行）" % PRD_PICK[no].pattern, ""] + ["%d|%s" % (i + 1, lines[i]) for i in hit]
    return "\n".join(out) + "\n", len(out)


AGENTS = """# 本工作区的规则（评审方必读）

你是在一个**只读**的自包含工作区里做评审。工作区在临时目录下，与任何代码仓库无关。

## 边界

- 只读。不创建、不修改、不删除任何文件。
- 不要运行任何终端命令。本会话没有放行终端命令，调用都会被拒。**工具调用被拒就跳过，在报告末尾注明你没能读到什么，不要换方式重试。**
- 只读本工作区根目录以内的文件，不要去读上级目录或工作区以外的任何路径。
- 你不能联网。工作区里的文件是你唯一的信息来源。

## 阅读顺序

按这个顺序读，必读的三个要从头读到尾，不要搜索、不要跳读：

1. `outline.md`（必读）：原型的文字版。24 个页面和 16 个带参数的状态，渲染后看得见的文字与控件按层次排。约 2500 行，请分段读完。
2. `prd-excerpts.md`（必读）：需求规格 PRD 的摘录，行首数字是 PRD 行号。
3. `design/DESIGN.md`、`design/states.md`（必读）：设计规范，以及每个页面有哪些状态。
4. `docs/` 下的材料（按需）：只在核对某个具体说法时去查。

## 文件清单

- `outline.md`：原型文字版。页面文件名带 `--` 的是同一页的另一个状态；`?参数` 是带参数才看得到的状态。`〔〕` 里是控件的当前状态，「↳ 平时不显示」下面是收起的弹窗、菜单。「原型演示」「演示」字样的控件只用于演示，不是产品界面。
- `prd-excerpts.md`：PRD 第 4 节用户旅程、第 5 节功能清单与优先级（含决策记录、统一能力、D-1 到 D-6）、第 6 节权限与执行身份、第 7 节异常处理，以及第 14 节里提到 M0.5 的行。
- `design/DESIGN.md`：设计规范，从页面里提炼；`design/states.md`：状态清单。
- `docs/m1-market-and-retest-20261214.md`：M-1 市场扫描、直接竞品「多表合并助手」的实测、原版 5 个插件的复测。
- `docs/m0/m0-feasibility-report-20261214.md`：M0 可行性验证报告（23 项），页面上的部分说法出自这里。
- `docs/manual-merge-plugin.txt`、`docs/manual-split-rows.txt`：原版插件的手册全文。页面上的参数键名、字段规则以它为准。
- `AGENTS.md`：本文件。

## 关于材料

- 被评审的是原型，不是 PRD。PRD 已定稿；页面与 PRD 不一致时，以 PRD 为准，不一致本身算一条发现。
- 你看不到截图和页面源码。外观、配色、版面不评。
- 原型只写中文；英日文由词典切换，词典没有放进来。
- `outline.md` 里的示例数据（门店日报、订单明细）是编的，只看各页之间对不对得上。
"""


def main():
    ap = argparse.ArgumentParser(description="给原型的跨模型独立评审搭一个自包含的只读工作区")
    ap.add_argument("--workspace", required=True, help="工作区目录，必须不存在或为空")
    args = ap.parse_args()

    ws = os.path.abspath(args.workspace)
    if os.path.exists(ws) and os.listdir(ws):
        sys.exit("工作区 %s 已存在且不是空目录，拒绝覆盖" % ws)
    if os.path.realpath(ws).startswith(os.path.realpath(REPO) + os.sep):
        sys.exit("工作区不能建在仓库里面")
    os.makedirs(ws)
    for rel, target in COPIES:
        src = os.path.join(REPO, rel)
        dst = os.path.join(ws, target or rel)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copyfile(src, dst)
    text, n = prd_excerpt(os.path.join(REPO, "PRD.md"))
    open(os.path.join(ws, "prd-excerpts.md"), "w", encoding="utf-8").write(text)
    open(os.path.join(ws, "AGENTS.md"), "w", encoding="utf-8").write(AGENTS)

    total = 0
    files = 0
    for root, _dirs, fs in sorted(os.walk(ws)):
        for f in sorted(fs):
            p = os.path.join(root, f)
            size = os.path.getsize(p)
            total += size
            files += 1
            print("%s  %7d  %s" % (sha256_file(p)[:16], size, os.path.relpath(p, ws)))
    print("工作区：%s；文件 %d 个，共 %d 字节；PRD 摘录 %d 行" % (ws, files, total, n))


if __name__ == "__main__":
    main()
