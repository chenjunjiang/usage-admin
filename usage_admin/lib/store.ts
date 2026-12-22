// 存储访问层：事件落库（单条 CTE：递增/判限/插入一次往返）、聚合查询、保留期清理
// HTTP 驱动仅支持非交互式事务，递增与判限必须与插入同语句完成（design D1，第五轮 P3-6）
import type { Sql } from './db.ts';
import { SCHEMA } from './schema-constants.ts';
import type { StoredEvent } from './ingest.ts';
import { ingestDailyLimit } from './config.ts';

export interface RecordOutcome {
  /** false=超日上限被拒（429） */
  accepted: boolean;
  /** 该 env×线×日计数器落库后的值（含重复 event_id 与超限请求的递增，如实） */
  n: number;
}

/** deadline 自愈谓词与 spec 逐字一致（design D6 第五轮 P1-1/第六轮 P1-R） */
const HEAL_PREDICATE = `WHERE events.err_kind = 'deadline' AND EXCLUDED.ok = true AND EXCLUDED.err_kind IS NULL AND events.product_line = EXCLUDED.product_line AND events.env = EXCLUDED.env`;

export async function recordEvent(sql: Sql, event: StoredEvent, dailyLimit: number): Promise<RecordOutcome> {
  const rows = (await sql.query(
    `WITH day AS (SELECT (now() AT TIME ZONE 'Asia/Shanghai')::date AS d),
     bump AS (
       INSERT INTO counters (env, product_line, day, n)
       SELECT $1, $2, day.d, 1 FROM day
       ON CONFLICT (env, product_line, day) DO UPDATE SET n = counters.n + 1
       RETURNING n
     ),
     ins AS (
       INSERT INTO events (event_id, ts, env, product_line, action, ok, err_kind, params, subject_kind, subject_hash)
       SELECT $3, now(), $1, $2, $4, $5, $6, $7::jsonb, $8, $9 FROM bump WHERE bump.n <= $10
       ON CONFLICT (event_id) DO UPDATE SET ok = true, err_kind = NULL
       ${HEAL_PREDICATE}
       RETURNING 1
     )
     SELECT (SELECT n FROM bump) AS n, (SELECT count(*)::int AS touched FROM ins)`,
    [
      event.env,
      event.product_line,
      event.event_id,
      event.action,
      event.ok,
      event.err_kind,
      JSON.stringify(event.params),
      event.subject_kind,
      event.subject_hash,
      dailyLimit,
    ],
  )) as Array<{ n: string | number; touched: number }>;
  const n = Number(rows[0]?.n ?? 0);
  return { accepted: rows[0]?.touched === 1, n };
}

export interface CurvePoint {
  bucket: string;
  total: number;
  errors: number;
}

/** product_line × 时/日桶聚合（Asia/Shanghai），env='prod' 过滤；已捕获错误率口径=含 deadline（不含被 kill/OOM） */
export async function queryCurves(sql: Sql, days: number, bucket: 'hour' | 'day', line: string | null): Promise<CurvePoint[]> {
  const bucketExpr =
    bucket === 'hour'
      ? "date_trunc('hour', ts AT TIME ZONE 'Asia/Shanghai')"
      : "date_trunc('day', ts AT TIME ZONE 'Asia/Shanghai')";
  const lineCond = line !== null ? ' AND product_line = $2' : '';
  const rows = (await sql.query(
    `SELECT ${bucketExpr} AS bucket, count(*)::int AS total, count(*) FILTER (WHERE ok = false)::int AS errors
     FROM events WHERE env = 'prod' AND ts >= now() - ($1::int * INTERVAL '1 day')${lineCond}
     GROUP BY bucket ORDER BY bucket`,
    line !== null ? [days, line] : [days],
  )) as Array<{ bucket: string; total: number; errors: number }>;
  return rows;
}

/** params 档位分布（按线的每个白名单键各查 Top20；无 params 线返回空表） */
export async function queryDistribution(
  sql: Sql,
  days: number,
  line: string,
): Promise<Record<string, Record<string, number>>> {
  const spec = SCHEMA.lines[line];
  const keys = spec && spec.params ? Object.keys(spec.params) : [];
  const entries = await Promise.all(
    keys.map(async (key) => {
      const rows = (await sql.query(
        `SELECT params ->> $3 AS v, count(*)::int AS n FROM events
         WHERE env = 'prod' AND product_line = $2 AND params ? $3 AND ts >= now() - ($1::int * INTERVAL '1 day')
         GROUP BY v ORDER BY n DESC LIMIT 20`,
        [days, line, key],
      )) as Array<{ v: string | null; n: number }>;
      const dist: Record<string, number> = {};
      for (const r of rows) {
        if (r.v !== null) dist[r.v] = r.n;
      }
      return [key, dist] as const;
    }),
  );
  return Object.fromEntries(entries);
}

export interface SubjectRow {
  subject_kind: string | null;
  subject_hash: string;
  n: number;
  last_ts: string;
}

/** 活跃主体（假名粒度，按 subject_kind 分列），env='prod' 过滤 */
export async function querySubjects(sql: Sql, days: number, line: string | null): Promise<SubjectRow[]> {
  const lineCond = line !== null ? ' AND product_line = $2' : '';
  const rows = (await sql.query(
    `SELECT subject_kind, subject_hash, count(*)::int AS n, max(ts)::text AS last_ts
     FROM events WHERE env = 'prod' AND subject_hash IS NOT NULL AND ts >= now() - ($1::int * INTERVAL '1 day')${lineCond}
     GROUP BY subject_kind, subject_hash ORDER BY n DESC LIMIT 100`,
    line !== null ? [days, line] : [days],
  )) as Array<{ subject_kind: string | null; subject_hash: string; n: number; last_ts: string }>;
  return rows;
}

export interface LimitHit {
  env: string;
  product_line: string;
  n: number;
}

/** 当日触顶标记：读 counters 当日行，对照 env 配置上限 */
export async function queryLimitHits(sql: Sql): Promise<LimitHit[]> {
  const rows = (await sql.query(
    `SELECT env, product_line, n::int AS n FROM counters WHERE day = (now() AT TIME ZONE 'Asia/Shanghai')::date`,
    [],
  )) as Array<{ env: string; product_line: string; n: number }>;
  const hits: LimitHit[] = [];
  for (const r of rows) {
    if (r.env !== 'prod' && r.env !== 'test') continue;
    if (r.n >= ingestDailyLimit(r.env, r.product_line)) hits.push(r);
  }
  return hits;
}

export interface CleanupOutcome {
  eventsDeleted: number;
  loginFailuresDeleted: number;
}

/** 保留期清理：原始事件 92 天（上海日对齐滚动，保证近 90 完整日桶可查）+ 登录失败 24h */
export async function runCleanup(sql: Sql): Promise<CleanupOutcome> {
  const evRows = (await sql.query(
    `WITH del AS (
       DELETE FROM events
       WHERE ts < ((now() AT TIME ZONE 'Asia/Shanghai')::date - INTERVAL '92 days') AT TIME ZONE 'Asia/Shanghai'
       RETURNING 1
     ) SELECT count(*)::int AS n FROM del`,
    [],
  )) as Array<{ n: number }>;
  const lfRows = (await sql.query(
    `WITH del AS (DELETE FROM login_failures WHERE ts < now() - INTERVAL '24 hours' RETURNING 1)
     SELECT count(*)::int AS n FROM del`,
    [],
  )) as Array<{ n: number }>;
  return { eventsDeleted: evRows[0]?.n ?? 0, loginFailuresDeleted: lfRows[0]?.n ?? 0 };
}
