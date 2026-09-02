// upload.ts 单测：双判据/批量映射/请求形态/Content-Type/超时
import { describe, it, expect, vi } from 'vitest';
import { uploadOne, batchGetTmpUrls } from '../src/upload';

function jsonRes(status: number, body: unknown) {
  return { status, json: async () => body };
}

describe('uploadOne', () => {
  it('成功：HTTP 200 + code 0 + file_token（双判据）', async () => {
    const fetchFn = vi.fn(async () => jsonRes(200, { code: 0, data: { file_token: 'ft_1' } }));
    const r = await uploadOne(fetchFn, 'tok', 'base1', 'a.png', Buffer.from('x'), 'image/png', 1000);
    expect(r).toEqual({ ok: true, fileToken: 'ft_1' });
    // multipart 请求形态
    const init = fetchFn.mock.calls[0][1] as { headers: Record<string, string>; body: Buffer };
    expect(init.headers['Content-Type']).toContain('multipart/form-data');
    expect(init.body.toString()).toContain('name="parent_node"');
    expect(init.body.toString()).toContain('image/png');
  });

  it('HTTP 200 + 业务 code≠0 -> 失败（biz）', async () => {
    const fetchFn = vi.fn(async () => jsonRes(200, { code: 99991677, msg: 'token expired' }));
    const r = await uploadOne(fetchFn, 'tok', 'base1', 'a.png', Buffer.from('x'), 'image/png', 1000);
    expect(r).toMatchObject({ ok: false, status: 'biz' });
  });

  it('HTTP 429/500 -> 失败（带状态码）', async () => {
    for (const status of [429, 500]) {
      const fetchFn = vi.fn(async () => jsonRes(status, { error: 'x' }));
      const r = await uploadOne(fetchFn, 'tok', 'base1', 'a.png', Buffer.from('x'), 'image/png', 1000);
      expect(r).toMatchObject({ ok: false, status });
    }
  });

  it('非 JSON 响应 -> 失败不崩溃', async () => {
    const fetchFn = vi.fn(async () => ({ status: 502, json: async () => { throw new Error('not json'); } }));
    const r = await uploadOne(fetchFn, 'tok', 'base1', 'a.png', Buffer.from('x'), 'image/png', 1000);
    expect(r.ok).toBe(false);
  });

  it('JPEG Content-Type 正确传递', async () => {
    const fetchFn = vi.fn(async () => jsonRes(200, { code: 0, data: { file_token: 'ft' } }));
    await uploadOne(fetchFn, 'tok', 'base1', 'a.jpg', Buffer.from('x'), 'image/jpeg', 1000);
    const init = fetchFn.mock.calls[0][1] as { body: Buffer };
    expect(init.body.toString()).toContain('image/jpeg');
  });
});

describe('batchGetTmpUrls', () => {
  it('请求形态：file_tokens 单 query 逗号拼接', async () => {
    const fetchFn = vi.fn(async (url: string) => {
      expect(url).toContain('file_tokens=a,b,c');
      return jsonRes(200, {
        code: 0,
        data: {
          tmp_download_urls: [
            { file_token: 'a', tmp_download_url: 'ua' },
            { file_token: 'b', tmp_download_url: 'ub' },
            { file_token: 'c', tmp_download_url: 'uc' },
          ],
        },
      });
    });
    const r = await batchGetTmpUrls(fetchFn, 'tok', ['a', 'b', 'c'], 1000);
    expect(r.ok).toBe(true);
  });

  it('响应乱序按 file_token 映射（禁依赖 [0]）', async () => {
    const fetchFn = vi.fn(async () =>
      jsonRes(200, {
        code: 0,
        data: {
          tmp_download_urls: [
            { file_token: 'c', tmp_download_url: 'uc' },
            { file_token: 'a', tmp_download_url: 'ua' },
            { file_token: 'b', tmp_download_url: 'ub' },
          ],
        },
      }),
    );
    const r = await batchGetTmpUrls(fetchFn, 'tok', ['a', 'b', 'c'], 1000);
    expect(r.ok && r.urls.get('a')).toBe('ua');
    expect(r.ok && r.urls.get('c')).toBe('uc');
  });

  it('部分失效 token（缺失 URL）-> 失败', async () => {
    const fetchFn = vi.fn(async () =>
      jsonRes(200, { code: 0, data: { tmp_download_urls: [{ file_token: 'a', tmp_download_url: 'ua' }] } }),
    );
    const r = await batchGetTmpUrls(fetchFn, 'tok', ['a', 'b'], 1000);
    expect(r.ok).toBe(false);
  });

  it('HTTP 非 200 / 业务失败 -> 失败', async () => {
    const fetchFn = vi.fn(async () => jsonRes(403, { code: 1 }));
    const r = await batchGetTmpUrls(fetchFn, 'tok', ['a'], 1000);
    expect(r).toMatchObject({ ok: false, status: 403 });
    const fetchFn2 = vi.fn(async () => jsonRes(200, { code: 99991 }));
    const r2 = await batchGetTmpUrls(fetchFn2, 'tok', ['a'], 1000);
    expect(r2).toMatchObject({ ok: false, status: 'biz' });
  });

  it('空 token 列表直接成功（空 Map）', async () => {
    const r = await batchGetTmpUrls(vi.fn(), 'tok', [], 1000);
    expect(r.ok && r.urls.size).toBe(0);
  });
});
