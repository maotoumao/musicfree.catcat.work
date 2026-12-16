// 繁体中文（台湾用语）由简体自动转换，不手工维护。只在 Node 侧使用（构建、开发服务器、生成脚本、测试），
// opencc 词典体积大，不能被浏览器端代码引用。
// 纯 JS（.mjs）是为了让生成脚本在部署用的 Node 16 上无需 TS 支持也能直接运行。

import * as OpenCC from 'opencc-js/cn2t';

export const ZH_TW_PREFIX = '/zh-TW';

/** 简体 → 繁体（台湾用语，含词汇转换，如「软件」→「軟體」） */
const cn2twp = OpenCC.Converter({ from: 'cn', to: 'twp' });

/**
 * 不按 OpenCC 转换的词：文档里写的界面名要和两端 App 繁体界面（手机 src/i18n/locales/zh-TW.json、
 * 桌面 res/lang/zh-TW.json）一字不差，否则用户照着找不到按钮；另有几处 OpenCC 的误转。长词在前。
 */
const OVERRIDES = [
  ['忽略插件的应用版本要求', '忽略插件的應用程式版本要求'],
  ['【设置】-【下载】-【文件名格式】', '【設置】-【下載】-【文件名格式】'], // 桌面的设置路径（手机是「設定」）
  ['【设置】-【播放】中找到【音效】，点击右侧的【打开】', '【設置】-【播放】中找到【音效】，點選右側的【打開】'], // 桌面的音效入口（手机是「設定」）
  ['当前安装包不支持音效', '目前安裝包不支援音效'],
  ['音频时长超过 4 秒', '音訊長度超過 4 秒'],
  ['无法识别这个文件', '無法辨識這個檔案'],
  ['【导出当前预设】', '【匯出目前的預設】'],
  ['【打开调音台】', '【開啟調音台】'],
  ['【自定义】', '【自訂】'],
  ['【调节】', '【調整】'],
  ['【重置】', '【重設】'], // 桌面均衡器的「重置」
  ['参数文件', '參數檔'], // Equalizer APO 参数文件
  ['均衡预设', '等化器預設'],
  ['均衡器', '等化器'], // 两端繁体界面都写「等化器」
  ['录音棚', '錄音室'],
  ['从网络地址安装', '從網路位址安裝'],
  ['从本地文件安装', '從本機檔案安裝'],
  ['一只猫头猫', '一只猫头猫'], // 公众号名保留原文（与手机繁体包一致；桌面写「一隻貓頭貓」）
  ['插件', '插件'], // 两端 App 都写「插件」，OpenCC 会转成「外掛」
  ['权限', '權限'], // OpenCC 误转为「許可權」
  ['扩展名', '副檔名'], // 防止下一条把它拆成「擴充名」
  ['扩展', '擴充'], // OpenCC 误转为「擴充套件」
  ['后台', '背景'], // 手机繁体包写「背景」（如「在背景靜默進行」），OpenCC 转成「後臺」
  ['实例', '實例'], // OpenCC 误转为「例項」
  ['全局', '全域'], // 正文用词（与手机一致），OpenCC 误转为「全域性」
];
const OVERRIDE_PATTERN = new RegExp(OVERRIDES.map(([from]) => from.replace(/[[\]]/g, '\\$&')).join('|'), 'g');
const OVERRIDE_TO = new Map(OVERRIDES);

/** 保留词先换成私用区占位符（OpenCC 不认识、原样输出），转换后再换回 */
function convertSegment(text) {
  const kept = [];
  const masked = text.replace(OVERRIDE_PATTERN, from => {
    kept.push(OVERRIDE_TO.get(from));
    return String.fromCharCode(0xe000 + kept.length - 1);
  });
  return cn2twp(masked).replace(/[-]/g, ch => kept[ch.charCodeAt(0) - 0xe000] ?? ch);
}

/** 外链里可能带中文（如锚点），转换后会指向别处，原样保留 */
const EXTERNAL_URL = /https?:\/\/[^\s)"'<>`]+/g;

export function toTraditional(text) {
  let out = '';
  let last = 0;
  for (const m of text.matchAll(EXTERNAL_URL)) {
    out += convertSegment(text.slice(last, m.index)) + m[0];
    last = m.index + m[0].length;
  }
  return out + convertSegment(text.slice(last));
}

/** 不是页面的站内路径：静态资源目录，或带非页面扩展名的文件（/ads.txt、/favicon.ico） */
const ASSET_DIRS = new Set(['img', 'public', 'static']);
const LOCALE_DIRS = new Set(['zh-TW', 'en']);

/**
 * 站内页面的绝对链接加上语言前缀：/usage/x → /zh-TW/usage/x、/ → /zh-TW/。
 * 外链、相对链接、锚点、图片等静态资源、已带语言前缀的链接原样返回。
 */
export function localizeLink(url, prefix = ZH_TW_PREFIX) {
  if (typeof url !== 'string' || !url.startsWith('/') || url.startsWith('//')) {
    return url;
  }
  const path = url.split(/[?#]/, 1)[0];
  const segments = path.split('/');
  if (ASSET_DIRS.has(segments[1]) || LOCALE_DIRS.has(segments[1])) {
    return url;
  }
  const last = segments[segments.length - 1];
  const ext = last.includes('.') ? last.slice(last.lastIndexOf('.') + 1).toLowerCase() : '';
  if (ext && ext !== 'html' && ext !== 'md') {
    return url;
  }
  return prefix + url;
}

/** 把相对导入多加一层 ../（生成的页面比原文件深一层目录） */
function deepenImports(script) {
  return script.replace(/(\bfrom\s*|\bimport\s*\(?\s*)(['"])(\.\.?\/)/g, (_, head, q, rel) =>
    head + q + (rel === './' ? '../' : '../../'),
  );
}

/** 正文（非代码）里的站内链接：Markdown 链接 / 引用定义、HTML 的 href */
function localizeProseLinks(text, prefix) {
  return text
    .replace(/(\]\(\s*<?)(\/[^)\s>]*)/g, (_, head, url) => head + localizeLink(url, prefix))
    .replace(/^(\s*\[[^\]]+\]:\s*<?)(\/\S*?)(>?(?:\s|$))/gm, (_, head, url, tail) => head + localizeLink(url, prefix) + tail)
    .replace(/(\bhref\s*=\s*)(["'])(\/[^"']*)\2/g, (_, head, q, url) => `${head}${q}${localizeLink(url, prefix)}${q}`);
}

/** 一行正文里跳过行内代码 `...`，其余部分改写链接 */
function localizeLine(line, prefix) {
  return line
    .split(/(`+[^`]*`+)/)
    .map((part, i) => (i % 2 === 1 ? part : localizeProseLinks(part, prefix)))
    .join('');
}

/**
 * 简体 Markdown → 繁体 Markdown，放到 prefix 目录下使用：
 * - 全文（含代码块里的注释）转繁体，标题与指向它的锚点链接一起转换，保持一致；
 * - 正文与 frontmatter 的 link 里的站内链接加 prefix；代码块、行内代码、图片、外链不改；
 * - <script> 里的相对导入多加一层 ../。
 */
export function convertMarkdown(source, prefix = ZH_TW_PREFIX) {
  const lines = toTraditional(source).split('\n');
  let fence = null; // 当前代码块的围栏（``` 或 ~~~）
  let inScript = false;
  let inFrontmatter = lines[0] === '---';
  return lines
    .map((line, index) => {
      if (inFrontmatter) {
        if (index > 0 && line === '---') {
          inFrontmatter = false;
          return line;
        }
        return line.replace(/^(\s*-?\s*link:\s*)(['"]?)(\/[^'"\s]*)\2/, (_, head, q, url) => `${head}${q}${localizeLink(url, prefix)}${q}`);
      }
      const fenceMatch = /^\s*(`{3,}|~{3,})/.exec(line);
      if (fence) {
        if (fenceMatch && fenceMatch[1][0] === fence[0] && fenceMatch[1].length >= fence.length) {
          fence = null;
        }
        return line;
      }
      if (fenceMatch) {
        fence = fenceMatch[1];
        return line;
      }
      if (/^\s*<script\b/.test(line)) {
        inScript = true;
      }
      if (inScript) {
        if (/<\/script>/.test(line)) {
          inScript = false;
        }
        return deepenImports(line);
      }
      return localizeLine(line, prefix);
    })
    .join('\n');
}

const LINK_KEYS = new Set(['link', 'base']);

/**
 * 简体的主题配置（nav、sidebar、footer、各种标签）→ 繁体配置：
 * 文字转繁体，link / base 加 prefix，sidebar 的路径键也加 prefix。函数、图标 SVG 等不在此处理，调用方别传进来。
 */
export function convertThemeConfig(value, prefix = ZH_TW_PREFIX, key = '') {
  if (Array.isArray(value)) {
    return value.map(item => convertThemeConfig(item, prefix));
  }
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      const outKey = key === 'sidebar' && k.startsWith('/') ? localizeLink(k, prefix) : k;
      out[outKey] = convertThemeConfig(v, prefix, k);
    }
    return out;
  }
  if (typeof value === 'string') {
    return LINK_KEYS.has(key) ? localizeLink(value, prefix) : toTraditional(value);
  }
  return value;
}
