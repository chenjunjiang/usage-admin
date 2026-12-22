// API 封装：/api/admin/stats 查询 + 登录/登出（同源 cookie 自动携带，无需 credentials 选项）
export interface CurveRow {
  bucket: string;
  total: number;
  errors: number;
}

export interface SubjectRow {
  subject_kind: string | null;
  subject_hash: string;
  n: number;
  last_ts?: string;
}

export interface LimitHit {
  env: string;
  product_line: string;
  n: number;
}

export interface StatsResponse {
  days: number;
  bucket: string;
  line: string | null;
  curves: CurveRow[];
  distribution: Record<string, Record<string, number>>;
  subjects: SubjectRow[];
  limit_hits: LimitHit[];
}

export type Bucket = 'day' | 'hour';

/** API 错误：携带状态码与 Retry-After（登录锁定倒计时用） */
export class ApiError extends Error {
  status: number;
  retryAfterSec?: number;
  constructor(status: number, retryAfterSec?: number) {
    super(`api_error_${status}`);
    this.status = status;
    this.retryAfterSec = retryAfterSec;
  }
}

async function raise(res: Response): Promise<never> {
  const ra = res.headers.get('Retry-After');
  const retry = ra !== null && /^\d+$/.test(ra) ? Number(ra) : undefined;
  throw new ApiError(res.status, retry);
}

export async function fetchStats(days: number, bucket: Bucket, line: string): Promise<StatsResponse> {
  // 30s 超时：链路抖动/函数挂起时不得卡死 loading 态（真机验收抓出的「登录中…」永久卡死同源）
  const res = await fetch(`/api/admin/stats?days=${days}&bucket=${bucket}&line=${encodeURIComponent(line)}`, {
    signal: AbortSignal.timeout(30_000),
  });
  if (!res.ok) await raise(res);
  return (await res.json()) as StatsResponse;
}

export async function login(username: string, password: string): Promise<void> {
  const res = await fetch('/api/admin/login', {
    signal: AbortSignal.timeout(30_000),
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) await raise(res);
}

export async function logout(): Promise<void> {
  const res = await fetch('/api/admin/logout', { method: 'POST', signal: AbortSignal.timeout(30_000) });
  if (!res.ok) await raise(res);
}
