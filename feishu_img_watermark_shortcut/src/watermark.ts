// 水印合成（九宫格定位 + 文字/QR 两种水印 + 多附件编排 + 双截止模型 + CPU 准入控制）
// SPEC v1.8 锁定：
// - 九宫格边距 = max(8px, 图短边×2%)；文字字号 = clamp(短边×{s:4%,m:6%,l:9%}, 12px, 短边×12%)
// - QR 视觉锁：忽略 color/opacity 表单参数，恒不透明黑码+白底+白静区
// - QR 尺寸：最终编码矩阵实际模块数（qrcode.create().modules.size），pxPerModule = max(2, floor(短边×15%/(M+8))) 整数；
//   目标 = (M+8)×ppm > 短边×40% -> 跳过；URL >200 字符 -> 跳过
// - 双截止：网络阶段夹 processingDeadline（= totalDeadline-8s）；批量换 URL 夹 totalDeadline；
//   同步 CPU 阶段（解码/渲染/编码）准入控制（剩余 > 阈值 T 才进入）
// - 输出保留源格式：PNG 源 -> pngjs write；JPG 源 -> jpeg-js q90；输出 >10MB 跳过

import { PNG } from 'pngjs';
import * as jpeg from 'jpeg-js';
import QRCode from 'qrcode';
import { RgbaImage } from './decode';
import { renderText, WmColor, MIN_FONT_SIZE } from './text-render';

/** QR 内容长度上限（超出跳过） */
export const QR_MAX_LEN = 200;
/** 输出体积上限（与 upload_all 门控一致） */
export const MAX_OUT_BYTES = 10 * 1024 * 1024;

export type Position = 'tl' | 'tc' | 'tr' | 'cl' | 'cc' | 'cr' | 'bl' | 'bc' | 'br';
export type FontSizeKey = 's' | 'm' | 'l';

/** 字号档位：图短边比例 */
const FONT_RATIOS: Record<FontSizeKey, number> = { s: 0.04, m: 0.06, l: 0.09 };

/** 九宫格定位（边距 = max(8px, 短边×2%)） */
export function gridPosition(
  pos: Position,
  imgW: number,
  imgH: number,
  wmW: number,
  wmH: number,
): { x: number; y: number } {
  const margin = Math.max(8, Math.round(Math.min(imgW, imgH) * 0.02));
  const xs: Record<string, number> = {
    l: margin,
    c: Math.round((imgW - wmW) / 2),
    r: imgW - wmW - margin,
  };
  const ys: Record<string, number> = {
    t: margin,
    c: Math.round((imgH - wmH) / 2),
    b: imgH - wmH - margin,
  };
  const col = pos[1] as 'l' | 'c' | 'r';
  const row = pos[0] as 't' | 'c' | 'b';
  // 贴边 clamp（水印大于图时居中可见部分）
  const clamp = (v: number, max: number) => Math.max(0, Math.min(v, Math.max(0, max)));
  return {
    x: clamp(xs[col === 'l' ? 'l' : col === 'c' ? 'c' : 'r'], imgW - wmW),
    y: clamp(ys[row === 't' ? 't' : row === 'c' ? 'c' : 'b'], imgH - wmH),
  };
}

/** RGBA 叠图（source-over，含边界裁剪） */
export function compositeRgba(
  dst: Uint8ClampedArray,
  dstW: number,
  dstH: number,
  src: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  atX: number,
  atY: number,
): void {
  for (let y = 0; y < srcH; y++) {
    const dy = atY + y;
    if (dy < 0 || dy >= dstH) continue;
    for (let x = 0; x < srcW; x++) {
      const dx = atX + x;
      if (dx < 0 || dx >= dstW) continue;
      const si = (y * srcW + x) * 4;
      const di = (dy * dstW + dx) * 4;
      const a = src[si + 3] / 255;
      if (a === 0) continue;
      const inv = 1 - a;
      dst[di] = Math.round(src[si] * a + dst[di] * inv);
      dst[di + 1] = Math.round(src[si + 1] * a + dst[di + 1] * inv);
      dst[di + 2] = Math.round(src[si + 2] * a + dst[di + 2] * inv);
      dst[di + 3] = Math.min(255, Math.round(src[si + 3] + dst[di + 3] * inv));
    }
  }
}

/** 文字水印参数计算（字号 clamp + 最大宽度） */
export function textFontSize(imgW: number, imgH: number, sizeKey: FontSizeKey): { fontSize: number; maxWidth: number } {
  const short = Math.min(imgW, imgH);
  const fontSize = Math.max(MIN_FONT_SIZE, Math.min(Math.round(short * FONT_RATIOS[sizeKey]), Math.round(short * 0.12)));
  return { fontSize, maxWidth: Math.round(imgW * 0.8) };
}

export interface QrLayout {
  ok: true; size: number; modules: number; pxPerModule: number;
}

/** QR 布局计算：实际模块数 -> 整数 pxPerModule -> 40% 容纳判定；不可容纳返回 null */
export async function qrLayout(url: string, imgW: number, imgH: number): Promise<QrLayout | null> {
  if (url.length > QR_MAX_LEN) return null;
  const qr = QRCode.create(url, { errorCorrectionLevel: 'L' });
  const modules = qr.modules.size;
  const short = Math.min(imgW, imgH);
  const pxPerModule = Math.max(2, Math.floor((short * 0.15) / (modules + 8)));
  const size = (modules + 8) * pxPerModule;
  if (size > short * 0.4) return null;
  return { ok: true, size, modules, pxPerModule };
}

/** 生成 QR 位图（视觉锁：不透明黑码 + 白底 + 白静区，忽略表单 color/opacity） */
export async function renderQr(url: string, size: number): Promise<{ data: Uint8ClampedArray; width: number; height: number }> {
  const buf = await QRCode.toBuffer(url, {
    width: size,
    errorCorrectionLevel: 'L',
    color: { dark: '#000000ff', light: '#ffffffff' },
  });
  const png = PNG.sync.read(buf);
  return {
    data: new Uint8ClampedArray(png.data.buffer, png.data.byteOffset, png.width * png.height * 4),
    width: png.width,
    height: png.height,
  };
}

/** 输出编码（保留源格式；>10MB 返回 null 跳过） */
export function encodeOutput(img: RgbaImage): { buffer: Buffer; ext: 'png' | 'jpg'; mime: string } | null {
  let buffer: Buffer;
  let ext: 'png' | 'jpg';
  let mime: string;
  if (img.format === 'png') {
    const png = new PNG({ width: img.width, height: img.height });
    Buffer.from(img.rgba.buffer, img.rgba.byteOffset, img.width * img.height * 4).copy(png.data);
    buffer = PNG.sync.write(png);
    ext = 'png';
    mime = 'image/png';
  } else {
    const out = jpeg.encode(
      { data: Buffer.from(img.rgba.buffer, img.rgba.byteOffset, img.width * img.height * 4), width: img.width, height: img.height },
      90,
    );
    buffer = Buffer.from(out.data);
    ext = 'jpg';
    mime = 'image/jpeg';
  }
  if (buffer.length > MAX_OUT_BYTES) return null;
  return { buffer, ext, mime };
}

export type WatermarkOptions =
  | { type: 'text'; text: string; position: Position; fontSize: FontSizeKey; color: WmColor; opacity: number }
  | { type: 'qr'; url: string; position: Position };

export interface WatermarkResult {
  ok: boolean;
  /** 跳过原因（ok=false 时）：qrTooLong / qrNoFit / outputOversize */
  reason?: string;
  /** 文字模式的缺字数量（日志只记数量） */
  missingGlyphs?: number;
  truncated?: boolean;
}

/** 单图水印合成（就地修改 img.rgba；返回结果元数据） */
export async function applyWatermark(img: RgbaImage, opts: WatermarkOptions): Promise<WatermarkResult> {
  if (opts.type === 'text') {
    const { fontSize, maxWidth } = textFontSize(img.width, img.height, opts.fontSize);
    const rendered = renderText(opts.text, fontSize, maxWidth, opts.color, opts.opacity);
    const at = gridPosition(opts.position, img.width, img.height, rendered.width, rendered.height);
    compositeRgba(img.rgba, img.width, img.height, rendered.data, rendered.width, rendered.height, at.x, at.y);
    return { ok: true, missingGlyphs: rendered.missingGlyphs, truncated: rendered.truncated };
  }
  // QR 模式
  const layout = await qrLayout(opts.url, img.width, img.height);
  if (!layout) {
    return { ok: false, reason: opts.url.length > QR_MAX_LEN ? 'qrTooLong' : 'qrNoFit' };
  }
  const qr = await renderQr(opts.url, layout.size);
  const at = gridPosition(opts.position, img.width, img.height, qr.width, qr.height);
  compositeRgba(img.rgba, img.width, img.height, qr.data, qr.width, qr.height, at.x, at.y);
  return { ok: true };
}

/**
 * 双截止模型（SPEC v1.8）：
 * - totalDeadline = startedAt + totalMs（沙箱时限查证前默认 50s）
 * - processingDeadline = totalDeadline - reserveMs（收尾 8s 给批量换 URL）
 * - 网络阶段（下载/上传）预算 = min(stageBudget, processingDeadline - now)
 * - 换 URL 预算 = min(5s, totalDeadline - now)
 */
export interface Deadline {
  processingRemaining(): number;
  totalRemaining(): number;
}

export function makeDeadline(totalMs = 50_000, reserveMs = 8_000, now: () => number = Date.now): Deadline & { processingDeadline: number; totalDeadline: number } {
  const start = now();
  const processingDeadline = start + totalMs - reserveMs;
  const totalDeadline = start + totalMs;
  return {
    processingDeadline,
    totalDeadline,
    processingRemaining: () => processingDeadline - now(),
    totalRemaining: () => totalDeadline - now(),
  };
}

/** CPU 准入控制：同步阶段（Promise.race 抢不动）进入前检查剩余 > 阈值，不足即拒 */
export function admitCpu(remainingMs: number, thresholdMs: number): boolean {
  return remainingMs > thresholdMs;
}

/** CPU 阶段准入阈值（Task 0 实测标定：PNG/JPEG × 文字/QR × 最坏输入 ×10 次 P95 + 50% 裕量后回写；初值估计） */
export const CPU_THRESHOLDS = {
  decode: 2000,
  render: 1000,
  encode: 2000,
};
