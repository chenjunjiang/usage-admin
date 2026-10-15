// Vercel Node 函数：GET /api/watermark -> 加水印后的图片（PNG/JPG，保留源格式）
// 飞书水印捷径 attachment/url 的数据源：平台服务端 GET 本接口后转存为持久附件。
// 源图来自飞书附件 tmp_url 签名直链（仅飞书系域名白名单），瞬时处理、不落盘
import type { VercelRequest, VercelResponse } from '@vercel/node';
import { renderWatermark, RenderError } from '../lib/render';

// 图片拉取+解码+渲染+编码，放宽到 30s（hobby fluid 上限内）
export const maxDuration = 30;

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'method not allowed' });
    return;
  }
  try {
    const out = await renderWatermark({
      src: String(req.query.src ?? ''),
      type: String(req.query.type ?? 'text'),
      text: String(req.query.text ?? ''),
      pos: String(req.query.pos ?? 'br'),
      size: String(req.query.size ?? 'm'),
      color: String(req.query.color ?? 'white'),
      opacity: String(req.query.opacity ?? '70'),
    });
    res.status(200);
    res.setHeader('Content-Type', out.mime);
    // URL 确定性（同参数恒同图）可放心缓存；平台转存后即不再依赖本 URL
    res.setHeader('Cache-Control', 'public, max-age=86400, immutable');
    res.send(out.buffer);
  } catch (e) {
    if (e instanceof RenderError) {
      res.status(e.status).json({ error: e.message });
    } else {
      res.status(500).json({ error: 'render failed' });
    }
  }
}
