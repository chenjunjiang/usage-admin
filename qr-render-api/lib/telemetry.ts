// 渲染用量埋点模块（design D6，usage_admin tasks 4.1）
// 职责：响应后上报（waitUntil）+ 看门狗（maxDuration−8s 先到记 deadline）+ deadline 补发自愈
// + event_id 幂等键 + params 档位归一化 + tk 透传三态 + USAGE_TELEMETRY 开关。
// 失败隔离契约：上报不参与渲染主链路（吞错、预算内重试一次），任何失败不影响出图响应。
// 隐私红线：事件不含 data/text/src 等内容字段，仅档位形状（哨兵单测兜底）。
import { randomBytes } from 'node:crypto';
import constants from './schema-constants.json';

const HEX16 = new RegExp((constants as { hex16: string }).hex16);

/** 本渲染函数的平台时长上限（秒）——api/code.ts 显式导出 maxDuration 用同一常量 */
export const RENDER_MAX_DURATION = 60;

/** 模块加载断言（D6）：上报预算（上限−8s）必须 > 5s，否则启动即失败（配置漂移先暴露） */
if (RENDER_MAX_DURATION - 8 <= 5) {
  throw new Error(`telemetry: RENDER_MAX_DURATION(${RENDER_MAX_DURATION}) - 8 必须大于 5（上报预算不足）`);
}

/** ingest 端点与令牌（生产 env 配置；缺省 URL 供本地/测试显式覆盖） */
export const TELEMETRY_URL = process.env.TELEMETRY_URL ?? 'https://admin.snapdiff.app/api/track';
export const TELEMETRY_TOKEN = process.env.TELEMETRY_TOKEN ?? '';

/** 上报预算（D6 幂等与重试）：总预算 5s = 每次尝试 2.5s × 2 次（仅超时/网络错/5xx 重试 1 次；429 不重试） */
export const REPORT_ATTEMPT_TIMEOUT_MS = 2500;
export const REPORT_MAX_ATTEMPTS = 2;

/** 开关：production 显式 on 才启用；Preview/本地未配置即停报（D6） */
export function isTelemetryEnabled(): boolean {
  return process.env.USAGE_TELEMETRY === 'on';
}

/** 生成事件 id：16 位小写 hex（三类生成端统一，与共享 hex16 常量同源） */
export function newEventId(): string {
  const id = randomBytes(8).toString('hex');
  // 绑定共享格式常量的防御自证（恒真；常量漂移此处先行暴露）
  return HEX16.test(id) ? id : '';
}

/** tk 透传三态（D3/D6）：req.query.tk 取首值，合法（16 位小写 hex）才附加；缺失/空/非法 → ''（不发键，等同缺失入库） */
export function tkOf(rawQuery: Record<string, unknown>): string {
  const v = rawQuery.tk;
  const first = Array.isArray(v) ? String(v[0] ?? '') : typeof v === 'string' ? v : '';
  const t = first.trim();
  return t !== '' && HEX16.test(t) ? t : '';
}

/** params 档位归一化（D6）：按共享档位表过滤，越界键值直接丢键（ingest 侧兜底剥离为第二层） */
export function normalizedParams(rawQuery: Record<string, unknown>): Record<string, string> {
  const spec = (constants as { lines: Record<string, { params?: Record<string, { enum?: string[] }> | null }> }).lines.qr?.params ?? {};
  const out: Record<string, string> = {};
  for (const key of Object.keys(spec)) {
    const allowed = spec[key]?.enum;
    if (!allowed) continue;
    const v = rawQuery[key];
    const s = Array.isArray(v) ? String(v[0] ?? '') : typeof v === 'string' ? v : '';
    if (allowed.includes(s)) out[key] = s;
  }
  return out;
}

/** err_kind 调用侧判定（D6）：RenderError→render、AbortError→upstream_timeout、其余→other；禁取异常 message */
export function errKindOf(err: unknown): 'render' | 'upstream_timeout' | 'other' {
  if (err instanceof Error && err.name === 'AbortError') return 'upstream_timeout';
  // RenderError 以 duck 类型判定（避免跨模块循环 import；render.ts 有 status 字段与名称标识）
  if (err instanceof Error && err.constructor?.name === 'RenderError') return 'render';
  return 'other';
}

interface ReportEvent {
  event_id: string;
  product_line: 'qr';
  action: 'render';
  ok: boolean;
  err_kind?: string;
  params: Record<string, string>;
  subject_hash?: string;
}

/** 单次上报尝试：POST ingest（Bearer 令牌），预算内 AbortSignal 短超时。返回响应供重试判定 */
async function reportOnce(fetchFn: typeof fetch, event: ReportEvent): Promise<Response> {
  return await fetchFn(TELEMETRY_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${TELEMETRY_TOKEN}` },
    body: JSON.stringify(event),
    signal: AbortSignal.timeout(REPORT_ATTEMPT_TIMEOUT_MS),
  });
}

/** 上报（D6 重试语义）：仅超时/网络错误/5xx 重试 1 次；429 与其他 4xx 不重试；全部失败吞错不抛 */
export async function reportWithRetry(fetchFn: typeof fetch, event: ReportEvent): Promise<void> {
  for (let attempt = 1; attempt <= REPORT_MAX_ATTEMPTS; attempt++) {
    try {
      const res = await reportOnce(fetchFn, event);
      if (res.status < 500) return; // 2xx 成功；4xx（含 429 触顶）按设计不重试
    } catch {
      // 超时/网络错误 → 重试（末次后吞掉）
    }
  }
}

export interface RenderSession {
  /** 事件 id（停报时为空串；handler 仅在启用时写 X-Event-Id 头） */
  readonly eventId: string;
  readonly enabled: boolean;
  /** 渲染成功退出路径：清看门狗 → 正常上报 ok=true；若看门狗已先报 deadline，则同 event_id 补发 ok=true 自愈修正 */
  succeed(): void;
  /** 渲染失败退出路径：清看门狗 → 上报 ok=false + err_kind 判定；看门狗已先报（deadline）则不再重复上报 */
  fail(err: unknown): void;
}

/** 上报等待外部化（单测断言「waitUntil 收到的 promise 全部 settle」与「响应先于上报写出」） */
export interface StartOptions {
  enabled: boolean;
  /** 平台 waitUntil（@vercel/functions）或测试注入 */
  waitUntil: (p: Promise<unknown>) => void;
  /** 可注入 fetch（测试 stub）；缺省 globalThis.fetch */
  fetchFn?: typeof fetch;
  /** 原始查询串（tk 透传 + params 归一化的数据源） */
  query: Record<string, unknown>;
}

/**
 * 创建渲染埋点会话：在 method 检查后、渲染 try 前安装看门狗（上限 −8s）。
 * 405 早退发生在本函数之前——无定时器可清（单测点名）。
 * 停报（enabled=false）时返回 no-op 会话：无定时器、无 waitUntil、eventId 为空串。
 */
export function startRenderSession(opts: StartOptions): RenderSession {
  if (!opts.enabled) {
    return { eventId: '', enabled: false, succeed: () => {}, fail: () => {} };
  }
  const fetchFn = opts.fetchFn ?? globalThis.fetch;
  const eventId = newEventId();
  const params = normalizedParams(opts.query);
  const subjectHash = tkOf(opts.query);
  const base: Omit<ReportEvent, 'ok' | 'err_kind'> = {
    event_id: eventId,
    product_line: 'qr',
    action: 'render',
    params,
    ...(subjectHash !== '' ? { subject_hash: subjectHash } : {}),
  };

  let watchdogFired = false;
  let normalReported = false; // once 约束正常上报路径（deadline 补发为修正动作不受限）
  let watchdogTimer: ReturnType<typeof setTimeout> | null = null;
  let settleWatchdog: (() => void) | null = null;
  // 看门狗 promise：cleanup 时 settle（单测断言渲染退出后无悬挂定时器、promise 全 settle）
  const watchdogPromise = new Promise<void>((resolve) => {
    settleWatchdog = resolve;
  });
  const allReports: Promise<unknown>[] = [];

  const emit = (ok: boolean, errKind?: string) => {
    const event: ReportEvent = { ...base, ok, ...(errKind ? { err_kind: errKind } : {}) };
    const p = reportWithRetry(fetchFn, event);
    opts.waitUntil(p);
    allReports.push(p);
  };

  // 看门狗：上限 −8s 先到 → 上报 deadline（渲染可能仍在跑；响应后平台继续执行 waitUntil）
  watchdogTimer = setTimeout(
    () => {
      watchdogFired = true;
      emit(false, 'deadline');
    },
    (RENDER_MAX_DURATION - 8) * 1000,
  );

  const cleanup = () => {
    if (watchdogTimer !== null) {
      clearTimeout(watchdogTimer);
      watchdogTimer = null;
    }
    settleWatchdog?.();
    settleWatchdog = null;
  };

  return {
    eventId,
    enabled: true,
    watchdogPromise,
    succeed() {
      cleanup();
      if (watchdogFired) {
        // deadline 已报 + 渲染实际完成 → 同 event_id 补发 ok=true（ingest DO UPDATE 谓词自愈修正）
        emit(true);
        return;
      }
      if (normalReported) return; // once：正常路径只报一次
      normalReported = true;
      emit(true);
    },
    fail(err: unknown) {
      cleanup();
      if (watchdogFired) return; // deadline 已如实记录，渲染失败不再改写（ingest 谓词也不允许）
      if (normalReported) return;
      normalReported = true;
      emit(false, errKindOf(err));
    },
  } as RenderSession & { watchdogPromise: Promise<void> };
}
