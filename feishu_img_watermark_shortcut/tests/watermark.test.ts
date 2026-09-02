// watermark.ts 单测：九宫格/叠图/QR 布局与视觉锁/输出编码/双截止/CPU 准入
import { describe, it, expect } from 'vitest';
import { PNG } from 'pngjs';
import jsQR from 'jsqr';
import {
  gridPosition,
  compositeRgba,
  textFontSize,
  qrLayout,
  renderQr,
  encodeOutput,
  makeDeadline,
  admitCpu,
  CPU_THRESHOLDS,
  applyWatermark,
  QR_MAX_LEN,
} from '../src/watermark';
import { RgbaImage } from '../src/decode';

/** 构造纯色测试图 */
function solidImage(w: number, h: number, rgb: [number, number, number], format: 'png' | 'jpeg' = 'png'): RgbaImage {
  const rgba = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    rgba[i * 4] = rgb[0]; rgba[i * 4 + 1] = rgb[1]; rgba[i * 4 + 2] = rgb[2]; rgba[i * 4 + 3] = 255;
  }
  return { rgba, width: w, height: h, format };
}

describe('九宫格定位', () => {
  it('9 位置 × 3 图尺寸参数化（含 100px 最小图）', () => {
    const positions = ['tl', 'tc', 'tr', 'cl', 'cc', 'cr', 'bl', 'bc', 'br'] as const;
    for (const [w, h] of [[800, 600], [300, 1200], [100, 100]]) {
      const wmW = 40, wmH = 20;
      const margin = Math.max(8, Math.round(Math.min(w, h) * 0.02));
      const seen = new Set<string>();
      for (const p of positions) {
        const at = gridPosition(p, w, h, wmW, wmH);
        seen.add(`${at.x},${at.y}`);
        // 边界内
        expect(at.x).toBeGreaterThanOrEqual(0);
        expect(at.y).toBeGreaterThanOrEqual(0);
        expect(at.x + wmW).toBeLessThanOrEqual(w);
        expect(at.y + wmH).toBeLessThanOrEqual(h);
      }
      // 9 位置不全重合（边角不同）
      expect(seen.size).toBeGreaterThanOrEqual(4);
      // 右下精确值
      const br = gridPosition('br', w, h, wmW, wmH);
      expect(br).toEqual({ x: w - wmW - margin, y: h - wmH - margin });
    }
  });

  it('水印大于图时 clamp 到 0', () => {
    const at = gridPosition('br', 100, 100, 200, 200);
    expect(at).toEqual({ x: 0, y: 0 });
  });
});

describe('叠图合成', () => {
  it('不透明贴入完全覆盖', () => {
    const img = solidImage(4, 4, [0, 0, 255]);
    const src = new Uint8ClampedArray([255, 0, 0, 255]);
    compositeRgba(img.rgba, 4, 4, src, 1, 1, 1, 1);
    expect([img.rgba[5 * 4], img.rgba[5 * 4 + 2]]).toEqual([255, 0]);
  });

  it('半透明贴入按 source-over 混合', () => {
    const img = solidImage(2, 2, [0, 0, 0]);
    const src = new Uint8ClampedArray([255, 255, 255, 128]);
    compositeRgba(img.rgba, 2, 2, src, 1, 1, 0, 0);
    const v = img.rgba[0];
    expect(v).toBeGreaterThan(100);
    expect(v).toBeLessThan(160);
  });

  it('贴出边界自动裁剪不越界', () => {
    const img = solidImage(4, 4, [0, 0, 0]);
    const src = new Uint8ClampedArray(4 * 4 * 4).fill(255);
    compositeRgba(img.rgba, 4, 4, src, 4, 4, -2, -2);
    expect(img.rgba[0]).toBe(255); // (0,0) 被部分覆盖
  });

  it('透明 PNG 源图：水印覆盖区外 alpha 逐像素不变', () => {
    const img = solidImage(8, 8, [0, 0, 0]);
    for (let i = 0; i < 64; i++) img.rgba[i * 4 + 3] = 0; // 全透明
    const before = Uint8ClampedArray.from(img.rgba);
    const src = new Uint8ClampedArray([255, 255, 255, 255]);
    compositeRgba(img.rgba, 8, 8, src, 1, 1, 3, 3);
    // 覆盖点（3,3）变化
    expect(img.rgba[(3 * 8 + 3) * 4 + 3]).toBe(255);
    // 其他像素 alpha 不变（禁整图白底化）
    for (let i = 0; i < 64; i++) {
      if (i === 3 * 8 + 3) continue;
      expect(img.rgba[i * 4 + 3]).toBe(before[i * 4 + 3]);
    }
  });
});

describe('字号计算', () => {
  it('clamp：小图 12px 下限、比例档、12% 上限', () => {
    expect(textFontSize(100, 100, 'l').fontSize).toBe(12); // 100×9%=9 -> 下限 12
    expect(textFontSize(1000, 800, 'm').fontSize).toBe(48); // 800×6%=48
    expect(textFontSize(4000, 4000, 'l').fontSize).toBe(360); // 4000×9%=360（<12% 上限 480）
    expect(textFontSize(1000, 800, 'm').maxWidth).toBe(800); // 图宽 80%
  });
});

describe('QR 布局与视觉锁', () => {
  it('实际模块数 + 整数 pxPerModule ≥2', async () => {
    const layout = await qrLayout('https://my.feishu.cn/base/abc?table=tbl1&record=rec1', 800, 600);
    expect(layout).not.toBeNull();
    expect(Number.isInteger(layout!.pxPerModule)).toBe(true);
    expect(layout!.pxPerModule).toBeGreaterThanOrEqual(2);
    expect(layout!.size).toBe((layout!.modules + 8) * layout!.pxPerModule);
  });

  it('URL >200 字符跳过', async () => {
    expect(await qrLayout('x'.repeat(QR_MAX_LEN + 1), 800, 600)).toBeNull();
  });

  it('容纳 >40% 短边跳过（小图长 URL）', async () => {
    expect(await qrLayout('x'.repeat(180), 100, 100)).toBeNull();
  });

  it('视觉锁：不透明黑码白底白静区（忽略表单颜色透明度）', async () => {
    const qr = await renderQr('https://example.com/r/rec123', 116);
    const corners = [0, qr.width - 1, (qr.height - 1) * qr.width, qr.width * qr.height - 1];
    for (const c of corners) {
      expect(qr.data[c * 4]).toBe(255); // 四角静区纯白
      expect(qr.data[c * 4 + 3]).toBe(255); // 不透明
    }
  });

  it('合成到深色照片后 jsQR 回扫通过（复杂背景）', async () => {
    const img = solidImage(600, 400, [40, 60, 120]);
    const r = await applyWatermark(img, { type: 'qr', url: 'https://example.com/r/rec123', position: 'br' });
    expect(r.ok).toBe(true);
    const hit = jsQR(img.rgba, img.width, img.height);
    expect(hit?.data).toBe('https://example.com/r/rec123');
  });

  it('文字水印合成后源图被修改且含文字像素', async () => {
    const img = solidImage(600, 400, [30, 30, 30]);
    const r = await applyWatermark(img, {
      type: 'text', text: '订单编号 A-1024', position: 'br', fontSize: 'm', color: 'white', opacity: 70,
    });
    expect(r.ok).toBe(true);
    let bright = 0;
    for (let i = 0; i < 600 * 400; i++) if (img.rgba[i * 4] > 100) bright++;
    expect(bright).toBeGreaterThan(100);
  });
});

describe('输出编码', () => {
  it('PNG 源 -> png 输出；JPEG 源 -> jpg 输出（保留源格式）', () => {
    const pngOut = encodeOutput(solidImage(50, 50, [1, 2, 3], 'png'));
    expect(pngOut!.ext).toBe('png');
    expect(pngOut!.mime).toBe('image/png');
    expect(pngOut!.buffer[1]).toBe(0x50); // 'P'
    const jpgOut = encodeOutput(solidImage(50, 50, [1, 2, 3], 'jpeg'));
    expect(jpgOut!.ext).toBe('jpg');
    expect(jpgOut!.buffer[0]).toBe(0xff);
    expect(jpgOut!.buffer[1]).toBe(0xd8);
  });

  it('PNG 源输出可被 pngjs 回读且像素一致', () => {
    const img = solidImage(20, 20, [10, 20, 30], 'png');
    const out = encodeOutput(img)!;
    const back = PNG.sync.read(out.buffer);
    expect(back.data[0]).toBe(10);
    expect(back.width).toBe(20);
  });
});

describe('双截止模型与 CPU 准入', () => {
  it('processingDeadline = total - 8s，预算随时间收敛', () => {
    let now = 1_000_000;
    const d = makeDeadline(50_000, 8_000, () => now);
    expect(d.processingRemaining()).toBe(42_000);
    expect(d.totalRemaining()).toBe(50_000);
    now += 45_000;
    expect(d.processingRemaining()).toBe(-3_000); // 已入收尾区
    expect(d.totalRemaining()).toBe(5_000); // 换 URL 独占剩余
  });

  it('CPU 准入：剩余 > 阈值才放行（边界）', () => {
    expect(admitCpu(CPU_THRESHOLDS.decode + 1, CPU_THRESHOLDS.decode)).toBe(true);
    expect(admitCpu(CPU_THRESHOLDS.decode, CPU_THRESHOLDS.decode)).toBe(false);
    expect(admitCpu(0, CPU_THRESHOLDS.decode)).toBe(false);
  });
});
