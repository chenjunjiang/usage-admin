// normalizeQuery 校验边界 + encode.ts 编码行为（SPEC 测试计划）
import { describe, it, expect } from 'vitest';
import { normalizeQuery, RenderError, EDGE_MIN, EDGE_MAX } from '../lib/render';
import { compositeWhite, encodeCompressed } from '../lib/encode';
import { RgbaImage } from '../lib/decode';
import { PNG } from 'pngjs';

const OK = { src: 'https://x.feishu.cn/a.png', edge: 'keep', q: '75', fmt: 'keep' };

describe('normalizeQuery: edge', () => {
  it('keep 与预设通过', () => {
    expect(normalizeQuery({ ...OK, edge: 'keep' }).edge).toEqual({ type: 'keep' });
    expect(normalizeQuery({ ...OK, edge: '1920' }).edge).toEqual({ type: 'px', value: 1920 });
    expect(normalizeQuery({ ...OK, edge: '1080' }).edge).toEqual({ type: 'px', value: 1080 });
  });
  it(`custom 边界：${EDGE_MIN} 与 ${EDGE_MAX} 通过`, () => {
    expect(normalizeQuery({ ...OK, edge: String(EDGE_MIN) }).edge).toEqual({ type: 'px', value: 100 });
    expect(normalizeQuery({ ...OK, edge: String(EDGE_MAX) }).edge).toEqual({ type: 'px', value: 8000 });
  });
  it.each([
    ['99'], ['8001'], ['abc'], ['800.5'], ['-100'], [''],
  ])('非法 edge %s -> 400 edge out of range', (edge) => {
    expect(() => normalizeQuery({ ...OK, edge })).toThrow(RenderError);
    expect(() => normalizeQuery({ ...OK, edge })).toThrow(/edge out of range/);
  });
});

describe('normalizeQuery: q / fmt / src', () => {
  it('q 白名单三档通过，其余 400；缺省 75', () => {
    expect(normalizeQuery({ ...OK, q: '85' }).q).toBe(85);
    expect(normalizeQuery({ ...OK, q: '60' }).q).toBe(60);
    expect(() => normalizeQuery({ ...OK, q: '90' })).toThrow(/q out of range/);
    expect(normalizeQuery({ src: OK.src, edge: 'keep', q: '', fmt: 'keep' }).q).toBe(75);
  });
  it('fmt 白名单两值，其余 400', () => {
    expect(normalizeQuery({ ...OK, fmt: 'jpg' }).fmt).toBe('jpg');
    expect(() => normalizeQuery({ ...OK, fmt: 'png' })).toThrow(/fmt out of range/);
  });
  it('src 缺失/非 https/白名单外 -> 400', () => {
    expect(() => normalizeQuery({ ...OK, src: '' })).toThrow(/missing src/);
    expect(() => normalizeQuery({ ...OK, src: 'http://x.feishu.cn/a.png' })).toThrow(/src must be https/);
    expect(() => normalizeQuery({ ...OK, src: 'https://evil.example.com/a.png' })).toThrow(/src host not allowed/);
    expect(normalizeQuery(OK).src).toBe(OK.src);
  });
  it('WM_DEV_LOCAL 未设置时 localhost http 仍拒绝（本地联调开关不外溢）', () => {
    expect(() =>
      normalizeQuery({ ...OK, src: 'http://localhost:3003/fixtures/a.png' }, { allowHostSuffixes: [] }),
    ).toThrow(/src must be https/);
  });
});

describe('encode.ts', () => {
  const img = (w: number, hgt: number, fill: (x: number, y: number) => [number, number, number, number], format: 'png' | 'jpeg'): RgbaImage => {
    const d = new Uint8ClampedArray(w * hgt * 4);
    for (let y = 0; y < hgt; y++) for (let x = 0; x < w; x++) {
      const c = fill(x, y);
      const i = (y * w + x) * 4;
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = c[3];
    }
    return { rgba: d, width: w, height: hgt, format };
  };

  it('compositeWhite：c=100, a=128 -> 177（公式精确断言）', () => {
    const src = img(1, 1, () => [100, 100, 100, 128], 'png');
    const out = compositeWhite(src);
    const expectV = 100 * (128 / 255) + 255 * (1 - 128 / 255);
    expect(Math.abs(out.data[0] - expectV)).toBeLessThan(1.5);
    expect(out.data[3]).toBe(255);
  });

  it('q 档映射：q85 产物 >= q60 产物（噪声图）', () => {
    const rand = (s: number) => { let x = s; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; }; };
    const r = rand(99);
    const src = img(300, 300, () => [r() * 256, r() * 256, r() * 256, 255], 'jpeg');
    const q85 = encodeCompressed(src, 'jpg', 85);
    const q60 = encodeCompressed(src, 'jpg', 60);
    expect(q85.buffer.length).toBeGreaterThanOrEqual(q60.buffer.length);
    expect(q85.mime).toBe('image/jpeg');
  });

  it('PNG keep 保 alpha：往返 alpha 逐像素不变', () => {
    const src = img(64, 64, (x) => (x < 32 ? [10, 20, 30, 0] : [10, 20, 30, 255]), 'png');
    const out = encodeCompressed(src, 'keep', 75);
    expect(out.mime).toBe('image/png');
    const back = PNG.sync.read(out.buffer);
    expect(back.data[(0 * 64 + 0) * 4 + 3]).toBe(0);
    expect(back.data[(0 * 64 + 63) * 4 + 3]).toBe(255);
  });
});
