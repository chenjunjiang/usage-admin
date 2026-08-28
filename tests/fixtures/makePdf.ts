// 测试用 PDF 字节生成器（真实 fixture，不落盘）
import { PDFDocument } from "pdf-lib";

/** 生成 n 页测试 PDF（每页标注页码文字），返回字节 */
export async function makePdf(pageCount: number): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 1; i <= pageCount; i++) {
    const page = doc.addPage([400, 300]);
    page.drawText(`Page ${i}`, { x: 50, y: 150, size: 24 });
  }
  return doc.save();
}

/** 生成截断损坏的 PDF 字节（load 必然失败） */
export async function makeCorruptedPdf(): Promise<Uint8Array> {
  const good = await makePdf(2);
  return good.slice(0, Math.floor(good.length / 2));
}
