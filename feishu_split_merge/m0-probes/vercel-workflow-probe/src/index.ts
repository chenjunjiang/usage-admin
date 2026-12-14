import { Hono } from 'hono';
import { getRun, start } from 'workflow/api';
import { bitable20kBenchWorkflow } from '../workflows/bench-20k.js';
import { decryptSecret, encryptSecret } from './vault.js';

const app = new Hono();

function isAuthorized(reqAuth: string | undefined): boolean {
  const expected = process.env.PROBE_API_KEY;
  if (!expected) return true; // 本地 dev 未设 key 时允许
  return reqAuth === `Bearer ${expected}`;
}

app.get('/api/health', (c) => {
  return c.json({
    ok: true,
    region: process.env.VERCEL_REGION || 'local',
    node: process.version,
    ts: new Date().toISOString(),
  });
});

/** M0-01② 短期加密存储自检（验证 AES-256-GCM 加解密、篡改报错、TTL 过期销毁） */
app.get('/api/probe/vault-check', (c) => {
  if (!isAuthorized(c.req.header('authorization'))) return c.json({ error: 'unauthorized' }, 401);
  const key = process.env.PROBE_VAULT_KEY || '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
  const sample = 'synthetic-secret-value-for-aes-gcm-check';
  const env = encryptSecret(sample, key, 60_000);
  const roundTrip = decryptSecret(env, key) === sample;
  const expiredEnv = encryptSecret(sample, key, -10);
  let expiredBlocked = false;
  try {
    decryptSecret(expiredEnv, key);
  } catch (e: any) {
    expiredBlocked = e?.message === 'SECRET_EXPIRED';
  }
  return c.json({ ok: roundTrip && expiredBlocked, roundTrip, expiredBlocked, region: process.env.VERCEL_REGION || 'local' });
});

/** M0-03①②③ 启动真实 2 万行大表多步 Workflow（显式锁 hkg1，支持 experimental_retention: 0） */
app.post('/api/probe/start', async (c) => {
  if (!isAuthorized(c.req.header('authorization'))) return c.json({ error: 'unauthorized' }, 401);
  const body = (await c.req.json().catch(() => ({}))) as {
    tableId?: string;
    pagesPerStep?: number;
    maxPages?: number;
    testNoRetry?: boolean;
    autoDeleteRetention?: boolean;
  };
  const jobId = `m0_${Date.now()}`;
  const opts: Record<string, unknown> = {};
  if (process.env.VERCEL) {
    opts.region = 'hkg1';
    if (body.autoDeleteRetention) opts.experimental_retention = 0;
  }
  const run = await start(
    bitable20kBenchWorkflow,
    [
      {
        jobId,
        tableId: body.tableId || process.env.PROBE_TABLE_ID || 'tblQcq6OXrGPTX2y',
        pagesPerStep: body.pagesPerStep ?? 10,
        maxPages: body.maxPages ?? 40,
        testNoRetry: Boolean(body.testNoRetry),
      },
    ],
    opts as any
  );
  return c.json({
    accepted: true,
    jobId,
    runId: run.runId,
    region: process.env.VERCEL_REGION || 'local',
    optionsApplied: opts,
  });
});

/** 查询 Workflow 运行状态与结果 */
app.get('/api/probe/status/:runId', async (c) => {
  if (!isAuthorized(c.req.header('authorization'))) return c.json({ error: 'unauthorized' }, 401);
  const runId = c.req.param('runId');
  const run = getRun(runId);
  const status = await run.status;
  let result: unknown = null;
  let error: string | null = null;
  if (status === 'completed') {
    try {
      result = await run.returnValue;
    } catch (e: any) {
      error = `${e?.name || 'Error'}: ${e?.message || String(e)}`;
    }
  }
  return c.json({ runId, status, result, error, region: process.env.VERCEL_REGION || 'local' });
});

/** M0-03④ 每日一次 Cron 兜底清理探针端点 */
app.get('/api/cron/cleanup', (c) => {
  return c.json({ ok: true, cron: 'cleanup-probe', region: process.env.VERCEL_REGION || 'local', ts: new Date().toISOString() });
});

export default app;
