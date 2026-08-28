// 转图片面板：格式/清晰度/选页，>200 页提示仅前 N 页（E5），>20 页下载提示分批（E7）
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Input, Radio, Typography } from "@douyinfe/semi-ui";
import AttachmentPicker from "../common/AttachmentPicker";
import EmptyState from "../common/EmptyState";
import { parsePageRange } from "../../lib/pdf/pageRange";
import { pdfToImages, getPdfPageCount } from "../../lib/pdf/toImageRender";
import { shouldSuggestPartial, type ImageFormat, type ImageQuality } from "../../lib/pdf/toImage";
import { downloadFiles } from "../../lib/download";
import type { PanelProps } from "./types";

const ZIP_PAGE_LIMIT = 20; // E7：转图片超过 20 页建议写回而非下载 zip

export default function ToImagePanel({ ctx, executor, registerTask, setPageProgress, readBytes, writeFiles, outputFieldId }: PanelProps) {
  const { t } = useTranslation();
  const [format, setFormat] = useState<ImageFormat>("png");
  const [quality, setQuality] = useState<ImageQuality>("1x");
  const [pagesExpr, setPagesExpr] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);

  const meta = ctx.pdfList.find((m) => m.token === selected) ?? null;

  useEffect(() => {
    setPageCount(null);
    if (!meta) return;
    let stale = false;
    void (async () => {
      try {
        const bytes = (await readBytes([meta])).get(meta.token)!;
        const n = await getPdfPageCount(bytes);
        if (!stale) setPageCount(n);
      } catch {
        /* A3：预读失败不阻断 */
      }
    })();
    return () => {
      stale = true;
    };
  }, [meta?.token]); // eslint-disable-line react-hooks/exhaustive-deps

  const pages = useMemo(() => {
    if (pageCount === null) return null;
    if (!pagesExpr.trim()) return Array.from({ length: pageCount }, (_, i) => i + 1);
    try {
      return parsePageRange(pagesExpr, pageCount);
    } catch {
      return null;
    }
  }, [pagesExpr, pageCount]);

  const canExecute = !!meta && pages !== null && pages.length > 0;
  const suggestPartial = pageCount !== null && shouldSuggestPartial(pageCount) && !pagesExpr.trim();
  const downloadMany = pages !== null && pages.length > ZIP_PAGE_LIMIT;

  useEffect(() => {
    registerTask({
      canExecute,
      write: () => run("write"),
      download: () => run("download"),
    });
    return () => registerTask(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canExecute, meta?.token, format, quality, pagesExpr, outputFieldId]);

  const run = async (channel: "write" | "download") => {
    if (!meta || !pages) return;
    const baseName = meta.name.replace(/\.pdf$/i, "");
    await executor.execute({
      fnName: "toImage",
      read: async () => {
        await readBytes([meta]);
      },
      process: async () => {
        const bytes = (await readBytes([meta])).get(meta.token)!;
        return pdfToImages(bytes, baseName, pages, format, quality, (done, total) =>
          setPageProgress({ done, total }),
        );
      },
      write: async (files) => {
        setPageProgress(null);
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
        <Typography.Text strong style={{ display: "block", marginBottom: 6 }}>{t("img.format")}</Typography.Text>
        <Radio.Group type="button" value={format} onChange={(e) => setFormat(e.target.value as ImageFormat)}>
          <Radio value="png">{t("img.png")}</Radio>
          <Radio value="jpeg">{t("img.jpeg")}</Radio>
        </Radio.Group>
      </div>
      <div>
        <Typography.Text strong style={{ display: "block", marginBottom: 6 }}>{t("img.quality")}</Typography.Text>
        <Radio.Group type="button" value={quality} onChange={(e) => setQuality(e.target.value as ImageQuality)}>
          <Radio value="1x">{t("img.q1")}</Radio>
          <Radio value="2x">{t("img.q2")}</Radio>
        </Radio.Group>
      </div>
      <div>
        <Typography.Text strong style={{ display: "block", marginBottom: 6 }}>{t("img.pages")}</Typography.Text>
        <Input value={pagesExpr} onChange={setPagesExpr} placeholder={t("split.expr.placeholder")} />
        {pages !== null && (
          <Typography.Text size="small" type="secondary">{t("img.hint", { count: pages.length })}</Typography.Text>
        )}
        {suggestPartial && (
          <Typography.Text size="small" type="warning" style={{ display: "block" }}>
            {t("img.partialHint")}
          </Typography.Text>
        )}
        {downloadMany && (
          <Typography.Text size="small" type="warning" style={{ display: "block" }}>
            {t("img.zipLimit")}
          </Typography.Text>
        )}
      </div>
    </div>
  );
}
