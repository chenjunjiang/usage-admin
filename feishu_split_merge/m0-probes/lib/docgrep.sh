#!/usr/bin/env bash
# 用 /browse 打开飞书官方文档页，按关键词摘句。
# 飞书系域名对 HTTP 抓取反爬，只能走真实浏览器；页面正文是一整行，直接 grep 会撑爆输出，
# 所以这里按「命中位置 ± 上下文字数」切片、去重、限量后再打印。
#
# 用法：docgrep.sh <URL> <正则> [上下文字数=90] [最多条数=25]
# 退出码：0 = 至少命中 1 条；3 = 打开页面后不是文档正文（多半是登录失效或 404）
set -euo pipefail

URL="${1:?缺少 URL}"
PATTERN="${2:?缺少正则}"
CTX="${3:-90}"
LIMIT="${4:-25}"
BROWSE="${B:-/Users/chenjunjiang/.claude/skills/gstack/browse/dist/browse}"

"$BROWSE" goto "$URL" >/dev/null 2>&1
sleep 3

TITLE="$("$BROWSE" js 'document.title' 2>/dev/null | tr -d '\n')"
TEXT="$("$BROWSE" text 2>/dev/null)"

export TITLE PATTERN CTX LIMIT
printf '%s' "$TEXT" | python3 -I -c '
import os, re, sys

title = os.environ["TITLE"]
pattern = os.environ["PATTERN"]
ctx = int(os.environ["CTX"])
limit = int(os.environ["LIMIT"])
text = sys.stdin.read()

print(f"【页面】{title}（正文 {len(text)} 字）")
if len(text) < 1500:
    # 正文过短，多半没拿到文档内容
    print("【异常】正文过短，疑似未加载或被重定向：", text[:300])
    sys.exit(3)

spans = []
for m in re.finditer(pattern, text):
    s, e = max(0, m.start() - ctx), min(len(text), m.end() + ctx)
    if spans and s <= spans[-1][1]:
        spans[-1][1] = max(spans[-1][1], e)
    else:
        spans.append([s, e])

seen = set()
shown = 0
for s, e in spans:
    snippet = re.sub(r"\s+", " ", text[s:e]).strip()
    key = snippet[:60]
    if key in seen:
        continue
    seen.add(key)
    shown += 1
    print(f"[{shown}] …{snippet}…")
    if shown >= limit:
        print(f"（已到上限 {limit} 条，后面还有 {len(spans) - shown} 处未显示）")
        break

sys.exit(0 if shown else 1)
'
