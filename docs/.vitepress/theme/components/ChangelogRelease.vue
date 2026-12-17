<script setup lang="ts">
// 更新日志里的一个版本：左边版本号与日期（宽屏时随滚动固定），右边按小节分组的条目。
import type { RenderedRelease } from '../changelog/parse.ts';
import type { ChangelogCopy } from '../changelog/copies.ts';

defineProps<{ release: RenderedRelease; copy: ChangelogCopy }>();
</script>

<template>
  <article
    :id="`v-${release.version}`"
    class="rel"
    :class="{ unreleased: release.unreleased }"
    :data-version="release.version"
  >
    <div class="rel-meta">
      <h2 class="rel-ver">{{ release.unreleased ? copy.unreleased : release.version }}</h2>
      <time v-if="release.date" class="rel-date" :datetime="release.date">{{ release.date }}</time>
      <span v-if="release.prerelease" class="rel-tag">{{ copy.prerelease }}</span>
    </div>
    <div class="rel-body">
      <p v-if="release.fallback && copy.fallback" class="rel-note">{{ copy.fallback }}</p>
      <section v-for="(s, i) in release.sections" :key="i" class="grp" :class="`grp-${s.kind}`">
        <h3><span class="pip" aria-hidden="true"></span>{{ s.label }}</h3>
        <ul>
          <!-- 条目在构建期由 parse.ts 转义并渲染成 HTML -->
          <li v-for="(e, j) in s.entries" :key="j" v-html="e"></li>
        </ul>
      </section>
    </div>
  </article>
</template>

<style scoped>
.rel {
  display: grid;
  grid-template-columns: 148px minmax(0, 1fr);
  gap: 28px;
  padding: 32px 0;
  border-top: 1px solid var(--vp-c-divider);
  scroll-margin-top: calc(var(--vp-nav-height) + 24px);
}

.rel-meta {
  position: sticky;
  top: calc(var(--vp-nav-height) + 24px);
  align-self: start;
}
.vp-doc .rel-ver {
  margin: 0;
  padding: 0;
  border: none;
  font-size: 22px;
  line-height: 1.3;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--vp-c-text-1);
}
.rel.unreleased .rel-ver {
  color: var(--vp-c-brand-1);
}
.rel-date {
  display: block;
  margin-top: 6px;
  font-family: var(--vp-font-family-mono);
  font-size: 13px;
  color: var(--vp-c-text-3);
}
.rel-tag {
  display: inline-block;
  margin-top: 8px;
  padding: 0 8px;
  border-radius: 999px;
  font-size: 12px;
  line-height: 20px;
  color: var(--vp-c-warning-1);
  background: var(--vp-c-warning-soft);
}

.vp-doc .rel-note {
  margin: 0 0 16px;
  font-size: 13px;
  color: var(--vp-c-text-3);
}

.grp + .grp {
  margin-top: 24px;
}
.vp-doc .grp h3 {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: var(--cl-kind, var(--vp-c-text-2));
}
.pip {
  width: 8px;
  height: 8px;
  border-radius: 2px;
  background: var(--cl-kind, var(--vp-c-text-3));
}
.grp-added { --cl-kind: #2c8a52; }
.grp-changed { --cl-kind: #2f6fd0; }
.grp-fixed { --cl-kind: #b5551f; }
.grp-security,
.grp-breaking { --cl-kind: #c0392b; }
.grp-removed,
.grp-deprecated,
.grp-developers { --cl-kind: var(--vp-c-text-3); }
.dark .grp-added { --cl-kind: #4cc585; }
.dark .grp-changed { --cl-kind: #6ea8fe; }
.dark .grp-fixed { --cl-kind: #e08a4f; }
.dark .grp-security,
.dark .grp-breaking { --cl-kind: #f0786a; }

.vp-doc .grp ul {
  margin: 12px 0 0;
  padding: 0;
  list-style: none;
}
.vp-doc .grp li {
  position: relative;
  margin: 0;
  padding-left: 18px;
  font-size: 15px;
  line-height: 1.65;
  color: var(--vp-c-text-1);
  overflow-wrap: anywhere;
}
.vp-doc .grp li + li {
  margin-top: 8px;
}
.vp-doc .grp li::before {
  content: '';
  position: absolute;
  left: 3px;
  top: 10px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--vp-c-divider);
}
/* 开发者小节写给开发者看，弱化一些 */
.vp-doc .grp-developers li {
  font-size: 14px;
  color: var(--vp-c-text-2);
}
.vp-doc .grp li :deep(.cl-ref) {
  font-family: var(--vp-font-family-mono);
  font-size: 0.86em;
  font-weight: 600;
  text-decoration: none;
}

/* ?v= / #v- 深链命中时短暂高亮 */
.rel.is-target {
  animation: rel-flash 2s ease-out;
}
@keyframes rel-flash {
  0%,
  30% {
    background: var(--vp-c-brand-soft);
  }
  100% {
    background: transparent;
  }
}
@media (prefers-reduced-motion: reduce) {
  .rel.is-target {
    animation: none;
  }
}

@media (max-width: 640px) {
  .rel {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 24px 0;
  }
  .rel-meta {
    position: static;
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 12px;
  }
  .rel-date,
  .rel-tag {
    margin-top: 0;
  }
}
</style>
