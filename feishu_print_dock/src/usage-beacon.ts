// 匿名使用统计 beacon（design D8，usage_admin tasks 5.1）
// 打印台浏览器通道：页面访问与关键功能使用时向 ingest 发送匿名 beacon（sendBeacon text/plain）。
// 字段封闭：仅 event_id / product_line / action / ok 四字段——不含 subject_hash、env、ts、
// subject_kind、页面 URL、referrer 或任何文档内容（spec 红线，单测兜底）。
// 失败隔离：sendBeacon 天然 fire-and-forget；任何异常吞掉，绝不影响打印/写回主流程。
import constants from './schema-constants.json';

const HEX16 = new RegExp((constants as { hex16: string }).hex16);

/** ingest 端点（admin 站点；浏览器 Origin 通道凭 print-dock.snapdiff.app 白名单放行） */
export const TELEMETRY_URL = 'https://admin.snapdiff.app/api/track';

/** 原始体积前置上限（spec：beacon 2KB 前置检查） */
export const BEACON_MAX_BYTES = 2048;

/** action 白名单（权威 schema print_dock 线枚举） */
const ACTIONS: ReadonlySet<string> = new Set(
  (constants as { lines: Record<string, { actions?: string[] }> }).lines.print_dock?.actions ?? [],
);

/** 生成事件 id：16 位小写 hex（三类生成端统一，与共享 hex16 常量同源） */
export function newEventId(): string {
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  const id = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return HEX16.test(id) ? id : '';
}

/**
 * 上报匿名统计事件。action 必须在权威 schema 枚举内（越界直接忽略）；
 * 任何失败（枚举越界/体积超限/sendBeacon 不存在或抛错）静默忽略。
 */
export function trackEvent(action: string, ok: boolean): void {
  try {
    if (!ACTIONS.has(action)) return;
    const body = JSON.stringify({
      event_id: newEventId(),
      product_line: 'print_dock',
      action,
      ok,
    });
    if (new TextEncoder().encode(body).byteLength > BEACON_MAX_BYTES) return;
    const blob = new Blob([body], { type: 'text/plain' });
    if (typeof navigator === 'undefined' || typeof navigator.sendBeacon !== 'function') return;
    navigator.sendBeacon(TELEMETRY_URL, blob);
  } catch {
    // 吞错：beacon 失败绝不影响打印/写回主流程
  }
}
