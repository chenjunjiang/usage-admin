// i18n 单测：三语 key 对齐 + 压缩表单关键 key 齐全（对齐水印包 i18n 测试口径）
import { describe, it, expect } from 'vitest';
import { messages } from '../src/i18n-messages';

describe('i18n 三语', () => {
  it('三语 key 完全对齐', () => {
    const zh = Object.keys(messages['zh-CN']).sort();
    expect(Object.keys(messages['en-US']).sort()).toEqual(zh);
    expect(Object.keys(messages['ja-JP']).sort()).toEqual(zh);
  });

  it('压缩表单关键 key 齐全', () => {
    for (const k of ['source', 'maxEdge', 'edgeKeep', 'edgeCustom', 'edgeCustomVal', 'quality', 'qHigh', 'qMid', 'qLow', 'outFmt', 'fmtKeep', 'fmtJpg']) {
      expect(messages['zh-CN'][k as keyof (typeof messages)['zh-CN']]).toBeTruthy();
    }
  });

  it('质量档 label 含仅 JPG 生效附注（SPEC P2 放行条件）', () => {
    expect(messages['zh-CN'].quality).toContain('JPG');
    expect(messages['en-US'].quality).toContain('JPG');
    expect(messages['ja-JP'].quality).toContain('JPG');
  });
});
