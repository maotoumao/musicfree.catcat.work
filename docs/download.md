---
title: 下载
sidebar: false
aside: false
outline: false
editLink: false
lastUpdated: false
---

<script setup>
import DownloadCenter from './.vitepress/theme/components/DownloadCenter.vue'
</script>

# 下载 MusicFree

这里会根据你当前的设备推荐安装包，也可以在下方手动选择。

<ClientOnly>
  <DownloadCenter />
</ClientOnly>

<!-- Vue 把 noscript 当纯文本，里面的 Markdown 会被转义成源码，所以用 v-html 原样输出 -->
<div>
<noscript v-html="'<ul><li><a href=&quot;https://github.com/maotoumao/MusicFree/releases&quot;>安卓版 · 所有版本（GitHub Releases）</a></li><li><a href=&quot;https://github.com/maotoumao/MusicFreeDesktop/releases&quot;>桌面版 · 所有版本（GitHub Releases）</a></li></ul>'"></noscript>
</div>
