// 登录失败锁定（design D5，tasks 3.2）：落库 login_failures（ip_hash × 固定管理员账号）
// 同 IP×账号 5 次/10 分钟 → 锁定至窗口最早失败+10min；全局 20 次/小时 → 冷却 30 分钟（自最近一次失败起算）
// 应急解锁 = 清理窗口内全部失败行（运维手册记载，无 UI）
// 门控 3 评审修正（P0-1/P0-5/P1-10）：全局冷却改 max(ts) 判定（旧 min(ts) 可被 31min 前锚点+快速失败瘫痪）；
// retry 全部改 SQL 侧 EXTRACT(EPOCH) 计算（消除 DB/Serverless 双时钟）；ipHashOf 取 XFF 末段（Vercel 追加真实 IP 在末尾，首段客户端可伪造）
import { createHash } from 'node:crypto';
import type { Sql } from './db';

export interface LockCheck {
  allowed: boolean;
  /** 被锁时的剩余秒数（SQL 侧计算，用于 Retry-After） */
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

/** ip_hash：SHA-256 前 16 位小写 hex。取 x-forwarded-for **末段**——
    Vercel 把真实客户端 IP 追加在末尾，首段为客户端可伪造值（OQ ⑫ 实施核实：P1-10） */
export function ipHashOf(xff: string | string[] | undefined): string {
  const raw = Array.isArray(xff) ? xff.join(',') : xff;
  const segments = (raw ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const last = segments[segments.length - 1] ?? 'unknown';
  return sha256First16(last);
}

export async function checkLoginAllowed(sql: Sql, ipHash: string, account: string): Promise<LockCheck> {
  // 全局冷却优先判定：窗口（60min）内失败数 ≥20 且最近一次失败 +30min 未到 → 冷却中。
  // max(ts) 判定使「旧锚点 + 快速失败」无法提前解除（P0-1）；retry 由 DB 时钟计算（P1-10 双时钟）
  const globalRows = (await sql.query(
    `SELECT count(*)::int AS n,
            CEIL(EXTRACT(EPOCH FROM (max(ts) + ($2::int * INTERVAL '1 minute') - now())))::int AS retry_sec
     FROM login_failures WHERE ts > now() - ($1::int * INTERVAL '1 minute')`,
    [GLOBAL_WINDOW_MIN, COOLDOWN_MIN],
  )) as Array<{ n: number; retry_sec: number | null }>;
  const g = globalRows[0];
  if (g && g.n >= GLOBAL_MAX && g.retry_sec !== null && g.retry_sec > 0) {
    return { allowed: false, retryAfterSec: Math.max(1, g.retry_sec), reason: 'global_cooldown' };
  }
  // IP×账号 窗口锁定：最早失败 +10min 自动解除（spec Scenario「锁定于 10 分钟后自动解除」）
  const ipRows = (await sql.query(
    `SELECT count(*)::int AS n,
            CEIL(EXTRACT(EPOCH FROM (min(ts) + ($3::int * INTERVAL '1 minute') - now())))::int AS retry_sec
     FROM login_failures WHERE ip_hash = $1 AND account = $2 AND ts > now() - ($3::int * INTERVAL '1 minute')`,
    [ipHash, account, IP_WINDOW_MIN],
  )) as Array<{ n: number; retry_sec: number | null }>;
  const ip = ipRows[0];
  if (ip && ip.n >= IP_MAX && ip.retry_sec !== null && ip.retry_sec > 0) {
    return { allowed: false, retryAfterSec: Math.max(1, ip.retry_sec), reason: 'ip_locked' };
  }
  return { allowed: true };
}

/** 失败落库：account 一律为固定管理员账号（由调用侧传入 USAGE_ADMIN_USER，绝不落客户端输入——P0-5） */
export async function recordLoginFailure(sql: Sql, ipHash: string, account: string): Promise<void> {
  await sql.query(`INSERT INTO login_failures (ip_hash, account) VALUES ($1, $2)`, [ipHash, account]);
}
