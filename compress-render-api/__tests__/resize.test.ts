// resize.ts 单测：area-average 降采样（SPEC 测试计划：均匀不变 / 2:1 数值 / premultiplied alpha / 非整除 / 1px）
import { describe, it, expect } from 'vitest';
import { resizeArea, targetSize } from '../lib/resize';
import { RgbaImage } from '../lib/decode';

/** 构造纯色图 */
function solid(w: number, h: number, rgba: [number, number, number, number]): RgbaImage {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < d.length; i += 4) {
    d[i] = rgba[0]; d[i + 1] = rgba[1]; d[i + 2] = rgba[2]; d[i + 3] = rgba[3];
  }
  return { rgba: d, width: w, height: h, format: 'png' };
}

/** 构造逐列图案（横向条纹，宽=w 列各一色循环） */
function columns(w: number, h: number, cols: Array<[number, number, number, number]>): RgbaImage {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const c = cols[x % cols.length];
      const i = (y * w + x) * 4;
      d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = c[3];
    }
  }
  return { rgba: d, width: w, height: h, format: 'png' };
}

describe('targetSize', () => {
  it('长边精确等于 edge，短边 floor', () => {
    expect(targetSize(4000, 3000, 1080)).toEqual({ width: 1080, height: 810 });
    expect(targetSize(3000, 4000, 1080)).toEqual({ width: 810, height: 1080 });
  });
  it('非整除 floor 且 >=1', () => {
    expect(targetSize(1000, 1, 500)).toEqual({ width: 500, height: 1 });
    expect(targetSize(3, 1, 2)).toEqual({ width: 2, height: 1 });
  });
});

describe('resizeArea', () => {
  it('均匀图均值不变', () => {
    const out = resizeArea(solid(100, 100, [100, 150, 200, 255]), 50, 50);
    expect(out.width).toBe(50);
    const p = (0 * 50 + 25) * 4;
    expect([out.rgba[p], out.rgba[p + 1], out.rgba[p + 2], out.rgba[p + 3]]).toEqual([100, 150, 200, 255]);
  });

  it('2:1 缩放数值断言（非 tie 值精确均分）', () => {
    // 2×1 图 [红 254, 蓝 254] → 1×1 = (127, 0, 127)（r/b 各 (0+254)/2）
    const src = columns(2, 1, [[254, 0, 0, 255], [0, 0, 254, 255]]);
    const out = resizeArea(src, 1, 1);
    expect([out.rgba[0], out.rgba[1], out.rgba[2], out.rgba[3]]).toEqual([127, 0, 127, 255]);
  });

  it('premultiplied alpha：透明红 + 不透明蓝 → 纯蓝非紫（直通平均会得紫色）', () => {
    const src = columns(2, 1, [[255, 0, 0, 0], [0, 0, 255, 255]]);
    const out = resizeArea(src, 1, 1);
    expect(out.rgba[0]).toBe(0);       // r 无红色混入
    expect(out.rgba[2]).toBe(255);     // b 保持纯蓝
    expect(out.rgba[3]).toBe(128);     // a = 255/2（255*1/2 面积占比）
  });

  it('非整除缩放 3:2：源盒边界正确', () => {
    // 3×1 灰度 [0, 127, 254] → 2×1，xRatio=1.5：x=0 盒 [0,1)=0；x=1 盒 [1,3)=(127+254)/2=190.5->190（ties-to-even）
    const src = columns(3, 1, [[0, 0, 0, 255], [127, 127, 127, 255], [254, 254, 254, 255]]);
    const out = resizeArea(src, 2, 1);
    expect(out.rgba[0]).toBe(0);
    expect(out.rgba[4]).toBe(190);
  });

  it('1px 图缩到 1x1 恒等', () => {
    const src = solid(1, 1, [9, 8, 7, 255]);
    const out = resizeArea(src, 1, 1);
    expect([out.rgba[0], out.rgba[1], out.rgba[2], out.rgba[3]]).toEqual([9, 8, 7, 255]);
  });

  it('全透明盒输出全透明（无 clamp 杂色）', () => {
    const src = solid(4, 4, [200, 100, 50, 0]);
    const out = resizeArea(src, 2, 2);
    for (let i = 0; i < out.rgba.length; i += 4) {
      expect([out.rgba[i], out.rgba[i + 1], out.rgba[i + 2], out.rgba[i + 3]]).toEqual([0, 0, 0, 0]);
    }
  });
});
