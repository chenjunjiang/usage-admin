// 附件读写层（@lark-base-open/js-sdk）
// 读：getValue -> 按需 getAttachmentUrls（10min 时效，fetch 前才取，E6）-> fetch -> ArrayBuffer
// 写：setValue(recordId, File | File[])（替换/追加语义待 T2 PoC 确认，集中在 writeBack 一处）
// 安全校验（A4）：https 校验、大小一致性校验、大小硬上限
import type { IAttachmentField, IOpenAttachment } from "@lark-base-open/js-sdk";

export class AttachmentIOError extends Error {
  constructor(
    public readonly i18nKey: string,
    public readonly params: Record<string, string | number> = {},
  ) {
    super(i18nKey);
    this.name = "AttachmentIOError";
  }
}

/** 单文件大小硬上限（200MB，spec 闸） */
export const MAX_FILE_BYTES = 200 * 1024 * 1024;
/** 单文件警告阈值（50MB） */
export const WARN_FILE_BYTES = 50 * 1024 * 1024;
/** 下载并发上限（E6） */
export const DOWNLOAD_CONCURRENCY = 4;
/** 单元格附件数上限（T2-2 实测：150 失败 code 25 / 100 成功，按 100 设计） */
export const MAX_CELL_ATTACHMENTS = 100;

export interface AttachmentMeta {
  name: string;
  size: number;
  token: string;
  recordId: string;
}

/** 从字段值提取 PDF 附件元数据（文件名后缀 .pdf 判定，大小写不敏感；MIME 不可靠不用） */
export function filterPdfAttachments(
  values: IOpenAttachment[],
  recordId: string,
): AttachmentMeta[] {
  return values
    .filter((v) => /\.pdf$/i.test(v.name))
    .map((v) => ({ name: v.name, size: v.size, token: v.token, recordId }));
}

/** 安全校验：大小上限与声明一致性（A4/E5 防并发修改） */
export function validateAttachmentSize(meta: AttachmentMeta, actualBytes: number): void {
  if (meta.size > MAX_FILE_BYTES) {
    throw new AttachmentIOError("error.file.tooLarge", { name: meta.name, max: MAX_FILE_BYTES });
  }
  // 快照 size 与实际字节不一致 = 附件在处理期间被修改（E11）
  if (meta.size !== actualBytes) {
    throw new AttachmentIOError("error.file.modified", { name: meta.name });
  }
}

/** 校验临时 URL 必须 https（A4） */
export function validateAttachmentUrl(url: string): void {
  if (!url.startsWith("https://")) {
    throw new AttachmentIOError("error.io.insecureUrl");
  }
}

/** 读取一个附件的字节：fetch 前才取临时 URL；失败重取一次（单文件级重试，E6） */
export async function readAttachmentBytes(
  field: IAttachmentField,
  meta: AttachmentMeta,
  fetchImpl: typeof fetch = fetch,
): Promise<Uint8Array> {
  const doFetch = async (): Promise<Uint8Array> => {
    const urls = await field.getAttachmentUrls(meta.recordId);
    // 按 token 匹配对应附件的 URL（getValue 与 getAttachmentUrls 的顺序映射不假设一致）
    const idx = await resolveUrlIndex(field, meta, urls);
    const url = urls[idx];
    if (!url) throw new AttachmentIOError("error.io.urlMissing", { name: meta.name });
    validateAttachmentUrl(url);
    const resp = await fetchImpl(url);
    if (!resp.ok) throw new AttachmentIOError("error.io.fetchFailed", { name: meta.name, status: resp.status });
    const buf = await resp.arrayBuffer();
    return new Uint8Array(buf);
  };

  try {
    const bytes = await doFetch();
    validateAttachmentSize(meta, bytes.byteLength);
    return bytes;
  } catch (e) {
    // URL 过期或网络失败 -> 重取一次；仍失败则终止任务（spec）
    if (e instanceof AttachmentIOError && e.i18nKey === "error.file.modified") throw e;
    const bytes = await doFetch();
    validateAttachmentSize(meta, bytes.byteLength);
    return bytes;
  }
}

/** 解析 token 对应的 URL 下标（SDK 未承诺顺序一致时按位置回退；T2 PoC 验证顺序语义后简化） */
async function resolveUrlIndex(
  field: IAttachmentField,
  meta: AttachmentMeta,
  urls: string[],
): Promise<number> {
  const values = await field.getValue(meta.recordId);
  const pdfs = values ?? [];
  const idx = pdfs.findIndex((v) => v.token === meta.token);
  // token 匹配失败时回退 0（单附件场景恒正确；多附件由 T2 PoC 验证顺序后收紧）
  return idx >= 0 && idx < urls.length ? idx : 0;
}

/** 并发受限地批量读取（E6：≤4 并发） */
export async function readAllBytes(
  field: IAttachmentField,
  metas: AttachmentMeta[],
  fetchImpl: typeof fetch = fetch,
): Promise<Map<string, Uint8Array>> {
  const results = new Map<string, Uint8Array>();
  let cursor = 0;
  const workers = Array.from({ length: Math.min(DOWNLOAD_CONCURRENCY, metas.length) }, async () => {
    while (cursor < metas.length) {
      const meta = metas[cursor++];
      results.set(meta.token, await readAttachmentBytes(field, meta, fetchImpl));
    }
  });
  await Promise.all(workers);
  return results;
}

/**
 * 写回附件字段（T2 PoC 已确认：setValue 为替换语义，File[] 一次写回多文件）
 * 闸：输出 >100 个文件时阻止写回（T2-2 实测上限），引导改用下载
 */
export async function writeBack(
  field: IAttachmentField,
  recordId: string,
  files: File[],
): Promise<void> {
  if (files.length === 0) return;
  if (files.length > MAX_CELL_ATTACHMENTS) {
    throw new AttachmentIOError("error.output.cellLimit", { count: files.length, max: MAX_CELL_ATTACHMENTS });
  }
  await field.setValue(recordId, files.length === 1 ? files[0] : files);
}
