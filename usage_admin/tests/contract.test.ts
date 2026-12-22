// 契约测试（命名套件 test:contract，design D4）：权威 schema-constants 快照自检
// + contractScope 清单内兄弟仓拷贝字节一致（缺失即失败，不是跳过；原则 6 零跳过）
// 清单按 D4 分期：门控 3 时=三渲染仓 + print_dock；组 7 落地后由 7.3 统一更新纳入捷径仓
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SCHEMA } from '../lib/schema-constants.ts';
import { familyRoot, repoRoot, sha256Hex } from './helpers.ts';

const authorityPath = join(repoRoot, 'lib', 'schema-constants.json');

describe('契约：权威 schema-constants 快照（contract）', () => {
  it('TS 包装与权威 JSON 同源（版本与行清单一致）', () => {
    const raw = JSON.parse(readFileSync(authorityPath, 'utf8')) as typeof SCHEMA & { schemaVersion: number };
    expect(SCHEMA.version).toBe(raw.schemaVersion);
    expect(Object.keys(SCHEMA.lines).sort()).toEqual(Object.keys(raw.lines).sort());
  });

  it('顶层白名单：不含内容字段与 ingest 派生字段；必备字段齐备', () => {
    for (const f of ['ts', 'env', 'subject_kind', 'v', 'reserved', 'data', 'src', 'text']) {
      expect(SCHEMA.topLevelAllowed).not.toContain(f);
    }
    for (const f of ['event_id', 'product_line', 'action', 'ok', 'err_kind', 'params', 'subject_hash']) {
      expect(SCHEMA.topLevelAllowed).toContain(f);
    }
    // 客户端越权字段清单封闭且与白名单互斥
    for (const f of SCHEMA.clientForbidden) {
      expect(SCHEMA.topLevelAllowed).not.toContain(f);
    }
  });

  it('行清单封闭：五条产品线 + split_merge 预留', () => {
    expect(Object.keys(SCHEMA.lines).sort()).toEqual(['cmp', 'print_dock', 'qr', 'scan', 'split_merge', 'wm']);
    expect(SCHEMA.lines.split_merge?.actions).toEqual([]); // v1 不下发令牌
    expect(SCHEMA.tenantKeyLines).toEqual(['qr', 'wm', 'cmp']);
  });

  it('hex16 锚定 16 位小写 hex', () => {
    expect(SCHEMA.hex16.source).toBe('^[0-9a-f]{16}$');
    expect(SCHEMA.hex16.test('a'.repeat(16))).toBe(true);
    expect(SCHEMA.hex16.test('A'.repeat(16))).toBe(false);
    expect(SCHEMA.hex16.test('a'.repeat(15))).toBe(false);
    expect(SCHEMA.hex16.test('g'.repeat(16))).toBe(false);
  });

  it('errKindEnum 与 schema.sql 的 CHECK 约束一致（SQL 与 JSON 不漂移）', () => {
    const sql = readFileSync(join(repoRoot, 'schema.sql'), 'utf8');
    const m = /err_kind IN \(([^)]+)\)/.exec(sql);
    expect(m).not.toBeNull();
    const inSql = (m as RegExpExecArray)[1]!
      .split(',')
      .map((s) => s.trim().replace(/^'/, '').replace(/'$/, ''))
      .sort();
    expect(inSql).toEqual([...SCHEMA.errKindEnum].sort());
  });

  it('档位表与渲染仓真实档位一致（qr/wm/cmp 抽样核对）', () => {
    expect(SCHEMA.lines.qr?.params).toEqual({
      type: { enum: ['qr', 'code128', 'ean13'] },
      size: { enum: ['300', '400', '500'] },
      ec: { enum: ['L', 'M', 'Q', 'H'] },
    });
    expect(SCHEMA.lines.cmp?.params?.edge).toEqual({ oneOf: ['keep', { intRange: [100, 8000] }] });
    expect(SCHEMA.lines.print_dock?.actions).toEqual(['visit', 'receipt_preview', 'word_merge', 'word_writeback']);
  });

  it('contractScope 清单内兄弟仓拷贝与权威快照字节一致（缺失即失败，不是跳过）', () => {
    expect(Array.isArray(SCHEMA.contractScope)).toBe(true);
    const authoritySha = sha256Hex(readFileSync(authorityPath));
    for (const entry of SCHEMA.contractScope) {
      const siblingPath = join(familyRoot, entry.repo, entry.path);
      const bytes = readFileSync(siblingPath); // 缺失 → 抛错 → 套件失败（不跳过）
      expect(sha256Hex(bytes)).toBe(authoritySha);
    }
  });
});
