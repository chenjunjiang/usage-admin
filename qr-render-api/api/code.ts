// Vercel Node 函数：GET /api/code -> 码图 PNG
// 飞书字段捷径 attachment/url 的数据源（官方规范：content 必须是公共资源直链，
// 平台服务端 GET 本接口后转存为持久附件）。无鉴权、无状态、确定性输出
// 用量埋点（design D6，tasks 4.1）：USAGE_TELEMETRY=on 时响应后匿名统计上报（档位形状，
// 不含内容）；看门狗上限 −8s；上报失败不影响出图。Preview/未配置即停报
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { waitUntil } from '@vercel/functions';
import { renderCode, RenderError } from '../lib/render';
import { RENDER_MAX_DURATION, isTelemetryEnabled, startRenderSession } from '../lib/telemetry';

// 显式导出函数时长上限（D6 看门狗取同一常量读 −8s 预算；Fluid/默认上限差异由该导出锚定）
export const maxDuration = RENDER_MAX_DURATION;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // 平台侧只会 GET；其他方法直接拒绝（看门狗安装之前，无定时器可清）
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'method not allowed' });
    return;
  }
  // 埋点会话：看门狗在此安装（渲染 try 前）；停报时为 no-op
  const session = startRenderSession({ enabled: isTelemetryEnabled(), waitUntil, query: req.query });
  if (session.enabled) res.setHeader('X-Event-Id', session.eventId); // 生产验证定位用（不含身份信息）
  try {
    const png = await renderCode({
      type: String(req.query.type ?? 'qr'),
      data: String(req.query.data ?? ''),
      size: String(req.query.size ?? '400'),
      ec: String(req.query.ec ?? 'M'),
    });
    session.succeed(); // 清看门狗 + 注册响应后上报（不阻塞响应；deadline 已报则补发 ok=true 自愈）
    res.status(200);
    res.setHeader('Content-Type', 'image/png');
    // URL 确定性（同参数恒同图）可放心缓存；平台转存后即不再依赖本 URL
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    res.send(png);
  } catch (e) {
    session.fail(e); // ok=false + err_kind 判定（RenderError→render / AbortError→upstream_timeout / 其余→other）
    if (e instanceof RenderError) {
      res.status(e.status).json({ error: e.message });
    } else {
      res.status(500).json({ error: 'render failed' });
    }
  }
}
