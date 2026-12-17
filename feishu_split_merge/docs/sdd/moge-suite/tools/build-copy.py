#!/usr/bin/env python3
"""墨格原型三语文案的清单抽取、校验与合并。

页面（design/pages/*.html）只写中文。本脚本：
  1. 抽取全部界面文字（文本节点与 placeholder / title / aria-label / data-tip），
     跳过脚本、样式、SVG、代码框以及带 data-no-i18n 的元素；
  2. 为每条中文原文求「最短唯一前缀」，作为译文表里稳定的对照键；
  3. 校验译文、合并成 design/copy.json，供 design/proto.js 切换语言时按中文原文替换。

用法：
  python3 -I tools/build-copy.py <design 目录> --sources <份数>     重新生成 design/i18n/source-N.tsv 待译清单
  python3 -I tools/build-copy.py <design 目录> --merge <新译文文件>    页面文字改过之后用：去掉已不存在的条目，并入新译文
                                                                        （每行：中文原文‖English‖日本語），按当前原文重算前缀
  python3 -I tools/build-copy.py <design 目录> --check <译文文件>   校验一份译文（前缀‖English‖日本語，或用制表符分隔）
  python3 -I tools/build-copy.py <design 目录> --assemble           把 design/i18n/part-*.tsv 合并成 design/i18n/copy.tsv
  python3 -I tools/build-copy.py <design 目录>                      校验 copy.tsv 与 patterns.tsv 并生成 design/copy.json

约定见 design/i18n/TRANSLATE.md。只用标准库。
"""
import glob
import json
import os
import re
import sys
from html.parser import HTMLParser

SKIP_TAG = {"script", "style", "svg", "pre", "code"}
SEP = "‖"  # 译文行的备用分隔符（正文里不会出现），与制表符二选一
ATTRS = ["placeholder", "title", "aria-label", "data-tip", "data-tip-disabled"]
MIN_PREFIX = 6
HAS_CJK = re.compile(r"[一-鿿]")


class _Extractor(HTMLParser):
    """收集需要翻译的文字：文本节点与四个无障碍/提示属性。"""

    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []  # [(标签, 是否跳过)]
        self.out = []

    def _skip(self, tag, attrs):
        return tag in SKIP_TAG or "data-no-i18n" in attrs

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        skip = self._skip(tag, a)
        self.stack.append((tag, skip))
        if not skip:
            for key in ATTRS:
                if a.get(key):
                    self.out.append(a[key].strip())

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if self.stack and self.stack[-1][0] == tag:
            self.stack.pop()

    def handle_endtag(self, tag):
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                del self.stack[i:]
                break

    def handle_data(self, data):
        if any(skip for _, skip in self.stack):
            # 内联脚本里的中文字面量也收：页面脚本会把它们写进界面（计数、提示语、状态标签）
            if self.stack and self.stack[-1][0] == "script":
                self.out.extend(script_literals(data))
            return
        text = data.strip()
        if text:
            self.out.append(text)


LITERAL = re.compile(r"'(?:[^'\\\n]|\\.)*'|\"(?:[^\"\\\n]|\\.)*\"")
COMMENT = re.compile(r"/\*[\s\S]*?\*/|//[^\n]*")
# 样例数据（如导出配置的 JSON）夹在这对注释之间：脚本里出现的中文字符串是数据，不是界面文字
I18N_OFF = re.compile(r"/\*\s*i18n-off\s*\*/[\s\S]*?/\*\s*i18n-on\s*\*/")


def script_literals(code):
    """脚本里完整的中文字符串。拼在 + 号两侧的碎片不算（交给模板），选择器之类也不算。"""
    code = I18N_OFF.sub(lambda m: " " * len(m.group(0)), code)
    code = COMMENT.sub(lambda m: " " * len(m.group(0)), code)  # 去注释但保留偏移
    found = []
    for m in LITERAL.finditer(code):
        text = m.group(0)[1:-1].strip()
        if not HAS_CJK.search(text) or any(ch in text for ch in "[]=#<"):
            continue
        before = code[:m.start()].rstrip()
        after = code[m.end():].lstrip()
        if before.endswith("+") or after.startswith("+"):
            continue
        found.append(text)
    return found


def inventory(pages_dir):
    """返回 {中文原文: {出现过的文件名}}，只收含中文的条目。

    来源有两处：各页面的文字与内联脚本；design/*.js（公共脚本会往页面里生成界面，例如本机配置导入 / 导出弹窗）。
    """
    where = {}
    for path in sorted(glob.glob(os.path.join(pages_dir, "*.html"))):
        name = os.path.basename(path)
        parser = _Extractor()
        with open(path, encoding="utf-8") as fh:
            parser.feed(fh.read())
        for text in parser.out:
            if HAS_CJK.search(text):
                where.setdefault(text, set()).add(name)
    for path in sorted(glob.glob(os.path.join(os.path.dirname(pages_dir), "*.js"))):
        name = os.path.basename(path)
        with open(path, encoding="utf-8") as fh:
            for text in script_literals(fh.read()):
                where.setdefault(text, set()).add(name)
    return where


def unique_prefixes(texts):
    """为每条原文求最短唯一前缀（至少 MIN_PREFIX 个字；短于它的用整条）。"""
    rows = sorted(texts)

    def prefix_of(text):
        n = MIN_PREFIX
        while n < len(text):
            head = text[:n]
            # 前缀不以空白结尾：表里看不见，容易抄错
            if not head[-1].isspace() and sum(1 for t in rows if t.startswith(head)) == 1:
                return head
            n += 1
        return text

    pairs = [(prefix_of(t), t) for t in rows]
    seen = {}
    for head, text in pairs:
        assert head not in seen, f"前缀重复：{head}"
        seen[head] = text
    return seen


def read_tsv(path, ncols):
    rows = []
    with open(path, encoding="utf-8") as fh:
        for no, line in enumerate(fh, 1):
            line = line.rstrip("\n")
            if not line.strip() or line.startswith("#"):
                continue
            cells = line.split("\t") if "\t" in line else line.split(SEP)
            if len(cells) != ncols:
                raise SystemExit(f"{path} 第 {no} 行应有 {ncols} 列，实际 {len(cells)} 列：{line[:60]}")
            if any(not c.strip() for c in cells):
                raise SystemExit(f"{path} 第 {no} 行有空列：{line[:60]}")
            rows.append(cells)
    return rows


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    design = argv[1]
    pages_dir = os.path.join(design, "pages")
    i18n_dir = os.path.join(design, "i18n")
    where = inventory(pages_dir)
    prefixes = unique_prefixes(where)
    scripts = sorted({name for names in where.values() for name in names if name.endswith(".js")})
    print(f"界面文字：含中文 {len(where)} 条，来自 {len(glob.glob(os.path.join(pages_dir, '*.html')))} 个页面"
          + (f"和公共脚本 {'、'.join(scripts)}" if scripts else ""))

    if argv[2:3] == ["--sources"]:
        parts = int(argv[3]) if len(argv) > 3 else 4
        os.makedirs(i18n_dir, exist_ok=True)
        items = sorted(prefixes.items(), key=lambda kv: kv[1])
        size = (len(items) + parts - 1) // parts
        for i in range(parts):
            chunk = items[i * size:(i + 1) * size]
            path = os.path.join(i18n_dir, f"source-{i + 1}.tsv")
            with open(path, "w", encoding="utf-8") as fh:
                fh.write(f"# 待译清单（第 {i + 1}/{parts} 份）：唯一前缀<TAB>中文原文。\n"
                         f"# 译文写进 part-{i + 1}.tsv，每行：唯一前缀<TAB>English<TAB>日本語\n")
                for head, text in chunk:
                    fh.write(f"{head}\t{text}\n")
            print(f"  {os.path.relpath(path, design)}：{len(chunk)} 条")
        return 0

    if argv[2:3] == ["--check"]:
        rows = read_tsv(argv[3], 3)
        errors, heads = [], set()
        for head, en, ja in rows:
            if head not in prefixes:
                errors.append(f"前缀对不上：{head!r}")
            elif head in heads:
                errors.append(f"前缀重复：{head!r}")
            heads.add(head)
        target = os.path.basename(argv[3])
        match = re.fullmatch(r"part-(\d+)\.tsv", target)
        if match:
            src_path = os.path.join(i18n_dir, f"source-{match.group(1)}.tsv")
            if os.path.exists(src_path):
                expected = {r[0] for r in read_tsv(src_path, 2)}
                missing = sorted(expected - heads)
                extra = sorted(heads - expected)
                if missing:
                    errors.append(f"缺 {len(missing)} 条，例如：{missing[:5]}")
                if extra:
                    errors.append(f"多出 {len(extra)} 条，例如：{extra[:5]}")
        if errors:
            print(f"未通过（{len(errors)} 处）：")
            for e in errors[:30]:
                print("  -", e)
            return 1
        print(f"通过：{target} 共 {len(rows)} 行，前缀全部对得上")
        return 0

    if argv[2:3] == ["--merge"]:
        # 页面文字改过之后用：去掉词典里已经不存在的条目，并入一份新译文（中文‖English‖日本語），按当前原文重算前缀。
        # 新译文里的原文必须在页面上存在，页面上的每条原文都必须有译文，否则不落盘。只传一个空文件也可以，用来清掉失效条目。
        copy_path = os.path.join(i18n_dir, "copy.tsv")
        by_text, dropped = {}, 0
        if os.path.exists(copy_path):
            for _head, text, en, ja in read_tsv(copy_path, 4):
                if text in where:
                    by_text[text] = (en, ja)
                else:
                    dropped += 1
        if len(argv) < 4:
            raise SystemExit(__doc__)
        errors, added = [], 0
        for zh, en, ja in read_tsv(argv[3], 3):
            if zh not in where:
                errors.append(f"新译文里有、页面上没有：{zh[:30]!r}")
            elif zh in by_text:
                errors.append(f"词典里已有，不该重复给（要改旧译文请直接改 copy.tsv）：{zh[:30]!r}")
            else:
                by_text[zh] = (en, ja)
                added += 1
        missing = sorted(t for t in where if t not in by_text)
        errors += [f"还缺译文：{t[:40]!r}" for t in missing[:30]]
        if errors:
            print(f"未合并（{len(errors)} 处）：")
            for e in errors:
                print("  -", e)
            return 1
        head_of = {text: head for head, text in prefixes.items()}
        with open(copy_path, "w", encoding="utf-8") as fh:
            fh.write("# 墨格原型三语文案源文件：唯一前缀<TAB>中文原文<TAB>English<TAB>日本語\n")
            for text in sorted(by_text):
                fh.write(f"{head_of[text]}\t{text}\t{by_text[text][0]}\t{by_text[text][1]}\n")
        print(f"已合并 → {os.path.relpath(copy_path, design)}：共 {len(by_text)} 条（去掉页面上已不存在的 {dropped} 条，新并入 {added} 条）；"
              f"接着运行默认命令生成 copy.json")
        return 0

    if argv[2:3] == ["--assemble"]:
        # copy.tsv 按完整原文存译文，是长期的源文件（改译文直接改它）；part-*.tsv 只补它没有的条目。
        # 这样新增原文让旧前缀变了，也不会把已有译文挤掉。
        by_text, stale, seen = {}, [], set()
        copy_path = os.path.join(i18n_dir, "copy.tsv")
        if os.path.exists(copy_path):
            for _head, text, en, ja in read_tsv(copy_path, 4):
                if text in where:
                    by_text[text] = (en, ja)
        kept = len(by_text)
        for path in sorted(glob.glob(os.path.join(i18n_dir, "part-*.tsv"))):
            for head, en, ja in read_tsv(path, 3):
                if head not in prefixes:
                    stale.append(head)
                    continue
                text = prefixes[head]
                if text in seen:
                    raise SystemExit(f"同一条原文在多份译文里重复：{text[:30]}")
                seen.add(text)
                if text not in by_text:
                    by_text[text] = (en, ja)
        out = copy_path
        with open(out, "w", encoding="utf-8") as fh:
            fh.write("# 墨格原型三语文案源文件：唯一前缀<TAB>中文原文<TAB>English<TAB>日本語\n")
            for head, text in sorted(prefixes.items(), key=lambda kv: kv[1]):
                if text in by_text:
                    en, ja = by_text[text]
                    fh.write(f"{head}\t{text}\t{en}\t{ja}\n")
        print(f"已合并 {len(by_text)} 条 → {os.path.relpath(out, design)}（沿用 copy.tsv {kept} 条，从 part 补入 {len(by_text) - kept} 条）；"
              f"另有 {len(stale)} 条 part 译文对应的原文已不存在，未并入")
        return 0

    copy_path = os.path.join(i18n_dir, "copy.tsv")
    if not os.path.exists(copy_path):
        raise SystemExit(f"还没有 {os.path.relpath(copy_path, design)}：先写好 part-*.tsv，再运行 --assemble 合并")
    rows = read_tsv(copy_path, 4)
    errors, table = [], {}
    for head, text, en, ja in rows:
        if head not in prefixes:
            errors.append(f"前缀对不上：{head!r}（{text[:20]}）")
        elif prefixes[head] != text:
            errors.append(f"前缀与原文不一致：{head!r} → 清单里是「{prefixes[head][:30]}」，表里写的是「{text[:30]}」")
        elif text in table:
            errors.append(f"原文重复：{text[:30]}")
        table[text] = (en, ja)
    missing = [t for t in sorted(where) if t not in table]
    if errors:
        print(f"未通过（{len(errors)} 处）：")
        for e in errors[:30]:
            print("  -", e)
        return 1
    payload = {"en": {t: table[t][0] for t in sorted(table)}, "ja": {t: table[t][1] for t in sorted(table)}}
    pat_path = os.path.join(i18n_dir, "patterns.tsv")
    if os.path.exists(pat_path):
        en_p, ja_p = {}, {}

        def slots(text):
            return sorted(int(i) for i in re.findall(r"\{(\d+)\}", text))

        for tpl, en, ja in read_tsv(pat_path, 3):
            if slots(tpl) != list(range(len(slots(tpl)))) or sorted(slots(en)) != sorted(slots(tpl)) or sorted(slots(ja)) != sorted(slots(tpl)):
                errors.append(f"模板占位符不一致：{tpl!r} → {en!r} / {ja!r}")
            # 页面脚本查模板时，会把「引号里的内容」连同引号一起换成占位符，所以键里不能留引号
            key = re.sub(r"「([^」]*)」", r"\1", tpl)
            en_p[key], ja_p[key] = en, ja
        if errors:
            print(f"未通过（{len(errors)} 处）：")
            for e in errors[:30]:
                print("  -", e)
            return 1
        payload["en-patterns"], payload["ja-patterns"] = en_p, ja_p
        print(f"模板 {len(en_p)} 条")
    out = os.path.join(design, "copy.json")
    with open(out, "w", encoding="utf-8") as fh:
        json.dump(payload, fh, ensure_ascii=False, indent=2)
        fh.write("\n")
    print(f"已译 {len(table)} 条，未译 {len(missing)} 条 → {os.path.relpath(out, design)}")
    for t in missing:
        print("  未译：", [h for h, x in prefixes.items() if x == t][0] + " ‖ " + t + " ‖（" + "、".join(sorted(where[t])[:2]) + "）")
    return 1 if missing else 0   # 还有没译的原文时退出码为 1，签退检查据此拦住


if __name__ == "__main__":
    sys.exit(main(sys.argv))
