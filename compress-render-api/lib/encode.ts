// 输出编码（SPEC v2）：
//  - fmt=keep：PNG 源 -> pngjs write（保 alpha）；JPG 源 -> jpeg-js q 档
//  - fmt=jpg：alpha 合成白底后统一 jpeg-js q 档（PNG/JPG 源都走 q 档重编码——「只压质量」路径）
//  - 重编码产物不含 EXIF（pngjs/jpeg-js 天然不写入；像素已按 Orientation 归一化，SPEC 实现细节锁定）

import { PNG } from 'pngjs';
import * as jpeg from 'jpeg-js';
import { RgbaImage } from './decode';

export interface EncodedOutput {
  buffer: Buffer;
  ext: 'png' | 'jpg';
  mime: 'image/png' | 'image/jpeg';
}

/** alpha 合成白底（jpg 模式）：out = c*a + 255*(1-a)，alpha 置 255 */
export function compositeWhite(img: RgbaImage): { data: Buffer; width: number; height: number } {
  const out = Buffer.alloc(img.width * img.height * 4);
  for (let i = 0; i < out.length; i += 4) {
    const a = img.rgba[i + 3] / 255;
    out[i] = img.rgba[i] * a + 255 * (1 - a);
    out[i + 1] = img.rgba[i + 1] * a + 255 * (1 - a);
    out[i + 2] = img.rgba[i + 2] * a + 255 * (1 - a);
    out[i + 3] = 255;
  }
  return { data: out, width: img.width, height: img.height };
}

/** 按输出格式与质量档编码 */
export function encodeCompressed(img: RgbaImage, fmt: 'keep' | 'jpg', q: number): EncodedOutput {
  if (fmt === 'jpg' || img.format === 'jpeg') {
    // jpg 输出：PNG 源先合成白底；JPG 源直接按 q 编码（keep 模式 JPG 也走此路径拿 q 档）
    const rgb = fmt === 'jpg' && img.format === 'png' ? compositeWhite(img) : null;
    const src = rgb
      ? { data: rgb.data, width: rgb.width, height: rgb.height }
      : { data: Buffer.from(img.rgba.buffer, img.rgba.byteOffset, img.width * img.height * 4), width: img.width, height: img.height };
    const out = jpeg.encode(src, q);
    return { buffer: Buffer.from(out.data), ext: 'jpg', mime: 'image/jpeg' };
  }
  // keep + PNG 源：pngjs 写（保 alpha）
  const png = new PNG({ width: img.width, height: img.height });
  Buffer.from(img.rgba.buffer, img.rgba.byteOffset, img.width * img.height * 4).copy(png.data);
  return { buffer: PNG.sync.write(png), ext: 'png', mime: 'image/png' };
}
