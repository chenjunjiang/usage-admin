import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import AttachmentPicker, { formatSize } from "../../src/components/common/AttachmentPicker";
import type { AttachmentMeta } from "../../src/lib/attachment/io";

const pdfs: AttachmentMeta[] = [
  { name: "供应商合同.pdf", size: 8 * 1024 * 1024, token: "t1", recordId: "r1" },
  { name: "补充协议.pdf", size: 500 * 1024, token: "t2", recordId: "r1" },
];

describe("AttachmentPicker（D1 附件选择器）", () => {
  it("渲染文件名与大小", () => {
    render(<AttachmentPicker pdfs={pdfs} selected="t1" onSelect={vi.fn()} />);
    expect(screen.getByText("供应商合同.pdf")).toBeInTheDocument();
    expect(screen.getByText(/8\.0MB/)).toBeInTheDocument();
    expect(screen.getByText("补充协议.pdf")).toBeInTheDocument();
  });

  it("空列表不渲染", () => {
    const { container } = render(<AttachmentPicker pdfs={[]} selected={null} onSelect={vi.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it("无选中时默认选中第一个（D1）", () => {
    const onSelect = vi.fn();
    render(<AttachmentPicker pdfs={pdfs} selected={null} onSelect={onSelect} />);
    expect(onSelect).toHaveBeenCalledWith("t1");
  });

  it("点击行触发 onSelect", () => {
    const onSelect = vi.fn();
    render(<AttachmentPicker pdfs={pdfs} selected="t1" onSelect={onSelect} />);
    fireEvent.click(screen.getByText("补充协议.pdf"));
    expect(onSelect).toHaveBeenCalledWith("t2");
  });

  it("formatSize：MB/KB 格式化", () => {
    expect(formatSize(8 * 1024 * 1024)).toBe("8.0MB");
    expect(formatSize(500 * 1024)).toBe("500KB");
  });
});
