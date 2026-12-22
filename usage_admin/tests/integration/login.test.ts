// 登录会话集成测试（tasks 3.2）：真实 Neon 测试分支（login_failures 落库 / 锁定 / 全局冷却）
// 覆盖：凭据校验、__Host- Cookie 属性、失败锁定 423+Retry-After、窗口过期放行、全局冷却、Origin 白名单、方法/启动校验纪律
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createLoginHandler } from '../../api/admin/login';
import { default as logoutHandler } from '../../api/admin/logout';
import { verifySession, SESSION_COOKIE_NAME } from '../../lib/session';
import { ipHashOf, recordLoginFailure } from '../../lib/login-guard';
import {
  assertTestMarker,
  cleanTestDb,
  fakeReq,
  fakeRes,
  getTestSqlGuarded,
  loadTestEnv,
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

beforeEach(async () => {
  await sql.query('DELETE FROM login_failures', []);
});

const ADMIN_USER = 'ops-admin';
const ADMIN_PASS = 'correct-horse-battery-staple-0x!'; // 32 字符（≥20 启动校验线）
const SECRET = 'login-integration-session-secret';
const BASE_ENV = { USAGE_ADMIN_USER: ADMIN_USER, USAGE_ADMIN_PASSWORD: ADMIN_PASS, SESSION_SECRET: SECRET };

interface LoginCall {
  headers?: Record<string, string>;
  body?: unknown;
  env?: Record<string, string | undefined>;
}

async function callLogin(over: LoginCall): Promise<ReturnType<typeof fakeRes>> {
  const res = fakeRes();
  const handler = createLoginHandler(sql);
  await handler(fakeReq({ method: 'POST', headers: over.headers ?? {}, body: over.body }) as never, res as never);
  return res;
}

/** 在缺省合格凭据 env 下调用（可覆盖个别变量） */
async function callLoginWithEnv(over: LoginCall): Promise<ReturnType<typeof fakeRes>> {
  let out: ReturnType<typeof fakeRes> | undefined;
  await withEnv({ ...BASE_ENV, ...over.env }, async () => {
    out = await callLogin(over);
  });
  return out as ReturnType<typeof fakeRes>;
}

const goodBody = { username: ADMIN_USER, password: ADMIN_PASS };
const XFF = 'x-forwarded-for';

describe('登录 /api/admin/login 集成（真实 Neon 测试分支）', () => {
  it('正确凭据 → 200 + __Host- Cookie 全属性 + 会话可验证 + 不落失败行', async () => {
    const res = await callLoginWithEnv({ body: goodBody, headers: { [XFF]: '203.0.113.1' } });
    expect(res.statusCode).toBe(200);
    expect(res.jsonBody).toEqual({ ok: true });
    const cookie = res.headers['Set-Cookie'];
    expect(typeof cookie).toBe('string');
    expect(cookie?.startsWith(`${SESSION_COOKIE_NAME}=`)).toBe(true);
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Secure');
    expect(cookie).toContain('SameSite=Strict');
    expect(cookie).toContain('Path=/');
    expect(cookie).toContain('Max-Age=604800');
    const token = (cookie?.split(';')[0] ?? '').slice(`${SESSION_COOKIE_NAME}=`.length);
    const session = verifySession(SECRET, token);
    expect(session?.u).toBe(ADMIN_USER);
    const rows = (await sql.query('SELECT count(*)::int AS n FROM login_failures', [])) as Array<{ n: number }>;
    expect(rows[0]?.n).toBe(0);
  });

  it('错误密码 / 错误用户名 → 同一 401 文案（不透露哪个错）+ 失败行按 ip_hash×账号 落库', async () => {
    const wrongPass = await callLoginWithEnv({
      body: { username: ADMIN_USER, password: 'no-such-password-entirely-wrong!' },
      headers: { [XFF]: '203.0.113.2' },
    });
    expect(wrongPass.statusCode).toBe(401);
    expect(wrongPass.jsonBody).toEqual({ error: 'invalid_credentials' });

    const wrongUser = await callLoginWithEnv({
      body: { username: 'someone-else', password: ADMIN_PASS },
      headers: { [XFF]: '203.0.113.2' },
    });
    expect(wrongUser.statusCode).toBe(401);
    expect(wrongUser.jsonBody).toEqual(wrongPass.jsonBody);

    const rows = (await sql.query(
      'SELECT ip_hash, account FROM login_failures ORDER BY id',
      [],
    )) as Array<{ ip_hash: string; account: string }>;
    expect(rows).toHaveLength(2);
    expect(rows[0]!).toEqual({ ip_hash: ipHashOf('203.0.113.2'), account: ADMIN_USER });
    expect(rows[1]!).toEqual({ ip_hash: ipHashOf('203.0.113.2'), account: 'someone-else' });
  });

  it('同 IP×账号连续 5 次失败 → 第 6 次尝试 423 locked + Retry-After（锁定先于凭据判定）', async () => {
    const headers = { [XFF]: '198.51.100.7' };
    for (let i = 0; i < 5; i++) {
      const res = await callLoginWithEnv({ body: { username: ADMIN_USER, password: `bad-pass-${i}xxxxxxxxxxxx` }, headers });
      expect(res.statusCode).toBe(401);
    }
    // 第 6 次：即使凭据正确也被锁
    const locked = await callLoginWithEnv({ body: goodBody, headers });
    expect(locked.statusCode).toBe(423);
    expect(locked.jsonBody).toEqual({ error: 'locked' });
    const retryAfter = Number(locked.headers['Retry-After']);
    expect(Number.isInteger(retryAfter)).toBe(true);
    expect(retryAfter).toBeGreaterThanOrEqual(1);
    expect(retryAfter).toBeLessThanOrEqual(600); // 窗口 10 分钟

    // 其他 IP 或其他账号不受牵连（IP×账号 维度隔离）
    const otherIp = await callLoginWithEnv({ body: goodBody, headers: { [XFF]: '198.51.100.8' } });
    expect(otherIp.statusCode).toBe(200);
  });

  it('锁定窗口过期（ts 回拨 11 分钟）→ 放行，正确凭据 200', async () => {
    const headers = { [XFF]: '198.51.100.9' };
    for (let i = 0; i < 5; i++) {
      await callLoginWithEnv({ body: { username: ADMIN_USER, password: `bad-pass-${i}xxxxxxxxxxxx` }, headers });
    }
    expect((await callLoginWithEnv({ body: goodBody, headers })).statusCode).toBe(423);
    await sql.query(`UPDATE login_failures SET ts = now() - INTERVAL '11 minutes' WHERE account = $1`, [ADMIN_USER]);
    const res = await callLoginWithEnv({ body: goodBody, headers });
    expect(res.statusCode).toBe(200);
    expect(res.jsonBody).toEqual({ ok: true });
  });

  it('全局冷却：窗口内 20 次失败 → 一律 423（含正确凭据）；最早失败回拨 31 分钟 → 解除', async () => {
    for (let i = 0; i < 20; i++) {
      await recordLoginFailure(sql, `deadbeef${String(i).padStart(8, '0')}`, `attacker-${i}`);
    }
    const res = await callLoginWithEnv({ body: goodBody, headers: { [XFF]: '203.0.113.30' } });
    expect(res.statusCode).toBe(423);
    expect(res.jsonBody).toEqual({ error: 'locked' });
    const retryAfter = Number(res.headers['Retry-After']);
    expect(Number.isInteger(retryAfter)).toBe(true);
    expect(retryAfter).toBeGreaterThanOrEqual(1);
    expect(retryAfter).toBeLessThanOrEqual(1800); // 冷却 30 分钟

    // 最早失败行移出冷却窗口 → 全局计数仍 ≥20 但 earliest+30min ≤ now → 放行
    await sql.query(
      `UPDATE login_failures SET ts = now() - INTERVAL '31 minutes' WHERE account = 'attacker-0'`,
      [],
    );
    const ok = await callLoginWithEnv({ body: goodBody, headers: { [XFF]: '203.0.113.30' } });
    expect(ok.statusCode).toBe(200);
  });

  it('Origin 校验：陌生源 403；生产同源放行；localhost 需 ALLOW_LOCALHOST_ORIGIN=1；无 Origin 放行', async () => {
    const evil = await callLoginWithEnv({ body: goodBody, headers: { origin: 'https://evil.example' } });
    expect(evil.statusCode).toBe(403);
    expect(evil.jsonBody).toEqual({ error: 'origin_forbidden' });

    const prod = await callLoginWithEnv({ body: goodBody, headers: { origin: 'https://admin.snapdiff.app' } });
    expect(prod.statusCode).toBe(200);

    const localDenied = await callLoginWithEnv({
      body: goodBody,
      headers: { origin: 'http://localhost:5173' },
      env: { ALLOW_LOCALHOST_ORIGIN: undefined },
    });
    expect(localDenied.statusCode).toBe(403);

    const localAllowed = await callLoginWithEnv({
      body: goodBody,
      headers: { origin: 'http://localhost:5173' },
      env: { ALLOW_LOCALHOST_ORIGIN: '1' },
    });
    expect(localAllowed.statusCode).toBe(200);

    const noOrigin = await callLoginWithEnv({ body: goodBody });
    expect(noOrigin.statusCode).toBe(200);
  });

  it('方法与启动校验纪律：GET 405；缺凭据 env 503；弱密码 503；body 缺字段 400', async () => {
    const get = fakeRes();
    const handler = createLoginHandler(sql);
    await handler(fakeReq({ method: 'GET' }) as never, get as never);
    expect(get.statusCode).toBe(405);

    const missingEnv = await callLoginWithEnv({ body: goodBody, env: { USAGE_ADMIN_PASSWORD: undefined } });
    expect(missingEnv.statusCode).toBe(503);
    expect(missingEnv.jsonBody).toEqual({ error: 'login_unavailable' });

    const weak = await callLoginWithEnv({ body: goodBody, env: { USAGE_ADMIN_PASSWORD: 'short' } });
    expect(weak.statusCode).toBe(503);
    expect(weak.jsonBody).toEqual({ error: 'login_unavailable' });

    const noBody = await callLoginWithEnv({ body: {} });
    expect(noBody.statusCode).toBe(400);
    expect(noBody.jsonBody).toEqual({ error: 'missing_credentials' });

    const halfBody = await callLoginWithEnv({ body: { username: ADMIN_USER } });
    expect(halfBody.statusCode).toBe(400);
  });
});

describe('登出 /api/admin/logout', () => {
  it('POST → 200 + 同名 Cookie Max-Age=0 过期覆盖；GET → 405', async () => {
    const res = fakeRes();
    await logoutHandler(fakeReq({ method: 'POST' }) as never, res as never);
    expect(res.statusCode).toBe(200);
    expect(res.jsonBody).toEqual({ ok: true });
    const cookie = res.headers['Set-Cookie'];
    expect(cookie?.startsWith(`${SESSION_COOKIE_NAME}=`)).toBe(true);
    expect(cookie).toContain('Max-Age=0');
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('Secure');
    expect(cookie).toContain('SameSite=Strict');

    const get = fakeRes();
    await logoutHandler(fakeReq({ method: 'GET' }) as never, get as never);
    expect(get.statusCode).toBe(405);
  });
});
