// 通用小工具：常量时间字符串比较、多值头取首值
import { createHash, timingSafeEqual } from 'node:crypto';

/**
 * 常量时间字符串比较：两侧先做 SHA-256 归一长度再 timingSafeEqual
 * （令牌/密钥比对统一走这里；摘要比较不泄露长度与前缀信息）
 */
export function timingSafeStringEqual(a: string, b: string): boolean {
  const ha = createHash('sha256').update(a, 'utf8').digest();
  const hb = createHash('sha256').update(b, 'utf8').digest();
  return timingSafeEqual(ha, hb);
}

/** HTTP 头可能是 string | string[] | undefined，统一取首值 */
export function firstOf(value: string | string[] | undefined): string | undefined {
  if (value === undefined) return undefined;
  return Array.isArray(value) ? value[0] : value;
}
