// 中文文字光栅化引擎（纯函数，无 DOM/Canvas，全部可单测）
// 链路：opentype getPath -> 贝塞尔展平 -> 扫描线 even-odd 填充 -> 超采样降采样抗锯齿 -> 描边
// 关键约束（SPEC v1.8 + 探针，勿绕开）：
// - getPath 输出已是像素单位屏幕坐标（y 向下）：禁二次缩放、禁 y 取负；基线偏移 = -bb.y1
// - 超采样公式锁：选满足 A×scale² ≤ 32MiB 的最高档（scale ∈ {4,2,1}）；A>32MiB 缩字号后 1x
// - 文案边界优先级：①>50 code points 截断 ②渲染宽>maxWidth 等比缩字号至 12px ③仍超宽逐字截断
// - GB2312 外字符渲染空白：missingGlyphs 计数返回（日志只记数量，不记 codePoint）

// opentype.js UMD 与 vitest 模块冻结互操作冲突（Cannot assign to read only property 'load'），
// 强制走原生 CJS require（可变 exports 对象）；类型仍取 @types/opentype.js
// eslint-disable-next-line @typescript-eslint/no-var-requires
const opentype = require('opentype.js') as typeof import('opentype.js');
import { FONT_B64 } from './font-data';

/** 超采样单通道缓冲上限（字节） */
const MAX_SS_BYTES = 32 * 1024 * 1024;
/** 文案 code point 上限（超出截断） */
export const MAX_CODEPOINTS = 50;
/** 字号下限 px */
export const MIN_FONT_SIZE = 12;

export type WmColor = 'white' | 'black' | 'red' | 'yellow';

/** 文字主色 RGB */
const COLORS: Record<WmColor, [number, number, number]> = {
  white: [255, 255, 255],
  black: [0, 0, 0],
  red: [220, 38, 38],
  yellow: [234, 179, 8],
};

/** 描边色映射锁（浅色字深边/深色字浅边）：白->黑、黑->白、红->白、黄->黑 */
const STROKES: Record<WmColor, [number, number, number]> = {
  white: [0, 0, 0],
  black: [255, 255, 255],
  red: [255, 255, 255],
  yellow: [0, 0, 0],
};

/** 字体懒加载单例（opentype.parse 收 ArrayBuffer） */
let cachedFont: opentype.Font | null = null;
export function getFont(): opentype.Font {
  if (!cachedFont) {
    const buf = Buffer.from(FONT_B64, 'base64');
    cachedFont = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  }
  return cachedFont;
}

/** 路径展平为多边形折线（getPath 已是像素单位，仅乘超采样 scale） */
export function flattenPath(
  commands: opentype.PathCommand[],
  scale: number,
): Array<Array<[number, number]>> {
  const polys: Array<Array<[number, number]>> = [];
  let cur: Array<[number, number]> = [];
  const push = (x: number, y: number) => cur.push([x * scale, y * scale]);
  const quad = (p0: number[], p1: number[], p2: number[], n = 16) => {
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      push(u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]);
    }
  };
  const cubic = (p0: number[], p1: number[], p2: number[], p3: number[], n = 20) => {
    for (let i = 1; i <= n; i++) {
      const t = i / n, u = 1 - t;
      push(
        u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0],
        u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1],
      );
    }
  };
  let px = 0, py = 0, sx = 0, sy = 0;
  for (const c of commands) {
    if (c.type === 'M') {
      if (cur.length > 2) polys.push(cur);
      cur = [];
      px = sx = c.x; py = sy = c.y;
      push(c.x, c.y);
    } else if (c.type === 'L') {
      push(c.x, c.y); px = c.x; py = c.y;
    } else if (c.type === 'Q') {
      quad([px, py], [c.x1, c.y1], [c.x, c.y]); px = c.x; py = c.y;
    } else if (c.type === 'C') {
      cubic([px, py], [c.x1, c.y1], [c.x2, c.y2], [c.x, c.y]); px = c.x; py = c.y;
    } else if (c.type === 'Z') {
      push(sx, sy);
      if (cur.length > 2) polys.push(cur);
      cur = [];
    }
  }
  if (cur.length > 2) polys.push(cur);
  return polys;
}

/** 扫描线 even-odd 填充到单通道 alpha 缓冲（全轮廓统一配对，内孔镂空） */
export function fillPolys(polys: Array<Array<[number, number]>>, alpha: Uint8Array, W: number, H: number): void {
  if (polys.length === 0) return;
  // 全局 y 范围
  let minY = Infinity, maxY = -Infinity;
  for (const poly of polys) {
    for (const [, y] of poly) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  const y0 = Math.max(0, Math.floor(minY)), y1 = Math.min(H - 1, Math.ceil(maxY));
  for (let y = y0; y <= y1; y++) {
    const yc = y + 0.5;
    const xs: number[] = [];
    // 关键：所有轮廓的交点进同一数组统一排序配对（even-odd），禁逐轮廓独立填充（内孔会被填实）
    for (const poly of polys) {
      for (let i = 0; i < poly.length - 1; i++) {
        const [ax, ay] = poly[i], [bx, by] = poly[i + 1];
        if ((ay <= yc && by > yc) || (by <= yc && ay > yc)) {
          xs.push(ax + ((yc - ay) / (by - ay)) * (bx - ax));
        }
      }
    }
    xs.sort((a, b) => a - b);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      // 像素中心规则：像素 x 覆盖当且仅当 x+0.5 ∈ [xs[i], xs[i+1])
      const xa = Math.max(0, Math.ceil(xs[i] - 0.5));
      const xb = Math.min(W, Math.ceil(xs[i + 1] - 0.5));
      for (let x = xa; x < xb; x++) alpha[y * W + x] = 255;
    }
  }
}

/** 单通道 alpha 位图（已抗锯齿） */
export interface AlphaBitmap {
  alpha: Uint8ClampedArray;
  width: number;
  height: number;
  /** 实际使用的超采样档位（测试断言用） */
  scale: number;
}

/** 文字 -> 单通道 alpha 位图：超采样公式锁（A×scale² ≤ 32MiB 选最高档） */
export function renderTextAlpha(text: string, fontSize: number): AlphaBitmap {
  const font = getFont();
  // 量测包围盒（1x）
  const bb = font.getPath(text, 0, 0, fontSize).getBoundingBox();
  let w = Math.max(1, Math.ceil(bb.x2 - bb.x1) + 4);
  let h = Math.max(1, Math.ceil(bb.y2 - bb.y1) + 4);
  let scale = 1;
  for (const s of [4, 2]) {
    if (w * h * s * s <= MAX_SS_BYTES) { scale = s; break; }
  }
  const W = w * scale, H = h * scale;
  const big = new Uint8Array(W * H);
  const path = font.getPath(text, -bb.x1 + 2, -bb.y1 + 2, fontSize);
  fillPolys(flattenPath(path.commands, scale), big, W, H);
  // 盒式降采样
  const out = new Uint8ClampedArray(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let dy = 0; dy < scale; dy++) {
        for (let dx = 0; dx < scale; dx++) sum += big[(y * scale + dy) * W + x * scale + dx];
      }
      out[y * w + x] = Math.round(sum / (scale * scale));
    }
  }
  return { alpha: out, width: w, height: h, scale };
}

/** alpha 外扩 1px（描边层） */
export function dilateAlpha(src: AlphaBitmap): Uint8ClampedArray {
  const { alpha, width: w, height: h } = src;
  const out = new Uint8ClampedArray(w * h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let m = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const ny = y + dy, nx = x + dx;
          if (ny >= 0 && ny < h && nx >= 0 && nx < w) {
            const v = alpha[ny * w + nx];
            if (v > m) m = v;
          }
        }
      }
      out[y * w + x] = m;
    }
  }
  return out;
}

/** 统计缺字数量（GB2312 外字符，glyph index 0 = .notdef） */
export function countMissingGlyphs(text: string): number {
  const font = getFont();
  let n = 0;
  for (const ch of text) {
    if (font.charToGlyphIndex(ch) === 0) n++;
  }
  return n;
}

export interface RenderedText {
  /** RGBA 位图（描边 + 文字，alpha 含透明度） */
  data: Uint8ClampedArray;
  width: number;
  height: number;
  missingGlyphs: number;
  /** 实际渲染字号（缩字号后） */
  fontSize: number;
  /** 是否发生了截断 */
  truncated: boolean;
  scale: number;
}

/**
 * 文字水印渲染（含边界优先级与描边）：
 * ① >50 code points 截断；② 渲染宽 > maxWidth 等比缩字号至 12px；③ 仍超宽逐字截断
 * @param maxWidth 允许的最大渲染宽度（= 图宽 × 80%，调用方算）
 */
export function renderText(
  input: string,
  fontSize: number,
  maxWidth: number,
  color: WmColor,
  opacityPercent: number,
): RenderedText {
  // ① 50 code points 截断
  let text = input;
  let truncated = false;
  const cps = Array.from(text);
  if (cps.length > MAX_CODEPOINTS) {
    text = cps.slice(0, MAX_CODEPOINTS).join('');
    truncated = true;
  }
  // ② 超宽缩字号（下限 12px）
  let size = Math.max(MIN_FONT_SIZE, fontSize);
  let bmp = renderTextAlpha(text, size);
  if (bmp.width > maxWidth && size > MIN_FONT_SIZE) {
    size = Math.max(MIN_FONT_SIZE, Math.floor((size * maxWidth) / bmp.width));
    bmp = renderTextAlpha(text, size);
  }
  // ③ 12px 仍超宽 -> 逐字截断至容纳
  while (bmp.width > maxWidth && text.length > 1) {
    text = Array.from(text).slice(0, -1).join('');
    truncated = true;
    bmp = renderTextAlpha(text, size);
  }

  const missingGlyphs = countMissingGlyphs(text);
  const strokeAlpha = dilateAlpha(bmp);
  const opacity = opacityPercent / 100;
  const [r, g, b] = COLORS[color];
  const [sr, sg, sb] = STROKES[color];
  const n = bmp.width * bmp.height;
  const out = new Uint8ClampedArray(n * 4);
  for (let i = 0; i < n; i++) {
    const sa = (strokeAlpha[i] / 255) * opacity;
    const ta = (bmp.alpha[i] / 255) * opacity;
    // 文字叠在描边上（alpha 合成）
    const a = ta + sa * (1 - ta);
    if (a > 0) {
      out[i * 4] = Math.round((r * ta + sr * sa * (1 - ta)) / a);
      out[i * 4 + 1] = Math.round((g * ta + sg * sa * (1 - ta)) / a);
      out[i * 4 + 2] = Math.round((b * ta + sb * sa * (1 - ta)) / a);
    }
    out[i * 4 + 3] = Math.round(a * 255);
  }
  return { data: out, width: bmp.width, height: bmp.height, missingGlyphs, fontSize: size, truncated, scale: bmp.scale };
}
