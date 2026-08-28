// 拆分面板：页码表达式 / 每 N 页 / 拆成单页（D1 选择器 + 即时校验提示）
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Input, InputNumber, Radio, Typography } from "@douyinfe/semi-ui";
import AttachmentPicker from "../common/AttachmentPicker";
import EmptyState from "../common/EmptyState";
import { parsePageRange, PageRangeError } from "../../lib/pdf/pageRange";
import { splitByPages, splitEveryN, splitToSinglePages } from "../../lib/pdf/split";
import { PDFDocument } from "pdf-lib";
import { downloadFiles } from "../../lib/download";
import type { PanelProps } from "./types";

type SplitMode = "expr" | "every" | "single";

export default function SplitPanel({ ctx, executor, registerTask, readBytes, writeFiles, outputFieldId }: PanelProps) {
  const { t } = useTranslation();
  const [mode, setMode] = useState<SplitMode>("expr");
  const [expr, setExpr] = useState("3,4,5-6");
  const [everyN, setEveryN] = useState(5);
  const [selected, setSelected] = useState<string | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);

  const meta = ctx.pdfList.find((m) => m.token === selected) ?? null;

  // 选中附件 -> 读页数（执行库 pdf-lib 判定，A3；大文件此处也要读一次用于表达式校验）
  useEffect(() => {
    setPageCount(null);
    if (!meta) return;
    let stale = false;
    void (async () => {
      try {
        const bytes = await readBytes([meta]);
        const doc = await PDFDocument.load(bytes.get(meta.token)!);
        if (!stale) setPageCount(doc.getPageCount());
      } catch {
        /* 预读失败不阻断（A3），pageCount 保持 null -> 显示 noPages 态 */
      }
    })();
    return () => {
      stale = true;
    };
  }, [meta?.token]); // eslint-disable-line react-hooks/exhaustive-deps

  // 表达式即时校验（D 原型行为）
  const exprState = useMemo(() => {
    if (mode !== "expr") return null;
    if (pageCount === null) return { kind: "noPages" as const };
    try {
      const pages = parsePageRange(expr, pageCount);
      return { kind: "ok" as const, pages };
    } catch (e) {
      return { kind: "err" as const, error: e as PageRangeError };
    }
  }, [mode, expr, pageCount]);

  const canExecute =
    !!meta &&
    (mode === "single" ||
      (mode === "every" && everyN >= 1) ||
      (mode === "expr" && exprState?.kind === "ok"));

  useEffect(() => {
    if (!meta) {
      registerTask(null);
      return;
    }
    registerTask({
      canExecute,
      disabledReason: !canExecute && mode === "expr" && exprState?.kind === "err"
        ? t(exprState.error.i18nKey, exprState.error.params as Record<string, string | number>)
        : undefined,
      write: () => run("write"),
      download: () => run("download"),
    });
    return () => registerTask(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meta?.token, canExecute, mode, expr, everyN, outputFieldId]);

  const run = async (channel: "write" | "download") => {
    if (!meta) return;
    const baseName = meta.name.replace(/\.pdf$/i, "");
    await executor.execute({
      fnName: "split",
      read: async () => {
        await readBytes([meta]); // 预热缓存
      },
      process: async () => {
        const bytes = (await readBytes([meta])).get(meta.token)!;
        if (mode === "expr") {
          const pages = parsePageRange(expr, (await PDFDocument.load(bytes)).getPageCount());
          return splitByPages(bytes, pages, baseName);
        }
        if (mode === "every") return splitEveryN(bytes, everyN, baseName);
        return splitToSinglePages(bytes, baseName);
      },
      write: async (files) => {
        if (channel === "write" && outputFieldId) await writeFiles(files, outputFieldId);
        else await downloadFiles(files);
      },
    });
  };

  if (!ctx.recordId) return <EmptyState i18nText={t("empty.noRecord")} />;
  if (ctx.pdfList.length === 0 && !ctx.loading) return <EmptyState i18nText={t("empty.noPdf")} />;

  return (
    <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 12 }}>
      <div>
        <Typography.Text strong style={{ display: "block", marginBottom: 6 }}>{t("picker.label")}</Typography.Text>
        <AttachmentPicker pdfs={ctx.pdfList} selected={selected} onSelect={setSelected} loading={ctx.loading} />
      </div>

      <div>
        <Typography.Text strong style={{ display: "block", marginBottom: 6 }}>{t("split.mode")}</Typography.Text>
        <Radio.Group type="button" value={mode} onChange={(e) => setMode(e.target.value as SplitMode)}>
          <Radio value="expr">{t("split.mode.expr")}</Radio>
          <Radio value="every">{t("split.mode.every")}</Radio>
          <Radio value="single">{t("split.mode.single")}</Radio>
        </Radio.Group>
      </div>

      {mode === "expr" && (
        <div>
          <Typography.Text strong style={{ display: "block", marginBottom: 6 }}>{t("split.expr.label")}</Typography.Text>
          <Input value={expr} onChange={setExpr} placeholder={t("split.expr.placeholder")} />
          {exprState?.kind === "ok" && (
            <Typography.Text size="small" type="success">
              {t("split.expr.ok", { pages: exprState.pages.join(","), count: exprState.pages.length })}
            </Typography.Text>
          )}
          {exprState?.kind === "err" && (
            <Typography.Text size="small" type="danger">
              {t(exprState.error.i18nKey, exprState.error.params as Record<string, string | number>)}
            </Typography.Text>
          )}
          {exprState?.kind === "noPages" && (
            <Typography.Text size="small" type="warning">{t("empty.noPages")}</Typography.Text>
          )}
        </div>
      )}

      {mode === "every" && (
        <div>
          <Typography.Text strong style={{ display: "block", marginBottom: 6 }}>{t("split.every.label")}</Typography.Text>
          <InputNumber value={everyN} onChange={(v) => setEveryN(Number(v) || 1)} min={1} max={999} style={{ width: "100%" }} />
          {pageCount !== null && (
            <Typography.Text size="small" type="secondary">
              {t("split.every.hint", { total: pageCount, count: Math.ceil(pageCount / Math.max(1, everyN)) })}
            </Typography.Text>
          )}
        </div>
      )}
    </div>
  );
}
