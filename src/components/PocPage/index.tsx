// T2 go/no-go PoC：6 项 SDK 行为实测（E10）
// 在真实边栏运行，结果输出到页面日志，用户复制回传后落 docs/poc/setValue-poc.md
// 前置：测试表需有「附件」输入字段（几个 PDF）+「处理结果」输出附件字段 + 选中一条记录
import { useEffect, useState } from "react";
import { bitable, FieldType, IAttachmentField, IFieldMeta } from "@lark-base-open/js-sdk";
import { resolveSelectedRecordIds, subscribeSelection } from "../../lib/selection";
import { Button, Select, Checkbox } from "@douyinfe/semi-ui";

interface LogLine {
  tag: "info" | "ok" | "fail" | "warn";
  text: string;
}

function makeFile(name: string, size: number): File {
  // 生成指定大小的测试文件（零填充，zip 不可压缩场景无关）
  return new File([new Uint8Array(size)], name, { type: "application/pdf" });
}

export default function PocPage() {
  const [fields, setFields] = useState<IFieldMeta[]>([]);
  const [inputFieldId, setInputFieldId] = useState<string>();
  const [outputFieldId, setOutputFieldId] = useState<string>();
  const [recordId, setRecordId] = useState<string>();
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [includeBigFile, setIncludeBigFile] = useState(false);
  const [busy, setBusy] = useState(false);

  const log = (tag: LogLine["tag"], text: string) =>
    setLogs((prev) => [...prev, { tag, text }]);

  const refreshSelection = async () => {
    const table = await bitable.base.getActiveTable();
    const ids = await resolveSelectedRecordIds(table);
    if (ids.length > 0) {
      setRecordId(ids[0]);
      log("info", `选中解析 -> ${ids.length} 条（操作第 1 条 ${ids[0]}）`);
      return;
    }
    // PoC 专用兜底：无选中时用视图首条记录（仅测试表环境）
    try {
      const views = await table.getViewMetaList();
      const view = await table.getViewById(views[0].id);
      const visible = (await view.getVisibleRecordIdList()).filter((x): x is string => !!x);
      if (visible.length > 0) {
        setRecordId(visible[0]);
        log("info", `选中解析 -> 无显式选中，PoC 兜底使用视图首条 ${visible[0]}`);
        return;
      }
    } catch (e) {
      log("warn", `视图兜底失败：${e instanceof Error ? e.message : String(e)}`);
    }
    setRecordId(undefined);
    log("info", "选中解析 -> （未选中，请勾行首复选框）");
  };

  useEffect(() => {
    (async () => {
      const table = await bitable.base.getActiveTable();
      const metas = await table.getFieldMetaListByType(FieldType.Attachment);
      setFields(metas);
      log("info", `当前表字段（附件类型）${metas.length} 个`);
      await refreshSelection();
    })();
    // 选中变化实时监听（事件仅作触发信号，重新解析）
    const off = subscribeSelection(() => void refreshSelection());
    return () => off();
  }, []);

  const getField = async (id: string) => {
    const table = await bitable.base.getActiveTable();
    return table.getField<IAttachmentField>(id);
  };

  // T2-1 setValue 语义：替换 or 追加；File[] 多文件行为
  const testSetValueSemantics = async (fid?: string, rid?: string) => {
    const useFid = outputFieldId ?? fid;
    const useRid = recordId ?? rid;
    if (!useFid || !useRid) return log("fail", "T2-1 需要输出字段 + 选中记录");
    const field = await getField(useFid);
    await field.setValue(useRid, makeFile("poc-a.pdf", 100));
    let vals = (await field.getValue(useRid)) ?? [];
    const afterA = vals.map((v) => v.name).join(",");
    await field.setValue(useRid, makeFile("poc-b.pdf", 100));
    vals = (await field.getValue(useRid)) ?? [];
    const afterB = vals.map((v) => v.name).join(",");
    const semantics = vals.length === 1 && vals[0].name === "poc-b.pdf" ? "替换" : vals.length === 2 ? "追加" : "未知";
    log(semantics === "未知" ? "warn" : "ok", `T2-1 setValue 语义 = ${semantics}（写 a 后 [${afterA}]；写 b 后 [${afterB}]）`);
    // File[] 一次多文件
    await field.setValue(useRid, [makeFile("poc-c1.pdf", 100), makeFile("poc-c2.pdf", 100)]);
    vals = (await field.getValue(useRid)) ?? [];
    log("ok", `T2-1b File[] 一次 2 文件 -> getValue ${vals.length} 个：[${vals.map((v) => v.name).join(",")}]`);
  };

  // T2-2 单元格附件数上限（梯度尝试）
  const testCellLimit = async (fid?: string, rid?: string) => {
    const useFid = outputFieldId ?? fid;
    const useRid = recordId ?? rid;
    if (!useFid || !useRid) return log("fail", "T2-2 需要输出字段 + 选中记录");
    const field = await getField(useFid);
    for (const n of [150, 100, 60, 30]) {
      try {
        const files = Array.from({ length: n }, (_, i) => makeFile(`poc-n${i}.pdf`, 10));
        await field.setValue(useRid, files);
        const vals = (await field.getValue(useRid)) ?? [];
        log("ok", `T2-2 一次写入 ${n} 个成功，getValue 返回 ${vals.length} 个`);
        if (vals.length < n) log("warn", `T2-2 实际可见数 < 写入数，单元格上限可能在 ${vals.length} 附近`);
        return;
      } catch (e) {
        log("warn", `T2-2 一次写入 ${n} 个失败：${e instanceof Error ? e.message : String(e)}`);
      }
    }
    log("fail", "T2-2 全部梯度失败（连 30 个都写不进）");
  };

  // T2-3 单附件上传大小上限（大文件，慢，默认不勾）
  const testSizeLimit = async (fid?: string) => {
    const useFid = outputFieldId ?? fid;
    if (!useFid || !recordId) return log("fail", "T2-3 需要输出字段 + 选中记录");
    const field = await getField(useFid);
    for (const mb of [10, 30, 50, 100, 200]) {
      try {
        log("info", `T2-3 尝试上传 ${mb}MB…`);
        await field.setValue(recordId, makeFile(`poc-${mb}mb.pdf`, mb * 1024 * 1024));
        log("ok", `T2-3 ${mb}MB 上传成功`);
      } catch (e) {
        log("warn", `T2-3 ${mb}MB 失败：${e instanceof Error ? e.message : String(e)}`);
        return;
      }
    }
    log("ok", "T2-3 200MB 仍可上传（未触上限）");
  };

  // T2-4 视图行序语义 + T2-5 批量读取 + T2-6 首字段渲染
  const testViewAndBatch = async () => {
    const table = await bitable.base.getActiveTable();
    // T2-4
    const views = await table.getViewMetaList();
    const view = await table.getViewById(views[0].id);
    const ids = (await view.getVisibleRecordIdList()).filter((id): id is string => !!id);
    log("ok", `T2-4 视图「${views[0].name}」recordIdList 前 5：${ids.slice(0, 5).join(", ")}（共 ${ids.length} 条，请肉眼对照视图顺序）`);
    // T2-5
    const res = await table.getRecords({ pageSize: 10 });
    log("ok", `T2-5 getRecords 批量返回 ${res.records.length} 条（pageSize=10, hasMore=${res.hasMore}）`);
    // T2-6 首字段渲染
    const fieldMetas = await table.getFieldMetaList();
    const first = fieldMetas[0];
    for (const rec of res.records.slice(0, 5)) {
      const raw = (rec.fields as Record<string, unknown>)[first.name] ?? (rec.fields as Record<string, unknown>)[first.id];
      const asText = typeof raw === "string" ? raw : Array.isArray(raw) ? raw.map((v) => (typeof v === "object" && v && "text" in v ? (v as { text: string }).text : JSON.stringify(v))).join(",") : JSON.stringify(raw);
      log("info", `T2-6 首字段「${first.name}」(type=${first.type}) 值类型=${Array.isArray(raw) ? "array" : typeof raw} -> 渲染文本: ${String(asText).slice(0, 40)}`);
    }
  };

  const runAll = async (autoOutputFieldId?: string) => {
    setBusy(true);
    setLogs([]);
    try {
      const fid = outputFieldId ?? autoOutputFieldId;
      if (fid && !outputFieldId) setOutputFieldId(fid);
      await testSetValueSemantics(fid);
      await testCellLimit(fid);
      if (includeBigFile) await testSizeLimit(fid);
      else log("info", "T2-3 大文件测试未勾选，跳过");
      await testViewAndBatch();
      log("ok", "全部 PoC 完成，请点「复制结果」回传");
    } catch (e) {
      log("fail", `PoC 中断：${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  // 结果镜像到 localStorage（供同源标签页读取，自动化驱动用）
  useEffect(() => {
    try {
      localStorage.setItem("pt-poc-results", JSON.stringify(logs));
    } catch { /* ignore */ }
  }, [logs]);

  // 自驱动模式：localStorage pt-autorun=1 时自动选最后一个附件字段并运行
  const autoRan = useState(false);
  useEffect(() => {
    if (autoRan[0] || busy || fields.length === 0 || !recordId) return;
    try {
      if (localStorage.getItem("pt-autorun") === "1") {
        autoRan[1](true);
        const fid = fields[fields.length - 1].id;
        void runAll(fid);
      }
    } catch { /* ignore */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fields, recordId]);

  const copyResults = () => {
    const text = logs.map((l) => `[${l.tag}] ${l.text}`).join("\n");
    void navigator.clipboard.writeText(text);
  };

  return (
    <main style={{ padding: 12, fontSize: 13 }}>
      <h4>T2 SDK 行为 PoC（go/no-go 检查点）</h4>
      <p style={{ color: "#8f959e" }}>⚠️ 请只在测试表上运行，会往输出字段写入 poc-*.pdf 测试文件</p>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, margin: "12px 0" }}>
        <Select placeholder="输入附件字段（参考用）" value={inputFieldId} onChange={(v) => setInputFieldId(v as string)}>
          {fields.map((f) => <Select.Option key={f.id} value={f.id}>{f.name}</Select.Option>)}
        </Select>
        <Select placeholder="输出附件字段（将写入测试文件）" value={outputFieldId} onChange={(v) => setOutputFieldId(v as string)}>
          {fields.map((f) => <Select.Option key={f.id} value={f.id}>{f.name}</Select.Option>)}
        </Select>
        <Checkbox checked={includeBigFile} onChange={(e) => setIncludeBigFile(!!e.target.checked)}>
          包含大文件上传测试（10-200MB，较慢）
        </Checkbox>
        <div style={{ display: "flex", gap: 8 }}>
          <Button theme="solid" onClick={() => void runAll()} disabled={busy || !outputFieldId || !recordId}>
            {busy ? "运行中…" : "运行全部 PoC"}
          </Button>
          <Button onClick={copyResults}>复制结果</Button>
        </div>
        {!recordId && (
          <p style={{ color: "#f54a45" }}>
            请勾选行首复选框选中记录{" "}
            <Button size="small" type="primary" onClick={() => void refreshSelection()}>重新读取</Button>
          </p>
        )}
      </div>
      <div style={{ background: "#f5f7fa", borderRadius: 6, padding: 10, maxHeight: 320, overflow: "auto", fontFamily: "monospace", fontSize: 12 }}>
        {logs.map((l, i) => (
          <div key={i} style={{ color: l.tag === "fail" ? "#f54a45" : l.tag === "ok" ? "#34c724" : l.tag === "warn" ? "#ff8800" : "#646a73" }}>
            [{l.tag}] {l.text}
          </div>
        ))}
      </div>
    </main>
  );
}
