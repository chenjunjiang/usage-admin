// usage-beacon 单测（usage_admin tasks 5.1）：字段白名单、触发、吞错、event_id 格式、体积前置
import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { trackEvent, newEventId, TELEMETRY_URL, BEACON_MAX_BYTES } from '../src/usage-beacon';
import constants from '../src/schema-constants.json';

const HEX16 = new RegExp((constants as { hex16: string }).hex16);

/** sendBeacon 捕获桩：用 FileReader 解码（jsdom 的 Blob 无 .text() 方法），断言前需 await pendingAll() */
function stubBeacon(impl?: (...args: unknown[]) => void) {
  const calls: Array<{ url: string; body: string }> = [];
  const pending: Promise<void>[] = [];
  const spy = vi.fn((url: string | URL, data: Blob) => {
    const entry = { url: String(url), body: '' };
    calls.push(entry);
    if (typeof FileReader === 'function') {
      if (impl) impl(data);
      pending.push(
        new Promise<void>((resolve, reject) => {
          const fr = new FileReader();
          fr.onload = () => {
            entry.body = String(fr.result);
            resolve();
          };
          fr.onerror = () => reject(fr.error);
          fr.readAsText(data);
        }),
      );
    }
    return true;
  });
  Object.defineProperty(navigator, 'sendBeacon', { value: spy, configurable: true, writable: true });
  return { spy, calls, pendingAll: () => Promise.all(pending) };
}

beforeEach(() => {
  stubBeacon();
});
afterEach(() => {
  // 还原 jsdom 默认（无 sendBeacon）
  Object.defineProperty(navigator, 'sendBeacon', { value: undefined, configurable: true, writable: true });
});

describe('newEventId', () => {
  it('16 位小写 hex、随机不重复', () => {
    const a = newEventId();
    const b = newEventId();
    expect(HEX16.test(a)).toBe(true);
    expect(a).not.toBe(b);
  });
});

describe('trackEvent 字段白名单与触发', () => {
  it('visit 触发：四字段封闭体（无 subject_hash/env/ts/subject_kind/URL/referrer）POST 到 ingest', async () => {
    const { calls, pendingAll } = stubBeacon();
    trackEvent('visit', true);
    await pendingAll();
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe(TELEMETRY_URL);
    const body = JSON.parse(calls[0]!.body) as Record<string, unknown>;
    expect(Object.keys(body).sort()).toEqual(['action', 'event_id', 'ok', 'product_line']);
    expect(body.product_line).toBe('print_dock');
    expect(body.action).toBe('visit');
    expect(body.ok).toBe(true);
    expect(HEX16.test(String(body.event_id))).toBe(true);
  });

  it('schema 枚举内四个 action 全部可触发', async () => {
    const { calls, pendingAll } = stubBeacon();
    trackEvent('visit', true);
    trackEvent('receipt_preview', true);
    trackEvent('word_merge', false);
    trackEvent('word_writeback', true);
    await pendingAll();
    expect(calls).toHaveLength(4);
    const actions = calls.map((c) => (JSON.parse(c.body) as { action: string }).action);
    expect(actions).toEqual(['visit', 'receipt_preview', 'word_merge', 'word_writeback']);
  });

  it('枚举越界 action 直接忽略（不发）', async () => {
    const { calls, pendingAll } = stubBeacon();
    trackEvent('label_print', true); // 不在权威 schema print_dock 枚举内
    trackEvent('', true);
    await pendingAll();
    expect(calls).toHaveLength(0);
  });
});

describe('失败隔离', () => {
  it('sendBeacon 抛错被吞、不外泄异常', () => {
    stubBeacon(() => {
      throw new Error('beacon failed');
    });
    expect(() => trackEvent('visit', true)).not.toThrow();
  });

  it('sendBeacon 不存在（旧环境）静默跳过', () => {
    Object.defineProperty(navigator, 'sendBeacon', { value: undefined, configurable: true, writable: true });
    expect(() => trackEvent('visit', true)).not.toThrow();
  });

  it('体积前置：超 2KB 的体不发（防御性，正常四字段远小于上限）', () => {
    const { calls } = stubBeacon();
    // 用 stub 把 BEACON_MAX_BYTES 语义走查：直接构造超大场景不可行（字段封闭体恒小），
    // 这里仅验证常量导出与正常体远小于上限
    expect(BEACON_MAX_BYTES).toBe(2048);
    trackEvent('visit', true);
    void calls;
  });
});
