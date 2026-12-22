// 登录失败锁定（design D5，tasks 3.2）：落库 login_failures（ip_hash × 账号）
// 同 IP×账号 5 次/10 分钟 → 锁定至窗口最早失败+10min；全局 20 次/小时 → 冷却 30 分钟
// 应急解锁 = 清理窗口内全部失败行（运维手册记载，无 UI）
import { createHash } from 'node:crypto';
import type { Sql } from './db';

export interface LockCheck {
  allowed: boolean;
  /** 被锁时的剩余秒数（用于 Retry-After） */
  retryAfterSec?: number;
  reason?: 'ip_locked' | 'global_cooldown';
}

const IP_WINDOW_MIN = 10;
const IP_MAX = 5;
const GLOBAL_WINDOW_MIN = 60;
const GLOBAL_MAX = 20;
const COOLDOWN_MIN = 30;

function sha256First16(input: string): string {
  return createHash('sha256').update(input, 'utf8').digest('hex').slice(0, 16);
}

/** ip_hash：SHA-256 前 16 位小写 hex（OQ ⑫：x-forwarded-for 可信度实施时核实，取首段） */
export function ipHashOf(xff: string | string[] | undefined): string {
  const raw = Array.isArray(xff) ? xff[0] : xff;
  const first = (raw ?? '').split(',')[0]?.trim() ?? '';
  return sha256First16(first || 'unknown');
}

export async function checkLoginAllowed(sql: Sql, ipHash: string, account: string): Promise<LockCheck> {
  // 全局冷却优先判定（窗口内最早失败 + 30min > now → 冷却中）
  const globalRows = (await sql.query(
    `SELECT count(*)::int AS n, min(ts) AS earliest FROM login_failures WHERE ts > now() - ($1::int * INTERVAL '1 minute')`,
    [GLOBAL_WINDOW_MIN],
  )) as Array<{ n: number; earliest: string | null }>;
  const g = globalRows[0];
  if (g && g.n >= GLOBAL_MAX && g.earliest) {
    const earliestMs = new Date(g.earliest).getTime();
    const untilMs = earliestMs + COOLDOWN_MIN * 60_000;
    const retry = Math.ceil((untilMs - Date.now()) / 1000);
    if (retry > 0) return { allowed: false, retryAfterSec: Math.max(1, retry), reason: 'global_cooldown' };
  }
  // IP×账号 窗口锁定
  const ipRows = (await sql.query(
    `SELECT count(*)::int AS n, min(ts) AS earliest FROM login_failures
     WHERE ip_hash = $1 AND account = $2 AND ts > now() - ($3::int * INTERVAL '1 minute')`,
    [ipHash, account, IP_WINDOW_MIN],
  )) as Array<{ n: number; earliest: string | null }>;
  const ip = ipRows[0];
  if (ip && ip.n >= IP_MAX && ip.earliest) {
    const earliestMs = new Date(ip.earliest).getTime();
    const untilMs = earliestMs + IP_WINDOW_MIN * 60_000;
    const retry = Math.ceil((untilMs - Date.now()) / 1000);
    if (retry > 0) return { allowed: false, retryAfterSec: Math.max(1, retry), reason: 'ip_locked' };
  }
  return { allowed: true };
}

export async function recordLoginFailure(sql: Sql, ipHash: string, account: string): Promise<void> {
  await sql.query(`INSERT INTO login_failures (ip_hash, account) VALUES ($1, $2)`, [ipHash, account]);
}
