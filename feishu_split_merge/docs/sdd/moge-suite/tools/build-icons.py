#!/usr/bin/env python3
"""图标雪碧图的生成与核对：IconPark → design/assets/icons.svg。

页面里的图标统一写成 <svg class="ico" aria-hidden="true"><use href="../assets/icons.svg#图标名"/></svg>，
不在页面里内联矢量路径。本脚本把这件事做成可重复的：

  python3 -I tools/build-icons.py <IconPark 包目录> <moge-suite 目录> --report
      列出还内联着的图标，以及它对应 IconPark 的哪个图标（不改任何文件）
  python3 -I tools/build-icons.py <IconPark 包目录> <moge-suite 目录> --apply
      把内联图标改写成 <use> 引用，再按「页面与模拟外壳实际用到的图标」重新生成雪碧图
  python3 -I tools/build-icons.py - <moge-suite 目录> --check
      不需要图标包：核对页面里没有内联图标、引用的名字都在雪碧图里（体检和签退前跑）

<IconPark 包目录> 是 `npm pack @icon-park/svg@1.4.2` 解压出来的 package/ 目录，不进仓库。
线宽、圆头、配色按 IconPark 自己的 outline 主题规则代入（包内 es/runtime/index.js），
只把默认线宽 4 改成 3.5；矢量路径逐字照录，不做手画改造。只用标准库。
"""
import glob
import os
import re
import sys

STROKE = "3.5"
# outline 主题下 colors[0..3] 的取值（IconPark 运行时的规则）
COLORS = ["currentColor", "none", "currentColor", "none"]
# 内联图标没写 class 时，按它原来的像素宽度补一个尺寸类
SIZE_CLASS = {"14": "ico-sm", "20": "ico-lg", "28": "ico-xl"}
# 两处自己拼出来、IconPark 里没有的图形，按语义换成指定的图标（键是第一段路径去掉空白后的写法）
FORCE = {
    "M5.818366.72729V14H13.0911": "history",   # 首页「最近的执行」：时针图标外多套了一个圆
    "M624.0083V42H42V24": "upload",            # 首页「导入本机配置」：比 IconPark 的 upload 少一竖
}
SPRITE = "design/assets/icons.svg"
HEAD = (
    '<?xml version="1.0" encoding="UTF-8"?>\n'
    '<!-- 墨格数据工具套件 · 图标雪碧图（design/assets/icons.svg）\n'
    '     全部图标取自 IconPark（@icon-park/svg v1.4.2，Apache License 2.0）outline 主题：\n'
    '     viewBox 0 0 48 48，stroke=currentColor，线宽 3.5，圆头圆角；矢量路径逐字照录、零手画改造。\n'
    '     本文件由 tools/build-icons.py 生成，不要手工编辑。来源与授权见同目录 README.md。\n'
    '     页面用法：<svg class="ico"><use href="../assets/icons.svg#图标名"/></svg> -->\n'
)


def load_iconpark(pkg):
    """返回 {图标名: <svg> 内部的标记串}。"""
    files = glob.glob(os.path.join(pkg, "es", "icons", "*.js"))
    if not files:
        raise SystemExit("在这个目录下找不到 es/icons/*.js，不是 IconPark 的包目录：" + pkg)
    icons = {}
    unparsed = []
    for path in files:
        src = open(path, encoding="utf-8").read()
        head = re.search(r"IconWrapper\('([^']+)'", src)
        if not head:
            continue
        name = head.group(1)
        body = src[src.index("return ") + len("return "):]
        # 模板是「'…' + props.参数 + '…'」的拼接：先把参数代入回源码，让它重新变成一个完整的字符串字面量
        for key, value in (("size", "16"), ("strokeWidth", STROKE), ("strokeLinecap", "round"), ("strokeLinejoin", "round")):
            body = body.replace("' + props.%s + '" % key, value)
        for i, color in enumerate(COLORS):
            body = body.replace("' + props.colors[%d] + '" % i, color)
        body = re.sub(r"' \+ props\.[\w.]+ \+ '", "x", body)
        body = body.replace("' + '", "")       # 字符串字面量之间的拼接符
        found = re.search(r"'(<\?xml.*?</svg>)'", body, re.S)
        if not found:
            raise SystemExit("图标 %s 不符合模板，读不出来" % name)
        inner = re.search(r"<svg[^>]*>(.*)</svg>", found.group(1), re.S).group(1)
        # 个别图标用遮罩拼图形。雪碧图里多个图标共用一份文档，带 id 的遮罩会互相串，去掉遮罩只留图形本身
        inner = re.sub(r"<mask\b.*?</mask>", "", inner, flags=re.S)
        inner = re.sub(r'<g[^>]*mask="[^"]*"[^>]*>(.*?)</g>', r"\1", inner, flags=re.S)
        if "<mask" in inner or "url(#" in inner:
            unparsed.append(name)      # 遮罩写法特殊的个别图标：读不出来就跳过，用到时会报「IconPark 里不存在」
            continue
        icons[name] = inner
    if unparsed:
        print("（IconPark 里有 %d 个图标的遮罩写法特殊、读不出来，已跳过，例如：%s）" % (len(unparsed), "、".join(unparsed[:4])))
    return icons


def shapes(inner):
    """把一段 SVG 内部标记拆成可比对的图形键：路径按 d，其它按几何属性。忽略属性顺序与空白。"""
    keys = []
    for m in re.finditer(r"<(path|circle|rect|line|polyline|polygon|ellipse)\b([^>]*?)/?>", inner):
        attrs = dict(re.findall(r"([\w:-]+)=\"([^\"]*)\"", m.group(2)))
        if m.group(1) == "path":
            keys.append("path:" + re.sub(r"\s+", "", attrs.get("d", "")))
        else:
            geo = ",".join("%s=%s" % (k, attrs[k]) for k in sorted(attrs) if k not in ("fill", "stroke", "stroke-width", "stroke-linecap", "stroke-linejoin"))
            keys.append(m.group(1) + ":" + re.sub(r"\s+", "", geo))
    return sorted(keys)


def html_files(suite):
    """design/pages/*.html、tools/*.html 与 design/*.js（公共脚本里也会生成带图标的界面），返回相对路径。"""
    out = []
    for folder in ("design/pages", "tools"):
        out += [os.path.relpath(p, suite) for p in sorted(glob.glob(os.path.join(suite, folder, "*.html")))]
    out += [os.path.relpath(p, suite) for p in sorted(glob.glob(os.path.join(suite, "design", "*.js")))]
    return out


def sprite_href(rel):
    return "../design/assets/icons.svg" if rel.startswith("tools" + os.sep) else "../assets/icons.svg"


def scan(suite):
    """返回 [(相对路径, [(匹配对象, attrs, class 列表, 宽, 是否复选框对勾)])]，只列还有内联图标的文件。"""
    out = []
    for rel in html_files(suite):
        html = open(os.path.join(suite, rel), encoding="utf-8").read()
        items = []
        for m in re.finditer(r"<svg\b([^>]*)>(.*?)</svg>", html, re.S):
            inner = m.group(2)
            if "<use" in inner or not re.search(r"<(path|circle|rect|line|polyline|polygon|ellipse)\b", inner):
                continue
            attrs = dict(re.findall(r"([\w:-]+)=\"([^\"]*)\"", m.group(1)))
            tick = 'class="box"' in html[max(0, m.start() - 40):m.start()]
            items.append((m, attrs, attrs.get("class", "").split(), attrs.get("width", ""), tick))
        if items:
            out.append((rel, items))
    return out


def used_names(suite):
    used = set()
    for rel in html_files(suite):
        used.update(re.findall(r"<use\b[^>]*href=\"[^\"]*#([^\"']+)", open(os.path.join(suite, rel), encoding="utf-8").read()))
    return used


def main():
    argv = sys.argv[1:]
    mode = next((a for a in argv if a.startswith("--")), "--report")
    args = [a for a in argv if not a.startswith("--")]
    suite = args[-1]

    if mode == "--check":
        left, ticks = [], 0
        for rel, items in scan(suite):
            n = sum(1 for it in items if not it[4])
            ticks += len(items) - n
            if n:
                left.append("%s %d 处" % (rel, n))
        have = set(re.findall(r'<symbol id="([^"]+)"', open(os.path.join(suite, SPRITE), encoding="utf-8").read()))
        used = used_names(suite)
        miss, unused = sorted(used - have), sorted(have - used)
        print("内联图标：" + ("无" if not left else "、".join(left)) + "（另有复选框对勾 %d 处，属于控件自带图形，保持内联）" % ticks)
        print("雪碧图符号 %d 个，被引用 %d 个；缺符号：%s；没被引用：%s" % (len(have), len(used), miss or "无", unused or "无"))
        return 1 if (left or miss or unused) else 0

    if len(args) < 2:
        raise SystemExit(__doc__)
    pkg = args[0]
    icons = load_iconpark(pkg)
    index = {}
    for name, inner in icons.items():
        for key in set(shapes(inner)):
            index.setdefault(key, set()).add(name)

    total = unmapped = 0
    plan = []
    for rel, items in scan(suite):
        rows = []
        for m, attrs, cls, width, tick in items:
            if tick:
                continue
            total += 1
            keys = shapes(m.group(2))
            first_path = re.search(r'<path\b[^>]*\bd="([^"]*)"', m.group(2))
            first = re.sub(r"\s+", "", first_path.group(1)) if first_path else ""
            cand = None
            for key in keys:
                hit = index.get(key)
                cand = hit if cand is None else (cand & hit if hit else set())
                if not cand:
                    break
            if not cand and first in FORCE:
                cand = set([FORCE[first]])
            name = None
            if cand:
                # 优先选「图形数量也一致」的，避免把少了部件的内联版本当成完整图标
                exact = sorted(n for n in cand if len(shapes(icons[n])) == len(keys))
                name = (exact or sorted(cand, key=lambda n: (len(shapes(icons[n])), n)))[0]
            if not name:
                unmapped += 1
            rows.append((m, name, cls, width))
            gap = "" if not name or len(shapes(icons[name])) == len(keys) else "（内联版比 IconPark 原图少 %d 个部件，按原图替换）" % (len(shapes(icons[name])) - len(keys))
            print("%-38s %-18s %s×%s → %s %s%s" % (rel, " ".join(cls) or "（按宽度补尺寸类）", width or "-", attrs.get("height", "-"), name or "?", gap, "" if name else " ←— IconPark 里找不到"))
        plan.append((rel, rows))
    print("内联图标 %d 处，对应上 %d 处，对不上 %d 处" % (total, total - unmapped, unmapped))
    if mode != "--apply":
        return 1 if unmapped else 0
    if unmapped:
        raise SystemExit("还有对不上的内联图标，先人工确认它们是什么，再改写。")

    # 1) 改写页面：保留 class；宽高、viewBox、fill 交给尺寸类和雪碧图符号
    for rel, rows in plan:
        if not rows:
            continue
        path = os.path.join(suite, rel)
        html = open(path, encoding="utf-8").read()
        for m, name, cls, width in sorted(rows, key=lambda r: -r[0].start()):
            if not any(c.startswith("ico") for c in cls):
                cls = ["ico"] + ([SIZE_CLASS[width]] if width in SIZE_CLASS else [])
            new = '<svg class="%s" aria-hidden="true"><use href="%s#%s"/></svg>' % (" ".join(cls), sprite_href(rel), name)
            html = html[:m.start()] + new + html[m.end():]
        open(path, "w", encoding="utf-8").write(html)

    # 2) 雪碧图只收「页面和模拟外壳实际用到」的图标
    used = used_names(suite)
    missing = sorted(used - set(icons))
    if missing:
        raise SystemExit("这些被引用的名字在 IconPark 里不存在：%s" % missing)
    # 符号上要带 fill="none"：IconPark 的根节点靠它让「只描边、没写 fill 的路径」不填充，
    # 雪碧图里没有根节点，不带的话箭头这类开放路径会被默认填成实心三角形
    body = "".join('<symbol id="%s" viewBox="0 0 48 48" fill="none">%s</symbol>\n' % (n, icons[n]) for n in sorted(used))
    open(os.path.join(suite, SPRITE), "w", encoding="utf-8").write(HEAD + '<svg xmlns="http://www.w3.org/2000/svg">\n' + body + '</svg>\n')
    print("已改写 %d 个文件，雪碧图重新生成为 %d 个符号：%s" % (sum(1 for _, r in plan if r), len(used), "、".join(sorted(used))))
    return 0


if __name__ == "__main__":
    sys.exit(main())
