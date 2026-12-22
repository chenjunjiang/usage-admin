// 仪表盘（tasks 3.3/3.4）：过滤行 → 按线并行取数（「全部」=各线一次调用，满足 spec「各产品线」曲线）
// → 桶补零（零流量桶=真实读数 0）→ 瓦片/曲线/档位分布/活跃主体/触顶条/口径/CSV
// 图例显隐规则（原型）：空态切片隐藏、表格视图隐藏、单系列不配图例盒（标题已说明）
import { useEffect, useMemo, useState } from 'react';
import { ApiError, fetchStats, logout, type Bucket, type StatsResponse } from './api';
import { expectedDayBuckets, expectedHourBuckets, fillCurves, fmt, formatLastTs, groupByWeek, shanghaiDate } from './fill';
import { LineChart, type Series } from './charts';
import { DistCard, SubjectsCard, selectDist, type SubjectRowView } from './cards';
import { buildCurvesCsv, buildDistCsv, buildSubjectsCsv, download } from './csv';
import { Glossary } from './glossary';

export const ALL_LINES = ['qr', 'wm', 'cmp', 'print_dock', 'scan'] as const;
export const LINE_NAME: Record<string, string> = {
  qr: '二维码捷径', wm: '图片水印', cmp: '图片压缩', print_dock: '打印台', scan: '条码识别',
};
/* 角色 → 系列色（槽位固定，颜色跟实体不跟排名；与原型/设计令牌一致） */
const LINE_COLOR: Record<string, string> = {
  qr: 'var(--s1-blue)', wm: 'var(--s2-orange)', cmp: 'var(--s3-aqua)',
  print_dock: 'var(--s4-yellow)', scan: 'var(--s5-magenta)',
};
const RANGES = [1, 7, 30, 90];

export function Dashboard({ onLogout }: { onLogout: () => void }) {
  const [range, setRange] = useState(7);
  const [line, setLine] = useState<string | null>(null);
  const [modeVol, setModeVol] = useState<'chart' | 'table'>('chart');
  const [modeErr, setModeErr] = useState<'chart' | 'table'>('chart');
  const [distKey, setDistKey] = useState<string | null>(null);
  const [granularity, setGranularity] = useState<'day' | 'week'>('day'); // 周=日桶前端聚合（spec；评审 P1-6）
  const [nonce, setNonce] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [perLine, setPerLine] = useState<Record<string, StatsResponse>>({});
  const [fetchedKey, setFetchedKey] = useState('');

  const shown = line ? [line] : [...ALL_LINES];
  const fetchKey = `${range}|${line ?? 'all'}`;

  useEffect(() => {
    setDistKey(null); // 换线后档位键不残留（键集随线不同）
  }, [line]);

  useEffect(() => {
    let alive = true;
    const lines = line ? [line] : [...ALL_LINES];
    const bucket: Bucket = range === 1 ? 'hour' : 'day';
    setLoading(true);
    setLoadErr(null);
    Promise.all(lines.map((l) => fetchStats(range, bucket, l).then((r) => [l, r] as const)))
      .then((entries) => {
        if (!alive) return;
        setPerLine(Object.fromEntries(entries) as Record<string, StatsResponse>);
        setFetchedKey(`${range}|${line ?? 'all'}`);
        setLoading(false);
      })
      .catch((e) => {
        if (!alive) return;
        if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
          onLogout(); // 会话过期：回登录视图，不困在失效仪表盘（评审 P1-9）
          return;
        }
        setLoadErr(e instanceof ApiError ? `查询失败（HTTP ${e.status}）` : '网络异常，查询失败');
        setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [range, line, nonce]);

  const ready = !loading && !loadErr && fetchedKey === fetchKey;
  const current = ready ? perLine : null;

  /* 桶轴与各线补零切片（真实 API 只返回有事件的桶；零流量桶必须补 0） */
  const axis = useMemo(() => (range === 1 ? expectedHourBuckets() : expectedDayBuckets(range)), [range, nonce, fetchedKey]); // 随拉取批次刷新（复核新 P2-2）
  const seriesByLine = useMemo(() => {
    const out: Record<string, ReturnType<typeof fillCurves>> = {};
    for (const l of shown) {
      // 加载/故障态给空序列（LineChart 呈空态）——不把「未拉到」伪装成真实零流量（评审 P1-8）
      out[l] = current ? fillCurves(current[l]?.curves ?? [], axis) : [];
    }
    return out;
  }, [current, axis, line]);

  /* 曲线序列（vol 全 0 为有效读数；err 零流量桶=null 断线显「—」）
     周粒度（30/90 天）：日桶按上海自然周聚合后再成序列（spec「周视图由日桶在前端聚合」——评审 P1-6） */
  const weekly = range >= 30 && granularity === 'week';
  const ptsOfLine = (l: string): ReturnType<typeof fillCurves> =>
    weekly ? groupByWeek(seriesByLine[l] ?? []) : (seriesByLine[l] ?? []);
  const mkSeries = (pick: (p: { total: number; errors: number }) => number | null): Series[] =>
    shown.map((l) => {
      const pts = ptsOfLine(l);
      return {
        name: LINE_NAME[l] ?? l,
        color: LINE_COLOR[l] ?? 'var(--s1-blue)',
        points: pts.map(pick),
        labels: pts.map((p) => p.label),
        fulls: pts.map((p) => p.full),
      };
    });
  const volSeries = mkSeries((p) => p.total);
  const errSeries = mkSeries((p) => (p.total ? +((p.errors / p.total) * 100).toFixed(1) : null));
  const volHasData = volSeries.some((s) => s.points.length > 0);
  const errHasData = errSeries.some((s) => s.points.some((v) => v !== null));

  /* 瓦片 */
  const totals = current ? shown.reduce((s, l) => s + (seriesByLine[l]?.reduce((a, p) => a + p.total, 0) ?? 0), 0) : 0;
  const errs = current ? shown.reduce((s, l) => s + (seriesByLine[l]?.reduce((a, p) => a + p.errors, 0) ?? 0), 0) : 0;
  const todayStr = shanghaiDate(0);
  const today = current
    ? shown.reduce((s, l) => s + (seriesByLine[l]?.filter((p) => p.full.startsWith(todayStr)).reduce((a, p) => a + p.total, 0) ?? 0), 0)
    : 0;

  /* 活跃主体合并（kind:hash 同键跨线合并；last 取最近；排序按事件数） */
  const subjectRows = useMemo<SubjectRowView[]>(() => {
    if (!current) return [];
    const acc = new Map<string, { kind: string | null; hash: string; linesArr: string[]; n: number; last: string }>();
    for (const l of shown) {
      for (const s of current[l]?.subjects ?? []) {
        const k = `${s.subject_kind}:${s.subject_hash}`;
        const last = formatLastTs(s.last_ts);
        const prev = acc.get(k);
        const name = LINE_NAME[l] ?? l;
        if (prev) {
          prev.n += s.n;
          if (!prev.linesArr.includes(name)) prev.linesArr.push(name);
          if (last !== '—' && (prev.last === '—' || last > prev.last)) prev.last = last;
        } else {
          acc.set(k, { kind: s.subject_kind, hash: s.subject_hash, linesArr: [name], n: s.n, last });
        }
      }
    }
    return [...acc.values()]
      .sort((a, b) => b.n - a.n)
      .map((r) => ({ kind: r.kind, hash: r.hash, lines: r.linesArr.join('、'), n: r.n, last: r.last }));
  }, [current]);
  const subjCount = current ? subjectRows.length : 0;
  const noSubjectLine = line === 'scan' || line === 'print_dock';

  /* 触顶条（真实 limit_hits；去重、仅 prod；test 行不入运营视图） */
  const limitHits = current
    ? [...new Map(
        shown
          .flatMap((l) => current[l]?.limit_hits ?? [])
          .filter((h) => h.env === 'prod')
          .map((h) => [h.product_line, h] as const),
      ).values()]
    : [];
  const limitText = limitHits
    .map((h) => `${LINE_NAME[h.product_line] ?? h.product_line}线今日写入计数 ${fmt(h.n)} 次（含超限与重复尝试），已达日上限：超限埋点事件被拒、不落库（不影响业务渲染），曲线与计数仅含已落库事件。`)
    .join(' ');

  /* 档位（单线才有关） */
  const distribution = line && current ? (current[line]?.distribution ?? null) : null;
  const noParamsKind = line === 'print_dock' ? ('print_dock' as const) : line === 'scan' ? ('scan' as const) : null;
  const sel = selectDist(distribution, distKey);

  /* 导出（守卫：无数据/无线不产出文件——导出内容与当前过滤一致） */
  const exportCurves = () => {
    if (!current) return;
    const granular: Record<string, ReturnType<typeof fillCurves>> = {};
    for (const l of shown) granular[l] = ptsOfLine(l);
    const suffix = weekly ? 'w' : 'd';
    download(`usage_${line ?? 'all'}_${range}${granularity === 'week' ? '_week' : ''}${suffix === 'w' ? 'd' : ''}.csv`, buildCurvesCsv(shown, granular));
  };
  const exportDist = () => {
    if (!sel) return;
    download(`usage_dist_${line}_${sel.key}_${range}d.csv`, buildDistCsv(sel.key, sel.rows));
  };
  const exportSubjects = () => {
    if (noSubjectLine || !subjectRows.length) return;
    download(`usage_subjects_${line ?? 'all'}_${range}d.csv`, buildSubjectsCsv(subjectRows));
  };

  const doLogout = async () => {
    try {
      await logout();
    } catch {
      // 登出端点异常也回到登录视图（会话过期路径一致）
    }
    onLogout();
  };

  const bucketWord = range === 1 ? '按小时桶（Asia/Shanghai）' : '按日桶（Asia/Shanghai）';
  const lineWord = line ? ` · ${LINE_NAME[line] ?? line}` : '';
  const legend = (arr: Series[], hasData: boolean, mode: 'chart' | 'table') => {
    // 空态切片隐藏；表格视图隐藏；单系列不配图例盒（标题已说明身份）
    if (!hasData || mode !== 'chart' || arr.length < 2) return null;
    return (
      <div className="legend">
        {arr.map((s) => (
          <span className="item" key={s.name}>
            <span className="key" style={{ borderTopColor: s.color }} />
            {s.name}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div>
      <div className="topbar">
        <div className="brand">用量管理台 <small>admin.snapdiff.app</small></div>
        <div className="spacer" />
        <span className="who">管理员</span>
        <button className="btn" onClick={doLogout}>退出</button>
      </div>

      <div className="filterbar">
        <span className="flabel">时间范围</span>
        <div className="seg" role="group" aria-label="时间范围">
          {RANGES.map((r) => (
            <button key={r} data-range={r} aria-pressed={range === r} onClick={() => setRange(r)}>
              近 {r} 天
            </button>
          ))}
        </div>
        {range >= 30 ? (
          <div className="seg" role="group" aria-label="时间粒度">
            <button aria-pressed={granularity === 'day'} onClick={() => setGranularity('day')}>按日</button>
            <button aria-pressed={granularity === 'week'} onClick={() => setGranularity('week')}>按周</button>
          </div>
        ) : null}
        <span className="flabel">产品线</span>
        <div className="chips" role="group" aria-label="产品线过滤">
          <button className="chip" aria-pressed={line === null}
            onClick={() => setLine(null)}>全部</button>
          {ALL_LINES.map((key) => (
            <button className="chip" key={key} aria-pressed={line === key}
              onClick={() => setLine(line === key ? null : key)}>
              <span className="key" style={{ borderTopColor: LINE_COLOR[key] }} />
              {LINE_NAME[key]}
            </button>
          ))}
        </div>
      </div>

      <div className="content">
        {loadErr ? (
          <div className="statusbar">
            <span className="sicon"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.5 13 12.5H1Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /><rect x="6.4" y="5.4" width="1.2" height="3.4" fill="currentColor" /><rect x="6.4" y="9.8" width="1.2" height="1.2" fill="currentColor" /></svg></span>
            <span>{loadErr}</span>
            <button className="btn" onClick={() => setNonce((n) => n + 1)}>重试</button>
          </div>
        ) : null}
        {loading && !loadErr ? (
          <div className="statusbar" style={{ borderColor: 'var(--border)', background: 'var(--surface-1)' }}>
            <span>加载中…</span>
          </div>
        ) : null}

        {limitText ? (
          <div className="statusbar">
            <span className="sicon"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1.5 13 12.5H1Z" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /><rect x="6.4" y="5.4" width="1.2" height="3.4" fill="currentColor" /><rect x="6.4" y="9.8" width="1.2" height="1.2" fill="currentColor" /></svg></span>
            <span>{limitText}</span>
          </div>
        ) : null}

        <div className="tiles data-card">
          <div className="tile"><div className="label">事件总数</div><div className="value">{current ? fmt(totals) : '—'}</div><div className="delta">近 {range} 天{weekly ? ' · 按周桶聚合' : ''} · {line ? LINE_NAME[line] : '全部产品线'}</div></div>
          <div className="tile"><div className="label">已捕获错误率</div><div className="value">{current && totals ? `${((errs / totals) * 100).toFixed(1)}%` : '—'}</div><div className="delta">口径含 deadline 与 render 非法输入；不含被 kill/OOM</div></div>
          <div className="tile"><div className="label">活跃主体</div><div className="value">{current && !noSubjectLine ? fmt(subjCount) : '—'}</div><div className="delta">{noSubjectLine ? '该线无主体维度（上报不含 subject_hash）' : '假名哈希粒度（第二层 tk 上报）'}</div></div>
          <div className="tile"><div className="label">今日写入</div><div className="value">{current ? fmt(today) : '—'}</div><div className="delta">按线日上限收敛存储</div></div>
        </div>

        <div className="card data-card">
          <div className="card-head">
            <h2>请求量</h2>
            <span className="sub">近 {range} 天{weekly ? ' · 按周桶（日桶聚合）' : ` · ${bucketWord}`}{lineWord}</span>
            <span className="spacer" />
            {legend(volSeries, volHasData, modeVol)}
            <div className="seg" role="group" aria-label="请求量视图切换" style={{ visibility: volHasData ? 'visible' : 'hidden' }}>
              <button aria-pressed={modeVol === 'chart'} onClick={() => setModeVol('chart')}>图表</button>
              <button aria-pressed={modeVol === 'table'} onClick={() => setModeVol('table')}>表格</button>
            </div>
            <button className="btn" onClick={exportCurves}>导出时序 CSV（含错误数）</button>
          </div>
          <LineChart seriesArr={volSeries} title="请求量" percent={false} mode={modeVol} fmtVal={(v) => fmt(v)} />
        </div>

        <div className="card data-card">
          <div className="card-head">
            <h2>已捕获错误率</h2>
            <span className="sub">已捕获错误 = ok=false（含 deadline、render 非法输入；不含被 kill/OOM）{lineWord}</span>
            <span className="spacer" />
            {legend(errSeries, errHasData, modeErr)}
            <div className="seg" role="group" aria-label="错误率视图切换" style={{ visibility: errHasData ? 'visible' : 'hidden' }}>
              <button aria-pressed={modeErr === 'chart'} onClick={() => setModeErr('chart')}>图表</button>
              <button aria-pressed={modeErr === 'table'} onClick={() => setModeErr('table')}>表格</button>
            </div>
          </div>
          <LineChart seriesArr={errSeries} title="已捕获错误率" percent={true} mode={modeErr} fmtVal={(v) => `${v.toFixed(1)}%`} />
        </div>

        <div className="card data-card">
          <div className="card-head">
            <h2>档位分布</h2>
            <span className="sub">按线 params 白名单键，全量档位值直接标注</span>
            <span className="spacer" />
            <button className="btn" onClick={exportDist} style={{ visibility: sel ? 'visible' : 'hidden' }}>导出 CSV</button>
          </div>
          <DistCard
            line={line}
            noParamsKind={noParamsKind}
            distribution={distribution}
            distKey={distKey}
            onKey={setDistKey}
          />
        </div>

        <div className="card data-card">
          <div className="card-head">
            <h2>活跃主体</h2>
            <span className="sub">假名哈希 = SHA-256(pepper+tenantKey) 前 16 位小写 hex · 非匿名：持有 pepper 者可对已知 tenantKey 比对识别，pepper 随捷径包公开{subjectRows.length >= 100 ? ' · 各线按事件数 Top 100 聚合' : ''}</span>
            <span className="spacer" />
            <button className="btn" onClick={exportSubjects} style={{ visibility: !noSubjectLine && subjectRows.length ? 'visible' : 'hidden' }}>导出 CSV</button>
          </div>
          <SubjectsCard line={line} rows={subjectRows} rangeDays={range} />
        </div>

        <Glossary />
      </div>
    </div>
  );
}
