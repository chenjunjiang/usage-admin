# -*- coding: utf-8 -*-
"""PRD 结构自检：只查机械性的结构问题，不查内容对不对。

用法：
    python3 -I scripts/check_prd_structure.py PRD.md        检查，有问题时退出码 1
    python3 -I scripts/check_prd_structure.py --self-test   用内置的小样例检查这个脚本自己

查出即算问题（退出码 1）的六类：
  1. 表格某一行的单元格数与表头不一致（含分隔行）；
  2. 孤立表头：表头和分隔行之后没有数据行，紧跟着就是正文或空行。表格被一句话隔断时会这样，
     第三轮评审就是这样发现第 13 节的表格断了，此前的人工自检没查出来；
  3. 没有表头的表格行：以竖线开头的连续几行，前面却没有「表头 + 分隔行」；
  4. 代码围栏不成对；
  5. 正文引用的 Q 编号，在「待确认事项」一节里没有定义；mermaid 图里连线用到的节点没有定义；
  6. 若文档包含「M0 可行性验证清单」一节：引用的 M0-XX 编号未在清单定义，或生效正文（第 1 节起）
     出现未挂号的裸「M0」（不在里程碑名称/时间语境里的「M0 验证/实测/核实」等，防第四轮评审发现的
     正文承诺漏出 M0 清单再次发生）。

     找「待确认事项」和「M0 可行性验证清单」认的是标题文字，与章节编号无关。

只提示、不算问题的三类：待确认事项里定义了、正文却没有引用的 Q 编号；M0 清单里定义了、正文却没有引用的 M0 编号；mermaid 里定义了却没有连线经过的节点。

只用标准库。表格和围栏的认法按 GitHub 风格 Markdown 的通行规则，单元格里的竖线要写成 ``\\|`` 才不算分隔符。
"""
import re
import sys

FENCE_RE = re.compile(r"^\s*(`{3,}|~{3,})(.*)$")
Q_SECTION_TITLE = "待确认事项"  # 按标题文字找这一节，章节编号变了也不受影响
Q_DEF_RE = re.compile(r"^\|\s*Q(\d+)\s*\|")
Q_REF_RE = re.compile(r"\bQ(\d+)\b")
M0_SECTION_TITLE = "M0 可行性验证清单"
M0_DEF_RE = re.compile(r"^\|\s*\*{0,2}(M0-\d{2})\*{0,2}\s*\|")
M0_REF_RE = re.compile(r"(?<![A-Za-z0-9_-])(M0-\d{2})(?![A-Za-z0-9_-])")
BARE_M0_RE = re.compile(r"(?<![A-Za-z0-9_-])M0(?!-\d{2}|\.[58])(?![A-Za-z0-9_])")
# 生效正文中允许出现裸「M0」的里程碑名称或时间语境（其余裸 M0 一律视为漏挂号）
BARE_M0_AFTER_OK = re.compile(
    r"^\s*(?:之前|之后|前后|前|结束前|可行性验证|不定稿|（§14\.1|（可行性验证)"
)
BARE_M0_BEFORE_OK = re.compile(r"(?:进入|进|\|)\s*$")
MERMAID_HEAD_RE = re.compile(r"^\s*(flowchart|graph)\b")
MERMAID_SUBGRAPH_RE = re.compile(r"^\s*subgraph\s+([A-Za-z_]\w*)")
MERMAID_EDGE_RE = re.compile(
    r"^\s*([A-Za-z_]\w*)\s*(?:[.\-=]*>{1,3}|-{3,})\s*(?:\|[^|]*\|)?\s*([A-Za-z_]\w*)\s*$"
)
MERMAID_NODE_RE = re.compile(r"^\s*([A-Za-z_]\w*)\s*[\[\(\{>]")
MERMAID_SKIP_RE = re.compile(r"^\s*(end|direction|style|classDef|class|linkStyle|click)\b")


class Report(object):
    """收集问题（算失败）和提示（不算失败）。"""

    def __init__(self):
        self.problems = []
        self.notes = []

    def problem(self, kind, line_no, detail):
        self.problems.append((line_no, kind, detail))

    def note(self, kind, line_no, detail):
        self.notes.append((line_no, kind, detail))


def split_fences(lines, report):
    """标出哪些行在代码围栏里。返回一个与 lines 等长的布尔列表。"""
    in_fence = [False] * len(lines)
    i, n = 0, len(lines)
    while i < n:
        m = FENCE_RE.match(lines[i])
        if not m:
            i += 1
            continue
        mark, width = m.group(1)[0], len(m.group(1))
        j = i + 1
        while j < n:
            mm = FENCE_RE.match(lines[j])
            if mm and mm.group(1)[0] == mark and len(mm.group(1)) >= width and not mm.group(2).strip():
                break
            j += 1
        if j >= n:
            report.problem("代码围栏没有闭合", i + 1, lines[i].strip()[:60])
            j = n - 1
        for k in range(i, j + 1):
            in_fence[k] = True
        i = j + 1
    return in_fence


def split_cells(line):
    """按没有转义的竖线切出单元格。行首行尾的竖线不算分隔符。"""
    s = line.strip()
    if s.startswith("|"):
        s = s[1:]
    if s.endswith("|") and not s.endswith("\\|"):
        s = s[:-1]
    return [p.strip() for p in re.split(r"(?<!\\)\|", s)]


def is_separator(line):
    cells = split_cells(line)
    return bool(cells) and all(re.match(r"^:?-{3,}:?$", c) for c in cells)


def is_table_row(line):
    return line.lstrip().startswith("|")


def check_tables(lines, in_fence, report):
    n, i = len(lines), 0
    while i < n:
        if in_fence[i] or not is_table_row(lines[i]):
            i += 1
            continue
        j = i
        while j < n and not in_fence[j] and is_table_row(lines[j]):
            j += 1
        head = split_cells(lines[i])
        if j - i >= 2 and is_separator(lines[i + 1]):
            sep = split_cells(lines[i + 1])
            if len(sep) != len(head):
                report.problem("分隔行的单元格数与表头不一致", i + 2,
                               "表头 %d 个，分隔行 %d 个" % (len(head), len(sep)))
            if j - i == 2:
                report.problem("孤立表头（表头和分隔行之后没有数据行）", i + 1, lines[i].strip()[:60])
            for k in range(i + 2, j):
                cnt = len(split_cells(lines[k]))
                if cnt != len(head):
                    report.problem("表格单元格数与表头不一致", k + 1,
                                   "这一行 %d 个，表头 %d 个：%s" % (cnt, len(head), lines[k].strip()[:50]))
        else:
            report.problem("没有表头的表格行（缺「表头 + 分隔行」，或者被空行、正文隔断）", i + 1,
                           lines[i].strip()[:60])
            for k in range(i + 1, j):
                cnt, first = len(split_cells(lines[k])), len(head)
                if cnt != first:
                    report.problem("表格单元格数与这一段的第一行不一致", k + 1,
                                   "这一行 %d 个，第一行 %d 个：%s" % (cnt, first, lines[k].strip()[:50]))
        i = j


def section_bounds(lines, title):
    """返回标题里含 title 的第一个二级标题那一节的行号范围 [s, e)。找不到时返回 None。"""
    s = next((k for k, l in enumerate(lines) if l.startswith("## ") and title in l), None)
    if s is None:
        return None
    e = next((k for k in range(s + 1, len(lines)) if lines[k].startswith("## ")), len(lines))
    return s, e


def check_q_refs(lines, in_fence, report):
    bounds = section_bounds(lines, Q_SECTION_TITLE)
    if bounds is None:
        report.problem("找不到「%s」一节（二级标题里应含这几个字）" % Q_SECTION_TITLE, 0, "")
        return
    s, e = bounds
    defined = {}
    for k in range(s, e):
        if in_fence[k]:
            continue
        m = Q_DEF_RE.match(lines[k])
        if m:
            defined.setdefault(int(m.group(1)), k + 1)
    refs = {}
    for k, line in enumerate(lines):
        if in_fence[k] or s <= k < e:
            continue
        for m in Q_REF_RE.finditer(line):
            refs.setdefault(int(m.group(1)), k + 1)
    for q in sorted(refs):
        if q not in defined:
            report.problem("正文引用的 Q 编号在待确认事项里没有定义", refs[q], "Q%d" % q)
    for q in sorted(defined):
        if q not in refs:
            report.note("待确认事项里定义了，正文没有引用", defined[q], "Q%d" % q)


def check_mermaid(lines, in_fence, report):
    """逐张检查 mermaid 图：连线两端必须是定义过的节点。"""
    n, i = len(lines), 0
    while i < n:
        m = FENCE_RE.match(lines[i])
        if not m or m.group(2).strip() != "mermaid":
            i += 1
            continue
        j = i + 1
        while j < n and in_fence[j]:
            j += 1
        nodes, edges = {}, []
        for k in range(i + 1, j):
            line = lines[k]
            if MERMAID_HEAD_RE.match(line) or MERMAID_SKIP_RE.match(line):
                continue
            mg = MERMAID_SUBGRAPH_RE.match(line)
            if mg:
                nodes.setdefault(mg.group(1), k + 1)
                continue
            me = MERMAID_EDGE_RE.match(line)
            if me:
                edges.append((me.group(1), me.group(2), k + 1))
                continue
            mn = MERMAID_NODE_RE.match(line)
            if mn:
                nodes.setdefault(mn.group(1), k + 1)
        used = set()
        for src, dst, k in edges:
            for end in (src, dst):
                used.add(end)
                if end not in nodes:
                    report.problem("mermaid 连线用到了没有定义的节点", k, "%s → %s 里的 %s" % (src, dst, end))
        subgraphs = set()
        for k in range(i + 1, j):
            mg = MERMAID_SUBGRAPH_RE.match(lines[k])
            if mg:
                subgraphs.add(mg.group(1))
        for name, k in sorted(nodes.items()):
            if name not in used and name not in subgraphs:
                report.note("mermaid 节点定义了，却没有连线经过", k, name)
        i = j


def check_m0_refs(lines, in_fence, report):
    """若文档含「M0 可行性验证清单」一节，核对 M0-XX 定义与引用，并拦截生效正文里的裸 M0。"""
    s = next(
        (k for k, l in enumerate(lines)
         if not in_fence[k] and re.match(r"^#{2,3}\s+.*" + re.escape(M0_SECTION_TITLE), l)),
        None,
    )
    if s is None:
        return
    # 清单区间：从标题起，到下一个二级/三级标题或表后的非表正文段之前
    defined = {}
    last_def = s
    k = s + 1
    while k < len(lines):
        if not in_fence[k] and re.match(r"^#{2,3}\s+", lines[k]):
            break
        if not in_fence[k]:
            m = M0_DEF_RE.match(lines[k])
            if m:
                defined.setdefault(m.group(1), k + 1)
                last_def = k
        k += 1
    list_end = last_def + 1
    if not defined:
        report.problem("「%s」一节里没有找到任何 M0-XX 定义行" % M0_SECTION_TITLE, s + 1, "")
        return
    # 1. 全文（排除围栏与清单定义区间）引用的 M0-XX 必须在清单里定义
    refs = {}
    body_start = next((idx for idx, l in enumerate(lines) if l.startswith("## 1.")), 0)
    for idx, line in enumerate(lines):
        if in_fence[idx] or s <= idx < list_end:
            continue
        for m in M0_REF_RE.finditer(line):
            code = m.group(1)
            if code not in defined:
                report.problem("正文引用的 M0 编号在清单里没有定义", idx + 1, code)
            elif idx >= body_start:
                refs.setdefault(code, idx + 1)
    for code in sorted(defined):
        if code not in refs:
            report.note("M0 清单里定义了，生效正文没有引用", defined[code], code)
    # 2. 生效正文（第 1 节起，排除清单区间与围栏）不得出现未挂号的裸 M0
    for idx in range(body_start, len(lines)):
        if in_fence[idx] or s <= idx < list_end:
            continue
        line = lines[idx]
        for m in BARE_M0_RE.finditer(line):
            before = line[:m.start()]
            after = line[m.end():]
            if BARE_M0_BEFORE_OK.search(before) or BARE_M0_AFTER_OK.search(after):
                continue
            ctx = line[max(0, m.start() - 12):min(len(line), m.end() + 16)].strip()
            report.problem("生效正文出现未挂号的裸 M0（交给 M0 验证的事项须写 M0-XX 并列入清单）",
                           idx + 1, ctx)


def check_text(text, label="输入"):
    lines = text.split("\n")
    report = Report()
    in_fence = split_fences(lines, report)
    check_tables(lines, in_fence, report)
    check_q_refs(lines, in_fence, report)
    check_m0_refs(lines, in_fence, report)
    check_mermaid(lines, in_fence, report)
    return report


def print_report(report, label):
    for line_no, kind, detail in sorted(report.problems):
        print("%s:%d: [问题] %s%s" % (label, line_no, kind, ("：" + detail) if detail else ""))
    for line_no, kind, detail in sorted(report.notes):
        print("%s:%d: [提示] %s%s" % (label, line_no, kind, ("：" + detail) if detail else ""))
    print("结构自检：%d 处问题，%d 条提示" % (len(report.problems), len(report.notes)))
    return 1 if report.problems else 0


def self_test():
    """每一类问题一个最小样例，再加两个不该报问题的样例。任何一项不符合预期，自检即失败。"""
    q_head = "## 16. 待确认事项\n\n| # | 事项 |\n|---|---|\n| Q1 | 已有的事项 |\n\n"
    good_table = "| # | 甲 | 乙 |\n|---|---|---|\n| 1 | a | b |\n"
    cases = [
        ("正常的表格不报问题", good_table + q_head, []),
        ("单元格里的转义竖线不当作分隔符", "| # | 表达式 |\n|---|---|\n| 1 | `a \\| b` |\n" + q_head, []),
        ("单元格数与表头不一致", "| # | 甲 | 乙 |\n|---|---|---|\n| 1 | a |\n" + q_head,
         ["表格单元格数与表头不一致"]),
        ("孤立表头和被隔断的表格行",
         "## 13. 假设\n\n| # | 假设 |\n|---|---|\n一句话插在中间。\n\n| H1 | 甲 |\n| H2 | 乙 |\n\n" + q_head,
         ["孤立表头（表头和分隔行之后没有数据行）",
          "没有表头的表格行（缺「表头 + 分隔行」，或者被空行、正文隔断）"]),
        ("代码围栏没有闭合", "```\n没有闭合\n" + q_head, ["代码围栏没有闭合"]),
        ("引用了没有定义的 Q 编号", "正文引用 Q2。\n\n" + q_head, ["正文引用的 Q 编号在待确认事项里没有定义"]),
        ("mermaid 连线用到没有定义的节点",
         "```mermaid\nflowchart LR\n  A[\"甲\"]\n  A --> B\n```\n\n" + q_head,
         ["mermaid 连线用到了没有定义的节点"]),
        ("围栏里的竖线行不当成表格", "```\n| 不是 | 表格 |\n```\n\n" + q_head, []),
    ]
    failed = 0
    for name, text, expected_kinds in cases:
        report = check_text(text)
        got = [kind for _, kind, _ in report.problems]
        ok = got == expected_kinds
        print("%s %s" % ("通过" if ok else "失败", name))
        if not ok:
            failed += 1
            print("   应报：%s" % expected_kinds)
            print("   实报：%s" % got)
    # 提示类：定义了没引用的 Q 编号、没有连线经过的节点
    report = check_text("正文引用 Q1。\n\n" + q_head.replace("| Q1 | 已有的事项 |", "| Q1 | 甲 |\n| Q2 | 乙 |")
                        + "```mermaid\nflowchart LR\n  A[\"甲\"]\n  B[\"乙\"]\n  A --> B\n  C[\"丙\"]\n```\n")
    notes = [kind for _, kind, _ in report.notes]
    want = sorted(["待确认事项里定义了，正文没有引用", "mermaid 节点定义了，却没有连线经过"])
    ok = not report.problems and sorted(notes) == want
    print("%s 提示类各出现一次，且不算问题" % ("通过" if ok else "失败"))
    if not ok:
        failed += 1
        print("   实报：%s；问题：%s" % (notes, report.problems))
    # 把 v2.4 的真实断表形态原样放进去，确认能查出来
    broken = ("| # | 假设 | 怎么验证 | 证伪信号 |\n|---|---|---|---|\n阈值是起草方给的初始值，项目方可调。\n\n"
              "| H1 | 存量用户愿意迁移 | 上线 30 天的迁移账号数 | 少于 10 个 |\n")
    report = check_text(broken + q_head)
    ok = sorted(kind for _, kind, _ in report.problems) == sorted(
        ["孤立表头（表头和分隔行之后没有数据行）", "没有表头的表格行（缺「表头 + 分隔行」，或者被空行、正文隔断）"])
    print("%s 第三轮评审发现的断表形态能查出来" % ("通过" if ok else "失败"))
    if not ok:
        failed += 1
    # M0 清单与裸 M0 拦截自检（v2.7 新增）
    m0_sec = (
        "## 1. 定位\n\n正文引用 M0-01，并在 M0 结束前完成，进入 M0 之前做 M-1。\n\n"
        "### 14.1 M0 可行性验证清单\n\n"
        "| 编号 | 内容 |\n|---|---|\n| **M0-01** | 验证项一 |\n| **M0-02** | 验证项二 |\n\n"
        + q_head
    )
    m0_cases = [
        ("带 M0 清单且只用合法时间语境不报问题", m0_sec, []),
        ("引用未定义的 M0 编号", m0_sec.replace("M0-01", "M0-99", 1), ["正文引用的 M0 编号在清单里没有定义"]),
        ("生效正文出现未挂号的裸 M0", m0_sec.replace("M0-01", "在 M0 核实", 1),
         ["生效正文出现未挂号的裸 M0（交给 M0 验证的事项须写 M0-XX 并列入清单）"]),
    ]
    for name, text, expected_kinds in m0_cases:
        report = check_text(text)
        got = [kind for _, kind, _ in report.problems]
        ok = got == expected_kinds
        print("%s %s" % ("通过" if ok else "失败", name))
        if not ok:
            failed += 1
            print("   应报：%s" % expected_kinds)
            print("   实报：%s" % got)
    # 定义了未引用的 M0-02 记提示不算问题
    report = check_text(m0_sec)
    ok = not report.problems and any(k == "M0 清单里定义了，生效正文没有引用" and d == "M0-02"
                                     for _, k, d in report.notes)
    print("%s 未引用的 M0 编号记为提示、不算问题" % ("通过" if ok else "失败"))
    if not ok:
        failed += 1
        print("   实报提示：%s；问题：%s" % (report.notes, report.problems))
    print("自检：%d 项里 %d 项失败" % (len(cases) + 2 + len(m0_cases) + 1, failed))
    return 1 if failed else 0


def main(argv):
    if len(argv) == 2 and argv[1] == "--self-test":
        return self_test()
    if len(argv) != 2:
        sys.stderr.write(__doc__)
        return 2
    path = argv[1]
    text = open(path, encoding="utf-8").read()
    return print_report(check_text(text, path), path)


if __name__ == "__main__":
    sys.exit(main(sys.argv))
