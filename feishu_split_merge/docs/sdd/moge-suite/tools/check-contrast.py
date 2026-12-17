#!/usr/bin/env python3
"""检查设计令牌的文字对比度（WCAG 2.x），浅色和深色各算一遍。

用法：python3 -I tools/check-contrast.py [design/tokens.css]
退出码：正文类组合全部不低于 4.5:1 时为 0，否则 1。只用标准库。
"""
import re
import sys

PATH = sys.argv[1] if len(sys.argv) > 1 else "design/tokens.css"

# (名称, 前景令牌, 背景令牌, 最低对比度)
# 4.5 是正文要求；3.0 只用于大字或辅助图形（这里只有 tertiary，用于置灰和示例文字）
PAIRS = [
    ("主文字 / 画布", "--color-text", "--color-bg", 4.5),
    ("主文字 / 卡片面", "--color-text", "--color-surface", 4.5),
    ("次文字 / 画布", "--color-text-secondary", "--color-bg", 4.5),
    ("次文字 / 次级底", "--color-text-secondary", "--color-bg-subtle", 4.5),
    ("链接与文字按钮 / 画布", "--color-primary-fg", "--color-bg", 4.5),
    ("链接与文字按钮 / 卡片面", "--color-primary-fg", "--color-surface", 4.5),
    ("主按钮文字 / 主按钮底", "--color-primary-text", "--color-primary", 4.5),
    ("主按钮文字 / 主按钮悬停底", "--color-primary-text", "--color-primary-hover", 4.5),
    ("选中态文字 / 选中态底", "--color-primary-on-soft", "--color-primary-soft", 4.5),
    ("危险文字 / 危险淡底", "--color-danger", "--color-danger-soft", 4.5),
    ("危险文字 / 画布", "--color-danger", "--color-bg", 4.5),
    ("危险文字 / 次级底", "--color-danger", "--color-bg-subtle", 4.5),
    ("危险按钮文字 / 危险按钮底", "--color-danger-text", "--color-danger-solid", 4.5),
    ("危险按钮文字 / 危险按钮悬停底", "--color-danger-text", "--color-danger-solid-hover", 4.5),
    ("危险按钮底 / 画布（按钮边界）", "--color-danger-solid", "--color-bg", 3.0),
    ("警告文字 / 警告淡底", "--color-warn", "--color-warn-soft", 4.5),
    ("警告文字 / 画布", "--color-warn", "--color-bg", 4.5),
    ("成功文字 / 成功淡底", "--color-success", "--color-success-soft", 4.5),
    ("成功文字 / 画布", "--color-success", "--color-bg", 4.5),
    ("轻提示文字 / 轻提示底", "--color-toast-text", "--color-toast-bg", 4.5),
    ("三级文字 / 画布（置灰、示例）", "--color-text-tertiary", "--color-bg", 3.0),
]


def tokens(css):
    """返回 {主题: {令牌: 色}}。主题取 :root（light）与 [data-theme="dark"]（dark）。"""
    out = {"light": {}, "dark": {}}
    for m in re.finditer(r"(:root|\[data-theme=\"dark\"\])\s*\{([^}]*)\}", css):
        theme = "dark" if "dark" in m.group(1) else "light"
        for name, value in re.findall(r"(--[\w-]+)\s*:\s*([^;]+);", m.group(2)):
            out[theme][name] = value.strip()
    return out


def rgb(value):
    m = re.fullmatch(r"#([0-9a-fA-F]{6})", value.strip())
    if m:
        return tuple(int(m.group(1)[i:i + 2], 16) / 255 for i in (0, 2, 4))
    raise SystemExit(f"不是六位十六进制色值，无法计算：{value}")


def lum(c):
    ch = [x / 12.92 if x <= 0.03928 else ((x + 0.055) / 1.055) ** 2.4 for x in c]
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]


def contrast(fg, bg):
    a, b = sorted((lum(rgb(fg)), lum(rgb(bg))), reverse=True)
    return (a + 0.05) / (b + 0.05)


def main():
    css = open(PATH, encoding="utf-8").read()
    data = tokens(css)
    worst = None
    bad = 0
    for theme in ("light", "dark"):
        print(f"[{theme}]")
        for name, fg, bg, least in PAIRS:
            if fg not in data[theme]:
                data[theme][fg] = data["light"][fg]  # 深色没单独覆盖的令牌沿用浅色的值
            if bg not in data[theme]:
                data[theme][bg] = data["light"][bg]
            ratio = contrast(data[theme][fg], data[theme][bg])
            ok = ratio >= least
            bad += 0 if ok else 1
            if least >= 4.5 and (worst is None or ratio < worst[0]):
                worst = (ratio, theme, name)
            print(f"  {'通过' if ok else '不通过'}  {ratio:5.2f}:1（要求 ≥ {least}）  {name}")
    print(f"正文类组合的最低对比度：{worst[0]:.2f}:1（{worst[1]}，{worst[2]}）")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
