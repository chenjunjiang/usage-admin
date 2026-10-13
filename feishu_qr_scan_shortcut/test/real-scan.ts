// 真实凭据全链路验证（不走调试助手）：
//   A. 读真实测试表既有附件（生成包此前上传的码图）-> execute 内生产路径下载 -> 解码识别
//   B. 三码型现场生成 -> upload_all 上传得 file_token -> execute（attachmentToken 无 tmp_url，强制生产鉴权路径）
// 凭据从生成包 config.local.json 读取（已 gitignore，禁止提交/复制）
// 同时留证 Task 0：附件对象真实字段形态（tmp_url 存在性）、Response.body 流式能力
import { readFileSync } from 'fs';
import { join } from 'path';
import bwip from 'bwip-js';
import QRCode from 'qrcode';

interface LocalConfig {
  appId: string;
  appSecret: string;
  baseAppToken: string;
  tableId: string;
  userAccessToken?: string;
}

// 从 src/index.ts 提取 execute（addField 拦截，同单测手法）
let capturedExecute: ((p: Record<string, unknown>, ctx: Record<string, any>) => Promise<any>) | undefined;
const { basekit } = require('@lark-opdev/block-basekit-server-api');
const origAddField = basekit.addField.bind(basekit);
basekit.addField = (cfg: any) => {
  capturedExecute = cfg.execute;
  origAddField(cfg);
};
require('../src/index');

let pass = 0;
let fail = 0;
function check(label: string, cond: boolean, detail?: string) {
  if (cond) {
    pass++;
    console.log(`  ✅ ${label}${detail ? '：' + detail : ''}`);
  } else {
    fail++;
    console.log(`  ❌ ${label}${detail ? '：' + detail : ''}`);
  }
}

async function main() {
  const cfg: LocalConfig = JSON.parse(
    readFileSync(join(__dirname, '..', '..', 'feishu_qr_shortcut', 'config.local.json'), 'utf-8'),
  );
  const accessToken = cfg.userAccessToken!;
  console.log('使用 user_access_token（长度', accessToken.length, '）');

  // 生产形态 context（2026-10-13 凭据架构）：无 token；fetch 模拟平台授权注入层
  // （第三参命中声明授权时自动带 Bearer，生产由平台代理注入）
  const context = {
    logID: 'real-scan-test',
    fetch: async (url: string, init?: any, authId?: string) => {
      let finalInit = init;
      if (authId) {
        if (authId !== 'feishu_user_auth') throw new Error(`未声明的授权 id: ${authId}`);
        finalInit = { ...init, headers: { ...(init?.headers || {}), Authorization: `Bearer ${accessToken}` } };
      }
      return fetch(url, finalInit);
    },
  };
  const authHeaders = { Authorization: `Bearer ${accessToken}` };

  // ---- Task 0 留证：Response.body 流式能力（本地 undici fetch 形态参考；生产 context.fetch 形态待调试助手确认）
  const probe = await fetch('https://open.feishu.cn/open-apis/auth/v3/app_access_token/internal', { method: 'POST' });
  console.log('\n=== Task 0 留证 ===');
  console.log('Response.body 类型:', probe.body && probe.body.constructor.name, '| getReader:', typeof (probe.body as any)?.getReader);

  // ---- A. 既有附件：list records 找附件字段记录；无则先造一条（API 等价用户操作：上传+写记录）----
  console.log('\n=== A. 既有附件 execute 级识别（生产鉴权路径）===');
  // 找附件字段名（type=17 为附件）
  const fieldsRes = await fetch(
    `https://open.feishu.cn/open-apis/bitable/v1/apps/${cfg.baseAppToken}/tables/${cfg.tableId}/fields`,
    { headers: authHeaders },
  );
  const fieldsJson = (await fieldsRes.json()) as Record<string, any>;
  const attField = (fieldsJson?.data?.items ?? []).find((f: any) => f.type === 17);
  check('附件字段存在', !!attField, attField ? `字段「${attField.field_name}」` : JSON.stringify(fieldsJson).slice(0, 200));

  const uploadPng = async (buf: Buffer, fileName: string): Promise<string | null> => {
    const boundary = '----scantest' + Math.random().toString(36).slice(2);
    const CRLF = '\r\n';
    const head = Buffer.from(
      `--${boundary}${CRLF}Content-Disposition: form-data; name="file_name"${CRLF}${CRLF}${fileName}${CRLF}` +
      `--${boundary}${CRLF}Content-Disposition: form-data; name="parent_type"${CRLF}${CRLF}bitable_file${CRLF}` +
      `--${boundary}${CRLF}Content-Disposition: form-data; name="parent_node"${CRLF}${CRLF}${cfg.baseAppToken}${CRLF}` +
      `--${boundary}${CRLF}Content-Disposition: form-data; name="size"${CRLF}${CRLF}${buf.length}${CRLF}` +
      `--${boundary}${CRLF}Content-Disposition: form-data; name="file"; filename="${fileName}"${CRLF}Content-Type: image/png${CRLF}${CRLF}`,
    );
    const upRes = await fetch('https://open.feishu.cn/open-apis/drive/v1/medias/upload_all', {
      method: 'POST',
      headers: { ...authHeaders, 'Content-Type': `multipart/form-data; boundary=${boundary}` },
      body: Buffer.concat([head, buf, Buffer.from(`${CRLF}--${boundary}--${CRLF}`)]),
    });
    const upJson = (await upRes.json()) as Record<string, any>;
    return upJson?.data?.file_token ?? null;
  };

  let existingAtt: any[] | null = null;
  let existingField = '';
  let createdRecordId: string | null = null;
  if (attField) {
    // 造一条带附件的记录：上传 QR -> 写记录（用户操作「上传图片到附件字段」的 API 等价）
    const qrBuf = await QRCode.toBuffer('existing-att-roundtrip', { width: 400 });
    const ft = await uploadPng(qrBuf, 'existing-qr.png');
    check('QR 上传（造记录用）', !!ft, ft ? `file_token=${ft.slice(0, 12)}...` : '上传失败');
    if (ft) {
      const createRes = await fetch(
        `https://open.feishu.cn/open-apis/bitable/v1/apps/${cfg.baseAppToken}/tables/${cfg.tableId}/records`,
        {
          method: 'POST',
          headers: { ...authHeaders, 'Content-Type': 'application/json' },
          body: JSON.stringify({ fields: { [attField.field_name]: [{ file_token: ft }] } }),
        },
      );
      const createJson = (await createRes.json()) as Record<string, any>;
      createdRecordId = createJson?.data?.record?.record_id ?? null;
      check('写入附件记录', createJson.code === 0, createJson.code === 0 ? '' : JSON.stringify(createJson).slice(0, 200));
    }
    // 读回记录
    const listRes = await fetch(
      `https://open.feishu.cn/open-apis/bitable/v1/apps/${cfg.baseAppToken}/tables/${cfg.tableId}/records?page_size=20`,
      { headers: authHeaders },
    );
    const listJson = (await listRes.json()) as Record<string, any>;
    const items: any[] = listJson?.data?.items ?? [];
    check('list records 成功', listJson.code === 0, `${items.length} 条记录`);
    for (const rec of items) {
      const fval = rec.fields?.[attField.field_name];
      if (Array.isArray(fval) && fval.length > 0 && (fval[0] as any)?.file_token) {
        existingAtt = fval as any[];
        existingField = attField.field_name;
        break;
      }
    }
  }
  if (existingAtt) {
    const a0 = existingAtt[0];
    console.log(`  附件字段「${existingField}」对象 keys:`, Object.keys(a0).join(','));
    console.log('  tmp_url 存在:', typeof a0.tmp_url === 'string' && a0.tmp_url.length > 0);
    // API 形态附件 -> FieldSelect 生产形态映射：attachmentToken = file_token
    const attParam = existingAtt.map((a: any) => ({
      attachmentToken: a.file_token,
      name: a.name,
      size: a.size,
      mimeType: a.type,
    }));
    const r = await capturedExecute!({ attachmentField: attParam, codeType: 'auto' }, context);
    check('execute 既有附件识别', r.code === 0 && typeof r.data === 'string' && r.data.length > 0 && !r.data.startsWith('⚠️'),
      `返回: ${JSON.stringify(r.data)?.slice(0, 80)}`);
  } else {
    check('既有附件存在', false, '表中无附件记录，跳过 A 组');
  }

  // ---- B. 三码型上传 -> 识别回环 ----
  console.log('\n=== B. 三码型上传 -> execute 识别回环 ===');
  const cases: Array<[string, () => Promise<Buffer>, string, string]> = [
    ['QR', async () => QRCode.toBuffer('https://example.com/asset/scan-back', { width: 400 }), 'https://example.com/asset/scan-back', 'auto'],
    ['Code128', async () => bwip.toBuffer({ bcid: 'code128', text: 'ABC-1234567890', scale: 4, height: 15 }), 'ABC-1234567890', 'auto'],
    ['EAN-13', async () => bwip.toBuffer({ bcid: 'ean13', text: '4006381333931', scale: 4 }), '4006381333931', 'auto'],
  ];
  for (const [label, gen, expectText, mode] of cases) {
    const buf = await gen();
    const fileName = `scan-test-${label}.png`;
    const fileToken = await uploadPng(buf, fileName);
    check(`${label} 上传`, !!fileToken, fileToken ? `file_token=${fileToken.slice(0, 12)}...` : '上传失败');
    if (!fileToken) continue;

    // execute：attachmentToken 无 tmp_url -> 强制生产鉴权下载路径
    const r = await capturedExecute!(
      { attachmentField: [{ attachmentToken: fileToken, name: fileName, size: buf.length, mimeType: 'image/png' }], codeType: mode },
      context,
    );
    check(`${label} execute 识别`, r.code === 0 && r.data === expectText, `返回: ${JSON.stringify(r.data)?.slice(0, 80)}`);
  }

  // ---- 清理：删除 A 组造的记录（原则 20 测试后清状态；需 base:record:delete scope）----
  if (createdRecordId) {
    const del = await fetch(
      `https://open.feishu.cn/open-apis/bitable/v1/apps/${cfg.baseAppToken}/tables/${cfg.tableId}/records/batch_delete`,
      { method: 'POST', headers: { ...authHeaders, 'Content-Type': 'application/json' }, body: JSON.stringify({ records: [createdRecordId] }) },
    );
    const delJson = (await del.json()) as Record<string, any>;
    check('清理测试记录', delJson.code === 0, delJson.code === 0 ? createdRecordId : JSON.stringify(delJson).slice(0, 150));
  }

  console.log(`\n========== 结果: ${pass} 通过 / ${fail} 失败 ==========`);
  process.exit(fail > 0 ? 1 : 0);
}

main().catch((e) => {
  console.error('执行异常:', e);
  process.exit(1);
});
