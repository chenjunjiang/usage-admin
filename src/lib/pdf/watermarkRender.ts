// 水印渲染（浏览器侧）：canvas 绘制 -> PNG -> embedPng -> drawImage（PoC 验证方案）
// E11：canvas fillStyle 纯色不预写 alpha，透明度只在 drawImage 的 opacity
import { PDFDocument, degrees } from "pdf-lib";
import { layoutPositions, type WatermarkLayout } from "./watermark";
import type { OutputFile } from "./split";

export interface WatermarkParams {
  text: string;
  /** 纯色 hex，如 "#c80000"（不含 alpha） */
  color: string;
  /** 0-1 */
  opacity: number;
  /** 角度 0-90 */
  angle: number;
  layout: WatermarkLayout;
}

/** canvas 渲染水印文字为 PNG dataURL（字号自动适配 canvas 宽度） */
export function renderStampPng(text: string, color: string): { dataUrl: string; width: number; height: number } {
  const canvas = document.createElement("canvas");
  // 按文字长度定 canvas 尺寸（码点计数，E11）
  const charCount = [...text].length;
  const fontSize = 48;
  canvas.width = Math.max(200, charCount * fontSize + 40);
  canvas.height = fontSize * 2 + 20;
  const ctx = canvas.getContext("2d")!;
  ctx.font = `bold ${fontSize}px sans-serif`;
  ctx.fillStyle = color; // 纯色，不预写 alpha（E11：透明度由 drawImage opacity 统一控制）
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, canvas.width / 2, canvas.height / 2);
  return { dataUrl: canvas.toDataURL("image/png"), width: canvas.width, height: canvas.height };
}

/** 给 PDF 全页加水印（每 20 页让出主线程，E4） */
export async function watermarkPdf(
  srcBytes: Uint8Array,
  baseName: string,
  params: WatermarkParams,
  onPageDone?: (done: number, total: number) => void,
): Promise<OutputFile> {
  const doc = await PDFDocument.load(srcBytes);
  const stamp = renderStampPng(params.text, params.color);
  const img = await doc.embedPng(stamp.dataUrl);
  const pages = doc.getPages();
  // 水印图按页宽 60% 缩放，保持比例
  const total = pages.length;
  for (let i = 0; i < total; i++) {
    const page = pages[i];
    const { width: pw, height: ph } = page.getSize();
    const stampW = pw * 0.6;
    const stampH = (stamp.height / stamp.width) * stampW;
    const positions = layoutPositions(params.layout, pw, ph, stampW, stampH);
    for (const pos of positions) {
      page.drawImage(img, {
        x: pos.x,
        y: pos.y,
        width: stampW,
        height: stampH,
        rotate: degrees(-params.angle),
        opacity: params.opacity,
      });
    }
    onPageDone?.(i + 1, total);
    if ((i + 1) % 20 === 0) await new Promise((r) => setTimeout(r, 0));
  }
  const bytes = await doc.save();
  const safe = baseName.replace(/[/\\:*?"<>|]/g, "_").normalize("NFC");
  return { name: `${safe}_watermarked.pdf`, bytes };
}
