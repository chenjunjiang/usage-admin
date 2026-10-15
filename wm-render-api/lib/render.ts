// 水印渲染核心：拉源图 -> 解码 -> 加水印 -> 编码输出（v5 render-url 架构）
// 源图来自飞书附件自带的 tmp_url 签名直链（匿名可 GET），本服务瞬时拉取处理、不落盘
// 校验规则与捷径侧逐条对齐（捷径拦表单错误，本服务兜底拒绝非法入参）
import { renderSource, FetchResponseLike } from './source-fetch';
import { decodeImage, DecodeError } from './decode';
import { applyWatermark, encodeOutput, Position, FontSizeKey, MAX_OUT_BYTES } from './watermark';
import { WmColor } from './text-render';

/** 源图拉取体积上限（与捷径旧 download 防线同口径） */
export const MAX_SRC_BYTES = 10 * 1024 * 1024;

/** 带状态码的渲染错误（api/dev-server 层直接转 HTTP 响应） */
export class RenderError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

const POSITIONS = ['tl', 'tc', 'tr', 'cl', 'cc', 'cr', 'bl', 'bc', 'br'];
const FONT_SIZES = ['s', 'm', 'l'];
const COLORS = ['white', 'black', 'red', 'yellow'];
const OPACITIES = ['100', '70', '50', '30'];

export interface WatermarkQuery {
  src: string;
  type: string; // 'text' | 'qr'
  text: string; // text 模式=水印文字；qr 模式=记录 URL
  pos: string;
  size: string; // 字号档位（仅 text）
  color: string; // 仅 text
  opacity: string; // 仅 text
}

/** tmp_url 域名白名单（SSRF 防护：仅飞书系域名，https only） */
const SRC_HOST_SUFFIXES = ['feishu.cn', 'feishucdn.com', 'larkoffice.com', 'larksuite.com'];

function assertSafeSrcUrl(raw: string, allowedSuffixes: string[]): void {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    throw new RenderError(400, 'invalid src url');
  }
  // 本地联调允许 http localhost（WmDevLocal=1 时由 dev-server 传入）
  const isLocal = process.env.WM_DEV_LOCAL === '1' && u.hostname === 'localhost';
  if (!isLocal && u.protocol !== 'https:') throw new RenderError(400, 'src must be https');
  const host = u.hostname.toLowerCase();
  if (!isLocal && !allowedSuffixes.some((s) => host === s || host.endsWith('.' + s))) {
    throw new RenderError(400, 'src host not allowed');
  }
}

/** 匿名拉取源图（带体积上限：Content-Length 预检 + 收体复核） */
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
  const body = await res.arrayBuffer();
  const buf = Buffer.from(body);
  if (buf.length > MAX_SRC_BYTES) throw new RenderError(422, 'source too large');
  if (buf.length === 0) throw new RenderError(422, 'source empty');
  return buf;
}

/** 查询串校验与归一化（opts.allowHostSuffixes 供本地联调扩展，生产用默认白名单） */
export function normalizeQuery(
  raw: WatermarkQuery,
  opts: { allowHostSuffixes?: string[] } = {},
): {
  src: string;
  type: 'text' | 'qr';
  text: string;
  position: Position;
  fontSize: FontSizeKey;
  color: WmColor;
  opacity: number;
} {
  const src = (raw.src || '').trim();
  if (!src) throw new RenderError(400, 'missing src');
  assertSafeSrcUrl(src, opts.allowHostSuffixes ?? SRC_HOST_SUFFIXES);

  const type = raw.type === 'qr' ? 'qr' : raw.type === 'text' ? 'text' : null;
  if (!type) throw new RenderError(400, "type must be 'text' or 'qr'");

  const text = (raw.text || '').trim();
  if (!text) throw new RenderError(422, 'empty watermark content');

  const pos = (POSITIONS.includes(raw.pos) ? raw.pos : 'br') as Position;
  const fontSize = (FONT_SIZES.includes(raw.size) ? raw.size : 'm') as FontSizeKey;
  const color = (COLORS.includes(raw.color) ? raw.color : 'white') as WmColor;
  const opacity = Number(OPACITIES.includes(raw.opacity) ? raw.opacity : '70');

  return { src, type, text, position: pos, fontSize, color, opacity };
}

/** 渲染主入口：拉源图 -> 解码 -> 水印 -> 编码。可预期失败抛 RenderError(422) */
export async function renderWatermark(raw: WatermarkQuery): Promise<{ buffer: Buffer; mime: string; missingGlyphs?: number }> {
  const q = normalizeQuery(raw);
  const srcBuf = await fetchSource(q.src);

  let img;
  try {
    img = decodeImage(srcBuf);
  } catch (e) {
    if (e instanceof DecodeError) {
      // notImage/tooSmall/corrupt/oversize -> 全部按业务错返回（平台侧该附件条目失败，不影响同批其他附件）
      throw new RenderError(422, 'source not decodable: ' + e.kind);
    }
    throw e;
  }

  const wm = await applyWatermark(img,
    q.type === 'text'
      ? { type: 'text', text: q.text, position: q.position, fontSize: q.fontSize, color: q.color, opacity: q.opacity }
      : { type: 'qr', url: q.text, position: q.position },
  );
  if (!wm.ok) throw new RenderError(422, 'watermark skipped: ' + wm.reason);

  const out = encodeOutput(img);
  if (!out) throw new RenderError(422, 'output too large (max ' + MAX_OUT_BYTES + ' bytes)');
  return { buffer: out.buffer, mime: out.mime, missingGlyphs: wm.missingGlyphs };
}
