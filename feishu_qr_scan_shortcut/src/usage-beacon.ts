// 匿名执行统计 beacon（design D8 第二层，usage_admin tasks 7.2）
// 识别捷径 execute 结束时经令牌通道上报：仅 event_id / product_line=scan / action=decode / ok
// 四字段——不含 subject_hash、图片内容、tmp_url、网络地址（spec「scan beacon 为匿名上报」）。
// 失败隔离契约：短超时、不重试、吞错、不影响 execute 返回值（spec 同名 Scenario）。
// 外联域名 admin.snapdiff.app 已在注册代码 basekit.addDomainList 声明（index.ts）。
import { randomBytes } from 'node:crypto';
import constants from './schema-constants.json';

const HEX16 = new RegExp((constants as { hex16: string }).hex16);

/** ingest 端点（admin 站点同域） */
export const TELEMETRY_URL = 'https://admin.snapdiff.app/api/track';

/** scan 线生产令牌（随包公开为 spec 既定边界；伪造面由 ingest 按线日写入上限收敛） */
export const TELEMETRY_TOKEN = '095c45a8734143f9b22218c7be8bcf27';

/** 短超时预算（秒）：beacon 不拖慢识别主流程的可感知上限 */
export const BEACON_TIMEOUT_SEC = 2.5;

/** 生成事件 id：16 位小写 hex（三类生成端统一，与共享 hex16 常量同源） */
export function newEventId(): string {
  const id = randomBytes(8).toString('hex');
  // 绑定共享格式常量的防御自证（恒真；若常量漂移此处先行暴露）
  return HEX16.test(id) ? id : '';
}

/**
 * 上报 decode 匿名统计。fetchFn 由调用侧注入（沙箱传 context.fetch 绑定，白名单包装；
 * 测试传 stub）。任何失败（网络/超时/4xx/5xx）静默吞掉，绝不抛出。
 */
export async function sendDecodeBeacon(fetchFn: typeof fetch, ok: boolean): Promise<void> {
  try {
    const body = JSON.stringify({
      event_id: newEventId(),
      product_line: 'scan',
      action: 'decode',
      ok,
    });
    await fetchFn(TELEMETRY_URL, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${TELEMETRY_TOKEN}`,
      },
      body,
      signal: AbortSignal.timeout(BEACON_TIMEOUT_SEC * 1000),
    });
    // 不读响应、不重试：429（触顶）/4xx/5xx 一律忽略（统计尽力而为）
  } catch {
    // 吞错：beacon 失败绝不影响 execute 返回值（spec「scan beacon 失败隔离」）
  }
}
