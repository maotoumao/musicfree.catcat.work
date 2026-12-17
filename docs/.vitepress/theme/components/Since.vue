<script setup lang="ts">
// 版本徽章：标出接口 / 字段从哪个版本开始支持，写在标题或正文里：
//   ### loudness <Since android="next" desktop="1.0.2" />
// 表格里统一放在最后一列（说明）开头：| `size` | `number` | <Since desktop="next" /> 音频文件大小 |
// 每一端只有两种值：next（已合进 App 的 master、还没发版，显示「待发布」）或具体版本号（显示「1.0.2+」）。
// 颜色：安卓绿、桌面蓝、待发布黄（不分平台），红色留给「已废弃」。
// 没写的一端不显示。正式版发布后，部署流程会把对应一端的 next 换成版本号（scripts/stamp-since.mjs）。
// 规则：代码合进 App 的 master 之后才写 next；某一端发版期间（从开始发版，到官网把这一端徽章换成版本号的提交合入 master），
// 不要合入这一端新的 next，否则会被标成这次的版本号。写法须单行、自闭合、属性值用引号，tests/stamp-since.test.mts 会检查。
// 用默认主题的全局 <Badge>（带 VPBadge 类与样式）：右侧大纲取标题文字时会跳过它。
import { computed } from 'vue';
import { useData } from 'vitepress';

import { sinceCopyFor } from '../since/copies.ts';

const props = defineProps<{ android?: string; desktop?: string }>();

const { localeIndex } = useData();

const badges = computed(() => {
  const copy = sinceCopyFor(localeIndex.value);
  return (['android', 'desktop'] as const)
    .filter(p => props[p])
    .map(p => {
      const value = props[p]!.trim();
      const next = value === 'next';
      const fill = (text: string) => text.replace('{p}', copy.platform[p]).replace('{v}', value);
      return {
        key: p,
        next,
        text: fill(next ? copy.next : copy.since),
        title: fill(next ? copy.nextTitle : copy.sinceTitle),
      };
    });
});
</script>

<template>
  <Badge
    v-for="b in badges"
    :key="b.key"
    class="since"
    :class="b.next ? 'since-pending' : `since-${b.key}`"
    :type="b.next ? 'warning' : 'tip'"
    :text="b.text"
    :title="b.title"
  />
</template>

<style scoped>
.since {
  white-space: nowrap;
}

/* 安卓用默认 tip（品牌绿），待发布用默认 warning（黄）；桌面改成蓝 */
.VPBadge.since.since-desktop {
  border-color: transparent;
  color: var(--vp-c-indigo-1);
  background-color: var(--vp-c-indigo-soft);
}
</style>
