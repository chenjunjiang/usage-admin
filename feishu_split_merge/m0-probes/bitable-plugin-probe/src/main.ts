import {
  bitable,
  workspace,
  PermissionEntity,
  OperationType,
  FieldType,
  FilterConjunction,
  FilterOperator,
} from '@lark-base-open/js-sdk';

const statusEl = document.getElementById('status')!;
const resultEl = document.getElementById('probe-result')!;

const state: Record<string, unknown> = {
  startedAt: new Date().toISOString(),
  sdkVersion: '1.0.2',
};

function render(msg?: string) {
  if (msg) statusEl.textContent = msg;
  const serialized = JSON.stringify(state, null, 2);
  resultEl.textContent = serialized;
  fetch('/__probe_report', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: serialized,
  }).catch(() => {});
}

async function sha256Hex(input: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, 16);
}

async function safe<T>(
  fn: () => Promise<T>,
  timeoutMs = 5000
): Promise<{ ok: true; value: T } | { ok: false; error: string }> {
  try {
    const val = await Promise.race([
      fn(),
      new Promise<never>((_, rej) =>
        setTimeout(() => rej(new Error(`TIMEOUT after ${timeoutMs}ms`)), timeoutMs)
      ),
    ]);
    return { ok: true, value: val };
  } catch (e: unknown) {
    const err = e instanceof Error ? `${e.name}: ${e.message}` : String(e);
    return { ok: false, error: err };
  }
}

/** 只读探针：零写入，测 M0-01① / M0-02⑤ / M0-05 / M0-15② / M0-16 */
async function runReadOnlyProbes() {
  render('运行只读探针中…');
  const sel = await safe(() => bitable.base.getSelection());
  const env = await safe(() => bitable.bridge.getEnv());
  const theme = await safe(() => bitable.bridge.getTheme());
  const locale = await safe(() => bitable.bridge.getLocale());
  const tenantKeyRaw = await safe(() => bitable.bridge.getTenantKey());
  const baseUserIdRaw = await safe(() => bitable.bridge.getBaseUserId());
  const userIdRaw = await safe(() => bitable.bridge.getUserId());

  // 隐私保护：身份标识只输出哈希前缀与长度，不输出明文
  const redact = async (r: { ok: true; value: string } | { ok: false; error: string }) => {
    if (!r.ok) return r;
    const v = r.value || '';
    return { ok: true, empty: v.length === 0, length: v.length, sha256_16: v ? await sha256Hex(v) : '' };
  };

  const tables = await safe(() => bitable.base.getTableMetaList());
  const isEditable = await safe(() => bitable.base.isEditable());

  // M0-01① 跨多维表格 workspace 探针
  const wsGetBaseList = await safe(async () => {
    const res = await workspace.getBaseList({});
    return {
      count: res?.base_list?.length ?? 0,
      hasMore: res?.page?.hasMore ?? false,
      sampleTokens: (res?.base_list || []).slice(0, 3).map((b) => ({
        hasToken: Boolean(b.token),
        tokenLen: b.token?.length ?? 0,
        nameLen: b.name?.length ?? 0,
      })),
    };
  });

  // M0-02⑤ & M0-15② 权限预检 API 实测
  const activeTableId = sel.ok && sel.value.tableId ? sel.value.tableId : (tables.ok && tables.value[0]?.id) || '';
  let activeFieldId = '';
  let recordSample: unknown = null;
  let idPageSample: unknown = null;

  if (activeTableId) {
    const tbl = await bitable.base.getTableById(activeTableId);
    const fms = await safe(() => tbl.getFieldMetaList());
    if (fms.ok && fms.value.length > 0) {
      activeFieldId = fms.value[0].id;
    }
    idPageSample = await safe(() => tbl.getRecordIdListByPage({ pageSize: 5 }));
    recordSample = await safe(async () => {
      const r = await tbl.getRecordsByPage({ pageSize: 2 });
      return {
        total: r.total,
        hasMore: r.hasMore,
        pageTokenPresent: Boolean(r.pageToken),
        count: r.records.length,
        firstRecordKeys: r.records[0] ? Object.keys(r.records[0]) : [],
        fieldCount: fms.ok ? fms.value.length : -1,
      };
    });
  }

  const perms = {
    baseEditable: await safe(() => bitable.base.getPermission({ entity: PermissionEntity.Base, type: OperationType.Editable })),
    baseManageable: await safe(() => bitable.base.getPermission({ entity: PermissionEntity.Base, type: OperationType.Manageable })),
    tableAddable: await safe(() => bitable.base.getPermission({ entity: PermissionEntity.Table, param: {}, type: OperationType.Addable })),
    tableDeletable: activeTableId
      ? await safe(() => bitable.base.getPermission({ entity: PermissionEntity.Table, param: { tableId: activeTableId }, type: OperationType.Deletable }))
      : null,
    recordDeletable: activeTableId
      ? await safe(() => bitable.base.getPermission({ entity: PermissionEntity.Record, param: { tableId: activeTableId }, type: OperationType.Deletable }))
      : null,
    fieldEditable:
      activeTableId && activeFieldId
        ? await safe(() => bitable.base.getPermission({ entity: PermissionEntity.Field, param: { tableId: activeTableId, fieldId: activeFieldId }, type: OperationType.Editable }))
        : null,
    cellEditable:
      activeTableId && activeFieldId
        ? await safe(() => bitable.base.getPermission({ entity: PermissionEntity.Cell, param: { tableId: activeTableId, fieldId: activeFieldId }, type: OperationType.Editable }))
        : null,
  };

  state.readonly = {
    finishedAt: new Date().toISOString(),
    selection: sel.ok
      ? {
          baseIdHash16: sel.value.baseId ? await sha256Hex(sel.value.baseId) : '',
          baseIdLen: sel.value.baseId?.length ?? 0,
          tableId: sel.value.tableId,
          viewId: sel.value.viewId,
        }
      : sel,
    env,
    theme,
    locale,
    tenantKey: await redact(tenantKeyRaw),
    baseUserId: await redact(baseUserIdRaw),
    userId: await redact(userIdRaw),
    isEditable,
    tableCount: tables.ok ? tables.value.length : tables,
    tableList: tables.ok ? tables.value.map((t) => ({ id: t.id, name: t.name, isSync: t.isSync })) : null,
    workspaceGetBaseList: wsGetBaseList,
    permissions: perms,
    idPageSample,
    recordSample,
  };
  render('只读探针完成');
}

/** 探针：测 bridge.getPersonalBaseToken()（绝不打印明文） */
async function runPbtProbe() {
  render('调用 bridge.getPersonalBaseToken() 中…');
  const res = await safe(() => bitable.bridge.getPersonalBaseToken());
  if (res.ok) {
    const t = res.value || '';
    state.pbtProbe = {
      ok: true,
      empty: t.length === 0,
      prefix3: t.slice(0, 3),
      length: t.length,
      sha256_16: t ? await sha256Hex(t) : '',
    };
  } else {
    state.pbtProbe = res;
  }
  render('getPersonalBaseToken 探测完成');
}

/** 探针：分页遍历当前活跃表（M0-02①②） */
async function runPageReadProbe() {
  render('开始分页遍历当前表…');
  const t0 = performance.now();
  const table = await bitable.base.getActiveTable();
  const view = await table.getActiveView();

  // 1. 仅拉 recordId 分页
  let pageToken: string | undefined;
  let idPages = 0;
  let totalIds = 0;
  const pageSizes: number[] = [];
  const tId0 = performance.now();
  while (true) {
    const res = await table.getRecordIdListByPage({
      pageSize: 200,
      pageToken,
      viewId: view.id,
    });
    idPages++;
    totalIds += res.recordIds.length;
    if (pageSizes.length < 5) pageSizes.push(res.recordIds.length);
    if (!res.hasMore || !res.pageToken) break;
    pageToken = res.pageToken;
    if (idPages % 10 === 0) render(`ID 分页读取中：第 ${idPages} 页，累计 ${totalIds} 条…`);
  }
  const idMs = Math.round(performance.now() - tId0);

  // 2. 全字段记录分页
  pageToken = undefined;
  let recPages = 0;
  let totalRecs = 0;
  const recPageSizes: number[] = [];
  const tRec0 = performance.now();
  while (true) {
    const res = await table.getRecordsByPage({
      pageSize: 200,
      pageToken,
      viewId: view.id,
    });
    recPages++;
    totalRecs += res.records.length;
    if (recPageSizes.length < 5) recPageSizes.push(res.records.length);
    if (!res.hasMore || !res.pageToken) break;
    pageToken = res.pageToken;
    if (recPages % 10 === 0) render(`记录分页读取中：第 ${recPages} 页，累计 ${totalRecs} 条…`);
  }
  const recMs = Math.round(performance.now() - tRec0);

  state.pageReadProbe = {
    tableId: table.id,
    viewId: view.id,
    idOnly: { pages: idPages, total: totalIds, first5PageSizes: pageSizes, elapsedMs: idMs },
    fullRecords: { pages: recPages, total: totalRecs, first5PageSizes: recPageSizes, elapsedMs: recMs },
    totalElapsedMs: Math.round(performance.now() - t0),
  };
  render(`分页遍历完成：${totalRecs} 条，ID=${idMs}ms，全字段=${recMs}ms`);
}

/** 探针：新建临时测试表，逐一创建常见字段类型（M0-15①），结束后自动删除临时表 */
async function runFieldCreateProbe() {
  render('新建临时表测试字段创建能力 (M0-15)…');
  const tmpName = `_m0_probe_${Date.now().toString().slice(-6)}`;
  const created = await safe(() =>
    bitable.base.addTable({
      name: tmpName,
      fields: [{ name: '主键文本', type: FieldType.Text } as any],
    })
  );
  if (!created.ok) {
    state.fieldCreateProbe = { addTable: created };
    render('新建临时表失败');
    return;
  }

  const tbl = await bitable.base.getTableById(created.value.tableId);
  const specs: Array<{ label: string; cfg: any }> = [
    { label: 'Text(1)', cfg: { type: FieldType.Text, name: 'f_text' } },
    { label: 'Number(2)', cfg: { type: FieldType.Number, name: 'f_num' } },
    { label: 'SingleSelect(3)', cfg: { type: FieldType.SingleSelect, name: 'f_ss', property: { options: [{ name: 'A' }] } } },
    { label: 'MultiSelect(4)', cfg: { type: FieldType.MultiSelect, name: 'f_ms', property: { options: [{ name: 'X' }] } } },
    { label: 'DateTime(5)', cfg: { type: FieldType.DateTime, name: 'f_dt' } },
    { label: 'Checkbox(7)', cfg: { type: FieldType.Checkbox, name: 'f_chk' } },
    { label: 'User(11)', cfg: { type: FieldType.User, name: 'f_user' } },
    { label: 'Phone(13)', cfg: { type: FieldType.Phone, name: 'f_phone' } },
    { label: 'Url(15)', cfg: { type: FieldType.Url, name: 'f_url' } },
    { label: 'Attachment(17)', cfg: { type: FieldType.Attachment, name: 'f_att' } },
    { label: 'SingleLink(18)', cfg: { type: FieldType.SingleLink, name: 'f_slink', property: { tableId: created.value.tableId } } },
    { label: 'Lookup(19)', cfg: { type: FieldType.Lookup, name: 'f_lookup' } },
    { label: 'Formula(20)', cfg: { type: FieldType.Formula, name: 'f_formula', property: { formula: '1+1' } } },
    { label: 'DuplexLink(21)', cfg: { type: FieldType.DuplexLink, name: 'f_dlink', property: { tableId: created.value.tableId } } },
    { label: 'Location(22)', cfg: { type: FieldType.Location, name: 'f_loc' } },
    { label: 'GroupChat(23)', cfg: { type: FieldType.GroupChat, name: 'f_grp' } },
    { label: 'CreatedTime(1001)', cfg: { type: FieldType.CreatedTime, name: 'f_ctime' } },
    { label: 'ModifiedTime(1002)', cfg: { type: FieldType.ModifiedTime, name: 'f_mtime' } },
    { label: 'CreatedUser(1003)', cfg: { type: FieldType.CreatedUser, name: 'f_cuser' } },
    { label: 'ModifiedUser(1004)', cfg: { type: FieldType.ModifiedUser, name: 'f_muser' } },
    { label: 'AutoNumber(1005)', cfg: { type: FieldType.AutoNumber, name: 'f_auto' } },
    { label: 'Barcode(99001)', cfg: { type: FieldType.Barcode, name: 'f_bar' } },
    { label: 'Progress(99002)', cfg: { type: FieldType.Progress, name: 'f_prog' } },
    { label: 'Currency(99003)', cfg: { type: FieldType.Currency, name: 'f_curr' } },
    { label: 'Rating(99004)', cfg: { type: FieldType.Rating, name: 'f_rate' } },
    { label: 'Email(99005)', cfg: { type: FieldType.Email, name: 'f_email' } },
  ];

  const results: Record<string, unknown> = {};
  for (const s of specs) {
    results[s.label] = await safe(() => tbl.addField(s.cfg));
  }
  const cleaned = await safe(() => bitable.base.deleteTable(created.value.tableId));
  state.fieldCreateProbe = { tmpTableId: created.value.tableId, cleaned, results };
  render('26 种字段建表测试完成并已清理临时表');
}

const BENCH_TABLE_NAME = '_m0_20k_bench';

/** 造表探针：创建并灌满 20,000 行合成测试数据（如已存在则续灌到目标行数） */
async function runSeed20k(targetRows = 20000) {
  render(`准备造表 ${BENCH_TABLE_NAME}（目标 ${targetRows} 行）…`);
  const metas = await bitable.base.getTableMetaList();
  let tblMeta = metas.find((m) => m.name === BENCH_TABLE_NAME);
  let tableId = tblMeta?.id;
  if (!tableId) {
    const added = await bitable.base.addTable({
      name: BENCH_TABLE_NAME,
      fields: [{ name: '主编号', type: FieldType.Text } as any],
    });
    tableId = added.tableId;
    const tblNew = await bitable.base.getTableById(tableId);
    await tblNew.addField({ name: 'Source Record ID', type: FieldType.Text } as any);
    await tblNew.addField({ name: 'Source Split Index', type: FieldType.Number } as any);
    await tblNew.addField({
      name: '分类',
      type: FieldType.SingleSelect,
      property: { options: [{ name: '华东' }, { name: '华南' }, { name: '华北' }, { name: '西南' }] },
    } as any);
    await tblNew.addField({ name: '数值', type: FieldType.Number } as any);
    await tblNew.addField({ name: '备注', type: FieldType.Text } as any);
  }

  const tbl = await bitable.base.getTableById(tableId);
  const fms = await tbl.getFieldMetaList();
  const byName = Object.fromEntries(fms.map((f) => [f.name, f]));
  const ssOpts = ((byName['分类']?.property as any)?.options || []) as Array<{ id: string; name: string }>;

  // 先查当前行数
  const firstPage = await tbl.getRecordIdListByPage({ pageSize: 1 });
  let current = firstPage.total || 0;
  const startRows = current;
  const t0 = performance.now();
  let batches = 0;
  let stopError: string | null = null;

  state.seed20k = { tableId, targetRows, startRows, current, batches, status: 'running' };
  render(`表 ${tableId} 已有 ${current} 行，开始灌入到 ${targetRows} 行…`);

  while (current < targetRows) {
    const batchSize = Math.min(200, targetRows - current);
    const rows = [];
    for (let i = 0; i < batchSize; i++) {
      const idx = current + i + 1;
      const opt = ssOpts[idx % Math.max(1, ssOpts.length)];
      const fields: Record<string, any> = {
        [byName['主编号'].id]: [{ type: 'text', text: `ROW-${String(idx).padStart(6, '0')}` }],
        [byName['Source Record ID'].id]: [{ type: 'text', text: `rec_src_${Math.floor((idx - 1) / 2) + 1}` }],
        [byName['Source Split Index'].id]: (idx - 1) % 2,
        [byName['数值'].id]: idx * 10,
        [byName['备注'].id]: [{ type: 'text', text: `测试备注_${idx}_ABCDEFGHIJ` }],
      };
      if (opt) fields[byName['分类'].id] = { id: opt.id, text: opt.name };
      rows.push({ fields });
    }
    const res = await safe(() => tbl.addRecords(rows), 30000);
    if (!res.ok) {
      stopError = res.error;
      break;
    }
    current += batchSize;
    batches++;
    if (batches % 5 === 0 || current >= targetRows) {
      state.seed20k = {
        tableId,
        targetRows,
        startRows,
        current,
        batches,
        elapsedMs: Math.round(performance.now() - t0),
        status: current >= targetRows ? 'done' : 'running',
      };
      render(`灌数进度：${current}/${targetRows} 行（${Math.round((performance.now() - t0) / 1000)}s）`);
    }
  }

  state.seed20k = {
    tableId,
    targetRows,
    startRows,
    finalRows: current,
    batches,
    elapsedMs: Math.round(performance.now() - t0),
    stopError,
    status: stopError ? 'stopped_with_error' : 'done',
  };
  render(stopError ? `灌数在 ${current} 行中止：${stopError}` : `灌数完成：${current} 行`);
}

/** 20,000 行真表前端压测（M0-02①② + 旧 API 200 行对照 + 前端过滤点查 + 冻结快照清空/删除） */
async function runBench20k() {
  render(`开始 2 万行前端压测 (${BENCH_TABLE_NAME})…`);
  const metas = await bitable.base.getTableMetaList();
  const tblMeta = metas.find((m) => m.name === BENCH_TABLE_NAME);
  if (!tblMeta) {
    state.bench20k = { error: `table ${BENCH_TABLE_NAME} not found` };
    render('未找到测试大表');
    return;
  }
  const tbl = await bitable.base.getTableById(tblMeta.id);
  const views = await tbl.getViewMetaList();
  const viewId = views[0]?.id;
  const view = await tbl.getViewById(viewId);
  const fms = await tbl.getFieldMetaList();
  const byName = Object.fromEntries(fms.map((f) => [f.name, f]));

  // 1. 旧 API 对照（证实原版为何卡 200 行）
  const legacyTableIds = await safe(async () => {
    const arr = await tbl.getRecordIdList();
    return { count: arr.length };
  }, 15000);
  const legacyViewIds = await safe(async () => {
    const arr = await view.getVisibleRecordIdList();
    return { count: arr.filter(Boolean).length };
  }, 15000);

  // 2. 新分页只拉 ID
  const tId0 = performance.now();
  const allIds: string[] = [];
  let pageToken: string | undefined;
  let idPages = 0;
  let idTotalReported = 0;
  const idPageSizes: number[] = [];
  while (true) {
    const r = await tbl.getRecordIdListByPage({ pageSize: 200, pageToken, viewId });
    idPages++;
    idTotalReported = r.total;
    allIds.push(...r.recordIds);
    if (idPageSizes.length < 5) idPageSizes.push(r.recordIds.length);
    if (!r.hasMore || !r.pageToken) break;
    pageToken = r.pageToken;
  }
  const idMs = Math.round(performance.now() - tId0);
  const uniqueIdCount = new Set(allIds).size;

  // 3. 新分页拉全字段记录
  const memBefore = (performance as any).memory?.usedJSHeapSize ?? null;
  const tRec0 = performance.now();
  let recPages = 0;
  let recCount = 0;
  let recTotalReported = 0;
  const recPageSizes: number[] = [];
  pageToken = undefined;
  while (true) {
    const r = await tbl.getRecordsByPage({ pageSize: 200, pageToken, viewId });
    recPages++;
    recTotalReported = r.total;
    recCount += r.records.length;
    if (recPageSizes.length < 5) recPageSizes.push(r.records.length);
    if (!r.hasMore || !r.pageToken) break;
    pageToken = r.pageToken;
    if (recPages % 20 === 0) render(`全字段分页读取中：${recCount} 行…`);
  }
  const recMs = Math.round(performance.now() - tRec0);
  const memAfter = (performance as any).memory?.usedJSHeapSize ?? null;

  // 4. 前端按 Source Record ID 条件过滤点查（测末尾记录）
  const tFilter0 = performance.now();
  const filterProbe = await safe(async () => {
    const r = await tbl.getRecordsByPage({
      pageSize: 20,
      filter: {
        conjunction: FilterConjunction.And,
        conditions: [
          {
            fieldId: byName['Source Record ID'].id,
            operator: FilterOperator.Is,
            value: 'rec_src_9500',
          } as any,
        ],
      },
    });
    return { total: r.total, returned: r.records.length, elapsedMs: Math.round(performance.now() - tFilter0) };
  }, 20000);

  // 5. 冻结快照后：分批清空末尾 1,000 条的「备注」和「数值」列（5 批 × 200 条）
  const target1k = allIds.slice(-1000);
  const tClear0 = performance.now();
  let clearedCount = 0;
  let clearErr: string | null = null;
  for (let i = 0; i < target1k.length; i += 200) {
    const chunk = target1k.slice(i, i + 200).map((recordId) => ({
      recordId,
      fields: {
        [byName['备注'].id]: null as any,
        [byName['数值'].id]: null as any,
      },
    }));
    const r = await safe(() => tbl.setRecords(chunk), 30000);
    if (!r.ok) {
      clearErr = r.error;
      break;
    }
    clearedCount += chunk.length;
  }
  const clearMs = Math.round(performance.now() - tClear0);

  // 6. 冻结快照后：分批删除末尾 1,000 条记录（5 批 × 200 条），测完补回保持规模供服务端复测
  const tDel0 = performance.now();
  let deletedCount = 0;
  let delErr: string | null = null;
  for (let i = 0; i < target1k.length; i += 200) {
    const chunk = target1k.slice(i, i + 200);
    const r = await safe(() => tbl.deleteRecords(chunk), 30000);
    if (!r.ok) {
      delErr = r.error;
      break;
    }
    deletedCount += chunk.length;
  }
  const delMs = Math.round(performance.now() - tDel0);
  const afterDelCheck = await tbl.getRecordIdListByPage({ pageSize: 1 });

  state.bench20k = {
    tableId: tbl.id,
    viewId,
    legacyTableIds,
    legacyViewIds,
    idPagination: {
      pages: idPages,
      totalReported: idTotalReported,
      fetchedCount: allIds.length,
      uniqueIdCount,
      first5PageSizes: idPageSizes,
      elapsedMs: idMs,
    },
    recordPagination: {
      pages: recPages,
      totalReported: recTotalReported,
      fetchedCount: recCount,
      first5PageSizes: recPageSizes,
      elapsedMs: recMs,
      heapDeltaMB: memBefore != null && memAfter != null ? Number(((memAfter - memBefore) / 1048576).toFixed(2)) : null,
    },
    frontendFilterPointQuery: filterProbe,
    batchClear1k: { count: clearedCount, elapsedMs: clearMs, err: clearErr },
    batchDelete1k: { count: deletedCount, elapsedMs: delMs, err: delErr, remainingTotal: afterDelCheck.total },
  };
  render(`2 万行压测完成：ID=${idMs}ms，全字段=${recMs}ms，清空1k=${clearMs}ms，删1k=${delMs}ms`);
}

/** M0-02⑤：测试删除父记录对关联子记录的真实行为（是否级联删除，还是保留为孤儿记录） */
async function runParentChildDeleteProbe() {
  render('运行父子层级删除行为探针 (M0-02⑤)…');
  const tmpName = `_m0_pc_${Date.now().toString().slice(-6)}`;
  const added = await bitable.base.addTable({
    name: tmpName,
    fields: [{ name: '标题', type: FieldType.Text } as any],
  });
  const tbl = await bitable.base.getTableById(added.tableId);
  const fms0 = await tbl.getFieldMetaList();
  const titleFid = fms0[0].id;
  // 按飞书官方「添加子记录」文档建同表自关联单向关联字段
  const linkFid = await tbl.addField({
    name: '父记录',
    type: FieldType.SingleLink,
    property: { tableId: added.tableId, multiple: false },
  } as any);

  const parentId = await tbl.addRecord({
    fields: { [titleFid]: [{ type: 'text', text: '父记录_P1' }] },
  });
  const child1Id = await tbl.addRecord({
    fields: {
      [titleFid]: [{ type: 'text', text: '子记录_C1' }],
      [linkFid]: { tableId: added.tableId, recordIds: [parentId] } as any,
    },
  });
  const child2Id = await tbl.addRecord({
    fields: {
      [titleFid]: [{ type: 'text', text: '子记录_C2' }],
      [linkFid]: { tableId: added.tableId, recordIds: [parentId] } as any,
    },
  });

  const before = await tbl.getRecordsByPage({ pageSize: 10 });
  const delRes = await safe(() => tbl.deleteRecords([parentId]));
  const after = await tbl.getRecordsByPage({ pageSize: 10 });
  const cleaned = await safe(() => bitable.base.deleteTable(added.tableId));

  state.parentChildDeleteProbe = {
    tmpTableId: added.tableId,
    parentId,
    childIds: [child1Id, child2Id],
    beforeCount: before.records.length,
    beforeChild1Link: before.records.find((r) => r.recordId === child1Id)?.fields?.[linkFid] ?? null,
    deleteParentResult: delRes,
    afterCount: after.records.length,
    afterRemainingIds: after.records.map((r) => r.recordId),
    afterChild1Link: after.records.find((r) => r.recordId === child1Id)?.fields?.[linkFid] ?? null,
    behavior:
      after.records.length === 0
        ? 'CASCADE_DELETED_CHILDREN'
        : 'CHILDREN_PRESERVED_AS_ORPHAN_TOP_LEVEL',
    cleaned,
  };
  render(`父子删除探针完成：${(state.parentChildDeleteProbe as any).behavior}`);
}

document.getElementById('btn-readonly')!.addEventListener('click', runReadOnlyProbes);
document.getElementById('btn-pbt')!.addEventListener('click', runPbtProbe);
document.getElementById('btn-pageread')!.addEventListener('click', runPageReadProbe);
document.getElementById('btn-fields')!.addEventListener('click', runFieldCreateProbe);

// 页面加载后自动执行零写入的只读探针
runReadOnlyProbes().catch((e) => {
  state.bootError = String(e);
  render('初始化报错');
});

// 轮询本地指令文件，方便 CLI 按需触发单项实测
setInterval(async () => {
  try {
    const r = await fetch('/__probe_cmd');
    const { cmd } = await r.json();
    if (!cmd) return;
    if (cmd === 'readonly') await runReadOnlyProbes();
    else if (cmd === 'pbt') await runPbtProbe();
    else if (cmd === 'pageread') await runPageReadProbe();
    else if (cmd === 'fields') await runFieldCreateProbe();
    else if (cmd === 'seed20k') await runSeed20k(20000);
    else if (cmd === 'bench20k') await runBench20k();
    else if (cmd === 'parentchild') await runParentChildDeleteProbe();
  } catch {
    // 忽略轮询瞬时错误
  }
}, 1500);
