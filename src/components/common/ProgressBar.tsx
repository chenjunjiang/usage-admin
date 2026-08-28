// 执行进度（D6/E4）：逐页确定进度（转图片/水印）或阶段级进度（拆分/合并）
// role="status" + aria-live（D13 无障碍）
import { useTranslation } from "react-i18next";
import { Progress } from "@douyinfe/semi-ui";
import type { Progress as TaskProgress } from "../../lib/task/runner";

interface Props {
  progress: TaskProgress | null;
  /** 逐页进度（可选）：转图片/水印传，拆分/合并不传 */
  pageProgress?: { done: number; total: number } | null;
}

export default function ProgressBar({ progress, pageProgress }: Props) {
  const { t } = useTranslation();
  if (!progress) return null;
  const text =
    progress.stage === "reading"
      ? t("progress.reading")
      : progress.stage === "writing"
        ? t("progress.writing")
        : pageProgress
          ? t("progress.processing", { done: pageProgress.done, total: pageProgress.total })
          : t("progress.processing", { done: "…", total: "…" });
  const percent = pageProgress ? Math.round((pageProgress.done / Math.max(1, pageProgress.total)) * 100) : undefined;
  return (
    <div role="status" aria-live="polite" style={{ padding: "8px 0" }}>
      <div style={{ fontSize: 13, marginBottom: 4 }}>{text}</div>
      {percent !== undefined && <Progress percent={percent} showInfo size="small" aria-valuenow={percent} />}
    </div>
  );
}
