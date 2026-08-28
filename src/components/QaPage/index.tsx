// T7 QA 全链路自驱动页（#/qa）
// ?seed=1：生成真实 PDF fixture 写入输入字段（保留已有附件，单调用含 IOpenAttachment + File）
// ?autorun=1：跑全链路 QA（生产代码路径：io 读 -> 引擎 -> writeBack -> getValue 验证）
// 结果镜像 localStorage pt-qa-results
import { useEffect, useState } from "react";
import { bitable, FieldType, IAttachmentField } from "@lark-base-open/js-sdk";
import { PDFDocument } from "pdf-lib";
import { readAllBytes, writeBack, MAX_CELL_ATTACHMENTS } from "../../lib/attachment/io";
import { splitByPages } from "../../lib/pdf/split";
import { mergePdfs, MergeError } from "../../lib/pdf/merge";
import { pdfToImages } from "../../lib/pdf/toImageRender";
import { watermarkPdf } from "../../lib/pdf/watermarkRender";

interface LogLine {
  tag: "info" | "ok" | "fail";
  text: string;
}

/** 生成 n 页真实 PDF（每页带页码文字，可正常预览） */
async function makeRealPdf(pages: number, title: string): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let i = 1; i <= pages; i++) {
    const p = doc.addPage([400, 300]);
    p.drawText(`${title} - Page ${i}`, { x: 50, y: 150, size: 24 });
  }
  return doc.save();
}

async function makeCorrupted(): Promise<Uint8Array> {
  const good = await makeRealPdf(2, "corrupted");
  return good.slice(0, Math.floor(good.length / 2));
}

export default function QaPage() {
  const [logs, setLogs] = useState<LogLine[]>([]);
  const log = (tag: LogLine["tag"], text: string) =>
    setLogs((prev) => {
      const next = [...prev, { tag, text }];
      try {
        localStorage.setItem("pt-qa-results", JSON.stringify(next));
      } catch { /* ignore */ }
      return next;
    });

  const setup = async () => {
    const table = await bitable.base.getActiveTable();
    const metas = await table.getFieldMetaListByType(FieldType.Attachment);
    const inputField = await table.getField<IAttachmentField>(metas[0].id);
    const outputField = await table.getField<IAttachmentField>(metas[metas.length - 1].id);
    const views = await table.getViewMetaList();
    const view = await table.getViewById(views[0].id);
    const recordIds = (await view.getVisibleRecordIdList()).filter((x): x is string => !!x);
    return { table, inputField, outputField, recordIds };
  };

  // seed：fixture 写入 row2/3/4 空单元格（纯 File 写入，混合 IOpenAttachment+File 会丢文件已实测）
  const seed = async () => {
    const { inputField, recordIds } = await setup();
    const [, r2, r3, r4] = recordIds;
    const aBytes = await makeRealPdf(3, "QA-A");
    const bBytes = await makeRealPdf(4, "QA-B");
    const corrupted = await makeCorrupted();
    const cBytes = await makeRealPdf(2, "QA-C");
    const dBytes = await makeRealPdf(2, "QA-D");
    await inputField.setValue(r2, [
      new File([aBytes.buffer as ArrayBuffer], "qa-a-3p.pdf", { type: "application/pdf" }),
      new File([bBytes.buffer as ArrayBuffer], "qa-b-4p.pdf", { type: "application/pdf" }),
      new File([corrupted.buffer as ArrayBuffer], "qa-corrupted.pdf", { type: "application/pdf" }),
    ]);
    await inputField.setValue(r3, [new File([cBytes.buffer as ArrayBuffer], "qa-c-2p.pdf", { type: "application/pdf" })]);
    await inputField.setValue(r4, [new File([dBytes.buffer as ArrayBuffer], "qa-d-2p.pdf", { type: "application/pdf" })]);
    const after = (await inputField.getValue(r2)) ?? [];
    log("ok", `seed 完成：row2 附件 ${after.length} 个 [${after.map((v) => v.name).join(",")}]；row3/row4 各 1 个`);
  };

  const autorun = async () => {
    const { inputField, outputField, recordIds } = await setup();
    const [, r1, r2, r3] = recordIds; // fixture 在 row2/3/4
    const guard = async (name: string, fn: () => Promise<void>) => {
      try {
        await fn();
      } catch (e) {
        log("fail", `${name} 异常：${e instanceof Error ? e.message : String(e)}`);
      }
    };

    // QA1 拆分：qa-a-3p 按页码 [2,3] -> 1 个 2 页输出
    {
      const vals = (await inputField.getValue(r1)) ?? [];
      const a = vals.find((v) => v.name === "qa-a-3p.pdf");
      if (!a) return log("fail", "QA1 缺 fixture qa-a-3p.pdf，请先 ?seed=1");
      const bytesMap = await readAllBytes(inputField, [{ name: a.name, size: a.size, token: a.token, recordId: r1 }]);
      const out = await splitByPages(bytesMap.get(a.token)!, [2, 3], "qa-a-3p");
      const check = await PDFDocument.load(out[0].bytes);
      if (check.getPageCount() !== 2) return log("fail", `QA1 输出页数=${check.getPageCount()}，期望 2`);
      if (out[0].name !== "qa-a-3p_p2-3.pdf") return log("fail", `QA1 命名=${out[0].name}`);
      await writeBack(outputField, r1, [new File([out[0].bytes.buffer as ArrayBuffer], out[0].name, { type: "application/pdf" })]);
      const wb = (await outputField.getValue(r1)) ?? [];
      log(wb.some((v) => v.name === "qa-a-3p_p2-3.pdf") ? "ok" : "fail", `QA1 拆分按页码 [2,3] -> 2 页输出并写回成功（输出字段 ${wb.length} 个）`);
    }

    // QA2 合并：qa-a(3) + qa-b(4) = 7 页
    {
      const vals = (await inputField.getValue(r1)) ?? [];
      const targets = vals.filter((v) => ["qa-a-3p.pdf", "qa-b-4p.pdf"].includes(v.name));
      const bytesMap = await readAllBytes(inputField, targets.map((v) => ({ name: v.name, size: v.size, token: v.token, recordId: r1 })));
      const merged = await mergePdfs(targets.map((v) => ({ name: v.name, bytes: bytesMap.get(v.token)! })));
      const check = await PDFDocument.load(merged.bytes);
      if (check.getPageCount() !== 7) return log("fail", `QA2 合并页数=${check.getPageCount()}，期望 7`);
      if (merged.name !== "merged_qa-a-3p.pdf") return log("fail", `QA2 命名=${merged.name}`);
      log("ok", "QA2 合并 3+4=7 页 ✓ 命名 merged_qa-a-3p.pdf ✓");
    }

    // QA3 转图片：qa-c 第 1 页 PNG 1x + 2x（宽度比 1:2）
    await guard("QA3", async () => {
      const vals = (await inputField.getValue(r2)) ?? [];
      const c = vals.find((v) => v.name === "qa-c-2p.pdf");
      if (!c) return log("fail", "QA3 缺 fixture qa-c-2p.pdf");
      const bytesMap = await readAllBytes(inputField, [{ name: c.name, size: c.size, token: c.token, recordId: r2 }]);
      const [png1x] = await pdfToImages(bytesMap.get(c.token)!, "qa-c-2p", [1], "png", "1x");
      const [png2x] = await pdfToImages(bytesMap.get(c.token)!, "qa-c-2p", [1], "png", "2x");
      const isPng = png1x.bytes[0] === 0x89 && png1x.bytes[1] === 0x50;
      // 位图宽度比：PNG 文件尺寸与 scale 正相关（1x~1.5 vs 2x~3.0），字节数 2x 应显著大于 1x
      const ratio = png2x.bytes.length / png1x.bytes.length;
      log(isPng && ratio > 1.5 ? "ok" : "fail", `QA3 转图片 PNG magic=${isPng} 2x/1x 字节比=${ratio.toFixed(2)}（应>1.5）命名=${png1x.name}`);
    });

    // QA4 水印：中文平铺，输出页数不变且可解析
    await guard("QA4", async () => {
      const vals = (await inputField.getValue(r1)) ?? [];
      const a = vals.find((v) => v.name === "qa-a-3p.pdf")!;
      const bytesMap = await readAllBytes(inputField, [{ name: a.name, size: a.size, token: a.token, recordId: r1 }]);
      const out = await watermarkPdf(bytesMap.get(a.token)!, "qa-a-3p", {
        text: "内部资料 请勿外传",
        color: "#c80000",
        opacity: 0.5,
        angle: 30,
        layout: "tile",
      });
      const check = await PDFDocument.load(out.bytes);
      log(check.getPageCount() === 3 && out.bytes.length > bytesMap.get(a.token)!.length ? "ok" : "fail",
        `QA4 中文水印输出 3 页可解析 ✓ 体积增大（水印图层已写入）命名=${out.name}`);
    });

    // QA5 写回替换语义：写 X 再写 Y，只剩 Y（生产 writeBack 路径）
    await guard("QA5", async () => {
      await writeBack(outputField, r1, [new File([new Uint8Array(10)], "qa-x.pdf", { type: "application/pdf" })]);
      await writeBack(outputField, r1, [new File([new Uint8Array(10)], "qa-y.pdf", { type: "application/pdf" })]);
      const vals = (await outputField.getValue(r1)) ?? [];
      const names = vals.map((v) => v.name).join(",");
      log(names === "qa-y.pdf" ? "ok" : "fail", `QA5 写回替换语义验证：最终 [${names}]（应只有 qa-y.pdf）`);
    });

    // QA6 100 文件写回闸
    {
      const files = Array.from({ length: MAX_CELL_ATTACHMENTS + 1 }, (_, i) => new File([new Uint8Array(1)], `q${i}.pdf`));
      try {
        await writeBack(outputField, r1, files);
        log("fail", "QA6 101 文件写回未被闸住");
      } catch (e) {
        log((e as { i18nKey?: string }).i18nKey === "error.output.cellLimit" ? "ok" : "fail", "QA6 >100 文件写回被闸（error.output.cellLimit）✓");
      }
    }

    // QA7 损坏 PDF 指名报错
    await guard("QA7", async () => {
      const vals = (await inputField.getValue(r1)) ?? [];
      const bad = vals.find((v) => v.name === "qa-corrupted.pdf");
      const good = vals.find((v) => v.name === "qa-a-3p.pdf");
      if (!bad || !good) return log("fail", "QA7 缺 fixture");
      const bytesMap = await readAllBytes(inputField, [bad, good].map((v) => ({ name: v.name, size: v.size, token: v.token, recordId: r1 })));
      try {
        await mergePdfs([
          { name: good.name, bytes: bytesMap.get(good.token)! },
          { name: bad.name, bytes: bytesMap.get(bad.token)! },
        ]);
        log("fail", "QA7 损坏文件未触发报错");
      } catch (e) {
        log(e instanceof MergeError && e.fileName === "qa-corrupted.pdf" ? "ok" : "fail",
          `QA7 损坏文件指名报错：${e instanceof Error ? e.message : String(e)}`);
      }
    });

    log("ok", "QA 全链路完成（7 项）");
  };

  useEffect(() => {
    localStorage.removeItem("pt-qa-results");
    if (location.hash.includes("showcase=1")) {
      // 展示模式：四件套真实输出一次写回（供用户肉眼预览验收）
      void (async () => {
        const { inputField, outputField, recordIds } = await setup();
        const [, r1] = recordIds;
        const vals = (await inputField.getValue(r1)) ?? [];
        const a = vals.find((v) => v.name === "qa-a-3p.pdf");
        const b = vals.find((v) => v.name === "qa-b-4p.pdf");
        if (!a || !b) return log("fail", "showcase：缺 fixture，先 ?seed=1");
        const bytesMap = await readAllBytes(inputField, [a, b].map((v) => ({ name: v.name, size: v.size, token: v.token, recordId: r1 })));
        const aBytes = bytesMap.get(a.token)!;
        const bBytes = bytesMap.get(b.token)!;
        // 真实输出：拆分 + 合并 + 水印 + 转图片各 1 份
        const [splitOut] = await splitByPages(aBytes, [2, 3], "qa-a-3p");
        const merged = await mergePdfs([
          { name: a.name, bytes: aBytes },
          { name: b.name, bytes: bBytes },
        ]);
        const wm = await watermarkPdf(aBytes, "qa-a-3p", { text: "内部资料 请勿外传", color: "#c80000", opacity: 0.5, angle: 30, layout: "tile" });
        const [png] = await pdfToImages(aBytes, "qa-a-3p", [1], "png", "1x");
        const files = [
          new File([splitOut.bytes.buffer as ArrayBuffer], splitOut.name, { type: "application/pdf" }),
          new File([merged.bytes.buffer as ArrayBuffer], merged.name, { type: "application/pdf" }),
          new File([wm.bytes.buffer as ArrayBuffer], wm.name, { type: "application/pdf" }),
          new File([png.bytes.buffer as ArrayBuffer], png.name, { type: "image/png" }),
        ];
        await writeBack(outputField, r1, files);
        const wb = (await outputField.getValue(r1)) ?? [];
        log("ok", `showcase：4 份真实输出已写回 [${wb.map((v) => v.name).join(", ")}]，请在表格里点开预览验收`);
      })();
    }
    else if (location.hash.includes("diag=1")) {
      void (async () => {
        const { inputField, recordIds } = await setup();
        const r2 = recordIds[1];
        const bytes = await makeRealPdf(1, "DIAG");
        try {
          await inputField.setValue(r2, [new File([bytes.buffer as ArrayBuffer], "diag-1p.pdf", { type: "application/pdf" })]);
          log("info", "diag setValue resolved");
        } catch (e) {
          log("fail", `diag setValue threw: ${e instanceof Error ? e.message : String(e)}`);
          return;
        }
        for (const wait of [2, 5, 10]) {
          await new Promise((r) => setTimeout(r, wait * 1000));
          const vals = (await inputField.getValue(r2)) ?? [];
          log("info", `diag 等 ${wait}s 后 row2: ${vals.length} 个 [${vals.map((v) => v.name).join(",")}]`);
          if (vals.length > 0) return;
        }
        log("fail", "diag：setValue resolved 但 17s 内文件未出现——写入未持久化");
      })();
    }
    else if (location.hash.includes("check=1")) {
      void (async () => {
        const { inputField, outputField, recordIds } = await setup();
        for (const [i, rid] of recordIds.entries()) {
          const vals = (await inputField.getValue(rid)) ?? [];
          log("info", `check row${i + 1} 附件 ${vals.length} 个: [${vals.map((v) => v.name).join(",")}]`);
        }
        const out = (await outputField.getValue(recordIds[0])) ?? [];
        log("info", `check 输出字段 row1: ${out.length} 个 [${out.map((v) => v.name).join(",")}]`);
      })();
    }
    else if (location.hash.includes("seed=1")) void seed();
    else if (location.hash.includes("autorun=1")) void autorun();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main style={{ padding: 12, fontSize: 12, fontFamily: "monospace" }}>
      <h4>T7 QA 全链路</h4>
      {logs.map((l, i) => (
        <div key={i} style={{ color: l.tag === "fail" ? "#f54a45" : l.tag === "ok" ? "#34c724" : "#646a73" }}>
          [{l.tag}] {l.text}
        </div>
      ))}
    </main>
  );
}
