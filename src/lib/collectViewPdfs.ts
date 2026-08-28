// 视图模式附件收集（D2）：遍历当前视图记录，提取输入字段的 PDF，按记录分组
// 上限 50 文件（D4）；分页拉取 + 扫描进度（H1）
import { ITable } from "@lark-base-open/js-sdk";
import type { AttachmentMeta } from "./attachment/io";

export interface ViewGroup {
  recordId: string;
  /** 组头：首字段值渲染文本（T2-6 规则） */
  header: string;
  pdfs: AttachmentMeta[];
}

export const MAX_VIEW_FILES = 50;

/** 首字段值 -> 字符串（T2-6 渲染规则：text/数值/array-of-{text}/JSON 兜底） */
export function renderFirstField(raw: unknown): string {
  if (raw == null) return "(空)";
  if (typeof raw === "string") return raw || "(空)";
  if (typeof raw === "number" || typeof raw === "boolean") return String(raw);
  if (Array.isArray(raw)) {
    const parts = raw.map((v) =>
      typeof v === "object" && v !== null && "text" in v
        ? String((v as { text: unknown }).text)
        : typeof v === "string"
          ? v
          : JSON.stringify(v),
    );
    return parts.join(", ") || "(空)";
  }
  return JSON.stringify(raw) ?? "(空)";
}

export interface CollectResult {
  groups: ViewGroup[];
  totalFiles: number;
  /** 达到 50 文件上限被截断 */
  truncated: boolean;
}

export async function collectViewPdfs(
  table: ITable,
  inputFieldName: string,
  maxFiles = MAX_VIEW_FILES,
  onScan?: (scanned: number) => void,
): Promise<CollectResult> {
  const fieldMetas = await table.getFieldMetaList();
  const firstFieldName = fieldMetas[0]?.name ?? "";
  const groups: ViewGroup[] = [];
  let totalFiles = 0;
  let truncated = false;
  let pageToken: string | undefined;
  let scanned = 0;

  do {
    const res = await table.getRecords({ pageSize: 100, pageToken });
    for (const rec of res.records) {
      scanned++;
      const fields = rec.fields as Record<string, unknown>;
      const raw = fields[inputFieldName];
      if (!Array.isArray(raw)) continue;
      const pdfs: AttachmentMeta[] = raw
        .filter((v): v is { name: string; size: number; token: string } =>
          typeof v === "object" && v !== null && /\.pdf$/i.test(String((v as { name?: unknown }).name ?? "")),
        )
        .map((v) => ({ name: v.name, size: v.size, token: v.token, recordId: rec.recordId }));
      if (pdfs.length > 0) {
        groups.push({ recordId: rec.recordId, header: renderFirstField(fields[firstFieldName]), pdfs });
        totalFiles += pdfs.length;
        if (totalFiles >= maxFiles) {
          truncated = true;
          break;
        }
      }
    }
    onScan?.(scanned);
    if (truncated) break;
    pageToken = res.hasMore ? res.pageToken : undefined;
  } while (pageToken);

  return { groups, totalFiles: Math.min(totalFiles, maxFiles), truncated };
}
