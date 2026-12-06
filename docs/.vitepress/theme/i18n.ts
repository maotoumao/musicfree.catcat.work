// 浏览器端按当前语言（VitePress 的 localeIndex）选界面文案。
// 繁体文案由简体在构建期转换（import './x.ts?zh-TW'，见 .vitepress/i18n/locales.ts），英文缺失或缺字段时回退简体。

export interface LocaleVariants<T> {
  /** 简体中文，也是所有缺失项的回退 */
  zhCN: T;
  zhTW?: unknown;
  en?: unknown;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** 以 base 为准逐项合并：override 里同位置有非空字符串（或同类型的值）才采用，否则用 base */
export function withFallback<T>(base: T, override: unknown): T {
  if (isPlainObject(base)) {
    const source = isPlainObject(override) ? override : {};
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(base)) {
      out[key] = withFallback((base as Record<string, unknown>)[key], source[key]);
    }
    return out as T;
  }
  if (typeof base === 'string') {
    return (typeof override === 'string' && override.trim() ? override : base) as T;
  }
  return (typeof override === typeof base ? override : base) as T;
}

export function localized<T>(localeIndex: string, variants: LocaleVariants<T>): T {
  const override = localeIndex === 'zh-TW' ? variants.zhTW : localeIndex === 'en' ? variants.en : undefined;
  return override === undefined ? variants.zhCN : withFallback(variants.zhCN, override);
}
