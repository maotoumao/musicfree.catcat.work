// 构建期读取两端 App 仓库 master 上的 changelog，展开成三种语言给更新日志页用。只在 Node 侧运行（数据加载器）。
// 站点只在部署时构建，App 仓库的 changelog 更新后由那边的工作流触发站点重新部署（见 .github/workflows/deploy.yml）。

import { toTraditional } from '../../i18n/zh-tw.mjs';
import { parseChangelog, renderReleases, type RenderedRelease } from './parse.ts';

export type ChangelogProduct = 'android' | 'desktop';

export interface ChangelogData {
  /** changelog 原文所在页面，页面上「在 GitHub 查看」用 */
  sourceUrl: string;
  /** 更早版本的发布页 */
  releasesUrl: string;
  /** 读取失败时为 true（只会发生在本地开发，CI 里读取失败会让构建失败） */
  unavailable: boolean;
  zhCN: RenderedRelease[];
  zhTW: RenderedRelease[];
  /** 没有英文说明的版本 sections 为空（fallback 为 true），页面改用 zhCN 里同一版本的内容，免得同样的中文存两份 */
  en: RenderedRelease[];
}

const SOURCES: Record<ChangelogProduct, { repo: string; file: string }> = {
  android: { repo: 'maotoumao/MusicFree', file: 'changelog.md' },
  desktop: { repo: 'maotoumao/MusicFreeDesktop', file: 'CHANGELOG.md' },
};

const ATTEMPTS = 3;
const TIMEOUT_MS = 15_000;

async function fetchText(url: string, headers: Record<string, string> = {}): Promise<string> {
  let lastError: unknown;
  for (let i = 0; i < ATTEMPTS; i++) {
    try {
      const res = await fetch(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
      return await res.text();
    } catch (error) {
      lastError = error;
    }
  }
  throw new Error(`读取 ${url} 失败：${String(lastError)}`);
}

/**
 * 读取 master 上的 changelog 原文。
 * 部署时（有 GITHUB_TOKEN）走 contents API：raw.githubusercontent.com 有约 5 分钟的 CDN 缓存，
 * 连着合两次 changelog 时第二次部署会读到旧内容。本地预览没有 token，直接读 raw。
 */
function fetchChangelog(repo: string, file: string): Promise<string> {
  const token = process.env.GITHUB_TOKEN;
  if (token) {
    return fetchText(`https://api.github.com/repos/${repo}/contents/${file}?ref=master`, {
      Accept: 'application/vnd.github.raw',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
    });
  }
  return fetchText(`https://raw.githubusercontent.com/${repo}/master/${file}`);
}

export async function loadChangelog(product: ChangelogProduct): Promise<ChangelogData> {
  const { repo, file } = SOURCES[product];
  const base = {
    sourceUrl: `https://github.com/${repo}/blob/master/${file}`,
    releasesUrl: `https://github.com/${repo}/releases`,
  };
  let markdown: string;
  try {
    markdown = await fetchChangelog(repo, file);
  } catch (error) {
    // 部署时宁可构建失败、保留线上旧版本，也不发布一个空的更新日志页
    if (process.env.CI) {
      throw error;
    }
    console.warn(`[changelog] ${String(error)}，本地预览先显示为空`);
    return { ...base, unavailable: true, zhCN: [], zhTW: [], en: [] };
  }

  const releases = parseChangelog(markdown);
  if (releases.length === 0) {
    throw new Error(`${repo}/${file} 里没有解析出任何版本，格式可能变了`);
  }
  const issueBase = `https://github.com/${repo}/issues`;
  return {
    ...base,
    unavailable: false,
    zhCN: renderReleases(releases, { lang: 'zh', issueBase }),
    zhTW: renderReleases(releases, { lang: 'zh', issueBase, convert: toTraditional }),
    en: renderReleases(releases, { lang: 'en', issueBase }).map(r => (r.fallback ? { ...r, sections: [] } : r)),
  };
}
