// 把 .env.local 的运行时变量推到 Vercel 生产 env（tasks 2.1）
// 用法：node scripts/push-env.mjs [--scope <team>]
// 机密纪律：值经 stdin 传给 vercel CLI，绝不打印到 stdout/日志；子进程输出只取退出码
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..');
const scopeIdx = process.argv.indexOf('--scope');
const scope = scopeIdx >= 0 ? process.argv[scopeIdx + 1] : 'gumu1';

const env = {};
for (const line of readFileSync(join(repoRoot, '.env.local'), 'utf8').split('\n')) {
  const t = line.trim();
  if (!t || t.startsWith('#')) continue;
  const eq = t.indexOf('=');
  if (eq <= 0) continue;
  env[t.slice(0, eq).trim()] = t.slice(eq + 1).trim();
}

// 生产 env 键清单（design D2/D5/D7）：测试令牌保留用于发布后冒烟自检；
// INGEST_TOKEN_SPLITMERGE 为空跳过（v1 不下发）；ALLOW_LOCALHOST_ORIGIN 绝不配置
const KEYS = [
  'DATABASE_URL',
  'DATABASE_URL_TEST',
  'INGEST_TOKEN_QR',
  'INGEST_TOKEN_WM',
  'INGEST_TOKEN_CMP',
  'INGEST_TOKEN_SCAN',
  'INGEST_TOKEN_QR_TEST',
  'INGEST_TOKEN_WM_TEST',
  'INGEST_TOKEN_CMP_TEST',
  'INGEST_TOKEN_SCAN_TEST',
  'USAGE_ADMIN_USER',
  'USAGE_ADMIN_PASSWORD',
  'SESSION_SECRET',
  'CRON_SECRET',
];

let ok = 0;
let fail = 0;
for (const key of KEYS) {
  const value = env[key];
  if (!value) {
    console.log(`[skip] ${key}（.env.local 无值）`);
    continue;
  }
  const r = spawnSync('vercel', ['env', 'add', key, 'production', '--scope', scope, '--force'], {
    input: value + '\n',
    encoding: 'utf8',
  });
  if (r.status === 0) {
    ok += 1;
    console.log(`[ok]   ${key} → production`);
  } else {
    fail += 1;
    // 只打退出码与是否认证类错误，不回显 CLI 输出（可能含值）
    console.log(`[fail] ${key}（vercel 退出码 ${r.status}；若是登录态问题先 vercel login）`);
  }
}
console.log(`\n完成：${ok} 成功 / ${fail} 失败（生产 env；Preview 未配置任何键）`);
process.exit(fail > 0 ? 1 : 0);
