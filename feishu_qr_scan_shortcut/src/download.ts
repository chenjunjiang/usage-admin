// 附件下载（v5 无凭据版，2026-10-15）：仅走附件自带 tmp_url 签名直链（官方 faas.md
// 附件字段运行时形态自带 tmp_url，带签名可匿名 GET），不再声明授权、不再回退鉴权路径
// 防线顺序锁定（SPEC v1.4）：先状态、再体积、后收体
// 失败分类：oversize=可预期超限（⚠️ 提示）；noTmpUrl/http=系统级失败（FieldCode.Error）

/** 下载体积上限（SPEC 锁定）：10MB */
export const MAX_BYTES = 10 * 1024 * 1024;

/** 附件运行时形态：SDK d.ts 无 tmp_url（运行时扩展属性，feature-detect 使用） */
export interface AttachmentLike {
  attachmentToken?: string;
  tmp_url?: string;
  name?: string;
  size?: number;
  mimeType?: string;
}

export type DownloadResult =
  | { ok: true; buffer: Buffer; via: 'tmp_url' }
  | { ok: false; kind: 'oversize' }
  | { ok: false; kind: 'noTmpUrl' }
  | { ok: false; kind: 'http'; status: number | 'network' | 'truncated' };

interface FetchResponseLike {
  status: number;
  headers?: { get?(name: string): string | null };
  body?: { getReader?(): { read(): Promise<{ done: boolean; value?: Uint8Array }> } } | null;
  arrayBuffer?(): Promise<ArrayBuffer>;
  buffer?(): Promise<Buffer>;
}

type FetchLike = (url: string, init?: Record<string, unknown>) => Promise<FetchResponseLike>;

/** Content-Length 预检：>10MB 直接超限（不收 body）；缺失/非法返回 null 由收体后复核兜底 */
function contentLengthOf(res: FetchResponseLike): number | null {
  const v = res.headers && typeof res.headers.get === 'function' ? res.headers.get('content-length') : null;
  if (v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** 收体：可流式则累计 >10MB 立即中止；整取则收完复核 */
async function readBody(res: FetchResponseLike): Promise<Buffer | 'oversize' | 'nobody'> {
  const body = res.body;
  if (body && typeof body.getReader === 'function') {
    const reader = body.getReader();
    const chunks: Buffer[] = [];
    let total = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        total += value.byteLength;
        if (total > MAX_BYTES) return 'oversize'; // 流式硬上限：超限立即中止
        chunks.push(Buffer.from(value));
      }
    }
    return Buffer.concat(chunks);
  }
  if (typeof res.buffer === 'function') return res.buffer();
  if (typeof res.arrayBuffer === 'function') return Buffer.from(await res.arrayBuffer());
  return 'nobody';
}

/** 单路下载：状态 -> Content-Length -> 收体复核；无鉴权头（tmp_url 带签名，多余注入反而可能干扰） */
async function tryFetch(fetchFn: FetchLike, url: string): Promise<DownloadResult> {
  let res: FetchResponseLike;
  try {
    res = await fetchFn(url);
  } catch {
    return { ok: false, kind: 'http', status: 'network' };
  }
  // 1. 先状态：非 200 不收 body
  if (res.status !== 200) {
    return { ok: false, kind: 'http', status: res.status };
  }
  // 2. 再体积：Content-Length 预检
  const cl = contentLengthOf(res);
  if (cl !== null && cl > MAX_BYTES) return { ok: false, kind: 'oversize' };
  // 3. 后收体：流式中止或整取复核（覆盖无/虚假 Content-Length）
  const body = await readBody(res);
  if (body === 'oversize') return { ok: false, kind: 'oversize' };
  if (body === 'nobody') return { ok: false, kind: 'http', status: 'network' };
  if (body.length > MAX_BYTES) return { ok: false, kind: 'oversize' };
  // 4. 完整性复核（2026-10-20 生产 corrupt 根因修复）：平台网络层会出现
  //    「200 + 提前断流」——半截 PNG 魔数检查通过、解码报损坏。收到字节数
  //    少于 Content-Length 一律判截断（系统级失败），不得当作完整图片下发
  if (cl !== null && body.length < cl) return { ok: false, kind: 'http', status: 'truncated' };
  return { ok: true, buffer: body, via: 'tmp_url' };
}

/**
 * 下载附件字节（v5 无凭据）：
 * 1. attachment.size 元数据预检（>10MB 不下载）
 * 2. 仅走 tmp_url 签名直链；缺失 -> noTmpUrl（用户可重传附件修复），过期/非 200 -> http 失败
 */
export async function downloadAttachment(att: AttachmentLike, fetchFn: FetchLike): Promise<DownloadResult> {
  if (typeof att.size === 'number' && att.size > MAX_BYTES) {
    return { ok: false, kind: 'oversize' };
  }
  if (typeof att.tmp_url !== 'string' || !att.tmp_url) {
    return { ok: false, kind: 'noTmpUrl' };
  }
  return tryFetch(fetchFn, att.tmp_url);
}
