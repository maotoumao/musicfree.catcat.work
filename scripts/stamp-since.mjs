// 正式版发布后，把文档里某一端的版本徽章从「待发布」换成实际版本号：
//   <Since android="next" desktop="next" />  →  <Since android="1.0.2" desktop="next" />
// 只改简体和英文源文件（繁体页面构建时由简体生成），代码块和行内代码里的示例不动。
// 每端已处理到的版本记在 docs/.vitepress/theme/since/released.json：同一版本或更旧的版本再来（重跑、补发旧版本）直接跳过，
// 免得把后来合入的 next 标成旧版本号。
// 由部署工作流在收到 App 仓库的 app-released 事件时运行（见 .github/workflows/deploy.yml），也可以手动运行：
//   node scripts/stamp-since.mjs android 1.0.2

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const PLATFORMS = ['android', 'desktop'];
/** 只接受正式版版本号：beta 等预发布不替换，等正式版 */
const STABLE_VERSION = /^\d+\.\d+\.\d+$/;
/** 不作为源文件的目录：生成的繁体页面、VitePress 配置、静态资源 */
const SKIP_DIRS = new Set(['zh-TW', '.vitepress', 'public', 'node_modules']);
/** 相对 docs/ 的已处理版本记录 */
export const RELEASED_FILE = '.vitepress/theme/since/released.json';
/** 一个单行、自闭合的 <Since …/> 标签；标签名后必须是空白，避免匹配 <Since-x> 之类 */
const SINCE_TAG = /<Since\s[^<>\n]*\/>/g;

/** 行首的围栏（允许在引用块里），返回围栏字符串 */
function fenceOf(line) {
  const m = /^\s*(?:>\s*)*(`{3,}|~{3,})/.exec(line);
  return m ? m[1] : null;
}

/** 把一行按行内代码切开：奇数下标是行内代码（成对的等长反引号串），偶数下标是普通文本 */
function splitInlineCode(line) {
  const parts = [];
  let last = 0;
  const open = /`+/g;
  let m;
  while ((m = open.exec(line))) {
    const ticks = m[0];
    // 找下一个长度完全相同的反引号串
    const close = new RegExp(`(?<!\`)${ticks}(?!\`)`, 'g');
    close.lastIndex = m.index + ticks.length;
    const c = close.exec(line);
    if (!c) {
      continue;
    }
    parts.push(line.slice(last, m.index), line.slice(m.index, c.index + ticks.length));
    last = c.index + ticks.length;
    open.lastIndex = last;
  }
  parts.push(line.slice(last));
  return parts;
}

/** 逐行处理正文（跳过代码块与行内代码）：fn(text, lineNo) 返回替换后的文本 */
function mapProse(markdown, fn) {
  let fence = null;
  return markdown
    .split('\n')
    .map((line, index) => {
      const f = fenceOf(line);
      if (fence) {
        if (f && f[0] === fence[0] && f.length >= fence.length) {
          fence = null;
        }
        return line;
      }
      if (f) {
        fence = f;
        return line;
      }
      return splitInlineCode(line)
        .map((part, i) => (i % 2 === 1 ? part : fn(part, index + 1)))
        .join('');
    })
    .join('\n');
}

/** 一段 Markdown 里把 platform="next" 换成版本号，返回 { text, count } */
export function stampSince(markdown, platform, version) {
  if (!PLATFORMS.includes(platform)) {
    throw new Error(`未知的平台：${platform}`);
  }
  if (!STABLE_VERSION.test(version)) {
    throw new Error(`不是正式版版本号：${version}`);
  }
  // 属性名前必须是空白，避免匹配 data-android 之类
  const attr = new RegExp(`(?<=\\s)(${platform}\\s*=\\s*)(["'])next\\2`, 'g');
  let count = 0;
  const text = mapProse(markdown, prose =>
    prose.replace(SINCE_TAG, tag =>
      tag.replace(attr, (_, head, q) => {
        count++;
        return `${head}${q}${version}${q}`;
      }),
    ),
  );
  return { text, count };
}

/** 检查写法：<Since> 必须单行、自闭合，只有 android / desktop 属性，值是 next 或 x.y.z。返回问题列表 */
export function lintSince(markdown) {
  const problems = [];
  mapProse(markdown, (prose, lineNo) => {
    for (const tag of prose.match(SINCE_TAG) ?? []) {
      const attrPattern = /(?<=\s)([\w-]+)\s*=\s*(["'])([^"']*)\2/g;
      const attrs = [...tag.matchAll(attrPattern)];
      // 认出的属性以外只能是空白：desktop=next、:desktop="'next'" 这类写法能显示，替换脚本却认不出
      if (tag.slice('<Since'.length, -'/>'.length).replace(attrPattern, '').trim()) {
        problems.push(`第 ${lineNo} 行：${tag} 的属性要写成 android="…" / desktop="…"`);
      }
      if (attrs.length === 0) {
        problems.push(`第 ${lineNo} 行：${tag} 没有写平台`);
      }
      for (const [, name, , value] of attrs) {
        if (!PLATFORMS.includes(name)) {
          problems.push(`第 ${lineNo} 行：${tag} 里的 ${name} 不是 android / desktop`);
        } else if (value !== 'next' && !STABLE_VERSION.test(value)) {
          problems.push(`第 ${lineNo} 行：${tag} 里的 ${name}="${value}" 应为 next 或 x.y.z`);
        }
      }
    }
    // 去掉合规的标签后还剩 <Since：跨行或没自闭合，替换脚本认不出来
    if (/<Since\b/.test(prose.replace(SINCE_TAG, ''))) {
      problems.push(`第 ${lineNo} 行：<Since> 要写在一行内并以 /> 结尾`);
    }
    return prose;
  });
  return problems;
}

/** docs/ 下的简体与英文源文件 */
export function listSourceFiles(docsDir, dir = '') {
  const out = [];
  for (const entry of fs.readdirSync(path.join(docsDir, dir), { withFileTypes: true })) {
    const rel = dir ? `${dir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) {
        out.push(...listSourceFiles(docsDir, rel));
      }
    } else if (entry.name.endsWith('.md')) {
      out.push(rel);
    }
  }
  return out;
}

function compareVersions(a, b) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) {
      return pa[i] - pb[i];
    }
  }
  return 0;
}

/**
 * 替换 docs/ 下所有源文件并更新已处理版本记录。
 * 返回 { skipped, changed }：skipped 是跳过原因（版本不比记录新），changed 是改动的文件与次数。
 */
export function stampDocs(docsDir, platform, version) {
  stampSince('', platform, version); // 先校验参数
  const recordFile = path.join(docsDir, RELEASED_FILE);
  const record = fs.existsSync(recordFile) ? JSON.parse(fs.readFileSync(recordFile, 'utf8')) : {};
  const done = record[platform];
  if (done && compareVersions(version, done) <= 0) {
    return { skipped: `${platform} 已处理到 ${done}，${version} 不再替换`, changed: [] };
  }
  const changed = [];
  for (const rel of listSourceFiles(docsDir)) {
    const file = path.join(docsDir, rel);
    const source = fs.readFileSync(file, 'utf8');
    const { text, count } = stampSince(source, platform, version);
    if (count > 0) {
      fs.writeFileSync(file, text);
      changed.push({ file: rel, count });
    }
  }
  fs.mkdirSync(path.dirname(recordFile), { recursive: true });
  fs.writeFileSync(recordFile, `${JSON.stringify({ ...record, [platform]: version }, null, 2)}\n`);
  return { skipped: null, changed };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const [platform, version] = process.argv.slice(2);
  const docsDir = fileURLToPath(new URL('../docs/', import.meta.url));
  try {
    const { skipped, changed } = stampDocs(docsDir, platform, version);
    if (skipped) {
      console.log(skipped);
    } else {
      for (const { file, count } of changed) {
        console.log(`${file}: ${count} 处`);
      }
      console.log(`${platform} ${version}：改了 ${changed.length} 个文件`);
    }
  } catch (error) {
    console.error(String(error instanceof Error ? error.message : error));
    process.exit(1);
  }
}
