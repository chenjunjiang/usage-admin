// 面板共享类型：各面板向 App 注册可执行任务（OutputBar 统一触发）
import type { TableContext } from "../../hooks/useTableContext";
import type { useTaskExecutor } from "../../hooks/useTaskExecutor";

export interface PanelTask {
  canExecute: boolean;
  disabledReason?: string;
  write: () => Promise<void>;
  download: () => Promise<void>;
}

export interface PanelProps {
  ctx: TableContext;
  executor: ReturnType<typeof useTaskExecutor>;
  registerTask: (task: PanelTask | null) => void;
  setPageProgress: (p: { done: number; total: number } | null) => void;
  /** 读取选中附件字节的注入实现（App 提供，含按需 URL/重试/缓存） */
  readBytes: (metas: import("../../lib/attachment/io").AttachmentMeta[]) => Promise<Map<string, Uint8Array>>;
  /** 写回实现（App 提供） */
  writeFiles: (files: { name: string; bytes: Uint8Array }[], outputFieldId: string) => Promise<void>;
  /** 输出字段现有附件数 */
  countExisting: (outputFieldId: string) => Promise<number>;
  outputFieldId: string | null;
}
