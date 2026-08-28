import { describe, it, expect, vi, beforeEach } from "vitest";
import { runTask, isTaskRunning, normalizeError } from "../../src/lib/task/runner";
import {
  filterPdfAttachments,
  validateAttachmentSize,
  validateAttachmentUrl,
  AttachmentIOError,
  MAX_FILE_BYTES,
} from "../../src/lib/attachment/io";

describe("runner（E3 编排层）", () => {
  beforeEach(() => {
    // 防止跨用例残留锁
    expect(isTaskRunning()).toBe(false);
  });

  it("成功路径：read->process->write 顺序执行并返回 value", async () => {
    const order: string[] = [];
    const result = await runTask("split", "0.1.0", {
      read: async () => { order.push("read"); },
      process: async () => { order.push("process"); return 42; },
      write: async () => { order.push("write"); },
    });
    expect(order).toEqual(["read", "process", "write"]);
    expect(result).toEqual({ ok: true, value: 42 });
  });

  it("原子性：process 失败则 write 不执行", async () => {
    const write = vi.fn();
    const result = await runTask("split", "0.1.0", {
      read: async () => {},
      process: async () => { throw new Error("boom"); },
      write,
    });
    expect(write).not.toHaveBeenCalled();
    expect(result.ok).toBe(false);
    expect(result.error?.i18nKey).toBe("error.unknown");
  });

  it("带 i18nKey 的错误原样透传（归一化不打碎）", async () => {
    const result = await runTask("merge", "0.1.0", {
      read: async () => { throw new AttachmentIOError("error.file.tooLarge", { name: "a.pdf" }); },
      process: async () => 1,
      write: async () => {},
    });
    expect(result.error?.i18nKey).toBe("error.file.tooLarge");
    expect(result.error?.params).toEqual({ name: "a.pdf" });
  });

  it("任务锁：执行期间第二个任务返回 busy", async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    const first = runTask("split", "0.1.0", {
      read: () => gate,
      process: async () => 1,
      write: async () => {},
    });
    // 等第一个任务进入 read
    await new Promise((r) => setTimeout(r, 10));
    const second = await runTask("merge", "0.1.0", {
      read: async () => {},
      process: async () => 2,
      write: async () => {},
    });
    expect(second.error?.i18nKey).toBe("error.task.busy");
    release();
    await first;
    expect(isTaskRunning()).toBe(false);
  });

  it("进度回调按阶段上报", async () => {
    const stages: string[] = [];
    await runTask("split", "0.1.0", {
      read: async () => {},
      process: async () => 1,
      write: async () => {},
    }, (p) => stages.push(p.stage));
    expect(stages).toEqual(["reading", "processing", "writing"]);
  });
});

describe("io 纯函数", () => {
  it("filterPdfAttachments：.pdf 后缀大小写不敏感，MIME 不参与判定", () => {
    const metas = filterPdfAttachments(
      [
        { name: "a.pdf", size: 1, token: "t1", type: "application/octet-stream", timeStamp: 0 },
        { name: "b.PDF", size: 2, token: "t2", type: "application/octet-stream", timeStamp: 0 },
        { name: "c.png", size: 3, token: "t3", type: "image/png", timeStamp: 0 },
      ],
      "rec1",
    );
    expect(metas.map((m) => m.token)).toEqual(["t1", "t2"]);
    expect(metas[0].recordId).toBe("rec1");
  });

  it("validateAttachmentSize：超 200MB 报 tooLarge", () => {
    expect(() =>
      validateAttachmentSize({ name: "big.pdf", size: MAX_FILE_BYTES + 1, token: "t", recordId: "r" }, 0),
    ).toThrowError(AttachmentIOError);
  });

  it("validateAttachmentSize：快照 size 与实际不一致报 modified（E11 并发修改防护）", () => {
    try {
      validateAttachmentSize({ name: "a.pdf", size: 100, token: "t", recordId: "r" }, 99);
      expect.unreachable();
    } catch (e) {
      expect((e as AttachmentIOError).i18nKey).toBe("error.file.modified");
    }
  });

  it("validateAttachmentUrl：非 https 拒绝（A4）", () => {
    expect(() => validateAttachmentUrl("http://evil.com/x")).toThrowError(AttachmentIOError);
    expect(() => validateAttachmentUrl("https://ok.com/x")).not.toThrow();
  });

  it("normalizeError：普通 Error 归一为 error.unknown 并带 message", () => {
    const e = normalizeError(new Error("x 故障"));
    expect(e.i18nKey).toBe("error.unknown");
    expect(e.params.message).toBe("x 故障");
  });
});

describe("writeBack 单元格附件数闸（T2-2 实测上限 100）", () => {
  it(">100 文件抛 error.output.cellLimit，不发起 setValue", async () => {
    const { writeBack, MAX_CELL_ATTACHMENTS } = await import("../../src/lib/attachment/io");
    const setValue = vi.fn();
    const field = { setValue } as never;
    const files = Array.from({ length: MAX_CELL_ATTACHMENTS + 1 }, (_, i) => new File([""], `f${i}.pdf`));
    try {
      await writeBack(field, "rec1", files);
      expect.unreachable();
    } catch (e) {
      expect((e as AttachmentIOError).i18nKey).toBe("error.output.cellLimit");
    }
    expect(setValue).not.toHaveBeenCalled();
  });

  it("≤100 文件正常写回（File[] 一次传入）", async () => {
    const { writeBack, MAX_CELL_ATTACHMENTS } = await import("../../src/lib/attachment/io");
    const setValue = vi.fn().mockResolvedValue(true);
    const field = { setValue } as never;
    const files = Array.from({ length: MAX_CELL_ATTACHMENTS }, (_, i) => new File([""], `f${i}.pdf`));
    await writeBack(field, "rec1", files);
    expect(setValue).toHaveBeenCalledWith("rec1", files);
  });
});
