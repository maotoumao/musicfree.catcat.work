// 三种语言的 VitePress locales 配置，以及与语言相关的构建期钩子。
// 根路径 = 简体中文（原有 URL 不变）；/zh-TW/ = 繁体中文（由简体自动转换）；/en/ = 英文。

import { execFileSync } from 'node:child_process';
import path from 'node:path';

import type { HeadConfig, LocaleConfig, PageData, Plugin, SiteConfig } from 'vitepress';

import { en } from './en.ts';
import { generateOne, isSourcePage, ZH_TW_DIR } from './generate.mjs';
import { zhCN } from './zh-CN.ts';
import { convertThemeConfig, toTraditional } from './zh-tw.mjs';

export const SITE_ORIGIN = 'https://musicfree.catcat.work';

const zhTWThemeConfig = convertThemeConfig(zhCN.themeConfig);

export const zhTW = {
  label: toTraditional('繁体中文'),
  lang: 'zh-TW',
  title: toTraditional(zhCN.title),
  description: toTraditional(zhCN.description),
  searchPlaceholder: toTraditional(zhCN.searchPlaceholder),
  themeConfig: {
    ...zhTWThemeConfig,
    editLink: {
      // 繁体页面是生成的，编辑链接指向简体原文。函数会被序列化到浏览器执行，不能引用外部变量
      text: toTraditional('在 GitHub 上编辑简体原文'),
      pattern: ({ filePath }: PageData) =>
        `https://github.com/maotoumao/musicfree.catcat.work/edit/master/docs/${filePath.replace(/^zh-TW\//, '')}`,
    },
  },
};

/** 语言目录（相对 docs/），根语言为空 */
const LOCALE_DIRS = { root: '', 'zh-TW': ZH_TW_DIR, en: 'en' } as const;
const LOCALE_TEXT = { root: zhCN, 'zh-TW': zhTW, en } as const;

export const locales: LocaleConfig = Object.fromEntries(
  Object.entries(LOCALE_TEXT).map(([key, l]) => [
    key,
    { label: l.label, lang: l.lang, title: l.title, description: l.description, themeConfig: l.themeConfig },
  ]),
);

/** Algolia 搜索框按语言的文字（VitePress 会按页面 lang 过滤搜索结果） */
export const searchLocales = {
  'zh-TW': { placeholder: zhTW.searchPlaceholder },
  en: { placeholder: en.searchPlaceholder },
};

/** 页面相对路径去掉语言目录：zh-TW/usage/x.md → usage/x.md */
function stripLocale(relativePath: string): { locale: keyof typeof LOCALE_DIRS; base: string } {
  for (const key of ['zh-TW', 'en'] as const) {
    if (relativePath.startsWith(`${LOCALE_DIRS[key]}/`)) {
      return { locale: key, base: relativePath.slice(LOCALE_DIRS[key].length + 1) };
    }
  }
  return { locale: 'root', base: relativePath };
}

const gitTimes = new Map<string, number>();

function gitTimestamp(file: string): number {
  if (!gitTimes.has(file)) {
    let time = 0;
    try {
      const out = execFileSync('git', ['log', '-1', '--pretty=%ai', '--', path.basename(file)], {
        cwd: path.dirname(file),
        encoding: 'utf8',
      });
      time = +new Date(out.trim()) || 0;
    } catch {
      // 不在 git 仓库里时不显示更新时间
    }
    gitTimes.set(file, time);
  }
  return gitTimes.get(file)!;
}

/** 繁体页面不在 git 里，「最近更新」取对应简体原文的提交时间 */
export function transformPageData(pageData: PageData, { siteConfig }: { siteConfig: SiteConfig }) {
  const { locale, base } = stripLocale(pageData.relativePath);
  if (locale === 'zh-TW' && siteConfig.site.lastUpdated !== false) {
    return { lastUpdated: gitTimestamp(path.join(siteConfig.srcDir, base)) };
  }
}

function pageUrl(relativePath: string): string {
  return `${SITE_ORIGIN}/${relativePath.replace(/(^|\/)index\.md$/, '$1').replace(/\.md$/, '.html')}`;
}

/** 各语言版本互相声明 hreflang，帮助搜索引擎按语言展示；只声明实际存在的页面 */
export function transformHead({ pageData, siteConfig }: { pageData: PageData; siteConfig: SiteConfig }): HeadConfig[] {
  if (pageData.isNotFound || pageData.relativePath === '404.md') {
    return [];
  }
  const { base } = stripLocale(pageData.relativePath);
  const pages = new Set(siteConfig.pages);
  const head: HeadConfig[] = [];
  for (const key of Object.keys(LOCALE_DIRS) as (keyof typeof LOCALE_DIRS)[]) {
    const rel = LOCALE_DIRS[key] ? `${LOCALE_DIRS[key]}/${base}` : base;
    if (pages.has(rel)) {
      head.push(['link', { rel: 'alternate', hreflang: LOCALE_TEXT[key].lang, href: pageUrl(rel) }]);
      if (key === 'root') {
        head.push(['link', { rel: 'alternate', hreflang: 'x-default', href: pageUrl(rel) }]);
      }
    }
  }
  return head.length > 1 ? head : [];
}

/**
 * Vite 插件：
 * - `import x from './a.ts?zh-TW'` 得到 a.ts 转成繁体后的模块（下载页文案等），转换在 Node 侧完成，词典不进浏览器包；
 * - 开发服务器运行期间，简体页面增删改时同步更新 docs/zh-TW/ 下的对应页面。
 */
export function zhTWPlugin(docsDir: string): Plugin {
  return {
    name: 'musicfree:zh-tw',
    enforce: 'pre',
    transform(code, id) {
      const query = id.split('?')[1];
      if (query && new URLSearchParams(query).has('zh-TW')) {
        return { code: toTraditional(code), map: null };
      }
    },
    configureServer(server) {
      const sync = (file: string) => {
        const rel = path.relative(docsDir, file).split(path.sep).join('/');
        if (!rel.startsWith('..') && isSourcePage(rel)) {
          generateOne(docsDir, rel);
        }
      };
      server.watcher.on('add', sync).on('change', sync).on('unlink', sync);
    },
  };
}
