// 扫描构建产物里所有 HTML 的站内链接（href / src），报告指向不存在的页面、文件或锚点的链接。
// VitePress 构建只检查 Markdown 正文里的链接，导航、侧边栏、HTML 属性里的链接靠这里兜底。
// 运行：npm run docs:build && node scripts/check-links.mjs [dist 目录]

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = path.resolve(process.argv[2] ?? fileURLToPath(new URL('../docs/.vitepress/dist/', import.meta.url)));

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });
}

/** 只在浏览器端渲染、静态 HTML 里没有的锚点：下载页的产品区块（DownloadCenter 在 ClientOnly 里） */
const CLIENT_ANCHORS = [{ page: /(^|\/)download\.html$/, ids: ['android', 'desktop'] }];

const htmlFiles = walk(dist).filter(f => f.endsWith('.html'));
const idsCache = new Map();

function idsOf(file) {
  if (!idsCache.has(file)) {
    const html = fs.readFileSync(file, 'utf8');
    idsCache.set(file, new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])));
  }
  return idsCache.get(file);
}

/** 站内路径对应的产物文件（与 GitHub Pages 的解析一致：目录取 index.html，无扩展名补 .html） */
function resolveFile(urlPath) {
  const rel = decodeURIComponent(urlPath).replace(/^\//, '');
  const candidates = urlPath.endsWith('/') ? [path.join(rel, 'index.html')] : [rel, `${rel}.html`, path.join(rel, 'index.html')];
  for (const c of candidates) {
    const file = path.join(dist, c);
    if (fs.existsSync(file) && fs.statSync(file).isFile()) {
      return file;
    }
  }
  return null;
}

const problems = [];
let checked = 0;
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, 'utf8');
  const pageUrl = new URL(`https://site.invalid/${path.relative(dist, file).split(path.sep).join('/')}`);
  for (const m of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    const raw = m[1].replace(/&amp;/g, '&');
    if (!raw || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw)) {
      continue; // 外链、mailto:、javascript: 等
    }
    const url = new URL(raw, pageUrl);
    if (url.host !== 'site.invalid') {
      continue;
    }
    checked++;
    const target = raw.startsWith('#') ? file : resolveFile(url.pathname);
    const where = `${path.relative(dist, file)} → ${raw}`;
    if (!target) {
      problems.push(`缺页面/文件：${where}`);
      continue;
    }
    const hash = decodeURIComponent(url.hash.slice(1));
    const rel = path.relative(dist, target).split(path.sep).join('/');
    const clientOnly = CLIENT_ANCHORS.some(a => a.page.test(rel) && a.ids.includes(hash));
    if (hash && target.endsWith('.html') && !clientOnly && !idsOf(target).has(hash)) {
      problems.push(`缺锚点：${where}`);
    }
  }
}

console.log(`扫描 ${htmlFiles.length} 个页面、${checked} 个站内链接`);
if (problems.length) {
  console.log([...new Set(problems)].join('\n'));
  process.exit(1);
}
console.log('没有死链');
