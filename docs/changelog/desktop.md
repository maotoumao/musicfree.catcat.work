---
title: 桌面版更新日志
sidebar: false
aside: false
outline: false
editLink: false
lastUpdated: false
---

<script setup>
import ChangelogPage from '../.vitepress/theme/components/ChangelogPage.vue'
import { data } from '../.vitepress/theme/changelog/desktop.data.ts'
</script>

# 更新日志

MusicFree 桌面版每个版本的新增功能、优化和修复。

<ChangelogPage product="desktop" :data="data" />
