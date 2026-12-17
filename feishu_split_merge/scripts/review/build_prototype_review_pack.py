# -*- coding: utf-8 -*-
"""给原型的单次调用评审搭一份**精简的**材料包（第二轮起用）。

第一轮把整份文字版（24 个页面和带参数的状态）放进一条消息，网关把后半截截掉了。原因是带参数的状态把整页内容
又重复了一遍，merge-params.html 一个页面就占了 80 KB。这一版做三件事，让一条消息装得下一轮评审要看的范围：

  1. 只放指定的页面（--pages，可以用通配符）；
  2. 带参数的状态只列「与默认状态不同的行」：新增或变化的行照录，不再显示的行超过 30 行时只报行数；
  3. PRD 只摘指定的行号范围（--prd-lines，例如 245-330,372-389），外加第 14 节里含 M0.5 的行；
  4. 几个页面共用的区块（顶部菜单、本机配置的导入 / 导出弹窗）内容相同，只在第一次出现的页面列全，
     其余页面换成一行「内容与某页里的相同，从略」。2026-12-15 第二轮复核合并线时加的：这两块每个页面都带一份，
     13 个页面重复了约 27 KB，一条消息装不下；
  5. 状态清单（design/states.md）的逐页状态表只留材料包里有的页面，其它各节原样保留。

输出目录里有 outline.md、prd-excerpts.md、design/DESIGN.md、design/states.md，格式与
build_prototype_review_workspace.py 搭的工作区一致，可以直接交给 run_prototype_review_single.py。
只摘录、不改写；最后打印每个文件的 sha256。

用法：
    python3 -I scripts/review/build_prototype_review_pack.py --out-dir /tmp/moge-review-proto-r2s \\
        --pages "split-*.html" --prd-lines 245-389
"""
import argparse
import hashlib
import os
import re
import shutil
import sys

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
SUITE = os.path.join(REPO, "docs", "sdd", "moge-suite")
MAX_GONE = 30   # 一个状态里「不再显示的行」超过这个数就只报行数


def sha256_file(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def parse_outline(text):
    """把文字版切成 {页面文件名: [(状态标题行, [正文行]), …]}，第一个是默认状态。"""
    pages = {}
    cur = None
    for line in text.split("\n"):
        m = re.match(r"^(#{2,3}) (\S+\.html)(\?\S*)?\s*$", line)
        if m:
            name = m.group(2)
            cur = (line, [])
            pages.setdefault(name, []).append(cur)
            continue
        if cur is not None:
            if line.startswith("# "):      # 下一个一级标题：文字版到此为止
                cur = None
            else:
                cur[1].append(line)
    return pages


# 几个页面共用的区块：顶部菜单、本机配置的导入 / 导出弹窗（标题行的缩进之后是「↳ 平时不显示（…）：」）
SHARED_HEAD = re.compile(r"^\s*↳ 平时不显示（(div\.menu#modeMenu|div\.overlay#cfgImportModal|div\.overlay#cfgExportModal)）：\s*$")
PAGE_HEAD = re.compile(r"^#{2,3} (\S+)")


def indent_of(line):
    return len(line) - len(line.lstrip())


def dedupe_shared(lines):
    """共用的区块只在第一次出现的页面列全。区块从标题行起到下一个「↳ 平时不显示」标题、空行或代码围栏为止；
    标题行的下一行不算结束（弹窗的元素行和标题行缩进相同）。内容逐字相同才算同一个区块。"""
    seen = {}
    out = []
    page = ""
    i = 0
    while i < len(lines):
        line = lines[i]
        m = PAGE_HEAD.match(line)
        if m:
            page = m.group(1)
        head = SHARED_HEAD.match(line)
        if not head:
            out.append(line)
            i += 1
            continue
        base = indent_of(line)
        j = i + 1
        while j < len(lines):
            nxt = lines[j]
            if not nxt.strip() or nxt.lstrip().startswith("```") or SHARED_HEAD.match(nxt):
                break
            if j > i + 1 and indent_of(nxt) <= base:
                break
            j += 1
        body = "\n".join(lines[i + 1:j])
        key = (head.group(1), body)
        if key in seen:
            out.append(line.rstrip() + "内容与 %s 里的相同，从略" % seen[key])
        else:
            seen[key] = page
            out.append(line)
            out += lines[i + 1:j]
        i = j
    return out


def filter_states(text, wanted):
    """状态清单的「逐页状态」表只留材料包里有的页面，其它各节原样保留（表前加一行说明）。
    材料包里是全部页面时原样返回。"""
    all_pages = {m.group(1) for m in re.finditer(r"^\| `(\S+\.html)` \|", text, re.M)}
    if all_pages <= set(wanted):
        return text, 0
    out = []
    dropped = 0
    for line in text.split("\n"):
        m = re.match(r"^\| `(\S+\.html)` \|", line)
        if m and m.group(1) not in wanted:
            dropped += 1
            continue
        if line.startswith("## 二、逐页状态"):
            out += [line, "", "> 这份是精简的材料包：下表只列材料一里有的页面。完整的状态清单在仓库的 `design/states.md`。"]
            continue
        out.append(line)
    return "\n".join(out), dropped


def compact(pages, wanted):
    out = ["# 原型文字版（精简版）", "",
           "> 由 scripts/review/build_prototype_review_pack.py 从 design/outline.md 摘出。页面文件名带 `--` 的是同一页的另一个状态。",
           "> 每个页面先列默认状态的全部内容；带 `?参数` 的状态只列与默认状态不同的行：先是这个状态里新增或变化的行，"
           "再是默认状态里有、这个状态里不再显示的行。〔〕里是控件的当前状态，「↳ 平时不显示」下面是收起的弹窗、菜单。",
           "> 每个页面都有的顶部菜单、本机配置的导入 / 导出弹窗，内容相同，只在第一次出现的页面列全，"
           "其余页面写「内容与某页里的相同，从略」。", ""]
    sizes = {}
    for name in wanted:
        states = pages[name]
        n = len("\n".join(out).encode())
        out.append(states[0][0])
        body = states[0][1]
        while body and not body[-1].strip():
            body.pop()
        out += body + [""]
        default_lines = [l for l in states[0][1] if l.strip()]
        for title, lines in states[1:]:
            here = [l for l in lines if l.strip()]
            pool = list(default_lines)
            new = []
            for l in here:
                if l in pool:
                    pool.remove(l)
                else:
                    new.append(l)
            gone = pool
            out += ["%s（与默认状态不同的地方）" % title, ""]
            if new:
                out += ["这个状态里新增或变化的行：", ""] + new + [""]
            else:
                out += ["这个状态里没有新增或变化的行。", ""]
            if gone:
                if len(gone) > MAX_GONE:
                    out += ["默认状态里有、这个状态里不再显示的行共 %d 行（整块内容被换掉了，从略）。" % len(gone), ""]
                else:
                    out += ["默认状态里有、这个状态里不再显示的行：", ""] + gone + [""]
            else:
                out += ["默认状态里的内容在这个状态里都还显示。", ""]
        sizes[name] = len("\n".join(out).encode()) - n
    while out and not out[-1].strip():
        out.pop()
    return "\n".join(dedupe_shared(out)) + "\n", sizes


def prd_lines(path, ranges):
    lines = open(path, encoding="utf-8").read().split("\n")
    heads = [(i, int(m.group(1))) for i, l in enumerate(lines) for m in [re.match(r"^## (\d+)\. ", l)] if m]
    title_of = {no: lines[start].strip() for start, no in heads}
    end_of = {no: (heads[k + 1][0] if k + 1 < len(heads) else len(lines)) for k, (start, no) in enumerate(heads)}
    out = ["# PRD 摘录（行首数字是 PRD 行号，表格式 Markdown 当纯文本看）", ""]
    for a, b in ranges:
        if not (1 <= a <= b <= len(lines)):
            sys.exit("PRD 行号范围不对：%d–%d（PRD 共 %d 行）" % (a, b, len(lines)))
        sec = max(no for start, no in heads if start < a)
        out += ["", "=" * 8, "%s（节选 PRD 第 %d–%d 行）" % (title_of[sec], a, b), "=" * 8]
        out += ["%d|%s" % (i + 1, lines[i]) for i in range(a - 1, b)]
    hit = [i for i, l in enumerate(lines) if re.search(r"M0\.5", l) and 380 < i + 1 and any(
        start <= i < end_of[no] and no == 14 for start, no in heads)]
    if not hit:
        sys.exit("PRD 第 14 节里没有找到含 M0.5 的行")
    out += ["", "=" * 8, lines[heads[[no for _s, no in heads].index(14)][0]].strip() + "（PRD 第 %d–%d 行）" % (
        [s for s, no in heads if no == 14][0] + 1, end_of[14]), "=" * 8, "（本节只摘含「M0.5」的行）", ""]
    out += ["%d|%s" % (i + 1, lines[i]) for i in hit]
    return "\n".join(out) + "\n"


def main():
    ap = argparse.ArgumentParser(description="给原型的单次调用评审搭一份精简的材料包")
    ap.add_argument("--out-dir", required=True, help="输出目录，必须不存在或为空")
    ap.add_argument("--pages", required=True, help="要放进去的页面，逗号分隔，可以用 * 通配，例如 \"split-*.html,runs*.html\"")
    ap.add_argument("--prd-lines", required=True, help="PRD 行号，逗号分隔，可以单行也可以范围，例如 255,302,327,349,352-360")
    a = ap.parse_args()

    ws = os.path.abspath(a.out_dir)
    if os.path.exists(ws) and os.listdir(ws):
        sys.exit("目录 %s 已存在且不是空目录，拒绝覆盖" % ws)
    if os.path.realpath(ws).startswith(os.path.realpath(REPO) + os.sep):
        sys.exit("材料包不能放在仓库里面")
    pages = parse_outline(open(os.path.join(SUITE, "design", "outline.md"), encoding="utf-8").read())
    wanted = []
    for pat in a.pages.split(","):
        pat = pat.strip()
        hit = sorted(p for p in pages if re.match("^%s$" % re.escape(pat).replace(r"\*", ".*") + "$", p)) if "*" in pat else [pat]
        if not hit or any(h not in pages for h in hit):
            sys.exit("没有这个页面：%s（文字版里有 %d 个页面）" % (pat, len(pages)))
        wanted += [h for h in hit if h not in wanted]
    outline, sizes = compact(pages, wanted)
    # 单行「327」当成范围 327-327
    ranges = [tuple(int(x) for x in (r.split("-") + [r])[:2]) for r in a.prd_lines.split(",")]
    prd = prd_lines(os.path.join(REPO, "PRD.md"), ranges)

    os.makedirs(os.path.join(ws, "design"))
    open(os.path.join(ws, "outline.md"), "w", encoding="utf-8").write(outline)
    open(os.path.join(ws, "prd-excerpts.md"), "w", encoding="utf-8").write(prd)
    shutil.copyfile(os.path.join(SUITE, "design", "DESIGN.md"), os.path.join(ws, "design", "DESIGN.md"))
    states, dropped = filter_states(open(os.path.join(SUITE, "design", "states.md"), encoding="utf-8").read(), wanted)
    with open(os.path.join(ws, "design", "states.md"), "w", encoding="utf-8") as fh:
        fh.write(states)
    if dropped:
        print("状态清单：逐页状态表去掉材料包里没有的 %d 个页面" % dropped)

    for name in wanted:
        print("%-30s 精简后 %6d 字节（%d 个状态）" % (name, sizes[name], len(pages[name])))
    total = 0
    for root, _dirs, fs in sorted(os.walk(ws)):
        for f in sorted(fs):
            p = os.path.join(root, f)
            total += os.path.getsize(p)
            print("%s  %7d  %s" % (sha256_file(p)[:16], os.path.getsize(p), os.path.relpath(p, ws)))
    print("材料包：%s；共 %d 字节（文字版 %d，PRD 摘录 %d）" % (
        ws, total, len(outline.encode()), len(prd.encode())))


if __name__ == "__main__":
    main()
