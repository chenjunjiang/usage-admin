// compressImage 单测：判定矩阵 + decode 四分类 + 防线 R1-R3 + 体积单调（SPEC 测试计划）
// 源拉取走 vi.mock 注入，不访问网络；encode 可注入 override 测防线分支
import { describe, it, expect, vi, afterEach } from 'vitest';
import { PNG } from 'pngjs';
import * as jpeg from 'jpeg-js';
import * as jpegEnc from 'jpeg-js';

const h = vi.hoisted(() => ({
  res: null as any,
  encodeOverride: null as any,
}));
vi.mock('../lib/source-fetch', () => ({
  renderSource: vi.fn(async () => h.res),
}));
vi.mock('../lib/encode', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/encode')>();
  return {
    ...actual,
    encodeCompressed: (...args: any[]) =>
      h.encodeOverride ? h.encodeOverride(...args) : actual.encodeCompressed(...args),
  };
});

import { compressImage, RenderError, MAX_OUT_BYTES } from '../lib/render';

/** mock 源响应 */
function serve(buf: Buffer) {
  h.res = { status: 200, headers: { get: () => null }, arrayBuffer: async () => buf };
}

afterEach(() => {
  h.encodeOverride = null;
});

/** xorshift32 确定性 PRNG（真噪声：不可被 PNG 过滤器压缩） */
function makePrng(seed: number) {
  let s = seed || 1;
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5;
    return (s >>> 0) / 4294967296;
  };
}

/** 生成 PNG（fill(x,y) 返回 RGBA；noise=true 时用 PRNG 填充） */
function makePng(w: number, hgt: number, fill?: (x: number, y: number) => [number, number, number, number], noise = false): Buffer {
  const png = new PNG({ width: w, height: hgt });
  const rand = makePrng(42);
  for (let y = 0; y < hgt; y++) {
    for (let x = 0; x < w; x++) {
      const c = fill ? fill(x, y) : [200, 100, 50, 255];
      const i = (y * w + x) * 4;
      png.data[i] = noise ? rand() * 256 : c[0];
      png.data[i + 1] = noise ? rand() * 256 : c[1];
      png.data[i + 2] = noise ? rand() * 256 : c[2];
      png.data[i + 3] = noise ? 255 : c[3];
    }
  }
  return PNG.sync.write(png);
}

/** 生成 JPEG（noise 有内容时 q 差异才可见） */
function makeJpeg(w: number, hgt: number, q: number, noise = false): Buffer {
  const data = Buffer.alloc(w * hgt * 4);
  const rand = makePrng(7);
  for (let y = 0; y < hgt; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      if (noise) {
        data[i] = (x * 7 + y * 13 + rand() * 40) % 256; data[i + 1] = (x * 3 + y * 11 + rand() * 40) % 256; data[i + 2] = (x * 5 + y * 17 + rand() * 40) % 256;
      } else {
        data[i] = (x * 255) / w; data[i + 1] = (y * 255) / hgt; data[i + 2] = 128;
      }
      data[i + 3] = 255;
    }
  }
  return Buffer.from(jpegEnc.encode({ data, width: w, height: hgt }, q).data);
}

/** 把 IHDR 宽高改为超大值（触发 oversize 预检，不做真实解码） */
function withHugeIhdr(buf: Buffer, width: number, height: number): Buffer {
  const out = Buffer.from(buf);
  out.writeUInt32BE(width, 16);
  out.writeUInt32BE(height, 20);
  return out;
}

describe('判定矩阵', () => {
  it('PNG 合规（edge=keep, fmt=keep）→ re-serve 原字节', async () => {
    const src = makePng(500, 400);
    serve(src);
    const out = await compressImage({ src: 'https://x.feishu.cn/a.png', edge: 'keep', q: '75', fmt: 'keep' });
    expect(out.mode).toBe('reserved');
    expect(out.mime).toBe('image/png');
    expect(out.buffer.equals(src)).toBe(true);
  });

  it('JPG 尺寸达标（edge=1080, 800×600）→ re-serve', async () => {
    const src = makeJpeg(800, 600, 90);
    serve(src);
    const out = await compressImage({ src: 'https://x.feishu.cn/a.jpg', edge: '1080', q: '75', fmt: 'keep' });
    expect(out.mode).toBe('reserved');
    expect(out.mime).toBe('image/jpeg');
    expect(out.buffer.equals(src)).toBe(true);
  });

  it('JPG 超标 + 800 → 压缩，长边=800，产物更小', async () => {
    const src = makeJpeg(1000, 750, 90, true);
    serve(src);
    const out = await compressImage({ src: 'https://x.feishu.cn/a.jpg', edge: '800', q: '75', fmt: 'keep' });
    expect(out.mode).toBe('compressed');
    expect(out.mime).toBe('image/jpeg');
    expect(out.buffer.length).toBeLessThan(src.length);
    const dec = jpeg.decode(out.buffer, { formatAsRGBA: true });
    expect(Math.max(dec.width, dec.height)).toBe(800);
  });

  it('「只压质量」JPG 源 edge=keep + fmt=jpg → 同尺寸重编码变小', async () => {
    const src = makeJpeg(800, 600, 95, true);
    serve(src);
    const out = await compressImage({ src: 'https://x.feishu.cn/a.jpg', edge: 'keep', q: '60', fmt: 'jpg' });
    expect(out.mode).toBe('compressed');
    const dec = jpeg.decode(out.buffer, { formatAsRGBA: true });
    expect(dec.width).toBe(800);
    expect(dec.height).toBe(600);
    expect(out.buffer.length).toBeLessThan(src.length);
  });

  it('PNG + fmt=jpg → 白底转 JPG（透明区像素近白，容差 ±4）', async () => {
    // 左半透明（噪声 RGB，撑大 PNG 保证产物更小）、右半不透明红
    const rand = makePrng(11);
    const src = makePng(400, 300, (x) => (x < 200 ? [rand() * 256, rand() * 256, rand() * 256, 0] : [255, 0, 0, 255]));
    serve(src);
    const out = await compressImage({ src: 'https://x.feishu.cn/a.png', edge: 'keep', q: '85', fmt: 'jpg' });
    expect(out.mode).toBe('compressed');
    expect(out.mime).toBe('image/jpeg');
    const dec = jpeg.decode(out.buffer, { formatAsRGBA: true });
    // 透明区（原 x<200）像素应为白底
    const i = (150 * dec.width + 100) * 4;
    expect(Math.abs(dec.data[i] - 255)).toBeLessThanOrEqual(4);
    expect(Math.abs(dec.data[i + 1] - 255)).toBeLessThanOrEqual(4);
    expect(Math.abs(dec.data[i + 2] - 255)).toBeLessThanOrEqual(4);
    // 不透明区保持红
    const j = (150 * dec.width + 300) * 4;
    expect(Math.abs(dec.data[j] - 255)).toBeLessThanOrEqual(4);
    expect(dec.data[j + 1]).toBeLessThanOrEqual(4);
    expect(dec.data[j + 2]).toBeLessThanOrEqual(4);
  });

  it('12MP 手机照（4096×3000，2026-10-19 504 事故回归锁）：解码成功并压缩到 1080', async () => {
    // 平色图让 encode 快；关键是 12MP 过 jpeg-js 解码内存闸（修复前 maxMemoryUsageInMB=64 会误拒）
    const src = makeJpeg(4096, 3000, 60);
    serve(src);
    const out = await compressImage({ src: 'https://x.feishu.cn/12mp.jpg', edge: '1080', q: '75', fmt: 'keep' });
    expect(out.mode).toBe('compressed');
    const dec = jpeg.decode(out.buffer, { formatAsRGBA: true });
    expect(Math.max(dec.width, dec.height)).toBe(1080);
    expect(out.buffer.length).toBeLessThan(Math.floor(src.length / 4)); // ≤25%
  });

  it('PNG 超标 + keep → 压缩保 alpha（透明区仍透明）', async () => {
    const src = makePng(1000, 800, (x) => (x < 500 ? [255, 0, 0, 0] : [255, 0, 0, 255]));
    serve(src);
    const out = await compressImage({ src: 'https://x.feishu.cn/a.png', edge: '500', q: '75', fmt: 'keep' });
    expect(out.mode).toBe('compressed');
    expect(out.mime).toBe('image/png');
    const png = PNG.sync.read(out.buffer);
    expect(Math.max(png.width, png.height)).toBe(500);
    const i = (100 * png.width + 100) * 4; // 原 x=200 → 缩后 100：透明区
    expect(png.data[i + 3]).toBe(0);
    const j = (100 * png.width + 400) * 4; // 原 x=800 → 400：不透明区
    expect(png.data[j + 3]).toBe(255);
  });
});

describe('decode 四分类', () => {
  it('tooSmall（短边<100）→ re-serve 不报错', async () => {
    const src = makePng(50, 50);
    serve(src);
    const out = await compressImage({ src: 'https://x.feishu.cn/s.png', edge: '800', q: '75', fmt: 'keep' });
    expect(out.mode).toBe('reserved');
    expect(out.buffer.equals(src)).toBe(true);
  });

  it('oversize（IHDR 5000×3000）→ 422 not decodable: oversize', async () => {
    serve(withHugeIhdr(makePng(50, 50), 5000, 3000));
    await expect(
      compressImage({ src: 'https://x.feishu.cn/big.png', edge: '800', q: '75', fmt: 'keep' }),
    ).rejects.toMatchObject({ status: 422, message: expect.stringContaining('oversize') });
  });

  it('notImage → 422 not decodable: notImage', async () => {
    serve(Buffer.from('GIF89a-not-an-image'));
    await expect(
      compressImage({ src: 'https://x.feishu.cn/x.gif', edge: '800', q: '75', fmt: 'keep' }),
    ).rejects.toMatchObject({ status: 422, message: expect.stringContaining('notImage') });
  });

  it('corrupt（PNG 魔数+垃圾体）→ 422 not decodable: corrupt', async () => {
    const buf = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47]), Buffer.alloc(64, 7)]);
    serve(buf);
    await expect(
      compressImage({ src: 'https://x.feishu.cn/bad.png', edge: '800', q: '75', fmt: 'keep' }),
    ).rejects.toMatchObject({ status: 422, message: expect.stringContaining('corrupt') });
  });
});

describe('防线 R1-R3 + 体积单调', () => {
  it('R2/R3：合规但源 >4MB（PRNG 噪声 PNG ~1200²）→ 422 overserve', async () => {
    const src = makePng(1200, 1200, undefined, true);
    if (src.length <= 4 * 1024 * 1024) {
      // 噪声 PNG 压缩率随 zlib 版本浮动；不足 4MB 时放大到 1400²
      const bigger = makePng(1400, 1400, undefined, true);
      serve(bigger);
      await expect(
        compressImage({ src: 'https://x.feishu.cn/huge.png', edge: 'keep', q: '75', fmt: 'keep' }),
      ).rejects.toMatchObject({ status: 422, message: expect.stringContaining('overserve') });
      return;
    }
    serve(src);
    await expect(
      compressImage({ src: 'https://x.feishu.cn/huge.png', edge: 'keep', q: '75', fmt: 'keep' }),
    ).rejects.toMatchObject({ status: 422, message: expect.stringContaining('overserve') });
  });

  it('体积单调：编码产物 >= 源 → 弃产物 re-serve（override encode 返回等长 buffer）', async () => {
    const src = makeJpeg(400, 400, 60, true);
    serve(src);
    h.encodeOverride = () => ({ buffer: Buffer.from(src), ext: 'jpg' as const, mime: 'image/jpeg' as const });
    const out = await compressImage({ src: 'https://x.feishu.cn/m.jpg', edge: '300', q: '85', fmt: 'jpg' });
    expect(out.mode).toBe('reserved');
    expect(out.buffer.length).toBe(src.length);
  });

  it('R1：编码产物 > MAX_OUT_BYTES → 弃产物 re-serve（override）', async () => {
    const src = makeJpeg(400, 400, 60, true);
    serve(src);
    h.encodeOverride = () => ({ buffer: Buffer.alloc(MAX_OUT_BYTES + 1), ext: 'jpg' as const, mime: 'image/jpeg' as const });
    const out = await compressImage({ src: 'https://x.feishu.cn/m2.jpg', edge: '300', q: '85', fmt: 'jpg' });
    expect(out.mode).toBe('reserved');
  });
});

describe('源拉取失败', () => {
  it('非 200 → 422 not fetchable', async () => {
    h.res = { status: 404, headers: { get: () => null }, arrayBuffer: async () => Buffer.alloc(0) };
    await expect(
      compressImage({ src: 'https://x.feishu.cn/gone.png', edge: '800', q: '75', fmt: 'keep' }),
    ).rejects.toMatchObject({ status: 422, message: expect.stringContaining('not fetchable') });
  });

  it('Content-Length 超限 → 422 source too large（不收体）', async () => {
    h.res = {
      status: 200,
      headers: { get: (n: string) => (n === 'content-length' ? String(11 * 1024 * 1024) : null) },
      arrayBuffer: async () => { throw new Error('should not read body'); },
    };
    await expect(
      compressImage({ src: 'https://x.feishu.cn/big.jpg', edge: '800', q: '75', fmt: 'keep' }),
    ).rejects.toMatchObject({ status: 422, message: 'source too large' });
  });
});
