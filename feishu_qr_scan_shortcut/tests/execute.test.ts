// execute 闭环单测：mock basekit 注册与 context.fetch 网络层（单测层允许 mock）
// 真解码（decode.ts 真实跑 pngjs/jpeg-js/jsQR/zxing）+ 假下载
import { describe, it, expect, vi } from 'vitest';
import bwip from 'bwip-js';
import QRCode from 'qrcode';
import * as jpeg from 'jpeg-js';
import { PNG } from 'pngjs';
import { compositeWhite } from '../src/decode';

// vi.hoisted：工厂提升后仍可安全引用的共享句柄
const h = vi.hoisted(() => {
  const state: {
    capturedExecute?: (p: Record<string, unknown>, ctx: Record<string, any>) => Promise<any>;
    capturedField?: any;
  } = { capturedExecute: undefined, capturedField: undefined };
  return state;
});

vi.mock('@lark-opdev/block-basekit-server-api', async (importOriginal) => {
  const orig = await importOriginal<typeof import('@lark-opdev/block-basekit-server-api')>();
  // basekit 是 class 实例（方法在原型上不可枚举），用 Object.create 保留原型链再覆写 addField
  const basekitMock = Object.create(orig.basekit);
  basekitMock.addField = (cfg: any) => {
    h.capturedExecute = cfg.execute;
    h.capturedField = cfg;
  };
  return { ...orig, basekit: basekitMock };
});

import '../src/index';

const execute = (p: Record<string, unknown>, ctx: Record<string, any>) => h.capturedExecute!(p, ctx);

/** mock context：fetch 按 URL 返回指定响应（生产形态：无 token，handler 收授权第三参） */
function makeContext(handler: (url: string, init?: any, authId?: string) => Promise<any>) {
  return { logID: 'test-log', fetch: handler };
}

/** 200 图片响应（整取路径：arrayBuffer） */
function imgRes(body: Buffer) {
  return { status: 200, headers: { get: () => null }, arrayBuffer: async () => body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength) };
}

const WARN = {
  notImage: '⚠️ 仅支持 PNG/JPG 图片',
  noCode: '⚠️ 未识别到码',
  oversize: '⚠️ 图片过大，请压缩后重试',
  corrupt: '⚠️ 图片损坏或格式不支持',
};

async function qrPng(text: string): Promise<Buffer> {
  return QRCode.toBuffer(text, { width: 400 });
}
async function barPng(bcid: 'code128' | 'ean13', text: string): Promise<Buffer> {
  return bwip.toBuffer({ bcid, text, scale: 4, height: 15 });
}
async function toJpg(pngBuf: Buffer): Promise<Buffer> {
  const png = PNG.sync.read(pngBuf);
  // bwip PNG 是透明底：jpeg 无 alpha，必须先合成白底（模拟真实照片无透明通道）
  const rgba = compositeWhite(png.data, png.width * png.height);
  const jpg = jpeg.encode({ data: rgba, width: png.width, height: png.height }, 95);
  return Buffer.from(jpg.data);
}

/** 附件 + 下载响应的快捷构造（tmp_url 直取） */
function attWith(img: Buffer) {
  return {
    att: [{ attachmentToken: 'tok', tmp_url: 'https://tmp.feishucdn.com/img', name: 'a.png', size: img.length, mimeType: 'image/png' }],
    ctx: makeContext(async () => imgRes(img)),
  };
}

describe('注册形态', () => {
  it('resultType 锁定 Text；formItems 含附件字段与码型', () => {
    expect(h.capturedField.resultType).toEqual({ type: 1 }); // FieldType.Text = 1
    const keys = h.capturedField.formItems.map((f: any) => f.key);
    expect(keys).toEqual(['attachmentField', 'codeType']);
  });

  it('v5：不声明 authorizations（tmp_url 直链无需授权）', () => {
    expect(h.capturedField.authorizations).toBeUndefined();
  });
});

describe('execute 识别闭环', () => {
  it('PNG QR（auto 模式）-> 码内容', async () => {
    const { att, ctx } = attWith(await qrPng('asset-0001'));
    const r = await execute({ attachmentField: att, codeType: 'auto' }, ctx);
    expect(r).toEqual({ code: 0, data: 'asset-0001' });
  });

  it('PNG Code128（barcode 模式）-> 码内容', async () => {
    const { att, ctx } = attWith(await barPng('code128', 'ABC-1234567890'));
    const r = await execute({ attachmentField: att, codeType: 'barcode' }, ctx);
    expect(r).toEqual({ code: 0, data: 'ABC-1234567890' });
  });

  it('PNG EAN-13（auto）-> 13 位全码', async () => {
    const { att, ctx } = attWith(await barPng('ean13', '4006381333931'));
    const r = await execute({ attachmentField: att, codeType: 'auto' }, ctx);
    expect(r).toEqual({ code: 0, data: '4006381333931' });
  });

  it('JPG QR -> 码内容', async () => {
    const { att, ctx } = attWith(await toJpg(await qrPng('jpg-qr-1')));
    const r = await execute({ attachmentField: att, codeType: 'qr' }, ctx);
    expect(r).toEqual({ code: 0, data: 'jpg-qr-1' });
  });

  it('JPG Code128 -> 码内容', async () => {
    const { att, ctx } = attWith(await toJpg(await barPng('code128', 'JPG-C128')));
    const r = await execute({ attachmentField: att, codeType: 'auto' }, ctx);
    expect(r).toEqual({ code: 0, data: 'JPG-C128' });
  });

  it('JPG EAN-13 -> 码内容', async () => {
    const { att, ctx } = attWith(await toJpg(await barPng('ean13', '6901234567892')));
    const r = await execute({ attachmentField: att, codeType: 'auto' }, ctx);
    expect(r).toEqual({ code: 0, data: '6901234567892' });
  });

  it('空附件 -> data null（空值非提示文本）', async () => {
    const ctx = makeContext(async () => { throw new Error('不应下载'); });
    const r = await execute({ attachmentField: [], codeType: 'auto' }, ctx);
    expect(r).toEqual({ code: 0, data: null });
  });

  it('非图片附件（docx 字节）-> ⚠️ 仅支持 PNG/JPG', async () => {
    const docx = Buffer.from('PK\x03\x04docx-bytes', 'binary');
    const { att, ctx } = attWith(docx);
    const r = await execute({ attachmentField: att, codeType: 'auto' }, ctx);
    expect(r).toEqual({ code: 0, data: WARN.notImage });
  });

  it('多附件：第 0 个非图片 -> ⚠️（不继续看第 1 个）', async () => {
    const docx = Buffer.from('PK\x03\x04x', 'binary');
    const qr = await qrPng('second-att');
    const atts = [
      { attachmentToken: 't0', tmp_url: 'https://tmp/0', size: docx.length },
      { attachmentToken: 't1', tmp_url: 'https://tmp/1', size: qr.length },
    ];
    const ctx = makeContext(async (url: string) => (url.endsWith('/0') ? imgRes(docx) : imgRes(qr)));
    const r = await execute({ attachmentField: atts, codeType: 'auto' }, ctx);
    expect(r).toEqual({ code: 0, data: WARN.notImage });
  });

  it('无码图片（纯白 PNG）-> ⚠️ 未识别到码', async () => {
    const blank = new PNG({ width: 200, height: 200 });
    blank.data.fill(255);
    const { att, ctx } = attWith(Buffer.from(PNG.sync.write(blank)));
    const r = await execute({ attachmentField: att, codeType: 'auto' }, ctx);
    expect(r).toEqual({ code: 0, data: WARN.noCode });
  });

  it('超限附件（size 元数据 >10MB）-> ⚠️ 超限，不下载（第二层 beacon 上报不受此限——usage-beacon 单测覆盖）', async () => {
    const fetchSpy = vi.fn();
    const r = await execute(
      { attachmentField: [{ attachmentToken: 't', size: 11 * 1024 * 1024, tmp_url: 'https://tmp/x' }], codeType: 'auto' },
      { logID: 'l', fetch: fetchSpy },
    );
    expect(r).toEqual({ code: 0, data: WARN.oversize });
    // 原意=不发起 tmp_url 源图下载；第二层 beacon（admin.snapdiff.app）为合法外联，不在此断言内
    const downloadCalls = fetchSpy.mock.calls.filter((c) => String(c[0]).includes('tmp'));
    expect(downloadCalls).toHaveLength(0);
  });

  it('损坏图片（截断 PNG）-> ⚠️ 损坏提示', async () => {
    const truncated = Buffer.from((await qrPng('x')).subarray(0, 40));
    const { att, ctx } = attWith(truncated);
    const r = await execute({ attachmentField: att, codeType: 'auto' }, ctx);
    expect(r).toEqual({ code: 0, data: WARN.corrupt });
  });

  it('直链 401（过期/无权限）-> FieldCode.Error（无凭据不回退）', async () => {
    const ctx = makeContext(async () => ({ status: 401, headers: { get: () => null } }));
    const r = await execute(
      { attachmentField: [{ tmp_url: 'https://tmp.feishucdn.com/expired', size: 100 }], codeType: 'auto' },
      ctx,
    );
    expect(r.code).not.toBe(0);
    expect(r.data).toBeNull();
  });

  it('缺 tmp_url -> ⚠️ 提示重传附件（非 Error）', async () => {
    const ctx = makeContext(async () => { throw new Error('不应下载'); });
    const r = await execute(
      { attachmentField: [{ attachmentToken: 'tok', size: 100 }], codeType: 'auto' },
      ctx,
    );
    expect(r).toEqual({ code: 0, data: '⚠️ 附件缺少临时链接，请删除后重新上传附件' });
  });

  it('codeType 两形态：{value,label} 对象与字符串等价', async () => {
    const { att, ctx } = attWith(await qrPng('sel-form'));
    const r = await execute(
      { attachmentField: att, codeType: { value: 'qr', label: '仅 QR 二维码' } },
      ctx,
    );
    expect(r).toEqual({ code: 0, data: 'sel-form' });
  });
});
