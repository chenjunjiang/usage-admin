import { describe, it, expect } from "vitest";
import { PDFDocument } from "pdf-lib";
import { mergePdfs, MergeError } from "../../src/lib/pdf/merge";
import { makePdf, makeCorruptedPdf } from "../fixtures/makePdf";

describe("merge", () => {
  it("3 页 + 4 页 -> 7 页（AC3）", async () => {
    const [a, b] = await Promise.all([makePdf(3), makePdf(4)]);
    const out = await mergePdfs([
      { name: "报价单.pdf", bytes: a },
      { name: "方案.pdf", bytes: b },
    ]);
    expect(out.name).toBe("merged_报价单.pdf");
    const doc = await PDFDocument.load(out.bytes);
    expect(doc.getPageCount()).toBe(7);
  });

  it("fail-fast：损坏文件指名报错", async () => {
    const [good, bad] = await Promise.all([makePdf(2), makeCorruptedPdf()]);
    try {
      await mergePdfs([
        { name: "正常.pdf", bytes: good },
        { name: "资质证明.pdf", bytes: bad },
      ]);
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(MergeError);
      expect((e as MergeError).fileName).toBe("资质证明.pdf");
    }
  });

  it("单文件输入也可合并（边界）", async () => {
    const a = await makePdf(2);
    const out = await mergePdfs([{ name: "单份.pdf", bytes: a }]);
    expect((await PDFDocument.load(out.bytes)).getPageCount()).toBe(2);
  });
});
