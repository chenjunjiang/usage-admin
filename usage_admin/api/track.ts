// ingest 端点 /api/track（spec usage-telemetry R1/R2，design D2）
// 错误响应与日志一律不回显请求体、不记录 Cookie/IP/UA/Referer（隐私红线，哨兵测试兜底）
// 门控 3 评审修正（P0-4/P0-3/P1-4）：工厂注入单一 sql（prod/test 同库按 events.env 分桶——生产冒烟不再需要 DATABASE_URL_TEST）；
// 429 仅在真正超日上限时返回（幂等重试 touched=0 不再误报 429）；content-length 预检查前置 413；损坏 JSON 400
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { resolveChannel } from '../lib/channel';
import { validateEvent } from '../lib/ingest';
import { recordEvent } from '../lib/store';
import { ingestDailyLimit } from '../lib/config';
import { getProdSql, type Sql } from '../lib/db';
import { firstOf } from '../lib/util';

/** 原始字节上限（双通道一致）；content-length 预检查为本实现的作用面（平台侧流式限制为双保险） */
const MAX_BYTES = 2048;

function fail(res: VercelResponse, status: number, code: string): VercelResponse {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json({ error: code });
}

/**
 * 取请求体原始字节：Buffer/string 直接用；已解析对象以再序列化长度为字节代理
 * （@vercel/node JSON bodyParser 已消费流；content-length 预检查补足原始字节口径——评审 P1-4）
 */
function extractRawBody(req: VercelRequest): Buffer | null {
  // 损坏 JSON：Vercel 内置解析器读取 req.body 时可同步抛错（清零复核新 P1-2①）
  let body: unknown;
  try {
    body = req.body;
  } catch {
    return null;
  }
  if (body === undefined || body === null) return Buffer.alloc(0);
  if (Buffer.isBuffer(body)) return body;
  if (typeof body === 'string') return Buffer.from(body, 'utf8');
  try {
    return Buffer.from(JSON.stringify(body), 'utf8');
  } catch {
    return null;
  }
}

export function createTrackHandler(sql: Sql) {
  return async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
    if (req.method !== 'POST') return fail(res, 405, 'method_not_allowed');

    // 解析前置字节检查：content-length 头先于解析（评审 P1-4；双通道一致）
    const cl = Number(firstOf(req.headers['content-length']) ?? '0');
    if (Number.isFinite(cl) && cl > MAX_BYTES) return fail(res, 413, 'payload_too_large');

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

    let outcome;
    try {
      outcome = await recordEvent(sql, v.event, limit);
    } catch {
      // 库错误细节不回显（含连接串/SQL 片段的可能）
      return fail(res, 503, 'store_unavailable');
    }

    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Event-Id', v.event.event_id);
    // 429 仅在真正超日上限时返回；幂等重试（touched=0 且未超限）返回 200——评审 P0-3
    if (outcome.rateLimited) return res.status(429).json({ error: 'daily_limit_reached' });
    return res.status(200).json({ ok: true });
  };
}

/** 惰性绑定生产库（prod/test 同库，events.env 分桶；模块加载期不读连接串，缺失经 try/catch → 503） */
export default async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
  let sql: Sql;
  try {
    sql = getProdSql();
  } catch {
    return fail(res, 503, 'store_unavailable');
  }
  return createTrackHandler(sql)(req, res);
}
