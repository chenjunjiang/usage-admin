// 选中记录解析（SDK 实测：getSelection 的 recordId 仅 itemview 返回）
// 网格视图 -> getActiveView().getSelectedRecordIdList()（勾选行）；itemview -> getSelection().recordId
import { bitable, ITable, IView } from "@lark-base-open/js-sdk";

interface GridViewSelection {
  getSelectedRecordIdList?: () => Promise<(string | undefined)[]>;
}

/**
 * 解析当前选中的记录 id 列表（网格勾选 + itemview 兜底）
 * 返回空数组 = 未选中任何记录
 */
export async function resolveSelectedRecordIds(table: ITable): Promise<string[]> {
  try {
    const view = (await table.getActiveView()) as IView & GridViewSelection;
    if (typeof view.getSelectedRecordIdList === "function") {
      const list = await view.getSelectedRecordIdList();
      const ids = (list ?? []).filter((id): id is string => !!id);
      if (ids.length > 0) return ids;
    }
  } catch {
    // 非网格视图不支持该 API，走 itemview 兜底
  }
  const sel = await bitable.base.getSelection();
  return sel.recordId ? [sel.recordId] : [];
}

/**
 * 订阅选中变化（payload 不含完整记录列表，仅作触发信号，回调内重新解析）
 * 返回取消订阅函数
 */
export function subscribeSelection(onChange: () => void): () => void {
  return bitable.base.onSelectionChange(() => onChange());
}
