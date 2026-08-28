// 页码表达式解析（spec 语法）
// 语法：逗号分隔的 N 或 N-M；允许空格与中文逗号；页码从 1 开始
// 反向区间/越界/0/非数字报错（带 i18n key）；重复页保留；乱序按输入顺序

export class PageRangeError extends Error {
  constructor(
    public readonly i18nKey: string,
    public readonly params: Record<string, string | number> = {},
  ) {
    super(i18nKey);
    this.name = "PageRangeError";
  }
}

/**
 * 解析页码表达式为页码数组（1 起，按输入顺序，保留重复）
 * @param input 用户输入，如 "3,4,5-6"
 * @param totalPages 文档总页数（越界校验依据）
 */
export function parsePageRange(input: string, totalPages: number): number[] {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new PageRangeError("error.pageRange.empty");
  }

  const pages: number[] = [];
  // 支持中英文逗号与空白作为分隔
  for (const part of trimmed.split(/[,，\s]+/)) {
    if (!part) continue;
    const m = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!m) {
      throw new PageRangeError("error.pageRange.invalid", { part });
    }
    const from = Number(m[1]);
    const to = m[2] !== undefined ? Number(m[2]) : from;
    if (to < from) {
      throw new PageRangeError("error.pageRange.reversed", { part });
    }
    for (let p = from; p <= to; p++) {
      if (p < 1 || p > totalPages) {
        throw new PageRangeError("error.pageRange.outOfRange", { page: p, total: totalPages });
      }
      pages.push(p);
    }
  }

  if (pages.length === 0) {
    throw new PageRangeError("error.pageRange.empty");
  }
  return pages;
}
