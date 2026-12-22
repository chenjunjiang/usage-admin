// 测试库初始化脚本（tasks 1.2：测试库标记表初始化独立于生产 schema.sql——第八轮 P2-1）
// 用法：node scripts/init-test-db.mjs（读 usage_admin/.env.local 的 DATABASE_URL_ADMIN + DATABASE_URL_TEST）
//
// 肯定式守卫（tasks 1.4 前提）：目标库名必须是 usage_admin_test，否则立即退出——本脚本
// 结构上不可能触碰生产库；契约标记表 contract_marker 只建在这里，集成测试以「标记表存在」
// 判定连的确实是测试库（不满足即失败，不回退不跳过）。
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { neon } from '@neondatabase/serverless';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..');
const envPath = join(repoRoot, '.env.local');
if (!existsSync(envPath)) {
  console.error('缺少 .env.local——先运行 npm run provision:db');
  process.exit(1);
}

const env = {};
for (const line of readFileSync(envPath, 'utf8').split('\n')) {
  const t = line.trim();
  if (!t || t.startsWith('#')) continue;
  const eq = t.indexOf('=');
  if (eq <= 0) continue;
  env[t.slice(0, eq).trim()] = t.slice(eq + 1).trim();
}

const adminUrl = env.DATABASE_URL_ADMIN;
const testUrl = env.DATABASE_URL_TEST;
if (!adminUrl || !testUrl) {
  console.error('.env.local 缺 DATABASE_URL_ADMIN / DATABASE_URL_TEST');
  process.exit(1);
}

// 守卫一：DATABASE_URL_TEST 必须指向 usage_admin_test 库
const testDbName = new URL(testUrl).pathname.replace(/^\//, '');
if (testDbName !== 'usage_admin_test') {
  console.error(`[guard] DATABASE_URL_TEST 指向 ${testDbName}（期望 usage_admin_test），拒绝执行`);
  process.exit(1);
}

const q = (s) => `"${s.replace(/"/g, '""')}"`;
const adminUrlForTest = (() => {
  const u = new URL(adminUrl);
  u.pathname = '/usage_admin_test';
  return u.toString();
})();
const sql = neon(adminUrlForTest);

function splitSqlStatements(content) {
  return content
    .split(/;\s*\n/)
    .map((s) => s.trim())
    .filter(Boolean);
}

// schema.sql 应用到测试库（与生产同构，保证集成测试语义一致）
const schemaContent = readFileSync(join(repoRoot, 'schema.sql'), 'utf8');
for (const stmt of splitSqlStatements(schemaContent)) {
  await sql.query(stmt, []);
}
console.log('[ok]   schema.sql 已应用于 usage_admin_test');

// 契约标记表（只存在于测试库；schema.sql 中严禁出现）
await sql.query(
  `CREATE TABLE IF NOT EXISTS contract_marker (id int PRIMARY KEY, created_at timestamptz NOT NULL DEFAULT now())`,
  [],
);
await sql.query(`INSERT INTO contract_marker (id) VALUES (1) ON CONFLICT (id) DO NOTHING`, []);
const marker = /** @type {Array<{n: number}>} */ (
  await sql.query(`SELECT count(*)::int AS n FROM contract_marker`, [])
);
console.log(`[ok]   contract_marker 存在（行数=${marker[0]?.n}）——集成测试的肯定式前提已就绪`);

// 测试角色授权（与生产角色同权限面）
const role = new URL(testUrl).username;
await sql.query(`GRANT USAGE ON SCHEMA public TO ${q(role)}`, []);
await sql.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO ${q(role)}`, []);
await sql.query(`GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO ${q(role)}`, []);
await sql.query(`ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO ${q(role)}`, []);
await sql.query(`ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO ${q(role)}`, []);
console.log(`[ok]   ${role} 已授予 usage_admin_test 本库 DML + 缺省特权`);
console.log('');
console.log('下一步：npx vitest run');
