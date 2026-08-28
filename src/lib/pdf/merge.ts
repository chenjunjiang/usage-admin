// PDF 合并（pdf-lib）
// 流水式 load -> copyPages -> 释放引用，峰值内存 ≤2.5x 输入（E5）
// fail-fast：单文件加载失败即整体失败并指名文件（spec 语义）
import { PDFDocument } from "pdf-lib";
import { splitFileName, sanitizeFileName } from "./naming";
import type { OutputFile } from "./split";

export class MergeError extends Error {
  constructor(
    public readonly fileName: string,
    public readonly reason: string,
  ) {
    super(`${fileName}: ${reason}`);
    this.name = "MergeError";
  }
}

export interface MergeInput {
  name: string;
  bytes: Uint8Array;
}

const YIELD_BATCH = 20;

/** 按输入顺序合并多份 PDF，输出 merged_{首文件名}.pdf */
export async function mergePdfs(inputs: MergeInput[]): Promise<OutputFile> {
  if (inputs.length === 0) {
    throw new MergeError("(empty)", "no input files");
  }
  const out = await PDFDocument.create();
  let processed = 0;
  for (const input of inputs) {
    let src: PDFDocument;
    try {
      // 加密/损坏 PDF 在此抛错 -> 指名失败（E12：加密判定以执行库为准）
      src = await PDFDocument.load(input.bytes);
    } catch (e) {
      throw new MergeError(input.name, e instanceof Error ? e.message : String(e));
    }
    const count = src.getPageCount();
    for (let i = 0; i < count; i += YIELD_BATCH) {
      const batch = Array.from({ length: Math.min(YIELD_BATCH, count - i) }, (_, k) => i + k);
      const copied = await out.copyPages(src, batch);
      for (const p of copied) out.addPage(p);
      processed += copied.length;
      if (i + YIELD_BATCH < count) await new Promise((r) => setTimeout(r, 0));
    }
    // 流水式：src 引用随循环迭代结束释放，不累积（E5）
  }
  const bytes = await out.save();
  const firstBase = sanitizeFileName(splitFileName(inputs[0].name).base);
  return { name: `merged_${firstBase}.pdf`, bytes };
}
