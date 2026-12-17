// 更新日志页三种语言的文案（只在 Vite 构建 / 开发服务器里用）。

import { localized } from '../i18n.ts';
import { copy as zhCN, copyEn as en } from './copy.ts';
// @ts-ignore 由 .vitepress/i18n/locales.ts 里的 Vite 插件处理
import { copy as zhTW } from './copy.ts?zh-TW';

export type ChangelogCopy = typeof zhCN;

export function changelogCopyFor(localeIndex: string): ChangelogCopy {
  return localized(localeIndex, { zhCN, zhTW, en });
}
