#!/usr/bin/env python3
"""墨格原型体检：逐页 × 宽度 × 主题 × 语言 检查版面与交互，并生成截图。

对 design/pages/ 下的每个页面，在 360px / 410px 两种宽度、浅色 / 深色、中 / 英 / 日三种语言下加载，
在页面里执行 tools/checks/dom-checks.js（横向溢出、文字裁切、底栏、内链、资源、图标、漏译），
中文浅色下再跑该页的交互检查；同时生成 design/shots/ 下的截图和体检报告。

用法：
  python3 -I tools/check-prototype.py            # 体检 + 截图 + 报告
  python3 -I tools/check-prototype.py --no-shots # 只体检
  python3 -I tools/check-prototype.py --pages split-config.html runs.html   # 只跑指定页面
环境变量：
  BROWSE_BIN          无头浏览器 CLI（默认 ~/.claude/skills/gstack/browse/dist/browse，/browse 的底层）
  MOGE_PREVIEW_PORT   本机预览服务端口（默认 4173；没启动时会通过 tools/preview.sh 拉起）
产物：
  design/shots/<页面>-390.png、-1440.png（design-flow 要求的两张）、-360.png、-360-dark.png、-360-en.png、-360-ja.png
  design/shots/<页面>-<后缀>-part1.png、-part2.png……（页面太高、超过整页截图上限时另存的分段图，见 SHOT_MAX）
  design/shots/check-report.json、check-report.md
退出码：全部通过 0，否则 1。只用标准库。
"""
import argparse
import datetime
import glob
import json
import os
import re
import subprocess
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
SUITE = os.path.dirname(HERE)
DESIGN = os.path.join(SUITE, "design")
PAGES_DIR = os.path.join(DESIGN, "pages")
SHOTS = os.path.join(DESIGN, "shots")
DOM_CHECKS = "/tools/checks/dom-checks.js"  # 由预览服务提供；页面自己 fetch 后再执行（命令行按行求值，多行脚本不能直接注入）
BROWSE = os.environ.get("BROWSE_BIN") or os.path.expanduser("~/.claude/skills/gstack/browse/dist/browse")
PORT = os.environ.get("MOGE_PREVIEW_PORT", "4173")
BASE = f"http://127.0.0.1:{PORT}/design/pages"
ENV = dict(os.environ, BROWSE_SESSION="moge-check")

# 版面矩阵：每页都跑；带 tests=1 的那一组顺便跑交互检查
MATRIX = [(360, "light", "zh-CN"), (360, "dark", "zh-CN"), (360, "light", "en"), (360, "light", "ja"),
          (410, "light", "zh-CN"), (410, "dark", "zh-CN"), (410, "light", "en"), (410, "light", "ja")]
# 带参数才看得到的状态：只做版面与交互检查，不单独出截图
VARIANTS = [
    ("merge-params.html", "tab=migrate"), ("merge-params.html", "guide=token"), ("merge-report.html", "stopped=1"),
    ("merge-once.html", "step=2"), ("merge-once.html", "step=3"), ("merge-once.html", "step=4"),
    ("split-config.html", "step=2"), ("split-exec.html", "del=1"), ("split-exec.html", "d4=1"), ("split-exec.html", "d4=1&create=1"),
    ("split-report.html", "stopped=1"), ("split-report.html", "d4=1"), ("split-report.html", "d4=1&create=1&stopped=1"),
    ("split-preview--d4.html", "create=1"), ("split-d4.html", "create=1"), ("split-params.html", "trig=view"),
    # 2026-12-15 第一轮评审后补的状态：报告的意外中断；拆分的报告带上「删除原始记录」；预览的大表抽样；
    # 按值分表在预览页确认「删除原始记录」（单独开启、与自动建表同时开启）；执行页开启删除原始记录
    ("merge-report.html", "interrupted=1"), ("split-report.html", "del=1"), ("split-report.html", "d4=1&del=1"),
    ("split-report.html", "d4=1&create=1&del=1&stopped=1"), ("split-preview.html", "sample=1"),
    ("split-preview--d4.html", "del=1"), ("split-preview--d4.html", "create=1&del=1"), ("split-exec.html", "d4=1&del=1"),
    # 参数页平时收起的两块：单目标表的二级配置、高级选项（8 项）
    ("merge-params.html", "drill=1"), ("merge-params.html", "adv=1"),
    # 2026-12-15 第二轮（拆分线）评审后补的状态：预览开启删除原始记录、老用户首跑确认后的预览、抽样加载中；
    # 报告的意外中断与触顶中止、停止时开启删除、按值分表停止、多选字段有值没配到表；自动建表被预检拦住（没有建表权限）；
    # 自动化参数页：没有溯源字段的表（首次运行确认）、异步执行、按值分表；从参数页进来修改规则
    ("split-preview.html", "del=1"), ("split-preview.html", "legacy=1"), ("split-preview.html", "loading=1"),
    ("split-report.html", "interrupted=1"), ("split-report.html", "fused=1"), ("split-report.html", "del=1&stopped=1"),
    ("split-report.html", "d4=1&stopped=1"), ("split-report.html", "d4=1&del=1&multi=1"),
    ("split-preview--d4.html", "create=1&block=noperm"), ("split-params.html", "trig=view&firstrun=1"),
    ("split-params.html", "exec=async"), ("split-params.html", "d4=1&exec=async"), ("split-config.html", "step=2&from=params"),
    # 参数页平时收起的第三块：飞书群机器人回执推送（D-6，含推送时机和发消息到个人的指引）
    ("merge-params.html", "d6=1"),
    # 2026-12-15 第二轮（合并线）评审后补的状态：执行页开了「合并前清空目标表」；向导第 3 步的抽样加载中；
    # 向导第 4 步选「每次都新增」并开了清空（摘要里的清空一行、点开始先弹清空确认）；参数页的限额预检提示、
    # 两类回执地址校验不通过（同步的群机器人、异步的回执地址）、字段预检不通过、关掉按字段去重；
    # 某一张目标表是「每次都新增」并开了清空（写入方式按目标表各选各的；含二级页）
    ("merge-once--loading.html", "clear=1"), ("merge-once.html", "step=3&pm=loading"),
    ("merge-once.html", "step=4&write=new&clear=1"), ("merge-params.html", "limit=1"),
    ("merge-params.html", "d6=1&hook=bad"), ("merge-params.html", "em=async&hook=bad"), ("merge-params.html", "precheck=fail"),
    ("merge-params.html", "dedup=0"), ("merge-params.html", "new=2&clear=1"), ("merge-params.html", "drill=1&new=2&clear=1"),
    # 2026-12-16 第十一轮评审（PRD v2.14）后补的状态：参数页开着「同步删除」时看二级页（每张目标表都不能选「不按索引更新」）；
    # 自动化拆分参数页已开自动建表（顶部高危提示、没配对的值待新建）
    ("merge-params.html", "drill=1&del=1"), ("split-params.html", "d4=1&create=1"),
    # 2026-12-17 看截图时补登记：合并向导第 3 步另外三个预览状态（超限拦截的提示文字在第十一轮评审后改过；
    # 大表抽样、有任务在执行此前只有网址参数，没有登记进体检）
    ("merge-once.html", "step=3&pm=blocked"), ("merge-once.html", "step=3&pm=sample"), ("merge-once.html", "step=3&pm=busy"),
]
# 截图：(后缀, 宽度, 主题, 语言)
SHOTS_SPEC = [("-390", 390, "light", "zh-CN"), ("-1440", 1440, "light", "zh-CN"), ("-360", 360, "light", "zh-CN"),
              ("-360-dark", 360, "dark", "zh-CN"), ("-360-en", 360, "light", "en"), ("-360-ja", 360, "light", "ja")]


def browse(*args, timeout=90):
    """调一次无头浏览器 CLI，返回标准输出。"""
    proc = subprocess.run([BROWSE, *args], env=ENV, cwd=SUITE, capture_output=True, text=True, timeout=timeout)
    return proc.stdout


def ensure_server():
    if subprocess.run(["curl", "-fsS", "-o", os.devnull, "--max-time", "2", f"{BASE}/index.html"], capture_output=True).returncode == 0:
        return
    env = dict(os.environ, MOGE_PREVIEW_NO_OPEN="1")
    subprocess.run([os.path.join(HERE, "preview.sh")], env=env, cwd=SUITE, capture_output=True, text=True, check=True)


SHOT_MAX = 1900   # 无头浏览器的整页截图最高约 2000px，再高就整张等比缩小（实测 360×2901 的页面被存成 248×1998，字看不清）
SHOT_SEG = 1500  # 超过上限时改分段截，每一段的高度


def take_shot(width, height, shot):
    """整页截图，返回分段张数（没分段是 0）。页面不高时一次截完；太高时分段截成 <名字>-part1.png、part2.png……，
    每段 1:1，另外照旧存一张等比缩小的整页图作总览。分段时底栏临时改成普通排版，免得它贴在每一段的底部挡住内容。
    分段图是本脚本自己的产物：上一次留下的同名分段图先清掉，免得页面变矮之后还留着多余的一段。"""
    browse("viewport", f"{width}x{height}")
    browse("screenshot", shot)
    if height <= SHOT_MAX:
        for old in glob.glob(shot[:-4] + "-part*.png"):
            os.unlink(old)
        return 0
    stem = shot[:-4]
    for old in glob.glob(stem + "-part*.png"):
        os.unlink(old)
    browse("js", "document.querySelectorAll('.footbar').forEach(function (f) { f.style.position = 'static'; })")
    browse("viewport", f"{width}x{SHOT_SEG}")
    n = 0
    for y in range(0, height, SHOT_SEG):
        n += 1
        rem = min(SHOT_SEG, height - y)
        top = min(y, height - SHOT_SEG)   # 最后一段滚到页面底，再只裁出前面几段还没截到的那一部分，不重复截
        browse("js", f"window.scrollTo(0, {top})")
        if rem == SHOT_SEG:
            browse("screenshot", "--viewport", f"{stem}-part{n}.png")
        else:
            browse("screenshot", "--clip", f"0,{SHOT_SEG - rem},{width},{rem}", f"{stem}-part{n}.png")
    browse("js", "window.scrollTo(0, 0); document.querySelectorAll('.footbar').forEach(function (f) { f.style.position = ''; })")
    return n


def console_errors():
    """取当前页面的控制台报错；去掉输出里的分隔行和「没有报错」提示。"""
    out = browse("console", "--errors")
    body = out.split("BEGIN UNTRUSTED EXTERNAL CONTENT", 1)[-1].split("END UNTRUSTED EXTERNAL CONTENT", 1)[0]
    skip = ("---", "(no console", "[browse]")
    return [ln.strip() for ln in body.splitlines()[1:] if ln.strip() and not ln.strip().startswith(skip)]


def load(page, query, width, theme, lang, tests, shot=None):
    """加载一个组合，返回体检结果字典；shot 是截图路径（可为空）。"""
    params = [f"theme={theme}", f"lang={lang}"] + ([query] if query else []) + (["tests=1"] if tests else [])
    url = f"{BASE}/{page}?{'&'.join(params)}"
    browse("viewport", f"{width}x900")
    browse("console", "--clear")
    browse("goto", url)
    browse("wait", "--load")
    inject = (f"window.__mogePages = {json.dumps(ALL_PAGES)}; "
               f"fetch('{DOM_CHECKS}', {{cache: 'no-store'}}).then((r) => r.text()).then((code) => (0, eval)(code))")
    raw = browse("js", inject)
    m = re.search(r"\{.*\}", raw, re.S)
    result = json.loads(m.group(0)) if m else {
        "file": page, "query": query, "w": width, "theme": theme, "lang": lang, "ellipsis": 0, "total": 1, "fail": 1,
        "results": [{"name": "体检脚本没有返回结果", "ok": False, "detail": raw.strip()[:160]}],
    }
    result["tests"] = bool(tests)
    result["query"] = query or ""  # 报告里只显示状态参数；theme / lang / tests 是体检自己带上的，页面回报的整串不直接用
    errs = console_errors() if lang == "zh-CN" else []
    result["console"] = errs
    result["fail"] += len(errs)
    result["total"] += len(errs)
    for ln in errs:
        result["results"].append({"name": "控制台没有报错", "ok": False, "detail": ln[:160]})
    result["shot_parts"] = 0
    if shot:
        h = "".join(ch for ch in browse("js", "document.documentElement.scrollHeight") if ch.isdigit()) or "900"
        result["shot_parts"] = take_shot(width, int(h), shot)
    return result


def md_report(results, started, elapsed):
    pages = sorted({r["file"] for r in results})
    by = {}
    for r in results:
        by.setdefault(r["file"], []).append(r)

    def cell(rs, pred):
        hit = [r for r in rs if pred(r)]
        if not hit:
            return "—"
        f = sum(r["fail"] for r in hit)
        return "通过" if f == 0 else f"失败 {f}"

    sliced = [(r["file"], r["w"], r["lang"], r["theme"], r["shot_parts"]) for r in results if r.get("shot_parts")]
    sliced_line = "- 页面太高、另存了分段截图（part1、part2……，每段 1:1；原文件名那张是等比缩小的整页总览）：" + (
        "；".join(f"{f}（{w}px {lang}{'' if theme == 'light' else ' 深色'}，{n} 段）" for f, w, lang, theme, n in sliced) if sliced else "无")
    out = [ "# 原型体检报告", "",
            f"- 运行时间：{started}，耗时 {elapsed:.0f} 秒",
            f"- 范围：{len(pages)} 个页面；每页 360px / 410px × 浅色 / 深色 × 中 / 英 / 日 共 {len(MATRIX)} 组版面检查，中文 360px 浅色那组附带交互检查；另含 {len(VARIANTS)} 个带参数的状态",
            f"- 结果：共 {sum(r['total'] for r in results)} 项检查，失败 {sum(r['fail'] for r in results)} 项", sliced_line, "",
            "| 页面 | 360 中 | 360 深色 | 360 英 | 360 日 | 410 中 | 410 深色 | 410 英 | 410 日 | 390 / 1440 中 |",
            "|---|---|---|---|---|---|---|---|---|---|" ]
    for p in pages:
        rs = by[p]
        cols = [cell(rs, lambda r, w=w, t=t, l=l: r["w"] == w and r["theme"] == t and r["lang"] == l and r["width_only"] if "width_only" in r else False) for w, t, l in []]
        def pick(w, t, l, extra=()):
            return cell(rs, lambda r: r["w"] == w and r["theme"] == t and r["lang"] == l and not r.get("variant") and all(r.get(k) == v for k, v in extra))
        row = [p]
        row += [pick(360, t, l) for t, l in (("light", "zh-CN"), ("dark", "zh-CN"), ("light", "en"), ("light", "ja"))]
        row += [pick(410, t, l) for t, l in (("light", "zh-CN"), ("dark", "zh-CN"), ("light", "en"), ("light", "ja"))]
        wide = [r for r in rs if r["w"] in (390, 1440) and not r.get("variant")]
        row.append("通过" if wide and all(r["fail"] == 0 for r in wide) else ("失败 " + str(sum(r["fail"] for r in wide)) if wide else "—"))
        out.append("| " + " | ".join(row) + " |")
    fails = [(r, x) for r in results for x in r["results"] if not x["ok"]]
    out += ["", "## 交互检查", "", "| 页面 | 项数 | 结果 |", "|---|---|---|"]
    for p in pages:
        rs = [r for r in by[p] if r["tests"]]
        if not rs:
            continue
        n = sum(1 for r in rs for x in r["results"] if x["name"] not in DEFAULT_NAMES)
        f = sum(r["fail"] for r in rs)
        names = "; ".join(sorted({x["name"] for r in rs for x in r["results"] if not x["ok"]}))[:200]
        out.append(f"| {p}{' ' + '、'.join(sorted({'?' + r['query'] for r in rs if r['query']})) if any(r['query'] for r in rs) else ''} | {n} | {'通过' if f == 0 else '失败 ' + str(f) + '：' + names} |")
    out += ["", "## 失败明细", ""]
    if not fails:
        out.append("没有失败项。")
    for r, x in fails:
        where = f"{r['w']}px {r['theme']} {r['lang']}" + (f" ?{r['query']}" if r.get("query") else "")
        out.append(f"- {r['file']}（{where}）：{x['name']} —— {x.get('detail', '')}")
    return "\n".join(out) + "\n"


DEFAULT_NAMES = set()  # 在 main 里填充：通用检查项的名字


def main():
    ap = argparse.ArgumentParser(description="墨格原型体检")
    ap.add_argument("--no-shots", action="store_true", help="只体检，不生成截图")
    ap.add_argument("--pages", nargs="*", default=None, help="只跑这些页面文件名")
    args = ap.parse_args()
    if not os.path.exists(BROWSE):
        print(f"找不到无头浏览器 CLI：{BROWSE}（可用 BROWSE_BIN 指定）", file=sys.stderr)
        return 2
    if not os.path.exists(os.path.join(DESIGN, "copy.json")):
        print("还没有 design/copy.json：先运行 python3 -I tools/build-copy.py design --assemble 和默认命令", file=sys.stderr)
        return 2
    ensure_server()
    os.makedirs(SHOTS, exist_ok=True)
    pages = sorted(os.path.basename(p) for p in glob.glob(os.path.join(PAGES_DIR, "*.html")))
    global ALL_PAGES
    ALL_PAGES = pages
    if args.pages:
        pages = [p for p in pages if p in args.pages]
    started = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    t0 = time.time()
    results = []
    for page in pages:
        stem = page[:-5]
        for w, theme, lang in MATRIX:
            with_tests = (w, theme, lang) == (360, "light", "zh-CN")   # 中文 360px 浅色这一组附带交互检查
            suffix = {(360, "light", "zh-CN"): "-360", (360, "dark", "zh-CN"): "-360-dark", (360, "light", "en"): "-360-en",
                      (360, "light", "ja"): "-360-ja"}.get((w, theme, lang))
            shot = None if args.no_shots or not suffix else os.path.join(SHOTS, stem + suffix + ".png")
            if with_tests and shot:
                # 验收截图要是页面的默认状态，而交互检查会点动页面：先截图，再另起一次加载跑交互检查
                r = load(page, "", w, theme, lang, tests=False, shot=shot)
                results.append(r)
                print(f"{page} {w} {theme} {lang}（截图）: {r['total'] - r['fail']}/{r['total']}", flush=True)
                shot = None
            r = load(page, "", w, theme, lang, tests=with_tests, shot=shot)
            results.append(r)
            print(f"{page} {w} {theme} {lang}: {r['total'] - r['fail']}/{r['total']}", flush=True)
        if not args.no_shots:
            for suffix, w, theme, lang in SHOTS_SPEC[:2]:
                r = load(page, "", w, theme, lang, tests=False, shot=os.path.join(SHOTS, stem + suffix + ".png"))
                results.append(r)
        print(f"{page}: 累计失败 {sum(x['fail'] for x in results)}", flush=True)
    for page, query in VARIANTS:
        if page not in pages:
            continue
        r = load(page, query, 360, "light", "zh-CN", tests=True)
        r["variant"] = True
        results.append(r)
        print(f"{page}?{query}: {r['total'] - r['fail']}/{r['total']}", flush=True)
    elapsed = time.time() - t0
    with open(os.path.join(SHOTS, "check-report.json"), "w", encoding="utf-8") as fh:
        json.dump({"started": started, "elapsed_sec": round(elapsed), "results": results}, fh, ensure_ascii=False, indent=1)
        fh.write("\n")
    with open(os.path.join(SHOTS, "check-report.md"), "w", encoding="utf-8") as fh:
        fh.write(md_report(results, started, elapsed))
    fail = sum(r["fail"] for r in results)
    total = sum(r["total"] for r in results)
    print(f"共 {total} 项检查，失败 {fail} 项，耗时 {elapsed:.0f} 秒；报告见 design/shots/check-report.md")
    return 1 if fail else 0


if __name__ == "__main__":
    sys.exit(main())
