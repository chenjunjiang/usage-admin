// 封闭 schema 校验单元测试（spec usage-telemetry R1/R2 的规则矩阵；库交互在集成测试）
import { describe, expect, it } from 'vitest';
import { validateEvent } from '../lib/ingest';
import { SENTINEL } from './helpers';

const tok = (line: string, env: 'prod' | 'test' = 'prod') => ({ kind: 'token' as const, line, env });
const org = () => ({ kind: 'origin' as const, line: 'print_dock', env: 'prod' as const });
const HEX16 = 'a1b2c3d4e5f60718';

const qrBase = {
  event_id: HEX16,
  product_line: 'qr',
  action: 'render',
  ok: true,
  params: { type: 'qr', size: '400', ec: 'M' },
};

describe('封闭 schema 校验（ingest）', () => {
  it('合法 qr 事件：档位保留、env 取通道、subject 派生为空', () => {
    const r = validateEvent(qrBase, tok('qr'));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.event.params).toEqual({ type: 'qr', size: '400', ec: 'M' });
      expect(r.event.env).toBe('prod');
      expect(r.event.subject_kind).toBeNull();
      expect(r.event.subject_hash).toBeNull();
      expect(r.event.err_kind).toBeNull();
    }
  });

  it('测试令牌通道 → env=test（ingest 派生）', () => {
    const r = validateEvent(qrBase, tok('qr', 'test'));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.event.env).toBe('test');
  });

  it('哨兵值顶层字段（data/src/text）→ 整事件拒绝，错误响应不含哨兵', () => {
    const r = validateEvent({ ...qrBase, data: SENTINEL, src: SENTINEL, text: SENTINEL }, tok('qr'));
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.code).toBe('forbidden_or_unknown_field');
      expect(JSON.stringify(r)).not.toContain(SENTINEL);
    }
  });

  it.each(['ts', 'env', 'subject_kind', 'v', 'reserved'])('客户端越权字段 %s → 整事件 4xx', (field) => {
    const r = validateEvent({ ...qrBase, [field]: 'x' }, tok('qr'));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('forbidden_or_unknown_field');
  });

  it('product_line 与令牌线不一致 → line_mismatch', () => {
    const r = validateEvent({ ...qrBase, product_line: 'wm' }, tok('qr'));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('line_mismatch');
  });

  it('浏览器通道提交其他线 → line_mismatch（Origin 通道固定 print_dock）', () => {
    const r = validateEvent(qrBase, org());
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('line_mismatch');
  });

  it('action 按线枚举：qr+decode 拒、scan+decode 过、print_dock+visit 过', () => {
    expect(validateEvent({ ...qrBase, action: 'decode' }, tok('qr')).ok).toBe(false);
    const scan = validateEvent({ event_id: HEX16, product_line: 'scan', action: 'decode', ok: true }, tok('scan'));
    expect(scan.ok).toBe(true);
    const visit = validateEvent({ event_id: HEX16, product_line: 'print_dock', action: 'visit', ok: true }, org());
    expect(visit.ok).toBe(true);
  });

  it('ok 非布尔 → invalid_ok', () => {
    const r = validateEvent({ ...qrBase, ok: 'true' }, tok('qr'));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('invalid_ok');
  });

  it('err_kind：非法值剥离为 other；合法值保留', () => {
    const r1 = validateEvent({ ...qrBase, ok: false, err_kind: 'weird' }, tok('qr'));
    if (r1.ok) expect(r1.event.err_kind).toBe('other');
    const r2 = validateEvent({ ...qrBase, ok: false, err_kind: 'upstream_timeout' }, tok('qr'));
    if (r2.ok) expect(r2.event.err_kind).toBe('upstream_timeout');
    const r3 = validateEvent({ ...qrBase, ok: false }, tok('qr'));
    if (r3.ok) expect(r3.event.err_kind).toBeNull();
  });

  it('ok=true 携带 err_kind → 剥弃为 null（deadline 补发走独立修正路径）', () => {
    const r = validateEvent({ ...qrBase, ok: true, err_kind: 'deadline' }, tok('qr'));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.event.err_kind).toBeNull();
  });

  it('params 非对象（数组/数字）→ invalid_params', () => {
    expect(validateEvent({ ...qrBase, params: [] }, tok('qr')).ok).toBe(false);
    expect(validateEvent({ ...qrBase, params: 5 }, tok('qr')).ok).toBe(false);
  });

  it('params 越界键剥离、越界值剥离、合法键值保留', () => {
    const r = validateEvent(
      { ...qrBase, params: { type: 'qr', size: '999', foo: 'bar', ec: 'Q' } },
      tok('qr'),
    );
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.event.params).toEqual({ type: 'qr', ec: 'Q' });
  });

  it('params 键 toString/constructor（评审 P1-5）：原型链键名按越界剥离，不穿透白名单', () => {
    const r = validateEvent(
      { event_id: 'a1b2c3d4e5f60718', product_line: 'qr', action: 'render', ok: true, params: { type: 'qr', toString: 'x', constructor: 'y' } },
      { kind: 'token', line: 'qr', env: 'prod' },
    );
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.event.params).toEqual({ type: 'qr' }); // 原型链键名剥离，仅白名单键入库
    }
  });

  it('wm params：text/src 哨兵键剥离，白名单键保留（输出不含哨兵）', () => {
    const r = validateEvent(
      {
        event_id: HEX16,
        product_line: 'wm',
        action: 'render',
        ok: true,
        params: { type: 'text', pos: 'tl', size: 'm', color: 'white', opacity: '70', text: SENTINEL, src: SENTINEL },
      },
      tok('wm'),
    );
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.event.params).toEqual({ type: 'text', pos: 'tl', size: 'm', color: 'white', opacity: '70' });
      expect(JSON.stringify(r)).not.toContain(SENTINEL);
    }
  });

  it('cmp edge 数值域：keep/100/8000 保留，99/8001/负数/小数 剥离', () => {
    const mk = (edge: unknown) =>
      validateEvent(
        { event_id: HEX16, product_line: 'cmp', action: 'render', ok: true, params: { edge, q: '85', fmt: 'keep' } },
        tok('cmp'),
      );
    const kept = (v: unknown) => {
      const r = mk(v);
      expect(r.ok).toBe(true);
      return r.ok ? r.event.params.edge : undefined;
    };
    expect(kept('keep')).toBe('keep');
    expect(kept('100')).toBe('100');
    expect(kept('8000')).toBe('8000');
    expect(kept('450')).toBe('450');
    for (const bad of ['99', '8001', '-50', '45.5', 100]) {
      const r = mk(bad);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.event.params).not.toHaveProperty('edge');
    }
  });

  it('event_id 格式：大写/15 位/非 hex → invalid_event_id', () => {
    expect(validateEvent({ ...qrBase, event_id: 'A'.repeat(16) }, tok('qr')).ok).toBe(false);
    expect(validateEvent({ ...qrBase, event_id: 'a'.repeat(15) }, tok('qr')).ok).toBe(false);
    expect(validateEvent({ ...qrBase, event_id: 'g'.repeat(16) }, tok('qr')).ok).toBe(false);
  });

  it('非法载荷（null/数组/标量）→ invalid_payload', () => {
    expect(validateEvent(null, tok('qr')).ok).toBe(false);
    expect(validateEvent([qrBase], tok('qr')).ok).toBe(false);
    expect(validateEvent('x', tok('qr')).ok).toBe(false);
  });

  it('subject_hash：合法值入 qr/wm/cmp → tenant_key 派生', () => {
    for (const line of ['qr', 'wm', 'cmp']) {
      const r = validateEvent(
        { event_id: HEX16, product_line: line, action: 'render', ok: true, subject_hash: HEX16 },
        tok(line),
      );
      expect(r.ok).toBe(true);
      if (r.ok) {
        expect(r.event.subject_hash).toBe(HEX16);
        expect(r.event.subject_kind).toBe('tenant_key');
      }
    }
  });

  it('scan 线非空 subject_hash → 整事件 4xx（匿名上报）', () => {
    const r = validateEvent(
      { event_id: HEX16, product_line: 'scan', action: 'decode', ok: true, subject_hash: HEX16 },
      tok('scan'),
    );
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('subject_forbidden');
  });

  it('浏览器通道 subject_hash 出现即拒（含空串）', () => {
    const r1 = validateEvent(
      { event_id: HEX16, product_line: 'print_dock', action: 'visit', ok: true, subject_hash: '' },
      org(),
    );
    expect(r1.ok).toBe(false);
    const r2 = validateEvent(
      { event_id: HEX16, product_line: 'print_dock', action: 'visit', ok: true, subject_hash: HEX16 },
      org(),
    );
    expect(r2.ok).toBe(false);
    if (!r2.ok) expect(r2.code).toBe('subject_forbidden');
  });

  it('令牌通道空串 subject_hash 等同缺失（入库为空）', () => {
    const r = validateEvent({ ...qrBase, subject_hash: '' }, tok('qr'));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.event.subject_hash).toBeNull();
      expect(r.event.subject_kind).toBeNull();
    }
  });

  it('非字符串 subject_hash（令牌通道）→ invalid_subject_hash（不静默忽略）', () => {
    const r = validateEvent({ ...qrBase, subject_hash: 12345 }, tok('qr'));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('invalid_subject_hash');
  });

  it('格式非法 subject_hash（非 16 位小写 hex）→ invalid_subject_hash', () => {
    const r = validateEvent({ ...qrBase, subject_hash: 'ZZZZ' }, tok('qr'));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.code).toBe('invalid_subject_hash');
  });

  it('无 params 线（print_dock/scan）：params 内容一律剥离', () => {
    const r = validateEvent(
      { event_id: HEX16, product_line: 'print_dock', action: 'visit', ok: true, params: { x: '1' } },
      org(),
    );
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.event.params).toEqual({});
    const s = validateEvent(
      { event_id: HEX16, product_line: 'scan', action: 'decode', ok: true, params: { y: '2' } },
      tok('scan'),
    );
    expect(s.ok).toBe(true);
    if (s.ok) expect(s.event.params).toEqual({});
  });

  it('wm 合法事件归一化：九宫格与档位保留', () => {
    const r = validateEvent(
      {
        event_id: HEX16,
        product_line: 'wm',
        action: 'render',
        ok: true,
        params: { type: 'qr', pos: 'br', size: 'l' },
      },
      tok('wm'),
    );
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.event.params).toEqual({ type: 'qr', pos: 'br', size: 'l' });
  });
});
