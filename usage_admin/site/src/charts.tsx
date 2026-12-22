// 折线图组件：从已评审原型（app.js renderSeriesCard/seriesTable）移植，行为逐条保真
// 规范：2px 圆头线 / ≥8px 端点带 2px 表面色环 / 发丝网格 / 十字线吸附 + 全系列工具提示
// （值为主、名为次）/ 零流量桶断线 + 「—」/ 孤立单点画圆点（裸 M 不渲染）/ 刻度严格等距 /
// 表格救济视图（亮模式低对比系列色的可达通道）
import { useEffect, useRef } from 'react';
import { fmt, niceMax } from './fill';

export interface Series {
  name: string;
  color: string;
  points: Array<number | null>;
  labels: string[];
  fulls: string[];
}

interface ChartOpts {
  title: string;
  percent: boolean;
  fmtVal: (v: number) => string;
}

/* DOM 助手：动态文案一律 textContent（杜绝 innerHTML 拼接注入面） */
function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls?: string, text?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text !== undefined) node.textContent = text;
  return node;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
function svgEl(tag: string): SVGElement {
  return document.createElementNS(SVG_NS, tag);
}

function emptyBox(): HTMLElement {
  const box = el('div', 'empty');
  box.appendChild(el('div', 'icon', '◌'));
  box.appendChild(el('div', '', '暂无数据'));
  return box;
}

/** 表格救济视图（同为 CSV 的屏上对应物） */
function seriesTable(seriesArr: Series[], fmtVal: (v: number) => string): HTMLElement {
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
  const n = seriesArr[0]?.points.length ?? 0;
  for (let i = 0; i < n; i++) {
    const tr = el('tr');
    const td0 = el('td', '', seriesArr[0]?.fulls[i] ?? '');
    td0.style.fontVariantNumeric = 'tabular-nums';
    tr.appendChild(td0);
    for (const s of seriesArr) {
      const v = s.points[i];
      tr.appendChild(el('td', 'num', v === null || v === undefined ? '—' : fmtVal(v)));
    }
    body.appendChild(tr);
  }
  tb.appendChild(body);
  const box = el('div');
  box.style.maxHeight = '260px';
  box.style.overflow = 'auto';
  box.appendChild(tb);
  return box;
}

/** 图表主体（原型 renderSeriesCard 的图表分支移植） */
function renderChart(wrap: HTMLElement, seriesArr: Series[], opts: ChartOpts): void {
  const W = 1000, H = 240, L = 60, R = 18, T = 12, B = 26;
  const iw = W - L - R, ih = H - T - B;
  const n = seriesArr[0]?.points.length ?? 0;
  const vals = seriesArr.flatMap((s) => s.points).filter((v): v is number => v !== null);
  const yMax = niceMax(Math.max(1, ...vals));
  // 等距刻度：lead∈{1,2,5}（niceMax 后 lead===10 不可达）；计数轴 yMax≤5 直接 1 次/格
  const lead = yMax / 10 ** Math.floor(Math.log10(yMax));
  const divisions = opts.percent
    ? (lead === 1 || lead === 5 ? 5 : 4)
    : (yMax <= 5 ? yMax : lead === 1 || lead === 5 ? 5 : 4);
  const step = yMax / divisions;
  const dec = step < 0.25 ? 2 : step < 1 ? 1 : 0;
  const x = (i: number) => L + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
  const y = (v: number) => T + ih - (v / yMax) * ih;

  const svg = svgEl('svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', opts.title);

  const tickText = (v: number) => (opts.percent ? `${v.toFixed(dec)}%` : fmt(+v.toFixed(dec)));
  for (let g = 0; g <= divisions; g++) {
    const v = step * g;
    const yy = y(v);
    const ln = svgEl('line');
    ln.setAttribute('x1', String(L)); ln.setAttribute('x2', String(W - R));
    ln.setAttribute('y1', String(yy)); ln.setAttribute('y2', String(yy));
    ln.setAttribute('stroke', 'var(--grid)'); ln.setAttribute('stroke-width', '1');
    svg.appendChild(ln);
    const tx = svgEl('text');
    tx.setAttribute('x', String(L - 8)); tx.setAttribute('y', String(yy + 4));
    tx.setAttribute('text-anchor', 'end');
    tx.setAttribute('fill', 'var(--ink-2)'); tx.setAttribute('font-size', '11');
    tx.setAttribute('style', 'font-variant-numeric:tabular-nums');
    tx.textContent = tickText(v);
    svg.appendChild(tx);
  }
  // x 刻度：均匀抽样 + 显式尾刻度（防重叠时尾刻度优先）
  const step2 = Math.max(1, Math.ceil((n - 1) / 8));
  const tickIdx: number[] = [];
  for (let i = 0; i < n; i += step2) tickIdx.push(i);
  const lastTick = tickIdx[tickIdx.length - 1];
  if (lastTick !== undefined && lastTick !== n - 1) {
    if (n - 1 - lastTick < step2 / 2) tickIdx.pop();
    tickIdx.push(n - 1);
  }
  for (const i of tickIdx) {
    const tx = svgEl('text');
    tx.setAttribute('x', String(x(i))); tx.setAttribute('y', String(H - 8));
    tx.setAttribute('text-anchor', n > 1 && i === n - 1 ? 'end' : 'middle');
    tx.setAttribute('fill', 'var(--ink-2)'); tx.setAttribute('font-size', '11');
    tx.setAttribute('style', 'font-variant-numeric:tabular-nums');
    tx.textContent = seriesArr[0]?.labels[i] ?? '';
    svg.appendChild(tx);
  }

  for (const s of seriesArr) {
    // null（零流量桶）处断线：连续非 null 段各自成 path；孤立单点只画圆点
    const segs: Array<Array<[number, number]>> = [];
    let cur: Array<[number, number]> = [];
    s.points.forEach((v, i) => {
      if (v === null || v === undefined) {
        if (cur.length) segs.push(cur);
        cur = [];
      } else cur.push([i, v]);
    });
    if (cur.length) segs.push(cur);
    const dotted = new Set<number>();
    for (const seg of segs) {
      if (seg.length === 1) {
        const [i, v] = seg[0]!;
        const c = svgEl('circle');
        c.setAttribute('cx', String(x(i))); c.setAttribute('cy', String(y(v)));
        c.setAttribute('r', '5'); c.setAttribute('fill', s.color);
        c.setAttribute('stroke', 'var(--surface-1)'); c.setAttribute('stroke-width', '2');
        svg.appendChild(c);
        dotted.add(i);
        continue;
      }
      const d = seg.map(([i, v], j) => `${j === 0 ? 'M' : 'L'}${x(i)},${y(v)}`).join('');
      const p = svgEl('path');
      p.setAttribute('d', d); p.setAttribute('fill', 'none');
      p.setAttribute('stroke', s.color); p.setAttribute('stroke-width', '2');
      p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
      svg.appendChild(p);
    }
    // 端点标记落在最后一个非 null 点（与孤立点去重）
    let lastIdx = -1;
    for (let i = n - 1; i >= 0; i--) if (s.points[i] !== null && s.points[i] !== undefined) { lastIdx = i; break; }
    if (lastIdx >= 0 && !dotted.has(lastIdx)) {
      const v = s.points[lastIdx]!;
      const c = svgEl('circle');
      c.setAttribute('cx', String(x(lastIdx))); c.setAttribute('cy', String(y(v)));
      c.setAttribute('r', '5'); c.setAttribute('fill', s.color);
      c.setAttribute('stroke', 'var(--surface-1)'); c.setAttribute('stroke-width', '2');
      svg.appendChild(c);
    }
  }

  const cross = svgEl('line');
  cross.setAttribute('y1', String(T)); cross.setAttribute('y2', String(T + ih));
  cross.setAttribute('stroke', 'var(--axis)'); cross.setAttribute('stroke-width', '1');
  cross.setAttribute('visibility', 'hidden');
  svg.appendChild(cross);
  const hit = svgEl('rect');
  hit.setAttribute('x', String(L)); hit.setAttribute('y', String(T));
  hit.setAttribute('width', String(iw)); hit.setAttribute('height', String(ih));
  hit.setAttribute('fill', 'transparent');
  svg.appendChild(hit);

  const tt = el('div', 'tt');
  wrap.appendChild(svg);
  wrap.appendChild(tt);

  hit.addEventListener('pointermove', (ev) => {
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height || n <= 0) return; // 容器隐藏时除零防护（评审 P2-5）
    const px = ((ev.clientX - rect.left) / rect.width) * W;
    const i = Math.max(0, Math.min(n - 1, Math.round(((px - L) / iw) * (n - 1))));
    cross.setAttribute('x1', String(x(i))); cross.setAttribute('x2', String(x(i)));
    cross.setAttribute('visibility', 'visible');
    tt.textContent = '';
    tt.appendChild(el('div', 't', seriesArr[0]?.fulls[i] ?? ''));
    for (const s of seriesArr) {
      const row = el('div', 'row');
      const k = el('span', 'key');
      k.style.borderTopColor = s.color;
      const v = s.points[i];
      row.appendChild(k);
      row.appendChild(el('span', 'v', v === null || v === undefined ? '—' : opts.fmtVal(v)));
      row.appendChild(el('span', 'n', s.name));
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

export function LineChart(props: { seriesArr: Series[]; mode: 'chart' | 'table' } & ChartOpts) {
  const { seriesArr, mode, ...opts } = props;
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const wrap = ref.current;
    if (!wrap) return;
    wrap.textContent = '';
    // 空数据守卫先于图表/表格两分支（含全 null 零流量切片——否则画出空白坐标网）
    if (!seriesArr.length || !seriesArr[0]?.points.length || seriesArr.every((s) => s.points.every((v) => v === null))) {
      wrap.appendChild(emptyBox());
      return;
    }
    if (mode === 'table') {
      wrap.appendChild(seriesTable(seriesArr, opts.fmtVal));
      return;
    }
    renderChart(wrap, seriesArr, opts);
  }, [seriesArr, mode, opts]);
  return <div className="chartwrap" ref={ref} />;
}
