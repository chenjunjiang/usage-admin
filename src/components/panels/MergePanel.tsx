// 合并面板（D2 两段式）：输入源「本条记录 / 当前视图」+ 可勾选文件清单
// 单记录=扁平列表+↑↓手排；视图=按记录分组、默认全选、按行序、禁手排、顶部汇总条、≤50 文件
// D3：视图模式写回目标 = 当前选中记录（无选中则禁写回、仅下载）
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Checkbox, Radio, Typography } from "@douyinfe/semi-ui";
import EmptyState from "../common/EmptyState";
import { collectViewPdfs, MAX_VIEW_FILES, type ViewGroup } from "../../lib/collectViewPdfs";
import { mergePdfs } from "../../lib/pdf/merge";
import { downloadFiles } from "../../lib/download";
import { formatSize } from "../common/AttachmentPicker";
import type { AttachmentMeta } from "../../lib/attachment/io";
import type { PanelProps } from "./types";

type Source = "record" | "view";

export default function MergePanel({ ctx, executor, registerTask, readBytes, writeFiles, outputFieldId }: PanelProps) {
  const { t } = useTranslation();
  const [source, setSource] = useState<Source>("record");
  // 单记录模式：有序 token 列表（↑↓ 手排）
  const [orderedTokens, setOrderedTokens] = useState<string[]>([]);
  // 视图模式
  const [groups, setGroups] = useState<ViewGroup[]>([]);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [truncated, setTruncated] = useState(false);
  const [scanning, setScanning] = useState<number | null>(null);

  // 单记录模式：同步 pdfList 顺序
  useEffect(() => {
    setOrderedTokens(ctx.pdfList.map((m) => m.token));
  }, [ctx.pdfList]);

  // 视图模式：收集附件（D2/H1）
  useEffect(() => {
    if (source !== "view" || !ctx.table || !ctx.inputFieldId) return;
    let stale = false;
    setScanning(0);
    void (async () => {
      try {
        const fieldMetas = await ctx.table!.getFieldMetaList();
        const fieldName = fieldMetas.find((f) => f.id === ctx.inputFieldId)?.name ?? "";
        const res = await collectViewPdfs(ctx.table!, fieldName, MAX_VIEW_FILES, (n) => !stale && setScanning(n));
        if (stale) return;
        setGroups(res.groups);
        setTruncated(res.truncated);
        // 默认全选（D2）
        setChecked(new Set(res.groups.flatMap((g) => g.pdfs.map((p) => p.token))));
      } finally {
        if (!stale) setScanning(null);
      }
    })();
    return () => {
      stale = true;
    };
  }, [source, ctx.table, ctx.inputFieldId]);

  const recordMetas = useMemo(
    () => orderedTokens.map((tk) => ctx.pdfList.find((m) => m.token === tk)).filter((m): m is AttachmentMeta => !!m),
    [orderedTokens, ctx.pdfList],
  );
  const viewMetas = useMemo(
    () => groups.flatMap((g) => g.pdfs).filter((p) => checked.has(p.token)),
    [groups, checked],
  );
  const selectedMetas = source === "record" ? recordMetas : viewMetas;
  const totalSize = selectedMetas.reduce((s, m) => s + m.size, 0);
  const canExecute = selectedMetas.length >= 2;
  // D3：视图模式写回需要选中目标记录
  const writeBlocked = source === "view" && !ctx.recordId;

  useEffect(() => {
    registerTask({
      canExecute,
      disabledReason: !canExecute ? t("merge.pickAtLeast2") : writeBlocked ? t("ctx.noRecord") : undefined,
      write: () => run("write"),
      download: () => run("download"),
    });
    return () => registerTask(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canExecute, writeBlocked, selectedMetas.map((m) => m.token).join(","), outputFieldId]);

  const run = async (channel: "write" | "download") => {
    // 输入集快照（D10）
    const metas = selectedMetas;
    await executor.execute({
      fnName: "merge",
      read: async () => {
        await readBytes(metas);
      },
      process: async () => {
        const bytesMap = await readBytes(metas);
        const inputs = metas.map((m) => ({ name: m.name, bytes: bytesMap.get(m.token)! }));
        const merged = await mergePdfs(inputs);
        return [merged];
      },
      write: async (files) => {
        if (channel === "write" && outputFieldId && ctx.recordId) await writeFiles(files, outputFieldId);
        else await downloadFiles(files);
      },
    });
  };

  const move = (token: string, dir: -1 | 1) => {
    setOrderedTokens((prev) => {
      const i = prev.indexOf(token);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= prev.length) return prev;
      const next = [...prev];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  };

  if (!ctx.recordId && source === "record") return <EmptyState i18nText={t("empty.noRecord")} />;

  return (
    <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 12 }}>
      <div>
        <Typography.Text strong style={{ display: "block", marginBottom: 6 }}>{t("merge.source")}</Typography.Text>
        <Radio.Group type="button" value={source} onChange={(e) => setSource(e.target.value as Source)}>
          <Radio value="record">{t("merge.source.record")}</Radio>
          <Radio value="view">{t("merge.source.view")}</Radio>
        </Radio.Group>
      </div>

      {source === "record" && (
        <>
          {recordMetas.length === 0 && !ctx.loading && <EmptyState i18nText={t("empty.noPdf")} />}
          {recordMetas.map((m, i) => (
            <div key={m.token} style={{ display: "flex", alignItems: "center", gap: 8, border: "1px solid var(--semi-color-border)", borderRadius: 6, padding: "8px 10px" }}>
              <span style={{ width: 18, height: 18, borderRadius: "50%", background: "var(--semi-color-primary-light-default)", color: "var(--semi-color-primary)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700 }}>
                {i + 1}
              </span>
              <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={m.name}>{m.name}</span>
              <span style={{ color: "var(--semi-color-text-2)", fontSize: 12 }}>{formatSize(m.size)}</span>
              <Button size="small" type="tertiary" onClick={() => move(m.token, -1)} disabled={i === 0} aria-label="up">↑</Button>
              <Button size="small" type="tertiary" onClick={() => move(m.token, 1)} disabled={i === recordMetas.length - 1} aria-label="down">↓</Button>
            </div>
          ))}
        </>
      )}

      {source === "view" && (
        <>
          {scanning !== null && <Typography.Text size="small" type="secondary">{t("merge.scanning", { n: scanning })}</Typography.Text>}
          {truncated && <Typography.Text size="small" type="warning">{t("merge.limit")}</Typography.Text>}
          {groups.map((g) => (
            <div key={g.recordId}>
              <Typography.Text strong size="small" style={{ display: "block", margin: "8px 0 4px" }}>{g.header}</Typography.Text>
              {g.pdfs.map((p) => (
                <Checkbox
                  key={p.token}
                  checked={checked.has(p.token)}
                  onChange={(e) =>
                    setChecked((prev) => {
                      const next = new Set(prev);
                      if (e.target.checked) next.add(p.token);
                      else next.delete(p.token);
                      return next;
                    })
                  }
                  style={{ display: "flex", margin: "4px 0" }}
                >
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={p.name}>
                    {p.name}（{formatSize(p.size)}）
                  </span>
                </Checkbox>
              ))}
            </div>
          ))}
        </>
      )}

      {selectedMetas.length > 0 && (
        <Typography.Text size="small" type={canExecute ? "success" : "warning"}>
          {t("merge.summary", { files: selectedMetas.length, size: formatSize(totalSize) })}
          {canExecute ? ` · ${t("merge.orderHint")}` : ` · ${t("merge.pickAtLeast2")}`}
        </Typography.Text>
      )}
    </div>
  );
}
