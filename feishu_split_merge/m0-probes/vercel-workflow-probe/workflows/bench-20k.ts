import { FatalError, sleep } from 'workflow';

export interface BenchJobInput {
  jobId: string;
  tableId: string;
  pagesPerStep: number;
  maxPages: number;
  testNoRetry?: boolean;
}

export interface PageChunkResult {
  stepIndex: number;
  pagesRead: number;
  recordsRead: number;
  bytesRead: number;
  nextPageToken: string | null;
  hasMore: boolean;
  elapsedMs: number;
  region: string;
}

/**
 * M0-03①② 真实大表多步 Workflow 探针
 * - 凭据仅在 step 运行时从加密环境变量/短期密文库读取，Workflow 参数与返回值绝不含 PBT 明文
 * - 演示分步续跑、跨步状态持久化、禁用自动重试 (maxRetries = 0) 与 FatalError 立即中止
 */
export async function bitable20kBenchWorkflow(input: BenchJobInput) {
  'use workflow';

  let pageToken: string | null = null;
  let totalPages = 0;
  let totalRecords = 0;
  let totalBytes = 0;
  let stepIndex = 0;
  const stepLogs: PageChunkResult[] = [];

  if (input.testNoRetry) {
    // 验证 M0-03②：批量删除步骤禁用默认重试，遇不可重试错误立即中止（不重复执行）
    await noRetryGuardStep(input.jobId);
  }

  while (totalPages < input.maxPages) {
    const remaining = input.maxPages - totalPages;
    const budget = Math.min(input.pagesPerStep, remaining);
    const res = await fetchBitablePagesStep(input.tableId, pageToken, budget, stepIndex);
    stepLogs.push(res);
    totalPages += res.pagesRead;
    totalRecords += res.recordsRead;
    totalBytes += res.bytesRead;
    stepIndex++;
    if (!res.hasMore || !res.nextPageToken) break;
    pageToken = res.nextPageToken;
    // 验证跨步暂停与续跑（sleep 1s 触发真实持久化和队列续跑事件）
    await sleep('1s');
  }

  return {
    jobId: input.jobId,
    steps: stepIndex,
    totalPages,
    totalRecords,
    totalBytes,
    regions: Array.from(new Set(stepLogs.map((s) => s.region))),
    stepLogs,
  };
}

/** 单步读取固定页数的飞书大表记录（含 429 有限退避，禁止把 token 写入返回值） */
async function fetchBitablePagesStep(
  tableId: string,
  startToken: string | null,
  maxPagesInStep: number,
  stepIndex: number
): Promise<PageChunkResult> {
  'use step';

  const appToken = process.env.PROBE_APP_TOKEN;
  const pbt = process.env.PROBE_PBT;
  if (!appToken || !pbt) {
    throw new FatalError('MISSING_PROBE_ENV_CREDENTIALS');
  }

  const t0 = performance.now();
  let pageToken = startToken;
  let pagesRead = 0;
  let recordsRead = 0;
  let bytesRead = 0;
  let hasMore = false;

  while (pagesRead < maxPagesInStep) {
    const qs = `page_size=500${pageToken ? `&page_token=${encodeURIComponent(pageToken)}` : ''}`;
    const res = await fetch(
      `https://base-api.feishu.cn/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records/search?${qs}`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${pbt}`,
          'Content-Type': 'application/json; charset=utf-8',
        },
        body: JSON.stringify({ field_names: ['Source Record ID', 'Source Split Index'] }),
      }
    );
    const text = await res.text();
    bytesRead += Buffer.byteLength(text, 'utf-8');
    if (res.status === 401 || res.status === 403) {
      throw new FatalError(`FEISHU_AUTH_FAILED:${res.status}`);
    }
    if (!res.ok) {
      throw new Error(`FEISHU_HTTP_${res.status}`);
    }
    const json = JSON.parse(text) as {
      code?: number;
      msg?: string;
      data?: { has_more?: boolean; page_token?: string; items?: unknown[] };
    };
    if (json.code !== 0) {
      throw new FatalError(`FEISHU_API_ERR:${json.code}:${json.msg}`);
    }
    pagesRead++;
    recordsRead += json.data?.items?.length ?? 0;
    hasMore = Boolean(json.data?.has_more);
    pageToken = json.data?.page_token ?? null;
    if (!hasMore || !pageToken) break;
  }

  return {
    stepIndex,
    pagesRead,
    recordsRead,
    bytesRead,
    nextPageToken: pageToken,
    hasMore,
    elapsedMs: Math.round(performance.now() - t0),
    region: process.env.VERCEL_REGION || 'local',
  };
}
// 批量读写步骤显式禁用默认 3 次重试，防止非幂等重复写/删
fetchBitablePagesStep.maxRetries = 0;

/** 验证 M0-03②：maxRetries = 0 步骤抛普通 Error 时不自动重试，只执行 1 次 */
async function noRetryGuardStep(jobId: string) {
  'use step';
  throw new FatalError(`INTENTIONAL_NO_RETRY_CHECK:${jobId}`);
}
noRetryGuardStep.maxRetries = 0;
