// admin 会话 HMAC 签发/校验单元测试（design D5）
import { describe, expect, it } from 'vitest';
import { SESSION_COOKIE_NAME, parseCookieHeader, signSession, verifySession } from '../lib/session.ts';

const SECRET = 'session-secret-for-tests';
const payload = { u: 'admin', exp: Date.now() + 60_000 };

describe('会话（session）', () => {
  it('签发后可校验通过，返回相同载荷', () => {
    const token = signSession(SECRET, payload);
    expect(verifySession(SECRET, token)).toEqual(payload);
  });

  it('过期载荷 → null', () => {
    const token = signSession(SECRET, { u: 'admin', exp: Date.now() - 1 });
    expect(verifySession(SECRET, token)).toBeNull();
  });

  it('篡改 body → null', () => {
    const token = signSession(SECRET, payload);
    const [body, mac] = token.split('.');
    const forgedBody = Buffer.from(JSON.stringify({ u: 'attacker', exp: payload.exp })).toString('base64url');
    expect(verifySession(SECRET, `${forgedBody}.${mac}`)).toBeNull();
    expect(body).not.toBe(forgedBody);
  });

  it('密钥不符 → null；空密钥 → null', () => {
    const token = signSession(SECRET, payload);
    expect(verifySession('other-secret', token)).toBeNull();
    expect(verifySession('', token)).toBeNull();
  });

  it('畸形 token（无分隔符/垃圾值/非字符串）→ null', () => {
    expect(verifySession(SECRET, 'garbage')).toBeNull();
    expect(verifySession(SECRET, '.abc')).toBeNull();
    expect(verifySession(SECRET, 123 as unknown as string)).toBeNull();
    expect(verifySession(SECRET, undefined)).toBeNull();
  });

  it('cookie 名为 __Host- 前缀常量', () => {
    expect(SESSION_COOKIE_NAME.startsWith('__Host-')).toBe(true);
  });

  it('parseCookieHeader：多 cookie 取键值；无值段跳过', () => {
    const c = parseCookieHeader('a=1; __Host-usage_admin_session=x.y; badseg; =empty');
    expect(c).toEqual({ a: '1', '__Host-usage_admin_session': 'x.y' });
    expect(parseCookieHeader(undefined)).toEqual({});
  });
});
