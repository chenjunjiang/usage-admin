// 输出文件命名工具（spec 命名规则）
// 非法字符 /\\:*?"<>| -> _；Unicode NFC；输出集内重名追加 _2/_3；页码列表压缩形式

const ILLEGAL = /[/\\:*?"<>|]/g;

/** 文件名净化：非法字符替换 + NFC 规范化（E7/S4：zip 内复用同一套） */
export function sanitizeFileName(name: string): string {
  return name.replace(ILLEGAL, "_").normalize("NFC");
}

/** 分离主名与扩展名（"archive.tar.gz" -> base "archive.tar", ext ".gz"） */
export function splitFileName(name: string): { base: string; ext: string } {
  const i = name.lastIndexOf(".");
  if (i <= 0) return { base: name, ext: "" };
  return { base: name.slice(0, i), ext: name.slice(i) };
}

/** 输出集内去重：重名追加 _2/_3（used 会被就地更新） */
export function dedupeName(name: string, used: Set<string>): string {
  if (!used.has(name)) {
    used.add(name);
    return name;
  }
  const { base, ext } = splitFileName(name);
  let n = 2;
  while (used.has(`${base}_${n}${ext}`)) n++;
  const out = `${base}_${n}${ext}`;
  used.add(out);
  return out;
}

/** 页码数组压缩为区间表示：[1,2,3,7,8] -> "1-3,7-8"（保持输入顺序） */
export function compressPages(pages: number[]): string {
  if (pages.length === 0) return "";
  const parts: string[] = [];
  let start = pages[0];
  let prev = pages[0];
  const flush = () => parts.push(start === prev ? `${start}` : `${start}-${prev}`);
  for (let i = 1; i < pages.length; i++) {
    if (pages[i] === prev + 1) {
      prev = pages[i];
      continue;
    }
    flush();
    start = prev = pages[i];
  }
  flush();
  return parts.join(",");
}

/** 输出文件命名：{原名}_p{页码压缩}.{ext}（已含 sanitize） */
export function outputName(baseName: string, pages: number[], ext: string): string {
  const base = sanitizeFileName(baseName);
  return `${base}_p${compressPages(pages)}.${ext}`;
}
