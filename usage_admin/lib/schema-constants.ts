// 封闭 schema 常量（权威源：本目录 schema-constants.json，兄弟仓字节一致全量拷贝本文件）
// 校验和断言见 tests/contract.test.ts（usage_admin 的 test:contract 套件）
import constants from './schema-constants.json';

export interface ParamRule {
  enum?: string[];
  oneOf?: (string | { intRange: [number, number] })[];
}

export interface LineSpec {
  channel: 'server' | 'browser';
  actions: string[];
  params: Record<string, ParamRule> | null;
}

export const SCHEMA = {
  version: constants.schemaVersion as number,
  /** 当期纳入 test:contract 校验的兄弟仓清单（批次 D/E/G 落地后更新；空=仅权威自检） */
  contractScope: constants.contractScope as { repo: string; path: string }[],
  topLevelAllowed: constants.topLevelAllowed as string[],
  clientForbidden: constants.clientForbidden as string[],
  errKindEnum: constants.errKindEnum as string[],
  hex16: new RegExp(constants.hex16),
  tenantKeyLines: constants.tenantKeyLines as string[],
  lines: constants.lines as Record<string, LineSpec>,
};

/** 校验单个参数值：enum 直接比对；intRange 要求纯数字字符串且在闭区间内（cmp 的 edge 用） */
export function validateParamValue(rule: ParamRule, value: unknown): boolean {
  if (typeof value !== 'string') return false;
  if (rule.enum) return rule.enum.includes(value);
  if (rule.oneOf) {
    return rule.oneOf.some((opt) =>
      typeof opt === 'string' ? value === opt : /^\d+$/.test(value) && Number(value) >= opt.intRange[0] && Number(value) <= opt.intRange[1],
    );
  }
  return false;
}
