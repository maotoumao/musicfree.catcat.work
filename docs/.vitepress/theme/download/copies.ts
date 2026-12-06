// 下载页三种语言的文案（只在 Vite 构建 / 开发服务器里用）。
// 繁体由 copy.ts 构建期转换，与简体不会漂移；英文 copy.en.ts 不存在或缺字段时回退简体。

import { localized } from '../i18n.ts';
import { copy as zhCN } from './copy.ts';
// @ts-ignore 由 .vitepress/i18n/locales.ts 里的 Vite 插件处理
import { copy as zhTW } from './copy.ts?zh-TW';

const enModules = import.meta.glob<{ copyEn?: unknown }>('./copy.en.ts', { eager: true });
const en = Object.values(enModules)[0]?.copyEn;

export type Copy = typeof zhCN;

export function copyFor(localeIndex: string): Copy {
  return localized(localeIndex, { zhCN, zhTW, en });
}
