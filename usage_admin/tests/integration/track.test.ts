// ingest 端点集成测试（tasks 1.3/1.4）：本地 ingest handler + 真实 Neon 测试分支（原则 6 零 Mock 零跳过）
// 环境守卫：DATABASE_URL_TEST 未设置/指向非测试库即失败；测试前后清空测试库（原则 7）
// 生产测试令牌不参与本套件（design D2：集成测试一律连测试分支）
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createTrackHandler } from '../../api/track';
import { recordEvent } from '../../lib/store';
import type { StoredEvent } from '../../lib/ingest';
import {
  SENTINEL,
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

let sql!: Sql; // beforeAll 内赋值（确定赋值断言）

beforeAll(async () => {
  loadTestEnv();
  sql = getTestSqlGuarded();
  await assertTestMarker(sql);
  await cleanTestDb(sql);
  trackHandler = createTrackHandler(sql); // sql 就绪后绑定
});

afterAll(async () => {
  await cleanTestDb(sql);
});

// P0-4：工厂注入测试库——default 已绑生产库，集成测试绝不走生产连接
let trackHandler: ReturnType<typeof createTrackHandler>;

const TOKENS = {
  INGEST_TOKEN_QR_TEST: 'local-qr-test-token',
  INGEST_TOKEN_WM_TEST: 'local-wm-test-token',
  INGEST_TOKEN_CMP_TEST: 'local-cmp-test-token',
  INGEST_TOKEN_SCAN_TEST: 'local-scan-test-token',
};

const HEX16 = 'a1b2c3d4e5f60718';

const ev = (over: Partial<StoredEvent>): StoredEvent => ({
  event_id: randomHex16(),
  env: 'test',
  product_line: 'qr',
  action: 'render',
  ok: true,
  err_kind: null,
  params: {},
  subject_kind: null,
  subject_hash: null,
  ...over,
});

async function oneRow(eventId: string): Promise<Record<string, unknown> | undefined> {
  const rows = (await sql.query('SELECT * FROM events WHERE event_id = $1', [eventId])) as Array<
    Record<string, unknown>
  >;
  return rows[0];
}

async function sentinelCount(): Promise<number> {
  const rows = (await sql.query(
    `SELECT count(*)::int AS n FROM events WHERE to_jsonb(events)::text LIKE '%PRIVACY-SENTINEL%'`,
    [],
  )) as Array<{ n: number }>;
  return rows[0]?.n ?? 0;
}

async function todayCounter(env: string, line: string): Promise<number> {
  const rows = (await sql.query(
    `SELECT n::int AS n FROM counters WHERE env = $1 AND product_line = $2 AND day = (now() AT TIME ZONE 'Asia/Shanghai')::date`,
    [env, line],
  )) as Array<{ n: number }>;
  return rows[0]?.n ?? 0;
}

describe('ingest /api/track 集成（真实 Neon 测试分支）', () => {
  it('测试令牌通道 qr 事件落库：env=test、档位保留、X-Event-Id 响应头、计数器递增', async () => {
    await withEnv(TOKENS, async () => {
      const eid = randomHex16();
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { authorization: 'Bearer local-qr-test-token', origin: 'https://evil.example' },
          body: JSON.stringify({ event_id: eid, product_line: 'qr', action: 'render', ok: true, params: { type: 'code128', size: '500' } }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(200);
      expect(res.headers['X-Event-Id']).toBe(eid);
      const row = await oneRow(eid);
      expect(row).toBeDefined();
      expect(row?.env).toBe('test');
      expect(row?.product_line).toBe('qr');
      expect(row?.action).toBe('render');
      expect(row?.ok).toBe(true);
      expect(row?.params).toEqual({ type: 'code128', size: '500' });
      expect(row?.subject_kind).toBeNull();
      expect(await todayCounter('test', 'qr')).toBeGreaterThanOrEqual(1);
    });
  });

  it('qr 事件带合法 subject_hash → subject_kind=tenant_key 派生落库', async () => {
    await withEnv(TOKENS, async () => {
      const eid = randomHex16();
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { authorization: 'Bearer local-qr-test-token' },
          body: JSON.stringify({ event_id: eid, product_line: 'qr', action: 'render', ok: true, subject_hash: HEX16 }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(200);
      const row = await oneRow(eid);
      expect(row?.subject_hash).toBe(HEX16);
      expect(row?.subject_kind).toBe('tenant_key');
    });
  });

  it('未知令牌 → 401，响应不含所呈令牌内容', async () => {
    await withEnv(TOKENS, async () => {
      const res = fakeRes();
      await trackHandler(
        fakeReq({ headers: { authorization: 'Bearer wrong-token-value' }, body: '{}' }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(401);
      expect(JSON.stringify(res.jsonBody)).not.toContain('wrong-token-value');
    });
  });

  it('哨兵值：顶层未知字段整事件 4xx；库内全字段无哨兵；错误响应无哨兵', async () => {
    await withEnv(TOKENS, async () => {
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { authorization: 'Bearer local-qr-test-token' },
          body: JSON.stringify({
            event_id: randomHex16(),
            product_line: 'qr',
            action: 'render',
            ok: true,
            data: SENTINEL,
          }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(400);
      expect(JSON.stringify(res.jsonBody)).not.toContain(SENTINEL);
      expect(await sentinelCount()).toBe(0);
    });
  });

  it('哨兵值（wm params 内 text/src 键）剥离后入库，库内无哨兵', async () => {
    await withEnv(TOKENS, async () => {
      const eid = randomHex16();
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { authorization: 'Bearer local-wm-test-token' },
          body: JSON.stringify({
            event_id: eid,
            product_line: 'wm',
            action: 'render',
            ok: true,
            params: { type: 'text', pos: 'tl', text: SENTINEL, src: SENTINEL },
          }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(200);
      const row = await oneRow(eid);
      expect(row?.params).toEqual({ type: 'text', pos: 'tl' });
      expect(JSON.stringify(row)).not.toContain(SENTINEL);
      expect(await sentinelCount()).toBe(0);
    });
  });

  it('不持久化 Cookie/IP/UA/Referer：events 表结构封闭，无任何请求头类列', async () => {
    const rows = (await sql.query(
      `SELECT column_name FROM information_schema.columns WHERE table_name = 'events' ORDER BY column_name`,
      [],
    )) as Array<{ column_name: string }>;
    const cols = rows.map((r) => r.column_name).sort();
    expect(cols).toEqual([
      'action',
      'env',
      'err_kind',
      'event_id',
      'id',
      'ok',
      'params',
      'product_line',
      'reserved',
      'subject_hash',
      'subject_kind',
      'ts',
    ]);
    for (const banned of ['cookie', 'ip', 'user_agent', 'referer', 'ua', 'data', 'src', 'text']) {
      expect(cols).not.toContain(banned);
    }
  });

  it('HTTP 幂等重放（评审 P0-3）：同一 event_id 二次 POST → 200（不再误报 429）', async () => {
    await withEnv(TOKENS, async () => {
      const eid = randomHex16();
      const mk = () => {
        const res = fakeRes();
        return trackHandler(
          fakeReq({
            headers: { authorization: 'Bearer local-qr-test-token' },
            body: JSON.stringify({ event_id: eid, product_line: 'qr', action: 'render', ok: true, params: { type: 'qr' } }),
          }) as never,
          res as never,
        ).then(() => res);
      };
      const first = await mk();
      const second = await mk();
      expect(first.statusCode).toBe(200);
      expect(second.statusCode).toBe(200); // 幂等重试=200，不误报 429 daily_limit_reached
      const rows = (await sql.query('SELECT count(*)::int AS n FROM events WHERE event_id = $1', [eid])) as Array<{ n: number }>;
      expect(rows[0]?.n).toBe(1); // 库内仍一行
    });
  });

  it('prod 令牌 HTTP 端到端（评审 P0-4）：prod 令牌 → env=prod 桶（同库分桶，注入测试库执行）', async () => {
    await withEnv({ ...TOKENS, INGEST_TOKEN_QR: 'local-qr-prod-token' }, async () => {
      const eid = randomHex16();
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { authorization: 'Bearer local-qr-prod-token', origin: 'https://evil.example' }, // 令牌通道忽略 Origin
          body: JSON.stringify({ event_id: eid, product_line: 'qr', action: 'render', ok: true, params: { type: 'qr', size: '300', ec: 'H' } }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(200);
      const row = await oneRow(eid);
      expect(row?.env).toBe('prod'); // env 由令牌派生（同库 events.env 分桶）
      // 桶隔离：test 计数不受 prod 写入影响（counters 按 env×线×日）
      expect(await todayCounter('prod', 'qr')).toBeGreaterThanOrEqual(1);
    });
  });

  it('损坏 JSON（评审 P1-4）：字符串体解析失败 → 400 invalid_json（不再 500）', async () => {
    await withEnv(TOKENS, async () => {
      const res = fakeRes();
      await trackHandler(
        fakeReq({ headers: { authorization: 'Bearer local-qr-test-token' }, body: '{oops' }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(400);
      expect(res.jsonBody).toEqual({ error: 'invalid_json' });
    });
  });

  it('损坏 JSON（评审定点确认）：req.body 读取本身抛错 → 400 invalid_payload（命中 extractRawBody catch 分支）', async () => {
    await withEnv(TOKENS, async () => {
      const req = fakeReq({ headers: { authorization: 'Bearer local-qr-test-token' } }) as unknown as Record<string, unknown>;
      Object.defineProperty(req, 'body', {
        get() {
          throw new Error('simulated @vercel/node parser failure');
        },
        enumerable: true,
      });
      const res = fakeRes();
      await trackHandler(req as never, res as never);
      expect(res.statusCode).toBe(400);
      expect(res.jsonBody).toEqual({ error: 'invalid_payload' });
    });
  });

  it('浏览器通道 subject_hash: null（复核 P1-3）：出现即拒（含 null 形态）', async () => {
    await withEnv({ ALLOW_LOCALHOST_ORIGIN: '1' }, async () => {
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { origin: 'http://localhost:5173' },
          body: JSON.stringify({ event_id: randomHex16(), product_line: 'print_dock', action: 'visit', ok: true, subject_hash: null }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(400);
      expect(res.jsonBody).toEqual({ error: 'subject_forbidden' });
    });
  });

  it('content-length 超限（评审 P1-4）：预检查 → 413（解析前置）', async () => {
    await withEnv(TOKENS, async () => {
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { authorization: 'Bearer local-qr-test-token', 'content-length': '9999' },
          body: JSON.stringify({ event_id: randomHex16(), product_line: 'qr', action: 'render', ok: true }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(413);
    });
  });

  it('scan 线非空 subject_hash → 400 subject_forbidden，不落库', async () => {
    await withEnv(TOKENS, async () => {
      const eid = randomHex16();
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { authorization: 'Bearer local-scan-test-token' },
          body: JSON.stringify({ event_id: eid, product_line: 'scan', action: 'decode', ok: true, subject_hash: HEX16 }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(400);
      expect(res.jsonBody).toEqual({ error: 'subject_forbidden' });
      expect(await oneRow(eid)).toBeUndefined();
    });
  });

  it('浏览器 Origin 通道：localhost + 显式开关 → print_dock visit 落 test 桶', async () => {
    await withEnv({ ...TOKENS, ALLOW_LOCALHOST_ORIGIN: '1' }, async () => {
      const eid = randomHex16();
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { origin: 'http://localhost:5173' },
          body: JSON.stringify({ event_id: eid, product_line: 'print_dock', action: 'visit', ok: true }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(200);
      const row = await oneRow(eid);
      expect(row?.env).toBe('test');
      expect(row?.product_line).toBe('print_dock');
    });
  });

  it('浏览器通道：陌生 Origin 403；缺 Origin 403；带 subject_hash 400', async () => {
    await withEnv({ ALLOW_LOCALHOST_ORIGIN: '1' }, async () => {
      const mk = async (origin: string | undefined, withSubject: boolean): Promise<number> => {
        const res = fakeRes();
        const body: Record<string, unknown> = {
          event_id: randomHex16(),
          product_line: 'print_dock',
          action: 'visit',
          ok: true,
        };
        if (withSubject) body.subject_hash = '';
        await trackHandler(fakeReq({ headers: origin ? { origin } : {}, body: JSON.stringify(body) }) as never, res as never);
        return res.statusCode as number;
      };
      expect(await mk('https://evil.example', false)).toBe(403);
      expect(await mk(undefined, false)).toBe(403);
      expect(await mk('http://localhost:5173', true)).toBe(400);
    });
  });

  it('deadline 自愈（点名场景一）：deadline 已报 → 同 event_id 补发 ok=true 修正为成功', async () => {
    const e = ev({ ok: false, err_kind: 'deadline' });
    await recordEvent(sql, e, 100000);
    const healed = await recordEvent(sql, { ...e, ok: true, err_kind: null }, 100000);
    expect(healed.rateLimited).toBe(false); // 未超限；自愈写入以库行断言为准
    const row = await oneRow(e.event_id);
    expect(row?.ok).toBe(true);
    expect(row?.err_kind).toBeNull();
  });

  it('deadline 重试不自翻（点名场景二）：deadline 再次上报不改变既有记录', async () => {
    const e = ev({ ok: false, err_kind: 'deadline' });
    await recordEvent(sql, e, 100000);
    const again = await recordEvent(sql, { ...e, ok: false, err_kind: 'deadline' }, 100000);
    expect(again.rateLimited).toBe(false); // 幂等重试非超限；不改变既有记录由库行断言承载
    const row = await oneRow(e.event_id);
    expect(row?.ok).toBe(false);
    expect(row?.err_kind).toBe('deadline');
  });

  it('跨线不改写（点名场景三）：qr deadline 记录不被 wm 成功事件改写', async () => {
    const e = ev({ ok: false, err_kind: 'deadline' });
    await recordEvent(sql, e, 100000);
    const cross = await recordEvent(
      sql,
      { ...e, product_line: 'wm', ok: true, err_kind: null },
      100000,
    );
    expect(cross.rateLimited).toBe(false);
    const rows = (await sql.query('SELECT * FROM events WHERE event_id = $1', [e.event_id])) as Array<
      Record<string, unknown>
    >;
    expect(rows).toHaveLength(1);
    expect(rows[0]?.product_line).toBe('qr');
    expect(rows[0]?.ok).toBe(false);
    expect(rows[0]?.err_kind).toBe('deadline');
  });

  it('跨环境不改写（点名场景四）：test deadline 记录不被 prod 成功事件改写（同库唯一键，不产生第二行）', async () => {
    const e = ev({ ok: false, err_kind: 'deadline' });
    await recordEvent(sql, e, 100000);
    const crossEnv = await recordEvent(
      sql,
      { ...e, env: 'prod', ok: true, err_kind: null },
      100000,
    );
    expect(crossEnv.rateLimited).toBe(false);
    const rows = (await sql.query('SELECT * FROM events WHERE event_id = $1', [e.event_id])) as Array<
      Record<string, unknown>
    >;
    expect(rows).toHaveLength(1);
    expect(rows[0]?.env).toBe('test');
    expect(rows[0]?.err_kind).toBe('deadline');
  });

  it('按线日写入上限：test 线限额 3 → 第 4 件 429（含 X-Event-Id），计数器如实记 4', async () => {
    await withEnv({ ...TOKENS, INGEST_DAILY_LIMIT_TEST_QR: '3' }, async () => {
      await sql.query('DELETE FROM counters', []);
      const fire = async (eid: string): Promise<number> => {
        const res = fakeRes();
        await trackHandler(
          fakeReq({
            headers: { authorization: 'Bearer local-qr-test-token' },
            body: JSON.stringify({ event_id: eid, product_line: 'qr', action: 'render', ok: true }),
          }) as never,
          res as never,
        );
        return res.statusCode as number;
      };
      expect(await fire(randomHex16())).toBe(200);
      expect(await fire(randomHex16())).toBe(200);
      expect(await fire(randomHex16())).toBe(200);
      const overEid = randomHex16();
      const res = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { authorization: 'Bearer local-qr-test-token' },
          body: JSON.stringify({ event_id: overEid, product_line: 'qr', action: 'render', ok: true }),
        }) as never,
        res as never,
      );
      expect(res.statusCode).toBe(429);
      expect(res.headers['X-Event-Id']).toBe(overEid);
      expect(await todayCounter('test', 'qr')).toBe(4);
    });
  });

  it('2KB 原始字节上限：超限 413；非法 JSON 400', async () => {
    await withEnv(TOKENS, async () => {
      const bigRes = fakeRes();
      await trackHandler(
        fakeReq({
          headers: { authorization: 'Bearer local-qr-test-token' },
          body: `{"x":"${'a'.repeat(3000)}"}`,
        }) as never,
        bigRes as never,
      );
      expect(bigRes.statusCode).toBe(413);

      const badRes = fakeRes();
      await trackHandler(
        fakeReq({ headers: { authorization: 'Bearer local-qr-test-token' }, body: '{oops' }) as never,
        badRes as never,
      );
      expect(badRes.statusCode).toBe(400);
    });
  });

  it('方法与通道纪律：GET → 405', async () => {
    const res = fakeRes();
    await trackHandler(fakeReq({ method: 'GET' }) as never, res as never);
    expect(res.statusCode).toBe(405);
  });
});
