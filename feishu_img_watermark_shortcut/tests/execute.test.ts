// execute 闭环单测：mock basekit 注册与 context.fetch（单测层允许 mock）
// 真渲染（text-render/watermark 真跑）+ 假下载/上传
import { describe, it, expect, vi } from 'vitest';
import { PNG } from 'pngjs';
import jsQR from 'jsqr';

const h = vi.hoisted(() => {
  const state: {
    capturedExecute?: (p: Record<string, unknown>, ctx: Record<string, any>) => Promise<any>;
    capturedField?: any;
  } = { capturedExecute: undefined, capturedField: undefined };
  return state;
});

vi.mock('@lark-opdev/block-basekit-server-api', async (importOriginal) => {
  const orig = await importOriginal<typeof import('@lark-opdev/block-basekit-server-api')>();
  const basekitMock = Object.create(orig.basekit);
  basekitMock.addField = (cfg: any) => {
    h.capturedExecute = cfg.execute;
    h.capturedField = cfg;
  };
  return { ...orig, basekit: basekitMock };
});

import '../src/index';

// 生产表单标准 baseLink（默认注入，个别用例可覆盖测试缺失/非法形态）
const DEFAULT_BASE_LINK = 'https://xxx.larkoffice.com/base/Pc9OpwAV4nLdU7lTy71tabc?table=tblG8WiF7PBVncAj&view=vew1';
const execute = (p: Record<string, unknown>, ctx: Record<string, any>) => h.capturedExecute!({ baseLink: DEFAULT_BASE_LINK, ...p }, ctx);

/** 构造测试照片 PNG（渐变，100+px） */
function photoPng(w = 600, h = 400): Buffer {
  const png = new PNG({ width: w, height: h });
  for (let i = 0; i < w * h; i++) {
    png.data[i * 4] = 40 + (i % 60);
    png.data[i * 4 + 1] = 80;
    png.data[i * 4 + 2] = 160;
    png.data[i * 4 + 3] = 255;
  }
  return PNG.sync.write(png);
}

/** mock context：图片下载 + 上传 + 换 URL（生产形态：无 token/baseToken，fetch 记录授权第三参） */
function makeContext(opts: { downloadBody?: Buffer; downloadStatus?: number; recordURL?: string } = {}) {
  const { downloadBody = photoPng(), downloadStatus = 200, recordURL } = opts;
  const fetchCalls: { url: string; init?: any; authId?: string }[] = [];
  const ctx = {
    logID: 'test-log',
    baseID: '7395539782238404612', // 生产是数字内部 id，非 app_token
    recordURL,
    fetch: async (url: string, init?: any, authId?: string) => {
      fetchCalls.push({ url, init, authId });
      if (url.includes('tmp.feishucdn.com') || url.includes('/download')) {
        return {
          status: downloadStatus,
          headers: { get: () => String(downloadBody.length) },
          arrayBuffer: async () => downloadBody.buffer.slice(downloadBody.byteOffset, downloadBody.byteOffset + downloadBody.byteLength),
        };
      }
      if (url.includes('upload_all')) {
        return { status: 200, json: async () => ({ code: 0, data: { file_token: 'ft_' + Math.random().toString(36).slice(2, 8) } }) };
      }
      if (url.includes('batch_get_tmp_download_url')) {
        const tokens = new URL(url).searchParams.get('file_tokens')!.split(',');
        return {
          status: 200,
          json: async () => ({
            code: 0,
            data: { tmp_download_urls: tokens.map((t) => ({ file_token: t, tmp_download_url: `https://open.feishu.cn/tmp/${t}` })) },
          }),
        };
      }
      return { status: 404, json: async () => ({}) };
    },
  };
  return { ctx, fetchCalls };
}

function attOf(body: Buffer, name = 'photo.png') {
  return [{ attachmentToken: 'tok', tmp_url: 'https://tmp.feishucdn.com/img', name, size: body.length, mimeType: 'image/png' }];
}

describe('注册形态', () => {
  it('resultType Attachment；QR_MODE_ENABLED=true 时 formItems 含 qr 选项', () => {
    expect(h.capturedField.resultType).toEqual({ type: 17 }); // FieldType.Attachment
    const wmType = h.capturedField.formItems.find((f: any) => f.key === 'watermarkType');
    expect(wmType.props.options.map((o: any) => o.value)).toEqual(['text', 'qr']);
  });
});

describe('execute 文字水印', () => {
  it('PNG 照片 + 文字字段 -> 返回 1 张水印图（attachment/url）', async () => {
    const r = await execute(
      { attachmentField: attOf(photoPng()), watermarkType: 'text', textField: [{ type: 'text', text: '订单编号 A-1024' }], position: 'br', fontSize: 'm', color: 'white', opacity: '70' },
      makeContext().ctx,
    );
    expect(r.code).toBe(0);
    expect(r.data).toHaveLength(1);
    expect(r.data[0].contentType).toBe('attachment/url');
    expect(r.data[0].name).toBe('photo.png'.replace('.png', '') + '.png');
    expect(r.data[0].content).toContain('https://open.feishu.cn/tmp/');
  });

  it('多附件单元格（3 张图）-> 返回 3 张，顺序一致', async () => {
    const atts = [
      { attachmentToken: 't0', tmp_url: 'https://tmp.feishucdn.com/img', name: 'a.png', size: 100 },
      { attachmentToken: 't1', tmp_url: 'https://tmp.feishucdn.com/img', name: 'b.png', size: 100 },
      { attachmentToken: 't2', tmp_url: 'https://tmp.feishucdn.com/img', name: 'c.png', size: 100 },
    ];
    const r = await execute(
      { attachmentField: atts, watermarkType: 'text', textField: '订单 X', position: 'br', fontSize: 'm', color: 'white', opacity: '70' },
      makeContext().ctx,
    );
    expect(r.code).toBe(0);
    expect(r.data.map((d: any) => d.name)).toEqual(['a.png', 'b.png', 'c.png']);
  });

  it('混合单元格（2 图 + 1 docx）-> 返回 2 张，docx 跳过', async () => {
    const docx = Buffer.from('PK\x03\x04docx-bytes-0123456789', 'binary');
    const atts = [
      { attachmentToken: 't0', tmp_url: 'https://tmp/feishu/0', name: 'a.png', size: 100 },
      { attachmentToken: 't1', tmp_url: 'https://tmp/feishu/1', name: 'doc.docx', size: docx.length },
      { attachmentToken: 't2', tmp_url: 'https://tmp/feishu/2', name: 'b.png', size: 100 },
    ];
    const body = photoPng();
    const ctx = makeContext().ctx;
    const origFetch = ctx.fetch;
    ctx.fetch = async (url: string) => {
      if (url.includes('/1')) {
        return { status: 200, headers: { get: () => String(docx.length) }, arrayBuffer: async () => docx.buffer.slice(docx.byteOffset, docx.byteOffset + docx.byteLength) };
      }
      if (url.includes('tmp/feishu')) {
        return { status: 200, headers: { get: () => String(body.length) }, arrayBuffer: async () => body.buffer.slice(body.byteOffset, body.byteOffset + body.byteLength) };
      }
      return origFetch(url);
    };
    const r = await execute(
      { attachmentField: atts, watermarkType: 'text', textField: 'X', position: 'br', fontSize: 'm', color: 'white', opacity: '70' },
      ctx,
    );
    expect(r.code).toBe(0);
    expect(r.data.map((d: any) => d.name)).toEqual(['a.png', 'b.png']);
  });

  it('空附件 -> 空数组', async () => {
    const r = await execute(
      { attachmentField: [], watermarkType: 'text', textField: 'X' },
      makeContext().ctx,
    );
    expect(r).toEqual({ code: 0, data: [] });
  });

  it('文字未配置（textField 缺失）-> InvalidArgument', async () => {
    const r = await execute(
      { attachmentField: attOf(photoPng()), watermarkType: 'text' },
      makeContext().ctx,
    );
    expect(r.code).not.toBe(0);
    expect(r.code).toBe(1254406); // FieldCode.InvalidArgument
  });

  it('行级文字为空 -> 空数组（区别于未配置）', async () => {
    const r = await execute(
      { attachmentField: attOf(photoPng()), watermarkType: 'text', textField: '   ' },
      makeContext().ctx,
    );
    expect(r).toEqual({ code: 0, data: [] });
  });

  it('非法枚举值 -> InvalidArgument', async () => {
    for (const bad of [
      { watermarkType: 'video' },
      { position: 'middle' },
      { fontSize: 'xl' },
      { color: 'green' },
      { opacity: '66' },
    ]) {
      const r = await execute(
        { attachmentField: attOf(photoPng()), watermarkType: 'text', textField: 'X', ...bad },
        makeContext().ctx,
      );
      expect(r.code).toBe(1254406);
    }
  });
});

describe('execute QR 水印', () => {
  it('recordURL -> QR 水印，产物 jsQR 回扫通过', async () => {
    const recordURL = 'https://my.feishu.cn/base/WEIz?table=tblH&record=recX1';
    const body = photoPng();
    const atts = attOf(body);
    let uploadedPng: Buffer | null = null;
    const ctx = makeContext({ recordURL }).ctx;
    const origFetch = ctx.fetch;
    ctx.fetch = async (url: string, init?: any) => {
      if (url.includes('upload_all')) {
        // 截获上传内容（multipart body 中的 PNG：89504E47 起到 IEND+CRC 止）
        const buf = init.body as Buffer;
        const start = buf.indexOf(Buffer.from([0x89, 0x50, 0x4e, 0x47]));
        const iend = buf.indexOf(Buffer.from('IEND'));
        uploadedPng = buf.subarray(start, iend + 8); // 'IEND' 4 字节 + CRC 4 字节
        return { status: 200, json: async () => ({ code: 0, data: { file_token: 'ft_qr' } }) };
      }
      return origFetch(url);
    };
    const r = await execute(
      { attachmentField: atts, watermarkType: 'qr', position: 'br' },
      ctx,
    );
    expect(r.code).toBe(0);
    expect(r.data).toHaveLength(1);
    // 回读上传的 PNG，jsQR 应解出 recordURL
    const png = PNG.sync.read(uploadedPng!);
    const hit = jsQR(new Uint8ClampedArray(png.data.buffer, png.data.byteOffset, png.width * png.height * 4), png.width, png.height);
    expect(hit?.data).toBe(recordURL);
  });

  it('recordURL 空（调试模式）-> 空数组', async () => {
    const r = await execute(
      { attachmentField: attOf(photoPng()), watermarkType: 'qr' },
      makeContext({ recordURL: '' }).ctx,
    );
    expect(r).toEqual({ code: 0, data: [] });
  });
});

describe('execute 防线', () => {
  it('超限附件（size >10MB）-> 跳过；全跳过 -> 空数组', async () => {
    const r = await execute(
      { attachmentField: [{ attachmentToken: 't', size: 11 * 1024 * 1024, tmp_url: 'https://tmp/x' }], watermarkType: 'text', textField: 'X' },
      makeContext().ctx,
    );
    expect(r).toEqual({ code: 0, data: [] });
  });

  it('下载 401（系统失败）-> FieldCode.Error（不被部分成功掩盖）', async () => {
    const ctx = makeContext({ downloadStatus: 401 }).ctx;
    const r = await execute(
      { attachmentField: attOf(photoPng()), watermarkType: 'text', textField: 'X' },
      ctx,
    );
    expect(r.code).not.toBe(0);
    expect(r.code).toBe(1254500); // FieldCode.Error
  });

  it('附件名缺失 -> 兜底 watermarked-N.png', async () => {
    const r = await execute(
      { attachmentField: [{ attachmentToken: 't', tmp_url: 'https://tmp/x', size: 100 }], watermarkType: 'text', textField: 'X' },
      makeContext().ctx,
    );
    expect(r.code).toBe(0);
    expect(r.data[0].name).toBe('watermarked-1.png');
  });
});

describe('生产凭据架构（2026-10-13 授权注入）', () => {
  it('上传/换 URL 走授权注入（fetch 第三参），headers 无裸 Authorization，parent_node=baseLink 提取的 app_token', async () => {
    const { ctx, fetchCalls } = makeContext();
    const r = await execute(
      { attachmentField: attOf(photoPng()), watermarkType: 'text', textField: 'X' },
      ctx,
    );
    expect(r.code).toBe(0);
    const upCalls = fetchCalls.filter((c) => c.url.includes('upload_all'));
    const urlCalls = fetchCalls.filter((c) => c.url.includes('batch_get_tmp_download_url'));
    expect(upCalls.length).toBe(1);
    expect(urlCalls.length).toBe(1);
    // 授权注入：第三参 = addField 声明的授权 id
    expect(upCalls[0].authId).toBe('feishu_user_auth');
    expect(urlCalls[0].authId).toBe('feishu_user_auth');
    // 凭证平台托管，代码不得携带裸 token 头
    expect(upCalls[0].init.headers.Authorization).toBeUndefined();
    // multipart body 里 parent_node 必须是 app_token（非数字 baseID）
    const bodyStr = upCalls[0].init.body.toString();
    expect(bodyStr).toContain('Pc9OpwAV4nLdU7lTy71tabc');
    expect(bodyStr).not.toContain('7395539782238404612');
  });

  it('baseLink 缺失 -> InvalidArgument 1254406（表单问题非运行错误）', async () => {
    const r = await execute(
      { attachmentField: attOf(photoPng()), watermarkType: 'text', textField: 'X', baseLink: null },
      makeContext().ctx,
    );
    expect(r.code).toBe(1254406);
  });

  it('baseLink 是纯数字 baseID（常见误填）-> InvalidArgument 1254406', async () => {
    const r = await execute(
      { attachmentField: attOf(photoPng()), watermarkType: 'text', textField: 'X', baseLink: '7395539782238404612' },
      makeContext().ctx,
    );
    expect(r.code).toBe(1254406);
  });
});
