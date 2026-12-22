# -*- coding: utf-8 -*-
"""构建 usage_admin 方案评审的送审包（单条消息，供 run_review_single.py 发送）。

材料来源全部机械读取，不做人工转写：
- 材料一～五：usage_admin/openspec/changes/add-usage-analytics-admin/ 四件套全文
- 材料六：docs/reviews/external-facts-20261221.md（官方文档原文摘录，含来源与抓取日期）
- 材料七：既定事实机械截取（CONTEXT.md 指定行、split_merge CLAUDE.md 命中行、家族根 CLAUDE.md 归属规则节），每行带行号
- 材料八：三个渲染服务 api/*.ts 全文

用法：python3 -I scripts/review/build_review_pack.py [--out /tmp/usage-review-r1/pack.md]
退出码 0=成功；消息超过 150 KB 或校验失败时退出码 1，拒绝输出送审包。
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
USAGE_ADMIN = os.path.abspath(os.path.join(HERE, "..", ".."))
FAMILY = os.path.abspath(os.path.join(USAGE_ADMIN, ".."))
CHANGE = os.path.join(USAGE_ADMIN, "openspec", "changes", "add-usage-analytics-admin")
MAX_BYTES = 150 * 1024

MATERIAL_FILES = {
    "proposal": os.path.join(CHANGE, "proposal.md"),
    "spec_telemetry": os.path.join(CHANGE, "specs", "usage-telemetry", "spec.md"),
    "spec_admin": os.path.join(CHANGE, "specs", "usage-admin", "spec.md"),
    "design": os.path.join(CHANGE, "design.md"),
    "tasks": os.path.join(CHANGE, "tasks.md"),
    "external_facts": os.path.join(USAGE_ADMIN, "docs", "reviews", "external-facts-20261221.md"),
    "handlers": None,  # 下面单独拼
}

HANDLER_FILES = [
    ("qr-render-api/api/code.ts", os.path.join(FAMILY, "qr-render-api", "api", "code.ts")),
    ("wm-render-api/api/watermark.ts", os.path.join(FAMILY, "wm-render-api", "api", "watermark.ts")),
    ("compress-render-api/api/compress.ts", os.path.join(FAMILY, "compress-render-api", "api", "compress.ts")),
]

# 材料七：split_merge CLAUDE.md 里与埋点/存储/计量相关的行（按子串命中整行截取）
SPLIT_MERGE_KEYS = ("上报使用统计", "SHA-256(baseId)", "外部存储组合", "M0-05 实测无企业级", "归属标识」算")
MARKERS = ["材料%s" % c for c in "一二三四五六七八九十"]


def numbered(path, pred=None):
    """整文件或命中行带行号输出（L行号: 内容），供评审方回查。"""
    out = []
    with open(path, encoding="utf-8") as f:
        for i, line in enumerate(f, 1):
            if pred is None or pred(line):
                out.append("L%d: %s" % (i, line.rstrip("\n")))
    return "\n".join(out)


def build_fixed_facts():
    parts = []
    ctx = os.path.join(FAMILY, "CONTEXT.md")
    lines = open(ctx, encoding="utf-8").read().splitlines()
    faas = lines[20]   # CONTEXT.md 第 21 行：faas.md context 字段表
    loglim = lines[23]  # CONTEXT.md 第 24 行：捷径生产日志查询限制
    if "tenantKey" not in faas or "baseOwnerID" not in faas:
        sys.exit("CONTEXT.md 第 21 行不像 faas.md context 字段表（缺 tenantKey/baseOwnerID），拒绝发送")
    if "6h" not in loglim or "500" not in loglim:
        sys.exit("CONTEXT.md 第 24 行不像日志限制行（缺 6h/500），拒绝发送")
    parts.append("### 七-1 CONTEXT.md 第 21 行（官方 faas.md 捷径 context 字段表，2026-10 记录）\nL21: %s" % faas)
    parts.append("### 七-2 CONTEXT.md 第 24 行（捷径生产沙箱日志查询限制）\nL24: %s" % loglim)

    sm = os.path.join(FAMILY, "feishu_split_merge", "CLAUDE.md")
    hits = numbered(sm, lambda l: any(k in l for k in SPLIT_MERGE_KEYS))
    if hits.count("\n") + 1 < 3:
        sys.exit("split_merge CLAUDE.md 命中行不足 3 行，关键词表可能过期，拒绝发送")
    parts.append("### 七-3 feishu_split_merge/CLAUDE.md 命中行（使用统计上报内容、存储组合、计量口径）\n%s" % hits)

    root = os.path.join(FAMILY, "CLAUDE.md")
    text = open(root, encoding="utf-8").read()
    m = re.search(r"(## 目录与项目归属规则.*?)(?=\n## )", text, re.S)
    if not m or "OpenSpec root 跟项目走" not in m.group(1):
        sys.exit("家族根 CLAUDE.md 没截到「目录与项目归属规则」整节，拒绝发送")
    off = text[: m.start()].count("\n") + 1
    body = "\n".join("L%d: %s" % (off + i, l) for i, l in enumerate(m.group(1).splitlines()))
    parts.append("### 七-4 家族根 CLAUDE.md「目录与项目归属规则」整节（2026-12-21 项目方确认）\n%s" % body)
    return "\n\n".join(parts)


def build_handlers():
    parts = []
    for label, path in HANDLER_FILES:
        if not os.path.isfile(path):
            sys.exit("找不到渲染服务源码 %s，拒绝发送" % path)
        parts.append("### %s\n```typescript\n%s\n```" % (label, open(path, encoding="utf-8").read().rstrip("\n")))
    return "\n\n".join(parts)


def main():
    args = sys.argv[1:]
    out_path = "/tmp/usage-review-r1/pack.md"
    if "--out" in args:
        out_path = args[args.index("--out") + 1]
    template_name = "prompt-analytics-r1-single.md"
    if "--template" in args:
        template_name = args[args.index("--template") + 1]

    template = open(os.path.join(HERE, template_name), encoding="utf-8").read()
    mat = {}
    for key, path in MATERIAL_FILES.items():
        if path is None:
            continue
        if not os.path.isfile(path):
            sys.exit("缺材料文件 %s" % path)
        mat[key] = open(path, encoding="utf-8").read().strip()
    mat["fixed_facts"] = build_fixed_facts()
    mat["handlers"] = build_handlers()

    # 清零复核（第二轮起）增量材料：上一轮发现清单 + 处置表，路径由参数传入，默认第一轮。模板里有占位才加载
    prev_review = os.path.join(USAGE_ADMIN, "docs", "reviews", "round1-review-20261221.md")
    prev_disp = os.path.join(USAGE_ADMIN, "docs", "reviews", "round1-dispositions-20261221.md")
    if "--prev-review" in args:
        prev_review = args[args.index("--prev-review") + 1]
    if "--prev-dispositions" in args:
        prev_disp = args[args.index("--prev-dispositions") + 1]
    if "{{previous_findings}}" in template:
        mat["previous_findings"] = open(prev_review, encoding="utf-8").read().strip()
    if "{{dispositions}}" in template:
        mat["dispositions"] = open(prev_disp, encoding="utf-8").read().strip()

    order = ["proposal", "spec_telemetry", "spec_admin", "design", "tasks", "external_facts", "fixed_facts", "handlers"]
    prompt = template
    for key in order + ["previous_findings", "dispositions"]:
        if key in mat:
            prompt = prompt.replace("{{%s}}" % key, mat[key])
    left = re.findall(r"\{\{\w+\}\}", prompt)
    if left:
        sys.exit("提示词里还有没替换的占位：%s" % left)
    for mk in MARKERS:
        for key in order:
            if ("<<<<%s" % mk) in mat[key] or ("====%s>>>>" % mk) in mat[key]:
                sys.exit("材料 %s 内部出现与起止标记相同的文字（%s），换标记再跑" % (key, mk))

    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    open(out_path, "w", encoding="utf-8").write(prompt)
    total = len(prompt.encode("utf-8"))
    for key in order:
        print("%-16s %6d 字节" % (key, len(mat[key].encode("utf-8"))))
    print("总长 %d 字节（上限 %d）-> %s" % (total, MAX_BYTES, out_path))
    if total > MAX_BYTES:
        sys.exit("超过 150 KB 会被网关静默截断，拒绝输出；缩小材料再跑")
    return 0


if __name__ == "__main__":
    sys.exit(main())
