// 任务编排层（E3）：统一管线 InputSnapshot -> Preflight -> Engine -> ArtifactSet -> OutputSink
// 四面板共享：进度回调、错误归一化、原子性（全成才写回）、ping fire-and-forget、全局任务锁

export type TaskStage = "reading" | "processing" | "writing";

export interface Progress {
  stage: TaskStage;
  done: number;
  total: number;
}

export type ProgressCallback = (p: Progress) => void;

export interface TaskResult<T> {
  ok: boolean;
  value?: T;
  error?: { i18nKey: string; params: Record<string, string | number> };
}

/** 全局任务锁（防双击/跨 Tab 并发执行，E3/codex#13） */
let taskRunning = false;

export function isTaskRunning(): boolean {
  return taskRunning;
}

/** 归一化任意异常为带 i18n key 的错误 */
export function normalizeError(e: unknown): { i18nKey: string; params: Record<string, string | number> } {
  if (e && typeof e === "object" && "i18nKey" in e) {
    const err = e as { i18nKey: string; params?: Record<string, string | number> };
    return { i18nKey: err.i18nKey, params: err.params ?? {} };
  }
  return { i18nKey: "error.unknown", params: { message: e instanceof Error ? e.message : String(e) } };
}

/** 匿名计数 ping：fire-and-forget，失败静默，永不阻塞主流程（E9） */
export function ping(payload: { fn: string; ok: boolean; version: string }): void {
  try {
    // 端点硬编码常量（E9/S5：防供应链篡改上报地址）；部署时替换为真实云函数地址
    const PING_ENDPOINT = "https://pdf-toolbox-ping.example.com/v1/event";
    void fetch(PING_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...payload, ts: Date.now() }),
      keepalive: true,
    }).catch(() => {
      /* 失败静默：ping 永不阻塞主流程 */
    });
  } catch {
    /* 同上 */
  }
}

/**
 * 执行任务管线：读 -> 处理 -> 写回，原子性（任何阶段失败不写回任何文件）
 * engine 抛错即整体失败；ping 在结束时上报成败
 */
export async function runTask<T>(
  fnName: string,
  version: string,
  steps: {
    read: () => Promise<void>;
    process: () => Promise<T>;
    write: (value: T) => Promise<void>;
  },
  onProgress?: ProgressCallback,
): Promise<TaskResult<T>> {
  if (taskRunning) {
    return { ok: false, error: { i18nKey: "error.task.busy", params: {} } };
  }
  taskRunning = true;
  try {
    onProgress?.({ stage: "reading", done: 0, total: 1 });
    await steps.read();
    onProgress?.({ stage: "processing", done: 0, total: 1 });
    const value = await steps.process();
    onProgress?.({ stage: "writing", done: 0, total: 1 });
    await steps.write(value);
    ping({ fn: fnName, ok: true, version });
    return { ok: true, value };
  } catch (e) {
    const error = normalizeError(e);
    ping({ fn: fnName, ok: false, version });
    return { ok: false, error };
  } finally {
    taskRunning = false;
  }
}
