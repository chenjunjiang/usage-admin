// 本地验证服务：npm run dev（WM_DEV_LOCAL=1 允许 localhost 源图）后 curl 出图
// 与 api/compress.ts 共用同一压缩核心（lib/render），参数语义完全一致
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { compressImage, RenderError } from './lib/render';

const PORT = Number(process.env.PORT || 3003);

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
    if (u.pathname !== '/api/compress') {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'not found' }));
      return;
    }
    // 与 api/compress.ts 对齐：仅允许 GET（平台服务端拉取行为）
    if (req.method !== 'GET') {
      res.writeHead(405, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'method not allowed' }));
      return;
    }
    try {
      const out = await compressImage({
        src: u.searchParams.get('src') ?? '',
        edge: u.searchParams.get('edge') ?? '1920',
        q: u.searchParams.get('q') ?? '75',
        fmt: u.searchParams.get('fmt') ?? 'keep',
      });
      res.writeHead(200, {
        'Content-Type': out.mime,
        'Cache-Control': 'public, max-age=86400, immutable',
      });
      res.end(out.buffer);
    } catch (e) {
      if (e instanceof RenderError) {
        res.writeHead(e.status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: e.message }));
      } else {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'compress failed' }));
      }
    }
  })
  .listen(PORT, () => {
    console.log(`compress-render-api dev server on http://localhost:${PORT}`);
  });
