// 按浏览器语言自动跳转：跳转规则、语言菜单选择的识别、内联脚本可执行。
// 运行：npm test（即 node --test 'tests/*.test.mts'）
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  LOCALE_REDIRECT_SCRIPT,
  LOCALE_STORAGE_KEY,
  chosenLocale,
  localeRedirect,
} from '../docs/.vitepress/i18n/redirect.mjs';

const CHROME = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36';

test('没选过语言时按浏览器语言列表里第一个中文或英文跳转', () => {
  const go = (languages: string[]) => localeRedirect('/download', languages, null, CHROME);
  assert.equal(go(['en-US', 'en']), '/en/download');
  assert.equal(go(['zh-CN', 'zh']), null);
  assert.equal(go(['zh']), null);
  assert.equal(go(['zh-Hans-HK']), null);
  for (const tw of ['zh-TW', 'zh-HK', 'zh-MO', 'zh-Hant', 'zh-Hant-TW', 'ZH-tw']) {
    assert.equal(go([tw]), '/zh-TW/download', tw);
  }
  assert.equal(go(['ja-JP', 'zh-CN', 'en']), null, '日文之后是简体');
  assert.equal(go(['fr', 'en-GB', 'zh-CN']), '/en/download');
  assert.equal(go(['ja-JP']), '/en/download', '没有中文也没有英文时用英文');
  assert.equal(go([]), '/en/download');
  assert.equal(go(['zhx', 'english']), '/en/download', '不是 zh / en 语言标签');
});

test('语言菜单里选过的语言优先，非法值忽略', () => {
  assert.equal(localeRedirect('/', ['en-US'], 'root', CHROME), null);
  assert.equal(localeRedirect('/', ['zh-CN'], 'en', CHROME), '/en/');
  assert.equal(localeRedirect('/usage/mobile/install', ['en-US'], 'zh-TW', CHROME), '/zh-TW/usage/mobile/install');
  assert.equal(localeRedirect('/', ['zh-CN'], 'fr', CHROME), null);
  assert.equal(localeRedirect('/', ['en-US'], '', CHROME), '/en/');
});

test('带语言前缀的页面与爬虫不跳', () => {
  for (const path of ['/en/', '/en', '/en/download', '/zh-TW/', '/zh-TW', '/zh-TW/download']) {
    assert.equal(localeRedirect(path, ['ja-JP'], 'root', CHROME), null, path);
  }
  assert.equal(localeRedirect('/english', ['en-US'], null, CHROME), '/en/english', '只认完整的前缀段');
  for (const ua of ['Mozilla/5.0 (compatible; Googlebot/2.1)', 'Baiduspider', 'bingbot/2.0', 'Algolia Crawler', 'Chrome-Lighthouse']) {
    assert.equal(localeRedirect('/', ['en-US'], null, ua), null, ua);
  }
});

test('语言菜单的链接识别成对应语言，其他链接不算', () => {
  const link = (menu: string, href: string) => ({
    closest: (selector: string) =>
      selector.split(',').some(s => s.trim().startsWith(`.${menu} `)) ? { href: `https://musicfree.catcat.work${href}` } : null,
  });
  (globalThis as { location?: unknown }).location = { href: 'https://musicfree.catcat.work/en/' };
  assert.equal(chosenLocale(link('VPNavBarTranslations', '/download')), 'root');
  assert.equal(chosenLocale(link('VPNavScreenTranslations', '/zh-TW/')), 'zh-TW');
  assert.equal(chosenLocale(link('VPNavBarTranslations', '/en/usage/mobile/install')), 'en');
  assert.equal(chosenLocale(link('VPNavBarExtra', '/download')), 'root', '768～1279 宽度的「…」菜单');
  assert.equal(chosenLocale(link('VPNavBar', '/en/')), null);
  assert.equal(chosenLocale(null), null);
});

test('内联脚本能在浏览器环境执行：跳转、记住菜单选择', () => {
  const run = (pathname: string, languages: string[], stored: string | null) => {
    const store = new Map<string, string>(stored ? [[LOCALE_STORAGE_KEY, stored]] : []);
    const listeners: ((event: { target: unknown }) => void)[] = [];
    let replaced: string | null = null;
    const env = {
      navigator: { languages, userAgent: CHROME, webdriver: false },
      location: { pathname, search: '?a=1', hash: '#x', href: `https://musicfree.catcat.work${pathname}`, replace: (u: string) => (replaced = u) },
      localStorage: { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => store.set(k, v) },
      document: { addEventListener: (_: string, fn: (event: { target: unknown }) => void) => listeners.push(fn) },
    };
    new Function(...Object.keys(env), LOCALE_REDIRECT_SCRIPT)(...Object.values(env));
    return { replaced, listeners, store };
  };
  assert.equal(run('/download', ['en-US'], null).replaced, '/en/download?a=1#x');
  assert.equal(run('/download', ['en-US'], 'root').replaced, null);
  const page = run('/en/', ['en-US'], null);
  assert.equal(page.replaced, null);
  assert.equal(page.listeners.length, 1);
  page.listeners[0]({ target: { closest: () => ({ href: 'https://musicfree.catcat.work/' }) } });
  assert.equal(page.store.get(LOCALE_STORAGE_KEY), 'root');
});
