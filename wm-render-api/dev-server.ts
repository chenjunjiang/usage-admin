// 本地验证服务：npm run dev（WM_DEV_LOCAL=1 允许 localhost 源图）后 curl 出图
// 与 api/watermark.ts 共用同一渲染核心（lib/render），参数语义完全一致
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renderWatermark, RenderError } from './lib/render';

const PORT = Number(process.env.PORT || 3002);

http
  .createServer(async (req, res) => {
    const u = new URL(req.url ?? '/', `http://localhost:${PORT}`);
    // 本地图源：GET /fixtures/<文件名>（仅 WM_DEV_LOCAL，供 src=http://localhost:PORT/fixtures/xx.png 联调）
    if (u.pathname.startsWith('/fixtures/') && process.env.WM_DEV_LOCAL === '1') {
      try {
        const img = readFileSync(join(__dirname, '__tests__', 'fixtures', u.pathname.slice('/fixtures/'.length)));
        res.writeHead(200, { 'Content-Type': 'image/png' });
        res.end(img);
      } catch {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'fixture not found' }));
      }
      return;
    }
    if (u.pathname !== '/api/watermark') {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'not found' }));
      return;
    }
    // 与 api/watermark.ts 对齐：仅允许 GET（平台服务端拉取行为）
    if (req.method !== 'GET') {
      res.writeHead(405, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'method not allowed' }));
      return;
    }
    try {
      const out = await renderWatermark({
        src: u.searchParams.get('src') ?? '',
        type: u.searchParams.get('type') ?? 'text',
        text: u.searchParams.get('text') ?? '',
        pos: u.searchParams.get('pos') ?? 'br',
        size: u.searchParams.get('size') ?? 'm',
        color: u.searchParams.get('color') ?? 'white',
        opacity: u.searchParams.get('opacity') ?? '70',
      });
      res.writeHead(200, {
        'Content-Type': out.mime,
        'Cache-Control': 'public, max-age=86400, immutable',
      });
      res.end(out.buffer);
    } catch (e) {
      const status = e instanceof RenderError ? e.status : 500;
      const message = e instanceof RenderError ? e.message : 'render failed';
      res.writeHead(status, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: message }));
    }
  })
  .listen(PORT, () => {
    console.log(`wm-render dev server: http://localhost:${PORT}/api/watermark?src=...&type=text&text=hello`);
    console.log('本地图源联调：WM_DEV_LOCAL=1 时允许 http://localhost:<port>/xx.png 作为 src');
  });
