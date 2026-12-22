// admin 会话：HMAC 签名 cookie 的签发与校验（design D5）
// cookie 形态：__Host-usage_admin_session = base64url(payloadJson) + '.' + base64url(HMAC-SHA256)
// 有效期 7 天；校验含过期判定与常量时间 MAC 比对；密钥从 SESSION_SECRET 读取
import { createHmac, timingSafeEqual } from 'node:crypto';

export interface SessionPayload {
  /** 管理员用户名 */
  u: string;
  /** 过期时间（epoch 毫秒） */
  exp: number;
}

export const SESSION_COOKIE_NAME = '__Host-usage_admin_session';
export const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function signSession(secret: string, payload: SessionPayload): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const mac = createHmac('sha256', secret).update(body).digest('base64url');
  return `${body}.${mac}`;
}

export function verifySession(secret: string, token: string | undefined | null): SessionPayload | null {
  if (!secret || !token || typeof token !== 'string') return null;
  const idx = token.indexOf('.');
  if (idx <= 0) return null;
  const body = token.slice(0, idx);
  const mac = token.slice(idx + 1);
  const expected = createHmac('sha256', secret).update(body).digest('base64url');
  const a = Buffer.from(mac, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as Partial<SessionPayload>;
    if (typeof payload.exp !== 'number' || typeof payload.u !== 'string') return null;
    if (payload.exp <= Date.now()) return null;
    return { u: payload.u, exp: payload.exp };
  } catch {
    return null;
  }
}

/** 解析 Cookie 头为键值表（同名取首值不覆盖——评审 P2-3；HTTP/2 多值头合并后解析；值为 base64url 安全字符集） */
export function parseCookieHeader(header: string | string[] | undefined): Record<string, string> {
  const raw = Array.isArray(header) ? header.join('; ') : header;
  const out: Record<string, string> = {};
  if (!raw) return out;
  for (const part of raw.split(';')) {
    const eq = part.indexOf('=');
    if (eq <= 0) continue;
    const k = part.slice(0, eq).trim();
    const v = part.slice(eq + 1).trim();
    if (k && !Object.hasOwn(out, k)) out[k] = v;
  }
  return out;
}
