// 保留期清理 /api/cron/cleanup（spec usage-telemetry R7，design D7）
// Vercel cron 以 Authorization: Bearer $CRON_SECRET 调用（官方机制）；未授权 401
// 工厂模式：集成测试以 createCleanupHandler(测试库连接) 注入真实 Neon 测试分支
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { firstOf, timingSafeStringEqual } from '../../lib/util.ts';
import { runCleanup } from '../../lib/store.ts';
import { getProdSql, type Sql } from '../../lib/db.ts';

function fail(res: VercelResponse, status: number, code: string): VercelResponse {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json({ error: code });
}

export function createCleanupHandler(sql: Sql) {
  return async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
    if (req.method !== 'GET' && req.method !== 'POST') return fail(res, 405, 'method_not_allowed');

    const expected = process.env.CRON_SECRET ?? '';
    const auth = firstOf(req.headers.authorization) ?? '';
    const m = /^Bearer\s+(.+)$/.exec(auth.trim());
    const presented = m && m[1] ? m[1].trim() : '';
    if (expected === '' || !timingSafeStringEqual(presented, expected)) {
      return fail(res, 401, 'unauthorized');
    }

    try {
      const outcome = await runCleanup(sql);
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json(outcome);
    } catch {
      return fail(res, 503, 'store_unavailable');
    }
  };
}

/** 惰性绑定生产库（模块加载期不读连接串） */
export default function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
  return createCleanupHandler(getProdSql())(req, res);
}
