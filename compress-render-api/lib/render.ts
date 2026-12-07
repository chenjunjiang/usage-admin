// 压缩核心：拉源图 -> 解码 -> 判定矩阵 -> 降采样/编码 或 re-serve（v5 render-url 架构）
// 源图来自飞书附件自带的 tmp_url 签名直链（匿名可 GET），本服务瞬时拉取处理、不落盘
// 分层：判定矩阵与防线在本文件（领域核心）；lib/render.ts 仅做 query 校验归一与 RenderError 映射（SPEC 实现细节锁定）
import { renderSource, FetchResponseLike } from './source-fetch';
import { decodeImage, DecodeError, sniffImageType, RgbaImage } from './decode';
import { resizeArea, targetSize } from './resize';
import { encodeCompressed } from './encode';

/** 源图拉取体积上限（与水印服务同口径） */
export const MAX_SRC_BYTES = 10 * 1024 * 1024;
/** re-serve 字节上限（Vercel 响应体 ~4.5MB 限内留余量，SPEC 防线 R3） */
export const RE_SERVE_MAX_BYTES = 4 * 1024 * 1024;
/** 编码产物上限（正常不可达：1080/q75 JPEG 远小于此；防御性，SPEC 防线 R1） */
export const MAX_OUT_BYTES = 4 * 1024 * 1024;

/** 带状态码的压缩错误（api/dev-server 层直接转 HTTP 响应） */
export class RenderError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export type EdgeSpec = { type: 'keep' } | { type: 'px'; value: number };
export type QualitySpec = 85 | 75 | 60;
export type FmtSpec = 'keep' | 'jpg';

export interface CompressQuery {
  src: string;
  edge: string; // 'keep' | '1920' | '1080' | '<100-8000>'
  q: string;    // '85' | '75' | '60'
  fmt: string;  // 'keep' | 'jpg'
}

export interface CompressOutcome {
  buffer: Buffer;
  mime: 'image/png' | 'image/jpeg';
  /** compressed=重编码产物；reserved=原样回源（合规/防线兜底） */
  mode: 'compressed' | 'reserved';
}

/** tmp_url 域名白名单（SSRF 防护：仅飞书系域名，https only；水印服务同款） */
const SRC_HOST_SUFFIXES = ['feishu.cn', 'feishucdn.com', 'larkoffice.com', 'larksuite.com'];
/** edge 枚举预设 + 自定义区间（SPEC 实现细节锁定） */
const EDGE_PRESETS = ['1920', '1080'];
export const EDGE_MIN = 100;
export const EDGE_MAX = 8000;

function assertSafeSrcUrl(raw: string, allowedSuffixes: string[]): void {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new RenderError(400, 'invalid src url');
  }
  // 本地联调允许 http localhost（WM_DEV_LOCAL=1 时由 dev-server 传入）
  const isLocal = process.env.WM_DEV_LOCAL === '1' && u.hostname === 'localhost';
  if (!isLocal && u.protocol !== 'https:') throw new RenderError(400, 'src must be https');
  const host = u.hostname.toLowerCase();
  if (!isLocal && !allowedSuffixes.some((s) => host === s || host.endsWith('.' + s))) {
    throw new RenderError(400, 'src host not allowed');
  }
}

/** 匿名拉取源图（带体积上限：Content-Length 预检 + 收体复核；水印同款） */
async function fetchSource(src: string): Promise<Buffer> {
  let res: FetchResponseLike;
  try {
    res = await renderSource(src);
  } catch {
    throw new RenderError(422, 'source unreachable');
  }
  if (res.status !== 200) throw new RenderError(422, 'source not fetchable (' + res.status + ')');
  const cl = res.headers?.get?.('content-length');
  const clNum = cl === null || cl === undefined ? null : Number(cl);
  if (clNum !== null && Number.isFinite(clNum) && clNum > MAX_SRC_BYTES) {
    throw new RenderError(422, 'source too large');
  }
  // 响应体读取也在超时窗口内（2026-10-19 真表 504 根因修复：头返回但体挂流时
  // arrayBuffer() 在 renderSource 的 abort 窗口外会永久挂起 -> 函数 30s 超时 -> Vercel 504）
  const body = await readBodyWithTimeout(res, BODY_TIMEOUT_MS);
  const buf = Buffer.from(body);
  if (buf.length > MAX_SRC_BYTES) throw new RenderError(422, 'source too large');
  if (buf.length === 0) throw new RenderError(422, 'source empty');
  return buf;
}

/** 体读取超时预算（fetch 头 10s + 体 15s < maxDuration 30s，留处理余量） */
export const BODY_TIMEOUT_MS = 15_000;

/** Promise.race 包住体读取：race 必须包住完整收体阶段（对齐 v3 水印捷径双保险口径） */
async function readBodyWithTimeout(res: FetchResponseLike, timeoutMs: number): Promise<ArrayBuffer> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new RenderError(422, 'source body timeout')), timeoutMs);
  });
  try {
    return await Promise.race([res.arrayBuffer(), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

/** 查询串校验与归一化（重复参数取首个由平台/URL 语义保证；opts.allowHostSuffixes 供本地联调扩展） */
export function normalizeQuery(
  raw: CompressQuery,
  opts: { allowHostSuffixes?: string[] } = {},
): { src: string; edge: EdgeSpec; q: QualitySpec; fmt: FmtSpec } {
  const src = (raw.src || '').trim();
  if (!src) throw new RenderError(400, 'missing src');
  assertSafeSrcUrl(src, opts.allowHostSuffixes ?? SRC_HOST_SUFFIXES);

  // edge：keep / 枚举预设 / 自定义整数 100-8000（非法 -> 400 edge out of range）
  const edgeRaw = (raw.edge || '').trim();
  let edge: EdgeSpec;
  if (edgeRaw === 'keep') {
    edge = { type: 'keep' };
  } else if (EDGE_PRESETS.includes(edgeRaw)) {
    edge = { type: 'px', value: Number(edgeRaw) };
  } else if (/^\d+$/.test(edgeRaw)) {
    const v = Number(edgeRaw);
    if (v < EDGE_MIN || v > EDGE_MAX) throw new RenderError(400, 'edge out of range');
    edge = { type: 'px', value: v };
  } else {
    throw new RenderError(400, 'edge out of range');
  }

  // q：白名单三档（默认中档，与捷径 defaultValue 对齐）
  const qRaw = (raw.q || '75').trim();
  if (qRaw !== '85' && qRaw !== '75' && qRaw !== '60') throw new RenderError(400, 'q out of range');
  const q = Number(qRaw) as QualitySpec;

  // fmt：白名单两值
  const fmtRaw = (raw.fmt || 'keep').trim();
  if (fmtRaw !== 'keep' && fmtRaw !== 'jpg') throw new RenderError(400, 'fmt out of range');
  const fmt = fmtRaw as FmtSpec;

  return { src, edge, q, fmt };
}

/** re-serve：原字节按源 mime 回源；超 re-serve 预算 -> 422 overserve（防线 R2，错误含改参建议） */
function reServe(srcBuf: Buffer): CompressOutcome {
  const kind = sniffImageType(srcBuf);
  if (srcBuf.length > RE_SERVE_MAX_BYTES) {
    throw new RenderError(422, 'overserve: use smaller edge or fmt=jpg');
  }
  return { buffer: srcBuf, mime: kind === 'jpeg' ? 'image/jpeg' : 'image/png', mode: 'reserved' };
}

/**
 * 压缩主入口：拉源图 -> 解码 -> 判定矩阵 -> 编码/回源
 * 判定矩阵（SPEC v2）：
 *   needsResize    = edge 为 px 且 max(w,h) > edge
 *   needsTranscode = fmt == jpg（PNG=白底转格式；JPG=按 q 档重编码——「只压质量」两源型都生效）
 *   合规（两者皆否）-> re-serve
 * 防线（最高优先级，触发时输出=源字节或 422，豁免产物形态类验收）：
 *   编码产物 >= 源字节 或 > MAX_OUT_BYTES -> 弃产物走 re-serve（体积单调）
 *   tooSmall（短边 <100px，已过 oversize 检查）-> re-serve
 *   overserve（re-serve 源 > RE_SERVE_MAX_BYTES）-> 422
 */
export async function compressImage(raw: CompressQuery): Promise<CompressOutcome> {
  const t0 = Date.now();
  // 耗时日志（SPEC P1；脱敏口径：禁记 tmp_url/签名参数）
  const log = (arg: Record<string, unknown>) => console.log(JSON.stringify(arg));
  const q = normalizeQuery(raw);
  const srcBuf = await fetchSource(q.src);
  log({ step: 'fetched', bytes: srcBuf.length, ms: Date.now() - t0 });

  let img: RgbaImage;
  try {
    img = decodeImage(srcBuf);
  } catch (e) {
    if (e instanceof DecodeError) {
      if (e.kind === 'tooSmall') {
        const r = reServe(srcBuf);
        log({ step: 'done', mode: r.mode, reason: 'tooSmall', ms: Date.now() - t0 });
        return r;
      }
      // notImage/oversize/corrupt -> 422（防御纵深：正常情况下非图片已被捷径侧过滤，
      // 走不到这里；平台转换实测为「一格全有或全无」语义，2026-10-19 AC7 决策门实证）
      log({ step: 'fail', kind: e.kind, ms: Date.now() - t0 });
      throw new RenderError(422, 'not decodable: ' + e.kind);
    }
    throw e;
  }

  const needsResize = q.edge.type === 'px' && Math.max(img.width, img.height) > q.edge.value;
  const needsTranscode = q.fmt === 'jpg';
  if (!needsResize && !needsTranscode) {
    const r = reServe(srcBuf);
    log({ step: 'done', mode: r.mode, reason: 'compliant', ms: Date.now() - t0 });
    return r;
  }

  // 降采样：长边等比缩至 edge（floor 且 >=1）
  const work = needsResize
    ? (() => {
        const t = targetSize(img.width, img.height, q.edge.type === 'px' ? q.edge.value : Math.max(img.width, img.height));
        return resizeArea(img, t.width, t.height);
      })()
    : img;

  const tEnc = Date.now();
  const out = encodeCompressed(work, q.fmt, q.q);
  log({ step: 'encoded', src: [img.width, img.height], dst: [work.width, work.height], outBytes: out.buffer.length, encMs: Date.now() - tEnc });
  // 体积单调防线：产物 >= 源（相等也算没赚）或超产物上限 -> 弃产物回源
  if (out.buffer.length >= srcBuf.length || out.buffer.length > MAX_OUT_BYTES) {
    const r = reServe(srcBuf);
    log({ step: 'done', mode: r.mode, reason: 'not-smaller', ms: Date.now() - t0 });
    return r;
  }
  log({ step: 'done', mode: 'compressed', ms: Date.now() - t0 });
  return { buffer: out.buffer, mime: out.mime, mode: 'compressed' };
}
