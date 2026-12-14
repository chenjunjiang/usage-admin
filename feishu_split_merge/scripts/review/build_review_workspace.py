# -*- coding: utf-8 -*-
"""给跨模型独立评审搭一个自包含的只读工作区。

用法：
    python3 -I scripts/review/build_review_workspace.py --workspace /tmp/fsg-review-v26 --version v2.6 --previous v2.4

做什么：
  1. 新建一个空目录，把评审要用的材料按仓库里的相对位置拷进去：被评审的 PRD、项目说明、群调研纪要、原版实测、
     两份规格书、三份原版手册全文、上一轮的评审报告和被评审的 PRD 快照、评审框架（~/.claude/skills/check-prd）、
     各份外部事实原文摘录；
  2. 脚本机械生成两样东西（不人工筛选、不解读）：
     - evidence-index.md：PRD 里引用的每个「#位置号」在纪要里的原文行；
     - external-facts.md：把各份外部事实原文摘录拼成一份，末尾附上 PRD 第 14 节引用的研发流程条文（只摘被引用的那几行）；
  3. 写一份工作区用的 AGENTS.md（只读边界、禁用终端命令、文件清单）；
  4. 打印工作区每个文件的 sha256，供评审结束后比对，证明评审方没有改动任何文件。

只拷贝、只摘录，不改任何内容。工作区里不放代码仓库的其它文件，也不放任何凭据。
"""
import argparse
import datetime
import hashlib
import os
import re
import shutil
import sys

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
SKILL_DIR = os.path.expanduser("~/.claude/skills/check-prd")
GLOBAL_CLAUDE = os.path.expanduser("~/.claude/CLAUDE.md")
WORKFLOW_GUIDE = os.path.expanduser("~/.claude/docs/workflow-guide.md")
PARENT_DIR = os.path.abspath(os.path.join(REPO, ".."))
MAX_LINE = 260

# 仓库里的相对路径 → 工作区里的相对路径（None 表示原名不变）
COPIES = [
    ("PRD.md", "PRD.md"),
    ("CHANGELOG.md", "CHANGELOG.md"),
    ("CLAUDE.md", "PROJECT-CLAUDE.md"),
    ("docs/user-group-scan-20261211.md", None),
    ("docs/live-test-20260903.md", None),
    ("docs/m1-market-and-retest-20261214.md", None),
    ("docs/m0/m0-feasibility-report-20261214.md", None),
    ("docs/m0/m0-external-facts-20261214.md", None),
    ("docs/rebuild-spec-merge-plugin.md", None),
    ("docs/rebuild-spec-frontend-plugins.md", None),
    ("docs/manual-merge-plugin.txt", None),
    ("docs/manual-split-rows.txt", None),
    ("docs/manual-split-to-table.txt", None),
]
# 外部事实原文摘录，按时间顺序拼进 external-facts.md
FACT_FILES = [
    "docs/reviews/2026-12-11-review-prd-v2.4-external-facts.md",
    "docs/reviews/2026-12-11-prd-v2.5-external-facts.md",
    "docs/reviews/2026-12-11-prd-v2.6-external-facts.md",
]
FACT_PART_NAMES = ["戊", "己", "庚", "辛", "壬"]


def sha256_file(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def read_lines(path):
    return open(path, encoding="utf-8").read().split("\n")


def find_review_files(version):
    """在 docs/reviews/ 里按文件名找上一轮的评审报告和被评审的 PRD 快照。"""
    names = sorted(os.listdir(os.path.join(REPO, "docs/reviews")))
    reports = [n for n in names if n.endswith("-review-prd-%s.md" % version)]
    snaps = [n for n in names if n.endswith("-prd-%s-reviewed-snapshot.md" % version)]
    return reports, snaps


def build_evidence_index(prd_lines, digest_lines):
    """PRD 里引用的每个位置号 → 纪要里含同一位置号的全部行。"""
    id_re = re.compile(r"(?<![\w\\])#(\d{4,5})(?!\d)")
    cited = {}
    for n, line in enumerate(prd_lines, 1):
        for m in id_re.finditer(line):
            cited.setdefault(m.group(1), []).append(n)
    out = [
        "# 对照表：PRD 引用与位置号 → 调研纪要原文行",
        "",
        "> 本文件由脚本机械生成，没有任何人工筛选或解读。",
        "> 左侧是 PRD 中出现的 `#位置号`；右侧是 `docs/user-group-scan-20261211.md` 里包含同一位置号的全部行",
        "（行号为该文件行号，过长的行截断到 %d 个字符）。" % MAX_LINE,
        "> 一个位置号在纪要里可能对应多行。纪要本身是对群消息的归纳和短引，不是逐字稿。",
        "",
        "## 一、位置号引用",
        "",
    ]
    missing = []
    for i in sorted(cited, key=int):
        hits = [n for n, l in enumerate(digest_lines, 1) if re.search(r"(?<!\d)#%s(?!\d)" % i, l)]
        out.append("### #%s" % i)
        out.append("")
        out.append("- PRD 出现行：%s" % "、".join(str(n) for n in sorted(set(cited[i]))))
        if not hits:
            missing.append(i)
            out.append("- 纪要里**没有**这一条：PRD 引用了它，但纪要全文找不到这个位置号")
        for n in hits:
            text = digest_lines[n - 1]
            if len(text) > MAX_LINE:
                text = text[:MAX_LINE] + " …（截断）"
            out.append("- 纪要第 %d 行：%s" % (n, text))
        out.append("")
    out += ["## 二、PRD 引用了、纪要里找不到的位置号", "",
            ("没有。PRD 引用的 %d 个位置号，在纪要里都找得到。" % len(cited)) if not missing
            else "、".join("#" + i for i in missing), ""]
    return "\n".join(out), len(cited), len(missing)


def demote(text):
    """把一份摘录文件并进大文件：去掉一级标题，其余标题各降一级。"""
    lines = text.split("\n")
    body = [l for l in lines[1:]] if lines and lines[0].startswith("# ") else lines
    return "\n".join(("#" + l) if l.startswith("#") else l for l in body).strip("\n")


def excerpt_by_keyword(path, pattern):
    """按关键词整行摘录，带行号。只摘命中行，不改写。"""
    rx = re.compile(pattern)
    raw = open(path, "rb").read()
    lines = raw.decode("utf-8").split("\n")
    picked = ["L%d| %s" % (i + 1, l) for i, l in enumerate(lines) if rx.search(l)]
    head = "- 来源文件：%s；共 %d 行；sha256 前 16 位 `%s`；按关键词 `/%s/` 命中整行，共 %d 行" % (
        os.path.basename(path), len(lines), hashlib.sha256(raw).hexdigest()[:16], pattern, len(picked))
    return "\n".join([head, "", "~~~text"] + picked + ["~~~"])


def excerpt_workflow_rules():
    """只摘 PRD 第 14 节引用的研发流程条文：全局规范第四节里 B 端的两行流程和切轨点，工作流指南里「新项目 0→1」到「存量项目」那一段。"""
    out = ["- 来源：全局开发规范第四节（B 端项目的两行流程原文与切轨点）。只摘被 PRD 第 14 节引用的行，行号为该文件行号", "",
           "~~~text"]
    for i, l in enumerate(read_lines(GLOBAL_CLAUDE), 1):
        if l.startswith("   新项目：") or l.startswith("   存量项目：") or l.startswith("   ⚠️ **切轨点**"):
            out.append("L%d| %s" % (i, l))
    out += ["~~~", "", "- 来源：工作流指南里「新项目 0→1」的十个步骤和「存量项目」一段。行号为该文件行号", "", "~~~text"]
    lines = read_lines(WORKFLOW_GUIDE)
    start = next(i for i, l in enumerate(lines) if l.startswith("### 新项目"))
    end = next(i for i, l in enumerate(lines) if i > start and l.startswith("### ") and "存量" in l)
    # 「存量项目」标题之后隔着空行才是那一段正文，要到下一个空行为止
    last = end + 1
    while last < len(lines) and not lines[last].strip():
        last += 1
    while last < len(lines) and lines[last].strip():
        last += 1
    for i in range(start, last):
        out.append("L%d| %s" % (i + 1, lines[i]))
    out.append("~~~")
    return "\n".join(out)


def build_external_facts():
    parts = []
    base = open(os.path.join(REPO, FACT_FILES[0]), encoding="utf-8").read().strip("\n").split("\n")
    if not base[0].startswith("# "):
        sys.exit("%s 的第一行不是一级标题，拼接时没法换标题" % FACT_FILES[0])
    # 仓库里那份的标题写的是「第三轮评审用」；拼进新的工作区时只换这一行标题并加一句说明，其余原样
    base[0] = "# 外部事实原文摘录"
    base.insert(1, "")
    base.insert(2, "> 本文件由脚本拼接。甲到丁是第三轮评审时给评审方看的摘录，原样沿用；戊、己是之后起草时补查的；"
                   "庚是所在工作区现状的补充摘录；辛是研发流程规范的条文。各部分内部的结构保持原文件的样子。")
    parts.append("\n".join(base))
    for name, rel in zip(FACT_PART_NAMES, FACT_FILES[1:]):
        text = open(os.path.join(REPO, rel), encoding="utf-8").read()
        parts.append("# %s、PRD %s 新增事实的原文摘录（原文件全文）\n\n%s" % (
            name, re.search(r"prd-(v[\d.]+)-external", rel).group(1), demote(text)))
    parent_note = excerpt_by_keyword(
        os.path.join(PARENT_DIR, "CLAUDE.md"), r"snapdiff\.app|vercel\.app")
    context_note = excerpt_by_keyword(os.path.join(PARENT_DIR, "CONTEXT.md"), r"认证通过|入驻已完成")
    parts.append("# %s、所在工作区现状的补充摘录（%s 重新摘录）\n\n"
                 "上面「丁」是此前摘的。之后上一级目录的 CLAUDE.md 改过一处（合并拆分产品的域名说明），这里按关键词重新摘录，以这里为准。\n\n%s\n\n%s" % (
                     FACT_PART_NAMES[len(FACT_FILES) - 1], datetime.date.today().isoformat(), parent_note, context_note))
    parts.append("# %s、研发流程规范的原文（只摘 PRD 第 14 节引用的那几行）\n\n%s" % (
        FACT_PART_NAMES[len(FACT_FILES)], excerpt_workflow_rules()))
    return "\n\n---\n\n".join(parts) + "\n"


def main():
    ap = argparse.ArgumentParser(description="给跨模型独立评审搭一个自包含的只读工作区")
    ap.add_argument("--workspace", required=True, help="工作区目录，必须不存在或为空")
    ap.add_argument("--version", required=True, help="被评审的 PRD 版本号，例如 v2.6")
    ap.add_argument("--previous", required=True, help="上一轮被评审的版本号，例如 v2.4；用来定位上一轮的报告和快照")
    args = ap.parse_args()

    ws = os.path.abspath(args.workspace)
    if os.path.exists(ws) and os.listdir(ws):
        sys.exit("工作区 %s 已存在且不是空目录，拒绝覆盖" % ws)
    if os.path.realpath(ws).startswith(os.path.realpath(REPO) + os.sep):
        sys.exit("工作区不能建在仓库里面")
    reports, snaps = find_review_files(args.previous)
    if len(reports) != 1 or len(snaps) != 1:
        sys.exit("上一轮（%s）的评审报告或快照没有恰好一份：报告 %s，快照 %s" % (args.previous, reports, snaps))
    if not os.path.isdir(SKILL_DIR):
        sys.exit("找不到评审框架目录 %s" % SKILL_DIR)
    os.makedirs(os.path.join(ws, "docs", "reviews"))
    os.makedirs(os.path.join(ws, "check-prd", "references"))

    # 1. 仓库材料
    for rel, target in COPIES:
        src = os.path.join(REPO, rel)
        dst = os.path.join(ws, target or rel)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        shutil.copyfile(src, dst)
    m0_ev_dir = os.path.join(REPO, "docs", "m0", "evidence")
    if os.path.isdir(m0_ev_dir):
        os.makedirs(os.path.join(ws, "docs", "m0", "evidence"), exist_ok=True)
        for fn in sorted(os.listdir(m0_ev_dir)):
            if fn.endswith(".json"):
                shutil.copyfile(os.path.join(m0_ev_dir, fn), os.path.join(ws, "docs", "m0", "evidence", fn))
    for name in reports + snaps:
        shutil.copyfile(os.path.join(REPO, "docs", "reviews", name), os.path.join(ws, "docs", "reviews", name))
    # 2. 评审框架：只要 SKILL.md 和 references/
    shutil.copyfile(os.path.join(SKILL_DIR, "SKILL.md"), os.path.join(ws, "check-prd", "SKILL.md"))
    for root, _dirs, files in os.walk(os.path.join(SKILL_DIR, "references")):
        rel = os.path.relpath(root, SKILL_DIR)
        os.makedirs(os.path.join(ws, "check-prd", rel), exist_ok=True)
        for f in files:
            shutil.copyfile(os.path.join(root, f), os.path.join(ws, "check-prd", rel, f))
    # 3. 机械生成的两份
    prd_lines = read_lines(os.path.join(ws, "PRD.md"))
    digest_lines = read_lines(os.path.join(ws, "docs", "user-group-scan-20261211.md"))
    index, n_ids, n_miss = build_evidence_index(prd_lines, digest_lines)
    open(os.path.join(ws, "evidence-index.md"), "w", encoding="utf-8").write(index)
    facts = build_external_facts()
    open(os.path.join(ws, "external-facts.md"), "w", encoding="utf-8").write(facts)

    # 4. 工作区的 AGENTS.md
    agents = """# 本工作区的规则（评审方必读）

你是在一个**只读**的自包含工作区里做评审。工作区在临时目录下，与任何代码仓库无关。

## 边界

- 只读。不创建、不修改、不删除任何文件。
- 不要运行任何终端命令。本会话没有放行终端命令，调用都会被拒。**工具调用被拒就跳过，在报告末尾注明你没能读到什么，不要换方式重试。**
- 只读本工作区根目录以内的文件，不要去读上级目录或工作区以外的任何路径。
- 你不能联网。工作区里的文件是你唯一的信息来源。

## 文件清单

- `PRD.md`：被评审的 PRD（%(version)s）。
- `CHANGELOG.md`：历次版本修订与跨模型评审回填记录（含 v2.9 → v2.10 的 M0 回填摘要）。
- `PROJECT-CLAUDE.md`：该项目的说明文件。它与 PRD 冲突时以 PRD 为准，冲突本身可以算一条发现。
- `check-prd/SKILL.md`、`check-prd/references/`：评审框架，先读 `check-prd/SKILL.md`。
- `docs/user-group-scan-20261211.md`：原作者用户群的调研纪要。PRD 里的「#位置号」都指向它。
- `docs/live-test-20260903.md`：原版插件的实测（2026-09-03）。
- `docs/m1-market-and-retest-20261214.md`：M-1 市场扫描与原版 5 插件复测报告（2026-12-14）。
- `docs/m0/m0-feasibility-report-20261214.md`、`docs/m0/m0-external-facts-20261214.md`、`docs/m0/evidence/*.json`：M0（23 项）可行性验证报告、外部官方原文摘录与真机实测原始 JSON 证据。
- `docs/rebuild-spec-merge-plugin.md`、`docs/rebuild-spec-frontend-plugins.md`：两份功能规格书。
- `docs/manual-merge-plugin.txt`、`docs/manual-split-rows.txt`、`docs/manual-split-to-table.txt`：原版手册全文。
- `docs/reviews/%(report)s`：上一轮的评审报告。
- `docs/reviews/%(snapshot)s`：上一轮被评审的 PRD 原文，上一轮报告里的行号指向它。
- `evidence-index.md`：脚本机械生成的对照表，PRD 引用的每个位置号在纪要里的原文行。
- `external-facts.md`：PRD 引用的外部事实的原文摘录（Vercel 文档与服务条款、npm、工作区现状、研发流程条文）。
- `AGENTS.md`：本文件。

## 关于材料

- `PRD.md` 里的相对链接是按原仓库写的，在本工作区里多数不存在。它引用的外部事实原文在 `external-facts.md`，引用的群消息原文行在 `evidence-index.md`，引用的手册全文在 `docs/manual-*.txt`。
- 上一轮报告里指向其它文件的链接（例如 `../live-test-20260903.md`、`../CLAUDE.md`），请对应到本工作区的 `docs/live-test-20260903.md`、`PROJECT-CLAUDE.md`。
- 更早两轮的评审报告没有放进来，它们的处置写在 PRD 开头的「评审回填记录」「第二轮评审回填记录」里。
""" % {"version": args.version, "report": reports[0], "snapshot": snaps[0]}
    open(os.path.join(ws, "AGENTS.md"), "w", encoding="utf-8").write(agents)

    # 5. 清单与校验值
    total = 0
    for root, _dirs, files in sorted(os.walk(ws)):
        for f in sorted(files):
            p = os.path.join(root, f)
            size = os.path.getsize(p)
            total += size
            print("%s  %7d  %s" % (sha256_file(p)[:16], size, os.path.relpath(p, ws)))
    print("工作区：%s；文件 %d 个，共 %d 字节" % (ws, sum(len(fs) for _r, _d, fs in os.walk(ws)), total))
    print("对照表：位置号 %d 个，纪要里找不到的 %d 个" % (n_ids, n_miss))


if __name__ == "__main__":
    main()
