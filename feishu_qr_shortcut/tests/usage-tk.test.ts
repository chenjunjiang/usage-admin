// usage-tk 单测（usage_admin tasks 7.1 第二层）：与共享格式常量一致（16 位小写 hex）、
// 确定性、缺失/空串不发键、URL 仅新增 tk 且不含 tenantKey 原文、权威拷贝校验和一致
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { computeTk, USAGE_PEPPER } from '../src/usage-tk';
import { buildRenderUrl } from '../src/render-url';
import constants from '../src/schema-constants.json';

// execute 层接线验证（等价 CLI dev 模拟语义：带 tenantKey 的 context → URL 携带 tk）——tasks 7.3 真表预演
// mock 形态与 execute.test.ts 相同（vitest 每测试文件独立模块注册表，互不影响）
const h = vi.hoisted(() => {
  const state: { capturedCfg?: { execute: (p: any, ctx: any) => Promise<any> } } = {};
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
const HEX16 = new RegExp((constants as { hex16: string }).hex16);

describe('execute 层接线（context.tenantKey → 渲染 URL tk）', () => {
  it('带 tenantKey 的 context 返回 URL 携带 16 位小写 tk，不含 tenantKey 原文', async () => {
    const out = await capturedExecute()(
      { sourceField: '测试内容', mode: 'qr', size: '400', errorCorrection: 'M' },
      { logID: 'l', tenantKey: 'tenant-e2e-check' },
    );
    const url = out.data[0].content as string;
    const tk = new URL(url).searchParams.get('tk');
    expect(tk).not.toBeNull();
    expect(HEX16.test(tk ?? '')).toBe(true);
    expect(url.includes('tenant-e2e-check')).toBe(false);
    expect(tk).toBe(computeTk('tenant-e2e-check'));
  });

  it('context 无 tenantKey 时 URL 不发 tk 键', async () => {
    const out = await capturedExecute()(
      { sourceField: '测试内容', mode: 'qr', size: '400', errorCorrection: 'M' },
      { logID: 'l' },
    );
    expect(new URL(out.data[0].content as string).searchParams.has('tk')).toBe(false);
  });
});

describe('computeTk（第二层租户假名）', () => {
  it('输出与 SHA-256(pepper+tenantKey) 前 16 位一致且匹配共享 hex16 格式（双端对齐）', () => {
    const tk = computeTk('tenant-abc-123');
    const expected = createHash('sha256').update(USAGE_PEPPER + 'tenant-abc-123', 'utf8').digest('hex').slice(0, 16);
    expect(tk).toBe(expected);
    expect(HEX16.test(tk)).toBe(true);
    expect(tk).not.toBe(tk.toUpperCase());
  });

  it('确定性：同输入同输出；不同 tenantKey 不同 tk', () => {
    expect(computeTk('t1')).toBe(computeTk('t1'));
    expect(computeTk('t1')).not.toBe(computeTk('t2'));
  });

  it('缺失/非字符串/空串/纯空白 → 空串（不发键）', () => {
    expect(computeTk(undefined)).toBe('');
    expect(computeTk(null)).toBe('');
    expect(computeTk(42)).toBe('');
    expect(computeTk({ k: 'v' })).toBe('');
    expect(computeTk('')).toBe('');
    expect(computeTk('   ')).toBe('');
  });

  it('tenantKey 前后空白被 trim 后参与哈希（同租户两种写法同 tk）', () => {
    expect(computeTk('  t1  ')).toBe(computeTk('t1'));
  });
});

describe('渲染 URL 的 tk 键行为（spec「渲染 URL 携带租户假名」）', () => {
  it('tk 非空时 URL 仅在既有参数之外新增 tk（16 位小写 hex），不含 tenantKey 原文', () => {
    const tk = computeTk('tenant-abc-123');
    const url = buildRenderUrl('qr', 'hello', { size: '400', errorCorrection: 'M', tk });
    const params = new URL(url).searchParams;
    expect(params.get('tk')).toBe(tk);
    expect(HEX16.test(params.get('tk') ?? '')).toBe(true);
    expect(url.includes('tenant-abc-123')).toBe(false); // 原文不出沙箱
    // 既有参数保持
    expect(params.get('type')).toBe('qr');
    expect(params.get('data')).toBe('hello');
    expect(params.get('size')).toBe('400');
    expect(params.get('ec')).toBe('M');
  });

  it('tk 缺失或空串时 URL 不出现 tk 键（不发键）', () => {
    for (const tk of [undefined, '']) {
      const url = buildRenderUrl('qr', 'hello', { size: '400', errorCorrection: 'M', tk });
      expect(new URL(url).searchParams.has('tk')).toBe(false);
    }
  });
});

describe('权威 schema-constants.json 拷贝校验和（design D4：字节一致）', () => {
  it('本仓拷贝与 usage_admin 权威 JSON 字节一致（家族 monorepo 检出下）', () => {
    const { createHash } = require('node:crypto') as typeof import('node:crypto');
    const sha = (p: string) => createHash('sha256').update(readFileSync(p)).digest('hex');
    const local = sha(join(__dirname, '..', 'src', 'schema-constants.json'));
    const authority = sha(
      join(__dirname, '..', '..', 'usage_admin', 'lib', 'schema-constants.json'),
    );
    expect(local).toBe(authority);
  });
});
