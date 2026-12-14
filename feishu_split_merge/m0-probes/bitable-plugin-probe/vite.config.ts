import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

const outFile = path.resolve(__dirname, '../../docs/m0/evidence/frontend-probe-latest.json');
const cmdFile = '/tmp/fsg-m0-probe-cmd.txt';

export default defineConfig({
  plugins: [
    {
      name: 'm0-probe-sink',
      configureServer(server) {
        server.middlewares.use('/__probe_cmd', (_req, res) => {
          let cmd = '';
          if (fs.existsSync(cmdFile)) {
            cmd = fs.readFileSync(cmdFile, 'utf-8').trim();
            if (cmd) fs.writeFileSync(cmdFile, '', 'utf-8');
          }
          res.setHeader('content-type', 'application/json');
          res.end(JSON.stringify({ cmd }));
        });
        server.middlewares.use('/__probe_report', (req, res) => {
          if (req.method !== 'POST') {
            res.statusCode = 405;
            res.end();
            return;
          }
          let body = '';
          req.on('data', (c) => (body += c));
          req.on('end', () => {
            // 安全护栏：拒绝落盘任何疑似 PersonalBaseToken 明文
            if (/pt-[A-Za-z0-9_-]{8,}/.test(body)) {
              res.statusCode = 400;
              res.end('refused: token-like string detected');
              return;
            }
            fs.mkdirSync(path.dirname(outFile), { recursive: true });
            fs.writeFileSync(outFile, body, 'utf-8');
            res.statusCode = 200;
            res.end('ok');
          });
        });
      },
    },
  ],
});
