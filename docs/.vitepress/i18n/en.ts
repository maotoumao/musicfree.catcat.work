// English (/en/) site text, nav and sidebar. Page bodies live in docs/en/ (mirrors docs/).
// Default-theme labels (prev / next, outline, return to top, ...) use VitePress's English defaults.

import type { DefaultTheme } from 'vitepress';

export const en = {
  label: 'English',
  lang: 'en-US',
  title: 'MusicFree',
  description: 'MusicFree — a plugin-based, customizable, ad-free music player.',
  searchPlaceholder: 'Search docs...',
  themeConfig: {
    nav: [
      { text: 'Download', link: '/en/download' },
      { text: 'Guide', link: '/en/usage/mobile/install' },
      {
        text: 'Development',
        items: [
          { text: 'Plugin Development', link: '/en/plugin/introduction' },
          { text: 'Theme Pack Development (Desktop)', link: '/en/theme-pack/develop' },
          { text: 'Effect Pack Development', link: '/en/effect-pack/develop' },
        ],
      },
      { text: 'FAQ', link: '/en/qa/common' },
      {
        text: 'Changelog',
        items: [
          { text: 'Android', link: '/en/changelog/android' },
          { text: 'Desktop', link: '/en/changelog/desktop' },
        ],
      },
      {
        text: '😈Community',
        items: [
          { text: 'WeChat Official Account', link: '/img/wechat_channel.jpg' },
          { text: 'QQ Channel', link: 'https://pd.qq.com/s/e7od7dpgu' },
        ],
      },
    ],
    sidebar: {
      '/en/usage/': [
        {
          collapsed: false,
          text: 'Android',
          base: '/en/usage/',
          items: [
            { text: 'Install the App', link: 'mobile/install' },
            { text: 'Install Plugins', link: 'mobile/install-plugin' },
          ],
        },
        {
          collapsed: false,
          text: 'Desktop',
          base: '/en/usage/',
          items: [
            { text: 'Install the App', link: 'pc/install' },
            { text: 'Install Plugins', link: 'pc/install-plugin' },
            { text: 'Install Themes', link: 'pc/install-theme' },
          ],
        },
        {
          collapsed: false,
          text: 'Sound Effects',
          base: '/en/usage/',
          items: [
            { text: 'Use Sound Effects', link: 'audio-effect' },
          ],
        },
        { text: '❓Having Problems?', link: '/en/usage/problems' },
      ],
      '/en/plugin/': [
        { text: 'How Plugins Work', link: '/en/plugin/introduction' },
        { text: 'Basic Media Types', link: '/en/plugin/basic-type' },
        { text: 'Plugin Protocol', link: '/en/plugin/protocol' },
        { text: 'An Example', link: '/en/plugin/how-to-develop' },
        { text: '🔥Develop MusicFree Plugins with AI', link: '/en/plugin/how-to-develop-with-ai' },
        { text: 'Plugin Runtime', link: '/en/plugin/runtime' },
        { text: 'Built-in npm Packages', link: '/en/plugin/internal-pkgs' },
        { text: 'Caveats', link: '/en/plugin/caution' },
      ],
      '/en/theme-pack/': [
        { text: 'Theme Pack Development', link: '/en/theme-pack/develop' },
        { text: 'Publish to the Theme Marketplace', link: '/en/theme-pack/publish' },
      ],
      '/en/effect-pack/': [{ text: 'Effect Pack Development', link: '/en/effect-pack/develop' }],
      '/en/qa/': [
        { text: 'FAQ - General', link: '/en/qa/common' },
        { text: 'FAQ - Desktop', link: '/en/qa/pc' },
        { text: 'FAQ - Android', link: '/en/qa/mobile' },
      ],
    },
    footer: {
      copyright: "Copyright © 2022-present @<a href='https://github.com/maotoumao'>maotoumao</a>",
      message: 'Open-sourced under the AGPL license, for learning and reference only.',
    },
    lastUpdated: { formatOptions: { dateStyle: 'short' } },
    editLink: {
      text: 'Edit this page on GitHub',
      pattern: 'https://github.com/maotoumao/musicfree.catcat.work/edit/master/docs/:path',
    },
  } satisfies DefaultTheme.Config,
};
