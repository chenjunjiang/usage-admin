// 聚合查询 /api/admin/stats（spec usage-admin R2/R3，design D5）
// 会话 cookie 守门；未认证响应体不含任何事件字段；只读查询，env='prod' 过滤
// 工厂模式：集成测试以 createStatsHandler(测试库连接) 注入真实 Neon 测试分支（本地 ingest 模式）
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { parseCookieHeader, verifySession, SESSION_COOKIE_NAME } from '../../lib/session';
import { queryCurves, queryDistribution, queryLimitHits, querySubjects } from '../../lib/store';
import { getProdSql, type Sql } from '../../lib/db';
import { SCHEMA } from '../../lib/schema-constants';

const VALID_DAYS = [1, 7, 30, 90];

function fail(res: VercelResponse, status: number, code: string): VercelResponse {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json({ error: code });
}

export function createStatsHandler(sql: Sql) {
  return async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
    if (req.method !== 'GET') return fail(res, 405, 'method_not_allowed');

    // 会话守门（中间件语义：守全部 /api/admin/*）
    const cookies = parseCookieHeader(req.headers.cookie);
    const session = verifySession(process.env.SESSION_SECRET ?? '', cookies[SESSION_COOKIE_NAME]);
    if (!session) return fail(res, 401, 'unauthorized');

    const daysRaw = req.query.days;
    const days = typeof daysRaw === 'string' ? Number(daysRaw) : NaN;
    if (!VALID_DAYS.includes(days)) return fail(res, 400, 'invalid_days');

    const bucketRaw = req.query.bucket;
    const bucket = bucketRaw === 'hour' ? 'hour' : 'day';

    const lineRaw = typeof req.query.line === 'string' && req.query.line !== '' ? req.query.line : null;
    // Object.hasOwn：in 操作符会沿原型链命中 toString/constructor 等（评审 P1-5）
    if (lineRaw !== null && !Object.hasOwn(SCHEMA.lines, lineRaw)) return fail(res, 400, 'invalid_line');

    try {
      const [curves, subjects, limitHits] = await Promise.all([
        queryCurves(sql, days, bucket, lineRaw),
        querySubjects(sql, days, lineRaw, bucket),
        queryLimitHits(sql),
      ]);
      // 档位分布需按线查询（各线 params 键不同）；窗口与曲线同起点（P1-7）
      const distribution = lineRaw !== null ? await queryDistribution(sql, days, lineRaw, bucket) : {};
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({
        days,
        bucket,
        line: lineRaw,
        curves,
        distribution,
        subjects,
        limit_hits: limitHits,
      });
    } catch {
      return fail(res, 503, 'store_unavailable');
    }
  };
}

/** 惰性绑定生产库（模块加载期不读连接串） */
export default function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
  return createStatsHandler(getProdSql())(req, res);
}
