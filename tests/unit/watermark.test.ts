import { describe, it, expect } from "vitest";
import { countChars, validateWatermarkText, layoutPositions, WatermarkError } from "../../src/lib/pdf/watermark";

describe("watermark 纯函数", () => {
  it("码点计数：emoji 与组合字符按码点算（E11）", () => {
    expect(countChars("abc")).toBe(3);
    expect(countChars("内部资料")).toBe(4);
    expect(countChars("a🎉b")).toBe(3);
  });

  it("文字校验：空 -> error.watermark.empty", () => {
    try {
      validateWatermarkText("   ");
      expect.unreachable();
    } catch (e) {
      expect((e as WatermarkError).i18nKey).toBe("error.watermark.empty");
    }
  });

  it("文字校验：51 码点 -> error.watermark.tooLong", () => {
    try {
      validateWatermarkText("a".repeat(51));
      expect.unreachable();
    } catch (e) {
      expect((e as WatermarkError).i18nKey).toBe("error.watermark.tooLong");
      expect((e as WatermarkError).params).toMatchObject({ max: 50 });
    }
  });

  it("文字校验：50 码点边界通过（含 emoji）", () => {
    expect(() => validateWatermarkText("内部资料🎉".repeat(5))).not.toThrow();
  });

  it("布局：平铺 3x3 -> 9 个位置，均在页内", () => {
    const pos = layoutPositions("tile", 600, 800, 200, 60);
    expect(pos).toHaveLength(9);
    for (const p of pos) {
      expect(p.x).toBeGreaterThanOrEqual(0);
      expect(p.x + 200).toBeLessThanOrEqual(600);
      expect(p.y).toBeGreaterThanOrEqual(0);
      expect(p.y + 60).toBeLessThanOrEqual(800);
    }
  });

  it("布局：居中 -> 1 个位置在页面中心", () => {
    const [p] = layoutPositions("center", 600, 800, 200, 60);
    expect(p.x).toBe(200);
    expect(p.y).toBe(370);
  });

  it("布局：底部居中 -> 1 个位置贴近底部", () => {
    const [p] = layoutPositions("bottom", 600, 800, 200, 60);
    expect(p.x).toBe(200);
    expect(p.y).toBeGreaterThan(600);
    expect(p.y + 60).toBeLessThanOrEqual(800);
  });
});
