// 由 docs/ 下的简体 Markdown 生成繁体页面到 docs/zh-TW/（已 gitignore，不手工维护）。
// docs:dev / docs:build 前自动执行（docs:preview 预览的是已构建产物）；开发服务器运行期间由 config 里的插件按文件增量更新。
// 运行：node scripts/gen-zh-tw.mjs

import { fileURLToPath } from 'node:url';

import { generateAll } from '../docs/.vitepress/i18n/generate.mjs';

const docsDir = fileURLToPath(new URL('../docs/', import.meta.url));
const count = generateAll(docsDir);
console.log(`zh-TW: 已生成 ${count} 个页面`);
