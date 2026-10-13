// 共享件（复制自生成包 feishu_qr_shortcut/src/validation.ts 三件 + 识别包 normalizeAttachments）

/** 字段值归一化：string/number 直转；富文本段数组 [{type:'text',text:'...'}] 拼接；对象按 value/link/text 取；未知结构拒绝 */
export function normalizeSourceValue(v: unknown): { ok: true; normalized: string } | { ok: false } {
  if (v === null || v === undefined) return { ok: false };
  if (typeof v === 'string') return { ok: true, normalized: v };
  if (typeof v === 'number') return { ok: true, normalized: String(v) };
  if (Array.isArray(v)) {
    if (v.length === 0) return { ok: false };
    const parts: string[] = [];
    for (const seg of v) {
      if (typeof seg === 'string') {
        parts.push(seg);
      } else if (seg && typeof seg === 'object' && typeof (seg as Record<string, unknown>).text === 'string') {
        parts.push((seg as Record<string, unknown>).text as string);
      } else {
        return { ok: false };
      }
    }
    return { ok: true, normalized: parts.join('') };
  }
  if (typeof v === 'object') {
    const o = v as Record<string, unknown>;
    if (typeof o.value === 'string') return { ok: true, normalized: o.value };
    if (typeof o.value === 'number') return { ok: true, normalized: String(o.value) };
    if (typeof o.link === 'string') return { ok: true, normalized: o.link };
    if (typeof o.text === 'string') return { ok: true, normalized: o.text };
  }
  return { ok: false };
}

/** SingleSelect 表单值归一化：{value,label} 对象或字符串两形态 */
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

/** 附件文件名 sanitize：去路径/换行/Windows 保留字符，截断 40 字符 */
export function sanitizeFileName(text: string): string {
  const cleaned = text
    .replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, '')
    .replace(/[/\\]/g, '-')
    .replace(/[\r\n]+/g, ' ')
    .replace(/[?*:<>|"]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return Array.from(cleaned).slice(0, 40).join('');
}

/** 输出文件名兜底（SPEC v1.8）：原名缺失或清洗后为空 -> watermarked-N.ext */
export function outputFileName(origName: unknown, ext: string, index: number): string {
  const base = typeof origName === 'string' ? sanitizeFileName(origName.replace(/\.[^.]+$/, '')) : '';
  return `${base || `watermarked-${index + 1}`}.${ext}`;
}

/** 提取多维表格 app_token（2026-10-13 凭据架构修复，与生成包同构）：
 *  生产 context 只有 baseID（数字内部 id 无法定位表格），upload_all 的 parent_node
 *  必须是 app_token —— 由用户在配置表单粘贴表格链接后正则提取 */
export function extractAppToken(input: string): string | null {
  const trimmed = (input || '').trim();
  if (!trimmed) return null;
  const linkMatch = trimmed.match(/\/base\/([A-Za-z0-9]+)/);
  if (linkMatch) return linkMatch[1];
  // 裸 token：字母开头的字母数字串，排除纯数字 baseID；显式拒绝飞书其他 id 约定前缀（防误填）
  if (/^(tbl|vew|rec|fld)[A-Za-z0-9]*$/.test(trimmed)) return null;
  if (/^[A-Za-z][A-Za-z0-9]{14,}$/.test(trimmed)) return trimmed;
  return null;
}
