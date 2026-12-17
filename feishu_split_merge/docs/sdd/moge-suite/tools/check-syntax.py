#!/usr/bin/env python3
"""静态检查：公共脚本、体检脚本，以及每个页面里的内联脚本，逐块用 node --check 解析一遍；
再查每个页面用到的类名，在它自己实际加载的样式表里有没有定义。

体检脚本本身有语法错误时，页面里的体检会整体返回空（2026-12-15 踩过一次），所以把它单独列成一道检查。
类名那一项是同一天补的：三个合并页各带一份页内样式、不引用公共的 form.css，后来加的选项行用到的类只在 form.css 里，
收起的区块又不在截图和版面检查里，结果样式没生效却查不出来。从那以后约定：类名只用来配样式，脚本要找元素用 data-* 属性。
用法：python3 -I tools/check-syntax.py [moge-suite 目录]     退出码 0 表示全部通过。
     python3 -I tools/check-syntax.py --self-test            改过本脚本之后跑：确认两类问题都查得出来。
"""
import glob
import os
import re
import subprocess
import sys
import tempfile


def syntax_errors(suite):
    """逐块解析脚本，返回 (查了的文件数, [(文件, 第几段, 报错的话：块内行号、消息、出错的源码)])。"""
    files = ["design/proto.js"] + sorted(
        os.path.relpath(p, suite) for p in
        glob.glob(os.path.join(suite, "tools/checks/*.js")) + glob.glob(os.path.join(suite, "design/pages/*.html")))
    found = []
    for rel in files:
        src = open(os.path.join(suite, rel), encoding="utf-8").read()
        blocks = [src] if rel.endswith(".js") else [m.group(1) for m in re.finditer(r"<script>(.*?)</script>", src, re.S)]
        for i, code in enumerate(blocks):
            with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as tmp:
                tmp.write(code)
                name = tmp.name
            try:
                result = subprocess.run(["node", "--check", name], capture_output=True, text=True)
            finally:
                os.unlink(name)
            if result.returncode != 0:
                found.append((rel, i + 1, node_error(result.stderr)))
    return len(files), found


def node_error(stderr):
    """从 node --check 的输出里取出有用的话：块内第几行、错误消息、出错的那一行源码。
    输出的最后一行是 Node 的版本号，对定位没有帮助（2026-12-16 改脚本时只看到版本号，又得手工跑一遍 node 才看到行号）。"""
    lines = stderr.strip().splitlines()
    where = lines[0].rsplit(":", 1)[-1].strip() if lines else ""
    msg = next((ln.strip() for ln in lines if re.match(r"\s*\w*Error\b", ln)), "")
    src = lines[1].strip() if len(lines) > 2 and lines[2].strip().startswith("^") else ""
    parts = (["第 " + where + " 行"] if where.isdigit() else []) + [msg] + ([src] if src else [])
    return "，".join(parts)


def defined_classes(css_text):
    """样式表里定义了哪些类名。:not(...) 里的是排除项，不算定义；伪类伪元素连括号一起去掉。"""
    css_text = re.sub(r"/\*.*?\*/", "", css_text, flags=re.S)
    names = set()
    for selector in re.findall(r"([^{}]+)\{", css_text):
        selector = re.sub(r":not\([^)]*\)", "", selector)
        selector = re.sub(r"::?[A-Za-z-]+(\([^)]*\))?", "", selector)
        if selector.strip().startswith("@"):
            continue
        names.update(re.findall(r"\.(-?[A-Za-z_][\w-]*)", selector))
    return names


def undefined_classes(suite):
    """返回 [(页面文件名, 加载的样式表, 没定义的类名列表)]，只列有问题的页面。"""
    rows = []
    for page in sorted(glob.glob(os.path.join(suite, "design/pages/*.html"))):
        html = open(page, encoding="utf-8").read()
        linked = re.findall(r'<link rel="stylesheet" href="\.\./([^"]+)">', html)
        css = "".join(open(os.path.join(suite, "design", rel), encoding="utf-8").read() for rel in linked)
        css += "\n".join(re.findall(r"<style[^>]*>(.*?)</style>", html, flags=re.S))
        defined = defined_classes(css)
        markup = re.sub(r"<script.*?</script>|<style.*?</style>", "", html, flags=re.S)
        used = set()
        for attr in re.findall(r"\bclass=\"([^\"]*)\"", markup):
            used.update(attr.split())
        # 脚本里按类名找元素、给元素加减类名的地方：这些类名同样要有定义（或换成 data-* 属性）
        for code in re.findall(r"<script>(.*?)</script>", html, flags=re.S):
            used.update(re.findall(r"querySelector(?:All)?\(\s*['\"]\.([\w-]+)", code))
            used.update(re.findall(r"classList\.(?:add|remove|toggle)\(\s*['\"]([\w-]+)['\"]", code))
            for expr in re.findall(r"className\s*=\s*['\"]([^'\"]+)['\"]", code):
                used.update(c for c in expr.split() if re.fullmatch(r"[\w-]+", c))
        missing = sorted(c for c in used if c not in defined and not c.isdigit())
        if missing:
            rows.append((os.path.basename(page), linked, missing))
    return rows


def self_test():
    """在临时目录里搭一个最小的原型文件夹，确认两类问题都查得出来、没问题时不误报。"""
    with tempfile.TemporaryDirectory() as tmp:
        os.makedirs(os.path.join(tmp, "design", "pages"))
        os.makedirs(os.path.join(tmp, "tools", "checks"))
        os.makedirs(os.path.join(tmp, "design", "assets"))

        def put(rel, text):
            with open(os.path.join(tmp, rel), "w", encoding="utf-8") as fh:
                fh.write(text)

        put("design/proto.js", "(function () { var a = 1; })();\n")
        put("tools/checks/dom-checks.js", "var ok = true;\n")
        put("design/base.css", ".page { display: block; }\n.listBox > .opt-row + .opt-row { border: 0; }\n")
        put("design/form.css", "/* 注释里的 .nope 不算定义 */\n.opt-row:not(.skip-me) { padding: 0; }\n.x:hover .y::after { color: red; }\n")
        head = '<link rel="stylesheet" href="../base.css">\n<link rel="stylesheet" href="../form.css">\n'
        # 没问题的页面：用到的类名都有定义，脚本也能解析
        put("design/pages/fine.html", "<html><head>%s<style>.own { margin: 0; }</style></head><body>"
            "<div class=\"page x y opt-row own is-open\" data-hook><span class=\"num\">1</span></div>"
            "<script>document.querySelector('.opt-row').classList.add('y');</script></body></html>" % head)
        put("design/base.css", open(os.path.join(tmp, "design", "base.css"), encoding="utf-8").read() + ".is-open { color: blue; }\n.num { font-weight: 600; }\n")
        # 有问题的页面：标记里两个类没定义、脚本里又用到一个没定义的类，内联脚本还有语法错误
        put("design/pages/bad.html", "<html><head>%s</head><body><div class=\"page nope-1 nope-2\"></div>"
            "<script>document.querySelectorAll('.nope-3');</script><script>var a = ;</script></body></html>" % head)
        n_files, errs = syntax_errors(tmp)
        rows = undefined_classes(tmp)
        got = (os.path.basename(errs[0][0]), errs[0][1], [r[0] for r in rows], rows[0][2])
        want = ("bad.html", 2, ["bad.html"], ["nope-1", "nope-2", "nope-3"])
        if errs and len(errs) == 1 and n_files == 4 and got == want:
            print("自检通过：语法错误 %d 处；没定义的类名 %s" % (len(errs), rows[0][2]))
            return 0
        print("自检不通过：语法错误 %r；类名 %r（期望 %r）" % (errs, rows, want))
        return 1


def main(argv):
    if argv[1:2] == ["--self-test"]:
        return self_test()
    suite = argv[1] if len(argv) > 1 else "."
    n_files, errs = syntax_errors(suite)
    for rel, i, why in errs:
        print("语法错误：%s（第 %d 段脚本）%s" % (rel, i, "｜" + why if why else ""))
    print("脚本语法：%d 个文件，语法错误 %d 处" % (n_files, len(errs)))
    rows = undefined_classes(suite)
    for name, linked, missing in rows:
        print("类名没有样式：%s（加载了 %s）：%s" % (name, "、".join(linked) or "没有样式表", " ".join(missing)))
    print("类名引用：%d 个页面，有类名没定义的 %d 个" % (len(glob.glob(os.path.join(suite, "design/pages/*.html"))), len(rows)))
    return 1 if errs or rows else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
