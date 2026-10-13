// 附件下载（防线顺序锁定，SPEC v1.4：先状态、再体积、后收体）
// tmp_url（feature-detect，非 200/网络错误自动回退）-> medias/download（Auth 授权注入/本地调试手动头）
// 失败分类：oversize=可预期超限（⚠️ 提示）；http=系统级失败（FieldCode.Error）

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
  | { ok: true; buffer: Buffer; via: 'tmp_url' | 'token' }
  | { ok: false; kind: 'oversize' }
  | { ok: false; kind: 'http'; status: number | 'network'; stage: 'tmp_url' | 'token' };

interface FetchResponseLike {
  status: number;
  headers?: { get?(name: string): string | null };
  body?: { getReader?(): { read(): Promise<{ done: boolean; value?: Uint8Array }> } } | null;
  arrayBuffer?(): Promise<ArrayBuffer>;
  buffer?(): Promise<Buffer>;
}

type FetchLike = (url: string, init?: Record<string, unknown>, authorizationId?: string) => Promise<FetchResponseLike>;

/** 授权上下文（2026-10-13 凭据架构修复，与生成包同构）：
 *  生产 = 平台授权注入（authHeader 空、authorizationId 指向 addField 声明的授权 id）；
 *  本地调试 = config.local.json 手动头（authHeader 带 Bearer、authorizationId 置空） */
export interface Auth {
  authHeader: Record<string, string>;
  authorizationId?: string;
}

/** 无鉴权请求（tmp_url 带签名可直接 GET，不传授权 id 避免多余注入） */
export const NO_AUTH: Auth = { authHeader: {} };

/** Content-Length 预检：>10MB 直接超限（不收 body）；缺失/非法返回 null 由收体后复核兜底 */
function contentLengthOf(res: FetchResponseLike): number | null {
  const v = res.headers && typeof res.headers.get === 'function' ? res.headers.get('content-length') : null;
  if (v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/** 收体：可流式则累计 >10MB 立即中止；整取则收完复核（Task 0 门控生产流式能力） */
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

/** 单路下载：状态 -> Content-Length -> 收体复核；oversize 直返，http 由调用方决定回退或报错 */
async function tryFetch(fetchFn: FetchLike, url: string, auth: Auth, stage: 'tmp_url' | 'token'): Promise<DownloadResult> {
  let res: FetchResponseLike;
  try {
    res = await fetchFn(
      url,
      Object.keys(auth.authHeader).length ? { headers: { ...auth.authHeader } } : undefined,
      auth.authorizationId,
    );
  } catch {
    return { ok: false, kind: 'http', status: 'network', stage };
  }
  // 1. 先状态：非 200 不收 body
  if (res.status !== 200) {
    return { ok: false, kind: 'http', status: res.status, stage };
  }
  // 2. 再体积：Content-Length 预检
  const cl = contentLengthOf(res);
  if (cl !== null && cl > MAX_BYTES) return { ok: false, kind: 'oversize' };
  // 3. 后收体：流式中止或整取复核（覆盖无/虚假 Content-Length）
  const body = await readBody(res);
  if (body === 'oversize') return { ok: false, kind: 'oversize' };
  if (body === 'nobody') return { ok: false, kind: 'http', status: 'network', stage };
  if (body.length > MAX_BYTES) return { ok: false, kind: 'oversize' };
  return { ok: true, buffer: body, via: stage };
}

/**
 * 下载附件字节：
 * 1. attachment.size 元数据预检（>10MB 不下载）
 * 2. tmp_url 存在则先试（非 200/网络错误回退鉴权路径；超限不回退——图本身就大）
 * 3. 鉴权路径 medias/download（Bearer context.token），任意非 200（含 404）-> http 失败
 */
export async function downloadAttachment(
  att: AttachmentLike,
  fetchFn: FetchLike,
  auth: Auth,
): Promise<DownloadResult> {
  if (typeof att.size === 'number' && att.size > MAX_BYTES) {
    return { ok: false, kind: 'oversize' };
  }
  if (typeof att.tmp_url === 'string' && att.tmp_url) {
    const r = await tryFetch(fetchFn, att.tmp_url, NO_AUTH, 'tmp_url');
    if (r.ok || r.kind === 'oversize') return r;
    // http 失败（过期/非 200/网络）-> 回退鉴权路径
  }
  if (!att.attachmentToken) {
    return { ok: false, kind: 'http', status: 'network', stage: 'token' };
  }
  return tryFetch(
    fetchFn,
    `https://open.feishu.cn/open-apis/drive/v1/medias/${att.attachmentToken}/download`,
    auth,
    'token',
  );
}
