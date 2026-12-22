// ingest 双通道判定（design D2）：有 Authorization 头即令牌通道（忽略 Origin），
// 否则浏览器 Origin 通道（仅 print-dock.snapdiff.app；localhost 需 ALLOW_LOCALHOST_ORIGIN 显式开关）
// 令牌即线身份：令牌值解析 trim、丢弃空段、常量时间比较；测试令牌独立 env 键（不参与逗号轮换）
import { timingSafeStringEqual } from './util.ts';
import { SCHEMA } from './schema-constants.ts';

export interface Channel {
  kind: 'token' | 'origin';
  line: string;
  env: 'prod' | 'test';
}

export type ChannelResolution =
  | { ok: true; channel: Channel }
  | { ok: false; status: 401 | 403; code: string };

/** 逗号分隔令牌列表：trim + 丢弃空段（design D2 轮换双值并存） */
function parseTokenList(raw: string | undefined): string[] {
  return (raw ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function tokenEnvKey(line: string, env: 'prod' | 'test'): string {
  const upper = line.toUpperCase();
  return env === 'prod' ? `INGEST_TOKEN_${upper}` : `INGEST_TOKEN_${upper}_TEST`;
}

export function resolveChannel(
  authHeader: string | string[] | undefined,
  origin: string | string[] | undefined,
): ChannelResolution {
  const auth = Array.isArray(authHeader) ? authHeader[0] : authHeader;
  const originVal = Array.isArray(origin) ? origin[0] : origin;

  if (auth !== undefined && auth !== '') {
    const m = /^Bearer\s+(.+)$/.exec(auth.trim());
    const presented = m && m[1] ? m[1].trim() : '';
    if (presented === '') return { ok: false, status: 401, code: 'invalid_token' };
    for (const line of Object.keys(SCHEMA.lines)) {
      for (const env of ['prod', 'test'] as const) {
        for (const candidate of parseTokenList(process.env[tokenEnvKey(line, env)])) {
          if (timingSafeStringEqual(presented, candidate)) {
            return { ok: true, channel: { kind: 'token', line, env } };
          }
        }
      }
    }
    return { ok: false, status: 401, code: 'invalid_token' };
  }

  // 浏览器 Origin 通道（print_dock 专属）
  if (originVal === undefined || originVal === '') {
    return { ok: false, status: 403, code: 'origin_missing' };
  }
  if (originVal === 'https://print-dock.snapdiff.app') {
    return { ok: true, channel: { kind: 'origin', line: 'print_dock', env: 'prod' } };
  }
  // localhost 仅本地开发：ALLOW_LOCALHOST_ORIGIN 显式开关（默认缺省=拒绝），派生 env=test
  const isLocalhost = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(originVal);
  if (isLocalhost && process.env.ALLOW_LOCALHOST_ORIGIN === '1') {
    return { ok: true, channel: { kind: 'origin', line: 'print_dock', env: 'test' } };
  }
  return { ok: false, status: 403, code: 'origin_forbidden' };
}
