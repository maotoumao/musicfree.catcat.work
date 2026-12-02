// 读取最新版本：先读 R2 的 latest.json（国内线路），读不到或不合契约时改读 GitHub API 的最新正式版。

import { DL_BASE, parseLatest, releaseFromGitHub, REPOS, type Latest, type Product } from './contract.ts';

export { DL_BASE, REPOS, releasesPage } from './contract.ts';

export type Source = 'r2' | 'github' | 'none';

export interface LoadResult extends Latest {
  source: Source;
}

type Fetcher = (url: string, init?: { signal?: AbortSignal }) => Promise<{ ok: boolean; json(): Promise<any> }>;

/** 超时一律按截止时间判定；支持 AbortController 时顺带取消请求 */
async function getJson(fetcher: Fetcher, url: string, timeoutMs: number): Promise<any> {
  const controller = typeof AbortController === 'undefined' ? undefined : new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller?.abort();
      reject(new Error(`Timeout for ${url}`));
    }, timeoutMs);
  });
  const request = (async () => {
    const res = await fetcher(url, controller ? { signal: controller.signal } : undefined);
    if (!res.ok) {
      throw new Error(`HTTP error for ${url}`);
    }
    return res.json();
  })();
  try {
    return await Promise.race([request, deadline]);
  } finally {
    clearTimeout(timer);
  }
}

export async function loadProduct(
  product: Product,
  options: { fetcher?: Fetcher; dlBase?: string; r2TimeoutMs?: number; githubTimeoutMs?: number } = {},
): Promise<LoadResult> {
  const fetcher = options.fetcher ?? ((url, init) => fetch(url, init));
  const dlBase = options.dlBase ?? DL_BASE;
  try {
    const raw = await getJson(fetcher, `${dlBase}/${product}/latest.json`, options.r2TimeoutMs ?? 5000);
    const latest = parseLatest(product, raw, dlBase);
    if (latest) {
      return { source: 'r2', ...latest };
    }
  } catch {
    // 国内线路不可用，走 GitHub
  }
  try {
    const raw = await getJson(
      fetcher,
      `https://api.github.com/repos/${REPOS[product]}/releases/latest`,
      options.githubTimeoutMs ?? 8000,
    );
    const stable = releaseFromGitHub(product, raw);
    if (stable) {
      return { source: 'github', stable, prerelease: null };
    }
  } catch {
    // GitHub 也不可用（含未登录限流）
  }
  return { source: 'none', stable: null, prerelease: null };
}
