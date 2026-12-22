/* 用量管理台原型 · 交互与渲染（无外部依赖；数据为确定性生成的演示数据）
   图表规范：2px 圆头折线 / ≥8px 端点带 2px 表面色环 / 发丝实线网格 /
   十字线吸附 + 单一工具提示列出该 X 全部系列（值为主、名为次）/ 档位分布单蓝色系 /
   亮模式低对比系列色的救济=每张折线图配表格视图切换（+工具提示）
   R1 评审修订：演示场景开关、scan 切片、主体聚合联动、表格救济视图、CSV 修正、
   状态条形状图标、登录页收敛。
   R2 清零复核修订：dist 悬停层样式命中（.chartwrap）、触顶落库口径一致（10000）、
   scan 三态呈现（pre-layer2 整页盲区/normal+limit 有曲线）、造数守恒（主体与档位
   均为切片总量的子集，最大余数法）、刻度严格等距、--btn-bg 全量、SVG currentColor、
   主体聚合键含 subject_kind、空数据守卫、「其余」置底、CSV 演示标识+显式 BOM。 */
'use strict';

/* ── 角色 → 系列色（槽位固定，颜色跟实体；scan 演示线用第 5 槽品红） ── */
const LINE_COLOR = {
  qr: 'var(--s1-blue)',
  wm: 'var(--s2-orange)',
  cmp: 'var(--s3-aqua)',
  print_dock: 'var(--s4-yellow)',
  scan: 'var(--s5-magenta)',
};
const LINE_NAME = { qr: '二维码捷径', wm: '图片水印', cmp: '图片压缩', print_dock: '打印台', scan: '条码识别' };
/* 双通道表述（与 design D2 一致）：qr/wm/cmp=令牌通道；print_dock=浏览器 Origin 通道 beacon；
   scan=识别捷径匿名上报（经令牌通道）：第二层提审前无事件；上线后有请求量/错误率，
   但 params 与主体恒为空（beacon 不携带档位与 subject_hash） */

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

/* ── 日期：统一 Asia/Shanghai 切日（不用浏览器本地时区） ── */
const DAY_MS = 86400000;
const TZ = 'Asia/Shanghai';
const fmtDay = new Intl.DateTimeFormat('zh-CN', { timeZone: TZ, month: '2-digit', day: '2-digit' });
const fmtDayFull = new Intl.DateTimeFormat('zh-CN', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
const fmtWeekday = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short' });

function dayLabel(daysAgo, full) {
  // formatToParts 显式拼接定长字段（不依赖 zh-CN 分隔符输出——跨 locale/精简 ICU 安全）
  const d = new Date(Date.now() - daysAgo * DAY_MS);
  const fmt = full ? fmtDayFull : fmtDay;
  const part = (type) => fmt.formatToParts(d).find((x) => x.type === type)?.value ?? '';
  return full
    ? `${part('year')}-${part('month')}-${part('day')}`
    : `${part('month')}-${part('day')}`;
}
function isWeekendSh(daysAgo) {
  const wd = fmtWeekday.format(new Date(Date.now() - daysAgo * DAY_MS));
  return wd === 'Sat' || wd === 'Sun';
}

/* ── 最大余数法守恒分配（和恒等于 total；供小时/档位/主体拆分共用） ── */
function conserve(total, weights) {
  const sum = weights.reduce((a, b) => a + b, 0);
  const out = weights.map(() => 0);
  if (total <= 0 || sum <= 0) return out;
  const raw = weights.map((w) => (w * total) / sum);
  const base = raw.map((v) => Math.floor(v));
  let rem = total - base.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; k < rem; k++) base[order[k][1]] += 1;
  return base;
}

/* ── 90 天演示数据：周内节律 + 缓增趋势 + 每线错误率（scan=第二层上线后的匿名上报） ── */
const VOL = { qr: [150, 240], wm: [70, 130], cmp: [45, 85], print_dock: [16, 38], scan: [6, 16] };
const ERR_RATE = { qr: 0.041, wm: 0.032, cmp: 0.055, print_dock: 0.018, scan: 0.02 };
const QR_DAILY_LIMIT = 10000; // 演示场景 B：qr 今日触顶（与 lib/config.ts prod 缺省一致）

function genDaily() {
  const out = {};
  for (const line of Object.keys(VOL)) {
    const rnd = mulberry32(line.length * 977 + line.charCodeAt(0) * 31);
    const rows = [];
    for (let i = 0; i < 90; i++) {
      const grow = 1 + (i / 90) * 0.35;
      const weekend = isWeekendSh(89 - i) ? 0.72 : 1;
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

/* 当前上海小时（0–23；formatToParts 取值 + h23 + 兜底正午——R8：部分 ICU 的 hour12:false 按 h24 会在午夜返 24） */
function currentHour() {
  const parts = new Intl.DateTimeFormat('zh-CN', { timeZone: TZ, hour: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const h = Number(parts.find((x) => x.type === 'hour')?.value);
  return Number.isFinite(h) ? h % 24 : 12;
}

/* 当日全天语义量（limit+qr=已落库上限 10000；其余为演示日量） */
function todayFull(line) {
  if (state.demo === 'limit' && line === 'qr') {
    return { total: QR_DAILY_LIMIT, errors: Math.round(QR_DAILY_LIMIT * ERR_RATE.qr) };
  }
  return { ...DAILY[line][89] };
}

/* qr 触顶停写小时：严格早于当前小时（h≥1 时 capH=floor(h*0.75)<h）——
   保证「近 1 天」窗口内至少含 1 个零流量桶，断崖在 01:00–23:59 全时段可见
   （00 时仅存 00:00 单桶，无窗口展示断崖——物理限制，R10 注释修正）；
   dayDistribution 与 subjectsForRange 共用同一取值 */
function qrCapHour() {
  const h = currentHour();
  return h >= 1 ? Math.min(17, Math.floor(h * 0.75)) : 0;
}

/* 当日 24 小时分布（错误独立微扰守恒+钳制回补；limit+qr 权重截至停写小时——
   当日全部落库发生在停写前时段，触顶断崖在「近 1 天」视图 01:00–23:59 可见） */
function dayDistribution(line) {
  const full = todayFull(line);
  const capH = state.demo === 'limit' && line === 'qr' ? qrCapHour() : 23;
  const nameSeed = [...line].reduce((s, c) => s * 31 + c.charCodeAt(0), 7) >>> 0;
  const rnd = mulberry32(nameSeed);
  const rndE = mulberry32(nameSeed ^ 0x9e3779b9);
  const w = Array.from({ length: 24 }, (_, h) => (h <= capH ? Math.exp(-(((h - Math.min(14, capH)) ** 2) / 40)) + rnd() * 0.12 : 0));
  const we = w.map((x) => x * (0.75 + rndE() * 0.5));
  const totals = conserve(full.total, w);
  const errors = conserve(full.errors, we).map((e, h) => Math.min(e, totals[h]));
  let diff = full.errors - errors.reduce((a, b) => a + b, 0);
  for (let k = 0; diff > 0 && k < 96; k++) {
    const h = k % 24;
    if (errors[h] < totals[h]) {
      errors[h] += 1;
      diff -= 1;
    }
  }
  return { totals, errors };
}

/* 今日截至当前小时的已落库量——瓦片/主体/多日当日桶与 1 天切片同源（sum(0..nowH)===todayRow 恒成立） */
function todayRow(line) {
  if (state.demo === 'pre-layer2' && line === 'scan') return { total: 0, errors: 0 }; // 第二层前无事件
  const { totals, errors } = dayDistribution(line);
  const cut = currentHour();
  let t = 0;
  let e = 0;
  for (let h = 0; h <= cut; h++) {
    t += totals[h];
    e += errors[h];
  }
  return { total: t, errors: e };
}

/* 1 天视图小时序列（全 24 桶；slicePoints 负责截断至当前小时） */
function genHourly(line) {
  const { totals, errors } = dayDistribution(line);
  return totals.map((t, h) => ({ total: t, errors: errors[h] }));
}

/* ── 档位分布形状（真实档位值；计数=切片该线总量×形状占比，最大余数守恒；
   cmp.edge 为连续整数域：Top-5 + 「其余」归并，排序恒置底） ── */
const DIST_SHAPE = {
  qr: {
    type: [['qr', 0.611], ['code128', 0.294], ['ean13', 0.095]],
    size: [['400', 0.52], ['300', 0.365], ['500', 0.115]],
    ec: [['M', 0.446], ['Q', 0.279], ['H', 0.184], ['L', 0.091]],
  },
  wm: {
    type: [['text', 0.693], ['qr', 0.307]],
    pos: [['bc', 0.28], ['bl', 0.204], ['br', 0.162], ['cc', 0.121], ['tl', 0.076], ['tr', 0.06], ['tc', 0.048], ['cl', 0.029], ['cr', 0.02]],
    size: [['m', 0.605], ['l', 0.268], ['s', 0.127]],
    color: [['black', 0.65], ['white', 0.239], ['red', 0.078], ['yellow', 0.033]],
    opacity: [['70', 0.556], ['50', 0.262], ['100', 0.133], ['30', 0.049]],
  },
  cmp: {
    fmt: [['keep', 0.716], ['jpg', 0.284]],
    q: [['85', 0.598], ['75', 0.285], ['60', 0.117]],
    edge: [['keep', 0.453], ['800', 0.163], ['400', 0.15], ['300', 0.112], ['100', 0.058], ['其余', 0.064]],
  },
};

/* ── 活跃主体（假名哈希演示值；n 由切片该线总量×主体覆盖率守恒拆分，恒为事件子集；
   back=最近活跃距今天数【固定配置，不随 range 变化——满足 MAX(ts) 单调性】，
   back<range 才可见（窗口外主体隐去）） ── */
const SUBJECTS_BASE = {
  qr: {
    coverage: 0.72,
    rows: [
      { kind: 'tenant_key', hash: '3f9a1c47e2b08d55', w: 0.52, back: 0 },
      { kind: 'tenant_key', hash: 'a84d02f6be91cc30', w: 0.33, back: 0 },
      { kind: 'tenant_key', hash: 'c07b93da41f65e12', w: 0.15, back: 4 },
    ],
  },
  wm: {
    coverage: 0.55,
    rows: [
      { kind: 'tenant_key', hash: 'a84d02f6be91cc30', w: 0.64, back: 0 },
      { kind: 'tenant_key', hash: '5e21d8c0a9f74b66', w: 0.36, back: 6 },
    ],
  },
  cmp: {
    coverage: 0.62,
    rows: [
      { kind: 'tenant_key', hash: 'c07b93da41f65e12', w: 0.67, back: 0 },
      { kind: 'tenant_key', hash: '9b64e07f13d2ac58', w: 0.33, back: 12 },
    ],
  },
};

/* 主体「最近活跃」时刻：今日活跃主体按当前上海时刻向下钳制并互相错开
   （capHour：触顶线今日主体不得晚于停写时刻——R8） */
function lastStamp(back, seq, capHour = null) {
  if (!Number.isFinite(back)) return `${dayLabel(0, true)} --:--`; // 防御守卫（不该到达）
  if (back > 0) {
    return `${dayLabel(back, true)} 0${1 + (back % 8)}:${String((back * 17 + seq * 7) % 60).padStart(2, '0')}`;
  }
  const parts = new Intl.DateTimeFormat('zh-CN', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  const num = (type) => Number(parts.find((x) => x.type === type)?.value);
  let hh = Number.isFinite(num('hour')) ? num('hour') % 24 : 12;
  const mm = Number.isFinite(num('minute')) ? num('minute') : 0;
  if (capHour !== null && hh > capHour) hh = capHour;
  const total = hh * 60 + mm - (seq * 17 + 9); // 向下钳制 + 主体间错开
  const h = Math.floor(Math.max(0, total) / 60);
  const m = Math.max(0, total) % 60;
  return `${dayLabel(0, true)} ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function subjectsForRange() {
  // 按日拆分再累加：每个主体只在「back ≤ daysAgo」的日子分摊当日带 tk 事件
  // （窗口扩大只累加更多日子 → 任一主体 n 单调不减；停用主体不分摊启用前流量）
  // 上游剔除零事件主体：瓦片计数、主体表行数、合并产品线列三者同源一致
  if (state.demo === 'pre-layer2') return {};
  const out = {};
  for (const [line, spec] of Object.entries(SUBJECTS_BASE)) {
    const cap = state.demo === 'limit' && line === 'qr' ? qrCapHour() : null;
    const acc = new Map(); // hash -> {kind, hash, n, lastBack}
    for (let daysAgo = state.range - 1; daysAgo >= 0; daysAgo--) {
      const daily = daysAgo === 0 ? todayRow(line) : DAILY[line][89 - daysAgo];
      const visible = spec.rows.filter((r) => r.back <= daysAgo);
      if (!visible.length || daily.total <= 0) continue;
      const pool = Math.round(daily.total * spec.coverage);
      const ns = conserve(pool, visible.map((r) => r.w));
      visible.forEach((r, i) => {
        const cur = acc.get(r.hash) ?? { kind: r.kind, hash: r.hash, n: 0, lastBack: Infinity };
        cur.n += ns[i];
        // 仅实际分摊到事件的日期才推进最近活跃（R9：凌晨极低流量 conserve 产出 0 的主体不推进）
        if (ns[i] > 0 && daysAgo < cur.lastBack) cur.lastBack = daysAgo;
        acc.set(r.hash, cur);
      });
    }
    const rows = [...acc.values()]
      .filter((r) => r.n > 0) // 先滤零分摊（R10：lastBack=Infinity 传入 lastStamp 会抛 RangeError 整页崩）
      .map((r) => ({ kind: r.kind, hash: r.hash, n: r.n, last: lastStamp(r.lastBack, r.hash.charCodeAt(0) % 5, cap) }));
    if (rows.length) out[line] = rows;
  }
  return out;
}

/* 偏差口径（与 tasks 3.3 清单一致；方向经 R1 评审校正；R4：徽章区分计数/错误率两类指标） */
const GLOSSARY = [
  ['down', '计数：24h 边缘缓存吞掉同参数重复渲染——偏保守'],
  ['note', 'tk 台阶：第二层上线时主体（tk）覆盖出现台阶——旧包无 tk、新包有 tk'],
  ['up', '计数：重试残余重复——5s 预算内重试成功可能重复计数'],
  ['note', 'schema 漂移剥离：越界键值剥离后入库，分布不含非法档位'],
  ['down', '计数：广告拦截可能拦掉打印台 beacon（少记）'],
  ['up', '错误率：deadline 误记经补发自愈（残余窗口：补发共享函数超时，越晚完成越可能未自愈）'],
  ['up', '错误率：render 类含用户输入非法，错误占比天然偏高'],
  ['down', '计数与错误率：被 kill 与 OOM 不可观测（口径不含）'],
  ['down', '计数：冷启动丢失——Neon 5 分钟挂起，低峰丢失率更高'],
  ['up', '计数：伪造与平台重试——公开端点可被灌入（按线日上限收敛）'],
  ['down', '计数：按线日上限触顶截断——超限事件不落库（少记）'],
  ['note', '识别线（条码识别）第二层提审前为盲区'],
];

/* ── 状态 ── */
const state = { range: 7, line: null, demo: 'normal' };
const chartMode = { vol: 'chart', err: 'chart' };
const subjCard = { lastRows: [] };
const $ = (id) => document.getElementById(id);
const fmt = (n) => n.toLocaleString('zh-CN');

/* DOM 助手：全部动态文案走 textContent（杜绝 innerHTML 拼接注入面） */
function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}
function emptyState(icon, title, why) {
  const box = el('div', 'empty');
  box.appendChild(el('div', 'icon', icon));
  box.appendChild(el('div', '', title));
  if (why) box.appendChild(el('div', 'why', why));
  return box;
}

/* ═══ 登录（原型：非空用户名+任意密码进入；密码=error 演示失败态，连错 3 次演示锁定） ═══ */
let loginFails = 0;
let locked = false;
$('login-form').addEventListener('submit', (ev) => {
  ev.preventDefault();
  if (locked) return;
  const user = $('f-user').value.trim();
  const pass = $('f-pass').value;
  const err = $('login-err');
  const show = (msg) => {
    err.textContent = '';
    err.appendChild(el('span', 'err-icon', '✕'));
    err.appendChild(el('span', '', msg));
    err.style.display = 'flex';
  };
  if (!user) return show('请输入用户名。');
  if (pass === 'error') {
    loginFails += 1;
    if (loginFails >= 3) {
      locked = true;
      $('login-btn').disabled = true;
      show('失败次数过多，已临时锁定（演示态：5 秒后自动解锁；生产为 10 分钟/30 分钟冷却）。');
      setTimeout(() => {
        locked = false;
        loginFails = 0;
        $('login-btn').disabled = false;
        err.style.display = 'none';
      }, 5000);
      return;
    }
    return show(`用户名或密码不正确（再错 ${3 - loginFails} 次将演示锁定）。`);
  }
  if (!pass) return show('请输入密码。');
  err.style.display = 'none';
  loginFails = 0; // 登录成功清零连续失败计数
  $('login-view').classList.add('hidden');
  $('app-view').classList.remove('hidden');
  $('who-name').textContent = user; // 顶栏随登录输入，不硬编码
  renderAll();
});
$('logout-btn').addEventListener('click', () => {
  $('app-view').classList.add('hidden');
  $('login-view').classList.remove('hidden');
  $('f-pass').value = '';
  loginFails = 0; // 退出清零连续失败计数（跨会话不残留）
  distCard.key = null; // 档位键跨会话不残留
  $('who-name').textContent = '—';
  // 会话状态复位：从 pre-layer2+scan 登出再登录不得沿用上一会话过滤与盲区视图
  state.range = 7;
  state.line = null;
  state.demo = 'normal';
  chartMode.vol = 'chart';
  chartMode.err = 'chart';
  for (const b of $('range-seg').querySelectorAll('button')) b.setAttribute('aria-pressed', String(Number(b.dataset.range) === 7));
  for (const b of $('demo-seg').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.demo === 'normal'));
  for (const b of document.querySelectorAll('[data-viewtoggle]')) {
    for (const btn of b.querySelectorAll('button[data-view]')) btn.setAttribute('aria-pressed', String(btn.dataset.view === 'chart'));
  }
  syncLineChips();
  $('blind-strip').classList.add('hidden');
  document.querySelectorAll('.data-card').forEach((c) => c.classList.remove('hidden'));
  // 清空上一会话渲染残留：容器 + 瓦片/文案/图例全部复位（未登录态不含任何聚合数值）
  for (const id of ['vol-chart', 'err-chart', 'dist-body', 'subj-body', 'dist-key-seg']) $(id).textContent = '';
  for (const id of ['t-total', 't-err', 't-subj', 't-today']) $(id).textContent = '—';
  for (const id of ['t-total-d', 't-today-d']) $(id).textContent = '';
  for (const id of ['vol-sub', 'err-sub', 'limit-text', 'vol-legend', 'err-legend']) $(id).textContent = '';
  $('limit-strip').classList.add('hidden');
  distCard.lastRows = [];
  subjCard.lastRows = [];
  $('subj-csv-btn').classList.add('hidden');
  $('demo-hint').textContent = '';
  $('demo-hint').classList.add('hidden');
});

/* ═══ 演示场景开关 ═══ */
$('demo-seg').addEventListener('click', (ev) => {
  const btn = ev.target.closest('button[data-demo]');
  if (!btn || btn.dataset.demo === state.demo) return;
  state.demo = btn.dataset.demo;
  for (const b of $('demo-seg').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === btn));
  renderAll(); // demo-hint 显隐由 renderAll 单点派生（R11：点击监听内直写会与过滤切换/登出失步）
});

/* ═══ 过滤行（按钮一次性构建，切换只更新 aria-pressed——保持键盘焦点） ═══ */
function buildLineChips() {
  const wrap = $('line-chips');
  wrap.textContent = '';
  const mk = (key, name, color, withKey) => {
    const b = el('button', 'chip');
    b.dataset.line = key ?? '__all__';
    b.setAttribute('aria-pressed', String(state.line === key));
    if (withKey) {
      const k = el('span', 'key');
      k.style.borderTopColor = color;
      b.appendChild(k);
    }
    b.appendChild(document.createTextNode(name));
    b.addEventListener('click', () => {
      state.line = state.line === key ? null : key;
      syncLineChips();
      renderAll();
    });
    wrap.appendChild(b);
  };
  mk(null, '全部', '', false);
  for (const key of Object.keys(LINE_COLOR)) mk(key, LINE_NAME[key], LINE_COLOR[key], true);
}

function syncLineChips() {
  for (const b of $('line-chips').querySelectorAll('button')) {
    b.setAttribute('aria-pressed', String((b.dataset.line ?? '__all__') === (state.line ?? '__all__')));
  }
}

$('range-seg').addEventListener('click', (ev) => {
  const btn = ev.target.closest('button[data-range]');
  if (!btn || Number(btn.dataset.range) === state.range) return;
  state.range = Number(btn.dataset.range);
  for (const b of $('range-seg').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === btn));
  renderAll();
});

/* ═══ 数据切片 ═══ */
/* pre-layer2 场景下 scan 无事件：数据层统一剔除（全部视图/瓦片/曲线/导出与单选盲区口径一致） */
function activeLines() {
  const all = Object.keys(VOL);
  return state.demo === 'pre-layer2' ? all.filter((l) => l !== 'scan') : all;
}

function slicePoints() {
  const points = [];
  if (state.range === 1) {
    const lines = activeLines();
    const hourly = {};
    for (const line of lines) hourly[line] = genHourly(line);
    // 截断至当前上海小时（真实 ingest 只会有已发生时段；00 时起步最少 1 桶，上限 24）
    const nowH = currentHour();
    const hours = Math.min(24, Math.max(1, nowH + 1));
    for (let h = 0; h < hours; h++) {
      const cell = { label: `${String(h).padStart(2, '0')}:00`, full: `${dayLabel(0, true)} ${String(h).padStart(2, '0')}:00`, lines: {} };
      for (const line of lines) cell.lines[line] = hourly[line][h];
      points.push(cell);
    }
    return points;
  }
  for (let i = 90 - state.range; i < 90; i++) {
    const cell = { label: dayLabel(89 - i), full: dayLabel(89 - i, true), lines: {} };
    for (const line of activeLines()) {
      cell.lines[line] = i === 89 ? todayRow(line) : DAILY[line][i];
    }
    points.push(cell);
  }
  return points;
}

/* ═══ 折线图（多系列；十字线 + 全系列工具提示 + 表格救济视图；刻度严格等距） ═══ */
function renderSeriesCard(wrapId, seriesArr, opts) {
  const wrap = $(wrapId);
  wrap.textContent = '';
  if (!seriesArr.length || !seriesArr[0].points.length || seriesArr.every((s) => s.points.every((v) => v === null))) {
    // 空数据守卫先于图表/表格两分支（含全 null 零流量切片——否则画出空白坐标网）
    wrap.appendChild(emptyState('◌', '暂无数据', ''));
    return;
  }
  if (chartMode[opts.mode] === 'table') {
    wrap.appendChild(seriesTable(seriesArr, opts));
    return;
  }
  const W = 1000, H = 240, L = 60, R = 18, T = 12, B = 26;
  const iw = W - L - R, ih = H - T - B;
  const n = seriesArr[0].points.length;
  const maxV = Math.max(1, ...seriesArr.flatMap((s) => s.points).filter((v) => v !== null));
  const yMax = niceMax(maxV);
  // 等距刻度：lead∈{1,2,5}（niceMax 后 lead===10 数学上不可达）。
  // 百分比轴：lead 1/5 → 5 等分（步长整数或 0.2），lead 2 → 4 等分（0.5）；
  // 计数轴：yMax≤5 直接 1 次/格（整数步长），杜绝小数次数刻度。
  const lead = yMax / 10 ** Math.floor(Math.log10(yMax));
  const divisions = opts.percent
    ? (lead === 1 || lead === 5 ? 5 : 4)
    : (yMax <= 5 ? yMax : lead === 1 || lead === 5 ? 5 : 4);
  const step = yMax / divisions;
  const dec = step < 0.25 ? 2 : step < 1 ? 1 : 0;
  const x = (i) => L + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
  const y = (v) => T + ih - (v / yMax) * ih;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', opts.title);

  const tickText = (v) => (opts.percent ? `${v.toFixed(dec)}%` : fmt(+v.toFixed(dec)));
  for (let g = 0; g <= divisions; g++) {
    const v = step * g;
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
    tx.textContent = tickText(v);
    svg.appendChild(tx);
  }
  // x 刻度：均匀抽样 + 显式尾刻度（防重叠时尾刻度优先）
  const step2 = Math.max(1, Math.ceil((n - 1) / 8));
  const tickIdx = [];
  for (let i = 0; i < n; i += step2) tickIdx.push(i);
  if (tickIdx[tickIdx.length - 1] !== n - 1) {
    if (n - 1 - tickIdx[tickIdx.length - 1] < step2 / 2) tickIdx.pop();
    tickIdx.push(n - 1);
  }
  for (const i of tickIdx) {
    const tx = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    tx.setAttribute('x', x(i)); tx.setAttribute('y', H - 8);
    tx.setAttribute('text-anchor', n > 1 && i === n - 1 ? 'end' : 'middle'); // 单桶时中锚（end 会左偏）
    tx.setAttribute('fill', 'var(--ink-2)'); tx.setAttribute('font-size', '11');
    tx.setAttribute('style', 'font-variant-numeric:tabular-nums');
    tx.textContent = seriesArr[0].labels[i];
    svg.appendChild(tx);
  }

  for (const s of seriesArr) {
    // null（零流量桶）处断线：连续非 null 段各自成 path；孤立单点只画圆点（裸 M 不渲染像素）
    const segs = [];
    let cur = [];
    s.points.forEach((v, i) => {
      if (v === null) {
        if (cur.length) segs.push(cur);
        cur = [];
      } else cur.push([i, v]);
    });
    if (cur.length) segs.push(cur);
    const dotted = new Set(); // 孤立点/端点去重
    for (const seg of segs) {
      if (seg.length === 1) {
        const [i, v] = seg[0];
        const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('cx', x(i)); c.setAttribute('cy', y(v));
        c.setAttribute('r', '5'); c.setAttribute('fill', s.color);
        c.setAttribute('stroke', 'var(--surface-1)'); c.setAttribute('stroke-width', '2');
        svg.appendChild(c);
        dotted.add(i);
        continue;
      }
      const d = seg.map(([i, v], j) => `${j === 0 ? 'M' : 'L'}${x(i)},${y(v)}`).join('');
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d); p.setAttribute('fill', 'none');
      p.setAttribute('stroke', s.color); p.setAttribute('stroke-width', '2');
      p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(p);
    }
    // 端点标记落在最后一个非 null 点（与孤立点去重）
    let lastIdx = -1;
    for (let i = n - 1; i >= 0; i--) if (s.points[i] !== null) { lastIdx = i; break; }
    if (lastIdx >= 0 && !dotted.has(lastIdx)) {
      const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      c.setAttribute('cx', x(lastIdx)); c.setAttribute('cy', y(s.points[lastIdx]));
      c.setAttribute('r', '5'); c.setAttribute('fill', s.color);
      c.setAttribute('stroke', 'var(--surface-1)'); c.setAttribute('stroke-width', '2');
      svg.appendChild(c);
    }
  }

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

  const tt = el('div', 'tt');
  wrap.appendChild(svg);
  wrap.appendChild(tt);

  hit.addEventListener('pointermove', (ev) => {
    const rect = svg.getBoundingClientRect();
    const px = ((ev.clientX - rect.left) / rect.width) * W;
    const i = Math.max(0, Math.min(n - 1, Math.round(((px - L) / iw) * (n - 1))));
    cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i));
    cross.setAttribute('visibility', 'visible');
    tt.textContent = '';
    tt.appendChild(el('div', 't', seriesArr[0].fulls[i]));
    for (const s of seriesArr) {
      const row = el('div', 'row');
      const k = el('span', 'key');
      k.style.borderTopColor = s.color;
      const v = el('span', 'v', s.points[i] === null ? '—' : opts.fmtVal(s.points[i]));
      const nm = el('span', 'n', s.name);
      row.appendChild(k); row.appendChild(v); row.appendChild(nm);
      tt.appendChild(row);
    }
    tt.style.display = 'block';
    tt.style.left = '0px'; // 先复位再测宽：避免上一帧位置影响 offsetWidth 折行误判
    const wrapRect = wrap.getBoundingClientRect();
    let lx = ev.clientX - wrapRect.left + 14;
    if (lx + tt.offsetWidth > wrapRect.width - 4) lx = ev.clientX - wrapRect.left - tt.offsetWidth - 14;
    let ly = ev.clientY - wrapRect.top - 20;
    ly = Math.max(4, Math.min(ly, wrapRect.height - tt.offsetHeight - 4));
    tt.style.left = `${Math.max(4, lx)}px`;
    tt.style.top = `${ly}px`;
  });
  hit.addEventListener('pointerleave', () => {
    cross.setAttribute('visibility', 'hidden');
    tt.style.display = 'none';
  });
}

/* 表格救济视图（亮模式低对比系列色的可达通道；同为 CSV 的屏上对应物） */
function seriesTable(seriesArr, opts) {
  const tb = el('table', 'data');
  const thead = el('thead');
  thead.style.position = 'sticky';
  thead.style.top = '0';
  thead.style.background = 'var(--surface-1)';
  const head = el('tr');
  const th0 = el('th', '', '时间桶');
  th0.style.fontVariantNumeric = 'tabular-nums';
  head.appendChild(th0);
  for (const s of seriesArr) head.appendChild(el('th', 'num', s.name));
  thead.appendChild(head);
  tb.appendChild(thead);
  const body = el('tbody');
  for (let i = 0; i < seriesArr[0].points.length; i++) {
    const tr = el('tr');
    const td0 = el('td', '', seriesArr[0].fulls[i]);
    td0.style.fontVariantNumeric = 'tabular-nums';
    tr.appendChild(td0);
    for (const s of seriesArr) tr.appendChild(el('td', 'num', s.points[i] === null ? '—' : opts.fmtVal(s.points[i])));
    body.appendChild(tr);
  }
  tb.appendChild(body);
  const box = el('div');
  box.style.maxHeight = '260px';
  box.style.overflow = 'auto';
  box.appendChild(tb);
  return box;
}

function niceMax(v) {
  const pow = 10 ** Math.floor(Math.log10(v));
  for (const m of [1, 2, 5, 10]) if (m * pow >= v) return m * pow;
  return 10 * pow;
}

/* ═══ 档位分布（横向条形，单蓝色系；计数=切片总量×占比守恒拆分；逐条 .tt 悬停层；「其余」置底） ═══ */
function distCard() {
  const seg = $('dist-key-seg');
  const body = $('dist-body');
  const line = state.line;
  const spec = line ? DIST_SHAPE[line] : null;
  const exportBtn = $('dist-csv-btn');
  if (!spec) {
    // 全部视图：各线档位键不同不能合并展示（并非「无档位」）；print_dock/scan 为真无档位
    seg.textContent = '';
    seg.classList.add('hidden');
    exportBtn.classList.add('hidden');
    distCard.lastRows = [];
    const empty = line === 'print_dock'
      ? emptyState('◍', '无档位维度', '浏览器 Origin 通道 beacon 不携带 params（访问/预览/套打/写回均无档位维度）')
      : line === 'scan'
        ? emptyState('◍', '无档位维度', '识别捷径上报匿名且不携带 params——本卡恒为空')
        : emptyState('◍', '请选择单条产品线', 'qr / wm / cmp 各有独立的 params 白名单键集，跨线不合并展示');
    body.textContent = '';
    body.appendChild(empty);
    return;
  }
  const points0 = slicePoints();
  const lineTotal0 = points0.reduce((s, p) => s + (p.lines[line]?.total ?? 0), 0);
  if (lineTotal0 <= 0) {
    // 零流量切片：键切换器与空态一起隐藏（点了无差异的控件不该出现，R11）
    seg.classList.add('hidden');
    exportBtn.classList.add('hidden');
    distCard.lastRows = [];
    body.textContent = '';
    body.appendChild(emptyState('◌', '当前切片无事件', ''));
    return;
  }
  seg.classList.remove('hidden');
  exportBtn.classList.remove('hidden');
  const keys = Object.keys(spec);
  if (!distCard.key || !keys.includes(distCard.key)) distCard.key = keys[0];
  // 键集（含顺序）不变就不重建（就地更新 aria-pressed，保住键盘焦点）
  const existing = [...seg.querySelectorAll('button[data-key]')];
  const sameKeys = existing.length === keys.length && keys.every((k, i) => existing[i].dataset.key === k);
  if (!sameKeys) {
    seg.textContent = '';
    for (const k of keys) {
      const b = el('button', '', k);
      b.dataset.key = k;
      b.addEventListener('click', () => { distCard.key = k; distCard(); });
      seg.appendChild(b);
    }
  }
  for (const b of seg.querySelectorAll('button[data-key]')) {
    b.setAttribute('aria-pressed', String(b.dataset.key === distCard.key));
  }
  const points = slicePoints();
  const lineTotal = points.reduce((s, p) => s + (p.lines[line]?.total ?? 0), 0);
  body.textContent = '';
  body.style.position = 'relative';
  // 零流量空态已由前置守卫处理（lineTotal0 ≤ 0 时本函数早已返回）
  const shares = spec[distCard.key];
  const counts = conserve(lineTotal, shares.map(([, s]) => s));
  const rows = shares
    .map(([label], i) => ({ label, value: counts[i] }))
    .sort((a, b) => (a.label === '其余' ? 1 : b.label === '其余' ? -1 : b.value - a.value)); // 「其余」恒置底
  distCard.lastRows = rows; // CSV 导出的数据源（不经 DOM 反解析）

  const maxV = Math.max(1, ...rows.map((r) => r.value)); // 全行取最大：「其余」置底后 rows[0] 未必最大
  const tt = el('div', 'tt');
  for (const r of rows) {
    const row = el('div', 'dist-row');
    row.style.cssText = 'display:flex;align-items:center;gap:10px;padding:3px 0;font-size:12px';
    const lab = el('span', '', r.label);
    lab.style.cssText = 'flex:none;width:76px;text-align:right;color:var(--ink-2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
    row.appendChild(lab);
    const track = el('div', '');
    track.style.cssText = 'flex:1;position:relative;height:16px';
    const bar = el('div', '');
    bar.style.cssText = `position:absolute;left:0;top:0;height:16px;width:${(r.value / maxV) * 92}%;background:var(--s1-blue);border-radius:0 4px 4px 0`;
    track.appendChild(bar);
    const val = el('span', '', `${fmt(r.value)} 次`);
    val.style.cssText = 'flex:none;min-width:72px;font-variant-numeric:tabular-nums;text-align:right';
    row.appendChild(track);
    row.appendChild(val);
    const share = ((r.value / lineTotal) * 100).toFixed(1);
    const show = (ev) => {
      tt.textContent = '';
      tt.appendChild(el('div', 't', `${distCard.key} = ${r.label}`));
      const row2 = el('div', 'row');
      const k = el('span', 'key');
      k.style.borderTopColor = 'var(--s1-blue)';
      row2.appendChild(k);
      row2.appendChild(el('span', 'v', `${fmt(r.value)} 次`));
      row2.appendChild(el('span', 'n', `占比 ${share}%`));
      tt.appendChild(row2);
      tt.style.display = 'block';
      tt.style.left = '0px'; // 先复位再测宽
      const wrapRect = body.getBoundingClientRect();
      let lx = ev.clientX - wrapRect.left + 14;
      if (lx + tt.offsetWidth > wrapRect.width - 4) lx = ev.clientX - wrapRect.left - tt.offsetWidth - 14;
      tt.style.left = `${Math.max(4, lx)}px`;
      tt.style.top = `${Math.max(0, Math.min(ev.clientY - wrapRect.top - 26, wrapRect.height - tt.offsetHeight))}px`;
      bar.style.filter = 'brightness(1.12)';
    };
    const hide = () => {
      tt.style.display = 'none';
      bar.style.filter = '';
    };
    row.addEventListener('pointermove', show);
    row.addEventListener('pointerleave', hide);
    body.appendChild(row);
  }
  body.appendChild(tt);
}

/* ═══ 活跃主体（聚合键=subject_kind:hash；全部视图合并产品线列；随范围守恒联动） ═══ */
function subjectsCard() {
  const body = $('subj-body');
  const line = state.line;
  const subjBtn = $('subj-csv-btn');
  const empty = (title, why) => {
    // 空态统一清导出数据源并隐藏按钮（R8：防导出上一视图主体数据）
    subjCard.lastRows = [];
    subjBtn.classList.add('hidden');
    body.textContent = '';
    body.appendChild(emptyState('◌', title, why));
  };
  if (line === 'scan') {
    empty('该线无主体维度', '识别捷径上报匿名（beacon 不携带 subject_hash）——任何阶段均无主体');
    return;
  }
  if (line === 'print_dock') {
    empty('该线无主体标识', '浏览器 Origin 通道 beacon 按规范不携带 subject_hash（出现即拒）');
    return;
  }
  const data = subjectsForRange();
  const rows = line
    ? (data[line] ?? [])
    : Object.entries(data).flatMap(([ln, rs]) => rs.map((r) => ({ ...r, line: ln })));
  const merged = new Map();
  for (const r of rows) {
    const key = `${r.kind}:${r.hash}`; // spec：按 subject_kind 分口径，不混列
    const prev = merged.get(key);
    if (prev) {
      prev.n += r.n;
      if (!prev.lines.includes(r.line)) prev.lines.push(r.line);
      if (r.last > prev.last) prev.last = r.last;
    } else {
      merged.set(key, { ...r, lines: [r.line ?? line] });
    }
  }
  const list = [...merged.values()].filter((r) => r.n > 0).sort((a, b) => b.n - a.n); // 零事件主体不入表

  if (!list.length) {
    empty('暂无活跃主体', state.demo === 'pre-layer2'
      ? '第二层（tk）提审上线前无主体上报——此即上线初期默认视图'
      : '当前时间范围内无活跃主体');
    return;
  }
  subjBtn.classList.remove('hidden');
  subjCard.lastRows = list.map((r) => ({
    kind: r.kind, hash: r.hash,
    lines: r.lines.map((ln) => LINE_NAME[ln]).join('、'),
    n: r.n, last: r.last,
  }));
  body.textContent = '';
  // spec：按 subject_kind 分列、不混列——每种主体类型独立小节
  const byKind = new Map();
  for (const r of list) {
    if (!byKind.has(r.kind)) byKind.set(r.kind, []);
    byKind.get(r.kind).push(r);
  }
  for (const [kind, rows] of byKind) {
    const section = el('div', 'subj-section');
    const head0 = el('div', 'subj-kind');
    head0.appendChild(el('span', 'badge', kind));
    section.appendChild(head0);
    const scroll = el('div', '');
    scroll.style.overflowX = 'auto';
    const tb = el('table', 'data');
    const thead = el('thead');
    const head = el('tr');
    head.appendChild(el('th', '', '假名哈希（前 16 位）'));
    head.appendChild(el('th', '', '产品线'));
    head.appendChild(el('th', 'num', `事件数（近 ${state.range} 天）`));
    head.appendChild(el('th', 'num', '最近活跃'));
    thead.appendChild(head);
    tb.appendChild(thead);
    const tbody = el('tbody');
    for (const r of rows) {
      const tr = el('tr');
      tr.appendChild(el('td', 'mono', r.hash));
      tr.appendChild(el('td', '', r.lines.map((ln) => LINE_NAME[ln]).join('、')));
      tr.appendChild(el('td', 'num', fmt(r.n)));
      tr.appendChild(el('td', 'num', r.last));
      tbody.appendChild(tr);
    }
    tb.appendChild(tbody);
    scroll.appendChild(tb);
    section.appendChild(scroll);
    body.appendChild(section);
  }
}

/* ═══ 瓦片 / 触顶 / 口径 / CSV ═══ */
function tiles(points) {
  const lines = state.line ? [state.line] : activeLines();
  let total = 0, errs = 0;
  for (const p of points) {
    for (const line of lines) {
      const c = p.lines[line];
      if (c) { total += c.total; errs += c.errors; }
    }
  }
  const todayTotal = lines.reduce((s, line) => s + todayRow(line).total, 0);
  $('t-total').textContent = fmt(total);
  $('t-total-d').textContent = `近 ${state.range} 天 · ${state.line ? LINE_NAME[state.line] : '全部产品线'}`;
  const rate = total ? ((errs / total) * 100).toFixed(1) : '0.0';
  $('t-err').textContent = total ? `${rate}%` : '—'; // 零流量切片与曲线/表格的「—」口径一致
  const data = subjectsForRange();
  let subjN;
  if (state.line === 'scan' || state.line === 'print_dock') subjN = null;
  else {
    const keys = new Set();
    for (const line of state.line ? [state.line] : Object.keys(data)) {
      for (const r of data[line] ?? []) keys.add(`${r.kind}:${r.hash}`);
    }
    subjN = keys.size;
  }
  $('t-subj').textContent = subjN === null ? '—' : fmt(subjN);
  // 无主体线的瓦片副文案动态切换（静态「第二层 tk 上报」会误导 print_dock/scan）
  $('t-subj-d').textContent = subjN === null ? '该线无主体维度（上报不含 subject_hash）' : '假名哈希粒度（第二层 tk 上报）';
  $('t-today').textContent = fmt(todayTotal);
  $('t-today-d').textContent = '按线日上限收敛存储';

  // 触顶演示态（场景 B）：已落库恰为上限，与瓦片/曲线/「超限不落库」口径一致（本函数是显隐单点）
  const hit = state.demo === 'limit' && lines.includes('qr');
  $('limit-strip').classList.toggle('hidden', !hit);
  if (hit) {
    $('limit-text').textContent = '二维码捷径线今日埋点写入已触顶（10000 / 10000）：超限埋点事件被拒、不落库（不影响业务渲染），曲线与计数仅含已落库事件。【原型演示态——非真实故障】';
  } else {
    $('limit-text').textContent = '';
  }
}

function glossary() {
  const wrap = $('glossary-items');
  wrap.textContent = '';
  const labels = { down: '计数/错误率偏低', up: '计数/错误率偏高', note: '口径说明' };
  for (const [dir, text] of GLOSSARY) {
    const it = el('div', 'item');
    const d = el('span', `dir ${dir}`, dir === 'down' ? '↓' : dir === 'up' ? '↑' : '—');
    d.setAttribute('aria-label', labels[dir]);
    d.title = labels[dir];
    it.appendChild(d);
    it.appendChild(el('span', '', text));
    wrap.appendChild(it);
  }
}

function download(name, rows) {
  const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8' }); // 显式 UTF-8 BOM（Excel 中文表头）
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000); // Safari 下同步 revoke 会取消异步下载
}

/* RFC 4180 最小转义（值含逗号/引号/换行时加引号） */
const csvCell = (s) => (/[",\n]/.test(s) ? `"${s.replaceAll('"', '""')}"` : String(s));

$('csv-btn').addEventListener('click', () => {
  const points = slicePoints();
  const lines = state.line ? [state.line] : activeLines();
  const head = ['时间桶', ...lines.flatMap((l) => [`${l}_total`, `${l}_errors`])].join(',');
  const rows = [head];
  for (const p of points) {
    const cells = [p.full];
    for (const line of lines) {
      const c = p.lines[line];
      cells.push(c ? c.total : '', c ? c.errors : '');
    }
    rows.push(cells.join(','));
  }
  download(`usage_demo_${state.line ?? 'all'}_${state.range}d.csv`, rows);
});

$('dist-csv-btn').addEventListener('click', () => {
  // 守卫：无线/无档位/无数据时不产出文件（防残留引用导出上一线数据）
  if (!state.line || !DIST_SHAPE[state.line] || !distCard.lastRows?.length) return;
  // 由数据数组生成（不经 DOM 反解析），值走 RFC 4180 转义
  const rows = ['档位键,档位值,次数'];
  for (const r of distCard.lastRows ?? []) {
    rows.push([csvCell(distCard.key), csvCell(r.label), r.value].join(','));
  }
  download(`usage_demo_dist_${state.line}_${distCard.key}_${state.range}d.csv`, rows);
});

$('subj-csv-btn').addEventListener('click', () => {
  // spec：任一视图可导出——主体视图按当前过滤导出（subject_kind 分节口径）
  // 守卫：无主体线/空数据不产出文件（R8：防空态视图导出上一视图数据）；「全部」视图合并数据可导出
  if (state.line === 'scan' || state.line === 'print_dock' || !subjCard.lastRows.length) return;
  const rows = ['主体类型,假名哈希,产品线,事件数,最近活跃'];
  for (const r of subjCard.lastRows) {
    rows.push([csvCell(r.kind), csvCell(r.hash), csvCell(r.lines), r.n, csvCell(r.last)].join(','));
  }
  download(`usage_demo_subjects_${state.line ?? 'all'}_${state.range}d.csv`, rows);
});

/* 卡内视图切换（图表 ⇄ 表格，救济通道；就地更新保焦点） */
document.querySelectorAll('[data-viewtoggle]').forEach((btnGroup) => {
  btnGroup.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button[data-view]');
    if (!btn) return;
    const mode = btnGroup.dataset.viewtoggle;
    if (chartMode[mode] === btn.dataset.view) return;
    chartMode[mode] = btn.dataset.view;
    for (const b of btnGroup.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b === btn));
    renderAll();
  });
});

/* ═══ 总渲染 ═══ */
function renderAll() {
  syncLineChips();
  // demo-hint 单点派生：触顶场景 × 非 qr 过滤时提示（随过滤/场景/登出全路径同步）
  const showHint = state.demo === 'limit' && state.line && state.line !== 'qr';
  $('demo-hint').textContent = showHint ? '当前过滤不含二维码捷径——切回「全部」或「二维码捷径」可见触顶态。' : '';
  $('demo-hint').classList.toggle('hidden', !showHint);

  // pre-layer2 场景：scan 无事件 → 整页盲区；其余线正常（无主体）
  const blind = state.demo === 'pre-layer2' && state.line === 'scan';
  document.querySelectorAll('.data-card').forEach((c) => c.classList.toggle('hidden', blind));
  if (blind) {
    // 盲区分支独占处理触顶条（非盲区由 tiles() 单点控制显隐）
    $('limit-strip').classList.add('hidden');
    $('limit-text').textContent = '';
  }
  const blindStrip = $('blind-strip');
  blindStrip.classList.toggle('hidden', !blind);
  if (blind) return;

  const points = slicePoints();
  const labels = points.map((p) => p.label);
  const fulls = points.map((p) => p.full);
  const shown = state.line ? [state.line] : activeLines();
  const mk = (line, val) => ({ name: LINE_NAME[line], color: LINE_COLOR[line], points: points.map(val), labels, fulls });
  const volSeries = shown.map((line) => mk(line, (p) => p.lines[line]?.total ?? 0));
  // 零流量桶 → null（图上断线、悬停/表格显示「—」），不与「零错误」混同
  const errSeries = shown.map((line) => mk(line, (p) => {
    const c = p.lines[line];
    return c && c.total ? +((c.errors / c.total) * 100).toFixed(1) : null;
  }));

  const bucketWord = state.range === 1 ? '按小时桶（Asia/Shanghai）' : '按日桶（Asia/Shanghai）';
  const lineWord = state.line ? ` · ${LINE_NAME[state.line]}` : '';
  $('vol-sub').textContent = `近 ${state.range} 天 · ${bucketWord}${lineWord}`;
  $('err-sub').textContent = `已捕获错误 = ok=false（含 deadline、render 非法输入；不含被 kill/OOM）${lineWord}`;
  // 请求量把全 0 视为有效数据（「当日 0 请求」是真实读数）——以 null 与错误率口径统一
  const volHasData = volSeries.some((s) => s.points.some((v) => v !== null));
  const errHasData = errSeries.some((s) => s.points.some((v) => v !== null));
  const legendFor = (id, arr, mode, hasData) => {
    const box = $(id);
    box.textContent = '';
    // 空态切片：图例盒隐藏；单系列不配图例盒（标题已说明）
    const needHidden = !hasData || chartMode[mode] !== 'chart' || arr.length < 2;
    box.classList.toggle('hidden', needHidden);
    if (needHidden) return;
    for (const s of arr) {
      const it = el('span', 'item');
      const k = el('span', 'key');
      k.style.borderTopColor = s.color;
      it.appendChild(k);
      it.appendChild(document.createTextNode(s.name));
      box.appendChild(it);
    }
  };
  legendFor('vol-legend', volSeries, 'vol', volHasData);
  legendFor('err-legend', errSeries, 'err', errHasData);
  // 视图切换控件在全 null/零流量切片下同步隐藏（点了没差异的控件不该出现）
  document.querySelector('[data-viewtoggle="vol"]').classList.toggle('hidden', !volHasData);
  document.querySelector('[data-viewtoggle="err"]').classList.toggle('hidden', !errHasData);

  renderSeriesCard('vol-chart', volSeries, {
    title: '请求量', mode: 'vol', percent: false, fmtVal: (v) => fmt(v),
  });
  renderSeriesCard('err-chart', errSeries, {
    title: '已捕获错误率', mode: 'err', percent: true, fmtVal: (v) => `${v.toFixed(1)}%`,
  });

  tiles(points);
  distCard();
  subjectsCard();
}

glossary();
buildLineChips();
syncLineChips();
