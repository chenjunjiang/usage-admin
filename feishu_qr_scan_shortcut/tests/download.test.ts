// download.ts 单测：防线顺序【状态 -> 体积 -> 收体】+ tmp_url 回退 + 失败分类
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

const ATT = { attachmentToken: 'tok_abc', tmp_url: 'https://tmp.feishucdn.com/x', name: 'a.png', size: 100 };

describe('downloadAttachment 防线', () => {
  it('tmp_url 直取成功（无鉴权头）', async () => {
    const fetchFn = vi.fn(async (url: string, init?: any) => {
      expect(init).toBeUndefined(); // tmp_url 不带 Bearer
      return res(200, { body: Buffer.from('img-bytes') });
    });
    const r = await downloadAttachment(ATT, fetchFn, { authHeader: { Authorization: 'Bearer user-token' } });
    expect(r).toMatchObject({ ok: true, via: 'tmp_url' });
    if (r.ok) expect(r.buffer.toString()).toBe('img-bytes');
  });

  it('元数据预检：attachment.size > 10MB 不下载（fetch 零调用）', async () => {
    const fetchFn = vi.fn();
    const r = await downloadAttachment({ ...ATT, size: MAX_BYTES + 1 }, fetchFn, { authHeader: { Authorization: 'Bearer t' } });
    expect(r).toMatchObject({ ok: false, kind: 'oversize' });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('tmp_url 非 200（过期 403）-> 自动回退 attachmentToken 鉴权路径', async () => {
    const calls: string[] = [];
    const fetchFn = vi.fn(async (url: string, init?: any) => {
      calls.push(url);
      if (url.includes('tmp.feishucdn.com')) return res(403);
      expect(init.headers.Authorization).toBe('Bearer user-token');
      return res(200, { body: Buffer.from('real-img') });
    });
    const r = await downloadAttachment(ATT, fetchFn, { authHeader: { Authorization: 'Bearer user-token' } });
    expect(r).toMatchObject({ ok: true, via: 'token' });
    expect(calls).toHaveLength(2);
    expect(calls[1]).toContain('/drive/v1/medias/tok_abc/download');
  });

  it('tmp_url 网络异常（fetch 抛错）-> 回退鉴权路径', async () => {
    const fetchFn = vi.fn(async (url: string) => {
      if (url.includes('tmp.feishucdn.com')) throw new Error('ECONNRESET');
      return res(200, { body: Buffer.from('ok') });
    });
    const r = await downloadAttachment(ATT, fetchFn, { authHeader: { Authorization: 'Bearer user-token' } });
    expect(r).toMatchObject({ ok: true, via: 'token' });
  });

  it('状态先行：鉴权路径非 200 不收 body（401/403/404/429/500）', async () => {
    for (const status of [401, 403, 404, 429, 500]) {
      const onBodyRead = vi.fn();
      const fetchFn = vi.fn(async () => res(status, { onBodyRead }));
      const r = await downloadAttachment({ attachmentToken: 'tok' }, fetchFn, { authHeader: { Authorization: 'Bearer t' } });
      expect(r).toMatchObject({ ok: false, kind: 'http', status, stage: 'token' });
      expect(onBodyRead).not.toHaveBeenCalled();
    }
  });

  it('Content-Length > 10MB：不收 body 直接超限', async () => {
    const onBodyRead = vi.fn();
    const fetchFn = vi.fn(async () =>
      res(200, { contentLength: String(MAX_BYTES + 1), onBodyRead }),
    );
    const r = await downloadAttachment({ attachmentToken: 'tok' }, fetchFn, { authHeader: { Authorization: 'Bearer t' } });
    expect(r).toMatchObject({ ok: false, kind: 'oversize' });
    expect(onBodyRead).not.toHaveBeenCalled();
  });

  it('流式收体：累计 >10MB 立即中止', async () => {
    const fetchFn = vi.fn(async () =>
      res(200, { body: Buffer.alloc(MAX_BYTES + 1, 1), streaming: true }),
    );
    const r = await downloadAttachment({ attachmentToken: 'tok' }, fetchFn, { authHeader: { Authorization: 'Bearer t' } });
    expect(r).toMatchObject({ ok: false, kind: 'oversize' });
  });

  it('缺失 Content-Length：整取后复核实际长度（虚假声明同理）', async () => {
    const fetchFn = vi.fn(async () =>
      res(200, { body: Buffer.alloc(MAX_BYTES + 1, 1), contentLength: null }),
    );
    const r = await downloadAttachment({ attachmentToken: 'tok' }, fetchFn, { authHeader: { Authorization: 'Bearer t' } });
    expect(r).toMatchObject({ ok: false, kind: 'oversize' });
  });

  it('无 tmp_url 且无 attachmentToken -> http 失败（不 hang）', async () => {
    const fetchFn = vi.fn();
    const r = await downloadAttachment({ name: 'x.png' }, fetchFn, { authHeader: { Authorization: 'Bearer t' } });
    expect(r).toMatchObject({ ok: false, kind: 'http' });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('tmp_url 超限不回退（图本身就大，鉴权路径结果相同）', async () => {
    const fetchFn = vi.fn(async () => res(200, { contentLength: String(MAX_BYTES + 1) }));
    const r = await downloadAttachment(ATT, fetchFn, { authHeader: { Authorization: 'Bearer t' } });
    expect(r).toMatchObject({ ok: false, kind: 'oversize' });
    expect(fetchFn).toHaveBeenCalledTimes(1); // 未回退
  });
});
