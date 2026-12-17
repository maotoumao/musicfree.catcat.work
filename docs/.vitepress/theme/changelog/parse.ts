// 解析两端 App 仓库的 changelog（Keep a Changelog + 双语约定）并渲染成更新日志页要用的结构。
// 纯计算，构建期（数据加载器）和测试里都能用，不依赖 Node 或浏览器。
//
// 两端格式：
//   ## [Unreleased] / ## Unreleased
//   ## [1.0.1] - 2026-12-06 / ## 1.0.1 - 2026-12-06 / ## 1.0.0-beta.4 - 2026-03-23 · 预发布 Pre-release
//   ### 新增 … ### 修复（中文小节在前） ### Added … ### Fixed（英文小节在后，可缺）
//   - 条目（一行一条，可含 `代码`、**加粗**、[链接](url)、(#123)）

export type Kind = 'added' | 'changed' | 'fixed' | 'removed' | 'security' | 'deprecated' | 'breaking' | 'developers' | 'other';

export interface Section {
  kind: Kind;
  /** 小节标题，按 changelog 原文 */
  label: string;
  /** 条目原文（Markdown 行内语法） */
  entries: string[];
}

export interface Release {
  /** 版本号（不带 v）；未发布为 'unreleased' */
  version: string;
  unreleased: boolean;
  prerelease: boolean;
  date: string | null;
  zh: Section[];
  en: Section[];
}

/** 按页面语言展开后的一个版本：条目已渲染成 HTML */
export interface RenderedRelease {
  version: string;
  unreleased: boolean;
  prerelease: boolean;
  date: string | null;
  /** 该语言没有条目、改用中文时为 true（只会出现在英文页） */
  fallback: boolean;
  sections: { kind: Kind; label: string; entries: string[] }[];
}

const KINDS: [Kind, RegExp][] = [
  ['added', /^(新增|Added)$/i],
  ['changed', /^(变更|Changed)$/i],
  ['fixed', /^(修复|Fixed)$/i],
  ['removed', /^(移除|Removed)$/i],
  ['security', /^(安全|Security)$/i],
  ['deprecated', /^(弃用|Deprecated)$/i],
  ['breaking', /^(破坏性变更|Breaking Changes?)$/i],
  ['developers', /^(开发者|Developers?)$/i],
];

const CJK = /[㐀-鿿]/;

function kindOf(label: string): Kind {
  return KINDS.find(([, re]) => re.test(label))?.[0] ?? 'other';
}

/** 版本行：返回 null 表示不是版本行 */
function parseVersionLine(head: string): Omit<Release, 'zh' | 'en'> | null {
  if (/^\[?unreleased\]?$/i.test(head)) {
    return { version: 'unreleased', unreleased: true, prerelease: false, date: null };
  }
  const m = /^\[?v?(\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)\]?(?:\s*-\s*(\d{4}-\d{2}-\d{2}))?/.exec(head);
  if (!m) {
    return null;
  }
  return { version: m[1], unreleased: false, prerelease: m[1].includes('-'), date: m[2] ?? null };
}

export function parseChangelog(markdown: string): Release[] {
  const releases: Release[] = [];
  let release: Release | null = null;
  let section: Section | null = null;
  let entry = -1; // 当前小节里最后一条的下标，用于拼接折行

  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trimEnd();
    const h2 = /^##\s+(.+)$/.exec(line);
    if (h2) {
      const meta = parseVersionLine(h2[1].trim());
      release = meta ? { ...meta, zh: [], en: [] } : null;
      if (release) {
        releases.push(release);
      }
      section = null;
      continue;
    }
    if (!release) {
      continue;
    }
    const h3 = /^###\s+(.+)$/.exec(line);
    if (h3) {
      const label = h3[1].trim();
      section = { kind: kindOf(label), label, entries: [] };
      (CJK.test(label) ? release.zh : release.en).push(section);
      entry = -1;
      continue;
    }
    if (!section) {
      continue;
    }
    const bullet = /^\s*[-*]\s+(.*)$/.exec(line);
    if (bullet && !/^\s{2,}/.test(line)) {
      section.entries.push(bullet[1].trim());
      entry = section.entries.length - 1;
    } else if (line.trim() && entry >= 0) {
      // 折行或缩进的续行并进上一条
      section.entries[entry] += ` ${line.trim().replace(/^[-*]\s+/, '')}`;
    } else if (!line.trim()) {
      entry = -1;
    }
  }

  for (const r of releases) {
    r.zh = r.zh.filter(s => s.entries.length > 0);
    r.en = r.en.filter(s => s.entries.length > 0);
  }
  return releases.filter(r => r.zh.length > 0 || r.en.length > 0);
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** 只放行 http(s) 链接，其余（javascript: 等）当普通文字 */
function safeUrl(url: string): string | null {
  return /^https?:\/\//i.test(url) ? url : null;
}

/**
 * 条目原文 → HTML：转义后处理行内代码、加粗、链接和裸 (#123)。
 * issueBase 是裸 #123 指向的仓库 issues 地址。
 */
export function renderInline(text: string, issueBase: string): string {
  // 先把行内代码取出来，免得里面的 * [ ] # 被当成语法
  const codes: string[] = [];
  let html = text.replace(/`([^`]+)`/g, (_, code: string) => {
    codes.push(`<code>${escapeHtml(code)}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  html = escapeHtml(html);
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (whole, label: string, url: string) => {
    // url 已转义过，还原 &amp; 再判断、再转义写进属性
    const target = safeUrl(url.replace(/&amp;/g, '&'));
    if (!target) {
      return whole;
    }
    const ref = /^(#\d+|@[\w-]+)$/.test(label) ? ' class="cl-ref"' : '';
    return `<a${ref} href="${escapeHtml(target)}" target="_blank" rel="noopener">${label}</a>`;
  });
  // 裸 issue 号：(#123)、（#123、#124） 里的 #123，不碰已经在链接里的
  html = html.replace(/(^|[\s(（、,，])#(\d+)\b(?![^<]*<\/a>)/g, (_, pre: string, n: string) =>
    `${pre}<a class="cl-ref" href="${issueBase}/${n}" target="_blank" rel="noopener">#${n}</a>`,
  );
  return html.replace(/\u0000(\d+)\u0000/g, (_, i: string) => codes[Number(i)]);
}

/**
 * 按页面语言展开：中文页用中文小节；英文页用英文小节，该版本没有英文时改用中文并标记 fallback。
 * convert 用于繁体页把中文原文转成繁体（在渲染 HTML 之前转，链接地址由转换函数自己保留）。
 */
export function renderReleases(
  releases: Release[],
  options: { lang: 'zh' | 'en'; issueBase: string; convert?: (text: string) => string },
): RenderedRelease[] {
  const convert = options.convert ?? (text => text);
  return releases.map(r => {
    const fallback = options.lang === 'en' && r.en.length === 0;
    const sections = options.lang === 'en' && !fallback ? r.en : r.zh;
    return {
      version: r.version,
      unreleased: r.unreleased,
      prerelease: r.prerelease,
      date: r.date,
      fallback,
      sections: sections.map(s => ({
        kind: s.kind,
        label: convert(s.label),
        entries: s.entries.map(e => renderInline(convert(e), options.issueBase)),
      })),
    };
  });
}

/**
 * 默认展开哪些版本：开发中的版本，加上最新的一个已发布版本（以及比它新的预发布版本）。
 * 其余折叠——早期版本的条目很长，全部展开会把最新内容淹没。
 */
export function splitReleases<T extends { unreleased: boolean; prerelease: boolean }>(releases: T[]): { shown: T[]; folded: T[] } {
  const latestStable = releases.findIndex(r => !r.unreleased && !r.prerelease);
  const cut = latestStable >= 0 ? latestStable + 1 : releases.findIndex(r => !r.unreleased) + 1;
  const end = cut > 0 ? cut : releases.length;
  return { shown: releases.slice(0, end), folded: releases.slice(end) };
}
