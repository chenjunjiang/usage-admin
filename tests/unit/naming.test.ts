import { describe, it, expect } from "vitest";
import { sanitizeFileName, dedupeName, splitFileName, outputName } from "../../src/lib/pdf/naming";

describe("naming", () => {
  it("sanitize：非法字符 /\\:*?\"<>| 替换为 _", () => {
    expect(sanitizeFileName('a/b\\c:d*e?f"g<h>i|j.pdf')).toBe("a_b_c_d_e_f_g_h_i_j.pdf");
  });

  it("sanitize：Unicode NFC 规范化", () => {
    // NFD 形式的 é -> NFC
    expect(sanitizeFileName("café.pdf")).toBe("café.pdf".normalize("NFC"));
  });

  it("splitFileName：分离主名与扩展名", () => {
    expect(splitFileName("报价单.pdf")).toEqual({ base: "报价单", ext: ".pdf" });
    expect(splitFileName("archive.tar.gz")).toEqual({ base: "archive.tar", ext: ".gz" });
    expect(splitFileName("无扩展")).toEqual({ base: "无扩展", ext: "" });
  });

  it("dedupeName：输出集内重名追加 _2/_3", () => {
    expect(dedupeName("a.pdf", new Set())).toBe("a.pdf");
    expect(dedupeName("a.pdf", new Set(["a.pdf"]))).toBe("a_2.pdf");
    expect(dedupeName("a.pdf", new Set(["a.pdf", "a_2.pdf"]))).toBe("a_3.pdf");
  });

  it("outputName：页码列表压缩形式", () => {
    expect(outputName("合同", [3], "pdf")).toBe("合同_p3.pdf");
    expect(outputName("合同", [1, 2, 3, 4, 5], "pdf")).toBe("合同_p1-5.pdf");
    expect(outputName("合同", [3, 7], "pdf")).toBe("合同_p3,7.pdf");
    expect(outputName("合同", [1, 2, 3, 7, 8, 9], "pdf")).toBe("合同_p1-3,7-9.pdf");
    expect(outputName("报价单", [2], "png")).toBe("报价单_p2.png");
  });
});
