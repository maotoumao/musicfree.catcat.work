// 多语言：繁体转换、站内链接改写、页面生成、语言配置、按语言选文案与回退。
// 运行：npm test（即 node --test 'tests/*.test.mts'）
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { generateAll, generateOne, isSourcePage } from '../docs/.vitepress/i18n/generate.mjs';
import { locales, transformHead } from '../docs/.vitepress/i18n/locales.ts';
import { convertMarkdown, convertThemeConfig, localizeLink, toTraditional } from '../docs/.vitepress/i18n/zh-tw.mjs';
import { adCopy, adCopyEn } from '../docs/.vitepress/theme/ad-copy.ts';
import { isDownloadPath } from '../docs/.vitepress/theme/ads.ts';
import { copy } from '../docs/.vitepress/theme/download/copy.ts';
import { localized, withFallback } from '../docs/.vitepress/theme/i18n.ts';

const themeDir = fileURLToPath(new URL('../docs/.vitepress/theme/', import.meta.url));

test('简体转繁体用台湾用语，外链原样保留', () => {
  assert.equal(toTraditional('下载歌曲和软件'), '下載歌曲和軟體');
  assert.equal(toTraditional('见 https://example.com/下载?q=软件 说明'), '見 https://example.com/下载?q=软件 說明');
  assert.equal(toTraditional('MusicFree 1.0'), 'MusicFree 1.0');
});

test('界面名与 App 繁体界面一致，不按 OpenCC 词汇转换', () => {
  assert.equal(toTraditional('打开【插件管理】，点击【从网络地址安装】或【从本地文件安装】'), '開啟【插件管理】，點選【從網路位址安裝】或【從本機檔案安裝】');
  assert.equal(toTraditional('【权限】'), '【權限】');
  assert.equal(toTraditional('【设置】-【下载】-【文件名格式】'), '【設置】-【下載】-【文件名格式】');
  assert.equal(toTraditional('插件实例可以扩展全局字段'), '插件實例可以擴充全域欄位');
  assert.equal(toTraditional('关注公众号「一只猫头猫」'), '關注公眾號「一只猫头猫」');
  assert.equal(toTraditional('无法后台播放，检查文件扩展名'), '無法背景播放，檢查檔案副檔名');
  // 音效：手机与桌面繁体界面都写「等化器」；桌面设置写「設置」、手机写「設定」
  assert.equal(toTraditional('点击右侧【⋮】：【导出当前预设】、【所有频段归零】'), '點選右側【⋮】：【匯出目前的預設】、【所有頻段歸零】');
  assert.equal(toTraditional('均衡器的均衡预设，选【自定义】后点【调节】'), '等化器的等化器預設，選【自訂】後點【調整】');
  assert.equal(toTraditional('均衡预设会切回【自定义】，音效会改为【无】'), '等化器預設會切回【自訂】，音效會改為【無】');
  assert.equal(toTraditional('在【设置】的【播放】分组中点击【音效】'), '在【設定】的【播放】分組中點選【音效】');
  assert.equal(
    toTraditional('在【设置】-【播放】中找到【音效】，点击右侧的【打开】'),
    '在【設置】-【播放】中找到【音效】，點選右側的【打開】',
  );
});

test('站内页面链接加 /zh-TW 前缀，其余不变', () => {
  const cases: [string, string][] = [
    ['/download', '/zh-TW/download'],
    ['/download#android', '/zh-TW/download#android'],
    ['/usage/mobile/install', '/zh-TW/usage/mobile/install'],
    ['/plugin/protocol.html#搜尋-search', '/zh-TW/plugin/protocol.html#搜尋-search'],
    ['/qa/common.md', '/zh-TW/qa/common.md'],
    ['/usage/', '/zh-TW/usage/'],
    ['/', '/zh-TW/'],
    ['/img/logo.png', '/img/logo.png'],
    ['/img/', '/img/'],
    ['/public/img/a.png', '/public/img/a.png'],
    ['/static/a.js', '/static/a.js'],
    ['/ads.txt', '/ads.txt'],
    ['/favicon.ico', '/favicon.ico'],
    ['/zh-TW/download', '/zh-TW/download'],
    ['/en/download', '/en/download'],
    ['//cdn.example.com/a', '//cdn.example.com/a'],
    ['https://github.com/x', 'https://github.com/x'],
    ['mobile/install', 'mobile/install'],
    ['./a', './a'],
    ['#anchor', '#anchor'],
  ];
  for (const [input, expected] of cases) {
    assert.equal(localizeLink(input), expected, input);
  }
  assert.equal(localizeLink('/download', '/xx'), '/xx/download');
});

test('Markdown 转繁体：正文链接改写，代码、图片、外链不改，脚本相对导入加深一层', () => {
  const source = [
    '---',
    'title: 下载',
    'hero:',
    '  actions:',
    '    - text: 下载',
    '      link: /download',
    '    - link: https://github.com/maotoumao',
    "next: '安卓版-如何安装插件'",
    '---',
    '',
    '<script setup>',
    "import A from './.vitepress/theme/A.vue'",
    "import B from '../x.ts'",
    "import { ref } from 'vue'",
    '</script>',
    '',
    '# 搜索 search',
    '',
    '到[下载页](/download#android)看看，或 [协议](/plugin/protocol.html#搜索-search)。',
    '![图](/public/img/a.png) <img src="/img/b.png" /> <a href="/qa/common">常见问题</a>',
    '[外链](https://example.com/下载) 行内 `[x](/usage/x)` 代码',
    '[ref]: /usage/problems',
    '',
    '```js',
    '// 插件示例 /usage/mobile/install',
    "fetch('/download')",
    '```',
    '',
    '~~~',
    '[x](/qa/pc)',
    '~~~',
    '结尾 [相对](./install-plugin)',
  ].join('\n');
  const out = convertMarkdown(source).split('\n');
  assert.deepEqual(out.slice(0, 9), [
    '---',
    'title: 下載',
    'hero:',
    '  actions:',
    '    - text: 下載',
    '      link: /zh-TW/download',
    '    - link: https://github.com/maotoumao',
    "next: '安卓版-如何安裝插件'",
    '---',
  ]);
  assert.equal(out[11], "import A from '../.vitepress/theme/A.vue'");
  assert.equal(out[12], "import B from '../../x.ts'");
  assert.equal(out[13], "import { ref } from 'vue'");
  // 标题与指向它的锚点一起转换，保持一致
  assert.equal(out[16], '# 搜尋 search');
  assert.equal(out[18], '到[下載頁](/zh-TW/download#android)看看，或 [協議](/zh-TW/plugin/protocol.html#搜尋-search)。');
  assert.equal(out[19], '![圖](/public/img/a.png) <img src="/img/b.png" /> <a href="/zh-TW/qa/common">常見問題</a>');
  assert.equal(out[20], '[外鏈](https://example.com/下载) 行內 `[x](/usage/x)` 程式碼');
  assert.equal(out[21], '[ref]: /zh-TW/usage/problems');
  assert.equal(out[24], '// 插件示例 /usage/mobile/install');
  assert.equal(out[25], "fetch('/download')");
  assert.equal(out[29], '[x](/qa/pc)');
  assert.equal(out[31], '結尾 [相對](./install-plugin)');
});

test('主题配置转繁体：文字转换，站内 link / base / sidebar 键加前缀，外链、图片、函数不变', () => {
  const fn = () => 'x';
  const out = convertThemeConfig({
    nav: [
      { text: '下载', link: '/download' },
      { text: '更新日志', items: [{ text: '安卓版', link: 'https://github.com/a/b/changelog.md' }] },
      { text: '微信公众号', link: '/img/wechat_channel.jpg' },
    ],
    sidebar: {
      '/usage/': [{ text: '安卓版', base: '/usage/', collapsed: false, items: [{ text: '如何安装插件', link: 'mobile/install-plugin' }] }],
    },
    footer: { copyright: "@<a href='https://github.com/maotoumao'>猫头猫</a>" },
    editLink: { pattern: fn },
  });
  assert.deepEqual(out.nav, [
    { text: '下載', link: '/zh-TW/download' },
    { text: '更新日誌', items: [{ text: '安卓版', link: 'https://github.com/a/b/changelog.md' }] },
    { text: '微信公眾號', link: '/img/wechat_channel.jpg' },
  ]);
  assert.deepEqual(out.sidebar, {
    '/zh-TW/usage/': [
      { text: '安卓版', base: '/zh-TW/usage/', collapsed: false, items: [{ text: '如何安裝插件', link: 'mobile/install-plugin' }] },
    ],
  });
  assert.equal(out.footer.copyright, "@<a href='https://github.com/maotoumao'>貓頭貓</a>");
  assert.equal(out.editLink.pattern, fn);
});

/** 收集配置里所有 link 与 sidebar 键 */
function collectLinks(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) {
    value.forEach(v => collectLinks(v, out));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (k === 'link' && typeof v === 'string') {
        out.push(v);
      } else {
        collectLinks(v, out);
      }
    }
  }
  return out;
}

test('三种语言的配置：lang 正确，导航与侧边栏的站内链接都在本语言目录下', () => {
  assert.deepEqual(Object.keys(locales), ['root', 'zh-TW', 'en']);
  assert.equal(locales.root.lang, 'zh-CN');
  assert.equal(locales['zh-TW'].lang, 'zh-TW');
  assert.equal(locales.en.lang, 'en-US');
  assert.equal(locales['zh-TW'].label, '繁體中文');
  const prefix: Record<string, RegExp> = { root: /^\/(?!zh-TW\/|en\/)/, 'zh-TW': /^\/zh-TW\//, en: /^\/en\// };
  for (const [key, locale] of Object.entries(locales)) {
    const theme = locale.themeConfig as { nav: unknown; sidebar: Record<string, unknown> };
    const internal = collectLinks([theme.nav, theme.sidebar]).filter(l => l.startsWith('/') && !l.startsWith('/img/'));
    assert.ok(internal.length > 5, key);
    internal.forEach(l => assert.match(l, prefix[key], `${key}: ${l}`));
    Object.keys(theme.sidebar).forEach(k => assert.match(k, prefix[key], `${key} sidebar: ${k}`));
  }
  // 繁体侧边栏与简体一一对应（自动转换，不会漂移）
  const rootLinks = collectLinks((locales.root.themeConfig as any).sidebar);
  const twLinks = collectLinks((locales['zh-TW'].themeConfig as any).sidebar);
  assert.deepEqual(twLinks, rootLinks.map(l => localizeLink(l)));
  // 繁体页面的编辑链接指向简体原文
  const pattern = (locales['zh-TW'].themeConfig as any).editLink.pattern;
  assert.equal(
    pattern({ filePath: 'zh-TW/usage/pc/install.md' }),
    'https://github.com/maotoumao/musicfree.catcat.work/edit/master/docs/usage/pc/install.md',
  );
});

test('hreflang：只声明实际存在的各语言页面', () => {
  const siteConfig = { pages: ['index.md', 'zh-TW/index.md', 'en/index.md', 'qa/pc.md', 'zh-TW/qa/pc.md'] } as any;
  const head = transformHead({ pageData: { relativePath: 'zh-TW/qa/pc.md' } as any, siteConfig });
  assert.deepEqual(
    head.map(h => [h[1].hreflang, h[1].href]),
    [
      ['zh-CN', 'https://musicfree.catcat.work/qa/pc.html'],
      ['x-default', 'https://musicfree.catcat.work/qa/pc.html'],
      ['zh-TW', 'https://musicfree.catcat.work/zh-TW/qa/pc.html'],
    ],
  );
  const home = transformHead({ pageData: { relativePath: 'en/index.md' } as any, siteConfig });
  assert.deepEqual(
    home.map(h => h[1].href),
    ['https://musicfree.catcat.work/', 'https://musicfree.catcat.work/', 'https://musicfree.catcat.work/zh-TW/', 'https://musicfree.catcat.work/en/'],
  );
  assert.deepEqual(transformHead({ pageData: { relativePath: 'only.md' } as any, siteConfig }), []);
});

test('生成繁体页面：只取简体源，清掉过期页面，源文件删除时同步删除', () => {
  const docs = fs.mkdtempSync(path.join(os.tmpdir(), 'zh-tw-gen-'));
  const write = (rel: string, text: string) => {
    fs.mkdirSync(path.dirname(path.join(docs, rel)), { recursive: true });
    fs.writeFileSync(path.join(docs, rel), text);
  };
  try {
    write('index.md', '[下载](/download)');
    write('usage/a.md', '# 软件');
    write('en/index.md', 'English');
    write('.vitepress/x.md', 'x');
    write('public/y.md', 'y');
    write('zh-TW/stale.md', '过期');
    assert.equal(generateAll(docs), 2);
    const generated = fs.readdirSync(path.join(docs, 'zh-TW'), { recursive: true }).map(String).sort();
    assert.deepEqual(generated, ['index.md', 'usage', path.join('usage', 'a.md')].sort());
    assert.equal(fs.readFileSync(path.join(docs, 'zh-TW/index.md'), 'utf8'), '[下載](/zh-TW/download)');
    assert.equal(fs.readFileSync(path.join(docs, 'zh-TW/usage/a.md'), 'utf8'), '# 軟體');

    fs.rmSync(path.join(docs, 'usage/a.md'));
    generateOne(docs, 'usage/a.md');
    assert.equal(fs.existsSync(path.join(docs, 'zh-TW/usage/a.md')), false);

    assert.equal(isSourcePage('usage/a.md'), true);
    assert.equal(isSourcePage('zh-TW/usage/a.md'), false);
    assert.equal(isSourcePage('en/a.md'), false);
    assert.equal(isSourcePage('.vitepress/a.md'), false);
    assert.equal(isSourcePage('usage/a.ts'), false);
  } finally {
    fs.rmSync(docs, { recursive: true, force: true });
  }
});

/** 与 Vite 插件相同的方式（整份源码转繁体）得到 `x.ts?zh-TW` 模块 */
async function importZhTW(file: string) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'zh-tw-mod-'));
  const target = path.join(dir, path.basename(file));
  fs.writeFileSync(target, toTraditional(fs.readFileSync(path.join(themeDir, file), 'utf8')));
  try {
    return await import(pathToFileURL(target).href);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

/** 结构一致，且每个字符串都是简体对应项的转换结果 */
function assertConverted(zh: unknown, tw: unknown, at = 'copy') {
  if (typeof zh === 'string') {
    assert.equal(tw, toTraditional(zh), at);
  } else {
    assert.deepEqual(Object.keys(tw as object), Object.keys(zh as object), at);
    for (const key of Object.keys(zh as object)) {
      assertConverted((zh as any)[key], (tw as any)[key], `${at}.${key}`);
    }
  }
}

test('下载页与广告位的繁体文案由简体逐项转换得到', async () => {
  const { copy: copyZhTW } = await importZhTW('download/copy.ts');
  assertConverted(copy, copyZhTW);
  assert.equal(copyZhTW.lineR2, '國內線路');
  assert.equal(copyZhTW.files['android-universal-apk'], toTraditional(copy.files['android-universal-apk']));
  const { adCopy: adZhTW } = await importZhTW('ad-copy.ts');
  assert.equal(adZhTW.label, '廣告');
  assert.equal(adCopyEn.label, 'Advertisement');
});

test('按语言选文案：繁体 / 英文取各自版本，缺失或缺字段时回退简体', () => {
  const zhCN = { a: '简', nested: { b: '乙', c: '丙' }, n: 1 };
  assert.equal(localized('root', { zhCN, zhTW: { a: '繁' } }), zhCN);
  assert.equal(localized('zh-TW', { zhCN, zhTW: { a: '繁' } }).a, '繁');
  assert.deepEqual(localized('en', { zhCN }), zhCN);
  assert.deepEqual(localized('en', { zhCN, en: { a: 'EN', nested: { b: 'B', c: '' }, extra: 'x' } }), {
    a: 'EN',
    nested: { b: 'B', c: '丙' },
    n: 1,
  });
  assert.deepEqual(localized('fr', { zhCN, en: { a: 'EN' } }), zhCN);
  assert.deepEqual(withFallback(zhCN, null), zhCN);
  assert.deepEqual(withFallback(zhCN, { a: 2, nested: 'x', n: '3' }), zhCN);
  assert.deepEqual(localized('zh-TW', { zhCN: adCopy, en: adCopyEn }), adCopy);
});

test('英文下载页文案（copy.en.ts）与简体字段一一对应', async t => {
  const file = path.join(themeDir, 'download/copy.en.ts');
  if (!fs.existsSync(file)) {
    t.skip('copy.en.ts 尚未提供，页面回退简体');
    return;
  }
  const { copyEn } = await import(pathToFileURL(file).href);
  const missing: string[] = [];
  const walk = (zh: any, en: any, at: string) => {
    for (const key of Object.keys(zh)) {
      if (typeof zh[key] === 'string') {
        if (typeof en?.[key] !== 'string' || !en[key].trim()) missing.push(`${at}.${key}`);
      } else {
        walk(zh[key], en?.[key], `${at}.${key}`);
      }
    }
  };
  walk(copy, copyEn, 'copyEn');
  assert.deepEqual(missing, []);
});

test('三种语言的下载页都按下载页处理广告', () => {
  for (const p of ['/download', '/download.html', '/zh-TW/download', '/zh-TW/download.html', '/en/download', '/en/download.html']) {
    assert.equal(isDownloadPath(p), true, p);
  }
  for (const p of ['/', '/downloads', '/fr/download', '/zh-TW/', '/en/usage/download', '/zh-tw/download']) {
    assert.equal(isDownloadPath(p), false, p);
  }
});
