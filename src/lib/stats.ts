// 本地功能计数（PRD 埋点来源 2：纯本地，不上传）
// localStorage key: pdf-toolbox-stats，记录各功能 发起/成功/失败 次数

const STATS_KEY = "pdf-toolbox-stats";

export interface FnStat {
  started: number;
  succeeded: number;
  failed: number;
}

export type StatsStore = Record<string, FnStat>;

export function loadStats(storage: Storage = localStorage): StatsStore {
  try {
    return JSON.parse(storage.getItem(STATS_KEY) ?? "{}") as StatsStore;
  } catch {
    return {};
  }
}

export function recordTask(
  fnName: string,
  outcome: "started" | "succeeded" | "failed",
  storage: Storage = localStorage,
): StatsStore {
  const stats = loadStats(storage);
  const fn = stats[fnName] ?? { started: 0, succeeded: 0, failed: 0 };
  fn[outcome] += 1;
  stats[fnName] = fn;
  storage.setItem(STATS_KEY, JSON.stringify(stats));
  return stats;
}

/** 导出诊断 JSON（用户自愿反馈通道） */
export function exportDiagnostics(storage: Storage = localStorage): string {
  return JSON.stringify(
    {
      stats: loadStats(storage),
      userAgent: navigator.userAgent,
      exportedAt: new Date().toISOString(),
    },
    null,
    2,
  );
}
