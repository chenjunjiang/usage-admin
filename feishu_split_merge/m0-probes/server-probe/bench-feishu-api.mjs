#!/usr/bin/env node
/**
 * M0 服务端 API 实测探针（连真实 https://base-api.feishu.cn + 2 万行测试表）
 * 覆盖：M0-02①② / M0-05② / M0-09 / M0-16 / M0-17 / M0-18 / M0-23①②
 * 凭据仅从 ../secrets/test-base.json 读取，绝不打印任何 token 明文。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BaseClient } from '@lark-base-open/node-sdk';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const secretPath = path.resolve(__dirname, '../secrets/test-base.json');
const outPath = path.resolve(__dirname, '../../docs/m0/evidence/server-api-probe-latest.json');

if (!fs.existsSync(secretPath)) {
  console.error(`缺少本机凭据文件：${secretPath}`);
  process.exit(2);
}

const cfg = JSON.parse(fs.readFileSync(secretPath, 'utf-8'));
const { appToken, tableId, personalBaseToken } = cfg;
if (!appToken || !tableId || !personalBaseToken || personalBaseToken.includes('REPLACE')) {
  console.error('请先在 secrets/test-base.json 填入有效的 appToken / tableId / personalBaseToken');
  process.exit(2);
}

const BASE_ORIGIN = 'https://base-api.feishu.cn';
const client = new BaseClient({ appToken, personalBaseToken });

const report = {
  startedAt: new Date().toISOString(),
  sdkVersion: '1.0.1',
  baseOrigin: BASE_ORIGIN,
  tableId,
};

async function rawFetch(method, apiPath, body) {
  const t0 = performance.now();
  const res = await fetch(`${BASE_ORIGIN}${apiPath}`, {
    method,
    headers: {
      Authorization: `Bearer ${personalBaseToken}`,
      'Content-Type': 'application/json; charset=utf-8',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  const ms = Math.round(performance.now() - t0);
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // 非 JSON 响应留空
  }
  const headers = {};
  for (const [k, v] of res.headers.entries()) {
    if (!/set-cookie|auth|token/i.test(k)) headers[k] = v;
  }
  return { status: res.status, ms, bytes: Buffer.byteLength(text, 'utf-8'), headers, json };
}

async function run() {
  // 1. M0-05②：检查 app.get 返回与响应头是否含 tenant_key
  const appMeta = await rawFetch('GET', `/open-apis/bitable/v1/apps/${appToken}`);
  const tenantHeaderKeys = Object.keys(appMeta.headers).filter((k) => /tenant|corp|org|app/i.test(k));
  report.m0_05_appMeta = {
    status: appMeta.status,
    code: appMeta.json?.code,
    ms: appMeta.ms,
    dataKeys: Object.keys(appMeta.json?.data?.app || {}),
    isAdvanced: appMeta.json?.data?.app?.is_advanced,
    tenantHeaderKeys,
    hasTenantKeyInBody: JSON.stringify(appMeta.json || {}).toLowerCase().includes('tenant'),
  };

  // 2. M0-16：测试 automatic_fields=true 在无系统字段表上是否直接返回 last_modified_time
  const autoFieldRes = await rawFetch(
    'GET',
    `/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records?page_size=2&automatic_fields=true`
  );
  const sampleItem = autoFieldRes.json?.data?.items?.[0] || {};
  report.m0_16_automaticFields = {
    status: autoFieldRes.status,
    code: autoFieldRes.json?.code,
    ms: autoFieldRes.ms,
    itemKeys: Object.keys(sampleItem),
    hasLastModifiedTime: typeof sampleItem.last_modified_time === 'number',
    hasCreatedTime: typeof sampleItem.created_time === 'number',
    sampleLastModifiedTime: sampleItem.last_modified_time ?? null,
  };

  // 3. M0-23①：验证 base-api.feishu.cn 是否支持 POST /records/search + 10 次按 Source Record ID 点查
  const pointLatencies = [];
  let pointSample = null;
  let searchSupported = false;
  for (let i = 0; i < 10; i++) {
    const targetKey = `rec_src_${1000 * (i + 1) - 100}`;
    const r = await rawFetch(
      'POST',
      `/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records/search?page_size=20`,
      {
        field_names: ['Source Record ID', 'Source Split Index'],
        automatic_fields: true,
        filter: {
          conjunction: 'and',
          conditions: [{ field_name: 'Source Record ID', operator: 'is', value: [targetKey] }],
        },
      }
    );
    if (i === 0) {
      searchSupported = r.status === 200 && r.json?.code === 0;
      pointSample = {
        status: r.status,
        code: r.json?.code,
        msg: r.json?.msg,
        total: r.json?.data?.total,
        returned: r.json?.data?.items?.length,
        hasLastModifiedTime: typeof r.json?.data?.items?.[0]?.last_modified_time === 'number',
        returnedFieldKeys: Object.keys(r.json?.data?.items?.[0]?.fields || {}),
      };
    }
    pointLatencies.push(r.ms);
  }
  const sortedLat = [...pointLatencies].sort((a, b) => a - b);
  report.m0_23_pointQuery = {
    searchSupported,
    sample: pointSample,
    runs: pointLatencies.length,
    minMs: sortedLat[0],
    p50Ms: sortedLat[Math.floor(sortedLat.length / 2)],
    p95Ms: sortedLat[Math.min(sortedLat.length - 1, Math.floor(sortedLat.length * 0.95))],
    maxMs: sortedLat[sortedLat.length - 1],
  };

  // 4. M0-23②：全表双列投影（Source Record ID + Source Split Index）分页拉取 2 万行耗时与字节量
  if (searchSupported) {
    const tProj0 = performance.now();
    let pageToken = '';
    let pages = 0;
    let totalFetched = 0;
    let totalBytes = 0;
    const first5PageSizes = [];
    while (true) {
      const qs = `page_size=500${pageToken ? `&page_token=${encodeURIComponent(pageToken)}` : ''}`;
      const r = await rawFetch(
        'POST',
        `/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records/search?${qs}`,
        { field_names: ['Source Record ID', 'Source Split Index'] }
      );
      if (r.status !== 200 || r.json?.code !== 0) {
        report.m0_23_projectionScan = { error: { status: r.status, code: r.json?.code, msg: r.json?.msg }, pages, totalFetched };
        break;
      }
      pages++;
      totalBytes += r.bytes;
      const items = r.json.data?.items || [];
      totalFetched += items.length;
      if (first5PageSizes.length < 5) first5PageSizes.push(items.length);
      if (!r.json.data?.has_more || !r.json.data?.page_token) break;
      pageToken = r.json.data.page_token;
    }
    if (!report.m0_23_projectionScan) {
      report.m0_23_projectionScan = {
        pages,
        totalFetched,
        first5PageSizes,
        totalBytes,
        totalMB: Number((totalBytes / 1048576).toFixed(2)),
        elapsedMs: Math.round(performance.now() - tProj0),
      };
    }
  }

  // 5. M0-02① + M0-17 + M0-18：全字段分页拉取全表（测真实每页条数、总耗时、CSV 序列化耗时与体积）
  const tFull0 = performance.now();
  let pageToken = '';
  let fullPages = 0;
  let fullFetched = 0;
  let fullBytes = 0;
  const fullFirst5 = [];
  const csvLines = ['record_id,主编号,Source Record ID,Source Split Index,分类,数值,备注'];
  while (true) {
    const qs = `page_size=500${pageToken ? `&page_token=${encodeURIComponent(pageToken)}` : ''}`;
    const r = await rawFetch(
      'GET',
      `/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records?${qs}`
    );
    if (r.status !== 200 || r.json?.code !== 0) {
      report.m0_02_serverFullList = { error: { status: r.status, code: r.json?.code, msg: r.json?.msg }, fullPages, fullFetched };
      break;
    }
    fullPages++;
    fullBytes += r.bytes;
    const items = r.json.data?.items || [];
    fullFetched += items.length;
    if (fullFirst5.length < 5) fullFirst5.push(items.length);
    for (const it of items) {
      const f = it.fields || {};
      csvLines.push(
        `${it.record_id},"${f['主编号'] ?? ''}","${f['Source Record ID'] ?? ''}",${f['Source Split Index'] ?? ''},"${f['分类'] ?? ''}",${f['数值'] ?? ''},"${f['备注'] ?? ''}"`
      );
    }
    if (!r.json.data?.has_more || !r.json.data?.page_token) break;
    pageToken = r.json.data.page_token;
  }
  const fullMs = Math.round(performance.now() - tFull0);
  const tCsv0 = performance.now();
  const csvBuf = Buffer.from(csvLines.join('\n'), 'utf-8');
  const csvMs = Math.round(performance.now() - tCsv0);
  if (!report.m0_02_serverFullList) {
    report.m0_02_serverFullList = {
      pages: fullPages,
      totalFetched: fullFetched,
      first5PageSizes: fullFirst5,
      totalMB: Number((fullBytes / 1048576).toFixed(2)),
      elapsedMs: fullMs,
    };
  }
  report.m0_17_csvEstimate = {
    rows: fullFetched,
    csvBytes: csvBuf.length,
    csvMB: Number((csvBuf.length / 1048576).toFixed(2)),
    serializeMs: csvMs,
  };

  // 6. M0-09：在临时表实测 batch_create 注入 1 条坏记录的报错与二分定位耗时（结束后自动删临时表）
  const tmpTbl = await client.base.appTable.create({
    data: {
      table: {
        name: `_m0_err_probe_${Date.now().toString().slice(-6)}`,
        fields: [
          { field_name: '标题', type: 1 },
          { field_name: '数值列', type: 2 },
        ],
      },
    },
  });
  const tmpId = tmpTbl?.data?.table_id;
  if (tmpId) {
    const batch64 = Array.from({ length: 64 }, (_, i) => ({
      fields: {
        标题: `row_${i}`,
        数值列: i === 41 ? 'NOT_A_NUMBER' : i,
      },
    }));
    const tBin0 = performance.now();
    let apiCalls = 0;
    let firstErrCode = null;
    const badIndices = [];
    let okWritten = 0;

    async function writeWithBisect(items, startIdx) {
      apiCalls++;
      const r = await rawFetch(
        'POST',
        `/open-apis/bitable/v1/apps/${appToken}/tables/${tmpId}/records/batch_create`,
        { records: items }
      );
      if (r.status === 200 && r.json?.code === 0) {
        okWritten += items.length;
        return;
      }
      if (firstErrCode == null) firstErrCode = { status: r.status, code: r.json?.code, msg: r.json?.msg };
      if (items.length === 1) {
        badIndices.push({ index: startIdx, code: r.json?.code, msg: r.json?.msg });
        return;
      }
      const mid = Math.floor(items.length / 2);
      await writeWithBisect(items.slice(0, mid), startIdx);
      await writeWithBisect(items.slice(mid), startIdx + mid);
    }

    await writeWithBisect(batch64, 0);
    const binMs = Math.round(performance.now() - tBin0);
    await client.base.appTable.delete({ path: { table_id: tmpId } });
    report.m0_09_bisectProbe = {
      batchSize: 64,
      injectedBadIndex: 41,
      firstErrCode,
      okWritten,
      detectedBadIndices: badIndices,
      apiCalls,
      elapsedMs: binMs,
      cleaned: true,
    };
  }

  report.finishedAt = new Date().toISOString();
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(report, null, 2), 'utf-8');
  console.log(JSON.stringify(report, null, 2));
}

run().catch((e) => {
  console.error('Probe failed:', e?.message || e);
  process.exit(1);
});
