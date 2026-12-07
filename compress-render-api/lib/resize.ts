// 面积均值降采样（area-average box filter，纯降采样，无放大分支——放大场景已被跳过规则排除）
// SPEC v2 锁定：
//  - premultiplied alpha 加权平均（防透明边缘光晕：直通 alpha 平均会让半透明边缘混入杂色）
//  - 目标宽高 = floor(原尺寸 × 缩放)，且 ≥1px；长边精确等于目标 edge
//  - 均匀图均值不变（数值断言见单测）

import { RgbaImage } from './decode';

/** 计算目标尺寸：长边等比缩至 edge，floor 且 ≥1 */
export function targetSize(width: number, height: number, edge: number): { width: number; height: number } {
  const scale = edge / Math.max(width, height);
  return { width: Math.max(1, Math.floor(width * scale)), height: Math.max(1, Math.floor(height * scale)) };
}

/**
 * area-average 降采样：目标每像素 = 源对应矩形盒的 premultiplied 加权平均
 * 仅用于缩小（target ≤ source）；调用方由判定矩阵保证
 */
export function resizeArea(img: RgbaImage, targetW: number, targetH: number): RgbaImage {
  if (targetW >= img.width && targetH >= img.height) return img; // 防御：无缩小不处理
  const out = new Uint8ClampedArray(targetW * targetH * 4);
  const xRatio = img.width / targetW;
  const yRatio = img.height / targetH;

  for (let ty = 0; ty < targetH; ty++) {
    // 源盒 y 范围 [sy0, sy1)
    const sy0 = Math.floor(ty * yRatio);
    const sy1 = Math.max(sy0 + 1, Math.floor((ty + 1) * yRatio));
    for (let tx = 0; tx < targetW; tx++) {
      const sx0 = Math.floor(tx * xRatio);
      const sx1 = Math.max(sx0 + 1, Math.floor((tx + 1) * xRatio));
      let aSum = 0, rSum = 0, gSum = 0, bSum = 0;
      // premultiplied 累加：r*a, g*a, b*a, a
      for (let sy = sy0; sy < sy1; sy++) {
        let si = (sy * img.width + sx0) * 4;
        for (let sx = sx0; sx < sx1; sx++, si += 4) {
          const a = img.rgba[si + 3];
          rSum += img.rgba[si] * a;
          gSum += img.rgba[si + 1] * a;
          bSum += img.rgba[si + 2] * a;
          aSum += a;
        }
      }
      const di = (ty * targetW + tx) * 4;
      if (aSum === 0) {
        // 全透明盒：输出全透明（RGB 置 0，避免 clamp 后杂色）
        out[di] = 0; out[di + 1] = 0; out[di + 2] = 0; out[di + 3] = 0;
      } else {
        // 除回 alpha 还原 straight RGBA
        out[di] = rSum / aSum;
        out[di + 1] = gSum / aSum;
        out[di + 2] = bSum / aSum;
        out[di + 3] = aSum / ((sx1 - sx0) * (sy1 - sy0));
      }
    }
  }
  return { rgba: out, width: targetW, height: targetH, format: img.format };
}
