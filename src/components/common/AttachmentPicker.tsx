// 附件选择器（D1）：垂直单选列表，默认选中第一个
// A2：>10MB 不自动预读页数（显示大小+提示）；≤10MB 预读页数（token 级缓存）
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Radio, Spin } from "@douyinfe/semi-ui";
import type { AttachmentMeta } from "../../lib/attachment/io";

const PRELOAD_LIMIT = 10 * 1024 * 1024; // 10MB（A2 阈值）

/** 页数预读缓存（token 级，防重复下载） */
const pageCountCache = new Map<string, number>();

export function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(1)}MB`;
  return `${Math.max(1, Math.round(bytes / 1024))}KB`;
}

interface Props {
  pdfs: AttachmentMeta[];
  selected: string | null;
  onSelect: (token: string) => void;
  /** 页数读取器（由调用方注入，浏览器侧实现） */
  readPageCount?: (meta: AttachmentMeta) => Promise<number>;
  loading?: boolean;
}

export default function AttachmentPicker({ pdfs, selected, onSelect, readPageCount, loading }: Props) {
  const { t } = useTranslation();
  const [pageCounts, setPageCounts] = useState<Map<string, number>>(new Map());
  const requested = useRef(new Set<string>());

  // 默认选中第一个（D1）
  useEffect(() => {
    if (!selected && pdfs.length > 0) onSelect(pdfs[0].token);
  }, [pdfs, selected, onSelect]);

  // ≤10MB 自动预读页数（A2）
  useEffect(() => {
    if (!readPageCount) return;
    for (const meta of pdfs) {
      if (meta.size > PRELOAD_LIMIT) continue;
      const cached = pageCountCache.get(meta.token);
      if (cached !== undefined) {
        setPageCounts((m) => (m.get(meta.token) === cached ? m : new Map(m).set(meta.token, cached)));
        continue;
      }
      if (requested.current.has(meta.token)) continue;
      requested.current.add(meta.token);
      void readPageCount(meta)
        .then((n) => {
          pageCountCache.set(meta.token, n);
          setPageCounts((m) => new Map(m).set(meta.token, n));
        })
        .catch(() => {
          /* 预读失败不阻断（A3：执行时指名报错） */
        });
    }
  }, [pdfs, readPageCount]);

  if (loading) return <Spin size="small" aria-label={t("picker.loading")} />;
  if (pdfs.length === 0) return null;

  return (
    <Radio.Group
      type="pureCard"
      direction="vertical"
      value={selected ?? undefined}
      onChange={(e) => onSelect(e.target.value as string)}
      style={{ width: "100%" }}
      aria-label={t("picker.label")}
    >
      {pdfs.map((meta) => {
        const pages = pageCounts.get(meta.token);
        const big = meta.size > PRELOAD_LIMIT;
        return (
          <Radio key={meta.token} value={meta.token} style={{ width: "100%" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 8, width: "100%" }}>
              <span style={{ color: "#f54a45", fontWeight: 700, fontSize: 11, border: "1px solid currentColor", borderRadius: 4, padding: "0 4px" }}>
                PDF
              </span>
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1 }} title={meta.name}>
                {meta.name}
              </span>
              <span style={{ color: "var(--semi-color-text-2)", fontSize: 12, flexShrink: 0 }}>
                {pages !== undefined ? `${pages} 页 · ` : ""}
                {formatSize(meta.size)}
                {big && pages === undefined ? `（${t("picker.sizeOnly")}）` : ""}
              </span>
            </span>
          </Radio>
        );
      })}
    </Radio.Group>
  );
}
