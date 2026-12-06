<script setup lang="ts">
// 下载页最底部的自适应广告位：两侧放不下侧边广告时（手机、平板、窄窗口）才显示，排在所有下载内容之后。
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';

import { AD_CLIENT, AD_SLOTS, pushAd, sideAdsFit, watchLayout, whenAdsReady } from '../ads.ts';
import { useAdCopy } from '../ad-locale.ts';

const ad = useAdCopy();

const hasSideAds = Boolean(AD_SLOTS.left || AD_SLOTS.right);
const visible = ref(false);
/** 已渲染并填充：<ins> 只在可见时渲染并立即 push，之后变宽只隐藏不移除 */
const filled = ref(false);
let rendering = false;
let stop: (() => void) | undefined;
let disposed = false;

function shouldShow(): boolean {
  return !(hasSideAds && sideAdsFit());
}

async function measure() {
  visible.value = shouldShow();
  if (!visible.value || filled.value || rendering) {
    return;
  }
  rendering = true;
  filled.value = true;
  await nextTick();
  rendering = false;
  if (!shouldShow()) {
    filled.value = false;
    visible.value = false;
    return;
  }
  pushAd();
}

onMounted(async () => {
  if (!AD_SLOTS.bottom) {
    return;
  }
  // 等广告脚本就绪再渲染：就绪前 push 只是排队，之后可能填到已隐藏的位置
  await whenAdsReady();
  if (disposed) {
    return;
  }
  measure();
  stop = watchLayout(measure);
});

onBeforeUnmount(() => {
  disposed = true;
  stop?.();
});
</script>

<template>
  <aside v-if="filled" v-show="visible" class="bottom-ad" :aria-label="ad.label">
    <p class="bottom-ad-label">{{ ad.label }}</p>
    <ins
      class="adsbygoogle"
      style="display: block"
      :data-ad-client="AD_CLIENT"
      :data-ad-slot="AD_SLOTS.bottom"
      data-ad-format="auto"
      data-full-width-responsive="true"
    ></ins>
  </aside>
</template>

<style scoped>
.bottom-ad {
  margin-top: 48px;
  padding-top: 16px;
  border-top: 1px solid var(--vp-c-divider);
}
.bottom-ad-label {
  margin: 0 0 8px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--vp-c-text-3);
}
</style>
