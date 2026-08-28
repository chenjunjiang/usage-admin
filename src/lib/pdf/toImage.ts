// PDF 转图片（pdf.js）
// 纯函数部分（可单测）：清晰度映射 / 位图大小估算 / 命名 / 分页建议
// 渲染部分（浏览器）：逐页 render -> toBlob -> 释放 canvas（E5 内存预算）

export type ImageFormat = "png" | "jpeg";
export type ImageQuality = "1x" | "2x";

/** 清晰度 -> pdf.js viewport scale（spec：1x=1.5 / 2x=3.0） */
export function getScale(quality: ImageQuality): number {
  return quality === "2x" ? 3.0 : 1.5;
}

/** 位图大小估算（宽×高×4 字节 RGBA × 页数），输出总大小预估闸依据 */
export function estimateBitmapBytes(width: number, height: number, pages: number): number {
  return width * height * 4 * pages;
}

/** 图片文件命名：{原名}_p{n}.{png|jpg} */
export function imageName(baseName: string, page: number, format: ImageFormat): string {
  const ext = format === "jpeg" ? "jpg" : "png";
  const safe = baseName.replace(/[/\\:*?"<>|]/g, "_").normalize("NFC");
  return `${safe}_p${page}.${ext}`;
}

/** 超过该页数建议「仅前 N 页」（E5：长任务前置提示阈值） */
export const MAX_SUGGEST_PAGES = 200;

export function shouldSuggestPartial(totalPages: number): boolean {
  return totalPages > MAX_SUGGEST_PAGES;
}

/** JPEG 质量（spec 锁定 0.92） */
export const JPEG_QUALITY = 0.92;

/** 输出总大小预估闸（超过则阻止下载通道，E7） */
export const MAX_DOWNLOAD_BYTES = 500 * 1024 * 1024;
