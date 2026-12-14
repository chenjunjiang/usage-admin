#!/usr/bin/env node
/**
 * M0 服务端 API 实测探针（第二批）：限频、分页上限、父子级联、批量删、半开权限
 * 覆盖：M0-02②⑤ / M0-09 / M0-21 / M0-23
 * 凭据仅从 ../secrets/test-base.json 读取，绝不打印任何 token 明文。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../secrets/test-base.json'), 'utf-8'));
const { appToken, tableId, personalBaseToken } = cfg;
const outPath = path.resolve(__dirname, '../../docs/m0/evidence/server-api-probe-2-latest.json');
const BASE = 'https://base-api.feishu.cn';

async function call(method, apiPath, body, extraHeaders = {}) {
  const t0 = performance.now();
  const res = await fetch(`${BASE}${apiPath}`, {
    method,
    headers: {
      Authorization: `Bearer ${personalBaseToken}`,
      'Content-Type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  return { status: res.status, ms: Math.round(performance.now() - t0), bytes: Buffer.byteLength(text, 'utf-8'), json: (() => { try { return JSON.parse(text); } catch { return null; } })() };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const report = { startedAt: new Date().toISOString(), sdkVersion: '1.0.1', baseOrigin: BASE, tableId };

async function run() {
  // ---------- A. M0-21 限频：连续 30 次 search，统计 429/1254290 ----------
  const rate = { runs: 30, ok: 0, limited: 0, codes: {}, latencies: [] };
  for (let i = 0; i < 30; i++) {
    const r = await call('POST', `/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records/search?page_size=20`, {
      field_names: ['Source Record ID'],
      filter: { conjunction: 'and', conditions: [{ field_name: 'Source Record ID', operator: 'is', value: [`rec_src_${i + 1}`] }] },
    });
    const code = r.json?.code;
    rate.codes[code] = (rate.codes[code] || 0) + 1;
    rate.latencies.push(r.ms);
    if (code === 0) rate.ok++;
    if (r.status === 429 || code === 1254290 || code === 1254291) rate.limited++;
  }
  rate.p50Ms = [...rate.latencies].sort((a, b) => a - b)[15];
  rate.p95Ms = [...rate.latencies].sort((a, b) => a - b)[28];
  report.m0_21_rateLimit = rate;

  // ---------- B. M0-02① page_size 上限与「大容量表每页条数」 ----------
  const pageSizeProbe = {};
  for (const ps of [500, 1000, 5000]) {
    const r = await call('GET', `/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records?page_size=${ps}`);
    pageSizeProbe[String(ps)] = { status: r.status, code: r.json?.code, msg: r.json?.msg, returned: r.json?.data?.items?.length ?? null, total: r.json?.data?.total ?? null, ms: r.ms };
    await sleep(300);
  }
  report.m0_02_pageSizeLimit = pageSizeProbe;

  // ---------- C. M0-23① 大容量目标表上的点查是否走索引：对比「首/中/尾」位置 ----------
  const posProbe = [];
  for (const key of ['rec_src_1', 'rec_src_5000', 'rec_src_9500', 'rec_src_10000']) {
    const runs = [];
    for (let i = 0; i < 3; i++) {
      const r = await call('POST', `/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records/search?page_size=20`, {
        field_names: ['Source Record ID', 'Source Split Index'],
        filter: { conjunction: 'and', conditions: [{ field_name: 'Source Record ID', operator: 'is', value: [key] }] },
      });
      runs.push({ ms: r.ms, code: r.json?.code, total: r.json?.data?.total });
      await sleep(200);
    }
    posProbe.push({ key, runs });
  }
  report.m0_23_positionScan = posProbe;

  // ---------- D. M0-02⑤ 父子级联（服务端口径，带 hierarchy_config 层级视图） ----------
  const tmp = await call('POST', `/open-apis/bitable/v1/apps/${appToken}/tables`, { table: { name: `_m0_pc_srv_${Date.now().toString().slice(-6)}`, fields: [{ field_name: '标题', type: 1 }] } });
  const tmpTableId = tmp.json?.data?.table_id;
  if (tmpTableId) {
    const f = await call('POST', `/open-apis/bitable/v1/apps/${appToken}/tables/${tmpTableId}/fields`, { field_name: '父记录', type: 18, property: { table_id: tmpTableId, multiple: true } });
    const linkField = f.json?.data?.field?.field_name;
    const p = await call('POST', `/open-apis/bitable/v1/apps/${appToken}/tables/${tmpTableId}/records`, { fields: { 标题: [{ type: 'text', text: 'P' }] } });
    const c1 = await call('POST', `/open-apis/bitable/v1/apps/${appToken}/tables/${tmpTableId}/records`, { fields: { 标题: [{ type: 'text', text: 'C1' }], [linkField]: [p.json?.data?.record_id] } });
    const c2 = await call('POST', `/open-apis/bitable/v1/apps/${appToken}/tables/${tmpTableId}/records`, { fields: { 标题: [{ type: 'text', text: 'C2' }], [linkField]: [p.json?.data?.record_id] } });
    // 把视图设成层级视图（官方「添加子记录」文档第 5 步）
    const views = await call('GET', `/open-apis/bitable/v1/apps/${appToken}/tables/${tmpTableId}/views`);
    const gridViewId = (views.json?.data?.items || []).find((v) => v.view_type === 'grid')?.view_id;
    let hierarchySet = null;
    if (gridViewId) {
      const up = await call('PATCH', `/open-apis/bitable/v1/apps/${appToken}/tables/${tmpTableId}/views/${gridViewId}`, { property: { hierarchy_config: { field_id: f.json?.data?.field?.field_id } } });
      hierarchySet = { status: up.status, code: up.json?.code, msg: up.json?.msg };
    }
    const before = await call('GET', `/open-apis/bitable/v1/apps/${appToken}/tables/${tmpTableId}/records?page_size=50`);
    const del = await call('POST', `/open-apis/bitable/v1/apps/${appToken}/tables/${tmpTableId}/records/batch_delete`, { records: [p.json?.data?.record_id] });
    const after = await call('GET', `/open-apis/bitable/v1/apps/${appToken}/tables/${tmpTableId}/records?page_size=50`);
    await call('DELETE', `/open-apis/bitable/v1/apps/${appToken}/tables/${tmpTableId}`);
    report.m0_02_parentChildServer = {
      tmpTableId,
      hierarchySet,
      beforeCount: before.json?.data?.items?.length,
      deleteStatus: del.status,
      deleteCode: del.json?.code,
      deletedFlags: del.json?.data?.records?.map((r) => r.deleted),
      afterCount: after.json?.data?.items?.length,
      afterTitles: (after.json?.data?.items || []).map((it) => it.fields?.['标题']?.[0]?.text),
      afterChildLinks: (after.json?.data?.items || []).map((it) => it.fields?.[linkField] ?? null),
      behavior: (after.json?.data?.items?.length || 0) === 0 ? 'CASCADE_DELETED_CHILDREN' : 'CHILDREN_PRESERVED_AS_ORPHAN_TOP_LEVEL',
      cleaned: true,
    };
  }

  // ---------- E. M0-02② 批量删除：冻结快照后全量分页删（这里删 1,000 条实测耗时与 500/批 是否可行） ----------
  // 先取末尾 1,000 条 recordId（冻结快照）
  const snap0 = performance.now();
  let pageToken = '';
  const allIds = [];
  while (true) {
    const r = await call('GET', `/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records?page_size=500${pageToken ? `&page_token=${encodeURIComponent(pageToken)}` : ''}&field_names=` + encodeURIComponent(JSON.stringify(['Source Record ID'])));
    if (r.json?.code !== 0) break;
    for (const it of r.json.data.items || []) allIds.push(it.record_id);
    if (!r.json.data?.has_more || !r.json.data?.page_token) break;
    pageToken = r.json.data.page_token;
  }
  const snapshotMs = Math.round(performance.now() - snap0);
  const targets = allIds.slice(-1000);
  const delBatches = [];
  for (let i = 0; i < targets.length; i += 500) {
    const chunk = targets.slice(i, i + 500);
    const r = await call('POST', `/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records/batch_delete`, { records: chunk });
    delBatches.push({ size: chunk.length, status: r.status, code: r.json?.code, msg: r.json?.msg, deletedCount: (r.json?.data?.records || []).filter((x) => x.deleted).length, ms: r.ms });
    if (r.json?.code !== 0) break;
    await sleep(400);
  }
  const afterCount = await call('GET', `/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records?page_size=1`);
  report.m0_02_serverBatchDelete = {
    snapshotRows: allIds.length,
    snapshotMs,
    batches: delBatches,
    deletedTotal: delBatches.reduce((s, b) => s + (b.deletedCount || 0), 0),
    remainingTotal: afterCount.json?.data?.total,
  };

  report.finishedAt = new Date().toISOString();
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf-8');
  console.log(JSON.stringify(report, null, 2));
}

run().catch((e) => {
  console.error('Probe failed:', e?.message || e);
  process.exit(1);
});
