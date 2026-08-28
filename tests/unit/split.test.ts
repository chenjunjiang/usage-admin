import { describe, it, expect } from "vitest";
import { PDFDocument } from "pdf-lib";
import { splitByPages, splitEveryN, splitToSinglePages } from "../../src/lib/pdf/split";
import { makePdf } from "../fixtures/makePdf";

describe("split", () => {
  it("按页码提取：[2,3] -> 1 个文件 2 页", async () => {
    const src = await makePdf(4);
    const out = await splitByPages(src, [2, 3], "合同");
    expect(out).toHaveLength(1);
    expect(out[0].name).toBe("合同_p2-3.pdf");
    const doc = await PDFDocument.load(out[0].bytes);
    expect(doc.getPageCount()).toBe(2);
  });

  it("按页码提取：重复页 [2,2] -> 输出 2 页", async () => {
    const src = await makePdf(4);
    const out = await splitByPages(src, [2, 2], "合同");
    const doc = await PDFDocument.load(out[0].bytes);
    expect(doc.getPageCount()).toBe(2);
  });

  it("每 N 页：4 页按 3 拆 -> 2 个文件（3+1）", async () => {
    const src = await makePdf(4);
    const out = await splitEveryN(src, 3, "合同");
    expect(out).toHaveLength(2);
    expect(out[0].name).toBe("合同_p1-3.pdf");
    expect(out[1].name).toBe("合同_p4.pdf");
    expect((await PDFDocument.load(out[0].bytes)).getPageCount()).toBe(3);
    expect((await PDFDocument.load(out[1].bytes)).getPageCount()).toBe(1);
  });

  it("拆成单页：3 页 -> 3 个文件各 1 页", async () => {
    const src = await makePdf(3);
    const out = await splitToSinglePages(src, "合同");
    expect(out).toHaveLength(3);
    expect(out.map((f) => f.name)).toEqual(["合同_p1.pdf", "合同_p2.pdf", "合同_p3.pdf"]);
    for (const f of out) {
      expect((await PDFDocument.load(f.bytes)).getPageCount()).toBe(1);
    }
  });
});
