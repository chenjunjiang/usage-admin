// 任务执行 hook：串起 runner + 进度态 + 结果条 + 本地统计 + ping
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { runTask, type Progress } from "../lib/task/runner";
import { recordTask } from "../lib/stats";
import type { OutputFile } from "../lib/pdf/split";

const APP_VERSION = "0.1.0";

export interface ResultState {
  ok: boolean;
  message: string;
  files?: OutputFile[];
}

export interface ExecutorState {
  running: boolean;
  progress: Progress | null;
  result: ResultState | null;
}

export function useTaskExecutor() {
  const { t } = useTranslation();
  const [state, setState] = useState<ExecutorState>({ running: false, progress: null, result: null });

  const execute = useCallback(
    async (params: {
      fnName: string;
      read: () => Promise<void>;
      process: () => Promise<OutputFile[]>;
      write: (files: OutputFile[]) => Promise<void>;
      onPageProgress?: (done: number, total: number) => void;
    }): Promise<ResultState> => {
      recordTask(params.fnName, "started");
      setState({ running: true, progress: { stage: "reading", done: 0, total: 1 }, result: null });
      const result = await runTask(
        params.fnName,
        APP_VERSION,
        { read: params.read, process: params.process, write: params.write },
        (p) => setState((s) => ({ ...s, progress: p })),
      );
      const final: ResultState = result.ok
        ? { ok: true, message: "", files: result.value }
        : {
            ok: false,
            message: t(result.error!.i18nKey, { ...result.error!.params, defaultValue: result.error!.i18nKey }),
          };
      recordTask(params.fnName, result.ok ? "succeeded" : "failed");
      setState({ running: false, progress: null, result: final });
      return final;
    },
    [t],
  );

  const clearResult = useCallback(() => setState((s) => ({ ...s, result: null })), []);

  return { ...state, execute, clearResult };
}
