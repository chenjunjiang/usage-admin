#!/usr/bin/env python3
"""墨格原型文字版：把每个页面（含带参数的状态）渲染后的文字按结构导出成一个文件。

页面是 HTML 加脚本，通读一遍又长又难抓住重点；这里用无头浏览器把页面真实渲染出来，
再把看得见的文字和控件按层次写成纯文本。给不便于打开浏览器的人通读，也给技术方案阶段当页面清单。
导出的是中文浅色 360px 下的样子；英日文和深色模式只影响译文与配色，结构相同。

用法：
  python3 -I tools/dump-outline.py                     # 写 design/outline.md
  python3 -I tools/dump-outline.py --pages merge-once.html runs.html
只导出文字，不做判断，所以没有通过或不通过。只用标准库。
"""
import argparse
import datetime
import glob
import importlib.util
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SUITE = os.path.dirname(HERE)
OUT = os.path.join(SUITE, "design", "outline.md")
SCRIPT = "/tools/checks/dump-outline.js"  # 由预览服务提供；页面自己 fetch 后再执行（命令行按行求值，多行脚本不能直接注入）

# 版面矩阵、带参数的状态、浏览器调用方式都与体检脚本共用一份，避免两边各写一套后对不上
sys.dont_write_bytecode = True   # 不在 tools/ 下留 __pycache__（那个目录不进仓库，留着会被当成多余的文件）
_spec = importlib.util.spec_from_file_location("check_prototype", os.path.join(HERE, "check-prototype.py"))
_cp = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_cp)


def outline(page, query):
    """渲染一个页面状态，返回它的文字版。"""
    params = ["theme=light", "lang=zh-CN"] + ([query] if query else [])
    _cp.browse("viewport", "360x900")
    _cp.browse("goto", f"{_cp.BASE}/{page}?{'&'.join(params)}")
    _cp.browse("wait", "--load")
    raw = _cp.browse("js", f"fetch('{SCRIPT}', {{cache: 'no-store'}}).then((r) => r.text()).then((code) => (0, eval)(code)).then(() => JSON.stringify(window.mogeOutline().split('\\n')))")
    m = re.search(r"\[.*\]", raw, re.S)
    if not m:
        raise SystemExit(f"{page}?{query} 的文字版没有导出来：{raw.strip()[:200]}")
    return json.loads(m.group(0))


def main():
    ap = argparse.ArgumentParser(description="导出墨格原型的文字版")
    ap.add_argument("--pages", nargs="*", default=None, help="只导出这些页面文件名")
    args = ap.parse_args()
    if not os.path.exists(_cp.BROWSE):
        print(f"找不到无头浏览器 CLI：{_cp.BROWSE}（可用 BROWSE_BIN 指定）", file=sys.stderr)
        return 2
    _cp.ensure_server()
    pages = sorted(os.path.basename(p) for p in glob.glob(os.path.join(_cp.PAGES_DIR, "*.html")))
    if args.pages:
        missing = [p for p in args.pages if p not in pages]
        if missing:
            print("没有这些页面：", "、".join(missing), file=sys.stderr)
            return 2
    variants = {}
    for page, query in _cp.VARIANTS:
        variants.setdefault(page, []).append(query)
    out = ["# 墨格原型文字版", "",
           f"> 由 `tools/dump-outline.py` 于 {datetime.datetime.now():%Y-%m-%d %H:%M} 从页面渲染结果导出，不要手改；改了页面就重新导出。",
           "> 每个页面先是默认状态，带「?参数」的是同一页的另一个状态。〔〕里是控件的当前状态，「↳ 平时不显示」下面是收起的弹窗、菜单。", ""]
    count = 0
    for page in pages:
        if args.pages and page not in args.pages:
            continue
        out += [f"## {page}", "", "```", *outline(page, ""), "```", ""]
        count += 1
        for query in variants.get(page, []):
            out += [f"### {page}?{query}", "", "```", *outline(page, query), "```", ""]
            count += 1
    with open(OUT, "w", encoding="utf-8") as fh:
        fh.write("\n".join(out) + "\n")
    print(f"已导出 {count} 个页面状态 → design/outline.md（{os.path.getsize(OUT) // 1024} KB）")
    return 0


if __name__ == "__main__":
    sys.exit(main())
