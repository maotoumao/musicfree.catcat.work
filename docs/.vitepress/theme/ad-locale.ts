// 按当前语言取广告位文字（只在 Vite 构建 / 开发服务器里用）。

import { computed } from 'vue';
import { useData } from 'vitepress';

import { adCopy, adCopyEn } from './ad-copy.ts';
// @ts-ignore 由 .vitepress/i18n/locales.ts 里的 Vite 插件处理
import { adCopy as adCopyZhTW } from './ad-copy.ts?zh-TW';
import { localized } from './i18n.ts';

export function useAdCopy() {
  const { localeIndex } = useData();
  return computed(() => localized(localeIndex.value, { zhCN: adCopy, zhTW: adCopyZhTW, en: adCopyEn }));
}
