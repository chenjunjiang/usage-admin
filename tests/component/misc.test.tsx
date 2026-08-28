import { describe, it, expect } from "vitest";
import { renderFirstField } from "../../src/lib/collectViewPdfs";
import { recordTask, loadStats, exportDiagnostics } from "../../src/lib/stats";
import zh from "../../src/locales/zh.json";
import en from "../../src/locales/en.json";
import jp from "../../src/locales/jp.json";

describe("renderFirstField（T2-6 首字段渲染规则）", () => {
  it("字符串/数值/布尔", () => {
    expect(renderFirstField("供应商A")).toBe("供应商A");
    expect(renderFirstField(42)).toBe("42");
    expect(renderFirstField(true)).toBe("true");
  });

  it("null/空字符串 -> (空)", () => {
    expect(renderFirstField(null)).toBe("(空)");
    expect(renderFirstField("")).toBe("(空)");
  });

  it("array-of-{text} 拼接（多维表格文本字段值形态）", () => {
    expect(renderFirstField([{ text: "合同" }, { text: "归档" }])).toBe("合同, 归档");
  });

  it("其他对象 JSON 兜底", () => {
    expect(renderFirstField({ foo: 1 })).toBe('{"foo":1}');
  });
});

describe("stats（本地功能计数）", () => {
  it("recordTask 累计各功能 发起/成功/失败", () => {
    const store = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    } as Storage;
    recordTask("split", "started", fakeStorage);
    recordTask("split", "succeeded", fakeStorage);
    recordTask("split", "failed", fakeStorage);
    recordTask("merge", "started", fakeStorage);
    const stats = loadStats(fakeStorage);
    expect(stats.split).toEqual({ started: 1, succeeded: 1, failed: 1 });
    expect(stats.merge).toEqual({ started: 1, succeeded: 0, failed: 0 });
  });

  it("exportDiagnostics 含 stats 与 UA", () => {
    const store = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    } as Storage;
    recordTask("split", "started", fakeStorage);
    const json = JSON.parse(exportDiagnostics(fakeStorage));
    expect(json.stats.split.started).toBe(1);
    expect(json.userAgent).toBeTruthy();
  });
});

describe("i18n key parity（AC8）", () => {
  it("zh/en/jp key 集合完全一致", () => {
    const zhKeys = Object.keys(zh).sort();
    expect(Object.keys(en).sort()).toEqual(zhKeys);
    expect(Object.keys(jp).sort()).toEqual(zhKeys);
  });
});
