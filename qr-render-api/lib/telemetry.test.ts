// telemetry 单测（tasks 4.1 点名清单）：响应先于上报、fake timers 断言渲染退出路径均无挂起定时器
// （405 在安装前无定时器可清）、waitUntil 收到的 promise 全部 settle、哨兵值不出现在事件任何字段、
// params 归一化、deadline 补发、fetch stub 注入断言吞错——单元边界（handler 集成由部署后真表验证）
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import {
  startRenderSession,
  newEventId,
  tkOf,
  normalizedParams,
  errKindOf,
  reportWithRetry,
  RENDER_MAX_DURATION,
  TELEMETRY_URL,
} from './telemetry';
import { RenderError } from './render';
import constants from './schema-constants.json';

const HEX16 = new RegExp((constants as { hex16: string }).hex16);

/** fetch stub：记录调用、可配置响应/抛错/挂起 */
function stubFetch(behavior: { status?: number; throwOn?: boolean } = {}) {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const fn = vi.fn(async (url: string | URL, init?: RequestInit): Promise<Response> => {
    calls.push({ url: String(url), init: init ?? {} });
    if (behavior.throwOn) throw new TypeError('network down');
    return { status: behavior.status ?? 200 } as Response;
  });
  return { fn: fn as unknown as typeof fetch, calls };
}

/** waitUntil 收集器 */
function stubWaitUntil() {
  const promises: Promise<unknown>[] = [];
  return { waitUntil: (p: Promise<unknown>) => promises.push(p), promises };
}

const Q = { type: 'qr', data: 'hello', size: '400', ec: 'M' };

beforeEach(() => {
  vi.stubEnv('TELEMETRY_TOKEN', 'test-token');
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe('常量与格式', () => {
  it('模块加载断言语义：RENDER_MAX_DURATION − 8 > 5（上报预算充足；不满足则模块加载即抛）', () => {
    expect(RENDER_MAX_DURATION - 8).toBeGreaterThan(5);
  });

  it('newEventId：16 位小写 hex、随机不重复', () => {
    const a = newEventId();
    const b = newEventId();
    expect(HEX16.test(a)).toBe(true);
    expect(a).not.toBe(b);
  });

  it('tkOf 三态：合法首值取用、数组取首、缺失/空/非法 → 空串', () => {
    const tk = '0123456789abcdef';
    expect(tkOf({ tk })).toBe(tk);
    expect(tkOf({ tk: [tk, 'other'] })).toBe(tk);
    expect(tkOf({})).toBe('');
    expect(tkOf({ tk: '' })).toBe('');
    expect(tkOf({ tk: 'NOT-HEX!' })).toBe('');
    expect(tkOf({ tk: 'ABCDEF0123456789' })).toBe(''); // 大写非法
  });

  it('normalizedParams：档位白名单内保留、越界丢键（type/size/ec）', () => {
    expect(normalizedParams(Q)).toEqual({ type: 'qr', size: '400', ec: 'M' });
    expect(normalizedParams({ type: 'evil', size: '99999', ec: 'X', data: 'PRIVATE' })).toEqual({});
  });

  it('errKindOf：RenderError→render、AbortError→upstream_timeout、其余→other', () => {
    expect(errKindOf(new RenderError(422, 'x'))).toBe('render');
    const abort = new Error('aborted');
    abort.name = 'AbortError';
    expect(errKindOf(abort)).toBe('upstream_timeout');
    expect(errKindOf(new Error('boom'))).toBe('other');
    expect(errKindOf('string error')).toBe('other');
  });
});

describe('成功路径上报', () => {
  it('succeed → waitUntil 收到 promise；事件字段封闭且无内容字段（哨兵值不出现在任何字段）', async () => {
    const { fn, calls } = stubFetch();
    const { waitUntil, promises } = stubWaitUntil();
    const session = startRenderSession({ enabled: true, waitUntil, fetchFn: fn, query: { ...Q, data: 'PRIVACY-SENTINEL', tk: '0123456789abcdef' } });
    session.succeed();
    expect(promises).toHaveLength(1);
    await Promise.allSettled(promises);
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe(TELEMETRY_URL);
    const body = JSON.parse(calls[0]!.init.body as string) as Record<string, unknown>;
    // 封闭字段：无 data/text/src 等内容字段
    expect(Object.keys(body).sort()).toEqual(['action', 'event_id', 'ok', 'params', 'product_line', 'subject_hash']);
    expect(body.product_line).toBe('qr');
    expect(body.action).toBe('render');
    expect(body.ok).toBe(true);
    expect(body.subject_hash).toBe('0123456789abcdef');
    expect(JSON.stringify(body).includes('PRIVACY-SENTINEL')).toBe(false); // 哨兵红线
    // 档位归一化后入库形状
    expect(body.params).toEqual({ type: 'qr', size: '400', ec: 'M' });
  });

  it('once：重复调用 succeed 不再上报（正常路径只报一次）', async () => {
    const { fn, calls } = stubFetch();
    const { waitUntil } = stubWaitUntil();
    const session = startRenderSession({ enabled: true, waitUntil, fetchFn: fn, query: Q });
    session.succeed();
    session.succeed();
    session.succeed();
    expect(calls).toHaveLength(1);
  });
});

describe('失败路径 err_kind 判定', () => {
  it('RenderError → render；其他异常 → other；上报后无挂起定时器', async () => {
    const { fn, calls } = stubFetch();
    const { waitUntil, promises } = stubWaitUntil();
    const session = startRenderSession({ enabled: true, waitUntil, fetchFn: fn, query: Q });
    session.fail(new RenderError(422, 'invalid'));
    await Promise.allSettled(promises);
    const body1 = JSON.parse(calls[0]!.init.body as string) as Record<string, unknown>;
    expect(body1.ok).toBe(false);
    expect(body1.err_kind).toBe('render');

    const { fn: fn2, calls: calls2 } = stubFetch();
    const { waitUntil: wu2 } = stubWaitUntil();
    const session2 = startRenderSession({ enabled: true, waitUntil: wu2, fetchFn: fn2, query: Q });
    session2.fail(new Error('boom'));
    const body2 = JSON.parse(calls2[0]!.init.body as string) as Record<string, unknown>;
    expect(body2.err_kind).toBe('other');
    expect(JSON.stringify(body2).includes('boom')).toBe(false); // 禁取异常 message
  });

  it('fail 后 once：重复 fail 不再上报', async () => {
    const { fn, calls } = stubFetch();
    const { waitUntil } = stubWaitUntil();
    const session = startRenderSession({ enabled: true, waitUntil, fetchFn: fn, query: Q });
    session.fail(new Error('x'));
    session.fail(new Error('y'));
    expect(calls).toHaveLength(1);
  });
});

describe('看门狗与 deadline 补发自愈', () => {
  it('看门狗先到 → 上报 deadline；渲染实际完成 → 同 event_id 补发 ok=true；退出后无挂起定时器且 promise 全 settle', async () => {
    vi.useFakeTimers();
    const { fn, calls } = stubFetch();
    const { waitUntil, promises } = stubWaitUntil();
    const session = startRenderSession({ enabled: true, waitUntil, fetchFn: fn, query: Q }) as ReturnType<typeof startRenderSession> & { watchdogPromise: Promise<void> };
    // 看门狗到点（上限 −8s）
    vi.advanceTimersByTime((RENDER_MAX_DURATION - 8) * 1000);
    expect(calls).toHaveLength(1);
    const deadlineBody = JSON.parse(calls[0]!.init.body as string) as Record<string, unknown>;
    expect(deadlineBody.ok).toBe(false);
    expect(deadlineBody.err_kind).toBe('deadline');
    // 渲染实际完成 → 补发修正
    session.succeed();
    expect(calls).toHaveLength(2);
    const fixBody = JSON.parse(calls[1]!.init.body as string) as Record<string, unknown>;
    expect(fixBody.ok).toBe(true);
    expect(fixBody.event_id).toBe(deadlineBody.event_id); // 同 event_id（幂等键）
    expect(fixBody.err_kind).toBeUndefined(); // ok=true 携带 err_kind 被 ingest 剥弃，渲染侧不发送
    // 退出路径：无挂起定时器、看门狗 promise settle、上报 promise 全 settle
    expect(vi.getTimerCount()).toBe(0);
    await session.watchdogPromise;
    await Promise.allSettled(promises);
  });

  it('看门狗先到后渲染失败 → 不再上报（deadline 已如实记录，不改写）', async () => {
    vi.useFakeTimers();
    const { fn, calls } = stubFetch();
    const { waitUntil } = stubWaitUntil();
    const session = startRenderSession({ enabled: true, waitUntil, fetchFn: fn, query: Q });
    vi.advanceTimersByTime((RENDER_MAX_DURATION - 8) * 1000);
    session.fail(new Error('late failure'));
    expect(calls).toHaveLength(1); // 只有 deadline 一条
    expect(vi.getTimerCount()).toBe(0);
  });

  it('正常路径（看门狗未到）succeed → 无挂起定时器、看门狗 promise settle', async () => {
    vi.useFakeTimers();
    const { fn } = stubFetch();
    const { waitUntil, promises } = stubWaitUntil();
    const session = startRenderSession({ enabled: true, waitUntil, fetchFn: fn, query: Q }) as ReturnType<typeof startRenderSession> & { watchdogPromise: Promise<void> };
    session.succeed();
    expect(vi.getTimerCount()).toBe(0);
    await session.watchdogPromise;
    await Promise.allSettled(promises);
  });
});

describe('停报开关与 no-op 会话', () => {
  it('enabled=false → 无 waitUntil、无 fetch、eventId 空串、方法可安全调用、无定时器创建', () => {
    vi.useFakeTimers();
    const { fn, calls } = stubFetch();
    const { waitUntil, promises } = stubWaitUntil();
    const session = startRenderSession({ enabled: false, waitUntil, fetchFn: fn, query: Q });
    expect(session.enabled).toBe(false);
    expect(session.eventId).toBe('');
    session.succeed();
    session.fail(new Error('x'));
    expect(promises).toHaveLength(0);
    expect(calls).toHaveLength(0);
    expect(vi.getTimerCount()).toBe(0); // no-op 不创建任何定时器
  });
});

describe('reportWithRetry（D6 重试语义）', () => {
  it('2xx 单次成功', async () => {
    const { fn, calls } = stubFetch({ status: 200 });
    await reportWithRetry(fn, { event_id: 'e', product_line: 'qr', action: 'render', ok: true, params: {} });
    expect(calls).toHaveLength(1);
  });

  it('429 不重试（触顶语义：单次后放弃）', async () => {
    const { fn, calls } = stubFetch({ status: 429 });
    await reportWithRetry(fn, { event_id: 'e', product_line: 'qr', action: 'render', ok: true, params: {} });
    expect(calls).toHaveLength(1);
  });

  it('5xx 重试 1 次后吞错（总尝试 2 次）', async () => {
    const { fn, calls } = stubFetch({ status: 500 });
    await reportWithRetry(fn, { event_id: 'e', product_line: 'qr', action: 'render', ok: true, params: {} });
    expect(calls).toHaveLength(2);
  });

  it('网络错误重试 1 次后吞错、不抛出（fetch stub 注入断言吞错）', async () => {
    const { fn, calls } = stubFetch({ throwOn: true });
    await expect(reportWithRetry(fn, { event_id: 'e', product_line: 'qr', action: 'render', ok: true, params: {} })).resolves.toBeUndefined();
    expect(calls).toHaveLength(2);
  });
});
