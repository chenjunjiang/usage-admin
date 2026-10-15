// 源图拉取（独立小模块：便于单测注入 mock fetch）
export interface FetchResponseLike {
  status: number;
  headers?: { get?(name: string): string | null };
  arrayBuffer(): Promise<ArrayBuffer>;
}

/** 匿名 GET（tmp_url 带签名，不带任何鉴权头；10s 超时防挂死） */
export async function renderSource(url: string, timeoutMs = 10_000): Promise<FetchResponseLike> {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: ac.signal, redirect: 'follow' });
  } finally {
    clearTimeout(timer);
  }
}
