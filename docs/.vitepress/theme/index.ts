// https://vitepress.dev/guide/custom-theme
import { h } from 'vue'
import { inBrowser, type Theme } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import CLayout from './layouts/c-layout.vue';
import Since from './components/Since.vue';
import { reloadAcrossDownloadBoundary } from './ads.ts'
import './style.css'

export default {
  extends: DefaultTheme,
  Layout: CLayout,
  enhanceApp({ app, router, siteData }) {
    // 版本徽章，Markdown 里直接写 <Since android="next" />（见 components/Since.vue）
    app.component('Since', Since)
    if (inBrowser) {
      // 下载页不放自动广告，进出下载页整页加载（见 ads.ts）
      reloadAcrossDownloadBoundary(router)
    }
  }
} satisfies Theme
