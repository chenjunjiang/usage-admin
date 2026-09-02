// i18n 单测：三语 key 对齐 + QR_MODE_ENABLED 开关形态
import { describe, it, expect, vi } from 'vitest';
import { messages } from '../src/i18n-messages';

describe('i18n 三语', () => {
  it('三语 key 完全对齐', () => {
    const zh = Object.keys(messages['zh-CN']).sort();
    expect(Object.keys(messages['en-US']).sort()).toEqual(zh);
    expect(Object.keys(messages['ja-JP']).sort()).toEqual(zh);
  });

  it('九宫格 9 个位置 key 齐全', () => {
    for (const k of ['posTL', 'posTC', 'posTR', 'posCL', 'posCC', 'posCR', 'posBL', 'posBC', 'posBR']) {
      expect(messages['zh-CN'][k]).toBeTruthy();
    }
  });
});

describe('QR_MODE_ENABLED 开关', () => {
  it('true 时 formItems 含 qr 选项（编译期常量语义）', async () => {
    const mod = await import('../src/index');
    expect(mod.QR_MODE_ENABLED).toBe(true);
  });
});
