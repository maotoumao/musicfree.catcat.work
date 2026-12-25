<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref } from 'vue';
import { useData } from 'vitepress';

import type { Product, Release, ReleaseFile } from '../download/contract.ts';
import { copyFor } from '../download/copies.ts';
import { detectPlatform, readUaHints, type Platform } from '../download/detect.ts';
import { productFor, recommend } from '../download/recommend.ts';
import { loadProduct, releasesPage, type LoadResult } from '../download/source.ts';

const PRODUCTS: Product[] = ['android', 'desktop'];

// 文案随页面语言（/、/zh-TW/、/en/）切换
const { localeIndex, lang } = useData();
const copy = computed(() => copyFor(localeIndex.value));

const platform = ref<Platform>({ os: 'unknown' });
const loaded = reactive<Record<Product, LoadResult | null>>({ android: null, desktop: null });
const channel = reactive<Record<Product, 'stable' | 'prerelease'>>({ android: 'stable', desktop: 'stable' });
const copiedName = ref('');
/** 剪贴板不可用时展开完整校验值，方便手动选中 */
const revealedSha = ref('');

// 区块只在客户端渲染，数据到达后上方内容会变高；在用户主动滚动之前，每次有产品加载完就重新对齐锚点区块（或恢复后退前的位置）
const USER_SCROLL_EVENTS = ['wheel', 'touchmove', 'keydown', 'mousedown'] as const;
let userScrolled = false;
/** 卸载后不再对齐，避免旧实例的回调滚动新页面 */
let disposed = false;
const timers = new Set<ReturnType<typeof setTimeout>>();
const markUserScrolled = () => {
  userScrolled = true;
};

function anchorTarget(): Product | null {
  let id = '';
  try {
    id = decodeURIComponent(globalThis.location?.hash.slice(1) ?? '');
  } catch {
    return null;
  }
  return (PRODUCTS as string[]).includes(id) ? (id as Product) : null;
}

/** 前进 / 后退回到本页时离开前的滚动位置（路由存在 history.state.scrollPosition）；0 表示没有 */
let restoreY = 0;

function align() {
  if (userScrolled || disposed) {
    return;
  }
  // 路由恢复位置时区块还没加载、页面不够高，会被截短；数据到了再恢复一次
  if (restoreY > 0) {
    window.scrollTo(0, restoreY);
    return;
  }
  const target = anchorTarget();
  if (target) {
    document.getElementById(target)?.scrollIntoView();
  }
}

async function alignAnchor() {
  await nextTick();
  align();
  // 站内跳转时组件可能早于路由写入 #hash 挂载；路由自己的锚点滚动在 requestAnimationFrame 里用旧坐标执行，
  // 数据命中缓存时会晚于我们。稍后在它之后的一帧再对齐一次
  const timer = setTimeout(() => {
    timers.delete(timer);
    requestAnimationFrame(align);
  }, 300);
  timers.add(timer);
}

onMounted(async () => {
  userScrolled = false;
  const saved = Number(globalThis.history?.state?.scrollPosition);
  restoreY = saved > 0 ? saved : 0;
  USER_SCROLL_EVENTS.forEach(e => window.addEventListener(e, markUserScrolled, { passive: true }));
  const nav = globalThis.navigator;
  platform.value = detectPlatform(nav?.userAgent ?? '', nav?.maxTouchPoints ?? 0);
  // 高熵信息异步拿，拿到后再细化 Windows 版本与位数、macOS / Linux 的芯片判断
  readUaHints().then(hints => {
    if (hints) {
      platform.value = detectPlatform(nav?.userAgent ?? '', nav?.maxTouchPoints ?? 0, hints);
    }
  });
  await alignAnchor();
  await Promise.all(
    PRODUCTS.map(async p => {
      loaded[p] = await loadProduct(p);
      if (!disposed) {
        await alignAnchor();
      }
    }),
  );
});

onBeforeUnmount(() => {
  disposed = true;
  timers.forEach(clearTimeout);
  timers.clear();
  USER_SCROLL_EVENTS.forEach(e => window.removeEventListener(e, markUserScrolled));
});

function current(product: Product): Release | null {
  const result = loaded[product];
  if (!result) {
    return null;
  }
  if (channel[product] === 'prerelease' && result.prerelease) {
    return result.prerelease;
  }
  return result.stable ?? result.prerelease;
}

const detectedProduct = computed(() => productFor(platform.value));
// 推荐区与下方区块看同一个版本（跟随稳定版 / 测试版切换）
const suggestionRelease = computed(() => {
  const product = detectedProduct.value;
  return product ? current(product) : null;
});
const suggestion = computed(() => recommend(platform.value, suggestionRelease.value));
const suggestionIsPrerelease = computed(() => {
  const product = detectedProduct.value;
  return Boolean(product && suggestionRelease.value && suggestionRelease.value === loaded[product]?.prerelease);
});
// 判断出设备时把对应产品排在前面
const orderedProducts = computed<Product[]>(() =>
  detectedProduct.value === 'desktop' ? ['desktop', 'android'] : ['android', 'desktop'],
);

function platformText(p: Platform): string {
  switch (p.os) {
    case 'android':
      return copy.value.platform.android;
    case 'harmony':
      return copy.value.platform.harmony;
    case 'ios':
      return copy.value.platform.ios;
    case 'windows':
      return p.bits32 ? copy.value.platform.windows32 : p.legacy ? copy.value.platform.windowsLegacy : copy.value.platform.windows;
    case 'macos':
      return p.arch === 'arm64' ? copy.value.platform.macArm : p.arch === 'x64' ? copy.value.platform.macIntel : copy.value.platform.mac;
    case 'linux':
      return p.arch === 'arm64' ? copy.value.platform.linuxArm : p.arch === 'x64' ? copy.value.platform.linuxX64 : copy.value.platform.linux;
    default:
      return '';
  }
}

function fileLabel(f: ReleaseFile): string {
  const key = `${f.os}-${f.arch}-${f.kind}` as keyof typeof copy.value.files;
  return copy.value.files[key] ?? f.name;
}

function formatSize(bytes: number): string {
  if (!bytes) {
    return '';
  }
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.ceil(bytes / 1024)} KB`;
}

function formatDate(iso: string): string {
  const date = iso ? new Date(iso) : null;
  return date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString(lang.value) : '';
}

function primaryHref(f: ReleaseFile): string {
  return f.url ?? f.githubUrl;
}

async function copySha(f: ReleaseFile) {
  try {
    await navigator.clipboard.writeText(f.sha256);
    copiedName.value = f.name;
    setTimeout(() => {
      if (copiedName.value === f.name) {
        copiedName.value = '';
      }
    }, 1500);
  } catch {
    revealedSha.value = f.name;
  }
}
</script>

<template>
  <div class="dl">
    <section class="dl-hero">
      <p v-if="platformText(platform)" class="dl-detected">{{ copy.detectedPrefix }}{{ platformText(platform) }}</p>
      <p v-if="platform.os === 'harmony'" class="dl-warn">{{ copy.harmonyNote }}</p>

      <template v-if="suggestion?.unsupported === 'ios'">
        <p class="dl-warn">{{ copy.unsupported.ios }}</p>
      </template>
      <template v-else-if="suggestion?.unsupported === 'win32'">
        <p class="dl-warn">{{ copy.unsupported.win32 }}</p>
      </template>
      <template v-else-if="suggestion?.primary && suggestionRelease">
        <p v-if="suggestionIsPrerelease" class="dl-warn">{{ copy.prereleaseNote }}</p>
        <p class="dl-version">
          {{ copy.productName[suggestion.product] }} {{ suggestionRelease.version }}
          <span v-if="formatDate(suggestionRelease.publishedAt)" class="dl-muted">· {{ formatDate(suggestionRelease.publishedAt) }}</span>
        </p>
        <div class="dl-actions">
          <a class="dl-btn dl-btn-brand" :href="primaryHref(suggestion.primary)" rel="noopener">
            {{ copy.downloadPrefix }}{{ fileLabel(suggestion.primary) }}
            <span class="dl-btn-size">{{ formatSize(suggestion.primary.size) }}</span>
          </a>
          <a
            v-for="alt in suggestion.alternatives"
            :key="alt.name"
            class="dl-btn dl-btn-alt"
            :href="primaryHref(alt)"
            rel="noopener"
          >
            {{ fileLabel(alt) }}
            <span class="dl-btn-size">{{ formatSize(alt.size) }}</span>
          </a>
        </div>
        <p class="dl-muted dl-hint">
          <template v-if="suggestion.primary.url">
            {{ copy.heroGithubPrefix }}<a :href="suggestion.primary.githubUrl" rel="noopener">{{ copy.lineGithub }}</a>
          </template>
          <template v-else>{{ copy.githubOnly }}</template>
        </p>
      </template>
      <p v-else-if="detectedProduct && loaded[detectedProduct] === null" class="dl-muted">{{ copy.loading }}</p>
      <p v-else-if="detectedProduct && loaded[detectedProduct]?.source === 'none'" class="dl-muted">{{ copy.loadFailed }}</p>
      <p v-else class="dl-muted">{{ copy.chooseBelow }}</p>
    </section>

    <section v-for="product in orderedProducts" :id="product" :key="product" class="dl-product">
      <h2>{{ copy.productName[product] }}</h2>

      <p v-if="loaded[product] === null" class="dl-muted">{{ copy.loading }}</p>
      <template v-else-if="current(product)">
        <div v-if="loaded[product]?.prerelease && loaded[product]?.stable" class="dl-tabs" role="group">
          <button
            v-for="c in (['stable', 'prerelease'] as const)"
            :key="c"
            type="button"
            :aria-pressed="channel[product] === c"
            :class="['dl-tab', { active: channel[product] === c }]"
            @click="channel[product] = c"
          >
            {{ copy.channel[c] }}
          </button>
        </div>
        <p v-if="loaded[product]?.source === 'github'" class="dl-warn">{{ copy.githubFallback }}</p>
        <p v-if="current(product) === loaded[product]?.prerelease" class="dl-warn">{{ copy.prereleaseNote }}</p>

        <p class="dl-version">
          {{ current(product)!.version }}
          <span v-if="formatDate(current(product)!.publishedAt)" class="dl-muted">· {{ formatDate(current(product)!.publishedAt) }}</span>
        </p>

        <div v-if="current(product)!.files.length" class="dl-table-wrap">
          <table class="dl-table">
            <thead>
              <tr>
                <th>{{ copy.table.file }}</th>
                <th>{{ copy.table.size }}</th>
                <th>{{ copy.table.download }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="f in current(product)!.files" :key="f.name">
                <td>
                  <div>{{ fileLabel(f) }}</div>
                  <div class="dl-filename">{{ f.name }}</div>
                  <button v-if="f.sha256" type="button" class="dl-sha" :title="f.sha256" @click="copySha(f)">
                    <span aria-live="polite">{{ copiedName === f.name ? copy.shaCopied : copy.shaCopy }}</span>
                  </button>
                  <!-- 常驻的 live 区域：复制失败时展开的校验值会被读屏播报 -->
                  <span v-if="f.sha256" aria-live="polite" class="dl-sha-live">
                    <code v-if="revealedSha === f.name" class="dl-sha-text">{{ f.sha256 }}</code>
                  </span>
                </td>
                <td class="dl-nowrap">{{ formatSize(f.size) }}</td>
                <td class="dl-nowrap">
                  <a v-if="f.url" :href="f.url" rel="noopener">{{ copy.lineR2 }}</a>
                  <span v-if="f.url" class="dl-sep">·</span>
                  <a :href="f.githubUrl" rel="noopener">{{ copy.lineGithub }}</a>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p v-else class="dl-muted">{{ copy.noFiles }}</p>

        <template v-if="current(product)!.notes.length">
          <h3>{{ copy.notesTitle }}</h3>
          <ul class="dl-notes">
            <li v-for="(n, i) in current(product)!.notes" :key="i">{{ n }}</li>
          </ul>
        </template>

        <p class="dl-links">
          <a :href="current(product)!.releaseUrl" rel="noopener">{{ copy.releasePage }}</a>
          <span class="dl-sep">·</span>
          <a :href="releasesPage(product)" rel="noopener">{{ copy.history }}</a>
        </p>
      </template>
      <template v-else>
        <p class="dl-warn">{{ copy.loadFailed }}</p>
        <p class="dl-links">
          <a :href="releasesPage(product)" rel="noopener">{{ copy.history }}</a>
        </p>
      </template>
    </section>
  </div>
</template>

<style scoped>
.dl {
  margin-top: 8px;
}
.dl-hero {
  padding: 24px;
  border-radius: 12px;
  background: var(--vp-c-bg-soft);
  margin-bottom: 32px;
}
.dl-detected {
  margin: 0 0 8px;
  color: var(--vp-c-text-2);
  font-size: 14px;
}
.dl-version {
  margin: 0 0 12px;
  font-weight: 600;
}
.dl-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.dl-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 20px;
  line-height: 1.5;
  border-radius: 20px;
  font-weight: 600;
  font-size: 14px;
  text-decoration: none !important;
  border: 1px solid transparent;
  transition: background-color 0.25s, border-color 0.25s;
}
.dl-btn-brand {
  color: var(--vp-button-brand-text);
  background: var(--vp-button-brand-bg);
  border-color: var(--vp-button-brand-border);
}
.dl-btn-brand:hover {
  color: var(--vp-button-brand-hover-text);
  background: var(--vp-button-brand-hover-bg);
  border-color: var(--vp-button-brand-hover-border);
}
.dl-btn-alt {
  color: var(--vp-button-alt-text);
  background: var(--vp-button-alt-bg);
  border-color: var(--vp-button-alt-border);
}
.dl-btn-alt:hover {
  color: var(--vp-button-alt-hover-text);
  background: var(--vp-button-alt-hover-bg);
  border-color: var(--vp-button-alt-hover-border);
}
.dl-btn-size {
  font-weight: 400;
  opacity: 0.8;
  white-space: nowrap;
}
.dl-hint {
  margin: 12px 0 0;
}
.dl-muted {
  color: var(--vp-c-text-2);
  font-size: 14px;
  font-weight: 400;
}
.dl-warn {
  padding: 8px 12px;
  border-radius: 8px;
  background: var(--vp-c-warning-soft);
  font-size: 14px;
}
.dl-product {
  scroll-margin-top: calc(var(--vp-nav-height) + 16px);
}
.dl-product h2 {
  margin-top: 32px;
}
.dl-tabs {
  display: flex;
  gap: 8px;
  margin: 16px 0;
}
.dl-tab {
  padding: 4px 14px;
  border-radius: 16px;
  border: 1px solid var(--vp-c-divider);
  font-size: 14px;
  color: var(--vp-c-text-2);
}
.dl-tab.active {
  color: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
}
.dl-table-wrap {
  overflow-x: auto;
}
.dl-table {
  display: table;
  width: 100%;
}
.dl-filename {
  font-family: var(--vp-font-family-mono);
  font-size: 12px;
  color: var(--vp-c-text-3);
  word-break: break-all;
}
.dl-sha {
  margin-top: 2px;
  font-size: 12px;
  color: var(--vp-c-brand-1);
}
.dl-sha-live {
  display: block;
}
.dl-sha-text {
  display: block;
  margin-top: 2px;
  font-size: 12px;
  word-break: break-all;
  user-select: all;
}
.dl-nowrap {
  white-space: nowrap;
}
.dl-sep {
  margin: 0 6px;
  color: var(--vp-c-text-3);
}
.dl-notes {
  font-size: 14px;
}
/* 窄屏把每个安装包堆成一张卡片，避免首列被挤成窄条 */
@media (max-width: 639px) {
  .dl-table thead {
    display: none;
  }
  .dl-table,
  .dl-table tbody,
  .dl-table tr,
  .dl-table td {
    display: block;
    width: 100%;
  }
  .dl-table tr {
    padding: 10px 12px;
    border: 1px solid var(--vp-c-divider);
    border-radius: 8px;
    margin-bottom: 10px;
  }
  .dl-table td {
    border: none;
    padding: 2px 0;
  }
}
.dl-links {
  font-size: 14px;
}
</style>
