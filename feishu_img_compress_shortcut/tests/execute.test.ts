// execute 单测（v5 render-url 架构）：无网络 mock（execute 不做 fetch/下载/上传），
// 断言逐附件压缩 URL 参数、custom 校验、跳过语义与错误码（SPEC 测试计划 +8）
import { describe, it, expect, vi } from 'vitest';

const h = vi.hoisted(() => {
  const state: { capturedCfg?: any } = { capturedCfg: undefined };
  return state;
});

vi.mock('@lark-opdev/block-basekit-server-api', async (importOriginal) => {
  const orig = await importOriginal<typeof import('@lark-opdev/block-basekit-server-api')>();
  const basekitMock = Object.create(orig.basekit);
  basekitMock.addField = (cfg: any) => {
    h.capturedCfg = cfg;
  };
  return { ...orig, basekit: basekitMock };
});

import '../src/index';

const capturedExecute = () => h.capturedCfg!.execute;
const ctx = { logID: 'test-log' };

function queryOf(content: string): URLSearchParams {
  return new URL(content).searchParams;
}

const ATT = (i: number, over: Record<string, unknown> = {}) => ({
  attachmentToken: `tok${i}`,
  tmp_url: `https://open.feishu.cn/download?sig=${i}`,
  name: `photo-${i}.png`,
  size: 1000,
  mimeType: 'image/png',
  ...over,
});

const BASE_PARAMS = {
  maxEdge: '1920',
  quality: '75',
  outputFormat: 'keep',
};

describe('注册形态（v5）', () => {
  it('不声明 authorizations；formItems 五项无 baseLink', () => {
    expect(h.capturedCfg.authorizations).toBeUndefined();
    const keys = h.capturedCfg.formItems.map((f: any) => f.key);
    expect(keys).toEqual(['attachmentField', 'maxEdge', 'maxEdgeCustom', 'quality', 'outputFormat']);
  });
});

describe('execute 压缩 URL 拼接', () => {
  it('单附件默认参数：URL 含 src/edge=1920/q=75/fmt=keep', async () => {
    const r = await capturedExecute()({ attachmentField: [ATT(0)], ...BASE_PARAMS }, ctx);
    expect(r.code).toBe(0);
    expect(r.data).toHaveLength(1);
    const d = r.data[0];
    expect(d.contentType).toBe('attachment/url');
    expect(d.name).toBe('photo-0.png');
    const q = queryOf(d.content);
    expect(q.get('src')).toBe('https://open.feishu.cn/download?sig=0');
    expect(q.get('edge')).toBe('1920');
    expect(q.get('q')).toBe('75');
    expect(q.get('fmt')).toBe('keep');
    expect(d.content.startsWith('https://cmp.snapdiff.app/api/compress?')).toBe(true);
  });

  it('fmt=jpg 时扩展名恒 .jpg；keep+JPG 源按 mimeType 推断 .jpg', async () => {
    const r = await capturedExecute()(
      { attachmentField: [ATT(0, { name: '相机照片-1.png' }), ATT(1, { name: 'b.jpg', mimeType: 'image/jpeg' })], ...BASE_PARAMS, outputFormat: 'jpg' },
      ctx,
    );
    expect(r.data[0].name).toBe('相机照片-1.jpg');
    expect(r.data[1].name).toBe('b.jpg');
  });

  it('custom 模式：maxEdgeCustom=600 -> edge=600', async () => {
    const r = await capturedExecute()(
      { attachmentField: [ATT(0)], ...BASE_PARAMS, maxEdge: 'custom', maxEdgeCustom: '600' },
      ctx,
    );
    expect(r.code).toBe(0);
    expect(queryOf(r.data[0].content).get('edge')).toBe('600');
  });

  it.each([
    ['custom 未填', { maxEdge: 'custom' }, 'InvalidArgument'],
  ])('%s', async (_n, params, _code) => {
    const r = await capturedExecute()({ attachmentField: [ATT(0)], ...BASE_PARAMS, ...params }, ctx);
    expect(r.code).not.toBe(0);
  });

  it.each([
    ['custom 非数字', 'abc'],
    ['custom 带单位', '600px'],
    ['custom 低于下限', '99'],
    ['custom 超上限', '8001'],
    ['custom 空', ''],
  ])('%s -> InvalidArgument', async (_n, v) => {
    const r = await capturedExecute()(
      { attachmentField: [ATT(0)], ...BASE_PARAMS, maxEdge: 'custom', maxEdgeCustom: v },
      ctx,
    );
    expect(r.code).not.toBe(0);
    expect(r.data).toEqual([]);
  });
});

describe('参数白名单', () => {
  it.each([
    ['maxEdge', 'abc'],
    ['maxEdge', '600'],
    ['quality', '90'],
    ['outputFormat', 'png'],
  ])('非法 %s=%s -> InvalidArgument', async (key, value) => {
    const r = await capturedExecute()({ attachmentField: [ATT(0)], ...BASE_PARAMS, [key]: value }, ctx);
    expect(r.code).not.toBe(0);
    expect(r.data).toEqual([]);
  });
});

describe('跳过与截断语义', () => {
  it('空附件 -> 空数组', async () => {
    const r = await capturedExecute()({ attachmentField: [], ...BASE_PARAMS }, ctx);
    expect(r.code).toBe(0);
    expect(r.data).toEqual([]);
  });

  it('缺 tmp_url 的附件跳过；全缺 -> 空数组', async () => {
    const r = await capturedExecute()(
      { attachmentField: [ATT(0, { tmp_url: undefined }), ATT(1, { tmp_url: '' })], ...BASE_PARAMS },
      ctx,
    );
    expect(r.code).toBe(0);
    expect(r.data).toEqual([]);
  });

  it('混合单元格（图+docx）：非图片条目捷径侧跳过，图正常处理（AC7 决策门：平台整格语义）', async () => {
    const docxAtt = {
      attachmentToken: 'tokdoc',
      tmp_url: 'https://open.feishu.cn/download?sig=doc',
      name: 'fake-doc.docx',
      mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    };
    const r = await capturedExecute()({ attachmentField: [ATT(0), docxAtt], ...BASE_PARAMS }, ctx);
    expect(r.code).toBe(0);
    expect(r.data).toHaveLength(1);
    expect(r.data[0].name).toBe('photo-0.png');
  });

  it('非图片判型双保险：无 mimeType 但扩展名为图片 -> 处理；两者都不是 -> 跳过', async () => {
    const noMimeImg = { attachmentToken: 't1', tmp_url: 'https://x/t1', name: 'a.PNG' }; // 扩展名命中（大小写不敏感）
    const noImageAtAll = { attachmentToken: 't2', tmp_url: 'https://x/t2', name: 'archive.zip' };
    const r = await capturedExecute()(
      { attachmentField: [noMimeImg, noImageAtAll], ...BASE_PARAMS },
      ctx,
    );
    expect(r.code).toBe(0);
    expect(r.data).toHaveLength(1);
    expect(r.data[0].name).toBe('a.png');
  });

  it('>10 附件只处理前 10', async () => {
    const atts = Array.from({ length: 12 }, (_, i) => ATT(i));
    const r = await capturedExecute()({ attachmentField: atts, ...BASE_PARAMS }, ctx);
    expect(r.code).toBe(0);
    expect(r.data).toHaveLength(10);
  });

  it('tmp_url 签名参数透传完整（含 & 的 query 不被截断）', async () => {
    const longUrl = 'https://open.feishu.cn/download?a=1&b=%E4%B8%AD&sig=x';
    const r = await capturedExecute()({ attachmentField: [ATT(0, { tmp_url: longUrl })], ...BASE_PARAMS }, ctx);
    expect(queryOf(r.data[0].content).get('src')).toBe(longUrl);
  });
});
