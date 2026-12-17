# -*- coding: utf-8 -*-
"""PRD 增量的跨模型独立评审（单次调用版）：搭材料、送审、看额度、核对、存档，各是一个子命令。

为什么要有它（2026-12-16）：PRD 做了一次小版本回填之后再送审，评审方要看到的是「自上一次评审以来到底改了哪些字」。
只给人工摘要不行（Blind Review）：这里的事实源全部由脚本生成——逐行增量（基线是 Git 里已提交的那一版，记下提交号）、
PRD 全文节选（按行号摘）、原版手册原文（按行号摘）、机械检查的原始输出。Claude Opus 只能单次调用（多回合读文件，两分钟就用掉
近半个五小时窗口），所以材料压进一条消息，一次读完直接出报告。

用法（路径都写绝对路径；<tag> 是 PRD 的小版本号，例如 v2.13）：
    python3 -I scripts/review/prd_delta_review.py build  --tag <tag> [--baseline HEAD] [--context auto] [--current <PRD 文件>] [--workspace <目录>]
    python3 -I scripts/review/prd_delta_review.py run    --tag <tag> --model claude-opus-5-5-high [--dry-run]
    python3 -I scripts/review/prd_delta_review.py watch  --tag <tag> [--interval 60 --floor 20 --max-minutes 35]
    python3 -I scripts/review/prd_delta_review.py check  --tag <tag>
    python3 -I scripts/review/prd_delta_review.py archive --tag <tag> --header <存档说明文件>

build 把材料搭到 /tmp/moge-review-prd-<tag>/：
    delta.md        逐行增量。改过的行给出「旧 → 新」的字级片段和前后各一段没改的上下文；新增、删除的行整行列出。
                    开头写明基线的提交号、基线和当前各自的行数与校验值
    context.md      PRD 当前版本的全文节选（带行号）。默认是第 4.4 节到第 5 节末，另加里程碑表里 M0.5、M0.8 两行、
                    「与研发流程的对应」一段、文末「批准」一节
    manual.md       原版手册和实测报告的原文摘录（按行号摘，带文件行号），范围写在下面的 MANUAL_EXCERPTS
    changelog.md    CHANGELOG.md 里标题含「→ <tag>」的小节原文（给了 --extra-changelog 时再加上标题含那段文字的小节）
    previous.md     清零复核时才有（--previous）：上一轮评审报告里「发现清单」一节的原文
    checks.txt      机械检查的原始输出（PRD 结构自检、项目说明同步检查），含命令、退出码和时间
    prd-snapshot.md 被评审的 PRD 快照（存档用）
    manifest.txt    工作区每个文件的校验值和字节数。开跑前由脚本生成；跑完用 check 核对工作区没被改动
提示词模板是同目录的 prompt-prd-<tag>-single.md，占位符 {{delta}} 等对应工作区里的同名文件。

--baseline 和 --current 合起来可以复现一份存档过的增量：基线写当时的提交号，--current 指向 docs/reviews/ 里存档的 PRD 快照。
清零复核（上一轮评审提了意见、改完再送一次）用另外三个参数：
    --baseline-file <上一轮存档的 PRD 快照>   基线不用 Git 里的版本，用上一次被评审的那一份，增量才是「按评审意见改了哪些字」
    --extra-changelog <标题里的文字>           把 CHANGELOG 里标题含这段文字的小节也摘进来（例如上一轮意见的逐条处置）
    --previous <上一轮的评审报告>              把报告里「发现清单」一节原文摘成 previous.md，评审方照着它逐条复核
    --changelog-drop-tag                      材料超体积时用：不摘「→ <tag>」那一节修订表（它和增量重复），只摘上一轮意见的处置
run 把材料填进模板，量体积（超过 150 KB 不发：网关会把超出部分悄悄截掉，而且不报错），把整条消息交给模型，模型不调用工具。
watch 要和 run 并行启动：每隔一段时间读一次额度并记录，Claude 五小时窗口剩余低于 floor 就停掉评审进程。
archive 把报告原文存进 docs/reviews/：只去掉包住整份报告的外层代码围栏、把指向工作区的路径改成仓库里的路径，
前面加一段存档说明（说明文字单独放在一个文件里）；被评审的 PRD 快照、增量、手册摘录也一并存档。
"""
import argparse
import datetime
import difflib
import hashlib
import os
import re
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))
REVIEWS = os.path.join(REPO, "docs", "reviews")
AGY = "/Users/chenjunjiang/.local/bin/agy"
LIMIT_BYTES = 150 * 1024
HOME = os.path.expanduser("~")

# 原版手册和实测报告里与这次回填有关的原文：按行号摘（闭区间）；第五项是另外要摘出来的标题行（正则），没有就写 None
MANUAL_EXCERPTS = [
    ("docs/manual-merge-plugin.txt", "原版「数据合并」插件的手册",
     [(83, 85), (99, 101), (185, 189), (317, 317), (506, 506)], r"^#### 6\.\d ",
     "第 83、85 行是视图的规则；第 99–101 行是「合并前清空目标表」；第 185–189 行是更新合并的索引字段（这一节有两处都标着 9.3，"
     "这里是第二处）；第 317 行是第 6 节的开头，下面另外列出各小节的标题行；第 506 行是 6.5 同步删除的前提（第十二轮清零复核起加，v2.14 引了它）"),
    ("docs/manual-split-rows.txt", "原版「拆分多行」插件的手册",
     [(122, 134)], None, "第 122–134 行是自动化拆分里的「按视图拆分」「按记录拆分」"),
    ("docs/live-test-20260903.md", "2026-09-03 对原版拆分插件的初测记录",
     [(19, 19)], None, "第 19 行是连续的分隔符之间为空（空段）时原版的实际表现"),
]


def sha256(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def now():
    return datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def git(*args):
    return subprocess.run(["git", "-C", REPO] + list(args), capture_output=True, text=True, check=True).stdout


def workspace(tag):
    return "/tmp/moge-review-prd-%s" % tag


def out_prefix(tag):
    return "/tmp/moge-review-prd-%s-single" % tag


# ---------------------------------------------------------------- build

BREAK = " \t|；;。：:，,、（）()「」【】[]"
TOKEN = re.compile(r"[A-Za-z0-9_]+(?:[.\-/][A-Za-z0-9_]+)*|\s+|.")


def tokenize(text):
    """把一行切成最小单位：字母数字串（带小数点、连字符、斜杠的算一个，例如 v2.12、2026-12-14）、空白、其余单个字符。"""
    toks = TOKEN.findall(text)
    starts, pos = [], 0
    for t in toks:
        starts.append(pos)
        pos += len(t)
    return toks, starts


def char_fragments(old, new, keep=10, context=30):
    """同一行里字级的改动，返回 [(行首标记, 上下文前, 旧片段, 新片段, 上下文后, 行尾标记)]。

    相邻两处改动中间只隔几个没改的字时并成一处：不并的话，会被「的」「、」这类常见字切成一长串碎片，没法读。
    差异按 tokenize 切出的最小单位来比，字母数字串不拆开：逐字比会把「v2.12 → v2.13」切成「v2.1」后面「2 → 3」。
    片段的起止再挪到最近的空格或标点，让每一处都从词的开头改到词的末尾。
    """
    ot, ostart, nt, nstart = tokenize(old)[0], tokenize(old)[1], tokenize(new)[0], tokenize(new)[1]
    merged = []
    for tag, a1, a2, b1, b2 in difflib.SequenceMatcher(None, ot, nt, autojunk=False).get_opcodes():
        if tag == "equal":
            continue
        i1 = ostart[a1] if a1 < len(ostart) else len(old)
        i2 = ostart[a2 - 1] + len(ot[a2 - 1]) if a2 > a1 else i1
        j1 = nstart[b1] if b1 < len(nstart) else len(new)
        j2 = nstart[b2 - 1] + len(nt[b2 - 1]) if b2 > b1 else j1
        if merged and (j1 - merged[-1][3]) < keep:
            merged[-1][1], merged[-1][3] = i2, j2
        else:
            merged.append([i1, i2, j1, j2])

    def back(j, limit):
        for p in range(j - 1, max(-1, j - 1 - limit), -1):
            if new[p] in BREAK:
                return p + 1
        return j

    def fwd(j, limit):
        for p in range(j, min(len(new), j + limit)):
            if new[p] in BREAK:
                return p
        return j

    snapped = []
    for idx, (i1, i2, j1, j2) in enumerate(merged):
        before = merged[idx - 1][3] if idx else 0                  # 新坐标里，前一处改动的结尾
        after = merged[idx + 1][2] if idx + 1 < len(merged) else len(new)
        start, end = back(j1, min(8, (j1 - before) // 2)), fwd(j2, min(8, (after - j2) // 2))
        snapped.append((i1 - (j1 - start), i2 + (end - j2), start, end))

    def cut(text):
        if len(text) <= 500:
            return text
        return text[:240] + "…（中间省略 %d 字）…" % (len(text) - 480) + text[-240:]

    rows = []
    for i1, i2, j1, j2 in snapped:
        rows.append(("（行首）" if j1 == 0 else "…", new[max(0, j1 - context):j1], cut(old[i1:i2]), cut(new[j1:j2]),
                     new[j2:j2 + context], "（行尾）" if j2 >= len(new) else "…"))
    return rows


def build_delta(base_text, cur_text, cur_label, base_label=None):
    old_lines, new_lines = base_text.split("\n"), cur_text.split("\n")
    matcher = difflib.SequenceMatcher(None, old_lines, new_lines, autojunk=False)
    changed, added, removed = [], [], []
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            continue
        if tag == "replace" and (i2 - i1) == (j2 - j1):
            for k in range(i2 - i1):
                frags = char_fragments(old_lines[i1 + k], new_lines[j1 + k])
                changed.append((j1 + k + 1, i1 + k + 1, frags))
        elif tag == "replace":
            # 新旧行数不等的整块替换：新旧两边的行逐对配一下，很像的一对（例如一张表里改了一行、又添了一行）仍按「改过的行」列，
            # 配不上的才算新增或删除。不配的话，改过的那一行会被列成「删一行、加一行」，看不出改了哪里
            used, paired = set(), set()
            for oi in range(i1, i2):
                best, ratio = None, 0.6
                for nj in range(j1, j2):
                    if nj in used:
                        continue
                    m = difflib.SequenceMatcher(None, old_lines[oi], new_lines[nj], autojunk=False)
                    if m.real_quick_ratio() >= ratio and m.quick_ratio() >= ratio and m.ratio() >= ratio:
                        best, ratio = nj, m.ratio()
                if best is not None:
                    used.add(best)
                    paired.add(oi)
                    changed.append((best + 1, oi + 1, char_fragments(old_lines[oi], new_lines[best])))
            removed.extend((i + 1, old_lines[i]) for i in range(i1, i2) if i not in paired)
            added.extend((j + 1, new_lines[j]) for j in range(j1, j2) if j not in used)
        else:
            removed.extend((i + 1, old_lines[i]) for i in range(i1, i2))
            added.extend((j + 1, new_lines[j]) for j in range(j1, j2))
    changed, added, removed = sorted(changed), sorted(added), sorted(removed)
    head_sha, subject = git("rev-parse", "--short", "HEAD").strip(), git("log", "-1", "--format=%s", "HEAD").strip()
    if base_label is None:
        base_label = "Git 提交 `%s`（%s）里的 `feishu_split_merge/PRD.md`" % (head_sha, subject)
    out = ["# PRD 增量（脚本生成，没有人工改写）", "",
           "- 基线：%s，共 %d 行，sha256 前 16 位 `%s`。" % (
               base_label, len(old_lines), hashlib.sha256(base_text.encode("utf-8")).hexdigest()[:16]),
           "- 当前：%s，共 %d 行，sha256 前 16 位 `%s`。" % (
               cur_label, len(new_lines), hashlib.sha256(cur_text.encode("utf-8")).hexdigest()[:16]),
           "- 生成时间：%s。基线之后改过的行 %d 行，新增 %d 行，删除 %d 行；没有列出来的行和基线相同。" % (
               now(), len(changed), len(added), len(removed)),
           "- 「改过的行」是基线和当前一一对应的行，只列出行内改动的地方，写法是 `…没改的前文【旧：原来的字】【新：现在的字】没改的后文…`；"
           "开头是「（行首）」的表示改动的位置从这一行的开头起，结尾是「（行尾）」的表示到这一行的末尾；"
           "改动很长时中间省略，省略处写明省略了多少字。", ""]
    out += ["## 改过的行", ""]
    for num, base_num, frags in changed:
        out.append("### PRD 当前第 %d 行（基线第 %d 行，%d 处改动）" % (num, base_num, len(frags)))
        for n, (head, before, o, nw, after, tail) in enumerate(frags, 1):
            out.append("%d. %s%s【旧：%s】【新：%s】%s%s" % (n, head, before, o, nw, after, tail))
        out.append("")
    out += ["## 新增的行", ""]
    for num, text in added:
        out += ["### PRD 当前第 %d 行" % num, text, ""]
    out += ["## 删除的行", ""]
    for num, text in removed:
        out += ["### 基线第 %d 行" % num, text, ""]
    return "\n".join(out).rstrip() + "\n", len(changed), len(added), len(removed)


def context_ranges(lines):
    """默认的节选范围：第 4.4 节到第 5 节末；里程碑表里 M0.5、M0.8 两行；「与研发流程的对应」一段；文末「批准」一节。"""
    def find(pred, what):
        hits = [i for i, line in enumerate(lines) if pred(line)]
        if len(hits) != 1:
            sys.exit("PRD 里%s找到了 %d 处，应当正好 1 处，自动定不了节选范围；用 --context 手动指定" % (what, len(hits)))
        return hits[0]

    sec44 = find(lambda l: l.startswith("### 4.4 "), "「### 4.4」标题")
    sec6 = find(lambda l: l.startswith("## 6. "), "「## 6.」标题")
    flow = find(lambda l: l.startswith("**与研发流程的对应**"), "「与研发流程的对应」")
    sec15 = find(lambda l: l.startswith("## 15. "), "「## 15.」标题")
    ok = find(lambda l: l.strip() == "## 批准", "「## 批准」标题")
    m05 = find(lambda l: l.startswith("| M0.5 |"), "里程碑表的 M0.5 行")
    m08 = find(lambda l: l.startswith("| M0.8 |"), "里程碑表的 M0.8 行")
    ranges = [(sec44 + 1, sec6), (m05 + 1, m05 + 1), (m08 + 1, m08 + 1), (flow + 1, sec15), (ok + 1, len(lines))]
    return ranges, sec44 + 1, sec6, m05 + 1, m08 + 1, flow + 1, sec15, ok + 1


def build_context(cur_text, ranges):
    lines = cur_text.split("\n")
    out = ["# PRD 当前版本的全文节选（脚本按行号摘，没有改动；行首数字是 PRD 行号；表格式 Markdown 当纯文本看）", ""]
    for a, b in ranges:
        b = min(b, len(lines))
        if a == b:
            out.append("## PRD 第 %d 行" % a)
        else:
            out.append("## PRD 第 %d–%d 行" % (a, b))
        out.append("")
        for n in range(a, b + 1):
            out.append("%d| %s" % (n, lines[n - 1]))
        out.append("")
    return "\n".join(out).rstrip() + "\n"


def build_manual():
    out = ["# 原版手册与实测报告的原文摘录（脚本按行号摘，没有改动；行首数字是文件行号）", ""]
    for rel, title, ranges, heading_re, note in MANUAL_EXCERPTS:
        lines = open(os.path.join(REPO, rel), encoding="utf-8").read().split("\n")
        out += ["## %s（文件 `docs/%s`）" % (title, os.path.basename(rel)), "", "摘录范围：%s" % note, ""]
        for a, b in ranges:
            out.append("（第 %d–%d 行）" % (a, b))
            for n in range(a, min(b, len(lines)) + 1):
                out.append("%d| %s" % (n, lines[n - 1]))
            out.append("")
        if heading_re:
            out.append("（下面是另外摘出来的标题行）")
            for n, line in enumerate(lines, 1):
                if re.match(heading_re, line):
                    out.append("%d| %s" % (n, line))
            out.append("")
    return "\n".join(out).rstrip() + "\n"


def build_changelog(tag, extra=None, drop_tag=False):
    """摘 CHANGELOG 里标题含「→ <tag>」的小节；extra 不是 None 时，标题里含这段文字的小节（例如上一轮评审的处置）也一并摘，按原文顺序。
    drop_tag 为真时不摘「→ <tag>」那一节（清零复核时修订表和增量重复，材料超体积时可以先舍它）。"""
    text = open(os.path.join(REPO, "CHANGELOG.md"), encoding="utf-8").read()
    starts = [m.start() for m in re.finditer(r"^## ", text, re.M)]
    picked = []
    for k, start in enumerate(starts):
        end = starts[k + 1] if k + 1 < len(starts) else len(text)
        title = text[start:text.index("\n", start)]
        is_tag = bool(re.search(r"→ %s\b" % re.escape(tag), title))
        if (is_tag and not drop_tag) or (extra and extra in title):
            body = re.sub(r"^---\s*$", "", text[start:end][len(title):], flags=re.M).strip()
            picked.append((title[3:], body))
    if not picked:
        sys.exit("CHANGELOG.md 里找不到标题含「→ %s」或含「%s」的小节" % (tag, extra))
    out = []
    for title, body in picked:
        out.append("## CHANGELOG.md 的「%s」\n\n（下面是该小节的原文，脚本摘出，没有改动；表格式 Markdown 当纯文本看）\n\n%s\n" % (title, body))
    return "# CHANGELOG.md 的小节\n\n" + "\n".join(out).rstrip() + "\n"


def build_previous(report):
    """从上一轮的评审报告里摘出「发现清单」一节（到下一条二级标题为止），原文不改，供评审方逐条复核。"""
    text = open(report, encoding="utf-8").read()
    m = re.search(r"^## (?:新)?发现清单[^\n]*\n(.*?)(?=^## |\Z)", text, re.S | re.M)   # 清零复核的报告里这一节叫「新发现清单」
    if not m:
        sys.exit("%s 里找不到「## 发现清单」一节" % report)
    rel = os.path.relpath(os.path.abspath(report), REPO)
    # 每条开头的级别后面加一个顺序编号（P1-1、P1-2……P2-1……），评审方照编号逐条复核；除此之外原文不动
    counter = {"P0": 0, "P1": 0, "P2": 0, "P3": 0}

    def number(match):
        counter[match.group(2)] += 1
        return "%s%s-%d%s" % (match.group(1), match.group(2), counter[match.group(2)], match.group(3))

    body = re.sub(r"(^- \*\*)(P[0-3])( · )", number, m.group(1).strip(), flags=re.M)
    return ("# 上一轮评审的发现清单（从存档的报告里按标题摘出这一节；脚本只在每条开头的级别后面加了顺序编号，例如「P1-1」，"
            "其余原文没有改动；出处是仓库里的 `%s`）\n\n%s" % (rel, body)) + "\n"


def run_check(cmd, shown):
    """跑一条机械检查，原样记录命令、工作目录、时间、退出码、stdout、stderr。shown 是写进记录里的命令写法。"""
    started = now()
    proc = subprocess.run(cmd, cwd=REPO, capture_output=True, text=True)
    out, err = proc.stdout.replace(HOME, "~"), proc.stderr.replace(HOME, "~")
    return ["$ %s" % shown, "（工作目录：仓库里的 feishu_split_merge/；开始：%s；退出码：%d）" % (started, proc.returncode),
            out.rstrip(), err.rstrip(), ""]


def build_checks():
    agents = os.path.join(HOME, ".claude", "scripts", "check_agents_sync.py")
    rows = ["# 机械检查的原始输出（脚本在搭材料时现跑，stdout、stderr 原样记录；只查结构，不查内容）", ""]
    rows += run_check([sys.executable, "-I", "scripts/check_prd_structure.py", "PRD.md"], "python3 -I scripts/check_prd_structure.py PRD.md")
    if os.path.isfile(agents):
        rows += run_check([sys.executable, agents, "--root", "."], "python3 ~/.claude/scripts/check_agents_sync.py --root .")
    else:
        rows += ["（找不到 ~/.claude/scripts/check_agents_sync.py，这一项没有跑）", ""]
    return "\n".join(rows).rstrip() + "\n"


def listing(ws):
    """{相对路径: (sha256 前 16 位, 字节数)}。build 写清单和 check 核对用同一个算法。"""
    out = {}
    for root, _dirs, files in os.walk(ws):
        for f in files:
            p = os.path.join(root, f)
            out[os.path.relpath(p, ws)] = (sha256(p)[:16], os.path.getsize(p))
    return out


def cmd_build(a):
    ws = os.path.abspath(a.workspace or workspace(a.tag))
    if os.path.exists(ws):
        sys.exit("工作区 %s 已经存在，拒绝覆盖；确认不需要后先删掉它再跑" % ws)
    if a.current:
        cur_path, cur_label = os.path.abspath(a.current), "存档的快照 `docs/reviews/%s`" % os.path.basename(a.current)
    else:
        cur_path, cur_label = os.path.join(REPO, "PRD.md"), "工作区里尚未提交的 `PRD.md`（还没有提交到 Git）"
    cur_text = open(cur_path, encoding="utf-8").read()
    prefix = git("rev-parse", "--show-prefix").strip()          # 本目录在仓库里的前缀，例如 feishu_split_merge/
    if a.baseline_file:
        # 清零复核：基线是上一轮被评审的那一份（存档的快照），不是 Git 里的版本
        base_path = os.path.abspath(a.baseline_file)
        base_text = open(base_path, encoding="utf-8").read()
        base_label = "上一轮被评审的快照 `docs/reviews/%s`" % os.path.basename(base_path)
    else:
        base_text = git("show", "%s:%sPRD.md" % (a.baseline, prefix))
        base_label = None
    lines = cur_text.split("\n")
    if a.context == "auto":
        found = context_ranges(lines)
        ranges = found[0]
        info = "第 %d–%d 行（4.4 节到第 5 节末）、第 %d 行（M0.5）、第 %d 行（M0.8）、第 %d–%d 行（与研发流程的对应）、第 %d 行到文末（批准）" % (
            found[1], found[2], found[3], found[4], found[5], found[6] - 1, found[7])
    else:
        ranges = [(int(r.split("-")[0]), int(r.split("-")[-1])) for r in a.context.split(",")]   # 单独一个行号就是只摘这一行
        info = a.context
    delta, changed, added, removed = build_delta(base_text, cur_text, cur_label, base_label)
    os.makedirs(ws)
    files = {
        "delta.md": delta,
        "context.md": build_context(cur_text, ranges),
        "manual.md": build_manual(),
        "changelog.md": build_changelog(a.tag, a.extra_changelog, a.changelog_drop_tag),
        "checks.txt": build_checks(),
        "prd-snapshot.md": cur_text,
    }
    if a.previous:
        files["previous.md"] = build_previous(a.previous)
    for name, text in files.items():
        with open(os.path.join(ws, name), "w", encoding="utf-8") as fh:
            fh.write(text)
    rows = sorted(listing(ws).items())
    with open(os.path.join(ws, "manifest.txt"), "w", encoding="utf-8") as fh:
        for name, (digest, size) in rows:
            fh.write("%s  %7d  %s\n" % (digest, size, name))
    total = sum(size for _n, (_d, size) in rows) + os.path.getsize(os.path.join(ws, "manifest.txt"))
    print("工作区 %s：%d 个文件，合计 %d 字节；清单 manifest.txt 已由脚本生成（%d 行）" % (ws, len(rows) + 1, total, len(rows)))
    print("基线 %s，当前 %s" % (base_label or a.baseline, cur_label))
    print("增量：改过的行 %d，新增 %d，删除 %d" % (changed, added, removed))
    print("PRD 节选范围：%s" % info)
    for name in files:
        print("  %-16s %7d 字节" % (name, os.path.getsize(os.path.join(ws, name))))
    return 0


# ---------------------------------------------------------------- run / watch / check

def usage():
    r = subprocess.run([AGY, "usage"], capture_output=True, text=True)
    return "\n".join(" ".join(l.split()) for l in r.stdout.splitlines() if l.strip())


def five_hour_left(text):
    """从 agy usage 的输出里取「Claude and GPT models」五小时窗口的剩余百分比；取不到返回 None。"""
    for line in text.splitlines():
        if line.startswith("Claude and GPT models") and "Five Hour Limit Remaining" in line:
            for part in line.split():
                if part.endswith("%"):
                    return int(part[:-1])
    return None


def fill(ws, template_path):
    """把工作区里的材料填进模板的 {{名字}} 占位符；返回拼好的消息和各份材料的字节数。"""
    template = open(template_path, encoding="utf-8").read()
    names = sorted(set(re.findall(r"\{\{(\w+)\}\}", template)))
    if not names:
        sys.exit("提示词模板里没有占位符")
    sizes = {}

    def repl(m):
        name = m.group(1)
        path = next((os.path.join(ws, n) for n in (name + ".md", name + ".txt") if os.path.isfile(os.path.join(ws, n))), None)
        if not path:
            sys.exit("占位符 {{%s}} 在工作区里没有对应的文件 %s.md" % (name, name))
        text = open(path, encoding="utf-8").read().strip()
        if "<<<<" in text:
            sys.exit("材料 %s 里出现了与起止标记相同的文字，换标记再跑" % os.path.basename(path))
        sizes[name] = len(text.encode("utf-8"))
        return text

    prompt = re.sub(r"\{\{(\w+)\}\}", repl, template)
    return prompt, sizes


def cmd_run(a):
    ws, prefix = workspace(a.tag), out_prefix(a.tag)
    if not os.path.isdir(ws):
        sys.exit("工作区 %s 不存在，先跑 build" % ws)
    if not os.path.isfile(os.path.join(ws, "manifest.txt")):
        sys.exit("工作区里没有 manifest.txt，拒绝送审（开跑前的清单必须由脚本生成）")
    template = os.path.join(HERE, "prompt-prd-%s-single.md" % a.tag)
    if not os.path.isfile(template):
        sys.exit("找不到提示词模板 %s" % template)
    prompt, sizes = fill(ws, template)
    size = len(prompt.encode("utf-8"))
    if size > LIMIT_BYTES:
        sys.exit("拼出来的消息有 %d 字节，超过 %d 字节，会被网关截断；缩小材料范围（例如 --context）重新 build 再跑" % (size, LIMIT_BYTES))
    with open(prefix + "-prompt.md", "w", encoding="utf-8") as fh:
        fh.write(prompt)
    print("消息全长 %d 字节：%s" % (size, "，".join("%s %d" % (k, v) for k, v in sizes.items())), flush=True)
    if a.dry_run:
        return 0
    empty = subprocess.run(["mktemp", "-d", "/tmp/moge-review-empty.XXXXXX"], capture_output=True, text=True, check=True).stdout.strip()
    before = usage()
    started = datetime.datetime.now()
    with open(prefix + "-out.md", "w") as out, open(prefix + "-err.txt", "w") as err:
        proc = subprocess.Popen([AGY, "--model", a.model, "--mode", "plan", "--sandbox", "--output-format", "text",
                                 "--print-timeout", a.timeout, "--log-file", prefix + ".log", "--print", prompt],
                                cwd=empty, stdout=out, stderr=err)
        with open(prefix + ".pid", "w") as fh:
            fh.write(str(proc.pid))
        code = proc.wait()
    with open(prefix + "-err.txt", "a") as fh:
        fh.write("退出码: %d\n" % code)
    with open(prefix + "-usage.txt", "w", encoding="utf-8") as fh:
        fh.write("模型：%s\n开始：%s\n结束：%s\n用时：%s\n退出码：%d\n\n--- 开跑前 ---\n%s\n\n--- 结束后 ---\n%s\n" % (
            a.model, started.strftime("%Y-%m-%d %H:%M:%S"), now(),
            str(datetime.datetime.now() - started).split(".")[0], code, before, usage()))
    print("模型返回，退出码 %d；报告 %d 字节，用时 %s" % (
        code, os.path.getsize(prefix + "-out.md"), str(datetime.datetime.now() - started).split(".")[0]))
    return 0 if code == 0 else 1


def alive(pid):
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


def cmd_watch(a):
    prefix = out_prefix(a.tag)
    pidfile = prefix + ".pid"
    waited = 0
    while not (os.path.isfile(pidfile) and open(pidfile).read().strip()) and waited < 90:
        # watch 和 run 是同时启动的；run 要先拼消息、读一次额度，才写下进程号，这里等它一会儿
        time.sleep(3)
        waited += 3
    if not os.path.isfile(pidfile):
        sys.exit("等了 %d 秒还是没有 %s；watch 要和 run 同时启动，或在 run 启动之后再启动" % (waited, pidfile))
    pid = int(open(pidfile).read().strip())
    started = time.time()
    with open(prefix + "-watch.txt", "w", encoding="utf-8") as fh:
        fh.write("看门狗：%s 启动，每 %d 秒读一次额度；评审进程 %d；Claude 五小时窗口剩余低于 %d%% 就停掉它\n" % (
            now(), a.interval, pid, a.floor))
        while True:
            left = five_hour_left(usage())
            fh.write("%s\tClaude 五小时剩余\t%s\t评审进程%s\n" % (now(), "%d%%" % left if left is not None else "读不到",
                                                                   "在跑" if alive(pid) else "已结束"))
            fh.flush()
            if left is not None and left < a.floor and alive(pid):
                os.kill(pid, 15)
                fh.write("%s\t五小时窗口剩余 %d%%，低于 %d%%，已停掉评审进程\n" % (now(), left, a.floor))
                break
            if not alive(pid):
                break
            if time.time() - started > a.max_minutes * 60:
                fh.write("%s\t超过 %d 分钟，看门狗退出（没有动评审进程）\n" % (now(), a.max_minutes))
                break
            time.sleep(a.interval)
    print("看门狗结束，记录在 %s-watch.txt" % prefix)
    return 0


def cmd_check(a):
    ws = workspace(a.tag)
    expected = {}
    for line in open(os.path.join(ws, "manifest.txt"), encoding="utf-8"):
        m = re.match(r"^([0-9a-f]{16})\s+(\d+)\s+(.+)$", line.rstrip("\n"))
        if m:
            expected[m.group(3)] = (m.group(1), int(m.group(2)))
    if not expected:
        sys.exit("清单里没有一行能认出来，拒绝比对（空清单会把所有文件都报成「新增」）")
    actual = listing(ws)
    changed = sorted(n for n in expected if n in actual and expected[n] != actual[n])
    added = sorted(set(actual) - set(expected) - {"manifest.txt"})
    removed = sorted(set(expected) - set(actual))
    print("工作区 %s：%d 个文件（清单 %d 个，另有清单本身）；被改动 %d 个，新增 %d 个，删除 %d 个" % (
        ws, len(actual), len(expected), len(changed), len(added), len(removed)))
    for label, group in (("改动", changed), ("新增", added), ("删除", removed)):
        for n in group:
            print("  %s：%s" % (label, n))
    return 0 if not (changed or added or removed) else 1


# ---------------------------------------------------------------- archive

def cmd_archive(a):
    ws = workspace(a.tag)
    output, prefix = a.output or (out_prefix(a.tag) + "-out.md"), out_prefix(a.tag)
    lines = open(output, encoding="utf-8").read().split("\n")
    while lines and not lines[0].strip():
        lines.pop(0)
    while lines and not lines[-1].strip():
        lines.pop()
    # 外层围栏：开头五行里出现的 ```（可带语言名），以及与之配对的最后一行 ```
    outer = next((i for i, l in enumerate(lines[:5]) if re.fullmatch(r"```[a-zA-Z]*", l.strip())), None)
    note = ""
    if outer is not None and lines[-1].strip() == "```":
        lines = lines[:outer] + lines[outer + 1:-1]
        note = "去掉了包住整份报告的外层代码围栏；"
    body = "\n".join(lines)
    date = datetime.date.today().isoformat()
    base = "file://" + ws + "/"
    # 一并存档的三份：被评审的 PRD 快照、评审方看到的增量、手册摘录。其余三份是从仓库里的文件摘出来的，指回原处
    snap_name = "%s-prd-%s-reviewed-snapshot.md" % (date, a.tag)
    delta_name = "%s-prd-%s-reviewed-delta.md" % (date, a.tag)
    manual_name = "%s-prd-%s-manual-excerpts.md" % (date, a.tag)
    rules = [
        (base + "prd-snapshot.md", snap_name),
        (base + "delta.md", delta_name),
        (base + "manual.md", manual_name),
        (base + "context.md", "../PRD.md"),
        (base + "changelog.md", "../CHANGELOG.md"),
        (base + "checks.txt", "../../scripts/review/prd_delta_review.py"),
    ]
    # 清零复核的材料里有上一轮的发现清单：它摘自仓库里存档的上一轮报告，报告里指向工作区的路径改回那份存档
    previous_path = os.path.join(ws, "previous.md")
    if os.path.isfile(previous_path):
        m = re.search(r"`(docs/reviews/[^`]+\.md)`", open(previous_path, encoding="utf-8").read())
        if m:
            rules.insert(2, (base + "previous.md", m.group(1)))
    counts = []
    for old, new in rules:
        counts.append((old[len(base):], body.count(old)))
        body = body.replace(old, new)
    left = body.count("file://" + ws)
    header = open(a.header, encoding="utf-8").read().rstrip("\n")
    out = header + "\n\n---\n\n" + body + "\n"
    # 文件名里的模型不带档位后缀，和此前历轮评审的报告命名一致（例如 claude-opus-5-5）
    model = re.sub(r"-(low|medium|high|xhigh)$", "", a.model)
    name = "%s-antigravity-%s-review-prd-%s.md" % (date, model, a.tag)
    targets = [(snap_name, "prd-snapshot.md"), (delta_name, "delta.md"), (manual_name, "manual.md")]
    for new_name in [name] + [t[0] for t in targets]:
        if os.path.exists(os.path.join(REVIEWS, new_name)):
            sys.exit("docs/reviews/ 里已经有 %s，拒绝覆盖（报告没有写入）" % new_name)
    for new_name, src in targets:
        open(os.path.join(REVIEWS, new_name), "wb").write(open(os.path.join(ws, src), "rb").read())
    with open(os.path.join(REVIEWS, name), "w", encoding="utf-8") as fh:
        fh.write(out)
    fences = sum(1 for l in body.split("\n") if l.strip().startswith("```"))
    print("已存档 %s：%d 行，%d 字节" % (name, out.count("\n"), len(out.encode("utf-8"))))
    print("围栏标记 %d 个（偶数才成对）；%s" % (fences, note or "没有外层围栏"))
    for key, n in counts:
        print("  路径改写 %-16s %d 处" % (key, n))
    print("  残留的工作区路径：%d 处" % left)
    for new_name, src in targets:
        print("已存档 %s：%d 字节，sha256 %s" % (new_name, os.path.getsize(os.path.join(ws, src)), sha256(os.path.join(ws, src))[:16]))
    same = "相同" if sha256(os.path.join(REPO, "PRD.md")) == sha256(os.path.join(ws, "prd-snapshot.md")) \
        else "不同（PRD 在评审开始后改过，报告里的行号和行文以这份快照为准）"
    print("PRD 快照与仓库当前的 PRD.md %s" % same)
    return 0 if left == 0 else 1


def main():
    ap = argparse.ArgumentParser(description="PRD 增量的跨模型独立评审（单次调用版）")
    ap.add_argument("action", choices=["build", "run", "watch", "check", "archive"])
    ap.add_argument("--tag", required=True, help="PRD 的小版本号，例如 v2.13；用来命名工作区、提示词模板和产物")
    ap.add_argument("--baseline", default="HEAD", help="build 用：增量的基线，Git 的提交或引用，默认 HEAD")
    ap.add_argument("--current", help="build 用：当作「当前版本」的 PRD 文件，默认是仓库里的 PRD.md")
    ap.add_argument("--context", default="auto", help="build 用：PRD 节选范围，例如 200-391,706-707；默认 auto")
    ap.add_argument("--workspace", help="build 用：材料目录，默认 /tmp/moge-review-prd-<tag>")
    ap.add_argument("--baseline-file", help="build 用：把这份文件当作基线（上一轮存档的 PRD 快照），不用 Git 里的版本")
    ap.add_argument("--extra-changelog", help="build 用：CHANGELOG 里标题含这段文字的小节也摘进来，例如「第十一轮」")
    ap.add_argument("--previous", help="build 用：上一轮评审报告的路径，脚本摘出其中「发现清单」一节随材料给")
    ap.add_argument("--changelog-drop-tag", action="store_true", help="build 用：不摘 CHANGELOG 里「→ <tag>」那一节，只摘 --extra-changelog 指定的（材料超体积时用）")
    ap.add_argument("--model", default="claude-opus-5-5-high", help="run、archive 用：模型名（agy models 查看）")
    ap.add_argument("--timeout", default="30m", help="run 用：单次调用的时限")
    ap.add_argument("--dry-run", action="store_true", help="run 用：只拼好消息、报体积，不调用模型")
    ap.add_argument("--interval", type=int, default=60, help="watch 用：多少秒读一次额度")
    ap.add_argument("--floor", type=int, default=20, help="watch 用：Claude 五小时窗口剩余低于百分之多少就停掉评审")
    ap.add_argument("--max-minutes", type=int, default=35, help="watch 用：最多看多少分钟")
    ap.add_argument("--header", help="archive 用：存档说明所在的文件")
    ap.add_argument("--output", help="archive 用：评审方的原始输出文件，默认取 run 的产物")
    a = ap.parse_args()
    if a.action == "build":
        return cmd_build(a)
    if a.action == "run":
        return cmd_run(a)
    if a.action == "watch":
        return cmd_watch(a)
    if a.action == "check":
        return cmd_check(a)
    if not a.header:
        sys.exit("archive 需要 --header")
    return cmd_archive(a)


if __name__ == "__main__":
    sys.exit(main())
