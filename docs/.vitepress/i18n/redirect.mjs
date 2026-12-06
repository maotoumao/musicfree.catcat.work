// 按浏览器语言自动跳到对应语言版本。纯 JS（.mjs）：配置在部署用的 Node 16 上加载，
// 函数体还会原样内联进 <head>，在页面渲染前执行，避免先闪一下中文再跳。

/** 记住用户在语言菜单里的选择（root | zh-TW | en） */
export const LOCALE_STORAGE_KEY = 'musicfree-locale';

/**
 * 决定要跳去的地址，不跳返回 null。只处理简体（无语言前缀）的页面：
 * 带 /zh-TW/、/en/ 前缀的链接是有意打开的，不动；爬虫不跳（各语言页靠 hreflang 收录）。
 * 优先用语言菜单里选过的语言，没选过就看浏览器语言列表里第一个中文或英文：
 * 繁体中文（zh-TW / zh-HK / zh-MO / zh-Hant）→ 繁体，其他中文 → 简体，英文 → 英文；
 * 列表里既没有中文也没有英文时用英文。
 */
export function localeRedirect(path, languages, stored, userAgent) {
  if (/^\/(zh-TW|en)(\/|$)/.test(path) || /bot|crawl|spider|slurp|lighthouse/i.test(userAgent || '')) {
    return null;
  }
  var locale = stored === 'root' || stored === 'zh-TW' || stored === 'en' ? stored : null;
  for (var i = 0; !locale && languages && i < languages.length; i++) {
    var lang = String(languages[i]).toLowerCase();
    if (/^zh-(tw|hk|mo|hant)\b/.test(lang)) {
      locale = 'zh-TW';
    } else if (/^zh\b/.test(lang)) {
      locale = 'root';
    } else if (/^en\b/.test(lang)) {
      locale = 'en';
    }
  }
  locale = locale || 'en';
  return locale === 'root' ? null : '/' + locale + path;
}

/**
 * 语言菜单按窗口宽度在三处：≥1280 导航栏（VPNavBarTranslations）、768～1279 导航栏「…」菜单里的语言分组
 * （VPNavBarExtra）、<768 展开的全屏菜单（VPNavScreenTranslations）。
 * 点语言菜单里的链接时记下所选语言；返回该链接对应的语言，不是语言菜单的链接返回 null */
export function chosenLocale(target) {
  var link = target && target.closest && target.closest(
    '.VPNavBarTranslations a, .VPNavBarExtra .translations a, .VPNavScreenTranslations a',
  );
  if (!link) {
    return null;
  }
  var match = /^\/(zh-TW|en)(\/|$)/.exec(new URL(link.href, location.href).pathname);
  return match ? match[1] : 'root';
}

/** 内联进 <head> 的脚本：先按上面规则决定是否跳转，再监听语言菜单的点击（捕获阶段，早于路由处理） */
function headScript(key) {
  var stored = null;
  try {
    stored = localStorage.getItem(key);
  } catch (e) {}
  var target = navigator.webdriver
    ? null
    : localeRedirect(location.pathname, navigator.languages || [navigator.language], stored, navigator.userAgent);
  if (target) {
    location.replace(target + location.search + location.hash);
    return;
  }
  document.addEventListener(
    'click',
    function (event) {
      var locale = chosenLocale(event.target);
      if (locale) {
        try {
          localStorage.setItem(key, locale);
        } catch (e) {}
      }
    },
    true,
  );
}

export const LOCALE_REDIRECT_SCRIPT = `(function(){${localeRedirect.toString()}\n${chosenLocale.toString()}\n(${headScript.toString()})(${JSON.stringify(LOCALE_STORAGE_KEY)})})()`;
