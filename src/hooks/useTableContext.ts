// 表格上下文 hook：选中记录/附件字段实时监听（官方要求即时响应）
// generation ID 防 stale UI（E11：快速切换记录时丢弃过期的异步结果）
import { useEffect, useRef, useState } from "react";
import {
  bitable,
  FieldType,
  IAttachmentField,
  IFieldMeta,
  ITable,
} from "@lark-base-open/js-sdk";
import { filterPdfAttachments, type AttachmentMeta } from "../lib/attachment/io";
import { resolveSelectedRecordIds, subscribeSelection } from "../lib/selection";
import { renderFirstField } from "../lib/collectViewPdfs";

export interface TableContext {
  table: ITable | null;
  /** 当前选中记录（未选中为 null） */
  recordId: string | null;
  /** 当前表全部附件字段 */
  attachmentFields: IFieldMeta[];
  /** 选中的输入附件字段 */
  inputFieldId: string | null;
  setInputFieldId: (id: string) => void;
  /** 输入字段的 PDF 附件列表 */
  pdfList: AttachmentMeta[];
  /** 列表加载中 */
  loading: boolean;
  /** 当前记录的首字段值（上下文条显示身份用，D3） */
  recordLabel: string | null;
  /** 选中记录数（多选时上下文条提示「已选 N 条」） */
  selectedCount: number;
  /** 上下文代数：每次选中/字段变化 +1，异步结果比对用 */
  generation: number;
}

export function useTableContext(): TableContext {
  const [table, setTable] = useState<ITable | null>(null);
  const [recordId, setRecordId] = useState<string | null>(null);
  const [attachmentFields, setAttachmentFields] = useState<IFieldMeta[]>([]);
  const [inputFieldId, setInputFieldId] = useState<string | null>(null);
  const [pdfList, setPdfList] = useState<AttachmentMeta[]>([]);
  const [recordLabel, setRecordLabel] = useState<string | null>(null);
  const [selectedCount, setSelectedCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [generation, setGeneration] = useState(0);
  const genRef = useRef(0);

  const bump = () => {
    genRef.current += 1;
    setGeneration(genRef.current);
  };

  // 初始化 + 选中变化监听
  useEffect(() => {
    let mounted = true;
    (async () => {
      const t = await bitable.base.getActiveTable();
      if (!mounted) return;
      setTable(t);
      const metas = await t.getFieldMetaListByType(FieldType.Attachment);
      if (!mounted) return;
      setAttachmentFields(metas);
      // 通用初始化配置逻辑（官方）：默认选第一个含 PDF 的附件字段
      if (metas.length > 0) setInputFieldId((cur) => cur ?? metas[0].id);
      const ids = await resolveSelectedRecordIds(t);
      if (!mounted) return;
      setRecordId(ids[0] ?? null);
      setSelectedCount(ids.length);
      bump();
    })();

    // 选中变化实时监听（事件仅作触发信号，重新解析；网格勾选/itemview 均覆盖）
    const off = subscribeSelection(() => {
      void (async () => {
        const t2 = await bitable.base.getActiveTable();
        const ids = await resolveSelectedRecordIds(t2);
        setRecordId(ids[0] ?? null);
        setSelectedCount(ids.length);
        bump();
      })();
    });
    return () => {
      mounted = false;
      off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 选中记录变化 -> 取首字段值作身份标签（D3：上下文条显示操作对象）
  useEffect(() => {
    if (!table || !recordId) {
      setRecordLabel(null);
      return;
    }
    let stale = false;
    void (async () => {
      try {
        const fieldMetas = await table.getFieldMetaList();
        const firstName = fieldMetas[0]?.name ?? "";
        const rec = await table.getRecordById(recordId);
        if (stale) return;
        const raw = (rec.fields as Record<string, unknown>)[firstName];
        setRecordLabel(renderFirstField(raw));
      } catch {
        if (!stale) setRecordLabel(null);
      }
    })();
    return () => {
      stale = true;
    };
  }, [table, recordId]);

  // 输入字段或选中记录变化 -> 重新加载 PDF 列表
  useEffect(() => {
    if (!table || !inputFieldId || !recordId) {
      setPdfList([]);
      return;
    }
    const gen = genRef.current;
    setLoading(true);
    (async () => {
      try {
        const field = await table.getField<IAttachmentField>(inputFieldId);
        const values = (await field.getValue(recordId)) ?? [];
        // stale 检查：代数已变则丢弃结果（E11）
        if (gen !== genRef.current) return;
        setPdfList(filterPdfAttachments(values, recordId));
      } finally {
        if (gen === genRef.current) setLoading(false);
      }
    })();
  }, [table, inputFieldId, recordId, generation]);

  return {
    table,
    recordId,
    recordLabel,
    selectedCount,
    attachmentFields,
    inputFieldId,
    setInputFieldId,
    pdfList,
    loading,
    generation,
  };
}
