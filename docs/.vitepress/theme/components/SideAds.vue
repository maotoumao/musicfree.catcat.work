<script setup lang="ts">
// 下载页左右空白处的两个手动广告位（160x600，固定在两侧）；两侧放不下时不显示，由 BottomAd 接替。
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';

import {
  AD_CLIENT,
  AD_SLOTS,
  pushAd,
  whenAdsReady,
  SIDE_AD_HEIGHT,
  SIDE_AD_WIDTH,
  sideAdsFit,
  sideAdTop,
  watchLayout,
} from '../ads.ts';
import { useAdCopy } from '../ad-locale.ts';

const ad = useAdCopy();
const sides = (['left', 'right'] as const).filter(side => AD_SLOTS[side]);
const fits = ref(false);
/** 已渲染并填充：<ins> 只在可见时渲染并立即 push，之后窄屏只隐藏不移除 */
const filled = ref(false);
const top = ref(0);
let rendering = false;
let stop: (() => void) | undefined;
let disposed = false;

async function measure() {
  fits.value = sideAdsFit();
  top.value = sideAdTop();
  if (!fits.value || filled.value || rendering) {
    return;
  }
  rendering = true;
  filled.value = true;
  await nextTick();
  rendering = false;
  // DOM 更新期间窗口可能又变窄：不可见就撤掉，等下次放得下再来
  if (!sideAdsFit()) {
    filled.value = false;
    fits.value = false;
    return;
  }
  sides.forEach(() => pushAd());
}

onMounted(async () => {
  if (!sides.length) {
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
  <template v-if="filled">
    <aside
      v-for="side in sides"
      v-show="fits"
      :key="side"
      :class="['side-ad', `side-ad-${side}`]"
      :style="{ top: `${top}px`, width: `${SIDE_AD_WIDTH}px`, height: `${SIDE_AD_HEIGHT}px` }"
      :aria-label="ad.label"
    >
      <ins
        class="adsbygoogle"
        :style="{ display: 'inline-block', width: `${SIDE_AD_WIDTH}px`, height: `${SIDE_AD_HEIGHT}px` }"
        :data-ad-client="AD_CLIENT"
        :data-ad-slot="AD_SLOTS[side]"
      ></ins>
    </aside>
  </template>
</template>

<style scoped>
.side-ad {
  position: fixed;
  z-index: 10;
}
.side-ad-left {
  left: 24px;
}
.side-ad-right {
  right: 24px;
}
</style>
