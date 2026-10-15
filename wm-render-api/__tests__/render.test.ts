// render.ts 单测：normalizeQuery 校验/白名单 + renderWatermark 主链路（mock 源图拉取，真解码渲染）
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderWatermark, normalizeQuery, RenderError } from '../lib/render';
import * as sourceFetch from '../lib/source-fetch';

vi.mock('../lib/source-fetch');

const TMP_URL = 'https://open.feishu.cn/open-apis/drive/v1/medias/xxx/download?signature=abc';

const Q = (over: Partial<Record<string, string>> = {}) => ({
  src: TMP_URL,
  type: 'text',
  text: '内部资料',
  pos: 'br',
  size: 'm',
  color: 'white',
  opacity: '70',
  ...over,
});

beforeEach(() => {
  vi.mocked(sourceFetch.renderSource).mockReset();
});

function mockSource(status: number, body?: Buffer) {
  const buf = body ?? Buffer.alloc(0);
  vi.mocked(sourceFetch.renderSource).mockResolvedValue({
    status,
    headers: { get: (n: string) => (n.toLowerCase() === 'content-length' && body ? String(body.length) : null) },
    arrayBuffer: async () => buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength),
  } as any);
}

/** 合成一张 400x300 白底 PNG（绕开 decode 的 MIN_SHORT_SIDE=100 小图拦截） */
function bigPng(): Buffer {
  const { PNG } = require('pngjs') as typeof import('pngjs');
  const png = new PNG({ width: 400, height: 300 });
  png.data.fill(255);
  return Buffer.from(PNG.sync.write(png));
}

describe('normalizeQuery 校验', () => {
  it('缺 src -> 400；非法 URL -> 400', () => {
    expect(() => normalizeQuery(Q({ src: '' }))).toThrowError(/missing src/);
    expect(() => normalizeQuery(Q({ src: 'not a url' }))).toThrow(RenderError);
  });

  it('SSRF 防护：非飞书系域名拒绝；http 拒绝', () => {
    expect(() => normalizeQuery(Q({ src: 'https://evil.example.com/a.png' }))).toThrowError(/not allowed/);
    expect(() => normalizeQuery(Q({ src: 'http://open.feishu.cn/a.png' }))).toThrowError(/https/);
  });

  it('飞书系域名（feishu.cn/feishucdn.com/larkoffice.com）放行', () => {
    for (const host of ['open.feishu.cn', 'tmp.feishucdn.com', 'xxx.larkoffice.com']) {
      expect(normalizeQuery(Q({ src: `https://${host}/a` })).src).toBeTruthy();
    }
  });

  it('未知 type -> 400；空内容 -> 422；档位外回退默认值', () => {
    expect(() => normalizeQuery(Q({ type: 'pdf' }))).toThrowError(/type/);
    expect(() => normalizeQuery(Q({ text: '  ' }))).toThrowError(/empty/);
    const q = normalizeQuery(Q({ pos: 'xx', size: 'yy', color: 'zz', opacity: '99' }));
    expect(q).toMatchObject({ position: 'br', fontSize: 'm', color: 'white', opacity: 70 });
  });
});

describe('renderWatermark 主链路（真解码真渲染）', () => {
  it('PNG 源 + 文字水印 -> 输出 PNG buffer', async () => {
    mockSource(200, bigPng());
    const out = await renderWatermark(Q({ text: '机密' }));
    expect(out.mime).toBe('image/png');
    expect(out.buffer.length).toBeGreaterThan(0);
    expect(out.buffer[0]).toBe(0x89); // PNG magic
  });

  it('源图 404 -> 422 source not fetchable', async () => {
    mockSource(404);
    await expect(renderWatermark(Q())).rejects.toThrowError(/not fetchable/);
  });

  it('源图非图片（文本字节）-> 422 not decodable', async () => {
    mockSource(200, Buffer.from('this is not an image at all'));
    await expect(renderWatermark(Q())).rejects.toThrowError(/not decodable/);
  });

  it('QR 水印模式 -> 输出 buffer', async () => {
    mockSource(200, bigPng());
    const out = await renderWatermark(Q({ type: 'qr', text: 'https://example.com/rec/123' }));
    expect(out.mime).toBe('image/png');
    expect(out.buffer.length).toBeGreaterThan(0);
  });
});
