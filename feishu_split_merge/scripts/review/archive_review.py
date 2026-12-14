# -*- coding: utf-8 -*-
"""跨模型独立评审跑完之后的收尾：核对工作区没被改动，把评审输出和配套材料存档进 docs/reviews/。

用法（<版本> 例如 v2.6）：
    python3 -I scripts/review/archive_review.py check  --workspace /tmp/fsg-review-v26 --manifest <开跑前打印的清单文件>
    python3 -I scripts/review/archive_review.py report --workspace /tmp/fsg-review-v26 --output <评审输出文件> \
            --version <版本> --model gemini-4-neon --header <头部说明文件>
    python3 -I scripts/review/archive_review.py facts  --workspace /tmp/fsg-review-v26 --version <版本>
    python3 -I scripts/review/archive_review.py index  --workspace /tmp/fsg-review-v26 --version <版本>

四个子命令各做一件事：
  check   重新计算工作区每个文件的校验值，与开跑前的清单逐个比对，报告被改动、新增、删除的文件；
          同时核对工作区里的 PRD 与仓库里的 PRD 是否逐字节相同。
  report  存档评审报告原文：去掉包住整份报告的外层代码围栏；把指向工作区的文件链接改成仓库内的相对路径；
          最前面加一段存档说明（说明文字单独放在一个文件里）。被评审的 PRD 快照也一并存档。
  facts   存档给评审方看的外部事实摘录。末尾「研发流程规范的原文」一部分摘自本机的全局规范，属于个人配置，
          存档时整段切掉，并在开头注明。
  index   存档机械生成的「位置号 → 纪要原文行」对照表。

存档只做格式处理和链接改写，不改评审方和原文的任何内容。日期取当天。
"""
import argparse
import datetime
import hashlib
import os
import re
import sys

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
REVIEWS = os.path.join(REPO, "docs", "reviews")
SKILL_DIR = os.path.expanduser("~/.claude/skills/check-prd")
RULES_NOTE = "按先后顺序替换，先长后短"


def sha256(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def today():
    return datetime.date.today().isoformat()


def check(ws, manifest):
    expected = {}
    for line in open(manifest, encoding="utf-8"):
        m = re.match(r"^([0-9a-f]{16})\s+(\d+)\s+(.+)$", line.rstrip("\n"))
        if m:
            expected[m.group(3)] = (m.group(1), int(m.group(2)))
    actual = {}
    for root, _dirs, files in os.walk(ws):
        for f in files:
            p = os.path.join(root, f)
            actual[os.path.relpath(p, ws)] = (sha256(p)[:16], os.path.getsize(p))
    changed = sorted(n for n in expected if n in actual and expected[n] != actual[n])
    added = sorted(set(actual) - set(expected))
    removed = sorted(set(expected) - set(actual))
    same_prd = sha256(os.path.join(ws, "PRD.md")) == sha256(os.path.join(REPO, "PRD.md"))
    print("工作区文件 %d 个：被改动 %d 个，新增 %d 个，删除 %d 个" % (len(actual), len(changed), len(added), len(removed)))
    for name, group in (("改动", changed), ("新增", added), ("删除", removed)):
        for n in group:
            print("  %s：%s" % (name, n))
    print("工作区的 PRD 与仓库里的 PRD 逐字节相同：%s" % ("是" if same_prd else "否"))
    return 0 if not (changed or added or removed) and same_prd else 1


def link_rules(ws, date, version):
    base = "file://" + ws + "/"
    return [
        (base + "docs/reviews/", ""),                       # 上一轮的报告和快照，文件名不变
        (base + "PRD.md", "%s-prd-%s-reviewed-snapshot.md" % (date, version)),
        (base + "PROJECT-CLAUDE.md", "../CLAUDE.md"),
        (base + "CHANGELOG.md", "../../CHANGELOG.md"),   # v2.10 起工作区带上了修订日志
        (base + "docs/", "../"),
        (base + "evidence-index.md", "%s-review-prd-%s-evidence-index.md" % (date, version)),
        (base + "external-facts.md", "%s-review-prd-%s-external-facts.md" % (date, version)),
        (base + "check-prd/", "~/.claude/skills/check-prd/"),
        (base + "AGENTS.md", "../../scripts/review/build_review_workspace.py"),
    ]


def report(ws, output, version, model, header_path):
    text = open(output, encoding="utf-8").read()
    lines = text.split("\n")
    while lines and not lines[0].strip():
        lines.pop(0)
    while lines and not lines[-1].strip():
        lines.pop()
    # 外层围栏：第一条标题之后紧跟的 ```text，以及与之配对的最后一行 ```
    outer = next((i for i, l in enumerate(lines[:5]) if l.strip() == "```text" and i > 0), None)
    note = ""
    if outer is not None and lines[-1].strip() == "```":
        lines = lines[:outer] + lines[outer + 1:-1]
        note = "去掉了包住整份报告的外层代码围栏；"
    body = "\n".join(lines)
    counts = []
    for old, new in link_rules(ws, today(), version):
        counts.append((old.split("/")[-1] or old[-30:], body.count(old)))
        body = body.replace(old, new)
    left = body.count("file://" + ws)
    header = open(header_path, encoding="utf-8").read().rstrip("\n")
    out = header + "\n\n---\n\n" + body + "\n"
    name = "%s-antigravity-%s-review-prd-%s.md" % (today(), model, version)
    dst = os.path.join(REVIEWS, name)
    if os.path.exists(dst):
        sys.exit("要写入的 %s 已经存在，拒绝覆盖" % name)
    open(dst, "w", encoding="utf-8").write(out)
    fences = sum(1 for l in body.split("\n") if l.strip().startswith("```"))
    print("已存档 %s：%d 行，%d 字节" % (name, out.count("\n"), len(out.encode("utf-8"))))
    print("围栏标记 %d 个（偶数才成对）；%s" % (fences, note or "没有外层围栏"))
    for key, n in counts:
        print("  链接改写 %-40s %d 处" % (key, n))
    print("  残留的工作区链接：%d 处" % left)
    # 被评审的 PRD 快照
    snap = os.path.join(REVIEWS, "%s-prd-%s-reviewed-snapshot.md" % (today(), version))
    if os.path.exists(snap):
        print("PRD 快照 %s 已存在，没有覆盖" % os.path.basename(snap))
    else:
        src = os.path.join(ws, "PRD.md")
        if sha256(src) != sha256(os.path.join(REPO, "PRD.md")):
            sys.exit("工作区的 PRD 与仓库里的 PRD 不一样，快照取工作区里被评审的那一份；请先核对")
        open(snap, "wb").write(open(src, "rb").read())
        print("已存档 PRD 快照：%s，sha256 %s" % (os.path.basename(snap), sha256(snap)))
    return 0 if left == 0 else 1


def facts(ws, version):
    text = open(os.path.join(ws, "external-facts.md"), encoding="utf-8").read()
    # 切掉「研发流程规范的原文」一部分（从它的分隔线起，到文件末尾）
    m = re.search(r"\n---\n\n# [^\n]*研发流程规范的原文[^\n]*\n", text)
    if not m:
        sys.exit("没有找到「研发流程规范的原文」一部分，拒绝存档")
    kept = text[:m.start()].rstrip("\n") + "\n"
    note = ("> 存档说明：这是评审方看到的 `external-facts.md`。原文件末尾还有「研发流程规范的原文」一部分，"
            "摘自本机的全局规范（个人配置），不存进项目仓库；PRD 第 14 节引用的那几行流程条文，PRD 里已经照录。"
            "其余部分原样保留，由脚本拼接。\n\n")
    lines = kept.split("\n")
    out = lines[0] + "\n\n" + note + "\n".join(lines[1:]).lstrip("\n")
    name = "%s-review-prd-%s-external-facts.md" % (today(), version)
    dst = os.path.join(REVIEWS, name)
    if os.path.exists(dst):
        sys.exit("要写入的 %s 已经存在，拒绝覆盖" % name)
    open(dst, "w", encoding="utf-8").write(out)
    tilde = sum(1 for l in out.split("\n") if l.strip() in ("~~~", "~~~text"))
    print("已存档 %s：%d 字节（去掉了研发流程条文一部分）" % (name, len(out.encode("utf-8"))))
    print("  还以「# 」开头并含「研发流程规范」的行：%d；波浪线围栏标记 %d 个（偶数才成对）" % (
        sum(1 for l in out.split("\n") if l.startswith("# ") and "研发流程规范" in l), tilde))
    return 0


def index(ws, version):
    text = open(os.path.join(ws, "evidence-index.md"), encoding="utf-8").read()
    note = ("> 存档说明：这是评审方看到的对照表，由 `scripts/review/build_review_workspace.py` 机械生成，针对被评审的 PRD 快照；"
            "「PRD 出现行」的行号以那份快照为准。\n\n")
    lines = text.split("\n")
    out = lines[0] + "\n\n" + note + "\n".join(lines[1:]).lstrip("\n")
    name = "%s-review-prd-%s-evidence-index.md" % (today(), version)
    dst = os.path.join(REVIEWS, name)
    if os.path.exists(dst):
        sys.exit("要写入的 %s 已经存在，拒绝覆盖" % name)
    open(dst, "w", encoding="utf-8").write(out)
    print("已存档 %s：%d 行，%d 字节" % (name, out.count("\n"), len(out.encode("utf-8"))))
    return 0


def main():
    ap = argparse.ArgumentParser(description="独立评审的收尾：核对工作区、存档报告和配套材料")
    ap.add_argument("action", choices=["check", "report", "facts", "index"])
    ap.add_argument("--workspace", required=True)
    ap.add_argument("--manifest", help="check 用：开跑前打印的文件清单")
    ap.add_argument("--output", help="report 用：评审方的原始输出文件")
    ap.add_argument("--version", help="被评审的 PRD 版本号")
    ap.add_argument("--model", default="model", help="report 用：模型名，用在报告的文件名里")
    ap.add_argument("--header", help="report 用：存档说明所在的文件")
    a = ap.parse_args()
    ws = os.path.abspath(a.workspace)
    if not os.path.isdir(ws):
        sys.exit("工作区 %s 不存在" % ws)
    if a.action == "check":
        if not a.manifest:
            sys.exit("check 需要 --manifest")
        return check(ws, a.manifest)
    if not a.version:
        sys.exit("需要 --version")
    if a.action == "report":
        if not (a.output and a.header):
            sys.exit("report 需要 --output 和 --header")
        return report(ws, a.output, a.version, a.model, a.header)
    return facts(ws, a.version) if a.action == "facts" else index(ws, a.version)


if __name__ == "__main__":
    sys.exit(main())
