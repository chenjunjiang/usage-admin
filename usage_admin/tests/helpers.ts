// 测试公共件：fake req/res、哨兵值、env 开关助手、集成环境守卫（真实 Neon 测试分支）
import { randomBytes, createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { neon, type NeonQueryFunction } from '@neondatabase/serverless';

export type Sql = NeonQueryFunction<false, false>;

/** 隐私哨兵：所有哨兵测试共用（库内全字段/错误响应/日志均不得出现） */
export const SENTINEL = 'PRIVACY-SENTINEL-c81fd2ae';

export function randomHex16(): string {
  return randomBytes(8).toString('hex');
}

export function sha256Hex(data: string | Buffer): string {
  return createHash('sha256').update(data).digest('hex');
}

// ── fake req/res（单元边界；集成仍走真实 handler + 真实库）──────────
export interface FakeReq {
  method: string;
  headers: Record<string, string>;
  query: Record<string, string>;
  body?: unknown;
}

export function fakeReq(p: Partial<FakeReq>): FakeReq {
  return { method: p.method ?? 'POST', headers: p.headers ?? {}, query: p.query ?? {}, body: p.body };
}

export interface FakeRes {
  statusCode: number | undefined;
  jsonBody: unknown;
  headers: Record<string, string>;
  status(code: number): FakeRes;
  json(body: unknown): FakeRes;
  setHeader(k: string, v: string): FakeRes;
}

export function fakeRes(): FakeRes {
  const res: FakeRes = {
    statusCode: undefined,
    jsonBody: undefined,
    headers: {},
    status(code) {
      res.statusCode = code;
      return res;
    },
    json(body) {
      res.jsonBody = body;
      return res;
    },
    setHeader(k, v) {
      res.headers[k] = v;
      return res;
    },
  };
  return res;
}

/** env 开关助手：进入前保存、退出后恢复（含删除 undefined 项） */
export function withEnv<T>(vars: Record<string, string | undefined>, fn: () => T | Promise<T>): T | Promise<T> {
  const saved: Record<string, string | undefined> = {};
  for (const [k, v] of Object.entries(vars)) {
    saved[k] = process.env[k];
    if (v === undefined) delete process.env[k];
    else process.env[k] = v;
  }
  const restore = (): void => {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  };
  let out: T | Promise<T>;
  try {
    out = fn();
  } catch (e) {
    restore();
    throw e;
  }
  if (out instanceof Promise) return out.finally(restore);
  restore();
  return out;
}

// ── 集成环境（tasks 1.4 环境守卫：未设置或指向非测试库 → 失败，不回退）──
const here = dirname(fileURLToPath(import.meta.url));
export const repoRoot = join(here, '..');
export const familyRoot = join(repoRoot, '..');

export function loadTestEnv(): void {
  const envPath = join(repoRoot, '.env.local');
  if (!existsSync(envPath)) {
    throw new Error('集成环境缺 .env.local——先运行 npm run provision:db && npm run init:testdb');
  }
  for (const line of readFileSync(envPath, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq <= 0) continue;
    const k = t.slice(0, eq).trim();
    const v = t.slice(eq + 1).trim();
    if (process.env[k] === undefined) process.env[k] = v; // 不覆盖调用方显式设置
  }
}

/** 环境守卫：必须指向 usage_admin_test 且不等于生产连接串 */
export function getTestSqlGuarded(): Sql {
  const testUrl = process.env.DATABASE_URL_TEST;
  const prodUrl = process.env.DATABASE_URL;
  if (!testUrl) throw new Error('环境守卫：DATABASE_URL_TEST 未设置（不回退，直接失败）');
  if (prodUrl && testUrl === prodUrl) throw new Error('环境守卫：DATABASE_URL_TEST 等于生产库连接串');
  const path = new URL(testUrl).pathname;
  if (path !== '/usage_admin_test') {
    throw new Error(`环境守卫：DATABASE_URL_TEST 指向 ${path}（期望 /usage_admin_test）`);
  }
  return neon(testUrl);
}

/** 肯定式守卫：契约标记表必须存在（1.2 init-test-db 初始化），否则失败 */
export async function assertTestMarker(sql: Sql): Promise<void> {
  const rows = (await sql.query('SELECT count(*)::int AS n FROM contract_marker', [])) as Array<{ n: number }>;
  if ((rows[0]?.n ?? 0) < 1) {
    throw new Error('环境守卫：contract_marker 不存在——先运行 npm run init:testdb');
  }
}

/** 原则 7：测试前后清空测试库残留（仅测试分支；库级守卫已在 getTestSqlGuarded 断言） */
export async function cleanTestDb(sql: Sql): Promise<void> {
  await sql.query('DELETE FROM events', []);
  await sql.query('DELETE FROM counters', []);
  await sql.query('DELETE FROM login_failures', []);
}
