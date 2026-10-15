// execute 单测（v5 render-url 架构）：无网络 mock（execute 不再 fetch/下载/上传），
// 断言逐附件渲染 URL 参数、跳过语义与错误码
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

const ATT = (i: number) => ({
  attachmentToken: `tok${i}`,
  tmp_url: `https://open.feishu.cn/download?sig=${i}`,
  name: `photo-${i}.png`,
  size: 1000,
  mimeType: 'image/png',
});

const TEXT_PARAMS = {
  watermarkType: 'text',
  textField: '内部资料',
  position: 'br',
  fontSize: 'm',
  color: 'white',
  opacity: '70',
};

describe('注册形态（v5）', () => {
  it('不声明 authorizations；formItems 无 baseLink', () => {
    expect(h.capturedCfg.authorizations).toBeUndefined();
    const keys = h.capturedCfg.formItems.map((f: any) => f.key);
    expect(keys).toEqual(['attachmentField', 'watermarkType', 'textField', 'position', 'fontSize', 'color', 'opacity']);
  });
});

describe('execute 渲染 URL 拼接', () => {
  it('单附件：URL 含 src/type/text/pos/size/color/opacity 全参数', async () => {
    const r = await capturedExecute()({ attachmentField: [ATT(0)], ...TEXT_PARAMS }, ctx);
    expect(r.code).toBe(0);
    expect(r.data).toHaveLength(1);
    const d = r.data[0];
    expect(d.contentType).toBe('attachment/url');
    expect(d.name).toBe('photo-0.png');
    const q = queryOf(d.content);
    expect(q.get('src')).toBe('https://open.feishu.cn/download?sig=0');
    expect(q.get('type')).toBe('text');
    expect(q.get('text')).toBe('内部资料');
    expect(q.get('pos')).toBe('br');
    expect(q.get('size')).toBe('m');
    expect(q.get('color')).toBe('white');
    expect(q.get('opacity')).toBe('70');
  });

  it('多附件：逐附件各一条 URL（>10 截前 10）', async () => {
    const atts = Array.from({ length: 12 }, (_, i) => ATT(i));
    const r = await capturedExecute()({ attachmentField: atts, ...TEXT_PARAMS }, ctx);
    expect(r.code).toBe(0);
    expect(r.data).toHaveLength(10);
    expect(queryOf(r.data[9].content).get('src')).toContain('sig=9');
  });

  it('JPG 附件：文件名保留 jpg 后缀', async () => {
    const r = await capturedExecute()(
      { attachmentField: [{ ...ATT(0), name: 'shot.jpg', mimeType: 'image/jpeg' }], ...TEXT_PARAMS },
      ctx,
    );
    expect(r.data[0].name).toBe('shot.jpg');
  });

  it('QR 模式：text=recordURL，无 size/color/opacity 参数（视觉锁）', async () => {
    const r = await capturedExecute()(
      { attachmentField: [ATT(0)], watermarkType: 'qr', position: 'cc' },
      { ...ctx, recordURL: 'https://example.com/rec/9' },
    );
    const q = queryOf(r.data[0].content);
    expect(q.get('type')).toBe('qr');
    expect(q.get('text')).toBe('https://example.com/rec/9');
    expect(q.get('pos')).toBe('cc');
    expect(q.get('size')).toBeNull();
    expect(q.get('color')).toBeNull();
    expect(q.get('opacity')).toBeNull();
  });

  it('codeType 表单值对象形态：归一化正常出 URL', async () => {
    const r = await capturedExecute()(
      { attachmentField: [ATT(0)], ...TEXT_PARAMS, watermarkType: { value: 'text', label: '文字水印' } },
      ctx,
    );
    expect(r.code).toBe(0);
    expect(r.data).toHaveLength(1);
  });
});

describe('execute 空值与校验失败', () => {
  it('空附件 -> data []', async () => {
    const r = await capturedExecute()({ attachmentField: [], ...TEXT_PARAMS }, ctx);
    expect(r).toEqual({ code: 0, data: [] });
  });

  it('text 模式行级文字空 -> data []', async () => {
    const r = await capturedExecute()({ attachmentField: [ATT(0)], ...TEXT_PARAMS, textField: '   ' }, ctx);
    expect(r).toEqual({ code: 0, data: [] });
  });

  it('text 模式未配置文字字段 -> InvalidArgument 1254406', async () => {
    const r = await capturedExecute()(
      { attachmentField: [ATT(0)], watermarkType: 'text', position: 'br', fontSize: 'm', color: 'white', opacity: '70' },
      ctx,
    );
    expect(r.code).toBe(1254406);
  });

  it('qr 模式 recordURL 空（调试模式）-> data []', async () => {
    const r = await capturedExecute()({ attachmentField: [ATT(0)], watermarkType: 'qr', position: 'cc' }, ctx);
    expect(r).toEqual({ code: 0, data: [] });
  });

  it('缺 tmp_url 的附件跳过；全部缺 -> data []', async () => {
    const r = await capturedExecute()(
      { attachmentField: [{ attachmentToken: 't', name: 'a.png' }], ...TEXT_PARAMS },
      ctx,
    );
    expect(r).toEqual({ code: 0, data: [] });
  });

  it('非法 position -> InvalidArgument 1254406', async () => {
    const r = await capturedExecute()({ attachmentField: [ATT(0)], ...TEXT_PARAMS, position: 'xx' }, ctx);
    expect(r.code).toBe(1254406);
  });
});
