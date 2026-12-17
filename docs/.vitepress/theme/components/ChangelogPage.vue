<script setup lang="ts">
// 更新日志页：安卓版 / 桌面版切换、版本列表（较早的版本折叠）、?v=版本号 深链。
// 数据在构建期由 changelog/*.data.ts 读取，页面是静态渲染的，没有 JS 也能看。
import { computed, onMounted } from 'vue';
import { useData, withBase } from 'vitepress';

import { changelogCopyFor } from '../changelog/copies.ts';
import type { ChangelogData, ChangelogProduct } from '../changelog/load.ts';
import { splitReleases } from '../changelog/parse.ts';
import ChangelogRelease from './ChangelogRelease.vue';

const props = defineProps<{ product: ChangelogProduct; data: ChangelogData }>();

const { localeIndex } = useData();
const copy = computed(() => changelogCopyFor(localeIndex.value));
const releases = computed(() => {
  if (localeIndex.value === 'zh-TW') {
    return props.data.zhTW;
  }
  if (localeIndex.value !== 'en') {
    return props.data.zhCN;
  }
  // 没有英文说明的版本借用简体的内容（数据里不重复存）
  const zh = new Map(props.data.zhCN.map(r => [r.version, r.sections]));
  return props.data.en.map(r => (r.fallback ? { ...r, sections: zh.get(r.version) ?? [] } : r));
});
const groups = computed(() => splitReleases(releases.value));

const PRODUCTS: ChangelogProduct[] = ['android', 'desktop'];
function pageOf(product: ChangelogProduct): string {
  const prefix = localeIndex.value === 'root' ? '' : `/${localeIndex.value}`;
  return withBase(`${prefix}/changelog/${product}`);
}

/** ?v=1.0.1 或 #v-1.0.1：滚到对应版本，在折叠区里就先展开，并短暂高亮 */
function locateVersion() {
  const fromQuery = new URLSearchParams(location.search).get('v');
  const fromHash = location.hash.startsWith('#v-') ? decodeURIComponent(location.hash.slice(3)) : null;
  const version = fromQuery ?? fromHash;
  if (!version) {
    return;
  }
  const older = document.querySelector<HTMLDetailsElement>('details.cl-older');
  if (version === 'all') {
    if (older) {
      older.open = true;
    }
    return;
  }
  const target = document.querySelector<HTMLElement>(`.rel[data-version="${CSS.escape(version)}"]`);
  if (!target) {
    return;
  }
  if (older?.contains(target)) {
    older.open = true;
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  target.classList.add('is-target');
  setTimeout(() => target.classList.remove('is-target'), 2100);
}

// 站内跳转进来时，VitePress 路由会在页面挂载后再滚一次（回顶部或到锚点），放到它之后再定位
onMounted(() => setTimeout(locateVersion, 0));
</script>

<template>
  <div class="cl">
    <nav class="cl-switch" :aria-label="`${copy.product.android} / ${copy.product.desktop}`">
      <a
        v-for="p in PRODUCTS"
        :key="p"
        :href="pageOf(p)"
        :class="{ active: p === product }"
        :aria-current="p === product ? 'page' : undefined"
      >{{ copy.product[p] }}</a>
    </nav>

    <p v-if="data.unavailable" class="cl-unavailable">{{ copy.unavailable }}</p>

    <div class="cl-list">
      <ChangelogRelease v-for="r in groups.shown" :key="r.version" :release="r" :copy="copy" />

      <details v-if="groups.folded.length > 0" class="cl-older">
        <summary>
          <span>{{ copy.showOlder.replace('{n}', String(groups.folded.length)) }}</span>
          <svg class="cl-older-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
        </summary>
        <ChangelogRelease v-for="r in groups.folded" :key="r.version" :release="r" :copy="copy" />
      </details>
    </div>

    <p class="cl-links">
      <a :href="data.sourceUrl" target="_blank" rel="noopener">{{ copy.viewSource }}</a>
      <span aria-hidden="true">·</span>
      <a :href="data.releasesUrl" target="_blank" rel="noopener">{{ copy.allReleases }}</a>
    </p>
  </div>
</template>

<style scoped>
.cl-switch {
  display: inline-flex;
  gap: 4px;
  margin-top: 8px;
  padding: 4px;
  border-radius: 10px;
  background: var(--vp-c-bg-soft);
}
.vp-doc .cl-switch a {
  padding: 4px 16px;
  border-radius: 7px;
  font-size: 14px;
  font-weight: 500;
  line-height: 24px;
  color: var(--vp-c-text-2);
  text-decoration: none;
  transition: color 0.2s, background-color 0.2s;
}
.vp-doc .cl-switch a:hover {
  color: var(--vp-c-text-1);
}
.vp-doc .cl-switch a.active {
  color: var(--vp-c-text-1);
  background: var(--vp-c-bg);
  box-shadow: var(--vp-shadow-1);
}

.vp-doc .cl-unavailable {
  color: var(--vp-c-text-2);
}

.cl-list {
  margin-top: 24px;
}
.cl-list > :deep(.rel:first-child) {
  border-top: none;
  padding-top: 8px;
}

.cl-older {
  border-top: 1px solid var(--vp-c-divider);
}
.cl-older summary {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 20px 0;
  cursor: pointer;
  list-style: none;
  font-size: 14px;
  font-weight: 600;
  color: var(--vp-c-text-2);
  transition: color 0.15s;
}
.cl-older summary::-webkit-details-marker {
  display: none;
}
.cl-older summary:hover {
  color: var(--vp-c-text-1);
}
.cl-older-icon {
  width: 16px;
  height: 16px;
  transition: transform 0.2s;
}
.cl-older[open] > summary .cl-older-icon {
  transform: rotate(180deg);
}
.cl-older > :deep(.rel:nth-of-type(1)) {
  border-top: none;
  padding-top: 8px;
}

.vp-doc .cl-links {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  margin-top: 8px;
  padding-top: 20px;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 14px;
  color: var(--vp-c-text-3);
}

@media (prefers-reduced-motion: reduce) {
  .cl-older-icon {
    transition: none;
  }
}
</style>
