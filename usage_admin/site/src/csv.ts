// CSV 导出构建器（纯函数，供组件测试断言「导出内容与过滤条件一致」）
// 显式 UTF-8 BOM（Excel 中文表头）+ RFC 4180 最小转义；真实数据文件名不带演示标识

/** RFC 4180 最小转义（值含逗号/引号/CR/LF 时加引号——评审 P2-5 补 \r） */
export function csvCell(s: string | number): string {
  const str = String(s);
  return /[",\r\n]/.test(str) ? `"${str.replaceAll('"', '""')}"` : str;
}

export interface CsvPoint {
  total: number;
  errors: number;
  label: string;
  full: string;
}

/** 时序 CSV：时间桶 × 各线各自 total/errors（列随当前过滤的线集；空线列留空） */
export function buildCurvesCsv(lines: string[], series: Record<string, CsvPoint[]>): string[] {
  const first = lines[0] ? series[lines[0]] : undefined;
  const n = first?.length ?? 0;
  const head = ['时间桶', ...lines.flatMap((l) => [`${l}_total`, `${l}_errors`])].join(',');
  const rows = [head];
  for (let i = 0; i < n; i++) {
    const cells: string[] = [csvCell(first?.[i]?.full ?? '')];
    for (const l of lines) {
      const p = series[l]?.[i];
      cells.push(p ? csvCell(p.total) : '', p ? csvCell(p.errors) : '');
    }
    rows.push(cells.join(','));
  }
  return rows;
}

export interface DistCsvRow {
  label: string;
  value: number;
}

/** 档位分布 CSV：单线单键（档位键,档位值,次数） */
export function buildDistCsv(key: string, rows: DistCsvRow[]): string[] {
  const out = ['档位键,档位值,次数'];
  for (const r of rows) out.push([csvCell(key), csvCell(r.label), r.value].join(','));
  return out;
}

export interface SubjectCsvRow {
  kind: string | null;
  hash: string;
  lines: string;
  n: number;
  last: string;
}

/** 活跃主体 CSV（subject_kind 分节口径拍平为类型列） */
export function buildSubjectsCsv(rows: SubjectCsvRow[]): string[] {
  const out = ['主体类型,假名哈希,产品线,事件数,最近活跃'];
  for (const r of rows) {
    out.push([csvCell(r.kind ?? ''), csvCell(r.hash), csvCell(r.lines), r.n, csvCell(r.last)].join(','));
  }
  return out;
}

/** 下载（BOM + 延迟 revoke——Safari 同步 revoke 会取消异步下载） */
export function download(name: string, rows: string[]): void {
  const blob = new Blob(['\uFEFF' + rows.join('\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); // 新版 Chromium 对 detached anchor + blob URL 不触发下载（真机验收抓出）
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
