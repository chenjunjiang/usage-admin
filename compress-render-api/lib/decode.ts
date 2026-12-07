// 图片解码（复制自识别包 feishu_qr_scan_shortcut/src/decode.ts **裁剪修改版**）
// 与识别包的两处有意差异（SPEC v1.8 锁定）：
// ① 保留原 alpha，**不合成白底**（水印叠图需要源图透明度；识别包合成白底是给解码器喂灰度）
// ② 新增 EXIF Orientation 归一化（8 档，含镜像）——手机照片方向不正时水印位置会与肉眼所见不一致

import { PNG } from 'pngjs';
import * as jpeg from 'jpeg-js';

/** 资源上限（与识别包同口径）：边长 4096、总像素 1600 万、最小短边 100 */
export const MAX_SIDE = 4096;
export const MAX_PIXELS = 16_000_000;
export const MIN_SHORT_SIDE = 100;

/** 解码失败分类：notImage=非图片、oversize=超限、tooSmall=小图、corrupt=损坏（全部可预期跳过） */
export class DecodeError extends Error {
  constructor(public readonly kind: 'notImage' | 'oversize' | 'tooSmall' | 'corrupt', message: string) {
    super(message);
    this.name = 'DecodeError';
  }
}

/** 解码后的 RGBA 图像（保留源 alpha） */
export interface RgbaImage {
  rgba: Uint8ClampedArray;
  width: number;
  height: number;
  /** 源格式（输出编码保持源格式） */
  format: 'png' | 'jpeg';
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
    if (buf[off] !== 0xff) return null;
    const marker = buf[off + 1];
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      off += 2;
      continue;
    }
    const segLen = buf.readUInt16BE(off + 2);
    if (segLen < 2 || off + 2 + segLen > buf.length) return null;
    const isSof =
      marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc;
    if (isSof) {
      return { height: buf.readUInt16BE(off + 5), width: buf.readUInt16BE(off + 7) };
    }
    off += 2 + segLen;
  }
  return null;
}

/** EXIF Orientation 读取（JPEG APP1 'Exif\0\0' TIFF 头，tag 0x0112；仅解析第一个 IFD） */
export function readExifOrientation(buf: Buffer): number | null {
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let off = 2;
  while (off + 4 < buf.length) {
    if (buf[off] !== 0xff) return null;
    const marker = buf[off + 1];
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      off += 2;
      continue;
    }
    const segLen = buf.readUInt16BE(off + 2);
    if (segLen < 2 || off + 2 + segLen > buf.length) return null;
    if (marker === 0xe1) {
      // APP1：检查 'Exif\0\0'
      const base = off + 4;
      if (
        base + 14 <= buf.length &&
        buf[base] === 0x45 && buf[base + 1] === 0x78 && buf[base + 2] === 0x69 &&
        buf[base + 3] === 0x66 && buf[base + 4] === 0 && buf[base + 5] === 0
      ) {
        const tiff = base + 6;
        const le = buf[tiff] === 0x49; // 'II' little-endian；'MM' big-endian
        const u16 = (p: number) => (le ? buf.readUInt16LE(p) : buf.readUInt16BE(p));
        const u32 = (p: number) => (le ? buf.readUInt32LE(p) : buf.readUInt32BE(p));
        if (u16(tiff + 2) !== 0x2a) return null;
        const ifd0 = tiff + u32(tiff + 4);
        if (ifd0 + 2 > buf.length) return null;
        const count = u16(ifd0);
        for (let i = 0; i < count; i++) {
          const e = ifd0 + 2 + i * 12;
          if (e + 12 > buf.length) return null;
          if (u16(e) === 0x0112) {
            const v = u16(e + 8);
            return v >= 1 && v <= 8 ? v : null;
          }
        }
        return null;
      }
      return null;
    }
    if (marker === 0xda) return null; // SOS：元数据区结束
    off += 2 + segLen;
  }
  return null;
}

/** 像素上限判定（解码前拦截） */
export function exceedsLimits(width: number, height: number): boolean {
  return width > MAX_SIDE || height > MAX_SIDE || width * height > MAX_PIXELS;
}

/** 短边下限判定（水印可读性防线） */
export function belowMinSide(width: number, height: number): boolean {
  return Math.min(width, height) < MIN_SHORT_SIDE;
}

/** RGBA 画布变换（EXIF Orientation 8 档归一化）：2-8 档（1 档原样） */
export function orientRgba(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  orientation: number,
): { data: Uint8ClampedArray; width: number; height: number } {
  if (orientation === 1) return { data: rgba, width, height };
  const swap = orientation >= 5; // 5-8 档宽高互换
  const W = swap ? height : width;
  const H = swap ? width : height;
  const out = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      // 目标坐标（归一化后）
      let nx: number, ny: number;
      switch (orientation) {
        case 2: nx = width - 1 - x; ny = y; break; // 水平镜像
        case 3: nx = width - 1 - x; ny = height - 1 - y; break; // 180°
        case 4: nx = x; ny = height - 1 - y; break; // 垂直镜像
        case 5: nx = y; ny = x; break; // 转置（主对角线镜像）
        case 6: nx = height - 1 - y; ny = x; break; // 顺时针 90°
        case 7: nx = height - 1 - y; ny = width - 1 - x; break; // 反对角线镜像
        case 8: nx = y; ny = width - 1 - x; break; // 逆时针 90°
        default: nx = x; ny = y;
      }
      const si = (y * width + x) * 4;
      const di = (ny * W + nx) * 4;
      out[di] = rgba[si]; out[di + 1] = rgba[si + 1]; out[di + 2] = rgba[si + 2]; out[di + 3] = rgba[si + 3];
    }
  }
  return { data: out, width: W, height: H };
}

/** 解码图片字节 -> RGBA（保留 alpha、EXIF 归一化；可预期失败抛 DecodeError） */
export function decodeImage(buf: Buffer): RgbaImage {
  const kind = sniffImageType(buf);
  if (kind === 'png') {
    const size = readPngSize(buf);
    if (!size) throw new DecodeError('corrupt', 'PNG IHDR 读取失败');
    if (exceedsLimits(size.width, size.height)) {
      throw new DecodeError('oversize', `PNG ${size.width}x${size.height} 超限`);
    }
    if (belowMinSide(size.width, size.height)) {
      throw new DecodeError('tooSmall', `PNG 短边 ${Math.min(size.width, size.height)}px < ${MIN_SHORT_SIDE}`);
    }
    let png: PNG;
    try {
      png = PNG.sync.read(buf);
    } catch (e) {
      throw new DecodeError('corrupt', `PNG 解析失败: ${String(e)}`);
    }
    return { rgba: new Uint8ClampedArray(png.data.buffer, png.data.byteOffset, png.width * png.height * 4), width: png.width, height: png.height, format: 'png' };
  }
  if (kind === 'jpeg') {
    const size = readJpegSize(buf);
    if (!size) throw new DecodeError('corrupt', 'JPEG SOF 读取失败');
    if (exceedsLimits(size.width, size.height)) {
      throw new DecodeError('oversize', `JPEG ${size.width}x${size.height} 超限`);
    }
    if (belowMinSide(size.width, size.height)) {
      throw new DecodeError('tooSmall', `JPEG 短边 ${Math.min(size.width, size.height)}px < ${MIN_SHORT_SIDE}`);
    }
    let dec: { data: Uint8Array; width: number; height: number };
    try {
      // 压缩场景有意修改（区别于识别包 64MB——那是给小码图的）：压缩天生要解大图，
      // 12MP 手机照（4096x3000 预检上限内）解码需 ~200MB；1024MB 覆盖全部预检合法输入，
      // 峰值仍 < 1GB（SPEC P1 内存预算）。上限拒绝与 IHDR/SOF 预检同口径（MAX_SIDE/MAX_PIXELS），
      // jpeg-js 层只兜底、不做第二道更严的闸
      dec = jpeg.decode(buf, { maxMemoryUsageInMB: 1024, maxResolutionInMP: 16, formatAsRGBA: true });
    } catch (e) {
      const msg = String(e);
      if (/memory|resolution/i.test(msg)) throw new DecodeError('oversize', msg);
      throw new DecodeError('corrupt', `JPEG 解析失败: ${msg}`);
    }
    // EXIF 归一化：按拍摄方向旋转画布，水印位置与肉眼所见一致
    const orientation = readExifOrientation(buf) ?? 1;
    const oriented = orientRgba(
      new Uint8ClampedArray(dec.data.buffer, dec.data.byteOffset, dec.width * dec.height * 4),
      dec.width,
      dec.height,
      orientation,
    );
    return { rgba: oriented.data, width: oriented.width, height: oriented.height, format: 'jpeg' };
  }
  throw new DecodeError('notImage', '非 PNG/JPEG 魔数');
}
