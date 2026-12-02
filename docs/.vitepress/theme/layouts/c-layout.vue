<template>
  <Layout>
    <template #home-hero-image>
      <HomeImage></HomeImage>
    </template>
    <!-- 下载页广告：宽屏放两侧，窄屏放页面最底部（见 ads.ts） -->
    <template #doc-after>
      <ClientOnly>
        <BottomAd v-if="isDownloadPath(route.path)" />
      </ClientOnly>
    </template>
    <template #layout-bottom>
      <ClientOnly>
        <SideAds v-if="isDownloadPath(route.path)" />
      </ClientOnly>
    </template>
  </Layout>
</template>

<script setup>
import { useRoute } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import HomeImage from './home-image.vue'
import SideAds from '../components/SideAds.vue'
import BottomAd from '../components/BottomAd.vue'
import { isDownloadPath } from '../ads.ts'

const { Layout } = DefaultTheme
const route = useRoute()
</script>

