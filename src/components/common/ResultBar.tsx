// 结果条（D7）：持久存在直到下次操作，成功绿/失败红
import { useTranslation } from "react-i18next";
import { Banner, Button, Typography } from "@douyinfe/semi-ui";
import type { ResultState } from "../../hooks/useTaskExecutor";

interface Props {
  result: ResultState | null;
  successText?: string;
  onDownloadAgain?: () => void;
  onClose: () => void;
}

export default function ResultBar({ result, successText, onDownloadAgain, onClose }: Props) {
  const { t } = useTranslation();
  if (!result) return null;
  return (
    <div role="status" aria-live="polite">
      <Banner
        type={result.ok ? "success" : "danger"}
        closeIcon={null}
        description={
          <span style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <Typography.Text size="small">
              {result.ok ? successText ?? result.message : t("result.fail", { message: result.message })}
            </Typography.Text>
            {result.ok && onDownloadAgain && (
              <Button size="small" type="tertiary" onClick={onDownloadAgain}>
                {t("result.downloadAgain")}
              </Button>
            )}
            <Button size="small" type="tertiary" onClick={onClose} aria-label="close">
              ×
            </Button>
          </span>
        }
      />
    </div>
  );
}
