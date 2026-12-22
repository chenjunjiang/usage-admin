// 组件测试（tasks 3.5）：未登录拒显 / 过滤 / 空态 / 导出内容与过滤条件一致
// 网络边界以模块级 mock 替身（组件测试惯例；后端行为由 tests/integration 真库集成覆盖）
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ApiError, fetchStats, login } from '../src/api';
import type { StatsResponse } from '../src/api';
import { buildCurvesCsv, buildDistCsv, buildSubjectsCsv, csvCell } from '../src/csv';
import { selectDist } from '../src/cards';
import { fillCurves, expectedDayBuckets, formatLastTs } from '../src/fill';
import { App } from '../src/App';
import { Dashboard } from '../src/Dashboard';

vi.mock('../src/api', async () => {
  const actual = await vi.importActual<typeof import('../src/api')>('../src/api');
  return { ...actual, fetchStats: vi.fn(), login: vi.fn(), logout: vi.fn() };
});
const mockFetch = vi.mocked(fetchStats);
const mockLogin = vi.mocked(login);

const QR_CURVES = [
  { bucket: '2026-12-20T16:00:00.000Z', total: 10, errors: 1 }, // 上海 12-21
  { bucket: '2026-12-21T16:00:00.000Z', total: 30, errors: 2 }, // 上海 12-22（今日）
];

function respFor(line: string, over: Partial<StatsResponse> = {}): StatsResponse {
  return {
    days: 7,
    bucket: 'day',
    line,
    curves: line === 'qr' ? QR_CURVES : [],
    distribution: line === 'qr' ? { type: { qr: 25, code128: 10 }, size: { '300': 35 } } : {},
    subjects:
      line === 'qr'
        ? [{ subject_kind: 'tenant_key', subject_hash: 'a1b2c3d4e5f60718', n: 30, last_ts: '2026-12-22 03:00:00+00' }]
        : [],
    limit_hits: [],
    ...over,
  };
}

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  cleanup(); // vitest globals:false 下 RTL 不注入自动清理，手动卸载防 DOM 跨测试累积
});

describe('App 会话门（未登录拒显）', () => {
  it('探测 401 → 登录视图，页面不含任何聚合数值', async () => {
    mockFetch.mockRejectedValue(new ApiError(401));
    render(<App />);
    expect(await screen.findByText('管理员用户名')).toBeTruthy();
    expect(screen.queryByText('请求量')).toBeNull();
    expect(screen.queryByText('事件总数')).toBeNull();
    expect(screen.queryByText('已捕获错误率')).toBeNull();
  });

  it('探测 503 → 服务暂不可用与重试，不渲染数据视图', async () => {
    mockFetch.mockRejectedValue(new ApiError(503));
    render(<App />);
    expect(await screen.findByText(/服务暂不可用/)).toBeTruthy();
    expect(screen.queryByText('请求量')).toBeNull();
  });

  it('登录成功 → 进入仪表盘并拉取数据', async () => {
    mockFetch.mockRejectedValueOnce(new ApiError(401)); // 探测
    mockFetch.mockImplementation((_days, _bucket, line) => Promise.resolve(respFor(line)));
    mockLogin.mockResolvedValue(undefined);
    render(<App />);
    await screen.findByText('管理员用户名');
    fireEvent.change(screen.getByLabelText('管理员用户名'), { target: { value: 'ops-admin' } });
    fireEvent.change(screen.getByLabelText('密码'), { target: { value: 'a-very-long-password-0123456789' } });
    fireEvent.click(screen.getByText('登录'));
    expect(await screen.findByText('请求量')).toBeTruthy();
    expect(mockLogin).toHaveBeenCalledWith('ops-admin', 'a-very-long-password-0123456789');
  });

  it('登录 423 → 锁定提示含分钟数（Retry-After 900s → 约 15 分钟）', async () => {
    mockFetch.mockRejectedValue(new ApiError(401));
    mockLogin.mockRejectedValue(new ApiError(423, 900));
    render(<App />);
    await screen.findByText('管理员用户名');
    fireEvent.change(screen.getByLabelText('管理员用户名'), { target: { value: 'ops-admin' } });
    fireEvent.change(screen.getByLabelText('密码'), { target: { value: 'whatever-password' } });
    fireEvent.click(screen.getByText('登录'));
    expect(await screen.findByText(/约 15 分钟后自动解除/)).toBeTruthy();
  });

  it('登录 401 → 统一文案（不透露用户名或密码哪个错）', async () => {
    mockFetch.mockRejectedValue(new ApiError(401));
    mockLogin.mockRejectedValue(new ApiError(401));
    render(<App />);
    await screen.findByText('管理员用户名');
    fireEvent.change(screen.getByLabelText('管理员用户名'), { target: { value: 'ops-admin' } });
    fireEvent.change(screen.getByLabelText('密码'), { target: { value: 'wrong' } });
    fireEvent.click(screen.getByText('登录'));
    expect(await screen.findByText('用户名或密码不正确。')).toBeTruthy();
  });
});

describe('Dashboard 过滤与空态', () => {
  function renderDash() {
    mockFetch.mockImplementation((_days, _bucket, line) => Promise.resolve(respFor(line)));
    return render(<Dashboard onLogout={() => undefined} />);
  }

  it('全部视图：各线并行取数；瓦片合计=各线之和；主体表含产品线列；档位卡为「请选择单条产品线」', async () => {
    const { container } = renderDash();
    await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(5));
    await waitFor(() => expect(container.querySelector('.tiles .value')?.textContent).toBe('40')); // 仅 qr 有数据 10+30
    expect(screen.getByText('a1b2c3d4e5f60718')).toBeTruthy(); // 主体假名哈希入表
    expect(screen.getByText('请选择单条产品线')).toBeTruthy();
    // 主体「最近活跃」= pg text → 上海时刻（03:00Z → 11:00+08）
    expect(screen.getByText(formatLastTs('2026-12-22 03:00:00+00'))).toBeTruthy();
    // 曲线图例：5 系列 ≥2 且有数据 → 显示图例盒
    expect(document.querySelector('.legend')?.textContent).toContain('二维码捷径');
  });

  it('单选图片水印：仅 wm 线调用；qr 数据退场；空态为「暂无活跃主体/当前窗口无档位数据」', async () => {
    const { container } = renderDash();
    await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(5));
    fireEvent.click(screen.getByRole('button', { name: '图片水印' }));
    await waitFor(() => {
      const last = mockFetch.mock.calls[mockFetch.mock.calls.length - 1];
      expect(last?.[2]).toBe('wm');
    });
    await waitFor(() => expect(container.querySelector('.tiles .value')?.textContent).toBe('0'));
    expect(screen.queryByText('a1b2c3d4e5f60718')).toBeNull(); // qr 主体不残留
    expect(screen.getByText('暂无活跃主体')).toBeTruthy(); // wm 可带主体但当前窗口无
    expect(screen.getByText('当前窗口无档位数据')).toBeTruthy();
    // 请求量全 0 = 有效读数（平线图，非空态）；错误率全 null → 暂无数据
    expect(screen.getAllByText('暂无数据').length).toBe(1);
    expect(screen.queryByText('请选择单条产品线')).toBeNull();
  });

  it('单选条码识别：匿名线上报口径——主体/档位专属空态，瓦片主体为「—」', async () => {
    const { container } = renderDash();
    await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(5));
    fireEvent.click(screen.getByRole('button', { name: '条码识别' }));
    await waitFor(() => expect(container.querySelector('.tiles .value')?.textContent).toBe('0'));
    expect(screen.getByText('该线无主体维度')).toBeTruthy(); // scan 专属空态
    expect(screen.getByText('无档位维度')).toBeTruthy(); // scan 专属空态
    const values = [...container.querySelectorAll('.tiles .value')].map((v) => v.textContent);
    expect(values[2]).toBe('—'); // 活跃主体瓦片：该线无主体维度
  });

  it('触顶条：prod limit_hits 呈现文案（不含 test 行）', async () => {
    mockFetch.mockImplementation((_days, _bucket, line) =>
      Promise.resolve(respFor(line, { limit_hits: line === 'qr' ? [{ env: 'prod', product_line: 'qr', n: 10000 }] : [{ env: 'test', product_line: 'qr', n: 999 }] })),
    );
    render(<Dashboard onLogout={() => undefined} />);
    expect(await screen.findByText(/二维码捷径线今日写入计数 .*已达日上限/)).toBeTruthy();
    expect(screen.queryByText(/999/)).toBeNull(); // test 环境触顶不入运营视图
  });
});

describe('评审修复回归（P1-6/P1-8/P2-5）', () => {
  it('groupByWeek：上海自然周（周一始）聚合，跨周分段', async () => {
    const { groupByWeek, shanghaiDayStart } = await import('../src/fill');
    // 2026-12-21（周一）~12-27（周日）为同一自然周；12-28 起下一周
    const mk = (d: string, total: number) => ({ total, errors: 0, label: d.slice(5), full: d });
    const pts = [mk('2026-12-21', 1), mk('2026-12-25', 2), mk('2026-12-27', 3), mk('2026-12-28', 4)];
    void shanghaiDayStart;
    const weeks = groupByWeek(pts);
    expect(weeks).toHaveLength(2);
    expect(weeks[0]?.total).toBe(6); // 12-21~12-27 同周合计
    expect(weeks[1]?.total).toBe(4);
  });

  it('csvCell 对 CR/LF/引号/逗号统一加引号', async () => {
    const { csvCell } = await import('../src/csv');
    expect(csvCell('a\rb')).toBe('"a\rb"');
    expect(csvCell('a\nb')).toBe('"a\nb"');
    expect(csvCell('plain')).toBe('plain');
  });
});

describe('CSV 导出与过滤一致（纯构建器）', () => {
  it('时序 CSV：列随线集，各线各自取值，空线列留空', () => {
    const qr = fillCurves(QR_CURVES, expectedDayBuckets(3, Date.parse('2026-12-22T04:00:00Z')));
    const csv = buildCurvesCsv(['qr', 'wm'], { qr, wm: [] });
    expect(csv[0]).toBe('时间桶,qr_total,qr_errors,wm_total,wm_errors');
    expect(csv[1]?.split(',')).toEqual(['2026-12-20', '0', '0', '', '']);
    expect(csv[2]?.split(',')).toEqual(['2026-12-21', '10', '1', '', '']);
    expect(csv[3]?.split(',')).toEqual(['2026-12-22', '30', '2', '', '']);
  });

  it('档位 CSV：默认键=首个键，行序降序，与屏上 selectDist 同源', () => {
    const distribution = { type: { qr: 25, code128: 10 }, size: { '300': 35 } };
    const sel = selectDist(distribution, null);
    expect(sel?.key).toBe('type');
    expect(sel?.rows).toEqual([
      { label: 'qr', value: 25 },
      { label: 'code128', value: 10 },
    ]);
    const csv = buildDistCsv(sel!.key, sel!.rows);
    expect(csv).toEqual(['档位键,档位值,次数', 'type,qr,25', 'type,code128,10']);
    // 指定键切换
    const sel2 = selectDist(distribution, 'size');
    expect(sel2?.key).toBe('size');
    expect(sel2?.rows).toEqual([{ label: '300', value: 35 }]);
  });

  it('主体 CSV：subject_kind 分列口径拍平，RFC 4180 转义', () => {
    const csv = buildSubjectsCsv([
      { kind: 'tenant_key', hash: 'a1b2c3d4e5f60718', lines: '二维码捷径、图片水印', n: 30, last: '2026-12-22 11:00' },
    ]);
    expect(csv[0]).toBe('主体类型,假名哈希,产品线,事件数,最近活跃');
    expect(csv[1]).toBe(`tenant_key,a1b2c3d4e5f60718,${csvCell('二维码捷径、图片水印')},30,${csvCell('2026-12-22 11:00')}`);
  });

  it('桶补零：API 缺桶补 0（零流量=真实读数），错桶容量与日对齐', () => {
    const pts = fillCurves(QR_CURVES, expectedDayBuckets(7, Date.parse('2026-12-22T04:00:00Z')));
    expect(pts).toHaveLength(7);
    expect(pts.slice(0, 4).every((p) => p.total === 0 && p.errors === 0)).toBe(true);
    expect(pts[5]?.total).toBe(10);
    expect(pts[6]?.total).toBe(30);
    expect(pts[6]?.full).toBe('2026-12-22');
  });
});
