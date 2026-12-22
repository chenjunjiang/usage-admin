// 数据库供给脚本（tasks 1.2，design D1 v2.9 四件隔离）
// 用法：node scripts/provision-db.mjs <storage.env 路径> [--force]
//
// 职责：复用家族 Neon 实例（项目方 2026-12-22 拍板），创建
//   ① 独立 database：usage_admin / usage_admin_test
//   ② 专用角色：usage_admin_app / usage_admin_test_app（仅授本库；全实例 REVOKE PUBLIC CONNECT，
//      各库显式 GRANT 给其 owner——隔离对 split_merge 库成立）
//   并对 usage_admin 应用 schema.sql 与角色授权；usage_admin_test 的 schema+标记表由
//   scripts/init-test-db.mjs 单独初始化（与生产 schema 供给路径分离，第八轮 P2-1）。
//   ③ 日写入上限、④ Risks 声明属 env/文档层，不在此脚本。
//
// 机密纪律：连接串/密码/令牌值绝不打印、绝不写日志；.env.local 已被 .gitignore 覆盖。
// 幂等：库/角色已存在则跳过或改密；已有 .env.local 不覆盖（除非 --force）。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { neon } from '@neondatabase/serverless';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..');

const storagePath = process.argv[2];
const force = process.argv.includes('--force');
if (!storagePath) {
  console.error('用法：node scripts/provision-db.mjs <storage.env 路径> [--force]');
  process.exit(1);
}
if (!existsSync(storagePath)) {
  console.error(`storage.env 不存在：${storagePath}`);
  process.exit(1);
}

function parseEnvFile(p) {
  const out = {};
  for (const line of readFileSync(p, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq <= 0) continue;
    out[t.slice(0, eq).trim()] = t.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
  }
  return out;
}

const secrets = parseEnvFile(storagePath);
const adminUrl = secrets.DATABASE_URL_DIRECT || secrets.DATABASE_URL;
if (!adminUrl) {
  console.error('storage.env 缺 DATABASE_URL / DATABASE_URL_DIRECT，无法供给');
  process.exit(1);
}

const PROD_DB = 'usage_admin';
const TEST_DB = 'usage_admin_test';
const PROD_ROLE = 'usage_admin_app';
const TEST_ROLE = 'usage_admin_test_app';

const q = (s) => `"${s.replace(/"/g, '""')}"`;
const admin = neon(adminUrl);

/** 以 admin 身份连指定库（复用 host/端口，仅换库名） */
function adminSqlFor(dbName) {
  const u = new URL(adminUrl);
  u.pathname = '/' + dbName;
  return neon(u.toString());
}

function isDupCode(e) {
  return e && (e.code === '42P04' || e.code === '42710');
}

/** schema.sql 按语句拆分（本文件无字符串内嵌分号，按 ";\n" 边界切安全） */
function splitSqlStatements(content) {
  return content
    .split(/;\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

// ── ① 独立 database ──────────────────────────────────────────────
for (const db of [PROD_DB, TEST_DB]) {
  try {
    await admin.query(`CREATE DATABASE ${q(db)}`);
    console.log(`[ok]   创建 database ${db}`);
  } catch (e) {
    if (isDupCode(e)) console.log(`[skip] database ${db} 已存在`);
    else {
      console.error(`[fail] 创建 database ${db} 失败：${e.code ?? ''} ${e.message ?? ''}`);
      process.exit(1);
    }
  }
}

// ── ② 专用角色（密码仅本次写入 .env.local 时生成/更新）────────────
const envPath = join(repoRoot, '.env.local');
const writeEnv = !existsSync(envPath) || force;
const pwdProd = randomBytes(24).toString('base64url');
const pwdTest = randomBytes(24).toString('base64url');

for (const role of [PROD_ROLE, TEST_ROLE]) {
  const pwd = role === PROD_ROLE ? pwdProd : pwdTest;
  try {
    await admin.query(`CREATE ROLE ${q(role)} LOGIN PASSWORD '${pwd}'`);
    console.log(`[ok]   创建角色 ${role}`);
  } catch (e) {
    if (isDupCode(e)) {
      if (writeEnv) {
        await admin.query(`ALTER ROLE ${q(role)} WITH LOGIN PASSWORD '${pwd}'`);
        console.log(`[ok]   角色 ${role} 已存在，已更新密码（配合 --force 重写 .env.local）`);
      } else {
        console.log(`[skip] 角色 ${role} 已存在（保留现有 .env.local，不改密）`);
      }
    } else {
      console.error(`[fail] 创建角色 ${role} 失败：${e.code ?? ''} ${e.message ?? ''}`);
      process.exit(1);
    }
  }
}

// ── ② 全实例隔离：REVOKE PUBLIC CONNECT + 各库显式授 owner ────────
// Postgres 特权=角色∪PUBLIC：仅 REVOKE 角色挡不住 PUBLIC 缺省 CONNECT，必须收 PUBLIC
const list = /** @type {Array<{datname: string, owner: string}>} */ (
  await admin.query(
    `SELECT datname, pg_get_userbyid(datdba) AS owner FROM pg_database WHERE NOT datistemplate AND datallowconn`,
    [],
  )
);
for (const row of list) {
  await admin.query(`REVOKE CONNECT ON DATABASE ${q(row.datname)} FROM PUBLIC`);
  if (row.datname !== PROD_DB && row.datname !== TEST_DB) {
    // 其他库（如 split_merge 的库）：显式 GRANT 回 owner（owner 本就隐式持有，双保险）
    await admin.query(`GRANT CONNECT ON DATABASE ${q(row.datname)} TO ${q(row.owner)}`);
  }
  console.log(`[ok]   ${row.datname}：REVOKE PUBLIC CONNECT${row.datname === PROD_DB || row.datname === TEST_DB ? `；GRANT → ${row.datname === PROD_DB ? PROD_ROLE : TEST_ROLE}` : `；owner=${row.owner} 显式保连`}`);
}
await admin.query(`GRANT CONNECT ON DATABASE ${q(PROD_DB)} TO ${q(PROD_ROLE)}`);
await admin.query(`GRANT CONNECT ON DATABASE ${q(TEST_DB)} TO ${q(TEST_ROLE)}`);

// ── schema.sql 应用到生产库 usage_admin ──────────────────────────
const schemaContent = readFileSync(join(repoRoot, 'schema.sql'), 'utf8');
const prodSql = adminSqlFor(PROD_DB);
for (const stmt of splitSqlStatements(schemaContent)) {
  await prodSql.query(stmt, []);
}
console.log(`[ok]   schema.sql 已应用于 ${PROD_DB}`);

// ── 角色授权（生产库）───────────────────────────────────────────
await prodSql.query(`GRANT USAGE ON SCHEMA public TO ${q(PROD_ROLE)}`, []);
await prodSql.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ${q(PROD_ROLE)}`, []);
await prodSql.query(`GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO ${q(PROD_ROLE)}`, []);
await prodSql.query(`ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ${q(PROD_ROLE)}`, []);
await prodSql.query(`ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO ${q(PROD_ROLE)}`, []);
console.log(`[ok]   ${PROD_ROLE} 已授予 ${PROD_DB} 本库 DML + 缺省特权`);

// ── 写 .env.local ───────────────────────────────────────────────
if (writeEnv) {
  const lines = [
    '# 由 scripts/provision-db.mjs 生成（.gitignored）；键名清单见 .env.example',
    `DATABASE_URL=${new URL(adminUrl).protocol}//${PROD_ROLE}:${pwdProd}@${new URL(adminUrl).host}/${PROD_DB}`,
    `DATABASE_URL_TEST=${new URL(adminUrl).protocol}//${TEST_ROLE}:${pwdTest}@${new URL(adminUrl).host}/${TEST_DB}`,
    `DATABASE_URL_ADMIN=${adminUrl}`,
    '# —— ingest 令牌（随机生成；生产部署时在 Vercel 侧用同值）——',
    ...['QR', 'WM', 'CMP', 'SCAN'].map((l) => `INGEST_TOKEN_${l}=${randomBytes(16).toString('hex')}`),
    ...['QR', 'WM', 'CMP', 'SCAN'].map((l) => `INGEST_TOKEN_${l}_TEST=${randomBytes(16).toString('hex')}`),
    `INGEST_TOKEN_SPLITMERGE=`,
    '# —— admin（design D5）——',
    `USAGE_ADMIN_USER=admin`,
    `USAGE_ADMIN_PASSWORD=${randomBytes(18).toString('base64url')}`,
    `SESSION_SECRET=${randomBytes(32).toString('base64url')}`,
    `CRON_SECRET=${randomBytes(24).toString('base64url')}`,
  ];
  writeFileSync(envPath, lines.join('\n') + '\n', { mode: 0o600 });
  console.log(`[ok]   .env.local 已写入（含库/角色/令牌/admin 密钥；值已省略不打印）`);
} else {
  console.log(`[skip] .env.local 已存在，未覆盖（如需重新生成加 --force；重生成会轮换角色密码与全部令牌）`);
}

console.log('');
console.log('下一步：');
console.log('  1. npm run init:testdb   # 初始化 usage_admin_test（schema + 契约标记表，肯定式守卫的前提）');
console.log('  2. npx vitest run        # 全量测试（集成部分连真实测试分支）');
