// 图片解码与条码识别（纯函数，无网络/无 DOM，全部可单测）
// 链路：magic bytes 判型 -> IHDR/SOF 解码前预检 -> pngjs/jpeg-js 解码
//      -> alpha 逐通道合成白底 -> jsQR(RGBA) / zxing(灰度+旋转+补边)
// 关键约束（SPEC v1.4，勿绕开）：
// - @zxing/library@0.21.3 的 RGBLuminanceSource 收 Uint8ClampedArray 按单通道灰度解释（w*h），禁喂 RGBA
// - jsQR 收 RGBA Uint8ClampedArray（w*h*4），内部自行转灰度
// - bwip 透明底 PNG 必须逐通道 alpha 合成白底：C' = round(C*a + 255*(1-a))
// - 一维码每个旋转方向独立【先旋转、再按旋转后宽度补边】（补边 10% 宽、下限 12px）

import { PNG } from 'pngjs';
import * as jpeg from 'jpeg-js';
import jsQR from 'jsqr';
import {
  RGBLuminanceSource,
  HybridBinarizer,
  BinaryBitmap,
  Code128Reader,
  EAN13Reader,
} from '@zxing/library';

/** 资源上限（SPEC 锁定）：边长 4096、总像素 1600 万 */
export const MAX_SIDE = 4096;
export const MAX_PIXELS = 16_000_000;

/** 解码失败分类：notImage=非图片（⚠️ 仅支持提示）、oversize=超限、corrupt=损坏 */
export class DecodeError extends Error {
  constructor(public readonly kind: 'notImage' | 'oversize' | 'corrupt', message: string) {
    super(message);
    this.name = 'DecodeError';
  }
}

/** 解码后的 RGBA 图像（已合成白底、alpha 恒 255） */
export interface RgbaImage {
  rgba: Uint8ClampedArray;
  width: number;
  height: number;
}

/** magic bytes 判型（主判，mimeType 仅辅助）：PNG=89 50 4E 47，JPEG=FF D8 FF */
export function sniffImageType(buf: Buffer): 'png' | 'jpeg' | null {
  if (buf.length >= 4 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'png';
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpeg';
  return null;
}

/** PNG IHDR 预检（解码前）：签名 8B + length 4B + 'IHDR' 4B，宽高在 byte 16-23（大端 uint32） */
export function readPngSize(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 24) return null;
  if (buf.readUInt32BE(12) !== 0x49484452) return null; // 'IHDR'
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

/** JPEG SOF 预检（解码前）：逐 marker 遍历至 SOF0-SOF15（不含 DHT/DAC/RST），高/宽在段数据 byte 1-4 */
export function readJpegSize(buf: Buffer): { width: number; height: number } | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let off = 2;
  while (off + 9 < buf.length) {
    if (buf[off] !== 0xff) return null; // marker 错位，按损坏处理
    const marker = buf[off + 1];
    // 无负载 marker：D8(SOI)/D9(EOI)/01(TEM)/D0-D7(RST)
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      off += 2;
      continue;
    }
    const segLen = buf.readUInt16BE(off + 2);
    if (segLen < 2 || off + 2 + segLen > buf.length) return null;
    // SOF0-2/5-7/9-11/13-15（排除 C4=DHT、C8=JPG、CC=DAC）
    const isSof =
      marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isSof) {
      return { height: buf.readUInt16BE(off + 5), width: buf.readUInt16BE(off + 7) };
    }
    off += 2 + segLen;
  }
  return null;
}

/** 像素上限判定（超限在解码前拦截，防解压炸弹） */
export function exceedsLimits(width: number, height: number): boolean {
  return width > MAX_SIDE || height > MAX_SIDE || width * height > MAX_PIXELS;
}

/** alpha 逐通道合成白底：C' = round(C*a + 255*(1-a))，输出 alpha 恒 255 */
export function compositeWhite(data: Uint8Array | Uint8ClampedArray | Buffer, pixelCount: number): Uint8ClampedArray {
  const out = new Uint8ClampedArray(pixelCount * 4);
  for (let i = 0; i < pixelCount; i++) {
    const a = data[i * 4 + 3] / 255;
    out[i * 4] = Math.round(data[i * 4] * a + 255 * (1 - a));
    out[i * 4 + 1] = Math.round(data[i * 4 + 1] * a + 255 * (1 - a));
    out[i * 4 + 2] = Math.round(data[i * 4 + 2] * a + 255 * (1 - a));
    out[i * 4 + 3] = 255;
  }
  return out;
}

/** 解码图片字节 -> 合成白底后的 RGBA（超限/损坏抛 DecodeError） */
export function decodeImage(buf: Buffer): RgbaImage {
  const kind = sniffImageType(buf);
  if (kind === 'png') {
    const size = readPngSize(buf);
    if (!size) throw new DecodeError('corrupt', 'PNG IHDR 读取失败');
    if (exceedsLimits(size.width, size.height)) {
      throw new DecodeError('oversize', `PNG ${size.width}x${size.height} 超限`);
    }
    let png: PNG;
    try {
      png = PNG.sync.read(buf);
    } catch (e) {
      throw new DecodeError('corrupt', `PNG 解析失败: ${String(e)}`);
    }
    return { rgba: compositeWhite(png.data, png.width * png.height), width: png.width, height: png.height };
  }
  if (kind === 'jpeg') {
    const size = readJpegSize(buf);
    if (!size) throw new DecodeError('corrupt', 'JPEG SOF 读取失败');
    if (exceedsLimits(size.width, size.height)) {
      throw new DecodeError('oversize', `JPEG ${size.width}x${size.height} 超限`);
    }
    let dec: { data: Uint8Array; width: number; height: number };
    try {
      // 解码器上限兜底：触限抛错由外层映射为 ⚠️ 超限（见 decodeImageSafe）
      dec = jpeg.decode(buf, { maxMemoryUsageInMB: 64, maxResolutionInMP: 16, formatAsRGBA: true });
    } catch (e) {
      const msg = String(e);
      if (/memory|resolution/i.test(msg)) throw new DecodeError('oversize', msg);
      throw new DecodeError('corrupt', `JPEG 解析失败: ${msg}`);
    }
    return { rgba: compositeWhite(dec.data, dec.width * dec.height), width: dec.width, height: dec.height };
  }
  throw new DecodeError('notImage', '非 PNG/JPEG 魔数');
}

/** RGBA -> 单通道灰度（zxing 约定：(R+2G+B)>>2） */
export function toGray(rgba: Uint8ClampedArray, width: number, height: number): Uint8ClampedArray {
  const g = new Uint8ClampedArray(width * height);
  for (let i = 0; i < width * height; i++) {
    g[i] = (rgba[i * 4] + 2 * rgba[i * 4 + 1] + rgba[i * 4 + 2]) >> 2;
  }
  return g;
}

/** 双侧按比例补白边（默认 10% 图宽、下限 12px）：对自带静区的照片无害，对 bwip 无静区产物必需 */
export function padGray(
  gray: Uint8ClampedArray,
  width: number,
  height: number,
  ratio = 0.1,
): { data: Uint8ClampedArray; width: number; height: number } {
  const p = Math.max(12, Math.round(width * ratio));
  const W = width + 2 * p;
  const out = new Uint8ClampedArray(W * height).fill(255);
  for (let y = 0; y < height; y++) {
    out.set(gray.subarray(y * width, (y + 1) * width), y * W + p);
  }
  return { data: out, width: W, height };
}

/** 灰度图旋转 90°/180°/270°（一维码方向重试用；QR 由 jsQR 内部处理旋转） */
export function rotateGray(
  gray: Uint8ClampedArray,
  width: number,
  height: number,
  deg: 90 | 180 | 270,
): { data: Uint8ClampedArray; width: number; height: number } {
  if (deg === 180) {
    const out = new Uint8ClampedArray(width * height);
    for (let i = 0; i < width * height; i++) out[i] = gray[width * height - 1 - i];
    return { data: out, width, height };
  }
  const W = height;
  const H = width;
  const out = new Uint8ClampedArray(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (deg === 90) {
        // 顺时针 90°：新(x'=h-1-y, y'=x)
        out[x * W + (height - 1 - y)] = gray[y * width + x];
      } else {
        // 逆时针 90°（=270°）：新(x'=y, y'=w-1-x)
        out[(width - 1 - x) * W + y] = gray[y * width + x];
      }
    }
  }
  return { data: out, width: W, height: H };
}

/** zxing 一维码解码（灰度图，调用方负责补边） */
function decode1DOnce(
  gray: Uint8ClampedArray,
  width: number,
  height: number,
  Reader: new () => { decode(bmp: InstanceType<typeof BinaryBitmap>): { getText(): string } },
): string | null {
  try {
    const lum = new RGBLuminanceSource(gray, width, height);
    const bmp = new BinaryBitmap(new HybridBinarizer(lum));
    return new Reader().decode(bmp).getText();
  } catch {
    return null; // NotFound/Format/Checksum 均属「此方向未识别」，继续下一方向
  }
}

/** 一维码识别：每个方向独立【旋转 -> 灰度补边 -> 解码】，任一命中即返回 */
export function decodeBarcode1D(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  kinds: Array<'code128' | 'ean13'>,
): string | null {
  const readers = kinds.map((k) => (k === 'code128' ? Code128Reader : EAN13Reader));
  const base = toGray(rgba, width, height);
  const orientations: Array<{ data: Uint8ClampedArray; width: number; height: number }> = [
    { data: base, width, height },
    rotateGray(base, width, height, 90),
    rotateGray(base, width, height, 180),
    rotateGray(base, width, height, 270),
  ];
  for (const o of orientations) {
    const padded = padGray(o.data, o.width, o.height);
    for (const R of readers) {
      const hit = decode1DOnce(padded.data, padded.width, padded.height, R);
      if (hit) return hit;
    }
  }
  return null;
}

/** QR 识别：jsQR 收 RGBA（内部转灰度、处理旋转） */
export function decodeQr(rgba: Uint8ClampedArray, width: number, height: number): string | null {
  const r = jsQR(rgba, width, height);
  return r ? r.data : null;
}

export type ScanMode = 'auto' | 'qr' | 'barcode';

/** 按码型识别：auto = jsQR -> Code128 -> EAN13 依次尝试（多码图确定性规则：QR 优先） */
export function recognize(img: RgbaImage, mode: ScanMode): string | null {
  if (mode === 'qr') return decodeQr(img.rgba, img.width, img.height);
  if (mode === 'barcode') return decodeBarcode1D(img.rgba, img.width, img.height, ['code128', 'ean13']);
  return (
    decodeQr(img.rgba, img.width, img.height) ??
    decodeBarcode1D(img.rgba, img.width, img.height, ['code128', 'ean13'])
  );
}
