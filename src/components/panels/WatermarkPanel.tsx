// 水印面板：文字/透明度/角度/布局/色板（D1 选择器 + E11 码点校验）
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Input, Radio, Slider, Typography } from "@douyinfe/semi-ui";
import AttachmentPicker from "../common/AttachmentPicker";
import EmptyState from "../common/EmptyState";
import { validateWatermarkText, WatermarkError, type WatermarkLayout } from "../../lib/pdf/watermark";
import { watermarkPdf } from "../../lib/pdf/watermarkRender";
import { downloadFiles } from "../../lib/download";
import type { PanelProps } from "./types";

const COLORS = ["#c80000", "#3370ff", "#646a73", "#1f2329"] as const;

export default function WatermarkPanel({ ctx, executor, registerTask, setPageProgress, readBytes, writeFiles, outputFieldId }: PanelProps) {
  const { t } = useTranslation();
  const [text, setText] = useState("内部资料 请勿外传");
  const [opacity, setOpacity] = useState(50);
  const [angle, setAngle] = useState(30);
  const [layout, setLayout] = useState<WatermarkLayout>("tile");
  const [color, setColor] = useState<string>(COLORS[0]);
  const [selected, setSelected] = useState<string | null>(null);

  const meta = ctx.pdfList.find((m) => m.token === selected) ?? null;

  const textError = useMemo(() => {
    try {
      validateWatermarkText(text);
      return null;
    } catch (e) {
      return e as WatermarkError;
    }
  }, [text]);

  const canExecute = !!meta && !textError;

  useEffect(() => {
    registerTask({
      canExecute,
      disabledReason: textError ? t(textError.i18nKey, textError.params as Record<string, string | number>) : undefined,
      write: () => run("write"),
      download: () => run("download"),
    });
    return () => registerTask(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canExecute, meta?.token, text, opacity, angle, layout, color, outputFieldId]);

  const run = async (channel: "write" | "download") => {
    if (!meta) return;
    const baseName = meta.name.replace(/\.pdf$/i, "");
    await executor.execute({
      fnName: "watermark",
      read: async () => {
        await readBytes([meta]);
      },
      process: async () => {
        const bytes = (await readBytes([meta])).get(meta.token)!;
        const out = await watermarkPdf(
          bytes,
          baseName,
          { text: text.trim(), color, opacity: opacity / 100, angle, layout },
          (done, total) => setPageProgress({ done, total }),
        );
        return [out];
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
        <Typography.Text strong style={{ display: "block", marginBottom: 6 }}>{t("wm.text")}</Typography.Text>
        <Input value={text} onChange={setText} maxLength={60} showClear />
        {textError && (
          <Typography.Text size="small" type="danger">
            {t(textError.i18nKey, textError.params as Record<string, string | number>)}
          </Typography.Text>
        )}
      </div>
      <div>
        <Typography.Text strong style={{ display: "block", marginBottom: 6 }}>{t("wm.color")}</Typography.Text>
        <Radio.Group type="button" value={color} onChange={(e) => setColor(e.target.value as string)}>
          {COLORS.map((c) => (
            <Radio key={c} value={c}>
              <span style={{ display: "inline-block", width: 14, height: 14, borderRadius: 3, background: c, verticalAlign: "middle" }} />
            </Radio>
          ))}
        </Radio.Group>
      </div>
      <div>
        <Typography.Text strong style={{ display: "block", marginBottom: 6 }}>
          {t("wm.opacity")} <Typography.Text type="secondary">{opacity}%</Typography.Text>
        </Typography.Text>
        <Slider value={opacity} onChange={(v) => setOpacity(v as number)} min={10} max={100} />
      </div>
      <div>
        <Typography.Text strong style={{ display: "block", marginBottom: 6 }}>
          {t("wm.angle")} <Typography.Text type="secondary">{angle}°</Typography.Text>
        </Typography.Text>
        <Slider value={angle} onChange={(v) => setAngle(v as number)} min={0} max={90} />
      </div>
      <div>
        <Typography.Text strong style={{ display: "block", marginBottom: 6 }}>{t("wm.layout")}</Typography.Text>
        <Radio.Group type="button" value={layout} onChange={(e) => setLayout(e.target.value as WatermarkLayout)}>
          <Radio value="tile">{t("wm.tile")}</Radio>
          <Radio value="center">{t("wm.center")}</Radio>
          <Radio value="bottom">{t("wm.bottom")}</Radio>
        </Radio.Group>
      </div>
    </div>
  );
}
