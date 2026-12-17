# -*- coding: utf-8 -*-
"""原型的跨模型独立评审，单次调用版：把材料全部放进一条消息，让模型不调用工具、一次读完直接出报告。

为什么要有这一版（2026-12-15 实测）：Claude Opus 5.5 在 Antigravity 里每调用一轮工具，至少吃掉「Claude and GPT」
五小时窗口的 3%，上下文越长越贵；让它自己分段读 2500 行的材料，两分钟就用掉 44%，报告还没开始写。
材料一次给全，只调用一次，成本有上界。

用法：
    python3 -I scripts/review/run_prototype_review_single.py --workspace /tmp/moge-review-proto-r1 --round r1 \\
        --model claude-opus-5-5-high

材料取自 build_prototype_review_workspace.py 搭好的工作区：outline.md、prd-excerpts.md 里的第 5 节和里程碑行、
design/DESIGN.md、design/states.md。提示词模板是同目录的 prompt-prototype-<轮次>-single.md。
产物（<前缀> 默认在 /tmp 下按轮次命名）：<前缀>-prompt.md（实际发出的整条消息）、<前缀>-out.md（报告）、
<前缀>-err.txt（错误流）、<前缀>-usage.txt（前后额度）、<前缀>.pid、<前缀>.log。
模型在一个空目录里运行，工作区之外没有东西可读。退出码：模型正常返回 0，否则 1。
"""
import argparse
import datetime
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
AGY = "/Users/chenjunjiang/.local/bin/agy"


def usage():
    r = subprocess.run([AGY, "usage"], capture_output=True, text=True)
    return "\n".join(" ".join(l.split()) for l in r.stdout.splitlines() if l.strip())


def fill_template(template, outline, prd, design, states):
    """把四份材料填进提示词模板；模板里留下没替换的占位就报错。"""
    prompt = open(template, encoding="utf-8").read()
    for key, val in (("outline", outline), ("prd", prd), ("design", design), ("states", states)):
        prompt = prompt.replace("{{%s}}" % key, val)
    left = re.findall(r"\{\{\w+\}\}", prompt)
    if left:
        sys.exit("提示词里还有没替换的占位：%s" % left)
    return prompt


def prompt_bytes(outline, prd, design, states, template):
    """只用来量体积：填不好的占位（如果有）按 10 个字节算。"""
    try:
        return fill_template(template, outline, prd, design, states)
    except SystemExit:
        return open(template, encoding="utf-8").read().replace("{{outline}}", outline).replace("{{prd}}", prd) \
            .replace("{{design}}", design).replace("{{states}}", states) + "x" * 40


def main():
    ap = argparse.ArgumentParser(description="原型的跨模型独立评审（单次调用版）")
    ap.add_argument("--workspace", required=True, help="build_prototype_review_workspace.py 搭好的工作区")
    ap.add_argument("--round", required=True, help="轮次，例如 r1；用来找提示词模板和命名产物")
    ap.add_argument("--model", required=True, help="模型名，用 agy models 查看")
    ap.add_argument("--out-prefix", default=None, help="产物路径前缀，默认 /tmp/moge-review-<轮次>-single")
    ap.add_argument("--timeout", default="30m", help="单次调用的时限")
    ap.add_argument("--dry-run", action="store_true", help="只拼好消息、写出 <前缀>-prompt.md 并报体积，不调用模型")
    ap.add_argument("--prd-mode", choices=["section5", "whole"], default="section5",
                    help="section5（默认）：从摘录里只取 PRD 第 5 节整节和里程碑行，材料来自 build_prototype_review_workspace.py；"
                         "whole：摘录文件原样放进消息，材料来自 build_prototype_review_pack.py（只摘了指定的行）")
    a = ap.parse_args()

    ws = os.path.abspath(a.workspace)
    prefix = a.out_prefix or os.path.join("/tmp", "moge-review-%s-single" % a.round)
    template = os.path.join(HERE, "prompt-prototype-%s-single.md" % a.round)
    if not os.path.isfile(template):
        sys.exit("找不到提示词模板 %s" % template)
    outline = open(os.path.join(ws, "outline.md"), encoding="utf-8").read().strip()
    prd = open(os.path.join(ws, "prd-excerpts.md"), encoding="utf-8").read()
    if a.prd_mode == "section5":
        # 只要第 5 节，以及第 14 节里含 M0.5 的行。摘录文件的每一节以「空行 + 一行等号 + 标题 + 一行等号」开头，
        # 按空行后的等号行切，标题和正文才落在同一段里
        secs = re.split(r"\n\n(?=={8}\n)", prd)
        keep = [s for s in secs if re.search(r"^## 5\. ", s, re.M) or "含「M0" in s]
        if len(keep) != 2:
            sys.exit("PRD 摘录里没有正好切出第 5 节和里程碑行两段，实际 %d 段" % len(keep))
        # 第 5 节必须整节都在：标题里写了行号范围，首尾两行都要在
        m = re.search(r"（PRD 第 (\d+)–(\d+) 行）", keep[0])
        if not m or ("\n%s|" % m.group(1)) not in keep[0] or ("\n%s|" % m.group(2)) not in keep[0]:
            sys.exit("PRD 第 5 节没有整节切出来（首行或末行缺失），拒绝发送")
        prd = "# PRD 摘录（行首数字是 PRD 行号，表格式 Markdown 当纯文本看）\n\n" + "\n\n".join(s.strip() for s in keep)
    else:
        # 行首带 PRD 行号的行才算摘录；一行都没有说明文件不对
        if not re.search(r"^\d+\|", prd, re.M):
            sys.exit("PRD 摘录里没有带行号的行，拒绝发送")
    # 一条消息有上限：网关会把超出部分悄悄截掉（第一轮丢了最后 56 KB）。超过 150 KB 就不发
    size = len(prompt_bytes(outline, prd, open(os.path.join(ws, "design", "DESIGN.md"), encoding="utf-8").read(),
                            open(os.path.join(ws, "design", "states.md"), encoding="utf-8").read(), template).encode())
    if size > 150 * 1024:
        sys.exit("拼出来的消息有 %d 字节，超过 150 KB，会被网关截断；缩小材料范围再跑" % size)
    design = open(os.path.join(ws, "design", "DESIGN.md"), encoding="utf-8").read().strip()
    states = open(os.path.join(ws, "design", "states.md"), encoding="utf-8").read().strip()
    for marker in ("材料一", "材料二", "材料三", "材料四"):
        if ("<<<<%s" % marker) in outline + prd + design + states:
            sys.exit("材料里出现了与起止标记相同的文字（%s），换标记再跑" % marker)
    prompt = fill_template(template, outline, prd, design, states)
    open(prefix + "-prompt.md", "w", encoding="utf-8").write(prompt)
    print("消息全长 %d 字节：文字版 %d，PRD 摘录 %d，设计规范 %d，状态清单 %d" % (
        len(prompt.encode()), len(outline.encode()), len(prd.encode()), len(design.encode()), len(states.encode())), flush=True)
    if a.dry_run:
        return 0

    empty = subprocess.run(["mktemp", "-d", "/tmp/moge-review-empty.XXXXXX"], capture_output=True, text=True, check=True).stdout.strip()
    before = usage()
    started = datetime.datetime.now()
    log = open(prefix + ".log", "w")
    with open(prefix + "-out.md", "w") as out, open(prefix + "-err.txt", "w") as err:
        proc = subprocess.Popen([AGY, "--model", a.model, "--mode", "plan", "--sandbox", "--output-format", "text",
                                 "--print-timeout", a.timeout, "--log-file", prefix + ".log", "--print", prompt],
                                cwd=empty, stdout=out, stderr=err)
        open(prefix + ".pid", "w").write(str(proc.pid))
        code = proc.wait()
        log.close()
    open(prefix + "-err.txt", "a").write("退出码: %d\n" % code)
    open(prefix + "-usage.txt", "w", encoding="utf-8").write(
        "模型：%s\n开始：%s\n结束：%s\n用时：%s\n退出码：%d\n\n--- 开跑前 ---\n%s\n\n--- 结束后 ---\n%s\n" % (
            a.model, started.strftime("%Y-%m-%d %H:%M:%S"), datetime.datetime.now().strftime("%H:%M:%S"),
            str(datetime.datetime.now() - started).split(".")[0], code, before, usage()))
    print("模型返回，退出码 %d；报告 %d 字节，用时 %s" % (code, os.path.getsize(prefix + "-out.md"), str(datetime.datetime.now() - started).split(".")[0]))
    return 0 if code == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
