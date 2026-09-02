// 共享件（复制自生成包 feishu_qr_shortcut/src/validation.ts 并裁剪，识别包只用到这两个）

/** SingleSelect 表单值归一化：{value,label} 对象或字符串两形态（竞品 wwushi 踩坑点） */
export function normalizeSelectValue(v: unknown): string {
  if (typeof v === 'object' && v !== null) {
    const o = v as Record<string, unknown>;
    if (o.value !== undefined) return String(o.value);
    if (o.label !== undefined) return String(o.label);
    return '';
  }
  return v === null || v === undefined ? '' : String(v);
}

/** 附件字段值归一化：FieldSelect 传 Attachment[]；非数组/空数组返回 null（空附件） */
export function normalizeAttachments(v: unknown): Array<Record<string, unknown>> | null {
  if (!Array.isArray(v) || v.length === 0) return null;
  return v.filter((x): x is Record<string, unknown> => typeof x === 'object' && x !== null);
}
