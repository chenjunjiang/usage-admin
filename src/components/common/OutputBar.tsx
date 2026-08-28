// 底部动作栏：输出字段选择（排除输入字段）+ 写回（覆盖确认 D9）+ 下载
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, Modal, Select, Typography } from "@douyinfe/semi-ui";
import type { IFieldMeta } from "@lark-base-open/js-sdk";

interface Props {
  fields: IFieldMeta[];
  excludeFieldId: string | null;
  outputFieldId: string | null;
  onOutputFieldChange: (id: string) => void;
  canExecute: boolean;
  disabledReason?: string;
  running: boolean;
  onWrite: () => Promise<void>;
  onDownload: () => Promise<void>;
  /** 读输出字段现有附件数（覆盖确认依据） */
  countExisting: () => Promise<number>;
  /** setValue 语义（T2 PoC 结论前默认 replace 安全文案） */
  writeSemantics?: "replace" | "append";
}

export default function OutputBar({
  fields,
  excludeFieldId,
  outputFieldId,
  onOutputFieldChange,
  canExecute,
  disabledReason,
  running,
  onWrite,
  onDownload,
  countExisting,
  writeSemantics = "replace",
}: Props) {
  const { t } = useTranslation();
  const [confirm, setConfirm] = useState<{ existing: number } | null>(null);
  const sameField = !!outputFieldId && outputFieldId === excludeFieldId;

  const handleWrite = async () => {
    const existing = await countExisting();
    if (existing > 0) {
      setConfirm({ existing });
      return;
    }
    await onWrite();
  };

  const writeDisabled = !canExecute || running || !outputFieldId || sameField;
  const reason = sameField
    ? t("output.sameFieldError")
    : !outputFieldId
      ? t("output.needField")
      : disabledReason;

  return (
    <div style={{ borderTop: "1px solid var(--semi-color-border)", padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <Select
          style={{ flex: 1 }}
          placeholder={t("output.needField")}
          value={outputFieldId ?? undefined}
          onChange={(v) => onOutputFieldChange(v as string)}
          aria-label={t("output.field")}
        >
          {fields
            .filter((f) => f.id !== excludeFieldId)
            .map((f) => (
              <Select.Option key={f.id} value={f.id}>
                {f.name}
              </Select.Option>
            ))}
        </Select>
        <Button onClick={onDownload} disabled={!canExecute || running}>
          {t("output.download")}
        </Button>
        <Button theme="solid" onClick={handleWrite} disabled={writeDisabled} loading={running}>
          {t("output.write")}
        </Button>
      </div>
      {reason && (
        <Typography.Text size="small" type={sameField ? "danger" : "secondary"}>
          {reason}
        </Typography.Text>
      )}

      <Modal
        title={t("overwrite.title")}
        visible={confirm !== null}
        onCancel={() => setConfirm(null)}
        footer={
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <Button onClick={() => setConfirm(null)}>{t("overwrite.cancel")}</Button>
            <Button
              onClick={async () => {
                setConfirm(null);
                await onDownload();
              }}
            >
              {t("overwrite.toDownload")}
            </Button>
            <Button
              theme="solid"
              type="warning"
              onClick={async () => {
                setConfirm(null);
                await onWrite();
              }}
            >
              {t("overwrite.confirm")}
            </Button>
          </div>
        }
      >
        {confirm &&
          (writeSemantics === "replace"
            ? t("overwrite.replace", { field: fields.find((f) => f.id === outputFieldId)?.name ?? "", count: confirm.existing })
            : t("overwrite.append", { field: fields.find((f) => f.id === outputFieldId)?.name ?? "", count: confirm.existing }))}
      </Modal>
    </div>
  );
}
