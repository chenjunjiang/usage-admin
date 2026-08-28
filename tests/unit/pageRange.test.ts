import { describe, it, expect } from "vitest";
import { parsePageRange, PageRangeError } from "../../src/lib/pdf/pageRange";

// T3 页码表达式（spec 语法）：
// 逗号分隔 N 或 N-M；允许空格/中文逗号；页码从 1 开始；
// 反向/越界/0/非数字报错（带 i18n key）；重复保留；乱序按输入顺序
describe("parsePageRange", () => {
  it("基本：'3,4,5-6' -> [3,4,5,6]", () => {
    expect(parsePageRange("3,4,5-6", 12)).toEqual([3, 4, 5, 6]);
  });

  it("单页：'1' -> [1]", () => {
    expect(parsePageRange("1", 12)).toEqual([1]);
  });

  it("乱序保留输入顺序：'5,1' -> [5,1]", () => {
    expect(parsePageRange("5,1", 12)).toEqual([5, 1]);
  });

  it("重复页保留：'3,3' -> [3,3]", () => {
    expect(parsePageRange("3,3", 12)).toEqual([3, 3]);
  });

  it("空白容忍：' 5 , 1 ' -> [5,1]", () => {
    expect(parsePageRange(" 5 , 1 ", 12)).toEqual([5, 1]);
  });

  it("中文逗号：'3，5' -> [3,5]", () => {
    expect(parsePageRange("3，5", 12)).toEqual([3, 5]);
  });

  it("区间：'1-3' -> [1,2,3]", () => {
    expect(parsePageRange("1-3", 12)).toEqual([1, 2, 3]);
  });

  it("区间相等合法：'4-4' -> [4]", () => {
    expect(parsePageRange("4-4", 12)).toEqual([4]);
  });

  it("反向区间报错（i18n key=reversed）", () => {
    expect(() => parsePageRange("5-3", 12)).toThrowError(PageRangeError);
    try {
      parsePageRange("5-3", 12);
      expect.unreachable();
    } catch (e) {
      expect((e as PageRangeError).i18nKey).toBe("error.pageRange.reversed");
      expect((e as PageRangeError).params).toEqual({ part: "5-3" });
    }
  });

  it("页码 0 报错（i18n key=outOfRange）", () => {
    try {
      parsePageRange("0", 12);
      expect.unreachable();
    } catch (e) {
      expect((e as PageRangeError).i18nKey).toBe("error.pageRange.outOfRange");
    }
  });

  it("超总页数报错（i18n key=outOfRange，含页码参数）", () => {
    try {
      parsePageRange("9", 3);
      expect.unreachable();
    } catch (e) {
      expect((e as PageRangeError).i18nKey).toBe("error.pageRange.outOfRange");
      expect((e as PageRangeError).params).toMatchObject({ page: 9, total: 3 });
    }
  });

  it("非数字报错（i18n key=invalid）", () => {
    try {
      parsePageRange("a", 12);
      expect.unreachable();
    } catch (e) {
      expect((e as PageRangeError).i18nKey).toBe("error.pageRange.invalid");
    }
  });

  it("空输入报错（i18n key=empty）", () => {
    try {
      parsePageRange("   ", 12);
      expect.unreachable();
    } catch (e) {
      expect((e as PageRangeError).i18nKey).toBe("error.pageRange.empty");
    }
  });

  it("残缺区间 '2-' 报错（i18n key=invalid）", () => {
    try {
      parsePageRange("2-", 12);
      expect.unreachable();
    } catch (e) {
      expect((e as PageRangeError).i18nKey).toBe("error.pageRange.invalid");
    }
  });
});
