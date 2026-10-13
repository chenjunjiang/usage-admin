// 真实凭据全链路验证 + Task 0 探针（水印包）
// A. 文字水印：上传照片 -> execute（生产鉴权下载）-> 下载水印图 -> 验证右下角像素被写入
// B. QR 水印：execute(recordURL 模拟生产) -> 下载水印图 -> jsQR 回扫出 recordURL
// C. CPU 阈值实测：4096px 图 × PNG/JPEG × 文字/QR ×10 次 -> P95 + 50% 裕量建议值
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { PNG } from 'pngjs';
import jsQR from 'jsqr';

interface LocalConfig {
  appId: string;
  appSecret: string;
  baseAppToken: string;
  tableId: string;
  userAccessToken?: string;
}

let capturedExecute: ((p: Record<string, unknown>, ctx: Record<string, any>) => Promise<any>) | undefined;
const { basekit } = require('@lark-opdev/block-basekit-server-api');
const origAddField = basekit.addField.bind(basekit);
basekit.addField = (cfg: any) => {
  capturedExecute = cfg.execute;
  origAddField(cfg);
};
require('../src/index');
const { decodeImage } = require('../src/decode');
const { applyWatermark, encodeOutput } = require('../src/watermark');

let pass = 0;
let fail = 0;
function check(label: string, cond: boolean, detail?: string) {
  if (cond) { pass++; console.log(`  ✅ ${label}${detail ? '：' + detail : ''}`); }
  else { fail++; console.log(`  ❌ ${label}${detail ? '：' + detail : ''}`); }
}

/** 构造测试照片（渐变 + 方块，模拟真实图） */
function makePhoto(w: number, h: number): Buffer {
  const png = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      png.data[i] = 30 + ((x * 160) / w) | 0;
      png.data[i + 1] = 60 + ((y * 120) / h) | 0;
      png.data[i + 2] = 140;
      png.data[i + 3] = 255;
    }
  }
  return PNG.sync.write(png);
}

async function uploadPng(buf: Buffer, fileName: string, token: string, baseAppToken: string): Promise<string | null> {
  const boundary = '----wmreal' + Math.random().toString(36).slice(2);
  const CRLF = '\r\n';
  const head = Buffer.from(
    `--${boundary}${CRLF}Content-Disposition: form-data; name="file_name"${CRLF}${CRLF}${fileName}${CRLF}` +
    `--${boundary}${CRLF}Content-Disposition: form-data; name="parent_type"${CRLF}${CRLF}bitable_file${CRLF}` +
    `--${boundary}${CRLF}Content-Disposition: form-data; name="parent_node"${CRLF}${CRLF}${baseAppToken}${CRLF}` +
    `--${boundary}${CRLF}Content-Disposition: form-data; name="size"${CRLF}${CRLF}${buf.length}${CRLF}` +
    `--${boundary}${CRLF}Content-Disposition: form-data; name="file"; filename="${fileName}"${CRLF}Content-Type: image/png${CRLF}${CRLF}`,
  );
  const upRes = await fetch('https://open.feishu.cn/open-apis/drive/v1/medias/upload_all', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': `multipart/form-data; boundary=${boundary}` },
    body: Buffer.concat([head, buf, Buffer.from(`${CRLF}--${boundary}--${CRLF}`)]),
  });
  const upJson = (await upRes.json()) as Record<string, any>;
  return upJson?.data?.file_token ?? null;
}

async function main() {
  const cfg: LocalConfig = JSON.parse(
    readFileSync(join(__dirname, '..', '..', 'feishu_qr_shortcut', 'config.local.json'), 'utf-8'),
  );
  const accessToken = cfg.userAccessToken!;
  console.log('使用 user_access_token（长度', accessToken.length, '）');
  // 生产形态 context（2026-10-13 凭据架构）：无 token/baseToken，baseID 用假数字防偷用；
  // fetch 模拟平台授权注入层：第三参命中声明授权时自动带 Bearer（生产由平台代理注入）
  const context = {
    logID: 'real-wm-test',
    baseID: '7395539782238404612',
    fetch: async (url: string, init?: any, authId?: string) => {
      let finalInit = init;
      if (authId) {
        if (authId !== 'feishu_user_auth') throw new Error(`未声明的授权 id: ${authId}`);
        finalInit = { ...init, headers: { ...(init?.headers || {}), Authorization: `Bearer ${accessToken}` } };
      }
      return fetch(url, finalInit);
    },
  };

  // ---- A. 文字水印全链路 ----
  console.log('\n=== A. 文字水印（生产鉴权下载 -> 水印 -> 回读验证）===');
  const photo = makePhoto(800, 600);
  const ft = await uploadPng(photo, 'wm-src-photo.png', accessToken, cfg.baseAppToken);
  check('源图上传', !!ft, ft ? `file_token=${ft.slice(0, 12)}...` : '失败');
  if (ft) {
    const r = await capturedExecute!(
      {
        attachmentField: [{ attachmentToken: ft, name: 'wm-src-photo.png', size: photo.length, mimeType: 'image/png' }],
        baseLink: cfg.baseAppToken,
        watermarkType: 'text',
        textField: [{ type: 'text', text: '订单编号 A-1024 巡检合格' }],
        position: 'br', fontSize: 'm', color: 'white', opacity: '70',
      },
      context,
    );
    check('execute 返回水印图', r.code === 0 && r.data.length === 1, r.code === 0 ? r.data[0]?.name : JSON.stringify(r).slice(0, 120));
    if (r.code === 0 && r.data[0]?.content) {
      const dl = await fetch(r.data[0].content);
      const outBuf = Buffer.from(await dl.arrayBuffer());
      writeFileSync('/tmp/wm-real-text.png', outBuf);
      const outPng = PNG.sync.read(outBuf);
      const srcPng = PNG.sync.read(photo);
      // 右下角区域应有文字像素（与源图不同）
      let diff = 0;
      const x0 = Math.floor(outPng.width * 0.5), y0 = Math.floor(outPng.height * 0.7);
      for (let y = y0; y < outPng.height; y++) {
        for (let x = x0; x < outPng.width; x++) {
          const i = (y * outPng.width + x) * 4;
          if (Math.abs(outPng.data[i] - srcPng.data[i]) > 40) diff++;
        }
      }
      check('右下角水印像素存在', diff > 500, `${diff} 像素差异；目检 /tmp/wm-real-text.png`);
      check('尺寸不变', outPng.width === 800 && outPng.height === 600);
    }
  }

  // ---- B. QR 水印全链路 ----
  console.log('\n=== B. QR 水印（recordURL 模拟生产 -> jsQR 回扫）===');
  const recordURL = 'https://my.feishu.cn/base/WEIzbSfOtaVLfqsDqOtcnwRsnjd?table=tblHPf3eecXa7yjd&record=recWMTEST01';
  if (ft) {
    const ctx2 = { ...context, recordURL };
    const r = await capturedExecute!(
      {
        attachmentField: [{ attachmentToken: ft, name: 'wm-src-photo.png', size: photo.length, mimeType: 'image/png' }],
        baseLink: cfg.baseAppToken,
        watermarkType: 'qr', position: 'br',
      },
      ctx2,
    );
    check('execute 返回 QR 水印图', r.code === 0 && r.data.length === 1);
    if (r.code === 0 && r.data[0]?.content) {
      const dl = await fetch(r.data[0].content);
      const outBuf = Buffer.from(await dl.arrayBuffer());
      writeFileSync('/tmp/wm-real-qr.png', outBuf);
      const outPng = PNG.sync.read(outBuf);
      const hit = jsQR(new Uint8ClampedArray(outPng.data.buffer, outPng.data.byteOffset, outPng.width * outPng.height * 4), outPng.width, outPng.height);
      check('QR 水印回扫出 recordURL', hit?.data === recordURL, hit ? hit.data.slice(0, 60) : '未解出');
    }
  }

  // ---- C. CPU 阈值实测（Task 0 标定：P95 + 50% 裕量）----
  console.log('\n=== C. CPU 阶段阈值实测（4096px 上限图 ×10 次）===');
  const big = makePhoto(4096, 3000);
  const bigDecoded = decodeImage(big);
  const times: Record<string, number[]> = { decode: [], render: [], encode: [] };
  for (let i = 0; i < 10; i++) {
    let t0 = Date.now();
    decodeImage(big);
    times.decode.push(Date.now() - t0);
    const img = decodeImage(big);
    t0 = Date.now();
    await applyWatermark(img, { type: 'text', text: '订单编号 A-1024 巡检合格 最长五十字文案填充填充填充填充填充填充填充', position: 'br', fontSize: 'l', color: 'white', opacity: 70 });
    times.render.push(Date.now() - t0);
    t0 = Date.now();
    encodeOutput(img);
    times.encode.push(Date.now() - t0);
  }
  const p95 = (arr: number[]) => arr.sort((a, b) => a - b)[Math.floor(arr.length * 0.95) - 1] ?? arr[arr.length - 1];
  for (const k of ['decode', 'render', 'encode'] as const) {
    const v = p95(times[k]);
    const suggested = Math.ceil((v * 1.5) / 100) * 100;
    console.log(`  ${k}: P95=${v}ms -> 建议阈值 ${suggested}ms（P95+50% 裕量）`);
  }
  console.log('  （注：本机 Node 24；沙箱 Node 14 更慢，阈值保守取值；当前 SPEC 初值 2000/1000/2000）');

  console.log(`\n========== 结果: ${pass} 通过 / ${fail} 失败 ==========`);
  process.exit(fail > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error('执行异常:', e);
  process.exit(1);
});
