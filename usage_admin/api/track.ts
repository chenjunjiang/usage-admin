// ingest 端点 /api/track（spec usage-telemetry R1/R2，design D2）
// 错误响应与日志一律不回显请求体、不记录 Cookie/IP/UA/Referer（隐私红线，哨兵测试兜底）
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { resolveChannel } from '../lib/channel';
import { validateEvent } from '../lib/ingest';
import { recordEvent } from '../lib/store';
import { ingestDailyLimit } from '../lib/config';
import { getProdSql, getTestSql } from '../lib/db';

/** 原始字节上限（双通道一致）；bodyParser sizeLimit 为平台侧双保险（OQ ⑩：前置字节检查为本实现的作用面） */
const MAX_BYTES = 2048;

export const config = { api: { bodyParser: { sizeLimit: '2kb' } } };

function fail(res: VercelResponse, status: number, code: string): VercelResponse {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json({ error: code });
}

/**
 * 取请求体原始字节：Buffer/string 直接用；已解析对象以再序列化长度为字节代理
 * （@vercel/node JSON bodyParser 已消费流，OQ ⑩ 已在 design 声明该作用面）
 */
function extractRawBody(req: VercelRequest): Buffer | null {
  const body: unknown = req.body;
  if (body === undefined || body === null) return Buffer.alloc(0);
  if (Buffer.isBuffer(body)) return body;
  if (typeof body === 'string') return Buffer.from(body, 'utf8');
  try {
    return Buffer.from(JSON.stringify(body), 'utf8');
  } catch {
    return null;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
  if (req.method !== 'POST') return fail(res, 405, 'method_not_allowed');

  // 通道判定：有 Authorization 即令牌通道（忽略 Origin），否则浏览器 Origin 通道
  // （显式 === false 判别：Vercel 构建的宽松 tsc 下真值收窄方向不可靠）
  const ch = resolveChannel(req.headers.authorization, req.headers.origin);
  if (ch.ok === false) return fail(res, ch.status, ch.code);

  const raw = extractRawBody(req);
  if (raw === null) return fail(res, 400, 'invalid_payload');
  if (raw.byteLength > MAX_BYTES) return fail(res, 413, 'payload_too_large');

  let parsed: unknown;
  if (raw.byteLength === 0) return fail(res, 400, 'invalid_payload');
  try {
    parsed = JSON.parse(raw.toString('utf8'));
  } catch {
    return fail(res, 400, 'invalid_json');
  }

  const v = validateEvent(parsed, ch.channel);
  if (v.ok === false) return fail(res, v.status, v.code);

  const limit = ingestDailyLimit(ch.channel.env, ch.channel.line);
  const sql = ch.channel.env === 'prod' ? getProdSql() : getTestSql();

  let outcome;
  try {
    outcome = await recordEvent(sql, v.event, limit);
  } catch {
    // 库错误细节不回显（含连接串/SQL 片段的可能）
    return fail(res, 503, 'store_unavailable');
  }

  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Event-Id', v.event.event_id);
  if (!outcome.accepted) return res.status(429).json({ error: 'daily_limit_reached' });
  return res.status(200).json({ ok: true });
}
