import { describe, it, expect } from "vitest";
import { getScale, estimateBitmapBytes, imageName, shouldSuggestPartial, MAX_SUGGEST_PAGES } from "../../src/lib/pdf/toImage";

describe("toImage 纯函数", () => {
  it("清晰度：1x=scale 1.5，2x=scale 3.0", () => {
    expect(getScale("1x")).toBe(1.5);
    expect(getScale("2x")).toBe(3.0);
  });

  it("位图大小估算：宽×高×4×页数（输出预估闸）", () => {
    expect(estimateBitmapBytes(800, 1100, 10)).toBe(800 * 1100 * 4 * 10);
  });

  it("图片命名：{原名}_p{n}.{png|jpg}", () => {
    expect(imageName("合同", 3, "png")).toBe("合同_p3.png");
    expect(imageName("合同", 12, "jpeg")).toBe("合同_p12.jpg");
  });

  it(`超过 ${MAX_SUGGEST_PAGES} 页建议仅前 N 页（D6/E5）`, () => {
    expect(shouldSuggestPartial(200)).toBe(false);
    expect(shouldSuggestPartial(201)).toBe(true);
    expect(shouldSuggestPartial(500)).toBe(true);
  });
});
