// 下载页的广告约束：下载页在 AdSense 后台被排除出自动广告（三种语言的下载页 URL 都要排除；自动广告会把正文里的词变成广告链接、
// 在按钮旁插广告，容易误导）。宽屏只在左右空白处放两个手动广告位；两侧放不下时（手机、平板、窄窗口）
// 改为页面最底部一个自适应广告位，排在所有下载内容之后。

import type { Router } from 'vitepress';

export const AD_CLIENT = 'ca-pub-5122320974319096';

/** 手动广告位 ID（AdSense 后台「按广告单元」新建的展示广告）；留空的位置不显示 */
export const AD_SLOTS = {
  /** 左右两侧，固定尺寸 160x600 */
  left: '9820101845',
  right: '4787267014',
  /** 页面底部，自适应尺寸 */
  bottom: '8068036475',
};

export const SIDE_AD_WIDTH = 160;
export const SIDE_AD_HEIGHT = 600;
/** 侧边广告与正文、窗口边缘的最小间距 */
export const SIDE_AD_GAP = 24;

/** 各语言的下载页：/download、/zh-TW/download、/en/download（可带 .html） */
export function isDownloadPath(path: string): boolean {
  return /^\/(?:(?:zh-TW|en)\/)?download(?:\.html)?$/.test(path);
}

/** 侧边广告距窗口顶部的位置：导航栏下方留一个间距 */
export function sideAdTop(): number {
  const nav = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--vp-nav-height')) || 64;
  return nav + SIDE_AD_GAP;
}

/** 两侧空白与窗口高度都放得下整个侧边广告时为 true（不压正文、不被截断） */
export function sideAdsFit(): boolean {
  const content = document.querySelector('.VPDoc .content-container');
  if (!content) {
    return false;
  }
  const rect = content.getBoundingClientRect();
  const gutter = Math.min(rect.left, document.documentElement.clientWidth - rect.right);
  return (
    gutter >= SIDE_AD_WIDTH + SIDE_AD_GAP * 2 && window.innerHeight >= sideAdTop() + SIDE_AD_HEIGHT + SIDE_AD_GAP
  );
}

/** 窗口尺寸或页面布局（数据加载后变高、出现滚动条）变化时回调；返回取消函数 */
export function watchLayout(callback: () => void): () => void {
  window.addEventListener('resize', callback, { passive: true });
  const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => callback());
  observer?.observe(document.documentElement);
  return () => {
    window.removeEventListener('resize', callback);
    observer?.disconnect();
  };
}

/**
 * AdSense 脚本加载并执行完时 resolve；脚本被拦截或加载失败时一直不 resolve（不显示广告位，也不留空白）。
 * 脚本就绪前 push 只是排队，等它就绪后按当时的文档顺序填充，可能填到已隐藏的位置，所以先等就绪再渲染。
 */
export function whenAdsReady(): Promise<void> {
  return new Promise(resolve => {
    if ((window as any).adsbygoogle?.loaded) {
      resolve();
      return;
    }
    const script = document.querySelector<HTMLScriptElement>('script[src*="adsbygoogle.js"]');
    script?.addEventListener('load', () => resolve(), { once: true });
  });
}

/**
 * 让 AdSense 填充页面上下一个未填充的广告位。push({}) 按文档顺序挑第一个未填充的 <ins>，
 * 所以调用方只在脚本就绪、广告位可见时才渲染 <ins> 并立即 push，页面上不留未填充的 <ins>。
 */
export function pushAd() {
  try {
    ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
  } catch {
    // 广告脚本被拦截或加载失败时不影响页面
  }
}

/**
 * 自动广告按文档首次加载时的地址判断是否排除，站内无刷新跳转不会重新判断。
 * 所以进出下载页都改成整页加载：进来时不带自动广告，离开后其他页面恢复自动广告。
 */
const RELOAD_MARK_KEY = 'musicfree:boundary-reload';

export function reloadAcrossDownloadBoundary(router: Router) {
  // 本文档首次加载时的地址；跨边界一律整页加载，所以文档存续期间它决定了自动广告是否被排除
  const documentIsDownload = isDownloadPath(location.pathname);
  keepSavedPositionOverHash(router);
  const previous = router.onBeforePageLoad;
  router.onBeforePageLoad = async href => {
    if ((await previous?.(href)) === false) {
      return false;
    }
    if (isDownloadPath(new URL(href, location.href).pathname) === documentIsDownload) {
      return;
    }
    // 走到这里时地址栏已经是目标页：站内跳转时路由先 pushState 再加载，前进 / 后退时浏览器已切到那条记录
    // （地址可能与 href 只差 .html 等规范化）。所以直接 reload：原地整页加载，不多出历史，也保留 history.state。
    //
    // reload 后浏览器按 reload 时的滚动位置恢复（用户先滚动过则不恢复），所以先滚到新页面该停的位置：
    // 新跳转为顶部，前进 / 后退为路由记下的离开时位置。当前页可能比目标位置短，先临时撑高再滚，
    // 并把页面藏起来，免得刷新前闪一下
    const y = Number(history.state?.scrollPosition) || 0;
    const root = document.documentElement;
    root.style.visibility = 'hidden';
    document.body.style.minHeight = `${y + window.innerHeight}px`;
    window.scrollTo(0, y);
    try {
      sessionStorage.setItem(RELOAD_MARK_KEY, location.href);
    } catch {
      // 写不进时只是带 #hash 的后退会停在锚点
    }
    // 刷新被取消（如按了 Esc）时恢复原样
    setTimeout(() => {
      root.style.visibility = '';
      document.body.style.minHeight = '';
    }, 5000);
    location.reload();
    return false;
  };
}

/**
 * 带 #hash 的记录：路由首次加载会滚到锚点，盖过浏览器恢复的位置。对我们触发的整页加载，
 * 若这条记录有路由记下的离开位置（前进 / 后退回来），首次渲染后改回该位置，与无刷新时的路由行为一致。
 */
function keepSavedPositionOverHash(router: Router) {
  let marked = false;
  try {
    marked = sessionStorage.getItem(RELOAD_MARK_KEY) === location.href;
    sessionStorage.removeItem(RELOAD_MARK_KEY);
  } catch {
    return;
  }
  const y = Number(history.state?.scrollPosition) || 0;
  if (!marked || !location.hash || y <= 0) {
    return;
  }
  const previous = router.onAfterRouteChanged;
  router.onAfterRouteChanged = async href => {
    router.onAfterRouteChanged = previous;
    await previous?.(href);
    // 路由的锚点滚动在 nextTick 里，已在此之前执行
    requestAnimationFrame(() => window.scrollTo(0, y));
  };
}
