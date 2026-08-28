// PDF 拆分（pdf-lib）
// 三模式：按页码数组 / 每 N 页 / 拆成单页；多结果命名 {原名}_p{页码压缩}.pdf
import { PDFDocument } from "pdf-lib";
import { outputName } from "./naming";

export interface OutputFile {
  name: string;
  bytes: Uint8Array;
}

/** 每批处理页数：超过则让出 event loop，避免长时间冻结 UI（E4） */
const YIELD_BATCH = 20;

async function yieldLoop(): Promise<void> {
  await new Promise((r) => setTimeout(r, 0));
}

/** 按页码数组提取（pages 为 1 起，允许重复与乱序，保持输入顺序） */
export async function splitByPages(
  srcBytes: Uint8Array,
  pages: number[],
  baseName: string,
): Promise<OutputFile[]> {
  const src = await PDFDocument.load(srcBytes);
  const out = await PDFDocument.create();
  // copyPages 支持索引数组（0 起）；重复索引 = 重复页
  const indices = pages.map((p) => p - 1);
  // 分批拷贝，批间让出主线程（500 页场景 E4）
  for (let i = 0; i < indices.length; i += YIELD_BATCH) {
    const batch = indices.slice(i, i + YIELD_BATCH);
    const copied = await out.copyPages(src, batch);
    for (const p of copied) out.addPage(p);
    if (i + YIELD_BATCH < indices.length) await yieldLoop();
  }
  const bytes = await out.save();
  return [{ name: outputName(baseName, pages, "pdf"), bytes }];
}

/** 每 N 页一份（最后一份可能不足 N 页） */
export async function splitEveryN(
  srcBytes: Uint8Array,
  n: number,
  baseName: string,
): Promise<OutputFile[]> {
  const src = await PDFDocument.load(srcBytes);
  const total = src.getPageCount();
  const results: OutputFile[] = [];
  for (let start = 0; start < total; start += n) {
    const end = Math.min(start + n, total);
    const out = await PDFDocument.create();
    const copied = await out.copyPages(
      src,
      Array.from({ length: end - start }, (_, i) => start + i),
    );
    for (const p of copied) out.addPage(p);
    const bytes = await out.save();
    const pages = Array.from({ length: end - start }, (_, i) => start + i + 1);
    results.push({ name: outputName(baseName, pages, "pdf"), bytes });
    if (end < total) await yieldLoop();
  }
  return results;
}

/** 拆成单页（每页一个文件） */
export async function splitToSinglePages(
  srcBytes: Uint8Array,
  baseName: string,
): Promise<OutputFile[]> {
  const src = await PDFDocument.load(srcBytes);
  const total = src.getPageCount();
  const results: OutputFile[] = [];
  for (let i = 0; i < total; i++) {
    const out = await PDFDocument.create();
    const [copied] = await out.copyPages(src, [i]);
    out.addPage(copied);
    const bytes = await out.save();
    results.push({ name: outputName(baseName, [i + 1], "pdf"), bytes });
    if ((i + 1) % YIELD_BATCH === 0) await yieldLoop();
  }
  return results;
}
