import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import ResultBar from "../../src/components/common/ResultBar";
import ProgressBar from "../../src/components/common/ProgressBar";
import EmptyState from "../../src/components/common/EmptyState";

describe("ResultBar（D7 持久结果条）", () => {
  it("成功态：显示成功文案 + 再下载一份", () => {
    render(
      <ResultBar
        result={{ ok: true, message: "" }}
        successText="✓ 12 个文件已写入「处理结果」字段"
        onDownloadAgain={vi.fn()}
        onClose={vi.fn()}
      />,
    );
    expect(screen.getByText("✓ 12 个文件已写入「处理结果」字段")).toBeInTheDocument();
    expect(screen.getByText("再下载一份")).toBeInTheDocument();
  });

  it("失败态：显示指名错误", () => {
    render(<ResultBar result={{ ok: false, message: "资质证明.pdf: 文件已加密" }} onClose={vi.fn()} />);
    expect(screen.getByText(/资质证明\.pdf/)).toBeInTheDocument();
  });

  it("null 不渲染；关闭按钮触发 onClose", () => {
    const { container } = render(<ResultBar result={null} onClose={vi.fn()} />);
    expect(container.firstChild).toBeNull();
    const onClose = vi.fn();
    render(<ResultBar result={{ ok: true, message: "done" }} successText="done" onClose={onClose} />);
    fireEvent.click(screen.getByLabelText("close"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("ProgressBar（D6 进度）", () => {
  it("读取阶段显示读取文案", () => {
    render(<ProgressBar progress={{ stage: "reading", done: 0, total: 1 }} />);
    expect(screen.getByText("读取附件中…")).toBeInTheDocument();
  });

  it("逐页进度显示百分比（转图片/水印）", () => {
    render(
      <ProgressBar
        progress={{ stage: "processing", done: 0, total: 1 }}
        pageProgress={{ done: 87, total: 500 }}
      />,
    );
    expect(screen.getByText(/87\/500/)).toBeInTheDocument();
  });

  it("null 不渲染", () => {
    const { container } = render(<ProgressBar progress={null} />);
    expect(container.firstChild).toBeNull();
  });
});

describe("EmptyState（D11 空态）", () => {
  it("渲染引导文案", () => {
    render(<EmptyState i18nText="请在表格中选中一条记录" />);
    expect(screen.getByText("请在表格中选中一条记录")).toBeInTheDocument();
  });
});
