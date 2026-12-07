"use strict";
// 共享件（复制自生成包 feishu_qr_shortcut/src/validation.ts 三件 + 识别包 normalizeAttachments）
Object.defineProperty(exports, "__esModule", { value: true });
exports.outputFileName = exports.sanitizeFileName = exports.normalizeAttachments = exports.normalizeSelectValue = exports.normalizeSourceValue = void 0;
/** 字段值归一化：string/number 直转；富文本段数组 [{type:'text',text:'...'}] 拼接；对象按 value/link/text 取；未知结构拒绝 */
function normalizeSourceValue(v) {
    if (v === null || v === undefined)
        return { ok: false };
    if (typeof v === 'string')
        return { ok: true, normalized: v };
    if (typeof v === 'number')
        return { ok: true, normalized: String(v) };
    if (Array.isArray(v)) {
        if (v.length === 0)
            return { ok: false };
        const parts = [];
        for (const seg of v) {
            if (typeof seg === 'string') {
                parts.push(seg);
            }
            else if (seg && typeof seg === 'object' && typeof seg.text === 'string') {
                parts.push(seg.text);
            }
            else {
                return { ok: false };
            }
        }
        return { ok: true, normalized: parts.join('') };
    }
    if (typeof v === 'object') {
        const o = v;
        if (typeof o.value === 'string')
            return { ok: true, normalized: o.value };
        if (typeof o.value === 'number')
            return { ok: true, normalized: String(o.value) };
        if (typeof o.link === 'string')
            return { ok: true, normalized: o.link };
        if (typeof o.text === 'string')
            return { ok: true, normalized: o.text };
    }
    return { ok: false };
}
exports.normalizeSourceValue = normalizeSourceValue;
/** SingleSelect 表单值归一化：{value,label} 对象或字符串两形态 */
function normalizeSelectValue(v) {
    if (typeof v === 'object' && v !== null) {
        const o = v;
        if (o.value !== undefined)
            return String(o.value);
        if (o.label !== undefined)
            return String(o.label);
        return '';
    }
    return v === null || v === undefined ? '' : String(v);
}
exports.normalizeSelectValue = normalizeSelectValue;
/** 附件字段值归一化：FieldSelect 传 Attachment[]；非数组/空数组返回 null（空附件） */
function normalizeAttachments(v) {
    if (!Array.isArray(v) || v.length === 0)
        return null;
    return v.filter((x) => typeof x === 'object' && x !== null);
}
exports.normalizeAttachments = normalizeAttachments;
/** 附件文件名 sanitize：去路径/换行/Windows 保留字符，截断 40 字符 */
function sanitizeFileName(text) {
    const cleaned = text
        .replace(/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//, '')
        .replace(/[/\\]/g, '-')
        .replace(/[\r\n]+/g, ' ')
        .replace(/[?*:<>|"]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
    return Array.from(cleaned).slice(0, 40).join('');
}
exports.sanitizeFileName = sanitizeFileName;
/** 输出文件名兜底（SPEC v1.8）：原名缺失或清洗后为空 -> compressed-N.ext */
function outputFileName(origName, ext, index) {
    const base = typeof origName === 'string' ? sanitizeFileName(origName.replace(/\.[^.]+$/, '')) : '';
    return `${base || `compressed-${index + 1}`}.${ext}`;
}
exports.outputFileName = outputFileName;
//# sourceMappingURL=data:application/json;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoidmFsaWRhdGlvbi5qcyIsInNvdXJjZVJvb3QiOiIiLCJzb3VyY2VzIjpbIi4uLy4uLy4uL3NyYy92YWxpZGF0aW9uLnRzIl0sIm5hbWVzIjpbXSwibWFwcGluZ3MiOiI7QUFBQSxpRkFBaUY7OztBQUVqRixnR0FBZ0c7QUFDaEcsU0FBZ0Isb0JBQW9CLENBQUMsQ0FBVTtJQUM3QyxJQUFJLENBQUMsS0FBSyxJQUFJLElBQUksQ0FBQyxLQUFLLFNBQVM7UUFBRSxPQUFPLEVBQUUsRUFBRSxFQUFFLEtBQUssRUFBRSxDQUFDO0lBQ3hELElBQUksT0FBTyxDQUFDLEtBQUssUUFBUTtRQUFFLE9BQU8sRUFBRSxFQUFFLEVBQUUsSUFBSSxFQUFFLFVBQVUsRUFBRSxDQUFDLEVBQUUsQ0FBQztJQUM5RCxJQUFJLE9BQU8sQ0FBQyxLQUFLLFFBQVE7UUFBRSxPQUFPLEVBQUUsRUFBRSxFQUFFLElBQUksRUFBRSxVQUFVLEVBQUUsTUFBTSxDQUFDLENBQUMsQ0FBQyxFQUFFLENBQUM7SUFDdEUsSUFBSSxLQUFLLENBQUMsT0FBTyxDQUFDLENBQUMsQ0FBQyxFQUFFO1FBQ3BCLElBQUksQ0FBQyxDQUFDLE1BQU0sS0FBSyxDQUFDO1lBQUUsT0FBTyxFQUFFLEVBQUUsRUFBRSxLQUFLLEVBQUUsQ0FBQztRQUN6QyxNQUFNLEtBQUssR0FBYSxFQUFFLENBQUM7UUFDM0IsS0FBSyxNQUFNLEdBQUcsSUFBSSxDQUFDLEVBQUU7WUFDbkIsSUFBSSxPQUFPLEdBQUcsS0FBSyxRQUFRLEVBQUU7Z0JBQzNCLEtBQUssQ0FBQyxJQUFJLENBQUMsR0FBRyxDQUFDLENBQUM7YUFDakI7aUJBQU0sSUFBSSxHQUFHLElBQUksT0FBTyxHQUFHLEtBQUssUUFBUSxJQUFJLE9BQVEsR0FBK0IsQ0FBQyxJQUFJLEtBQUssUUFBUSxFQUFFO2dCQUN0RyxLQUFLLENBQUMsSUFBSSxDQUFFLEdBQStCLENBQUMsSUFBYyxDQUFDLENBQUM7YUFDN0Q7aUJBQU07Z0JBQ0wsT0FBTyxFQUFFLEVBQUUsRUFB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