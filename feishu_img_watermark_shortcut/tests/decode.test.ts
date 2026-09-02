// decode.ts 单测：判型/预检/EXIF 8 档/透明度保留/小图与损坏
import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import * as jpeg from 'jpeg-js';
import { PNG } from 'pngjs';
import {
  sniffImageType,
  readPngSize,
  readJpegSize,
  readExifOrientation,
  orientRgba,
  decodeImage,
  DecodeError,
  exceedsLimits,
  belowMinSide,
  MIN_SHORT_SIDE,
} from '../src/decode';

const FIX = path.join(__dirname, 'fixtures');

/** 构造带 EXIF Orientation 的 JPEG（jpeg-js 编码 + 手工插入 APP1 段） */
function jpegWithExif(width: number, height: number, orientation: number): Buffer {
  const raw = new Uint8ClampedArray(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    raw[i * 4] = (i % width) * 16;
    raw[i * 4 + 1] = Math.floor(i / width) * 16;
    raw[i * 4 + 2] = 128;
    raw[i * 4 + 3] = 255;
  }
  const enc = jpeg.encode({ data: raw, width, height }, 90);
  const jpg = Buffer.from(enc.data);
  // 构造 APP1 EXIF 段：'Exif\0\0' + TIFF(MM) + IFD0{Orientation}
  const tiff = Buffer.alloc(8 + 2 + 12 + 4);
  tiff.write('MM', 0, 'ascii');
  tiff.writeUInt16BE(0x2a, 2);
  tiff.writeUInt32BE(8, 4); // IFD0 偏移
  tiff.writeUInt16BE(1, 8); // 1 个条目
  tiff.writeUInt16BE(0x0112, 10); // tag Orientation
  tiff.writeUInt16BE(3, 12); // type SHORT
  tiff.writeUInt32BE(1, 14); // count
  tiff.writeUInt16BE(orientation, 18);
  tiff.writeUInt32BE(0, 22); // next IFD = 0
  const app1Payload = Buffer.concat([Buffer.from('Exif\0\0', 'binary'), tiff]);
  const app1 = Buffer.alloc(4);
  app1[0] = 0xff; app1[1] = 0xe1;
  app1.writeUInt16BE(app1Payload.length + 2, 2);
  // 插入到 SOI 之后
  return Buffer.concat([jpg.subarray(0, 2), app1, app1Payload, jpg.subarray(2)]);
}

describe('判型与预检', () => {
  it('PNG/JPEG 魔数；未知返回 null', () => {
    const png = PNG.sync.write(new PNG({ width: 10, height: 10 }));
    expect(sniffImageType(png)).toBe('png');
    const jpg = Buffer.from(jpeg.encode({ data: new Uint8ClampedArray(10 * 10 * 4), width: 10, height: 10 }, 80).data);
    expect(sniffImageType(jpg)).toBe('jpeg');
    expect(sniffImageType(Buffer.from('PK\x03\x04x', 'binary'))).toBeNull();
  });

  it('IHDR/SOF 读取与截断损坏', () => {
    const png = PNG.sync.write(new PNG({ width: 33, height: 21 }));
    expect(readPngSize(png)).toEqual({ width: 33, height: 21 });
    expect(readPngSize(png.subarray(0, 10))).toBeNull();
    const jpg = Buffer.from(jpeg.encode({ data: new Uint8ClampedArray(33 * 21 * 4), width: 33, height: 21 }, 80).data);
    expect(readJpegSize(jpg)).toEqual({ width: 33, height: 21 });
  });

  it('上下限：exceedsLimits / belowMinSide 边界', () => {
    expect(exceedsLimits(4097, 100)).toBe(true);
    expect(exceedsLimits(4000, 4000)).toBe(false);
    expect(belowMinSide(MIN_SHORT_SIDE - 1, 500)).toBe(true);
    expect(belowMinSide(MIN_SHORT_SIDE, 500)).toBe(false);
  });
});

describe('EXIF Orientation', () => {
  it('8 档读取', () => {
    for (let o = 1; o <= 8; o++) {
      expect(readExifOrientation(jpegWithExif(40, 24, o))).toBe(o);
    }
  });

  it('无 EXIF 返回 null；非 JPEG 返回 null', () => {
    const plain = Buffer.from(jpeg.encode({ data: new Uint8ClampedArray(16 * 16 * 4), width: 16, height: 16 }, 80).data);
    expect(readExifOrientation(plain)).toBeNull();
    expect(readExifOrientation(Buffer.from([1, 2, 3]))).toBeNull();
  });

  it('orientRgba：2x1 图像 6 档（顺 90°）宽高互换且像素到位', () => {
    // 2x1：左红右蓝
    const rgba = new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 255, 255]);
    const r = orientRgba(rgba, 2, 1, 6);
    expect([r.width, r.height]).toEqual([1, 2]);
    // 顺时针 90°：左像素到顶部
    expect([r.data[0], r.data[2]]).toEqual([255, 0]);
    expect([r.data[4], r.data[6]]).toEqual([0, 255]);
  });

  it('orientRgba：2 档水平镜像', () => {
    const rgba = new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 255, 255]);
    const r = orientRgba(rgba, 2, 1, 2);
    expect([r.data[0], r.data[2]]).toEqual([0, 255]); // 蓝到左
    expect([r.data[4], r.data[6]]).toEqual([255, 0]);
  });

  it('decodeImage 对 EXIF 6 档照片归一化方向', () => {
    const jpg = jpegWithExif(160, 120, 6);
    const img = decodeImage(jpg);
    expect([img.width, img.height]).toEqual([120, 160]); // 宽高互换
    expect(img.format).toBe('jpeg');
  });
});

describe('decodeImage 主路径', () => {
  it('透明 PNG：alpha 通道原样保留（不合成白底）', () => {
    const png = new PNG({ width: 100, height: 100 });
    for (let i = 0; i < 10000; i++) {
      png.data[i * 4] = 200; png.data[i * 4 + 1] = 100; png.data[i * 4 + 2] = 50;
      png.data[i * 4 + 3] = i % 2 === 0 ? 0 : 255; // 交替透明
    }
    const img = decodeImage(PNG.sync.write(png));
    expect(img.rgba[3]).toBe(0); // 第 0 像素 alpha 原样保留
    expect(img.rgba[7]).toBe(255);
    expect(img.format).toBe('png');
  });

  it('格式夹具：调色板/灰度 8bit/16bit/Adam7 全可解（pngjs 直读证格式支持；管线对小图抛 tooSmall 证防线）', () => {
    for (const f of ['palette-trns.png', 'gray8.png', 'gray16.png', 'interlaced-adam7.png']) {
      const buf = fs.readFileSync(path.join(FIX, f));
      // pngjs 格式解析能力（调色板/灰度/16bit/交错全支持）
      const png = PNG.sync.read(buf);
      expect(png.width).toBeGreaterThan(0);
      // 管线行为：夹具为 16-32px 小图，decodeImage 按短边防线抛 tooSmall（非 corrupt）
      try {
        decodeImage(buf);
        expect.unreachable();
      } catch (e) {
        expect((e as DecodeError).kind).toBe('tooSmall');
      }
    }
  });

  it('小图（短边 <100）抛 tooSmall', () => {
    const png = PNG.sync.write(new PNG({ width: 99, height: 300 }));
    try {
      decodeImage(png);
      expect.unreachable();
    } catch (e) {
      expect((e as DecodeError).kind).toBe('tooSmall');
    }
  });

  it('截断 PNG 抛 corrupt；非图片抛 notImage', () => {
    const png = PNG.sync.write(new PNG({ width: 100, height: 100 }));
    try {
      decodeImage(Buffer.from(png.subarray(0, 40)));
      expect.unreachable();
    } catch (e) {
      expect((e as DecodeError).kind).toBe('corrupt');
    }
    try {
      decodeImage(Buffer.from('PK\x03\x04docx', 'binary'));
      expect.unreachable();
    } catch (e) {
      expect((e as DecodeError).kind).toBe('notImage');
    }
  });

  it('超限 PNG 解码前拦截（伪 IHDR 5000x5000）', () => {
    const png = PNG.sync.write(new PNG({ width: 100, height: 100 }));
    const fake = Buffer.from(png);
    fake.writeUInt32BE(5000, 16);
    fake.writeUInt32BE(5000, 20);
    try {
      decodeImage(fake);
      expect.unreachable();
    } catch (e) {
      expect((e as DecodeError).kind).toBe('oversize');
    }
  });
});
