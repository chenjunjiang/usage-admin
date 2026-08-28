import { describe, it, expect } from "vitest";

// 脚手架冒烟测试：验证 vitest + jsdom + canvas-mock 链路可用
describe("脚手架冒烟", () => {
  it("vitest 正常运行", () => {
    expect(1 + 1).toBe(2);
  });

  it("jsdom 环境可用", () => {
    const el = document.createElement("div");
    el.textContent = "PDF 工具箱";
    expect(el.textContent).toBe("PDF 工具箱");
  });

  it("canvas-mock 可用（getContext 不返回 null）", () => {
    const canvas = document.createElement("canvas");
    expect(canvas.getContext("2d")).not.toBeNull();
  });
});
