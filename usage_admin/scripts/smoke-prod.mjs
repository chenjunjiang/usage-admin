// ingest 生产部署冒烟（tasks 2.2）：生产链路发测试令牌哨兵事件 → 落测试库 env=test → 全字段复查
// 用法：node scripts/smoke-prod.mjs [url]   （默认 https://admin.snapdiff.app）
// 机密纪律：令牌/连接串从 .env.local 读取，绝不打印；哨兵标记随机生成，只打印 X-Event-Id 与结论
// 删行不在此脚本——生产/测试库删行需项目方授权（plan §9）
import { readFileSync, existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { neon } from '@neondatabase/serverless';

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, '..');
const url = process.argv[2] ?? 'https://admin.snapdiff.app';
const envPath = join(repoRoot, '.env.local');
if (!existsSync(envPath)) {
  console.error('缺 .env.local——先 npm run provision:db');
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

const SENTINEL = `PRIVACY-SENTINEL-${randomBytes(4).toString('hex')}`;
const eventId = randomBytes(8).toString('hex');
const token = env.INGEST_TOKEN_QR_TEST;
if (!token || !env.DATABASE_URL_TEST) {
  console.error('.env.local 缺 INGEST_TOKEN_QR_TEST / DATABASE_URL_TEST');
  process.exit(1);
}

// ① 落行事件：params 里带非法键（含哨兵）→ 应被剥离；顶层 data 键（含哨兵）→ 应整事件 400
const landBody = {
  event_id: eventId,
  product_line: 'qr',
  action: 'render',
  ok: true,
  params: { type: 'code128', size: '500', ec: 'H', nonce_key: SENTINEL },
};
const rejectBody = {
  event_id: randomBytes(8).toString('hex'),
  product_line: 'qr',
  action: 'render',
  ok: true,
  data: SENTINEL,
};

const post = async (body) => {
  const res = await fetch(`${url}/api/track`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { status: res.status, xEventId: res.headers.get('x-event-id'), text: await res.text() };
};

console.log(`目标：${url}/api/track（测试令牌通道，哨兵已生成，值不打印）`);
const landed = await post(landBody);
console.log(`① 落行事件：HTTP ${landed.status}（X-Event-Id: ${landed.xEventId ?? '无'}）`);

const rejected = await post(rejectBody);
const rejectOk = rejected.status === 400 && !rejected.text.includes(SENTINEL);
console.log(`② 顶层 data 哨兵事件：HTTP ${rejected.status}（期望 400；${rejectOk ? '响应无哨兵 ✓' : '响应异常 ✗'}）`);

// ③ 测试库全字段复查：落行存在、env=test、params 无哨兵；库内全字段无哨兵串
const sql = neon(env.DATABASE_URL_TEST);
const rows = await sql.query('SELECT * FROM events WHERE event_id = $1', [eventId]);
const row = rows[0];
const rowOk = row && row.env === 'test' && !JSON.stringify(row).includes(SENTINEL);
console.log(`③ 测试库落行：${row ? '找到' : '未找到'}${rowOk ? '；env=test 且全字段无哨兵 ✓' : '；字段复查异常 ✗'}`);

const scan = await sql.query(
  `SELECT count(*)::int AS n FROM events WHERE to_jsonb(events)::text LIKE '%PRIVACY-SENTINEL%'`,
  [],
);
console.log(`④ 库内哨兵扫描：${scan[0].n} 行含哨兵（期望 0）`);

const pass = landed.status === 200 && rejectOk && rowOk && scan[0].n === 0;
console.log(pass ? '\n冒烟通过 ✓（测试行保留，删行需项目方授权；X-Event-Id 见上）' : '\n冒烟未通过 ✗——逐项排查');
process.exit(pass ? 0 : 1);
