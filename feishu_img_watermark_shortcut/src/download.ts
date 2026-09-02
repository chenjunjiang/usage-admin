// 附件下载（识别包 download.ts **复制后修改**，SPEC v1.8 三处有意改动）：
// ① 流式累计 >10MB 立即 reader.cancel() + abort（禁直接返回留连接）
// ② 不可流式且 Content-Length 缺失/非法 -> 失败关闭拒收（禁 arrayBuffer 整取敞口）
// ③ 各网络阶段 abort-controller polyfill + setTimeout(剩余预算) + Promise.race 双保险
//    （Node 14.16 无全局 AbortController / AbortSignal.timeout）
// 防线顺序锁：元数据预检 -> 状态 -> Content-Length -> 收体（流式中止或拒收）

import AbortControllerPolyfill from 'abort-controller';

/** 下载体积上限：10MB */
export const MAX_BYTES = 10 * 1024 * 1024;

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
  | { ok: false; kind: 'http'; status: number | 'network' | 'timeout' | 'rejected'; stage: 'tmp_url' | 'token' };

interface FetchResponseLike {
  status: number;
  headers?: { get?(name: string): string | null };
  body?: { getReader?(): { read(): Promise<{ done: boolean; value?: Uint8Array }>; cancel(): Promise<void> } } | null;
  arrayBuffer?(): Promise<ArrayBuffer>;
  buffer?(): Promise<Buffer>;
}

type FetchLike = (url: string, init?: Record<string, unknown>) => Promise<FetchResponseLike>;

/** Content-Length 预检：>10MB 直接超限；缺失/非法返回 null 由收体策略处理 */
function contentLengthOf(res: FetchResponseLike): number | null {
  const v = res.headers && typeof res.headers.get === 'function' ? res.headers.get('content-length') : null;
  if (v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/**
 * 带剩余预算的完整网络阶段（改动③）：
 * Promise.race 包住 headers + 收体全过程，finally 清理定时器；
 * signal 尽力传给 fetch（context.fetch 不支持时 race 仍按时拒绝）
 */
export async function withTimeout<T>(
  work: (signal: AbortSignal) => Promise<T>,
  budgetMs: number,
): Promise<T> {
  const ac = new AbortControllerPolyfill();
  const timer = setTimeout(() => ac.abort(), Math.max(1, budgetMs));
  try {
    return await Promise.race([
      work(ac.signal as unknown as AbortSignal),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('__timeout__')), Math.max(1, budgetMs)),
      ),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

/** 收体（改动①②）：可流式 -> 累计超限 cancel+abort；不可流式且 Content-Length 缺失/非法 -> 拒收 */
async function readBody(
  res: FetchResponseLike,
  onAbort: () => void,
): Promise<Buffer | 'oversize' | 'rejected' | 'nobody'> {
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
        if (total > MAX_BYTES) {
          // 改动①：超限立即取消连接，禁直接返回
          try { await reader.cancel(); } catch { /* 忽略 */ }
          onAbort();
          return 'oversize';
        }
        chunks.push(Buffer.from(value));
      }
    }
    return Buffer.concat(chunks);
  }
  // 改动②：不可流式时，Content-Length 缺失/非法 -> 失败关闭拒收（禁整取敞口）
  const cl = contentLengthOf(res);
  if (cl === null) return 'rejected';
  if (typeof res.buffer === 'function') return res.buffer();
  if (typeof res.arrayBuffer === 'function') return Buffer.from(await res.arrayBuffer());
  return 'nobody';
}

/** 单路下载：状态 -> Content-Length -> 收体；oversize 直返，http 由调用方决定回退或报错 */
async function tryFetch(
  fetchFn: FetchLike,
  url: string,
  token: string | undefined,
  stage: 'tmp_url' | 'token',
  budgetMs: number,
): Promise<DownloadResult> {
  const ac = new AbortControllerPolyfill();
  try {
    const res = await withTimeout(
      (signal) =>
        fetchFn(url, {
          ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
          signal,
        } as Record<string, unknown>),
      budgetMs,
    );
    // 1. 先状态：非 200 不收 body
    if (res.status !== 200) {
      return { ok: false, kind: 'http', status: res.status, stage };
    }
    // 2. 再体积：Content-Length 预检
    const cl = contentLengthOf(res);
    if (cl !== null && cl > MAX_BYTES) return { ok: false, kind: 'oversize' };
    // 3. 后收体（包在剩余预算内）
    const body = await withTimeout((_) => readBody(res, () => ac.abort()), budgetMs);
    if (body === 'oversize') return { ok: false, kind: 'oversize' };
    if (body === 'rejected') return { ok: false, kind: 'http', status: 'rejected', stage };
    if (body === 'nobody') return { ok: false, kind: 'http', status: 'network', stage };
    if (body.length > MAX_BYTES) return { ok: false, kind: 'oversize' };
    return { ok: true, buffer: body, via: stage };
  } catch (e) {
    if (String(e).includes('__timeout__')) {
      return { ok: false, kind: 'http', status: 'timeout', stage };
    }
    return { ok: false, kind: 'http', status: 'network', stage };
  }
}

/**
 * 下载附件字节：
 * 1. attachment.size 元数据预检（>10MB 不下载）
 * 2. tmp_url 存在则先试（非 200/网络错误/超时回退鉴权路径；超限/拒收不回退）
 * 3. 鉴权路径 medias/download（Bearer token），任意非 200（含 404）-> http 失败
 */
export async function downloadAttachment(
  att: AttachmentLike,
  fetchFn: FetchLike,
  token: string | undefined,
  budgetMs = 30_000,
): Promise<DownloadResult> {
  if (typeof att.size === 'number' && att.size > MAX_BYTES) {
    return { ok: false, kind: 'oversize' };
  }
  if (typeof att.tmp_url === 'string' && att.tmp_url) {
    const r = await tryFetch(fetchFn, att.tmp_url, undefined, 'tmp_url', budgetMs);
    // oversize（图本身就大）与 rejected（防线语义一致）不回退；http/timeout/network 回退鉴权路径
    if (r.ok || r.kind === 'oversize') return r;
    if (r.kind === 'http' && r.status === 'rejected') return r;
  }
  if (!att.attachmentToken) {
    return { ok: false, kind: 'http', status: 'network', stage: 'token' };
  }
  return tryFetch(
    fetchFn,
    `https://open.feishu.cn/open-apis/drive/v1/medias/${att.attachmentToken}/download`,
    token,
    'token',
    budgetMs,
  );
}
