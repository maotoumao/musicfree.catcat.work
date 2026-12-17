---
title: Effect pack development (moved)
sidebar: false
prev: false
next: false
aside: false
editLink: false
lastUpdated: false
head:
  - - meta
    - name: robots
      content: noindex
---

<script setup>
// 旧网址：这一页移到了 effect-pack/develop，打开旧链接时自动跳过去（保留语言前缀、参数和锚点）
import { onMounted } from 'vue'

onMounted(() => {
  const to = location.pathname.replace(/usage\/audio-effect-pack(\.html)?$/, 'effect-pack/develop$1')
  if (to !== location.pathname) location.replace(to + location.search + location.hash)
})
</script>

This page has moved to [Effect pack development](/en/effect-pack/develop)
