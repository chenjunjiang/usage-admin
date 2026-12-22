// 时间轴与工具：Asia/Shanghai 切日/切时、桶补零（API 只返回有事件的桶，零流量桶必须补 0 才是真实读数）
// Intl 陷阱（原型 R8 沉淀）：format() 输出带字面后缀，取数值一律 formatToParts + hourCycle:'h23' + 兜底
export const TZ = 'Asia/Shanghai';
export const DAY_MS = 86400000;

export function fmt(n: number): string {
  return n.toLocaleString('zh-CN');
}

/* ── Shanghai 各字段取值（formatToParts） ── */
function shPart(date: Date, opts: Intl.DateTimeFormatOptions, type: string): number {
  const parts = new Intl.DateTimeFormat('zh-CN', { timeZone: TZ, ...opts }).formatToParts(date);
  const v = Number(parts.find((x) => x.type === type)?.value);
  return Number.isFinite(v) ? v : -1;
}
function shText(date: Date, opts: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat('zh-CN', { timeZone: TZ, ...opts }).format(date);
}

/** Shanghai 日期串 YYYY-MM-DD（daysAgo=0 为今天） */
export function shanghaiDate(daysAgo: number, now = Date.now()): string {
  const d = new Date(now - daysAgo * DAY_MS);
  const p = (t: string) => String(shPart(d, { year: 'numeric', month: '2-digit', day: '2-digit' }, t)).padStart(2, '0');
  return `${p('year')}-${p('month')}-${p('day')}`;
}

/** 某上海日期 00:00 的绝对时刻（上海固定 +08:00 无夏令时） */
export function shanghaiDayStart(dateStr: string): number {
  return Date.parse(`${dateStr}T00:00:00+08:00`);
}

/** 时刻 → 上海日期串 YYYY-MM-DD */
export function dateKeyOf(ms: number): string {
  return shanghaiDate(0, ms);
}

/** 时刻 → 上海小时 0–23 */
export function hourOf(ms: number): number {
  return shPart(new Date(ms), { hour: '2-digit', hourCycle: 'h23' }, 'hour');
}

export interface BucketAxis {
  /** 桶对齐键：日桶=上海日期串；时桶=对齐时刻 ms */
  key: string | number;
  label: string;
  full: string;
}

/** 日桶轴：近 days 天（含今天部分桶；上海切日） */
export function expectedDayBuckets(days: number, now = Date.now()): BucketAxis[] {
  const out: BucketAxis[] = [];
  for (let daysAgo = days - 1; daysAgo >= 0; daysAgo--) {
    const d = shanghaiDate(daysAgo, now);
    out.push({ key: d, label: d.slice(5), full: d });
  }
  return out;
}

/** 时桶轴：最近 24 个整点（滚动 24h 窗口，与后端 ts >= now()-1day 对齐） */
export function expectedHourBuckets(now = Date.now()): BucketAxis[] {
  const base = Math.floor(now / 3600000) * 3600000;
  const out: BucketAxis[] = [];
  for (let i = 23; i >= 0; i--) {
    const ms = base - i * 3600000;
    const hh = String(hourOf(ms)).padStart(2, '0');
    out.push({ key: ms, label: `${hh}:00`, full: `${dateKeyOf(ms)} ${hh}:00` });
  }
  return out;
}

export interface FilledPoint {
  total: number;
  errors: number;
  label: string;
  full: string;
}

/** 上海自然周（周一为始）聚合日桶——spec「周视图由日桶在前端聚合」（评审 P1-6） */
export function groupByWeek(points: FilledPoint[]): FilledPoint[] {
  const out: FilledPoint[] = [];
  let cur: { total: number; errors: number; start: string; end: string } | null = null;
  // 该上海日期是本周第几天（周一=0）：以 +08:00 午间时刻取星期，避免 UTC 日界歧义
  const daysFromMonday = (dateStr: string): number => {
    const dow = new Date(`${dateStr}T12:00:00+08:00`).getUTCDay(); // 0=Sun..6=Sat
    return (dow + 6) % 7;
  };
  const weekKeyOf = (p: FilledPoint): number => shanghaiDayStart(p.full) - daysFromMonday(p.full) * DAY_MS;
  for (const p of points) {
    const wk = weekKeyOf(p);
    if (cur && shanghaiDayStart(cur.start) - daysFromMonday(cur.start) * DAY_MS === wk) {
      cur.total += p.total;
      cur.errors += p.errors;
      cur.end = p.full;
    } else {
      if (cur) out.push({ total: cur.total, errors: cur.errors, label: `${cur.start.slice(5)}~${cur.end.slice(5)}`, full: `${cur.start}~${cur.end}` });
      cur = { total: p.total, errors: p.errors, start: p.full, end: p.full };
    }
  }
  if (cur) out.push({ total: cur.total, errors: cur.errors, label: `${cur.start.slice(5)}~${cur.end.slice(5)}`, full: `${cur.start}~${cur.end}` });
  return out;
}

/** API 曲线行补零对齐到桶轴（API bucket=ISO 时刻串；日桶按上海日期映射，时桶按对齐时刻映射） */
export function fillCurves(rows: Array<{ bucket: string; total: number; errors: number }>, axis: BucketAxis[]): FilledPoint[] {
  const byKey = new Map<string | number, { total: number; errors: number }>();
  for (const r of rows) {
    const ms = Date.parse(r.bucket);
    if (!Number.isFinite(ms)) continue;
    // 时刻可能落在非整点/非零时（不应发生，防御）——就近映射：先试时桶键，再试上海日期键
    const hKey = Math.floor(ms / 3600000) * 3600000;
    if (axis.some((a) => a.key === hKey)) byKey.set(hKey, { total: r.total, errors: r.errors });
    else byKey.set(dateKeyOf(ms), { total: r.total, errors: r.errors });
  }
  return axis.map((a) => ({
    total: byKey.get(a.key)?.total ?? 0,
    errors: byKey.get(a.key)?.errors ?? 0,
    label: a.label,
    full: a.full,
  }));
}

/* ── 原型移植：最大余数法守恒 / niceMax（本站真实聚合数据暂不需要守恒拆分，保留供后续） ── */
export function conserve(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  const out = weights.map(() => 0);
  if (total <= 0 || sum <= 0) return out;
  const raw = weights.map((w) => (w * total) / sum);
  const base = raw.map((v) => Math.floor(v));
  let rem = total - base.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0]! - a[0]! || a[1]! - b[1]!);
  for (let k = 0; k < rem; k++) {
    const idx = order[k]![1]!;
    base[idx] = (base[idx] ?? 0) + 1;
  }
  return base;
}

export function niceMax(v: number): number {
  const pow = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 5, 10]) if (m * pow >= v) return m * pow;
  return 10 * pow;
}

/* ── 主体最近活跃：pg text 时间戳（'2026-12-22 06:33:05.123+00'）跨浏览器安全解析 ── */
export function formatLastTs(raw: string | undefined): string {
  if (!raw) return '—';
  const iso = raw.trim().replace(' ', 'T').replace(/([+-]\d{2})$/, '$1:00');
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return raw; // 解析失败如实展示原文（不编造）
  const hh = String(shPart(new Date(ms), { hour: '2-digit', hourCycle: 'h23' }, 'hour')).padStart(2, '0');
  const mm = String(shPart(new Date(ms), { minute: '2-digit', hourCycle: 'h23' }, 'minute')).padStart(2, '0');
  return `${dateKeyOf(ms)} ${hh}:${mm}`;
}
