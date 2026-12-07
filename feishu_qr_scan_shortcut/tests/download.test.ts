// download.ts 单测（v5 无凭据版）：防线顺序【状态 -> 体积 -> 收体】+ tmp_url 直链 + 失败分类
// mock 仅在网络层（单测允许），断言防线行为不依赖真实网络
import { describe, it, expect, vi } from 'vitest';
import { downloadAttachment, MAX_BYTES } from '../src/download';

/** 构造 mock fetch 响应 */
function res(
  status: number,
  opts: {
    body?: Buffer;
    contentLength?: string | null;
    streaming?: boolean; // 用 getReader 流式
    onBodyRead?: () => void; // 收体时回调（断言"非 200 不收体"）
  } = {},
) {
  const { body = Buffer.from('x'), contentLength = null, streaming = false, onBodyRead } = opts;
  return {
    status,
    headers: { get: (n: string) => (n.toLowerCase() === 'content-length' ? contentLength : null) },
    body: streaming
      ? {
          getReader: () => {
            let sent = false;
            return {
              read: async () => {
                onBodyRead?.();
                if (sent) return { done: true };
                sent = true;
                return { done: false, value: new Uint8Array(body) };
              },
            };
          },
        }
      : undefined,
    arrayBuffer: async () => {
      onBodyRead?.();
      return body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength);
    },
  };
}

const ATT = { tmp_url: 'https://tmp.feishucdn.com/x', name: 'a.png', size: 100 };

describe('downloadAttachment 防线（v5：仅 tmp_url 直链）', () => {
  it('tmp_url 直取成功（无鉴权头）', async () => {
    const fetchFn = vi.fn(async (url: string, init?: any) => {
      expect(url).toBe(ATT.tmp_url);
      expect(init).toBeUndefined(); // 签名直链不带任何鉴权头
      return res(200, { body: Buffer.from('img-bytes') });
    });
    const r = await downloadAttachment(ATT, fetchFn);
    expect(r).toMatchObject({ ok: true, via: 'tmp_url' });
    if (r.ok) expect(r.buffer.toString()).toBe('img-bytes');
  });

  it('元数据预检：attachment.size > 10MB 不下载（fetch 零调用）', async () => {
    const fetchFn = vi.fn();
    const r = await downloadAttachment({ ...ATT, size: MAX_BYTES + 1 }, fetchFn);
    expect(r).toMatchObject({ ok: false, kind: 'oversize' });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('tmp_url 非 200（过期 403）-> http 失败（无凭据，不回退）', async () => {
    const fetchFn = vi.fn(async () => res(403));
    const r = await downloadAttachment(ATT, fetchFn);
    expect(r).toMatchObject({ ok: false, kind: 'http', status: 403 });
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });

  it('tmp_url 网络异常（fetch 抛错）-> http/network 失败', async () => {
    const fetchFn = vi.fn(async () => {
      throw new Error('ECONNRESET');
    });
    const r = await downloadAttachment(ATT, fetchFn);
    expect(r).toMatchObject({ ok: false, kind: 'http', status: 'network' });
  });

  it('状态先行：直链非 200 不收 body（401/403/404/429/500）', async () => {
    for (const status of [401, 403, 404, 429, 500]) {
      const onBodyRead = vi.fn();
      const fetchFn = vi.fn(async () => res(status, { onBodyRead }));
      const r = await downloadAttachment(ATT, fetchFn);
      expect(r).toMatchObject({ ok: false, kind: 'http', status });
      expect(onBodyRead).not.toHaveBeenCalled();
    }
  });

  it('Content-Length > 10MB：不收 body 直接超限', async () => {
    const onBodyRead = vi.fn();
    const fetchFn = vi.fn(async () => res(200, { contentLength: String(MAX_BYTES + 1), onBodyRead }));
    const r = await downloadAttachment(ATT, fetchFn);
    expect(r).toMatchObject({ ok: false, kind: 'oversize' });
    expect(onBodyRead).not.toHaveBeenCalled();
  });

  it('流式收体：累计 >10MB 立即中止', async () => {
    const fetchFn = vi.fn(async () => res(200, { body: Buffer.alloc(MAX_BYTES + 1, 1), streaming: true }));
    const r = await downloadAttachment(ATT, fetchFn);
    expect(r).toMatchObject({ ok: false, kind: 'oversize' });
  });

  it('缺失 Content-Length：整取后复核实际长度（虚假声明同理）', async () => {
    const fetchFn = vi.fn(async () => res(200, { body: Buffer.alloc(MAX_BYTES + 1, 1), contentLength: null }));
    const r = await downloadAttachment(ATT, fetchFn);
    expect(r).toMatchObject({ ok: false, kind: 'oversize' });
  });

  it('截断复核：实收 < Content-Length -> http/truncated（2026-10-20 生产 corrupt 根因防线）', async () => {
    // 平台网络层「200 + 提前断流」：半截 PNG 魔数合法、解码报损坏，必须在下载层拦截
    const fetchFn = vi.fn(async () =>
      res(200, { body: Buffer.alloc(50, 1), contentLength: '100', streaming: true }),
    );
    const r = await downloadAttachment(ATT, fetchFn);
    expect(r).toMatchObject({ ok: false, kind: 'http', status: 'truncated' });
  });

  it('截断复核（整取路径同理）', async () => {
    const fetchFn = vi.fn(async () => res(200, { body: Buffer.alloc(50, 1), contentLength: '100' }));
    const r = await downloadAttachment(ATT, fetchFn);
    expect(r).toMatchObject({ ok: false, kind: 'http', status: 'truncated' });
  });

  it('实收 == Content-Length：完整下发不受影响', async () => {
    const fetchFn = vi.fn(async () =>
      res(200, { body: Buffer.alloc(100, 1), contentLength: '100', streaming: true }),
    );
    const r = await downloadAttachment(ATT, fetchFn);
    expect(r).toMatchObject({ ok: true, via: 'tmp_url' });
  });

  it('无 Content-Length（chunked）：无法比对，按原样收体', async () => {
    const fetchFn = vi.fn(async () => res(200, { body: Buffer.from('img-bytes'), contentLength: null }));
    const r = await downloadAttachment(ATT, fetchFn);
    expect(r).toMatchObject({ ok: true, via: 'tmp_url' });
  });

  it('缺 tmp_url -> noTmpUrl 失败（fetch 零调用，不 hang）', async () => {
    const fetchFn = vi.fn();
    const r = await downloadAttachment({ name: 'x.png' }, fetchFn);
    expect(r).toMatchObject({ ok: false, kind: 'noTmpUrl' });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('tmp_url 为空串同样 noTmpUrl', async () => {
    const fetchFn = vi.fn();
    const r = await downloadAttachment({ tmp_url: '', name: 'x.png' }, fetchFn);
    expect(r).toMatchObject({ ok: false, kind: 'noTmpUrl' });
    expect(fetchFn).not.toHaveBeenCalled();
  });
});
