// 生成 docs/zh-TW/ 下的繁体页面。只在 Node 侧使用。

import fs from 'node:fs';
import path from 'node:path';

import { convertMarkdown } from './zh-tw.mjs';

export const ZH_TW_DIR = 'zh-TW';
/** 不作为简体源的目录：各语言目录、VitePress 配置、静态资源 */
const SKIP_DIRS = new Set([ZH_TW_DIR, 'en', '.vitepress', 'public', 'node_modules']);

/** 简体源文件相对 docs/ 的路径（posix 分隔符） */
export function listSourcePages(docsDir, dir = '') {
  const out = [];
  for (const entry of fs.readdirSync(path.join(docsDir, dir), { withFileTypes: true })) {
    const rel = dir ? `${dir}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) {
        out.push(...listSourcePages(docsDir, rel));
      }
    } else if (entry.name.endsWith('.md')) {
      out.push(rel);
    }
  }
  return out;
}

/** 是否为简体源页面（相对 docs/ 的路径） */
export function isSourcePage(rel) {
  const parts = rel.split(/[\\/]/);
  return rel.endsWith('.md') && !parts.slice(0, -1).some(p => SKIP_DIRS.has(p));
}

/** 生成（或删除）单个页面对应的繁体页面 */
export function generateOne(docsDir, rel) {
  const target = path.join(docsDir, ZH_TW_DIR, rel);
  const source = path.join(docsDir, rel);
  if (!fs.existsSync(source)) {
    fs.rmSync(target, { force: true });
    return;
  }
  const converted = convertMarkdown(fs.readFileSync(source, 'utf8'));
  // 内容不变时不写，免得开发服务器无谓地重新加载
  if (fs.existsSync(target) && fs.readFileSync(target, 'utf8') === converted) {
    return;
  }
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, converted);
}

/** 清空并重新生成全部繁体页面，返回页面数 */
export function generateAll(docsDir) {
  fs.rmSync(path.join(docsDir, ZH_TW_DIR), { recursive: true, force: true });
  const pages = listSourcePages(docsDir);
  pages.forEach(rel => generateOne(docsDir, rel));
  return pages.length;
}
