// admin 登录端点 /api/admin/login（design D5，tasks 3.2）
// 固定管理员用户名 + 高熵密码（启动校验 ≥20 位 + SESSION_SECRET ≥32）→ __Host- Cookie（HttpOnly+Secure+SameSite=Strict+7 天）
// 失败锁定落库（account 一律为固定管理员账号，绝不落客户端输入——评审 P0-5）
// 工厂模式：集成测试以 createLoginHandler(测试库连接) 注入真实 Neon 测试分支
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { timingSafeStringEqual, firstOf } from '../../lib/util';
import { signSession, SESSION_COOKIE_NAME, SESSION_TTL_MS } from '../../lib/session';
import { ipHashOf, checkLoginAllowed, recordLoginFailure } from '../../lib/login-guard';
import { originAllowed } from '../../lib/origin';
import { getProdSql, type Sql } from '../../lib/db';

const USER_MAX = 200;
const PASS_MAX = 500;

/** 启动校验：密码 ≥20 位、SESSION_SECRET ≥32 位（P0-6：缺失/弱密钥拒绝服务，日志只含变量名） */
function credentialsReady(): { ok: boolean; problem?: string } {
  const user = process.env.USAGE_ADMIN_USER ?? '';
  const pass = process.env.USAGE_ADMIN_PASSWORD ?? '';
  const secret = process.env.SESSION_SECRET ?? '';
  if (!user || !pass) return { ok: false, problem: 'missing_env:USAGE_ADMIN_USER/USAGE_ADMIN_PASSWORD' };
  if (pass.length < 20) return { ok: false, problem: 'weak_password:USAGE_ADMIN_PASSWORD(<20)' };
  if (secret.length < 32) return { ok: false, problem: 'weak_or_missing_secret:SESSION_SECRET(<32)' };
  return { ok: true };
}

function fail(res: VercelResponse, status: number, code: string): VercelResponse {
  res.setHeader('Cache-Control', 'no-store');
  return res.status(status).json({ error: code });
}

export function createLoginHandler(sql: Sql) {
  return async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
    if (req.method !== 'POST') return fail(res, 405, 'method_not_allowed');
    if (!originAllowed(firstOf(req.headers.origin))) return fail(res, 403, 'origin_forbidden');
    const cred = credentialsReady();
    if (!cred.ok) {
      console.error(`login_unavailable:${cred.problem}`); // 只含变量名，不含值
      return fail(res, 503, 'login_unavailable');
    }

    // 损坏 JSON：Vercel 内置解析器抛错/字符串体解析失败一律 400（评审 P1-4.3）
    let body: unknown;
    try {
      const raw = req.body;
      body = typeof raw === 'string' ? JSON.parse(raw) : raw;
    } catch {
      return fail(res, 400, 'invalid_json');
    }
    const b = (body ?? {}) as { username?: unknown; password?: unknown };
    const username = typeof b.username === 'string' ? b.username.trim() : '';
    const password = typeof b.password === 'string' ? b.password : '';
    if (!username || !password) return fail(res, 400, 'missing_credentials');
    if (username.length > USER_MAX || password.length > PASS_MAX) return fail(res, 400, 'invalid_request'); // P0-5 长度上限

    // 锁定维度 = IP 假名 × 固定管理员账号（spec：绝不以客户端输入计数/落库——P0-5）
    const account = process.env.USAGE_ADMIN_USER ?? '';
    const ipHash = ipHashOf(req.headers['x-forwarded-for']); // 直传（多值头合并语义在 ipHashOf 内——复核新 P2-1）
    let lock: Awaited<ReturnType<typeof checkLoginAllowed>>;
    try {
      lock = await checkLoginAllowed(sql, ipHash, account);
    } catch {
      return fail(res, 503, 'store_unavailable');
    }
    if (!lock.allowed) {
      if (lock.retryAfterSec) res.setHeader('Retry-After', String(lock.retryAfterSec));
      return fail(res, 423, 'locked');
    }

    const expectedUser = process.env.USAGE_ADMIN_USER ?? '';
    const expectedPass = process.env.USAGE_ADMIN_PASSWORD ?? '';
    const userOk = timingSafeStringEqual(username, expectedUser);
    const passOk = timingSafeStringEqual(password, expectedPass);

    if (!(userOk && passOk)) {
      try {
        await recordLoginFailure(sql, ipHash, account);
      } catch {
        // 失败锁定为尽力而为，落库失败不阻断响应（密码高熵是主防线）
      }
      // 统一文案：不透露用户名与密码哪个错
      return fail(res, 401, 'invalid_credentials');
    }

    const token = signSession(process.env.SESSION_SECRET ?? '', { u: username, exp: Date.now() + SESSION_TTL_MS });
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader(
      'Set-Cookie',
      `${SESSION_COOKIE_NAME}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}`,
    );
    return res.status(200).json({ ok: true });
  };
}

/** 惰性绑定生产库（模块加载期不读连接串） */
export default async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
  return createLoginHandler(getProdSql())(req, res);
}
