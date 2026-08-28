// 空态（D11）：未选记录 / 选中记录无 PDF / 页数不可用
import { Empty } from "@douyinfe/semi-ui";

interface Props {
  i18nText: string;
}

export default function EmptyState({ i18nText }: Props) {
  return (
    <div style={{ padding: "32px 0", textAlign: "center", color: "var(--semi-color-text-2)", fontSize: 13 }}>
      <Empty description={i18nText} />
    </div>
  );
}
