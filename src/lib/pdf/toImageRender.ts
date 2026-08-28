// 转图片渲染（浏览器侧）：pdf.js 逐页 render -> toBlob -> 释放 canvas（E5 内存预算）
import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { getScale, imageName, JPEG_QUALITY, type ImageFormat, type ImageQuality } from "./toImage";
import type { OutputFile } from "./split";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

/** 读取 PDF 页数（判定以执行库 pdf.js 为准，A3） */
export async function getPdfPageCount(srcBytes: Uint8Array): Promise<number> {
  // getDocument 会把 ArrayBuffer transfer 给 worker（原 buffer 被 detach）——必须传拷贝，
  // 否则调用方缓存的字节第二次使用即报 "ArrayBuffer is detached"（QA3 实测）
  const pdf = await pdfjs.getDocument({ data: srcBytes.slice() }).promise;
  const count = pdf.numPages;
  await pdf.destroy();
  return count;
}

/**
 * PDF 选页转图片
 * @param pages 1 起页码数组
 * @returns 每页一个图片文件
 */
export async function pdfToImages(
  srcBytes: Uint8Array,
  baseName: string,
  pages: number[],
  format: ImageFormat,
  quality: ImageQuality,
  onPageDone?: (done: number, total: number) => void,
): Promise<OutputFile[]> {
  // 同上：传拷贝防 detach（同一份字节可能重复转换或先预读页数再转换）
  const pdf = await pdfjs.getDocument({ data: srcBytes.slice() }).promise;
  const scale = getScale(quality);
  const results: OutputFile[] = [];
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  try {
    for (let i = 0; i < pages.length; i++) {
      const page = await pdf.getPage(pages[i]);
      const viewport = page.getViewport({ scale });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      // JPEG 不透底：先铺白底（spec）
      if (format === "jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      await page.render({ canvasContext: ctx, viewport }).promise;
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, format === "jpeg" ? "image/jpeg" : "image/png", JPEG_QUALITY),
      );
      if (!blob) throw new Error(`page ${pages[i]}: canvas.toBlob failed`);
      const bytes = new Uint8Array(await blob.arrayBuffer());
      results.push({ name: imageName(baseName, pages[i], format), bytes });
      // 释放位图内存（E5：500 页场景防 OOM）
      canvas.width = 0;
      canvas.height = 0;
      onPageDone?.(i + 1, pages.length);
      await new Promise((r) => setTimeout(r, 0));
    }
  } finally {
    await pdf.destroy();
  }
  return results;
}
