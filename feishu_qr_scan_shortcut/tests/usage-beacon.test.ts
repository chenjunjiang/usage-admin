// usage-beacon 单测（usage_admin tasks 7.2，spec「scan beacon 失败隔离」Scenario 点名四项）：
// 短超时、不重试、吞错、不影响 execute 返回值；另覆盖 event_id 格式与字段白名单
import { describe, expect, it, vi } from 'vitest';
import { newEventId, sendDecodeBeacon, TELEMETRY_URL, TELEMETRY_TOKEN, BEACON_TIMEOUT_SEC } from '../src/usage-beacon';
import constants from '../src/schema-constants.json';

const HEX16 = new RegExp((constants as { hex16: { source: string } }).hex16.source);

/** 收集请求的 fetch stub */
function stubFetch(resp: { status?: number; rejectWith?: Error; hang?: boolean } = {}) {
  const calls: Array<{ url: string; init: RequestInit }> = [];
  const fn = vi.fn(async (url: string | URL, init?: RequestInit): Promise<Response> => {
    calls.push({ url: String(url), init: init ?? {} });
    if (resp.rejectWith) throw resp.rejectWith;
    if (resp.hang) return new Promise<Response>(() => {}); // 永不 settle（靠 AbortSignal 短超时）
    return { status: resp.status ?? 200 } as Response;
  });
  return { fn: fn as unknown as typeof fetch, calls };
}

describe('newEventId（三类生成端统一）', () => {
  it('16 位小写 hex 且随机不重复', () => {
    const a = newEventId();
    const b = newEventId();
    expect(HEX16.test(a)).toBe(true);
    expect(HEX16.test(b)).toBe(true);
    expect(a).not.toBe(b);
  });
});

describe('sendDecodeBeacon（spec「scan beacon 失败隔离」）', () => {
  it('四字段白名单体 + Bearer 令牌通道 + POST 到 ingest', async () => {
    const { fn, calls } = stubFetch({ status: 200 });
    await sendDecodeBeacon(fn, true);
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe(TELEMETRY_URL);
    expect((calls[0]!.init.method as string)).toBe('POST');
    const headers = calls[0]!.init.headers as Record<string, string>;
    expect(headers.authorization).toBe(`Bearer ${TELEMETRY_TOKEN}`);
    const body = JSON.parse(calls[0]!.init.body as string) as Record<string, unknown>;
    expect(Object.keys(body).sort()).toEqual(['action', 'event_id', 'ok', 'product_line']); // 封闭：无 subject_hash/内容/URL
    expect(body.product_line).toBe('scan');
    expect(body.action).toBe('decode');
    expect(body.ok).toBe(true);
    expect(HEX16.test(String(body.event_id))).toBe(true);
  });

  it('吞错：网络拒绝不抛出（beacon 静默）', async () => {
    const { fn } = stubFetch({ rejectWith: new TypeError('fetch failed') });
    await expect(sendDecodeBeacon(fn, false)).resolves.toBeUndefined();
  });

  it('429/5xx 不重试、不抛出（单次调用）', async () => {
    for (const status of [429, 500, 503]) {
      const { fn, calls } = stubFetch({ status });
      await expect(sendDecodeBeacon(fn, false)).resolves.toBeUndefined();
      expect(calls).toHaveLength(1); // 不重试
    }
  });

  it('短超时：挂起响应在 AbortSignal 预算内被打断且不抛出（真实定时器驱动 abort）', async () => {
    const calls: Array<{ url: string; init: RequestInit }> = [];
    const fn = (async (url: string | URL, init?: RequestInit): Promise<Response> => {
      calls.push({ url: String(url), init: init ?? {} });
      // 挂起直到 abort 信号（模拟服务端无响应），监听 signal 才是 fetch 的真实 abort 行为
      return new Promise<Response>((_resolve, reject) => {
        const sig = (init as RequestInit | undefined)?.signal;
        if (sig) {
          sig.addEventListener('abort', () => reject(new DOMException('The operation was aborted.', 'AbortError')));
        }
      });
    }) as unknown as typeof fetch;
    const t0 = Date.now();
    await expect(sendDecodeBeacon(fn, true)).resolves.toBeUndefined(); // 超时被吞，不抛
    const elapsed = Date.now() - t0;
    expect(elapsed).toBeLessThan(BEACON_TIMEOUT_SEC * 1000 + 2000); // 在预算内被打断
  }, 10000);
});
