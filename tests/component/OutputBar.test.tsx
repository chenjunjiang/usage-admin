import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import OutputBar from "../../src/components/common/OutputBar";

const fields = [
  { id: "fld_in", name: "附件", type: 0 },
  { id: "fld_out", name: "处理结果", type: 0 },
  { id: "fld_out2", name: "归档", type: 0 },
] as never[];

const base = {
  fields,
  excludeFieldId: "fld_in",
  outputFieldId: "fld_out",
  onOutputFieldChange: vi.fn(),
  canExecute: true,
  running: false,
  onWrite: vi.fn().mockResolvedValue(undefined),
  onDownload: vi.fn().mockResolvedValue(undefined),
  countExisting: vi.fn().mockResolvedValue(0),
};

describe("OutputBar（D9 覆盖确认）", () => {
  it("输出字段下拉排除输入字段", () => {
    render(<OutputBar {...base} />);
    const select = screen.getByRole("combobox");
    fireEvent.click(select);
    // 选项列表里不应出现输入字段「附件」；输出字段应可选
    expect(screen.queryByRole("option", { name: "附件" })).not.toBeInTheDocument();
    expect(screen.getAllByText("归档").length).toBeGreaterThan(0);
  });

  it("输出字段=输入字段：禁用写回并显示错误（AC6）", () => {
    render(<OutputBar {...base} outputFieldId="fld_in" />);
    expect(screen.getByText("输出字段不能与输入字段相同")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "写回表格" })).toBeDisabled();
  });

  it("输出字段为空：禁用写回并提示", () => {
    render(<OutputBar {...base} outputFieldId={null} />);
    expect(screen.getByRole("button", { name: "写回表格" })).toBeDisabled();
    // 占位符 + 原因提示两处同时出现
    expect(screen.getAllByText("请选择输出附件字段").length).toBe(2);
  });

  it("输出字段已有附件：先弹确认，确认后才写回", async () => {
    const onWrite = vi.fn().mockResolvedValue(undefined);
    render(<OutputBar {...base} onWrite={onWrite} countExisting={vi.fn().mockResolvedValue(3)} />);
    fireEvent.click(screen.getByText("写回表格"));
    // 弹窗出现（替换语义文案）
    expect(await screen.findByText(/现有 3 个附件将被移除/)).toBeInTheDocument();
    expect(onWrite).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole("button", { name: "确认写回" }));
    await waitFor(() => expect(onWrite).toHaveBeenCalledTimes(1));
  });

  it("「改为下载」逃生口：不写回，走下载", async () => {
    const onWrite = vi.fn();
    const onDownload = vi.fn().mockResolvedValue(undefined);
    render(<OutputBar {...base} onWrite={onWrite} onDownload={onDownload} countExisting={vi.fn().mockResolvedValue(2)} />);
    fireEvent.click(screen.getByText("写回表格"));
    fireEvent.click(await screen.findByRole("button", { name: "改为下载" }));
    await waitFor(() => expect(onDownload).toHaveBeenCalledTimes(1));
    expect(onWrite).not.toHaveBeenCalled();
  });

  it("输出字段无附件：直接写回不弹窗", async () => {
    const onWrite = vi.fn().mockResolvedValue(undefined);
    render(<OutputBar {...base} onWrite={onWrite} countExisting={vi.fn().mockResolvedValue(0)} />);
    fireEvent.click(screen.getByText("写回表格"));
    await waitFor(() => expect(onWrite).toHaveBeenCalledTimes(1));
    expect(screen.queryByRole("button", { name: "确认写回" })).not.toBeInTheDocument();
  });
});
