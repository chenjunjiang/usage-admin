// i18n-messages 单测：三语 key 对齐 + ⚠️ 状态文案约定
import { describe, it, expect } from 'vitest';
import { messages } from '../src/i18n-messages';

describe('i18n 三语', () => {
  it('三语 key 完全对齐', () => {
    const zh = Object.keys(messages['zh-CN']).sort();
    expect(Object.keys(messages['en-US']).sort()).toEqual(zh);
    expect(Object.keys(messages['ja-JP']).sort()).toEqual(zh);
  });

  it('四条 ⚠️ 状态文案均带固定前缀（下游过滤锚点）', () => {
    for (const lang of ['zh-CN', 'en-US', 'ja-JP'] as const) {
      for (const key of ['warnNotImage', 'warnNoCode', 'warnOversize', 'warnCorrupt']) {
        expect(messages[lang][key].startsWith('⚠️')).toBe(true);
      }
    }
  });

  it('option label 三 key 存在（codeType 表单）', () => {
    for (const key of ['optAuto', 'optQr', 'optBarcode']) {
      expect(messages['zh-CN'][key]).toBeTruthy();
    }
  });
});
