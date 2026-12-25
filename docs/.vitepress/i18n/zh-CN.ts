// 简体中文（根路径，默认语言）的站点文字、导航与侧边栏。
// 繁体中文由这里自动转换得到（见 zh-tw.mjs），改这里即可，不要另外维护繁体。

import type { DefaultTheme } from 'vitepress';

export const zhCN = {
  label: '简体中文',
  lang: 'zh-CN',
  title: 'MusicFree',
  description: 'MusicFree —— 一个插件化、定制化、无广告的音乐播放器。',
  /** Algolia 搜索框文字 */
  searchPlaceholder: '输入要搜索的内容...',
  themeConfig: {
    nav: [
      { text: '下载', link: '/download' },
      { text: '使用指南', link: '/usage/mobile/install' },
      {
        text: '开发',
        items: [
          { text: '插件开发', link: '/plugin/introduction' },
          { text: '主题包开发（桌面版）', link: '/theme-pack/develop' },
          { text: '音效包开发', link: '/effect-pack/develop' },
        ],
      },
      { text: '常见问题', link: '/qa/common' },
      {
        text: '更新日志',
        items: [
          { text: '安卓版', link: '/changelog/android' },
          { text: '桌面版', link: '/changelog/desktop' },
        ],
      },
      {
        text: '😈我要进群',
        items: [
          { text: '微信公众号', link: '/img/wechat_channel.jpg' },
          { text: 'QQ频道', link: 'https://pd.qq.com/s/e7od7dpgu' },
        ],
      },
    ],
    sidebar: {
      '/usage/': [
        {
          collapsed: false,
          text: '安卓版',
          base: '/usage/',
          items: [
            { text: '如何安装应用', link: 'mobile/install' },
            { text: '如何安装插件', link: 'mobile/install-plugin' },
          ],
        },
        {
          collapsed: false,
          text: '桌面版',
          base: '/usage/',
          items: [
            { text: '如何安装应用', link: 'pc/install' },
            { text: '如何安装插件', link: 'pc/install-plugin' },
            { text: '如何安装主题包', link: 'pc/install-theme' },
          ],
        },
        {
          collapsed: false,
          text: '音效',
          base: '/usage/',
          items: [
            { text: '如何使用音效', link: 'audio-effect' },
          ],
        },
        { text: '❓遇到问题了', link: '/usage/problems' },
      ],
      '/plugin/': [
        { text: '插件机制简介', link: '/plugin/introduction' },
        { text: '基本媒体类型', link: '/plugin/basic-type' },
        { text: '插件协议', link: '/plugin/protocol' },
        { text: '举个栗子', link: '/plugin/how-to-develop' },
        { text: '🔥用 AI 开发 MusicFree 插件', link: '/plugin/how-to-develop-with-ai' },
        { text: '运行环境', link: '/plugin/runtime' },
        { text: '内置的 npm 包', link: '/plugin/internal-pkgs' },
        { text: '注意事项', link: '/plugin/caution' },
      ],
      '/theme-pack/': [
        { text: '主题包开发', link: '/theme-pack/develop' },
        { text: '发布到主题市场', link: '/theme-pack/publish' },
      ],
      '/effect-pack/': [{ text: '音效包开发', link: '/effect-pack/develop' }],
      '/qa/': [
        { text: '常见问题 - 共有问题', link: '/qa/common' },
        { text: '常见问题 - PC 版', link: '/qa/pc' },
        { text: '常见问题 - 安卓版', link: '/qa/mobile' },
      ],
    },
    footer: {
      copyright: "Copyright © 2022-present @<a href='https://github.com/maotoumao'>猫头猫</a>",
      message: '代码基于 AGPL 协议开源，仅供学习参考使用。',
    },
    outline: { label: '页面导航' },
    docFooter: { prev: '上一页', next: '下一页' },
    lastUpdated: { text: '最近更新', formatOptions: { dateStyle: 'short' } },
    editLink: {
      text: '在 GitHub 上编辑此页',
      pattern: 'https://github.com/maotoumao/musicfree.catcat.work/edit/master/docs/:path',
    },
    returnToTopLabel: '返回顶部',
    sidebarMenuLabel: '目录',
    darkModeSwitchLabel: '外观',
    langMenuLabel: '切换语言',
    notFound: {
      title: '页面不存在',
      quote: '你要找的页面可能已被移动或删除。',
      linkLabel: '返回首页',
      linkText: '返回首页',
    },
  } satisfies DefaultTheme.Config,
};
