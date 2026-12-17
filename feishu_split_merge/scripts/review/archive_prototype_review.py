# -*- coding: utf-8 -*-
"""原型的跨模型独立评审跑完之后的收尾：核对工作区没被改动，把评审输出和被评审的文字版存档进 docs/reviews/。

用法（<轮次> 例如 r1）：
    python3 -I scripts/review/archive_prototype_review.py manifest --workspace /tmp/moge-review-proto-r1 --out <清单文件>   # 开跑前
    python3 -I scripts/review/archive_prototype_review.py check   --workspace /tmp/moge-review-proto-r1 --manifest <清单文件>
    python3 -I scripts/review/archive_prototype_review.py report  --workspace /tmp/moge-review-proto-r1 --output <评审输出文件> \
            --round <轮次> --model claude-opus-5-5 --header <头部说明文件>

三个子命令各做一件事：
  manifest 把工作区每个文件的校验值和字节数写成清单（开跑前跑一次）。清单必须由脚本生成：2026-12-15 第二轮时
           手抄过一份，抄错了一个字母，白查了一遍「工作区被改动」；
  check   重新计算工作区每个文件的校验值，与开跑前的清单逐个比对，报告被改动、新增、删除的文件；
  report  存档评审报告原文：去掉包住整份报告的外层代码围栏；把指向工作区的文件链接改成仓库内的相对路径；
          最前面加一段存档说明（说明文字单独放在一个文件里）。被评审的原型文字版快照也一并存档。

存档只做格式处理和链接改写，不改评审方的任何内容。日期取当天。
"""
import argparse
import datetime
import hashlib
import os
import re
import sys

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
REVIEWS = os.path.join(REPO, "docs", "reviews")


def sha256(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()


def today():
    return datetime.date.today().isoformat()


def listing(ws):
    """{相对路径: (sha256 前 16 位, 字节数)}。manifest 和 check 用同一个算法，清单格式才对得上。"""
    out = {}
    for root, _dirs, files in os.walk(ws):
        for f in files:
            p = os.path.join(root, f)
            out[os.path.relpath(p, ws)] = (sha256(p)[:16], os.path.getsize(p))
    return out


def manifest(ws, out):
    rows = sorted(listing(ws).items())
    if not rows:
        sys.exit("工作区 %s 里没有文件" % ws)
    if os.path.exists(out):
        sys.exit("清单文件 %s 已经存在，拒绝覆盖" % out)
    with open(out, "w", encoding="utf-8") as fh:
        for name, (digest, size) in rows:
            fh.write("%s  %7d  %s\n" % (digest, size, name))
    print("已写入清单 %s：%d 个文件，合计 %d 字节。开跑后用 check 子命令核对工作区有没有被改动" % (
        out, len(rows), sum(size for _n, (_d, size) in rows)))
    return 0


def check(ws, manifest):
    expected = {}
    for line in open(manifest, encoding="utf-8"):
        m = re.match(r"^([0-9a-f]{16})\s+(\d+)\s+(.+)$", line.rstrip("\n"))
        if m:
            expected[m.group(3)] = (m.group(1), int(m.group(2)))
    if not expected:
        sys.exit("清单 %s 里没有一行能认出来，拒绝比对（空清单会把所有文件都报成「新增」）" % manifest)
    actual = listing(ws)
    changed = sorted(n for n in expected if n in actual and expected[n] != actual[n])
    added = sorted(set(actual) - set(expected))
    removed = sorted(set(expected) - set(actual))
    print("工作区文件 %d 个：被改动 %d 个，新增 %d 个，删除 %d 个" % (len(actual), len(changed), len(added), len(removed)))
    for name, group in (("改动", changed), ("新增", added), ("删除", removed)):
        for n in group:
            print("  %s：%s" % (name, n))
    return 0 if not (changed or added or removed) else 1


def report(ws, output, rnd, model, header_path):
    text = open(output, encoding="utf-8").read()
    lines = text.split("\n")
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
    date = today()
    base = "file://" + ws + "/"
    snap_name = "%s-prototype-m05a-%s-reviewed-outline.md" % (date, rnd)
    rules = [
        (base + "outline.md", snap_name),
        (base + "prd-excerpts.md", "../PRD.md"),                    # 摘录自仓库里的 PRD，行号一致
        (base + "design/", "../sdd/moge-suite/design/"),
        (base + "docs/", "../"),
        (base + "AGENTS.md", "../../scripts/review/build_prototype_review_workspace.py"),
    ]
    counts = []
    for old, new in rules:
        counts.append((old[len(base):], body.count(old)))
        body = body.replace(old, new)
    left = body.count("file://" + ws)
    header = open(header_path, encoding="utf-8").read().rstrip("\n")
    out = header + "\n\n---\n\n" + body + "\n"
    name = "%s-antigravity-%s-review-prototype-m05a-%s.md" % (date, model, rnd)
    dst = os.path.join(REVIEWS, name)
    if os.path.exists(dst):
        sys.exit("要写入的 %s 已经存在，拒绝覆盖" % name)
    open(dst, "w", encoding="utf-8").write(out)
    fences = sum(1 for l in body.split("\n") if l.strip().startswith("```"))
    print("已存档 %s：%d 行，%d 字节" % (name, out.count("\n"), len(out.encode("utf-8"))))
    print("围栏标记 %d 个（偶数才成对）；%s" % (fences, note or "没有外层围栏"))
    for key, n in counts:
        print("  链接改写 %-24s %d 处" % (key, n))
    print("  残留的工作区链接：%d 处" % left)
    # 被评审的原型文字版快照：取工作区里被评审的那一份
    snap = os.path.join(REVIEWS, snap_name)
    if os.path.exists(snap):
        print("文字版快照 %s 已存在，没有覆盖" % snap_name)
    else:
        src = os.path.join(ws, "outline.md")
        open(snap, "wb").write(open(src, "rb").read())
        cur = os.path.join(REPO, "docs", "sdd", "moge-suite", "design", "outline.md")
        same = "相同" if os.path.exists(cur) and sha256(cur) == sha256(src) else "不同（页面在评审开始后改过，报告里的行文以这份快照为准）"
        print("已存档文字版快照：%s，sha256 %s；与仓库当前的 design/outline.md %s" % (snap_name, sha256(snap)[:16], same))
    return 0 if left == 0 else 1


def main():
    ap = argparse.ArgumentParser(description="原型独立评审的收尾：核对工作区、存档报告和文字版快照")
    ap.add_argument("action", choices=["manifest", "check", "report"])
    ap.add_argument("--workspace", required=True)
    ap.add_argument("--out", help="manifest 用：清单写到哪个文件（不能已存在）")
    ap.add_argument("--manifest", help="check 用：manifest 子命令开跑前写的清单文件")
    ap.add_argument("--output", help="report 用：评审方的原始输出文件")
    ap.add_argument("--round", help="report 用：评审轮次，例如 r1")
    ap.add_argument("--model", default="model", help="report 用：模型名，用在报告的文件名里")
    ap.add_argument("--header", help="report 用：存档说明所在的文件")
    a = ap.parse_args()
    ws = os.path.abspath(a.workspace)
    if not os.path.isdir(ws):
        sys.exit("工作区 %s 不存在" % ws)
    if a.action == "manifest":
        if not a.out:
            sys.exit("manifest 需要 --out")
        return manifest(ws, a.out)
    if a.action == "check":
        if not a.manifest:
            sys.exit("check 需要 --manifest")
        return check(ws, a.manifest)
    if not (a.output and a.header and a.round):
        sys.exit("report 需要 --output、--header 和 --round")
    return report(ws, a.output, a.round, a.model, a.header)


if __name__ == "__main__":
    sys.exit(main())
