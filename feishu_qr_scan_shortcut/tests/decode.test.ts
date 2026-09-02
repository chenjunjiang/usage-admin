// decode.ts 单测：判型/预检/合成/灰度/补边/旋转/三解码器（真实生成器回环，不 mock 解码器）
import { describe, it, expect } from 'vitest';
import * as fs from 'fs';
import * as path from 'path';
import bwip from 'bwip-js';
import QRCode from 'qrcode';
import * as jpeg from 'jpeg-js';
import { PNG } from 'pngjs';
import {
  sniffImageType,
  readPngSize,
  readJpegSize,
  exceedsLimits,
  compositeWhite,
  decodeImage,
  toGray,
  padGray,
  rotateGray,
  decodeQr,
  decodeBarcode1D,
  recognize,
  DecodeError,
  MAX_SIDE,
} from '../src/decode';

const FIX = path.join(__dirname, 'fixtures');

/** 生成 bwip 透明底条码 PNG */
async function bwipPng(bcid: 'code128' | 'ean13', text: string): Promise<Buffer> {
  return bwip.toBuffer({ bcid, text, scale: 4, height: 15 });
}

/** RGBA 缓冲旋转 90°（测试夹具用，模拟手机横拍） */
function rotateRgba90(rgba: Uint8ClampedArray, w: number, h: number): { data: Uint8ClampedArray; width: number; height: number } {
  const W = h;
  const H = w;
  const out = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const si = (y * w + x) * 4;
      const di = (x * W + (h - 1 - y)) * 4;
      out[di] = rgba[si]; out[di + 1] = rgba[si + 1]; out[di + 2] = rgba[si + 2]; out[di + 3] = rgba[si + 3];
    }
  }
  return { data: out, width: W, height: H };
}

describe('magic bytes 判型', () => {
  it('PNG 魔数 89 50 4E 47', async () => {
    expect(sniffImageType(await bwipPng('code128', 'ABC-123'))).toBe('png');
  });
  it('JPEG 魔数 FF D8 FF', async () => {
    const png = PNG.sync.read(await bwipPng('code128', 'ABC-123'));
    const jpg = jpeg.encode({ data: png.data, width: png.width, height: png.height }, 90);
    expect(sniffImageType(Buffer.from(jpg.data))).toBe('jpeg');
  });
  it('未知魔数返回 null（docx/PDF 等）', () => {
    expect(sniffImageType(Buffer.from('PK\x03\x04fake-docx', 'binary'))).toBeNull();
    expect(sniffImageType(Buffer.from('%PDF-1.7', 'binary'))).toBeNull();
  });
});

describe('IHDR/SOF 解码前预检', () => {
  it('IHDR 宽高读取正确', async () => {
    const buf = await bwipPng('code128', 'ABC-123');
    const s = readPngSize(buf);
    expect(s).not.toBeNull();
    expect(s!.width).toBeGreaterThan(100);
    expect(s!.height).toBeGreaterThan(50);
  });
  it('截断 PNG（<24B）预检返回 null -> 损坏', () => {
    expect(readPngSize(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]))).toBeNull();
  });
  it('超限 PNG 在 pngjs 解码前被拦截（伪 IHDR 声明 5000x5000）', async () => {
    const real = await bwipPng('code128', 'ABC-123');
    const fake = Buffer.from(real);
    fake.writeUInt32BE(5000, 16);
    fake.writeUInt32BE(5000, 20);
    expect(() => decodeImage(fake)).toThrowError(DecodeError);
    try {
      decodeImage(fake);
    } catch (e) {
      expect((e as DecodeError).kind).toBe('oversize');
    }
  });
  it('SOF 宽高读取正确（jpeg-js 产物）', async () => {
    const png = PNG.sync.read(await bwipPng('code128', 'ABC-123'));
    const jpg = jpeg.encode({ data: png.data, width: png.width, height: png.height }, 90);
    const s = readJpegSize(Buffer.from(jpg.data));
    expect(s).toEqual({ width: png.width, height: png.height });
  });
  it('超限 JPEG 在 jpeg-js 解码前被拦截（伪 SOF0 声明 5000 边长）', () => {
    // 手工最小 JPEG：SOI + SOF0(5000x5000) + EOI
    const buf = Buffer.from([
      0xff, 0xd8,
      0xff, 0xc0, 0x00, 0x11, 0x08, 0x13, 0x88, 0x13, 0x88, 0x03, 0x01, 0x22, 0x00, 0x02, 0x11, 0x01, 0x03, 0x11, 0x01,
      0xff, 0xd9,
    ]);
    expect(readJpegSize(buf)).toEqual({ width: 5000, height: 5000 });
    try {
      decodeImage(buf);
      expect.unreachable();
    } catch (e) {
      expect((e as DecodeError).kind).toBe('oversize');
    }
  });
});

describe('pngjs 解码矩阵（真实格式夹具）', () => {
  it('filter 0-4 全部可解（pngjs 强制各 filter 写入后回读）', () => {
    const src = new PNG({ width: 8, height: 8 });
    for (let i = 0; i < 64; i++) {
      src.data[i * 4] = (i * 37) % 256;
      src.data[i * 4 + 1] = (i * 91) % 256;
      src.data[i * 4 + 2] = (i * 53) % 256;
      src.data[i * 4 + 3] = 255;
    }
    for (const filterType of [0, 1, 2, 3, 4]) {
      const buf = PNG.sync.write(src, { filterType });
      const img = decodeImage(buf);
      expect(img.width).toBe(8);
      expect(img.rgba[0]).toBe(src.data[0]); // 首像素 R 一致
      expect(img.rgba[61 * 4 + 2]).toBe(src.data[61 * 4 + 2]);
    }
  });
  it('调色板 + tRNS 透明 PNG', () => {
    const img = decodeImage(fs.readFileSync(path.join(FIX, 'palette-trns.png')));
    expect(img.width).toBe(16);
    // 黑条纹（调色板 0 = 黑）合成白底后应为黑
    expect(img.rgba[0]).toBe(0);
    expect(img.rgba[4]).toBe(255); // x=1 白格
  });
  it('灰度 8bit PNG', () => {
    const img = decodeImage(fs.readFileSync(path.join(FIX, 'gray8.png')));
    expect(img.rgba[0]).toBe(0);
    expect(img.rgba[4]).toBe(255);
  });
  it('灰度 16bit PNG（pngjs 降为 8bit）', () => {
    const img = decodeImage(fs.readFileSync(path.join(FIX, 'gray16.png')));
    expect(img.rgba[0]).toBe(0);
    expect(img.rgba[4]).toBe(255);
  });
  it('Adam7 交错 PNG（PngSuite basi2c08 真实夹具）', () => {
    const img = decodeImage(fs.readFileSync(path.join(FIX, 'interlaced-adam7.png')));
    expect(img.width).toBe(32);
    expect(img.height).toBe(32);
    // 交错图有非白像素即解码成功（夹具为彩色图案）
    let nonWhite = 0;
    for (let i = 0; i < 32 * 32; i++) if (img.rgba[i * 4] < 200) nonWhite++;
    expect(nonWhite).toBeGreaterThan(50);
  });
});

describe('alpha 合成与灰度', () => {
  it('全透明黑条纹 -> 纯白底（bwip 样式核心坑）', () => {
    const rgba = new Uint8ClampedArray([0, 0, 0, 0, 0, 0, 0, 255]);
    const out = compositeWhite(rgba, 2);
    expect([out[0], out[1], out[2], out[3]]).toEqual([255, 255, 255, 255]); // 透明黑 -> 白
    expect([out[4], out[5], out[6], out[7]]).toEqual([0, 0, 0, 255]); // 不透明黑 -> 黑
  });
  it('半透明红 -> 粉色（逐通道合成）', () => {
    const rgba = new Uint8ClampedArray([255, 0, 0, 128]);
    const out = compositeWhite(rgba, 1);
    expect(out[0]).toBe(255);
    expect(out[1]).toBe(Math.round(0 * (128 / 255) + 255 * (127 / 255)));
    expect(out[3]).toBe(255);
  });
  it('灰度公式 (R+2G+B)>>2', () => {
    const rgba = new Uint8ClampedArray([100, 100, 100, 255, 255, 255, 255, 255]);
    const g = toGray(rgba, 2, 1);
    expect(g[0]).toBe(100);
    expect(g[1]).toBe(255);
  });
});

describe('补边与旋转', () => {
  it('双侧补边：10% 比例且下限 12px', () => {
    const g = new Uint8ClampedArray(100 * 50).fill(128);
    const big = padGray(g, 1000, 50); // 10% = 100
    expect(big.width).toBe(1200);
    expect(big.data[0]).toBe(255); // 左白边
    expect(big.data[50 * 1200 - 1]).toBe(255); // 右白边
    expect(big.data[100]).toBe(128); // 首行首个原像素
    const small = padGray(g, 100, 50); // 10% = 10 < 12 -> 12
    expect(small.width).toBe(124);
  });
  it('旋转 90/180/270 尺寸与像素正确', () => {
    // 2x1 灰度 [0, 255]
    const g = new Uint8ClampedArray([0, 255]);
    const r90 = rotateGray(g, 2, 1, 90);
    expect([r90.width, r90.height]).toEqual([1, 2]);
    expect([r90.data[0], r90.data[1]]).toEqual([0, 255]); // 顺时针：左像素到顶
    const r180 = rotateGray(g, 2, 1, 180);
    expect([r180.data[0], r180.data[1]]).toEqual([255, 0]);
    const r270 = rotateGray(g, 2, 1, 270);
    expect([r270.data[0], r270.data[1]]).toEqual([255, 0]); // 逆时针：右像素到顶
  });
});

describe('三解码器真实回环', () => {
  it('QR：qrcode 库 PNG（filter 1/2/4 产物）-> jsQR 解出', async () => {
    const buf = await QRCode.toBuffer('zxing-qr-test-123', { width: 400 });
    const img = decodeImage(buf);
    expect(decodeQr(img.rgba, img.width, img.height)).toBe('zxing-qr-test-123');
  });
  it('QR：JPEG 链路（jpeg-js 编解码回环）', async () => {
    const buf = await QRCode.toBuffer('zxing-qr-test-123', { width: 400 });
    const png = PNG.sync.read(buf);
    const jpg = jpeg.encode({ data: png.data, width: png.width, height: png.height }, 90);
    const img = decodeImage(Buffer.from(jpg.data));
    expect(decodeQr(img.rgba, img.width, img.height)).toBe('zxing-qr-test-123');
  });
  it('Code128：bwip 透明底 -> 合成白底 -> 解出', async () => {
    const img = decodeImage(await bwipPng('code128', 'ABC-1234567890'));
    expect(decodeBarcode1D(img.rgba, img.width, img.height, ['code128'])).toBe('ABC-1234567890');
  });
  it('EAN-13：含校验位 13 位全码', async () => {
    const img = decodeImage(await bwipPng('ean13', '4006381333931'));
    expect(decodeBarcode1D(img.rgba, img.width, img.height, ['ean13'])).toBe('4006381333931');
  });
  it('旋转 90° 的 Code128（手机横拍）-> 四向重试命中', async () => {
    const img = decodeImage(await bwipPng('code128', 'ABC-1234567890'));
    const rotated = rotateRgba90(img.rgba, img.width, img.height);
    expect(decodeBarcode1D(rotated.data, rotated.width, rotated.height, ['code128'])).toBe('ABC-1234567890');
  });
  it('recognize auto：QR 优先于条形码（多码确定性规则）', async () => {
    const qrBuf = await QRCode.toBuffer('qr-wins', { width: 300 });
    const img = decodeImage(qrBuf);
    expect(recognize(img, 'auto')).toBe('qr-wins');
    const barImg = decodeImage(await bwipPng('code128', 'AUTO-C128'));
    expect(recognize(barImg, 'auto')).toBe('AUTO-C128');
  });
  it('无码图片（纯白）-> null', () => {
    const blank = new PNG({ width: 200, height: 200 });
    blank.data.fill(255);
    const img = decodeImage(PNG.sync.write(blank));
    expect(recognize(img, 'auto')).toBeNull();
  });
  it('损坏图片：截断 PNG 抛 corrupt', async () => {
    const buf = await bwipPng('code128', 'ABC-123');
    const truncated = buf.subarray(0, 40); // IHDR 可读，数据不全
    try {
      decodeImage(Buffer.from(truncated));
      expect.unreachable();
    } catch (e) {
      expect((e as DecodeError).kind).toBe('corrupt');
    }
  });
});

describe('像素上限', () => {
  it('exceedsLimits 边界', () => {
    expect(exceedsLimits(4096, 3906)).toBe(false); // 4096*3906 = 15,998,976 < 1600 万
    expect(exceedsLimits(MAX_SIDE + 1, 100)).toBe(true); // 边长超
    expect(exceedsLimits(MAX_SIDE, MAX_SIDE)).toBe(true); // 4096*4096 = 16.7M > 1600 万
    expect(exceedsLimits(4000, 4000)).toBe(false); // 恰好 1600 万整
  });
});
