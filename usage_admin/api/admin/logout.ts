// admin 登出端点 /api/admin/logout：过期 Cookie（HttpOnly Cookie JS 不可删，须服务端 Set-Cookie 覆盖）
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { SESSION_COOKIE_NAME } from '../../lib/session';

export default async function handler(req: VercelRequest, res: VercelResponse): Promise<VercelResponse> {
  if (req.method !== 'POST') {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(405).json({ error: 'method_not_allowed' });
  }
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Set-Cookie', `${SESSION_COOKIE_NAME}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`);
  return res.status(200).json({ ok: true });
}
