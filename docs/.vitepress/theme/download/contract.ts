// 安装包分发契约的读取端，与 MusicFree 仓库 scripts/release/DISTRIBUTION.md 保持一致：
// R2 上的 musicfree/<product>/latest.json 字段、附件文件名 → os / arch / kind 的对照表。
// 页面上的每个链接都按 product / tag / 文件名重新推出预期地址并逐一比对，清单里任何一处不合契约整份作废。

export type Product = 'android' | 'desktop';
export type Os = 'android' | 'windows' | 'macos' | 'linux';
export type Arch = 'arm64' | 'armv7' | 'x64' | 'x86' | 'universal';
export type Kind =
  | 'apk'
  | 'setup'
  | 'portable'
  | 'legacy-setup'
  | 'legacy-portable'
  | 'dmg'
  | 'legacy-dmg'
  | 'deb'
  | 'rpm';

export interface ReleaseFile {
  name: string;
  os: Os;
  arch: Arch;
  kind: Kind;
  size: number;
  /** R2 来源必有；GitHub 兜底时附件没有 digest 则为空字符串 */
  sha256: string;
  /** 国内线路（R2）；GitHub 兜底时为 null */
  url: string | null;
  githubUrl: string;
}

export interface Release {
  version: string;
  tag: string;
  publishedAt: string;
  releaseUrl: string;
  notes: string[];
  files: ReleaseFile[];
}

export interface Latest {
  stable: Release | null;
  prerelease: Release | null;
}

/** 本应用在下载域名下的目录（R2 路径为 <app>/<product>/...，见契约「R2 目录」） */
export const DL_BASE = 'https://dl.catcat.work/musicfree';

export const REPOS: Record<Product, string> = {
  android: 'maotoumao/MusicFree',
  desktop: 'maotoumao/MusicFreeDesktop',
};

/**
 * 正式版必须带齐的安装包（os-arch-kind），与发布脚本的 REQUIRED_STABLE 一致
 * 例外：桌面的 macos-x64-legacy-dmg（macOS 10.13～12 旧版）从 1.0.1 起才有，这里只识别、不要求，
 * 否则已发布的 1.0.0 清单会整份作废
 */
export const REQUIRED_STABLE: Record<Product, string[]> = {
  android: ['android-arm64-apk', 'android-armv7-apk', 'android-x64-apk', 'android-x86-apk', 'android-universal-apk'],
  desktop: [
    'windows-x64-setup',
    'windows-x64-portable',
    'windows-x64-legacy-setup',
    'windows-x64-legacy-portable',
    'macos-x64-dmg',
    'macos-arm64-dmg',
    'linux-x64-deb',
    'linux-arm64-deb',
    'linux-x64-rpm',
    'linux-arm64-rpm',
  ],
};

// 与发布脚本 / 工作流同一口径：严格 semver，不收构建元数据
const SEMVER =
  /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?$/;

const ANDROID_ABI: Record<string, Arch> = {
  'arm64-v8a': 'arm64',
  'armeabi-v7a': 'armv7',
  x86_64: 'x64',
  x86: 'x86',
  universal: 'universal',
};

/** 按契约表识别附件名；不在表内返回 null。version 不带 v。 */
export function classifyAsset(
  product: Product,
  name: string,
  version: string,
): Pick<ReleaseFile, 'os' | 'arch' | 'kind'> | null {
  let m: RegExpMatchArray | null;
  if (product === 'android') {
    m = name.match(/^MusicFree-v(.+)-(arm64-v8a|armeabi-v7a|x86_64|x86|universal)\.apk$/);
    return m && m[1] === version ? { os: 'android', arch: ANDROID_ABI[m[2]], kind: 'apk' } : null;
  }
  m = name.match(/^MusicFree-(.+)-win32-x64-(setup|legacy-setup)\.exe$/);
  if (m) {
    return m[1] === version ? { os: 'windows', arch: 'x64', kind: m[2] as Kind } : null;
  }
  m = name.match(/^MusicFree-(.+)-win32-x64-(portable|legacy-portable)\.zip$/);
  if (m) {
    return m[1] === version ? { os: 'windows', arch: 'x64', kind: m[2] as Kind } : null;
  }
  m = name.match(/^MusicFree-(.+)-darwin-x64-legacy\.dmg$/);
  if (m) {
    return m[1] === version ? { os: 'macos', arch: 'x64', kind: 'legacy-dmg' } : null;
  }
  m = name.match(/^MusicFree-(.+)-darwin-(x64|arm64)\.dmg$/);
  if (m) {
    return m[1] === version ? { os: 'macos', arch: m[2] as Arch, kind: 'dmg' } : null;
  }
  m = name.match(/^MusicFree-(.+)-linux-(amd64|arm64)\.(deb|rpm)$/);
  if (m) {
    return m[1] === version
      ? { os: 'linux', arch: m[2] === 'amd64' ? 'x64' : 'arm64', kind: m[3] as Kind }
      : null;
  }
  return null;
}

export function releasesPage(product: Product): string {
  return `https://github.com/${REPOS[product]}/releases`;
}

export function releasePageUrl(product: Product, tag: string): string {
  return `${releasesPage(product)}/tag/${tag}`;
}

export function githubAssetUrl(product: Product, tag: string, name: string): string {
  return `${releasesPage(product)}/download/${tag}/${name}`;
}

export function r2AssetUrl(product: Product, tag: string, name: string, dlBase = DL_BASE): string {
  return `${dlBase}/${product}/${encodeURIComponent(tag)}/${encodeURIComponent(name)}`;
}

/** tag → 版本号；不合严格 semver 返回 null */
function versionOf(tag: unknown): string | null {
  const m = typeof tag === 'string' ? tag.match(/^v(.+)$/) : null;
  return m && SEMVER.test(m[1]) ? m[1] : null;
}

function isPrerelease(version: string): boolean {
  return version.includes('-');
}

/** semver 优先级比较（含预发布标识）；a 新于 b 返回正数 */
export function compareSemver(a: string, b: string): number {
  const [aCore, aPre] = splitVersion(a);
  const [bCore, bPre] = splitVersion(b);
  for (let i = 0; i < 3; i++) {
    const diff = compareNumeric(aCore[i], bCore[i]);
    if (diff) {
      return diff;
    }
  }
  if (!aPre.length || !bPre.length) {
    return (aPre.length ? -1 : 0) + (bPre.length ? 1 : 0);
  }
  for (let i = 0; i < Math.max(aPre.length, bPre.length); i++) {
    if (i >= aPre.length) {
      return -1;
    }
    if (i >= bPre.length) {
      return 1;
    }
    const aNum = /^\d+$/.test(aPre[i]);
    const bNum = /^\d+$/.test(bPre[i]);
    const diff =
      aNum && bNum
        ? compareNumeric(aPre[i], bPre[i])
        : aNum !== bNum
          ? aNum
            ? -1
            : 1
          : aPre[i] < bPre[i]
            ? -1
            : aPre[i] > bPre[i]
              ? 1
              : 0;
    if (diff) {
      return diff;
    }
  }
  return 0;
}

function splitVersion(version: string): [string[], string[]] {
  const dash = version.indexOf('-');
  const core = (dash < 0 ? version : version.slice(0, dash)).split('.');
  const pre = dash < 0 ? [] : version.slice(dash + 1).split('.');
  return [core, pre];
}

/** 不定长十进制数字串比较（不经过 Number，避免大数丢精度） */
function compareNumeric(a: string, b: string): number {
  if (a.length !== b.length) {
    return a.length - b.length;
  }
  return a < b ? -1 : a > b ? 1 : 0;
}

function sortFiles(files: ReleaseFile[]): ReleaseFile[] {
  return files.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
}

function hasDuplicates(files: ReleaseFile[]): boolean {
  return new Set(files.map(f => f.name)).size !== files.length;
}

function parseRelease(product: Product, raw: any, channel: keyof Latest, dlBase: string): Release | null {
  const version = versionOf(raw?.tag);
  if (!version || raw.version !== version || isPrerelease(version) !== (channel === 'prerelease')) {
    return null;
  }
  const tag = raw.tag as string;
  if (raw.releaseUrl !== releasePageUrl(product, tag) || !Array.isArray(raw.files)) {
    return null;
  }
  const files: ReleaseFile[] = [];
  for (const f of raw.files) {
    const info = typeof f?.name === 'string' ? classifyAsset(product, f.name, version) : null;
    if (
      !info ||
      f.os !== info.os ||
      f.arch !== info.arch ||
      f.kind !== info.kind ||
      !Number.isSafeInteger(f.size) ||
      f.size <= 0 ||
      typeof f.sha256 !== 'string' ||
      !/^[0-9a-f]{64}$/.test(f.sha256) ||
      f.url !== r2AssetUrl(product, tag, f.name, dlBase) ||
      f.githubUrl !== githubAssetUrl(product, tag, f.name)
    ) {
      return null;
    }
    files.push({ name: f.name, ...info, size: f.size, sha256: f.sha256, url: f.url, githubUrl: f.githubUrl });
  }
  if (files.length === 0 || hasDuplicates(files)) {
    return null;
  }
  if (
    typeof raw.publishedAt !== 'string' ||
    Number.isNaN(Date.parse(raw.publishedAt)) ||
    !Array.isArray(raw.notes) ||
    !raw.notes.every((n: unknown) => typeof n === 'string')
  ) {
    return null;
  }
  if (channel === 'stable') {
    const present = new Set(files.map(f => `${f.os}-${f.arch}-${f.kind}`));
    if (!REQUIRED_STABLE[product].every(key => present.has(key))) {
      return null;
    }
  }
  return {
    version,
    tag,
    publishedAt: raw.publishedAt,
    releaseUrl: raw.releaseUrl,
    notes: raw.notes,
    files: sortFiles(files),
  };
}

/** 校验 R2 的 latest.json；任何一档不合契约都返回 null，由调用方走兜底 */
export function parseLatest(product: Product, raw: any, dlBase = DL_BASE): Latest | null {
  if (!raw || raw.schema !== 1 || raw.product !== product) {
    return null;
  }
  const result: Latest = { stable: null, prerelease: null };
  for (const channel of ['stable', 'prerelease'] as const) {
    if (raw[channel] === null) {
      continue;
    }
    const release = parseRelease(product, raw[channel], channel, dlBase);
    if (!release) {
      return null;
    }
    result[channel] = release;
  }
  // 契约要求 stable 追上后 prerelease 置空；不比 stable 新的测试版不再提供
  if (result.stable && result.prerelease && compareSemver(result.prerelease.version, result.stable.version) <= 0) {
    result.prerelease = null;
  }
  return result.stable || result.prerelease ? result : null;
}

/** GitHub API 的最新正式版 → Release；只收契约内附件，国内线路留空；一个可识别的安装包都没有时返回 null */
export function releaseFromGitHub(product: Product, raw: any): Release | null {
  const version = versionOf(raw?.tag_name);
  if (!version || isPrerelease(version) || raw.html_url !== releasePageUrl(product, raw.tag_name)) {
    return null;
  }
  const tag = raw.tag_name as string;
  const files: ReleaseFile[] = [];
  for (const asset of Array.isArray(raw.assets) ? raw.assets : []) {
    const info = typeof asset?.name === 'string' ? classifyAsset(product, asset.name, version) : null;
    if (!info || asset.browser_download_url !== githubAssetUrl(product, tag, asset.name)) {
      continue;
    }
    const digest = typeof asset.digest === 'string' ? asset.digest : '';
    files.push({
      name: asset.name,
      ...info,
      size: Number.isSafeInteger(asset.size) && asset.size > 0 ? asset.size : 0,
      sha256: /^sha256:[0-9a-f]{64}$/.test(digest) ? digest.slice(7) : '',
      url: null,
      githubUrl: asset.browser_download_url,
    });
  }
  // 兜底只用于展示，不要求带齐；没有可识别的包时让页面落到「去 Releases」
  if (files.length === 0 || hasDuplicates(files)) {
    return null;
  }
  return {
    version,
    tag,
    publishedAt: typeof raw.published_at === 'string' ? raw.published_at : '',
    releaseUrl: raw.html_url,
    notes: [],
    files: sortFiles(files),
  };
}
