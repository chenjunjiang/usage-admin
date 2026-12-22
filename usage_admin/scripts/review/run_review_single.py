# -*- coding: utf-8 -*-
"""单次调用送审：把 build_review_pack.py 拼好的整条消息经 Antigravity 发给别的模型评审。

为什么单次调用（2026-12-15 实测，见家族记忆 antigravity-headless-review）：Opus 多回合读文件
两分钟能烧掉五小时窗口的 44%；材料一次给全、不调用工具，成本有上界（实测 <1%）。

用法：
    python3 -I scripts/review/run_review_single.py --message /tmp/usage-review-r1/pack.md \
        --model claude-opus-5-5-high --prefix /tmp/usage-review-r1/run [--timeout 30m] [--dry-run]

产物：<prefix>-out.md（报告）、-err.txt、-usage.txt（前后额度）、.pid、.log；--dry-run 只量消息不发。
退出码：模型正常返回 0，否则 1。
"""
import argparse
import datetime
import os
import subprocess
import sys

AGY = "/Users/chenjunjiang/.local/bin/agy"


def usage_snapshot():
    r = subprocess.run([AGY, "usage"], capture_output=True, text=True)
    return "\n".join(" ".join(l.split()) for l in r.stdout.splitlines() if l.strip())


def main():
    ap = argparse.ArgumentParser(description="usage_admin 方案评审·单次调用送审")
    ap.add_argument("--message", required=True, help="build_review_pack.py 产出的整条消息文件")
    ap.add_argument("--model", required=True, help="agy models 里的模型名")
    ap.add_argument("--prefix", required=True, help="产物路径前缀")
    ap.add_argument("--timeout", default="30m")
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    prompt = open(a.message, encoding="utf-8").read()
    size = len(prompt.encode("utf-8"))
    if size > 150 * 1024:
        sys.exit("消息 %d 字节超 150 KB，会被网关静默截断，拒绝发送" % size)
    open(a.prefix + "-prompt.md", "w", encoding="utf-8").write(prompt)
    print("消息全长 %d 字节" % size, flush=True)
    if a.dry_run:
        return 0

    empty = subprocess.run(["mktemp", "-d", "/tmp/usage-review-empty.XXXXXX"], capture_output=True, text=True, check=True).stdout.strip()
    before = usage_snapshot()
    started = datetime.datetime.now()
    with open(a.prefix + "-out.md", "w") as out, open(a.prefix + "-err.txt", "w") as err:
        proc = subprocess.Popen([AGY, "--model", a.model, "--mode", "plan", "--sandbox", "--output-format", "text",
                                 "--print-timeout", a.timeout, "--log-file", a.prefix + ".log", "--print", prompt],
                                cwd=empty, stdout=out, stderr=err)
        open(a.prefix + ".pid", "w").write(str(proc.pid))
        code = proc.wait()
    open(a.prefix + "-err.txt", "a").write("退出码: %d\n" % code)
    open(a.prefix + "-usage.txt", "w", encoding="utf-8").write(
        "模型：%s\n开始：%s\n结束：%s\n用时：%s\n退出码：%d\n\n--- 开跑前 ---\n%s\n\n--- 结束后 ---\n%s\n" % (
            a.model, started.strftime("%Y-%m-%d %H:%M:%S"), datetime.datetime.now().strftime("%H:%M:%S"),
            str(datetime.datetime.now() - started).split(".")[0], code, before, usage_snapshot()))
    print("模型返回，退出码 %d；报告 %d 字节，用时 %s" % (
        code, os.path.getsize(a.prefix + "-out.md"), str(datetime.datetime.now() - started).split(".")[0]))
    return 0 if code == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
