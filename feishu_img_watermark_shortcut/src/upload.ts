// 附件上传（生成包 index.ts:168-209 闭环抽模块，SPEC v1.8 多附件改造 + 判据收紧）：
// - upload_all multipart（凭据走 Auth：生产平台授权注入 fetch 第三参 / 本地调试手动头；
//   parent_node = baseLink 提取的 app_token，生产 baseToken 不存在）
// - 成功判据 = HTTP 200 **且** 飞书业务 code === 0（双查）
// - 多附件：逐件 upload_all 后即释放 Buffer（仅留 file_token），最后一次批量换 URL
// - batch_get_tmp_download_url：file_tokens 单 query 逗号拼接；响应按 file_token 映射（禁依赖 [0]）

import { withTimeout, Auth } from './download';

export interface UploadedFile {
  fileToken: string;
  name: string;
  width?: number;
  height?: number;
}

interface FetchJsonResponseLike {
  status: number;
  json(): Promise<unknown>;
}

type FetchLike = (url: string, init?: Record<string, unknown>, authorizationId?: string) => Promise<FetchJsonResponseLike>;

export type UploadResult =
  | { ok: true; fileToken: string }
  | { ok: false; status: number | 'network' | 'timeout' | 'biz'; body?: string };

export type BatchUrlResult =
  | { ok: true; urls: Map<string, string> }
  | { ok: false; status: number | 'network' | 'timeout' | 'biz'; body?: string };

/** 业务响应解析：双判据（HTTP 200 + 业务 code === 0）+ file_token 提取 */
function parseBizJson(json: unknown): { ok: boolean; fileToken?: string; raw: string } {
  const raw = JSON.stringify(json).slice(0, 500);
  const j = json as Record<string, unknown> | null;
  if (!j || j.code !== 0) return { ok: false, raw };
  const data = j.data as Record<string, unknown> | undefined;
  const ft = data?.file_token;
  return typeof ft === 'string' && ft ? { ok: true, fileToken: ft, raw } : { ok: false, raw };
}

/** 单文件上传（multipart upload_all）；调用方负责上传后释放图片 Buffer */
export async function uploadOne(
  fetchFn: FetchLike,
  auth: Auth,
  parentNode: string,
  fileName: string,
  content: Buffer,
  contentType: string,
  budgetMs: number,
): Promise<UploadResult> {
  try {
    const res = await withTimeout(async () => {
      const boundary = '----wmshort' + Math.random().toString(36).slice(2);
      const CRLF = '\r\n';
      const head = Buffer.from(
        `--${boundary}${CRLF}Content-Disposition: form-data; name="file_name"${CRLF}${CRLF}${fileName}${CRLF}` +
        `--${boundary}${CRLF}Content-Disposition: form-data; name="parent_type"${CRLF}${CRLF}bitable_file${CRLF}` +
        `--${boundary}${CRLF}Content-Disposition: form-data; name="parent_node"${CRLF}${CRLF}${parentNode}${CRLF}` +
        `--${boundary}${CRLF}Content-Disposition: form-data; name="size"${CRLF}${CRLF}${content.length}${CRLF}` +
        `--${boundary}${CRLF}Content-Disposition: form-data; name="file"; filename="${fileName}"${CRLF}Content-Type: ${contentType}${CRLF}${CRLF}`,
      );
      const tail = Buffer.from(`${CRLF}--${boundary}--${CRLF}`);
      const body = Buffer.concat([head, content, tail]);
      return fetchFn('https://open.feishu.cn/open-apis/drive/v1/medias/upload_all', {
        method: 'POST',
        headers: {
          ...auth.authHeader,
          'Content-Type': `multipart/form-data; boundary=${boundary}`,
        },
        body,
      }, auth.authorizationId);
    }, budgetMs);
    if (res.status !== 200) {
      let body = '';
      try { body = JSON.stringify(await res.json()).slice(0, 500); } catch { /* 非 JSON */ }
      return { ok: false, status: res.status, body };
    }
    const parsed = parseBizJson(await res.json());
    if (!parsed.ok || !parsed.fileToken) {
      return { ok: false, status: 'biz', body: parsed.raw };
    }
    return { ok: true, fileToken: parsed.fileToken };
  } catch (e) {
    return { ok: false, status: String(e).includes('__timeout__') ? 'timeout' : 'network' };
  }
}

/**
 * 批量换 24h 临时下载 URL：
 * file_tokens 单 query 逗号拼接（与生成包现网验证形态同构）；响应按 file_token 映射
 */
export async function batchGetTmpUrls(
  fetchFn: FetchLike,
  auth: Auth,
  fileTokens: string[],
  budgetMs: number,
): Promise<BatchUrlResult> {
  if (fileTokens.length === 0) return { ok: true, urls: new Map() };
  try {
    const res = await withTimeout(
      () =>
        fetchFn(
          `https://open.feishu.cn/open-apis/drive/v1/medias/batch_get_tmp_download_url?file_tokens=${fileTokens.join(',')}`,
          { headers: { ...auth.authHeader } },
          auth.authorizationId,
        ),
      budgetMs,
    );
    if (res.status !== 200) {
      let body = '';
      try { body = JSON.stringify(await res.json()).slice(0, 500); } catch { /* 非 JSON */ }
      return { ok: false, status: res.status, body };
    }
    const json = (await res.json()) as Record<string, unknown>;
    if (!json || json.code !== 0) {
      return { ok: false, status: 'biz', body: JSON.stringify(json).slice(0, 500) };
    }
    const list = (json.data as Record<string, unknown> | undefined)?.tmp_download_urls;
    const urls = new Map<string, string>();
    if (Array.isArray(list)) {
      // 按 file_token 映射（禁依赖数组第 0 项，响应可能乱序）
      for (const item of list) {
        const it = item as Record<string, unknown>;
        if (typeof it.file_token === 'string' && typeof it.tmp_download_url === 'string') {
          urls.set(it.file_token, it.tmp_download_url);
        }
      }
    }
    // 部分失效：缺任一 token 视为失败（调用方需要全集）
    for (const ft of fileTokens) {
      if (!urls.has(ft)) {
        return { ok: false, status: 'biz', body: `missing url for token (${urls.size}/${fileTokens.length})` };
      }
    }
    return { ok: true, urls };
  } catch (e) {
    return { ok: false, status: String(e).includes('__timeout__') ? 'timeout' : 'network' };
  }
}
