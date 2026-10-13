// download.ts 单测：复制后三处改动（cancel/拒收/超时）+ 继承防线
import { describe, it, expect, vi } from 'vitest';
import { downloadAttachment, MAX_BYTES, withTimeout } from '../src/download';

function res(
  status: number,
  opts: {
    body?: Buffer;
    contentLength?: string | null;
    streaming?: boolean;
    onBodyRead?: () => void;
    onCancel?: () => void;
    slow?: number; // 挂起毫秒（超时用例）
  } = {},
) {
  const { body = Buffer.from('x'), contentLength = null, streaming = false, onBodyRead, onCancel, slow = 0 } = opts;
  const read = async () => {
    onBodyRead?.();
    if (slow) await new Promise((r) => setTimeout(r, slow));
  };
  return {
    status,
    headers: { get: (n: string) => (n.toLowerCase() === 'content-length' ? contentLength : null) },
    body: streaming
      ? {
          getReader: () => {
            let sent = false;
            return {
              read: async () => {
                await read();
                if (sent) return { done: true };
                sent = true;
                return { done: false, value: new Uint8Array(body) };
              },
              cancel: async () => { onCancel?.(); },
            };
          },
        }
      : undefined,
    arrayBuffer: async () => {
      await read();
      return body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength);
    },
  };
}

const ATT = { attachmentToken: 'tok_abc', tmp_url: 'https://tmp.feishucdn.com/x', name: 'a.png', size: 100 };

describe('继承防线（与识别包同口径）', () => {
  it('元数据预检：size >10MB 不下载', async () => {
    const fetchFn = vi.fn();
    const r = await downloadAttachment({ ...ATT, size: MAX_BYTES + 1 }, fetchFn, { authHeader: { Authorization: 'Bearer t' } });
    expect(r).toMatchObject({ ok: false, kind: 'oversize' });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('状态先行：非 200 不收 body', async () => {
    const onBodyRead = vi.fn();
    const fetchFn = vi.fn(async () => res(401, { onBodyRead }));
    const r = await downloadAttachment({ attachmentToken: 'tok' }, fetchFn, { authHeader: { Authorization: 'Bearer t' } });
    expect(r).toMatchObject({ ok: false, kind: 'http', status: 401 });
    expect(onBodyRead).not.toHaveBeenCalled();
  });

  it('Content-Length >10MB：不收体直接超限', async () => {
    const onBodyRead = vi.fn();
    const fetchFn = vi.fn(async () => res(200, { contentLength: String(MAX_BYTES + 1), onBodyRead }));
    const r = await downloadAttachment({ attachmentToken: 'tok' }, fetchFn, { authHeader: { Authorization: 'Bearer t' } });
    expect(r).toMatchObject({ ok: false, kind: 'oversize' });
    expect(onBodyRead).not.toHaveBeenCalled();
  });

  it('tmp_url 403 -> 回退鉴权路径', async () => {
    const calls: string[] = [];
    const fetchFn = vi.fn(async (url: string) => {
      calls.push(url);
      if (url.includes('tmp.feishucdn.com')) return res(403);
      return res(200, { body: Buffer.from('real'), contentLength: '4' });
    });
    const r = await downloadAttachment(ATT, fetchFn, { authHeader: { Authorization: 'Bearer user-token' } });
    expect(r).toMatchObject({ ok: true, via: 'token' });
    expect(calls).toHaveLength(2);
  });
});

describe('改动①：流式超限 cancel + abort', () => {
  it('流式累计 >10MB 立即 reader.cancel() 并触发 abort', async () => {
    const onCancel = vi.fn();
    const fetchFn = vi.fn(async () =>
      res(200, { body: Buffer.alloc(MAX_BYTES + 1, 1), streaming: true, onCancel }),
    );
    const r = await downloadAttachment({ attachmentToken: 'tok' }, fetchFn, { authHeader: { Authorization: 'Bearer t' } });
    expect(r).toMatchObject({ ok: false, kind: 'oversize' });
    expect(onCancel).toHaveBeenCalledTimes(1); // 取消动作发生，不留连接
  });
});

describe('改动②：不可流式缺失/非法 Content-Length 拒收', () => {
  it('缺失 Content-Length -> 拒收（禁整取敞口）', async () => {
    const onBodyRead = vi.fn();
    const fetchFn = vi.fn(async () => res(200, { contentLength: null, onBodyRead }));
    const r = await downloadAttachment({ attachmentToken: 'tok' }, fetchFn, { authHeader: { Authorization: 'Bearer t' } });
    expect(r).toMatchObject({ ok: false, kind: 'http', status: 'rejected' });
    expect(onBodyRead).not.toHaveBeenCalled(); // 未整取
  });

  it('非法 Content-Length（非数字）-> 拒收', async () => {
    const fetchFn = vi.fn(async () => res(200, { contentLength: 'garbage' }));
    const r = await downloadAttachment({ attachmentToken: 'tok' }, fetchFn, { authHeader: { Authorization: 'Bearer t' } });
    expect(r).toMatchObject({ ok: false, kind: 'http', status: 'rejected' });
  });

  it('tmp_url 被拒收 -> 不回退（防线语义一致）', async () => {
    const fetchFn = vi.fn(async () => res(200, { contentLength: null }));
    const r = await downloadAttachment(ATT, fetchFn, { authHeader: { Authorization: 'Bearer t' } });
    expect(r).toMatchObject({ ok: false, kind: 'http', status: 'rejected', stage: 'tmp_url' });
    expect(fetchFn).toHaveBeenCalledTimes(1);
  });
});

describe('改动③：超时双保险', () => {
  it('withTimeout：挂起工作按预算拒绝 __timeout__，finally 清理', async () => {
    const slow = withTimeout(async () => {
      await new Promise((r) => setTimeout(r, 500));
      return 'done';
    }, 50);
    await expect(slow).rejects.toThrow('__timeout__');
  });

  it('withTimeout：预算内完成正常返回', async () => {
    const r = await withTimeout(async () => 'ok', 1000);
    expect(r).toBe('ok');
  });

  it('下载收体挂起 -> 超时归系统失败（status=timeout）', async () => {
    const fetchFn = vi.fn(async () => res(200, { contentLength: '4', slow: 500 }));
    const r = await downloadAttachment({ attachmentToken: 'tok' }, fetchFn, { authHeader: { Authorization: 'Bearer t' } }, 50);
    expect(r).toMatchObject({ ok: false, kind: 'http', status: 'timeout' });
  });

  it('tmp_url 超时 -> 回退鉴权路径', async () => {
    const calls: string[] = [];
    const fetchFn = vi.fn(async (url: string) => {
      calls.push(url);
      if (url.includes('tmp.feishucdn.com')) return res(200, { contentLength: '4', slow: 500 });
      return res(200, { body: Buffer.from('ok'), contentLength: '2' });
    });
    const r = await downloadAttachment(ATT, fetchFn, { authHeader: { Authorization: 'Bearer t' } }, 50);
    expect(r).toMatchObject({ ok: true, via: 'token' });
    expect(calls).toHaveLength(2);
  });
});
