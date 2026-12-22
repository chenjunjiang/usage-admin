// 存储访问层：事件落库（单条 CTE：递增/判限/插入一次往返）、聚合查询、保留期清理
// HTTP 驱动仅支持非交互式事务，递增与判限必须与插入同语句完成（design D1，第五轮 P3-6）
import type { Sql } from './db';
import { SCHEMA } from './schema-constants';
import type { StoredEvent } from './ingest';
import { ingestDailyLimit } from './config';

export interface RecordOutcome {
  /** true=超日上限（429）；幂等重试（touched=0）不算超限——评审 P0-3 */
  rateLimited: boolean;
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
  return { rateLimited: n > dailyLimit, n };
}

export interface CurvePoint {
  bucket: string;
  total: number;
  errors: number;
}

/**
 * 聚合窗口起点（Asia/Shanghai 日界对齐——评审 P1-7）：day 分支使用 $n 占位；hour 分支为固定 24 整点（无占位）
 */
function windowStartExpr(bucket: 'hour' | 'day', daysParam: string): string {
  if (bucket === 'hour') {
    return `((date_trunc('hour', now() AT TIME ZONE 'Asia/Shanghai') - INTERVAL '23 hours') AT TIME ZONE 'Asia/Shanghai')`;
  }
  // 实测本 PG：`(date) AT TIME ZONE zone` 产出 UTC 午夜+8h（上海 08:00）——日界错位 8h。
  // 故用显式 +08 偏移字符串构造上海日界零点，行为与 PG 版本解耦
  return `(((now() AT TIME ZONE 'Asia/Shanghai')::date - (${daysParam}::int - 1))::text || ' 00:00:00+08')::timestamptz`;
}

/** product_line × 时/日桶聚合（Asia/Shanghai），env='prod' 过滤；已捕获错误率口径=含 deadline（不含被 kill/OOM）
 *  时区修正（评审 P0-2）：date_trunc 产出无时区 timestamp，必须第二次 AT TIME ZONE 转回 timestamptz，
 *  否则驱动按运行时区（Vercel TZ=UTC）解析致小时桶漂移 8 小时 */
export async function queryCurves(sql: Sql, days: number, bucket: 'hour' | 'day', line: string | null): Promise<CurvePoint[]> {
  const bucketExpr =
    bucket === 'hour'
      ? "date_trunc('hour', ts AT TIME ZONE 'Asia/Shanghai') AT TIME ZONE 'Asia/Shanghai'"
      : "date_trunc('day', ts AT TIME ZONE 'Asia/Shanghai') AT TIME ZONE 'Asia/Shanghai'";
  // PG 占位符必须 $1..$N 连续提供：hour 分支无 days，line 占位用 $1；day 分支 line 占位 $2（评审修复补）
  const lineParam = bucket === 'hour' ? '$1' : '$2';
  const lineCond = line !== null ? ` AND product_line = ${lineParam}` : '';
  const params: unknown[] = bucket === 'hour' ? (line !== null ? [line] : []) : line !== null ? [days, line] : [days];
  const startExpr =
    bucket === 'hour'
      ? "((date_trunc('hour', now() AT TIME ZONE 'Asia/Shanghai') - INTERVAL '23 hours') AT TIME ZONE 'Asia/Shanghai')"
      : "(((now() AT TIME ZONE 'Asia/Shanghai')::date - ($1::int - 1)) AT TIME ZONE 'Asia/Shanghai')";
  const rows = (await sql.query(
    `SELECT ${bucketExpr} AS bucket, count(*)::int AS total, count(*) FILTER (WHERE ok = false)::int AS errors
     FROM events WHERE env = 'prod' AND ts >= ${startExpr}${lineCond}
     GROUP BY bucket ORDER BY bucket`,
    params,
  )) as Array<{ bucket: string; total: number; errors: number }>;
  return rows;
}

/** params 档位分布（按线的每个白名单键各查 Top20；无 params 线返回空表；窗口与曲线同起点——P1-7 口径自洽） */
export async function queryDistribution(
  sql: Sql,
  days: number,
  line: string,
  bucket: 'hour' | 'day' = 'day',
): Promise<Record<string, Record<string, number>>> {
  const spec = SCHEMA.lines[line];
  const keys = spec && spec.params ? Object.keys(spec.params) : [];
  // 占位符按分支精确匹配：day 用 $1(起点)/$2(线)/$3(键)；hour 无 $1，键占位顺移
  const lineParam = bucket === 'hour' ? '$1' : '$2'; // PG 占位符必须 $1..$N 连续提供（hour 无 days 占位）
  const keyParam = bucket === 'hour' ? '$2' : '$3';
  const startExpr = windowStartExpr(bucket, '$1');
  const entries = await Promise.all(
    keys.map(async (key) => {
      const rows = (await sql.query(
        `SELECT params ->> ${keyParam} AS v, count(*)::int AS n FROM events
         WHERE env = 'prod' AND product_line = ${lineParam} AND params ? ${keyParam} AND ts >= ${startExpr}
         GROUP BY v ORDER BY n DESC LIMIT 20`,
        bucket === 'hour' ? [line, key] : [days, line, key],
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

/** 活跃主体（假名粒度，按 subject_kind 分列；窗口与曲线同起点——P1-7） */
export async function querySubjects(
  sql: Sql,
  days: number,
  line: string | null,
  bucket: 'hour' | 'day' = 'day',
): Promise<SubjectRow[]> {
  const lineParam = bucket === 'hour' ? '$1' : '$2';
  const lineCond = line !== null ? ` AND product_line = ${lineParam}` : '';
  const params: unknown[] = bucket === 'hour' ? (line !== null ? [line] : []) : line !== null ? [days, line] : [days];
  const startExpr = windowStartExpr(bucket, '$1');
  const rows = (await sql.query(
    `SELECT subject_kind, subject_hash, count(*)::int AS n, max(ts)::text AS last_ts
     FROM events WHERE env = 'prod' AND subject_hash IS NOT NULL AND ts >= ${startExpr}${lineCond}
     GROUP BY subject_kind, subject_hash ORDER BY n DESC LIMIT 100`,
    params,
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
       WHERE ts < (((now() AT TIME ZONE 'Asia/Shanghai')::date::text || ' 00:00:00+08')::timestamptz - INTERVAL '92 days')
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
