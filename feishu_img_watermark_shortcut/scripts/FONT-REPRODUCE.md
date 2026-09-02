# 字体可复现（FONT-REPRODUCE）

> `src/font-data.ts` 的完整复现配方。任何一环变动都需重新生成并更新本文档哈希。

## 输入

| 项 | 值 |
|---|---|
| 源字体 | Noto Sans CJK SC Regular（SIL OFL 1.1，无 Reserved Font Name） |
| 下载 URL | https://github.com/notofonts/noto-cjk/raw/main/Sans/OTF/SimplifiedChinese/NotoSansCJKsc-Regular.otf |
| 源字体 sha256 | `2c76254f6fc379fddfce0a7e84fb5385bb135d3e399294f6eeb6680d0365b74b` |
| 字符集 | `tests/fixtures/gb2312-chars.txt`（GB2312 可编码全集 6976 字：ASCII + 6763 汉字 + 全角标点，生成脚本见下文） |
| 字符集 sha256 | `5d61dd121af70e9c7e0a9de7b63e66b0de7e045af364247a1427e130cf8aa633` |
| 许可证 | `assets/OFL.txt`（随包分发，OFL 合规要求） |

## 工具与参数

| 项 | 值 |
|---|---|
| 子集工具 | fonttools（pyftsubset）`pip3 install fonttools brotli`，本次使用版本见 `pip3 show fonttools`（2026-09-02 实测 4.x） |
| 子集命令 | `python3 -m fontTools.subset NotoSansCJKsc-Regular.otf --text-file=gb2312-chars.txt --output-file=NotoSansSC-subset.otf --layout-features='*'` |
| 子集产物 | `assets/NotoSansSC-subset.otf`（3,329,832 字节，13102 glyphs） |
| 子集产物 sha256 | `5dcdef45b4bf038b689601842cf804f9eb52dcdcfffa131bbf40ff7bb072c44a` |

## 字符集生成（Python）

```python
chars = [chr(c) for c in range(0x20, 0x7F)]  # ASCII
for c in range(0x4E00, 0x9FFF + 1):          # CJK 统一表意文字中 GB2312 可编码者
    try:
        chr(c).encode('gb2312'); chars.append(chr(c))
    except UnicodeEncodeError:
        pass
for c in list(range(0x3000, 0x303F + 1)) + list(range(0xFF00, 0xFFEF + 1)):  # CJK 标点/全角
    try:
        chr(c).encode('gb2312'); chars.append(chr(c))
    except UnicodeEncodeError:
        pass
```

## 生成 base64 模块

```bash
npm run gen:font   # scripts/gen-font-data.ts：assets/NotoSansSC-subset.otf -> src/font-data.ts
```

## 已知降级

GB2312 外字符（emoji、生僻字、繁体部分字）渲染为空白，execute 日志只记缺字数量（不记 codePoint）。
