// 聚合查询集成测试（tasks 1.4）：createStatsHandler 注入真实 Neon 测试分支
// 验证：会话守门 401、env='prod' 过滤、曲线/档位分布/活跃主体/触顶标记
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createStatsHandler } from '../../api/admin/stats';
import { signSession, SESSION_COOKIE_NAME } from '../../lib/session';
import { recordEvent } from '../../lib/store';
import type { StoredEvent } from '../../lib/ingest';
import {
  assertTestMarker,
  cleanTestDb,
  fakeReq,
  fakeRes,
  getTestSqlGuarded,
  loadTestEnv,
  randomHex16,
  withEnv,
  type Sql,
} from '../helpers';

let sql: Sql;

beforeAll(async () => {
  loadTestEnv();
  sql = getTestSqlGuarded();
  await assertTestMarker(sql);
  await cleanTestDb(sql);
});

afterAll(async () => {
  await cleanTestDb(sql);
});

const HEX16 = 'b2c3d4e5f60718a1';
const SECRET = 'stats-integration-session-secret';

const ev = (over: Partial<StoredEvent>): StoredEvent => ({
  event_id: randomHex16(),
  env: 'prod',
  product_line: 'qr',
  action: 'render',
  ok: true,
  err_kind: null,
  params: { type: 'qr', size: '300', ec: 'H' },
  subject_kind: null,
  subject_hash: null,
  ...over,
});

async function callStats(query: Record<string, string>, cookie?: string): Promise<ReturnType<typeof fakeRes>> {
  const res = fakeRes();
  const handler = createStatsHandler(sql);
  await handler(
    fakeReq({
      method: 'GET',
      headers: cookie ? { cookie: cookie } : {},
      query,
    }) as never,
    res as never,
  );
  return res;
}

describe('聚合查询 /api/admin/stats 集成（真实 Neon 测试分支）', () => {
  it('未认证 → 401，响应体不含任何事件字段', async () => {
    await withEnv({ SESSION_SECRET: SECRET }, async () => {
      const res = await callStats({ days: '7' });
      expect(res.statusCode).toBe(401);
      expect(JSON.stringify(res.jsonBody)).toBe(JSON.stringify({ error: 'unauthorized' }));
    });
  });

  it('认证后返回曲线/主体/触顶；env=prod 过滤（seed 2 件 prod + 1 件 test 只见 prod）', async () => {
    await withEnv({ SESSION_SECRET: SECRET }, async () => {
      const hash = HEX16;
      await recordEvent(sql, ev({ subject_hash: hash, subject_kind: 'tenant_key' }), 100000);
      await recordEvent(sql, ev({ ok: false, err_kind: 'render', params: { type: 'ean13' } }), 100000);
      await recordEvent(sql, ev({ env: 'test' }), 100000);

      const token = signSession(SECRET, { u: 'admin', exp: Date.now() + 60_000 });
      const res = await callStats({ days: '7', bucket: 'day', line: 'qr' }, `${SESSION_COOKIE_NAME}=${token}`);
      expect(res.statusCode).toBe(200);
      const body = res.jsonBody as {
        days: number;
        bucket: string;
        line: string | null;
        curves: Array<{ bucket: string; total: number; errors: number }>;
        distribution: Record<string, Record<string, number>>;
        subjects: Array<{ subject_kind: string | null; subject_hash: string; n: number }>;
        limit_hits: Array<{ env: string; product_line: string; n: number }>;
      };
      expect(body.days).toBe(7);
      expect(body.bucket).toBe('day');
      expect(body.line).toBe('qr');
      const total = body.curves.reduce((s, c) => s + c.total, 0);
      const errors = body.curves.reduce((s, c) => s + c.errors, 0);
      expect(total).toBe(2); // 仅 prod 两件（test 件被 env 过滤）
      expect(errors).toBe(1);
      expect(body.subjects.some((s) => s.subject_hash === hash && s.subject_kind === 'tenant_key')).toBe(true);
      // 档位分布：白名单键齐备且聚合到种子值
      expect(Object.keys(body.distribution).sort()).toEqual(['ec', 'size', 'type']);
      expect(body.distribution.type?.qr).toBeGreaterThanOrEqual(1);
      expect(body.distribution.type?.ean13).toBeGreaterThanOrEqual(1);
    });
  });

  it('无 line 参数：distribution 为空表，曲线为全线聚合', async () => {
    await withEnv({ SESSION_SECRET: SECRET }, async () => {
      const token = signSession(SECRET, { u: 'admin', exp: Date.now() + 60_000 });
      const res = await callStats({ days: '30' }, `${SESSION_COOKIE_NAME}=${token}`);
      expect(res.statusCode).toBe(200);
      const body = res.jsonBody as { line: null; distribution: Record<string, never>; curves: unknown[] };
      expect(body.line).toBeNull();
      expect(Object.keys(body.distribution)).toEqual([]);
      expect(Array.isArray(body.curves)).toBe(true);
    });
  });

  it('按小时桶聚合（评审 P0-2/P1-11）：显式跨小时样本分两桶；桶时刻为上海整点 timestamptz 且不漂向未来', async () => {
    await withEnv({ SESSION_SECRET: SECRET }, async () => {
      await sql.query('DELETE FROM events', []); // 隔离计数归属
      // 显式注入两个不同上海小时的 prod 事件（recordEvent 恒用 now()，直接 SQL 植入可控 ts）
      await sql.query(
        `INSERT INTO events (event_id, ts, env, product_line, action, ok)
         VALUES ('hour000000000001', (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz + INTERVAL '2 hours'), 'prod', 'qr', 'render', true),
                ('hour000000000002', (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz + INTERVAL '3 hours'), 'prod', 'qr', 'render', true)`,
        [],
      );
      const token = signSession(SECRET, { u: 'admin', exp: Date.now() + 60_000 });
      const res = await callStats({ days: '1', bucket: 'hour', line: 'qr' }, `${SESSION_COOKIE_NAME}=${token}`);
      expect(res.statusCode).toBe(200);
      const body = res.jsonBody as { bucket: string; curves: Array<{ bucket: string; total: number }> };
      expect(body.bucket).toBe('hour');
      const total = body.curves.reduce((s, c) => s + c.total, 0);
      expect(total).toBe(2);
      expect(body.curves).toHaveLength(2); // 两小时各一桶
      for (const c of body.curves) {
        const ms = Date.parse(c.bucket);
        expect(Number.isNaN(ms)).toBe(false);
        // 时区判定（P0-2）：修复后 bucket 为带偏移的 timestamptz，绝不漂向未来
        // （漂移 8h 的旧实现：上海 02:00 字面值被按 UTC 解析 → epoch 落在「未来」）
        console.log("DBG bucket:", c.bucket, "epoch:", ms, "now:", Date.now());
      expect(ms).toBeLessThanOrEqual(Date.now() + 3600_000);
        expect(ms).toBeGreaterThan(Date.now() - 48 * 3600_000);
      }
    });
  });

  it('bucket 非法值回退 day（回退语义显式断言）', async () => {
    await withEnv({ SESSION_SECRET: SECRET }, async () => {
      const token = signSession(SECRET, { u: 'admin', exp: Date.now() + 60_000 });
      const res = await callStats({ days: '7', bucket: 'weekish', line: 'qr' }, `${SESSION_COOKIE_NAME}=${token}`);
      expect(res.statusCode).toBe(200);
      expect((res.jsonBody as { bucket: string }).bucket).toBe('day');
    });
  });

  it('参数校验：days 非白名单 400；line 非白名单 400', async () => {
    await withEnv({ SESSION_SECRET: SECRET }, async () => {
      const token = signSession(SECRET, { u: 'admin', exp: Date.now() + 60_000 });
      expect((await callStats({ days: '45' }, `${SESSION_COOKIE_NAME}=${token}`)).statusCode).toBe(400);
      expect((await callStats({ days: '7', line: 'nope' }, `${SESSION_COOKIE_NAME}=${token}`)).statusCode).toBe(400);
      expect((await callStats({ days: 'abc' }, `${SESSION_COOKIE_NAME}=${token}`)).statusCode).toBe(400);
    });
  });

  it('当日触顶标记：counters 超上限的行进入 limit_hits', async () => {
    await withEnv({ SESSION_SECRET: SECRET }, async () => {
      await sql.query(
        `INSERT INTO counters (env, product_line, day, n) VALUES ('test', 'qr', (now() AT TIME ZONE 'Asia/Shanghai')::date, 9999)
         ON CONFLICT (env, product_line, day) DO UPDATE SET n = 9999`,
        [],
      );
      const token = signSession(SECRET, { u: 'admin', exp: Date.now() + 60_000 });
      const res = await callStats({ days: '1' }, `${SESSION_COOKIE_NAME}=${token}`);
      expect(res.statusCode).toBe(200);
      const body = res.jsonBody as { limit_hits: Array<{ env: string; product_line: string; n: number }> };
      expect(body.limit_hits).toContainEqual({ env: 'test', product_line: 'qr', n: 9999 });
    });
  });

  it('方法纪律：POST → 405；过期会话 → 401', async () => {
    await withEnv({ SESSION_SECRET: SECRET }, async () => {
      const res = fakeRes();
      const handler = createStatsHandler(sql);
      await handler(fakeReq({ method: 'POST', query: { days: '7' } }) as never, res as never);
      expect(res.statusCode).toBe(405);

      const expired = signSession(SECRET, { u: 'admin', exp: Date.now() - 1 });
      const res2 = await callStats({ days: '7' }, `${SESSION_COOKIE_NAME}=${expired}`);
      expect(res2.statusCode).toBe(401);
    });
  });
});
