// 档位分布 + 活跃主体卡片（从已评审原型移植；数据改接真实聚合）
// 分布：单蓝色系横向条形 / 逐条悬停提示（值+占比）/ 「其余」恒置底 /
// 全部视图不合并展示（各线白名单键集不同）；主体：subject_kind 分节不混列
import { useState } from 'react';
import { fmt } from './fill';

function Empty({ icon, title, why }: { icon: string; title: string; why?: string }) {
  return (
    <div className="empty">
      <div className="icon">{icon}</div>
      <div>{title}</div>
      {why ? <div className="why">{why}</div> : null}
    </div>
  );
}

export interface DistRow {
  label: string;
  value: number;
}

/** 选键与行序的唯一定点：卡片渲染与 CSV 导出共用（导出内容=屏上内容） */
export function selectDist(
  distribution: Record<string, Record<string, number>> | null,
  distKey: string | null,
): { key: string; rows: DistRow[] } | null {
  const keys = distribution ? Object.keys(distribution) : [];
  if (!keys.length) return null;
  const key = distKey !== null && keys.includes(distKey) ? distKey : keys[0]!;
  const entries = Object.entries(distribution?.[key] ?? {});
  if (entries.reduce((s, [, v]) => s + v, 0) <= 0) return null;
  const rows = entries
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => (a.label === '其余' ? 1 : b.label === '其余' ? -1 : b.value - a.value)); // 「其余」恒置底
  return { key, rows };
}

interface TooltipState {
  x: number;
  y: number;
  title: string;
  value: string;
  share: string;
}

export function DistCard(props: {
  line: string | null;
  noParamsKind: 'print_dock' | 'scan' | null;
  distribution: Record<string, Record<string, number>> | null;
  distKey: string | null;
  onKey: (k: string) => void;
}) {
  const { line, noParamsKind, distribution, distKey, onKey } = props;
  const [tt, setTt] = useState<TooltipState | null>(null);

  // 三类空态先于键切换器（原型 distCard 分支保真）
  if (line === null) {
    return (
      <Empty icon="◍" title="请选择单条产品线"
        why="qr / wm / cmp 各有独立的 params 白名单键集，跨线不合并展示" />
    );
  }
  if (noParamsKind === 'print_dock') {
    return (
      <Empty icon="◍" title="无档位维度"
        why="浏览器 Origin 通道 beacon 不携带 params（访问/预览/套打/写回均无档位维度）" />
    );
  }
  if (noParamsKind === 'scan') {
    return <Empty icon="◍" title="无档位维度" why="识别捷径上报匿名且不携带 params——本卡恒为空" />;
  }
  const sel = selectDist(distribution, distKey);
  if (!sel) {
    return <Empty icon="◌" title="当前窗口无档位数据" why="该线此时间范围内无已落库档位事件" />;
  }
  const { key, rows } = sel;
  const lineTotal = rows.reduce((s, r) => s + r.value, 0);
  const maxV = Math.max(1, ...rows.map((r) => r.value));

  return (
    <div>
      <div className="seg" role="group" aria-label="档位键切换" style={{ marginBottom: 8 }}>
        {Object.keys(distribution ?? {}).map((k) => (
          <button key={k} aria-pressed={k === key} onClick={() => onKey(k)}>{k}</button>
        ))}
      </div>
      <div style={{ position: 'relative' }}>
        {rows.map((r) => {
          const share = ((r.value / lineTotal) * 100).toFixed(1);
          return (
            <div
              key={r.label}
              className="dist-row"
              style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '3px 0', fontSize: 12 }}
              onPointerMove={(ev) => {
                const box = (ev.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
                setTt({
                  x: Math.max(4, Math.min(ev.clientX - box.left + 14, box.width - 160)),
                  y: Math.max(0, ev.clientY - box.top - 26),
                  title: `${key} = ${r.label}`,
                  value: `${fmt(r.value)} 次`,
                  share: `占比 ${share}%`,
                });
              }}
              onPointerLeave={() => setTt(null)}
            >
              <span style={{
                flex: 'none', width: 76, textAlign: 'right', color: 'var(--ink-2)',
                overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
              }}>{r.label}</span>
              <span style={{ flex: 1, position: 'relative', height: 16 }}>
                <span style={{
                  position: 'absolute', left: 0, top: 0, height: 16,
                  width: `${(r.value / maxV) * 92}%`, background: 'var(--s1-blue)',
                  borderRadius: '0 4px 4px 0', display: 'block',
                }} />
              </span>
              <span style={{ flex: 'none', minWidth: 72, fontVariantNumeric: 'tabular-nums', textAlign: 'right' }}>
                {fmt(r.value)} 次
              </span>
            </div>
          );
        })}
        {tt ? (
          <div className="tt" style={{ display: 'block', left: tt.x, top: tt.y }}>
            <div className="t">{tt.title}</div>
            <div className="row">
              <span className="key" style={{ borderTopColor: 'var(--s1-blue)' }} />
              <span className="v">{tt.value}</span>
              <span className="n">{tt.share}</span>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export interface SubjectRowView {
  kind: string | null;
  hash: string;
  lines: string;
  n: number;
  last: string;
}

export function SubjectsCard(props: {
  line: string | null;
  rows: SubjectRowView[];
  rangeDays: number;
}) {
  const { line, rows, rangeDays } = props;
  if (line === 'scan') {
    return <Empty icon="◌" title="该线无主体维度" why="识别捷径上报匿名（beacon 不携带 subject_hash）——任何阶段均无主体" />;
  }
  if (line === 'print_dock') {
    return <Empty icon="◌" title="该线无主体标识" why="浏览器 Origin 通道 beacon 按规范不携带 subject_hash（出现即拒）" />;
  }
  if (!rows.length) {
    return (
      <Empty icon="◌" title="暂无活跃主体"
        why="当前时间范围内无活跃主体——第二层（tk）提审上线前，此即默认视图" />
    );
  }
  // spec：按 subject_kind 分列、不混列——每种主体类型独立小节
  const byKind = new Map<string | null, SubjectRowView[]>();
  for (const r of rows) {
    const arr = byKind.get(r.kind) ?? [];
    arr.push(r);
    byKind.set(r.kind, arr);
  }
  return (
    <div>
      {[...byKind.entries()].map(([kind, kindRows]) => (
        <div className="subj-section" key={kind ?? 'null'}>
          <div className="subj-kind"><span className="badge">{kind ?? '—'}</span></div>
          <div style={{ overflowX: 'auto' }}>
            <table className="data">
              <thead>
                <tr>
                  <th>假名哈希（前 16 位）</th>
                  <th>产品线</th>
                  <th className="num">事件数（近 {rangeDays} 天）</th>
                  <th className="num">最近活跃</th>
                </tr>
              </thead>
              <tbody>
                {kindRows.map((r) => (
                  <tr key={`${r.kind}:${r.hash}`}>
                    <td className="mono">{r.hash}</td>
                    <td>{r.lines}</td>
                    <td className="num">{fmt(r.n)}</td>
                    <td className="num">{r.last}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
    </div>
  );
}
