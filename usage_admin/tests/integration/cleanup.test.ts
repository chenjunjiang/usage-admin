// 保留期清理集成测试（tasks 1.5）：CRON_SECRET Bearer 校验（未授权 401）
// + 92 天/24h 边界（Asia/Shanghai 对齐）真实删行于测试分支
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createCleanupHandler } from '../../api/cron/cleanup';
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

const SECRET = 'cleanup-integration-cron-secret';

async function insertOldEvent(daysAgo: number, eid: string): Promise<void> {
  await sql.query(
    `INSERT INTO events (event_id, ts, env, product_line, action, ok, err_kind, params)
     VALUES ($1, now() - ($2::int * INTERVAL '1 day'), 'prod', 'qr', 'render', true, NULL, '{}'::jsonb)`,
    [eid, daysAgo],
  );
}

describe('保留期清理 /api/cron/cleanup 集成（真实 Neon 测试分支）', () => {
  it('未授权 401：密钥未配置时一律拒；密钥配置后错误 Bearer 拒', async () => {
    await withEnv({ CRON_SECRET: undefined }, async () => {
      const handler = createCleanupHandler(sql);
      const res = fakeRes();
      await handler(fakeReq({ headers: { authorization: 'Bearer anything' } }) as never, res as never);
      expect(res.statusCode).toBe(401);
    });
    await withEnv({ CRON_SECRET: SECRET }, async () => {
      const handler = createCleanupHandler(sql);
      const res = fakeRes();
      await handler(fakeReq({ headers: { authorization: 'Bearer wrong-secret' } }) as never, res as never);
      expect(res.statusCode).toBe(401);
      const res2 = fakeRes();
      await handler(fakeReq({ headers: {} }) as never, res2 as never);
      expect(res2.statusCode).toBe(401);
    });
  });

  it('92 天边界精确卡界（评审 P1-11）：上海 92 天前日界两侧各 1 小时——界前删、界后留', async () => {
    await withEnv({ CRON_SECRET: SECRET }, async () => {
      const beforeEid = randomHex16();
      const afterEid = randomHex16();
      // boundary = (上海今天::date - 92) 00:00+08；卡界样本在粗粒度样本无法区分 UTC 滚动与上海日对齐处取值
      await sql.query(
        `INSERT INTO events (event_id, ts, env, product_line, action, ok)
         VALUES ($1, (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz - INTERVAL '92 days' - INTERVAL '1 minute'), 'prod', 'qr', 'render', true),
                ($2, (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz - INTERVAL '92 days' + INTERVAL '1 minute'), 'prod', 'qr', 'render', true)`,
        [beforeEid, afterEid],
      );
      const handler = createCleanupHandler(sql);
      const res = fakeRes();
      await handler(fakeReq({ headers: { authorization: `Bearer ${SECRET}` } }) as never, res as never);
      expect(res.statusCode).toBe(200);
      const rows = (await sql.query('SELECT event_id FROM events WHERE event_id IN ($1, $2)', [beforeEid, afterEid])) as Array<{ event_id: string }>;
      expect(rows.map((r) => r.event_id)).toEqual([afterEid]); // 界前删、界后留
    });
  });

  it('92 天边界：93 天前事件被删、91 天前事件保留（上海日对齐滚动）', async () => {
    await withEnv({ CRON_SECRET: SECRET }, async () => {
      const oldEid = randomHex16();
      const keepEid = randomHex16();
      await insertOldEvent(93, oldEid);
      await insertOldEvent(91, keepEid);

      // 登录失败行：25h 前删、2h 前留
      await sql.query(
        `INSERT INTO login_failures (ip_hash, account, ts) VALUES ('aabb', 'admin', now() - INTERVAL '25 hours')`,
        [],
      );
      await sql.query(
        `INSERT INTO login_failures (ip_hash, account, ts) VALUES ('ccdd', 'admin', now() - INTERVAL '2 hours')`,
        [],
      );

      const handler = createCleanupHandler(sql);
      const res = fakeRes();
      await handler(fakeReq({ headers: { authorization: `Bearer ${SECRET}` } }) as never, res as never);
      expect(res.statusCode).toBe(200);
      const body = res.jsonBody as { eventsDeleted: number; loginFailuresDeleted: number };
      expect(body.eventsDeleted).toBeGreaterThanOrEqual(1);
      expect(body.loginFailuresDeleted).toBeGreaterThanOrEqual(1);

      const gone = (await sql.query('SELECT event_id FROM events WHERE event_id = $1', [oldEid])) as unknown[];
      const kept = (await sql.query('SELECT event_id FROM events WHERE event_id = $1', [keepEid])) as unknown[];
      expect(gone).toHaveLength(0);
      expect(kept).toHaveLength(1);

      const lf = (await sql.query('SELECT ip_hash FROM login_failures', [])) as Array<{ ip_hash: string }>;
      expect(lf.map((r) => r.ip_hash)).toEqual(['ccdd']);
    });
  });

  it('方法纪律：PUT → 405', async () => {
    await withEnv({ CRON_SECRET: SECRET }, async () => {
      const handler = createCleanupHandler(sql);
      const res = fakeRes();
      await handler(fakeReq({ method: 'PUT', headers: { authorization: `Bearer ${SECRET}` } }) as never, res as never);
      expect(res.statusCode).toBe(405);
    });
  });
});
