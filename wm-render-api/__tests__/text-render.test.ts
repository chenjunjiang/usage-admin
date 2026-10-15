// text-render.ts 单测：展平/填充/超采样公式/边界优先级/描边四色/缺字计数
import { describe, it, expect } from 'vitest';
import {
  flattenPath,
  fillPolys,
  renderTextAlpha,
  dilateAlpha,
  renderText,
  countMissingGlyphs,
  getFont,
  MAX_CODEPOINTS,
  MIN_FONT_SIZE,
} from '../lib/text-render';

describe('路径展平与扫描线填充', () => {
  it('M/L/Q/C/Z 全命令覆盖（「口」字含内孔轮廓）', () => {
    const font = getFont();
    const path = font.getPath('口', 0, 0, 48);
    const polys = flattenPath(path.commands, 1);
    // 「口」= 外框 + 内孔，至少 2 个轮廓
    expect(polys.length).toBeGreaterThanOrEqual(2);
  });

  it('奇偶规则：外框实心、内孔镂空', () => {
    const font = getFont();
    const bb = font.getPath('口', 0, 0, 48).getBoundingBox();
    const w = Math.ceil(bb.x2 - bb.x1) + 4;
    const h = Math.ceil(bb.y2 - bb.y1) + 4;
    const alpha = new Uint8Array(w * h);
    const path = font.getPath('口', -bb.x1 + 2, -bb.y1 + 2, 48);
    const polys = flattenPath(path.commands, 1);
    fillPolys(polys, alpha, w, h);
    // 内孔质心应为空（字形可能偏心，取最小轮廓质心更稳），边缘应有实像素
    const inner = polys.reduce((a, b) => (a.length < b.length ? a : b));
    const cx = Math.floor(inner.reduce((s, p) => s + p[0], 0) / inner.length);
    const cy = Math.floor(inner.reduce((s, p) => s + p[1], 0) / inner.length);
    expect(alpha[cy * w + cx]).toBe(0);
    let edge = 0;
    for (let i = 0; i < w * h; i++) if (alpha[i] === 255) edge++;
    expect(edge).toBeGreaterThan(50);
  });

  it('边界裁剪：多边形超出画布不越界写', () => {
    const alpha = new Uint8Array(4 * 4);
    const polys: Array<Array<[number, number]>> = [
      [[-10, -10], [20, -10], [20, 20], [-10, 20], [-10, -10]],
    ];
    fillPolys(polys, alpha, 4, 4);
    expect(alpha.every((v) => v === 255)).toBe(true);
  });
});

describe('renderTextAlpha 与超采样公式', () => {
  it('中英文混排渲染尺寸合理', () => {
    const bmp = renderTextAlpha('订单 A-1024', 48);
    expect(bmp.width).toBeGreaterThan(200);
    expect(bmp.height).toBeGreaterThan(30);
  });

  it('超采样公式：A×scale² ≤ 32MiB 选最高档（小文案选 4x）', () => {
    const bmp = renderTextAlpha('测', 48);
    expect(bmp.scale).toBe(4);
  });

  it('超采样公式：大文案降档且实际分配 ≤32MiB', () => {
    // 构造超大文字位图：50 字 × 400px 字号，1x 面积约 50*400*400=8M px
    const text = '订单编号超长长长长长长长长长长长长长长长长长长长长长长长长长长长长长长长长长长';
    const bmp = renderTextAlpha(text, 400);
    const area = bmp.width * bmp.height;
    const expectedScale = area * 16 <= 32 * 1024 * 1024 ? 4 : area * 4 <= 32 * 1024 * 1024 ? 2 : 1;
    expect(bmp.scale).toBe(expectedScale);
    // 断言实际分配字节数：big 缓冲 = area × scale² ≤ 32MiB
    expect(area * bmp.scale * bmp.scale).toBeLessThanOrEqual(32 * 1024 * 1024);
  });

  it('4x 超采样抗锯齿：边缘存在半透明像素', () => {
    const bmp = renderTextAlpha('A', 96);
    let partial = 0;
    for (let i = 0; i < bmp.alpha.length; i++) {
      if (bmp.alpha[i] > 0 && bmp.alpha[i] < 255) partial++;
    }
    expect(partial).toBeGreaterThan(20);
  });
});

describe('文案边界优先级', () => {
  it('① >50 code points 截断', () => {
    const long = '字'.repeat(60);
    const r = renderText(long, 48, 10000, 'white', 100);
    expect(r.truncated).toBe(true);
    expect(r.missingGlyphs).toBe(0);
  });

  it('② 渲染宽 > maxWidth 等比缩字号', () => {
    const r = renderText('订单编号 A-1024 巡检', 96, 400, 'white', 100);
    expect(r.width).toBeLessThanOrEqual(400 + 2); // clamp 舍入容差
    expect(r.fontSize).toBeLessThan(96);
  });

  it('③ 12px 仍超宽 -> 逐字截断', () => {
    const r = renderText('订单编号订单编号订单编号订单编号', MIN_FONT_SIZE, 60, 'white', 100);
    expect(r.truncated).toBe(true);
    expect(r.width).toBeLessThanOrEqual(60 + 2);
  });

  it('缺字计数：GB2312 外字符（emoji）计数正确且不抛错', () => {
    expect(countMissingGlyphs('订单✅✌')).toBe(2);
    expect(countMissingGlyphs('订单A1')).toBe(0);
    const r = renderText('订单✅', 48, 1000, 'white', 100);
    expect(r.missingGlyphs).toBe(1);
  });
});

describe('描边四色映射', () => {
  it('dilateAlpha：alpha 外扩 1px', () => {
    const src = { alpha: new Uint8ClampedArray([0, 255, 0, 0, 0, 0, 0, 0, 0]), width: 3, height: 3, scale: 1 };
    const out = dilateAlpha(src);
    expect(out[0]).toBe(255); // 左上被中心扩散
    expect(out[4]).toBe(255);
  });

  it('白字黑边：文字区白、描边区黑', () => {
    const r = renderText('A', 96, 1000, 'white', 100);
    let whiteText = 0, blackStroke = 0;
    for (let i = 0; i < r.width * r.height; i++) {
      const a = r.data[i * 4 + 3];
      if (a === 255) {
        if (r.data[i * 4] > 200) whiteText++;
        if (r.data[i * 4] < 55) blackStroke++;
      }
    }
    expect(whiteText).toBeGreaterThan(50);
    expect(blackStroke).toBeGreaterThan(10);
  });

  it('红字白边 / 黄字黑边（映射锁）', () => {
    const red = renderText('A', 96, 1000, 'red', 100);
    let sawRed = false, sawWhiteStroke = false;
    for (let i = 0; i < red.width * red.height; i++) {
      const a = red.data[i * 4 + 3];
      if (a > 200) {
        if (red.data[i * 4] > 180 && red.data[i * 4 + 1] < 80) sawRed = true;
        if (red.data[i * 4] > 200 && red.data[i * 4 + 1] > 200) sawWhiteStroke = true;
      }
    }
    expect(sawRed).toBe(true);
    expect(sawWhiteStroke).toBe(true);

    const yellow = renderText('A', 96, 1000, 'yellow', 100);
    let sawYellow = false, sawBlackStroke = false;
    for (let i = 0; i < yellow.width * yellow.height; i++) {
      const a = yellow.data[i * 4 + 3];
      if (a > 200) {
        if (yellow.data[i * 4] > 200 && yellow.data[i * 4 + 1] > 150 && yellow.data[i * 4 + 2] < 80) sawYellow = true;
        if (yellow.data[i * 4] < 55) sawBlackStroke = true;
      }
    }
    expect(sawYellow).toBe(true);
    expect(sawBlackStroke).toBe(true);
  });

  it('描边 alpha 随 opacity：两层各 30%，文字区并集 = 0.3+0.3×0.7 = 51%（source-over）', () => {
    const r = renderText('A', 96, 1000, 'white', 30);
    let maxA = 0, strokeOnlyA = 0;
    for (let i = 0; i < r.width * r.height; i++) {
      const a = r.data[i * 4 + 3];
      if (a > maxA) maxA = a;
      if (a > strokeOnlyA && a < maxA) strokeOnlyA = a;
    }
    // 并集峰值 = 51%（文字压描边）
    expect(maxA).toBeGreaterThanOrEqual(Math.round(0.51 * 255) - 4);
    expect(maxA).toBeLessThanOrEqual(Math.round(0.51 * 255) + 4);
    // 存在纯描边层像素（约 30%）
    expect(strokeOnlyA).toBeGreaterThan(50);
  });
});
