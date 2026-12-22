// 双通道判定单元测试（design D2：有 Authorization 即令牌通道；Origin 白名单 + localhost 显式开关）
import { describe, expect, it } from 'vitest';
import { resolveChannel } from '../lib/channel.ts';
import { withEnv } from './helpers.ts';

describe('通道判定（channel）', () => {
  it('令牌通道：逗号双值轮换匹配第二值 → qr prod', () => {
    withEnv({ INGEST_TOKEN_QR: 'tok-a, tok-b' }, () => {
      const r = resolveChannel('Bearer tok-b', 'https://evil.example');
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.channel).toEqual({ kind: 'token', line: 'qr', env: 'prod' });
    });
  });

  it('测试令牌独立键 → env=test（不参与轮换）', () => {
    withEnv({ INGEST_TOKEN_QR: 'tok-a', INGEST_TOKEN_QR_TEST: 'tq1' }, () => {
      const r = resolveChannel('Bearer tq1', undefined);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.channel).toEqual({ kind: 'token', line: 'qr', env: 'test' });
    });
  });

  it('令牌即线身份：WM 令牌 → wm 线', () => {
    withEnv({ INGEST_TOKEN_WM: 'wmk' }, () => {
      const r = resolveChannel('Bearer wmk', undefined);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.channel).toEqual({ kind: 'token', line: 'wm', env: 'prod' });
    });
  });

  it('未知令牌 → 401（不区分「不存在」与「格式错」）', () => {
    withEnv({ INGEST_TOKEN_QR: 'tok-a' }, () => {
      expect(resolveChannel('Bearer nope', undefined)).toMatchObject({ ok: false, status: 401 });
      expect(resolveChannel('Bearer', undefined)).toMatchObject({ ok: false, status: 401 });
      expect(resolveChannel('Basic dXNlcg==', undefined)).toMatchObject({ ok: false, status: 401 });
    });
  });

  it('有 Authorization 头即令牌通道：恶意 Origin 被忽略，令牌照常判定', () => {
    withEnv({ INGEST_TOKEN_QR: 'tok-a' }, () => {
      const r = resolveChannel('Bearer tok-a', 'https://evil.example');
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.channel.kind).toBe('token');
    });
  });

  it('env 值两侧空白 trim 后匹配（丢弃空段）', () => {
    withEnv({ INGEST_TOKEN_SCAN: '  sc-key  , ,' }, () => {
      const r = resolveChannel('Bearer sc-key', undefined);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.channel.line).toBe('scan');
    });
  });

  it('无 Authorization：print-dock Origin → print_dock prod', () => {
    const r = resolveChannel(undefined, 'https://print-dock.snapdiff.app');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.channel).toEqual({ kind: 'origin', line: 'print_dock', env: 'prod' });
  });

  it('localhost Origin：开关开启 → print_dock test；缺省关闭 → 403', () => {
    const origin = 'http://localhost:5173';
    withEnv({ ALLOW_LOCALHOST_ORIGIN: '1' }, () => {
      const r = resolveChannel(undefined, origin);
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.channel).toEqual({ kind: 'origin', line: 'print_dock', env: 'test' });
    });
    withEnv({ ALLOW_LOCALHOST_ORIGIN: undefined }, () => {
      expect(resolveChannel(undefined, origin)).toMatchObject({ ok: false, status: 403 });
    });
  });

  it('127.0.0.1 同样按 localhost 开关处理', () => {
    withEnv({ ALLOW_LOCALHOST_ORIGIN: '1' }, () => {
      const r = resolveChannel(undefined, 'http://127.0.0.1:3000');
      expect(r.ok).toBe(true);
      if (r.ok) expect(r.channel.env).toBe('test');
    });
  });

  it('陌生 Origin → 403；Origin 缺失 → 403 origin_missing', () => {
    expect(resolveChannel(undefined, 'https://evil.example')).toMatchObject({ ok: false, status: 403 });
    expect(resolveChannel(undefined, undefined)).toMatchObject({ ok: false, status: 403, code: 'origin_missing' });
  });
});
