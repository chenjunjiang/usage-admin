/* 用量管理台原型 · 交互与渲染（无外部依赖；数据为确定性生成的演示数据）
   图表规范：2px 圆头折线 / ≥8px 端点带 2px 表面色环 / 发丝实线网格 /
   十字线吸附 + 单一工具提示列出该 X 全部系列（值为主、名为次）/ 档位分布单蓝色系 */
'use strict';

/* ── 角色 → 系列色（槽位固定，颜色跟实体） ── */
const LINE_COLOR = {
  qr: 'var(--s1-blue)',
  wm: 'var(--s2-orange)',
  cmp: 'var(--s3-aqua)',
  print_dock: 'var(--s4-yellow)',
};
const LINE_NAME = { qr: '二维码捷径', wm: '图片水印', cmp: '图片压缩', print_dock: '打印台', scan: '条码识别' };
const ERR_COLOR = 'var(--s5-magenta)';

/* ── 确定性伪随机（同种子稳定渲染） ── */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ── 90 天演示数据：周内节律 + 缓增趋势 + 每线错误率 ── */
const DAY_MS = 86400000;
const VOL = { qr: [150, 240], wm: [70, 130], cmp: [45, 85], print_dock: [16, 38] };
const ERR_RATE = { qr: 0.041, wm: 0.032, cmp: 0.055, print_dock: 0.018 };

function genDaily() {
  const out = {}; // line -> [{day, total, errors}] × 90，末位=今天
  for (const line of Object.keys(VOL)) {
    const rnd = mulberry32(line.length * 977 + line.charCodeAt(0) * 31);
    const rows = [];
    for (let i = 0; i < 90; i++) {
      const grow = 1 + i / 90 * 0.35;
      const week = [new Date(Date.now() - (89 - i) * DAY_MS).getDay()];
      const weekend = week[0] === 0 || week[0] === 6 ? 0.72 : 1;
      const [lo, hi] = VOL[line];
      const total = Math.round((lo + rnd() * (hi - lo)) * grow * weekend);
      const errors = Math.round(total * (ERR_RATE[line] + (rnd() - 0.5) * 0.02));
      rows.push({ total, errors: Math.max(0, errors) });
    }
    out[line] = rows;
  }
  return out;
}
const DAILY = genDaily();

/* 1 天视图：由今日总量合成 24 小时钟形分布 */
function genHourly(line) {
  const today = DAILY[line][89];
  const rnd = mulberry32(line.charCodeAt(1) * 13 + 7);
  const w = Array.from({ length: 24 }, (_, h) => Math.exp(-((h - 14) ** 2) / 40) + rnd() * 0.08);
  const sum = w.reduce((a, b) => a + b, 0);
  let acc = 0;
  return w.map((x, h) => {
    let t = h === 23 ? today.total - acc : Math.round((x / sum) * today.total);
    t = Math.max(0, t); acc += t;
    const e = Math.round(t * ERR_RATE[line]);
    return { total: t, errors: e };
  });
}

/* 档位分布（真实档位值；比例随范围缩放） */
const DIST = {
  qr: {
    type: [['qr', 4120], ['code128', 1980], ['ean13', 640]],
    size: [['400', 3510], ['300', 2460], ['500', 770]],
    ec: [['M', 3010], ['Q', 1880], ['H', 1240], ['L', 610]],
  },
  wm: {
    type: [['text', 2140], ['qr', 950]],
    pos: [['bc', 880], ['bl', 640], ['br', 510], ['cc', 380], ['tl', 240], ['tr', 190], ['tc', 150], ['cl', 90], ['cr', 60]],
    size: [['m', 1870], ['l', 830], ['s', 390]],
    color: [['black', 2010], ['white', 740], ['red', 240], ['yellow', 100]],
    opacity: [['70', 1720], ['50', 810], ['100', 410], ['30', 150]],
  },
  cmp: {
    fmt: [['keep', 2240], ['jpg', 890]],
    q: [['85', 1870], ['75', 890], ['60', 370]],
    edge: [['keep', 1420], ['800', 510], ['400', 470], ['300', 350], ['100', 180], ['1200', 90], ['1600', 60], ['8000', 50]],
  },
};

/* 活跃主体（假名哈希演示值） */
const SUBJECTS = {
  qr: [
    { kind: 'tenant_key', hash: '3f9a1c47e2b08d55', n: 5210, last: '2026-12-22 09:41' },
    { kind: 'tenant_key', hash: 'a84d02f6be91cc30', n: 2870, last: '2026-12-21 18:03' },
    { kind: 'tenant_key', hash: 'c07b93da41f65e12', n: 640, last: '2026-12-19 11:27' },
  ],
  wm: [
    { kind: 'tenant_key', hash: 'a84d02f6be91cc30', n: 1980, last: '2026-12-22 08:12' },
    { kind: 'tenant_key', hash: '5e21d8c0a9f74b66', n: 1110, last: '2026-12-20 15:48' },
  ],
  cmp: [
    { kind: 'tenant_key', hash: 'c07b93da41f65e12', n: 1420, last: '2026-12-22 10:05' },
    { kind: 'tenant_key', hash: '9b64e07f13d2ac58', n: 710, last: '2026-12-18 20:31' },
  ],
};

/* 偏差口径（与 tasks 3.3 清单一致） */
const GLOSSARY = [
  ['down', '24h 边缘缓存吞掉同参数重复渲染——计数偏保守（缓存↓）'],
  ['note', 'tk 台阶：第二层上线时接入面出现台阶（旧包无 tk，新包有）'],
  ['up', '重试残余重复：5s 预算内重试成功可能重复计数'],
  ['note', 'schema 漂移剥离：越界键值剥离后入库，分布不含非法档位'],
  ['down', '广告拦截可能拦掉 print_dock beacon（少记）'],
  ['note', 'deadline 误记经补发自愈（残余窗口：补发共享函数超时，越晚完成越可能未自愈）'],
  ['up', 'render 类含用户输入非法，错误占比天然偏高'],
  ['down', '被 kill 与 OOM 不可观测（口径不含）'],
  ['down', '冷启动丢失：Neon 5 分钟挂起，低峰丢失率更高'],
  ['up', '伪造与平台重试：公开端点可被灌入（按线日上限收敛）'],
  ['note', '按线日上限触顶截断：超限事件不落库'],
  ['note', '识别线（条码识别）第二层提审前为盲区'],
];

/* ── 状态 ── */
const state = { range: 7, line: null }; // line=null 表示全部产品线
const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString('zh-CN');

/* ═══ 登录（原型假登录：任意非空密码可进） ═══ */
$('login-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  const pass = $('f-pass').value;
  const err = $('login-err');
  if (!pass) {
    err.textContent = '请输入密码。';
    err.style.display = 'block';
    return;
  }
  err.style.display = 'none';
  $('login-view').classList.add('hidden');
  $('app-view').classList.remove('hidden');
  renderAll();
});
$('logout-btn').addEventListener('click', () => {
  $('app-view').classList.add('hidden');
  $('login-view').classList.remove('hidden');
  $('f-pass').value = '';
});

/* ═══ 过滤行 ═══ */
function buildLineChips() {
  const wrap = $('line-chips');
  wrap.textContent = '';
  const mk = (key, name, color) => {
    const b = document.createElement('button');
    b.className = 'chip';
    b.setAttribute('aria-pressed', String(state.line === key));
    const k = document.createElement('span');
    k.className = 'key';
    k.style.borderTopColor = color;
    b.appendChild(k);
    b.appendChild(document.createTextNode(name));
    b.addEventListener('click', () => {
      state.line = state.line === key ? null : key;
      renderAll();
    });
    return b;
  };
  wrap.appendChild(mk(null, '全部', 'transparent'));
  for (const key of Object.keys(LINE_COLOR)) wrap.appendChild(mk(key, LINE_NAME[key], LINE_COLOR[key]));
}

$('range-seg').addEventListener('click', (ev) => {
  const btn = ev.target.closest('button[data-range]');
  if (!btn) return;
  state.range = Number(btn.dataset.range);
  renderAll();
});

/* ═══ 数据切片 ═══ */
function slicePoints() {
  // 返回 [{label, lines: {qr:{total,errors},...}}]，1 天=24 小时点，其余=N 日点
  const points = [];
  if (state.range === 1) {
    const hours = state.line ? [state.line] : Object.keys(VOL);
    for (let h = 0; h < 24; h++) {
      const cell = { label: `${String(h).padStart(2, '0')}:00`, lines: {} };
      for (const line of Object.keys(VOL)) {
        const src = genHourly(line)[h];
        cell.lines[line] = hours.includes(line) ? src : null;
      }
      points.push(cell);
    }
    return points;
  }
  for (let i = 90 - state.range; i < 90; i++) {
    const d = new Date(Date.now() - (89 - i) * DAY_MS);
    const cell = { label: `${d.getMonth() + 1}/${d.getDate()}`, lines: {} };
    for (const line of Object.keys(VOL)) {
      cell.lines[line] = DAILY[line][i];
    }
    points.push(cell);
  }
  return points;
}

/* ═══ 曲线图（多系列；十字线 + 全系列工具提示） ═══ */
function lineChart(wrapId, seriesArr, opts) {
  const wrap = $(wrapId);
  wrap.textContent = '';
  if (!seriesArr.some((s) => s.points.length)) {
    wrap.innerHTML = '<div class="empty"><div class="icon">◌</div>暂无数据<div class="why" id="empty-why"></div></div>';
    return;
  }
  const W = 1000, H = 240, L = 46, R = 18, T = 12, B = 26;
  const iw = W - L - R, ih = H - T - B;
  const n = seriesArr[0].points.length;
  const maxV = Math.max(1, ...seriesArr.flatMap((s) => s.points));
  const yMax = niceMax(maxV);
  const x = (i) => L + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
  const y = (v) => T + ih - (v / yMax) * ih;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', opts.title);

  // 网格 + y 刻度（发丝实线；干净数字）
  for (let g = 0; g <= 4; g++) {
    const v = (yMax / 4) * g;
    const yy = y(v);
    const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    ln.setAttribute('x1', L); ln.setAttribute('x2', W - R);
    ln.setAttribute('y1', yy); ln.setAttribute('y2', yy);
    ln.setAttribute('stroke', 'var(--grid)'); ln.setAttribute('stroke-width', '1');
    svg.appendChild(ln);
    const tx = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    tx.setAttribute('x', L - 8); tx.setAttribute('y', yy + 4);
    tx.setAttribute('text-anchor', 'end');
    tx.setAttribute('fill', 'var(--ink-2)'); tx.setAttribute('font-size', '11');
    tx.setAttribute('style', 'font-variant-numeric:tabular-nums');
    tx.textContent = opts.fmtTick(v);
    svg.appendChild(tx);
  }
  // x 刻度（首/中/尾 + 适度加密）
  const step = Math.max(1, Math.ceil(n / 8));
  for (let i = 0; i < n; i += step) {
    const tx = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    tx.setAttribute('x', x(i)); tx.setAttribute('y', H - 8);
    tx.setAttribute('text-anchor', 'middle');
    tx.setAttribute('fill', 'var(--ink-2)'); tx.setAttribute('font-size', '11');
    tx.textContent = seriesArr[0].labels[i];
    svg.appendChild(tx);
  }

  // 系列 2px 圆头折线 + 末点 ≥8px 环
  for (const s of seriesArr) {
    const d = s.points.map((v, i) => `${i === 0 ? 'M' : 'L'}${x(i)},${y(v)}`).join('');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d); p.setAttribute('fill', 'none');
    p.setAttribute('stroke', s.color); p.setAttribute('stroke-width', '2');
    p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(p);
    const lastI = n - 1;
    const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('cx', x(lastI)); c.setAttribute('cy', y(s.points[lastI]));
    c.setAttribute('r', '4'); c.setAttribute('fill', s.color);
    c.setAttribute('stroke', 'var(--surface-1)'); c.setAttribute('stroke-width', '2');
    svg.appendChild(c);
  }

  // 十字线 + 工具提示（吸附最近 X；一具提示含全部系列）
  const cross = document.createElementNS('http://www.w3.org/2000/svg', 'line');
  cross.setAttribute('y1', T); cross.setAttribute('y2', T + ih);
  cross.setAttribute('stroke', 'var(--axis)'); cross.setAttribute('stroke-width', '1');
  cross.setAttribute('visibility', 'hidden');
  svg.appendChild(cross);
  const hit = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  hit.setAttribute('x', L); hit.setAttribute('y', T);
  hit.setAttribute('width', iw); hit.setAttribute('height', ih);
  hit.setAttribute('fill', 'transparent');
  svg.appendChild(hit);

  const tt = document.createElement('div');
  tt.className = 'tt';
  wrap.appendChild(svg);
  wrap.appendChild(tt);

  hit.addEventListener('pointermove', (ev) => {
    const rect = svg.getBoundingClientRect();
    const px = ((ev.clientX - rect.left) / rect.width) * W;
    const i = Math.max(0, Math.min(n - 1, Math.round(((px - L) / iw) * (n - 1))));
    cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i));
    cross.setAttribute('visibility', 'visible');
    tt.textContent = '';
    const t = document.createElement('div');
    t.className = 't';
    t.textContent = seriesArr[0].labels[i];
    tt.appendChild(t);
    for (const s of seriesArr) {
      const row = document.createElement('div');
      row.className = 'row';
      const k = document.createElement('span'); k.className = 'key'; k.style.borderTopColor = s.color;
      const v = document.createElement('span'); v.className = 'v'; v.textContent = opts.fmtVal(s.points[i]);
      const nm = document.createElement('span'); nm.className = 'n'; nm.textContent = s.name;
      row.appendChild(k); row.appendChild(v); row.appendChild(nm);
      tt.appendChild(row);
    }
    tt.style.display = 'block';
    const wrapRect = wrap.getBoundingClientRect();
    let lx = ev.clientX - wrapRect.left + 14;
    if (lx + tt.offsetWidth > wrapRect.width - 4) lx = ev.clientX - wrapRect.left - tt.offsetWidth - 14;
    tt.style.left = `${lx}px`;
    tt.style.top = `${Math.max(4, ev.clientY - wrapRect.top - 20)}px`;
  });
  hit.addEventListener('pointerleave', () => {
    cross.setAttribute('visibility', 'hidden');
    tt.style.display = 'none';
  });
}

function niceMax(v) {
  const pow = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 5, 10]) {
    if (m * pow >= v) return m * pow;
  }
  return 10 * pow;
}

/* ═══ 档位分布（横向条形，单蓝色系；值在条尾） ═══ */
function distCard() {
  const seg = $('dist-key-seg');
  const body = $('dist-body');
  const line = state.line;
  const spec = line ? DIST[line] : null;
  seg.textContent = '';
  if (!spec) {
    seg.classList.add('hidden');
    const keys = line === 'print_dock' || line === 'scan'
      ? (line === 'print_dock' ? 'beacon 通道无 params（visit/打印/写回不携带档位）' : '识别线第二层前为盲区')
      : '选择单条产品线后展示该线档位键';
    body.innerHTML = `<div class="empty"><div class="icon">◍</div>无档位维度<div class="why">${keys}</div></div>`;
    return;
  }
  const keys = Object.keys(spec);
  if (!distCard.key || !keys.includes(distCard.key)) distCard.key = keys[0];
  seg.classList.remove('hidden');
  for (const k of keys) {
    const b = document.createElement('button');
    b.dataset.range = '';
    b.textContent = k;
    b.setAttribute('aria-pressed', String(k === distCard.key));
    b.addEventListener('click', () => { distCard.key = k; distCard(); });
    seg.appendChild(b);
  }
  const factor = state.range === 90 ? 3 : state.range === 1 ? 0.05 : state.range / 30;
  const rows = spec[distCard.key]
    .map(([label, v]) => ({ label, value: Math.max(1, Math.round(v * factor)) }))
    .sort((a, b) => b.value - a.value);

  body.textContent = '';
  const maxV = rows[0].value;
  for (const r of rows) {
    const row = document.createElement('div');
    row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:3px 0;font-size:12px';
    const lab = document.createElement('span');
    lab.style.cssText = 'flex:none;width:76px;text-align:right;color:var(--ink-2);overflow:hidden;text-overflow:ellipsis';
    lab.textContent = r.label; lab.title = r.label;
    const track = document.createElement('div');
    track.style.cssText = 'flex:1;position:relative;height:16px';
    const bar = document.createElement('div');
    bar.style.cssText = `position:absolute;left:0;top:0;height:16px;width:${(r.value / maxV) * 92}%;background:var(--s1-blue);border-radius:0 4px 4px 0`;
    const val = document.createElement('span');
    val.style.cssText = 'flex:none;min-width:56px;font-variant-numeric:tabular-nums;color:var(--ink-1)';
    val.textContent = fmt(r.value);
    track.appendChild(bar);
    row.appendChild(lab); row.appendChild(track); row.appendChild(val);
    row.addEventListener('pointermove', (ev) => {
      row.title = `${r.label} = ${fmt(r.value)} 件`;
      void ev;
    });
    body.appendChild(row);
  }
}

/* ═══ 活跃主体 ═══ */
function subjectsCard() {
  const body = $('subj-body');
  const line = state.line;
  let rows = line ? (SUBJECTS[line] ?? []) : Object.values(SUBJECTS).flat();
  rows = [...rows].sort((a, b) => b.n - a.n);
  if (line === 'scan') {
    body.innerHTML = '<div class="empty"><div class="icon">◌</div>盲区<div class="why">识别捷径 beacon 为匿名上报（不含 subject_hash），第二层提审前此线不可见</div></div>';
    return;
  }
  if (line === 'print_dock') {
    body.innerHTML = '<div class="empty"><div class="icon">◌</div>该线无主体标识<div class="why">beacon 通道按规范不携带 subject_hash（浏览器通道出现即拒）</div></div>';
    return;
  }
  if (!rows.length) {
    body.innerHTML = '<div class="empty"><div class="icon">◌</div>暂无活跃主体<div class="why">第二层（tk）随下一轮捷径提审启用后开始积累</div></div>';
    return;
  }
  body.textContent = '';
  const tb = document.createElement('table');
  tb.className = 'data';
  const thead = document.createElement('thead');
  thead.innerHTML = '<tr><th>主体类型</th><th>假名哈希（前 16 位）</th><th class="num">事件数</th><th class="num">最近活跃</th></tr>';
  tb.appendChild(thead);
  const tbody = document.createElement('tbody');
  for (const r of rows) {
    const tr = document.createElement('tr');
    const td1 = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = 'badge';
    badge.textContent = r.kind;
    td1.appendChild(badge);
    const td2 = document.createElement('td');
    td2.className = 'mono';
    td2.textContent = r.hash;
    const td3 = document.createElement('td');
    td3.className = 'num';
    td3.textContent = fmt(r.n);
    const td4 = document.createElement('td');
    td4.className = 'num';
    td4.textContent = r.last;
    tr.appendChild(td1); tr.appendChild(td2); tr.appendChild(td3); tr.appendChild(td4);
    tbody.appendChild(tr);
  }
  tb.appendChild(tbody);
  body.appendChild(tb);
}

/* ═══ 瓦片 / 触顶 / 口径 / CSV ═══ */
function tiles(points) {
  const lines = state.line ? [state.line] : Object.keys(VOL);
  let total = 0, errs = 0, today = 0;
  for (const p of points) {
    for (const line of lines) {
      const c = p.lines[line];
      if (c) { total += c.total; errs += c.errors; }
    }
  }
  for (const line of lines) today += DAILY[line][89].total;
  $('t-total').textContent = fmt(total);
  $('t-total-d').textContent = `近 ${state.range} 天 · ${state.line ? LINE_NAME[state.line] : '全部产品线'}`;
  const rate = total ? ((errs / total) * 100).toFixed(1) : '0.0';
  $('t-err').textContent = `${rate}%`;
  const subjN = state.line
    ? (SUBJECTS[state.line]?.length ?? 0)
    : new Set(Object.values(SUBJECTS).flat().map((s) => s.hash)).size;
  $('t-subj').textContent = state.line === 'scan' || state.line === 'print_dock' ? '—' : fmt(subjN);
  $('t-today').textContent = fmt(today);
  $('t-today-d').textContent = '按线日上限收敛存储';

  // 触顶演示：qr 线今日到达上限（原型演示态）
  const hit = lines.includes('qr');
  $('limit-strip').classList.toggle('hidden', !hit);
  if (hit) $('limit-text').textContent = '二维码捷径线今日写入已触顶（10000 / 10000）：超限事件被截断，趋势读数含截断偏差。';
}

function glossary() {
  const wrap = $('glossary-items');
  wrap.textContent = '';
  for (const [dir, text] of GLOSSARY) {
    const it = document.createElement('div');
    it.className = 'item';
    const d = document.createElement('span');
    d.className = `dir ${dir}`;
    d.textContent = dir === 'down' ? '↓' : dir === 'up' ? '↑' : '—';
    const tx = document.createElement('span');
    tx.textContent = text;
    it.appendChild(d); it.appendChild(tx);
    wrap.appendChild(it);
  }
}

function exportCsv(points) {
  const lines = state.line ? [state.line] : Object.keys(VOL);
  const head = 'bucket,' + (state.line ? `${state.line}_total,${state.line}_errors` : lines.map((l) => `${l}_total,${l}_errors`).join(','));
  const rows = points.map((p) => {
    const cells = [p.label];
    for (const line of lines) {
      const c = p.lines[line];
      cells.push(c ? c.total : '', c ? c.errors : '');
    }
    return cells.join(',');
  });
  const blob = new Blob(['﻿' + [head, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `usage_${state.line ?? 'all'}_${state.range}d.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}
$('csv-btn').addEventListener('click', () => exportCsv(slicePoints()));

/* ═══ 总渲染 ═══ */
function renderAll() {
  for (const b of $('range-seg').querySelectorAll('button')) {
    b.setAttribute('aria-pressed', String(Number(b.dataset.range) === state.range));
  }
  buildLineChips();

  const blind = state.line === 'scan';
  document.querySelectorAll('.tiles, .card:not(:last-child)').forEach((el) => {
    el.classList.toggle('hidden', blind);
  });
  $('limit-strip').classList.toggle('hidden', blind);
  if (blind) {
    // 盲区整页空态
    let strip = document.getElementById('blind-strip');
    if (!strip) {
      strip = document.createElement('div');
      strip.id = 'blind-strip';
      strip.className = 'card';
      document.querySelector('.content').prepend(strip);
    }
    strip.innerHTML = '<div class="empty"><div class="icon">◌</div>识别线为盲区<div class="why">识别捷径 beacon 为匿名上报且不含档位/主体，第二层提审前本台不展示该线数据</div></div>';
    return;
  }
  document.getElementById('blind-strip')?.remove();

  const points = slicePoints();
  const labels = points.map((p) => p.label);
  const shown = state.line ? [state.line] : Object.keys(VOL);
  const volSeries = shown.map((line) => ({
    name: LINE_NAME[line], color: LINE_COLOR[line],
    points: points.map((p) => (p.lines[line] ? p.lines[line].total : 0)),
    labels,
  }));
  const errSeries = shown.map((line) => ({
    name: LINE_NAME[line], color: LINE_COLOR[line],
    points: points.map((p) => (p.lines[line] && p.lines[line].total
      ? +((p.lines[line].errors / p.lines[line].total) * 100).toFixed(1) : 0)),
    labels,
  }));

  const bucketWord = state.range === 1 ? '按小时桶（Asia/Shanghai）' : '按日桶（Asia/Shanghai）';
  $('vol-sub').textContent = `近 ${state.range} 天 · ${bucketWord}`;
  $('err-sub').textContent = `已捕获错误 = ok=false（含 deadline、render 非法输入；不含被 kill/OOM）`;
  const legendFor = (el, arr) => {
    const box = $(el);
    box.textContent = '';
    if (arr.length < 2) return; // 单系列不配图例盒（标题已说明）
    for (const s of arr) {
      const it = document.createElement('span');
      it.className = 'item';
      const k = document.createElement('span');
      k.className = 'key';
      k.style.borderTopColor = s.color;
      it.appendChild(k);
      it.appendChild(document.createTextNode(s.name));
      box.appendChild(it);
    }
  };
  legendFor('vol-legend', volSeries);
  legendFor('err-legend', errSeries);

  lineChart('vol-chart', volSeries, {
    title: '请求量', fmtTick: (v) => fmt(Math.round(v)), fmtVal: (v) => fmt(v),
  });
  lineChart('err-chart', errSeries, {
    title: '已捕获错误率', fmtTick: (v) => `${Math.round(v)}%`, fmtVal: (v) => `${v.toFixed ? v.toFixed(1) : v}%`,
  });

  tiles(points);
  distCard();
  subjectsCard();
}

glossary();
buildLineChips();
