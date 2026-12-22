// 用量主体假名 tk（design D3，usage_admin tasks 7.1 第二层）
// tk = SHA-256(pepper + tenantKey) 前 16 位小写 hex，附加在渲染 URL（URL 参数名 tk），
// 渲染服务透传为事件的 subject_hash；tenantKey 原文不出沙箱（不进 URL）。
// 口径为假名化而非匿名：pepper 随捷径包公开，持有包者可对已知 tenantKey 比对识别——
// 该边界照抄后台口径对外呈现（listing 文案已披露），不得表述为「不可反推」。
// 格式常量来自权威 schema-constants.json 全量拷贝（与 ingest 校验规则同源，双端对齐）。
import { createHash } from 'node:crypto';
import constants from './schema-constants.json';

/** 固定公开盐（设计即公开——防直接哈希字典比对，不构成机密） */
export const USAGE_PEPPER = 'snapdiff-usage-pepper-v1';

const HEX16 = new RegExp((constants as { hex16: string }).hex16);

/**
 * 计算用量主体假名。
 * tenantKey 缺失（undefined/null/非字符串）或 trim 后为空串 → 返回空串，渲染 URL 不发 tk 键
 * （spec「URL tk 缺失或空串时渲染侧不发键，事件 subject_hash 为空照常入库」）。
 */
export function computeTk(tenantKey: unknown): string {
  if (typeof tenantKey !== 'string') return '';
  const key = tenantKey.trim();
  if (key === '') return '';
  const tk = createHash('sha256').update(USAGE_PEPPER + key, 'utf8').digest('hex').slice(0, 16);
  // 绑定共享格式常量的防御自证（恒真；若常量漂移此处先行暴露）
  return HEX16.test(tk) ? tk : '';
}
