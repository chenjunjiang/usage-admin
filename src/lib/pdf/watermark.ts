// PDF 文字水印（canvas -> PNG -> embedPng 方案，绕开 WinAnsi 中文限制）
// 纯函数部分（可单测）：码点计数 / 文字校验 / 布局位置
// 渲染部分（浏览器）：canvas 绘制（纯色不预写 alpha，E11）-> embedPng -> drawImage

export type WatermarkLayout = "tile" | "center" | "bottom";

export class WatermarkError extends Error {
  constructor(
    public readonly i18nKey: string,
    public readonly params: Record<string, string | number> = {},
  ) {
    super(i18nKey);
    this.name = "WatermarkError";
  }
}

export const MAX_TEXT_CHARS = 50;

/** 码点计数（兼容 emoji/组合字符，E11） */
export function countChars(text: string): number {
  return [...text].length;
}

/** 水印文字校验：1-50 码点 */
export function validateWatermarkText(text: string): void {
  const t = text.trim();
  if (t.length === 0) {
    throw new WatermarkError("error.watermark.empty");
  }
  if (countChars(t) > MAX_TEXT_CHARS) {
    throw new WatermarkError("error.watermark.tooLong", { max: MAX_TEXT_CHARS });
  }
}

export interface Position {
  x: number;
  y: number;
}

/** 计算水印位置（页面坐标系，左上原点；stamp 为水印图片宽高） */
export function layoutPositions(
  layout: WatermarkLayout,
  pageW: number,
  pageH: number,
  stampW: number,
  stampH: number,
): Position[] {
  const clamp = (x: number, y: number): Position => ({
    x: Math.max(0, Math.min(x, Math.max(0, pageW - stampW))),
    y: Math.max(0, Math.min(y, Math.max(0, pageH - stampH))),
  });

  if (layout === "center") {
    return [clamp((pageW - stampW) / 2, (pageH - stampH) / 2)];
  }
  if (layout === "bottom") {
    return [clamp((pageW - stampW) / 2, pageH - stampH - pageH * 0.08)];
  }
  // tile：3x3 网格（spec 默认布局）
  const positions: Position[] = [];
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x = (pageW * (col * 2 + 1)) / 6 - stampW / 2;
      const y = (pageH * (row * 2 + 1)) / 6 - stampH / 2;
      positions.push(clamp(x, y));
    }
  }
  return positions;
}
