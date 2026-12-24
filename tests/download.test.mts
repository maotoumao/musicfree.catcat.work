// 运行：npm test（即 node --test 'tests/*.test.mts'）
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  classifyAsset,
  compareSemver,
  DL_BASE,
  githubAssetUrl,
  parseLatest,
  r2AssetUrl,
  releaseFromGitHub,
  releasePageUrl,
} from '../docs/.vitepress/theme/download/contract.ts';
import { detectPlatform } from '../docs/.vitepress/theme/download/detect.ts';
import { productFor, recommend } from '../docs/.vitepress/theme/download/recommend.ts';
import { loadProduct } from '../docs/.vitepress/theme/download/source.ts';

const UA = {
  android: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36',
  harmonyAndroid: 'Mozilla/5.0 (Linux; Android 12; HarmonyOS; NOH-AN00) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0 Mobile Safari/537.36',
  harmony: 'Mozilla/5.0 (Phone; OpenHarmony 5.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36  ArkWeb/4.1.6.1 Mobile',
  iphone: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  ipad: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
  win10: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  win7Chrome: 'Mozilla/5.0 (Windows NT 6.1; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/109.0.0.0 Safari/537.36',
  win81Firefox: 'Mozilla/5.0 (Windows NT 6.3; Win64; x64; rv:115.0) Gecko/20100101 Firefox/115.0',
  win7Wow64: 'Mozilla/5.0 (Windows NT 6.1; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/86.0.4240.198 Safari/537.36 QIHU 360SE',
  win7x86: 'Mozilla/5.0 (Windows NT 6.1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/78.0.3904.108 Safari/537.36',
  macChrome: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  linuxX64: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  linuxArm: 'Mozilla/5.0 (X11; Linux aarch64; rv:128.0) Gecko/20100101 Firefox/128.0',
  linuxI686: 'Mozilla/5.0 (X11; Linux i686; rv:115.0) Gecko/20100101 Firefox/115.0',
  freebsd: 'Mozilla/5.0 (X11; FreeBSD amd64; rv:128.0) Gecko/20100101 Firefox/128.0',
  linuxPlain: 'Mozilla/5.0 (X11; Linux) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  chromebook: 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
};

function file(name: string, product: 'android' | 'desktop', version = '1.0.0', dlBase = DL_BASE) {
  const info = classifyAsset(product, name, version);
  assert.ok(info, name);
  const tag = `v${version}`;
  return {
    name, ...info, size: 1, sha256: 'a'.repeat(64),
    url: r2AssetUrl(product, tag, name, dlBase), githubUrl: githubAssetUrl(product, tag, name),
  };
}

const ANDROID = {
  version: '1.0.0', tag: 'v1.0.0', publishedAt: '2026-12-01T16:00:00Z', releaseUrl: releasePageUrl('android', 'v1.0.0'), notes: [],
  files: ['arm64-v8a', 'armeabi-v7a', 'x86_64', 'x86', 'universal'].map(a => file(`MusicFree-v1.0.0-${a}.apk`, 'android')),
};
const ANDROID_BETA = {
  version: '1.1.0-beta.1', tag: 'v1.1.0-beta.1', publishedAt: '2026-12-01T16:00:00Z', releaseUrl: releasePageUrl('android', 'v1.1.0-beta.1'), notes: [],
  files: [file('MusicFree-v1.1.0-beta.1-arm64-v8a.apk', 'android', '1.1.0-beta.1')],
};
const DESKTOP = {
  version: '1.0.0', tag: 'v1.0.0', publishedAt: '2026-12-01T16:00:00Z', releaseUrl: releasePageUrl('desktop', 'v1.0.0'), notes: [],
  files: [
    'win32-x64-setup.exe', 'win32-x64-portable.zip', 'win32-x64-legacy-setup.exe', 'win32-x64-legacy-portable.zip',
    'darwin-x64.dmg', 'darwin-arm64.dmg', 'linux-amd64.deb', 'linux-amd64.rpm', 'linux-arm64.deb', 'linux-arm64.rpm',
  ].map(s => file(`MusicFree-1.0.0-${s}`, 'desktop')),
};

function names(r: ReturnType<typeof recommend>) {
  return r && { primary: r.primary?.name ?? null, alternatives: r.alternatives.map(f => f.name), unsupported: r.unsupported };
}

test('detectPlatform 识别各平台', () => {
  assert.deepEqual(detectPlatform(UA.android), { os: 'android', arch: null });
  assert.deepEqual(detectPlatform(UA.harmonyAndroid), { os: 'android', arch: null });
  assert.deepEqual(detectPlatform(UA.harmony, 5), { os: 'harmony' });
  // 第三方浏览器可能同时带 Android
  assert.deepEqual(detectPlatform(UA.harmony.replace('OpenHarmony', 'Android 14; OpenHarmony'), 5), { os: 'harmony' });
  assert.deepEqual(detectPlatform(UA.iphone), { os: 'ios' });
  assert.deepEqual(detectPlatform(UA.ipad, 5), { os: 'ios' });
  assert.deepEqual(detectPlatform(UA.win10), { os: 'windows', legacy: false, bits32: false });
  assert.deepEqual(detectPlatform(UA.win7Chrome), { os: 'windows', legacy: true, bits32: false });
  assert.deepEqual(detectPlatform(UA.win81Firefox), { os: 'windows', legacy: true, bits32: false });
  assert.deepEqual(detectPlatform(UA.win7Wow64), { os: 'windows', legacy: true, bits32: false });
  assert.deepEqual(detectPlatform(UA.win7x86), { os: 'windows', legacy: true, bits32: true });
  assert.deepEqual(detectPlatform(UA.macChrome), { os: 'macos', arch: null });
  assert.deepEqual(detectPlatform(UA.ipad, 0), { os: 'macos', arch: null });
  assert.deepEqual(detectPlatform(UA.macChrome, 0, { architecture: 'arm', bitness: '64' }), { os: 'macos', arch: 'arm64' });
  assert.deepEqual(detectPlatform(UA.macChrome, 0, { architecture: 'x86', bitness: '64' }), { os: 'macos', arch: 'x64' });
  assert.deepEqual(detectPlatform(UA.linuxX64), { os: 'linux', arch: 'x64' });
  assert.deepEqual(detectPlatform(UA.linuxArm), { os: 'linux', arch: 'arm64' });
  assert.deepEqual(detectPlatform(UA.linuxPlain), { os: 'linux', arch: null });
  assert.deepEqual(detectPlatform(UA.linuxPlain, 0, { architecture: 'arm', bitness: '64' }), { os: 'linux', arch: 'arm64' });
  assert.deepEqual(detectPlatform(UA.chromebook), { os: 'unknown' });
  assert.deepEqual(detectPlatform(''), { os: 'unknown' });
});

test('detectPlatform：Chromium 精简 UA 下以高熵信息为准', () => {
  // 精简 UA 一律报 Windows NT 10.0; Win64; x64
  assert.deepEqual(detectPlatform(UA.win10, 0, { platformVersion: '0.3.0', bitness: '64' }), { os: 'windows', legacy: true, bits32: false });
  assert.deepEqual(detectPlatform(UA.win10, 0, { platformVersion: '15.0.0', bitness: '32', wow64: false }), { os: 'windows', legacy: false, bits32: true });
  assert.deepEqual(detectPlatform(UA.win10, 0, { platformVersion: '10.0.0', bitness: '64', wow64: false }), { os: 'windows', legacy: false, bits32: false });
  assert.deepEqual(detectPlatform(UA.win7x86, 0, { bitness: '32', wow64: true }), { os: 'windows', legacy: true, bits32: false });
  // Linux 精简 UA 固定写 x86_64
  assert.deepEqual(detectPlatform(UA.linuxX64, 0, { architecture: 'arm', bitness: '64' }), { os: 'linux', arch: 'arm64' });
  assert.deepEqual(detectPlatform(UA.linuxX64, 0, { architecture: 'x86', bitness: '32' }), { os: 'linux', arch: 'x86' });
  // 安卓平板请求桌面版网站
  assert.deepEqual(detectPlatform(UA.linuxX64, 10), { os: 'unknown' });
});

test('recommend 按设备挑主按钮与备选', () => {
  assert.deepEqual(names(recommend(detectPlatform(UA.android), ANDROID)), {
    primary: 'MusicFree-v1.0.0-arm64-v8a.apk', alternatives: ['MusicFree-v1.0.0-universal.apk'], unsupported: null,
  });
  assert.deepEqual(names(recommend(detectPlatform(UA.harmony), ANDROID)), {
    primary: 'MusicFree-v1.0.0-arm64-v8a.apk', alternatives: ['MusicFree-v1.0.0-universal.apk'], unsupported: null,
  });
  assert.deepEqual(names(recommend(detectPlatform(UA.win10), DESKTOP)), {
    primary: 'MusicFree-1.0.0-win32-x64-setup.exe', alternatives: ['MusicFree-1.0.0-win32-x64-portable.zip'], unsupported: null,
  });
  assert.deepEqual(names(recommend(detectPlatform(UA.win7Chrome), DESKTOP)), {
    primary: 'MusicFree-1.0.0-win32-x64-legacy-setup.exe', alternatives: ['MusicFree-1.0.0-win32-x64-legacy-portable.zip'], unsupported: null,
  });
  assert.deepEqual(names(recommend(detectPlatform(UA.win7x86), DESKTOP)), { primary: null, alternatives: [], unsupported: 'win32' });
  assert.deepEqual(names(recommend(detectPlatform(UA.macChrome), DESKTOP)), {
    primary: 'MusicFree-1.0.0-darwin-arm64.dmg', alternatives: ['MusicFree-1.0.0-darwin-x64.dmg'], unsupported: null,
  });
  assert.deepEqual(names(recommend(detectPlatform(UA.macChrome, 0, { architecture: 'x86' }), DESKTOP)), {
    primary: 'MusicFree-1.0.0-darwin-x64.dmg', alternatives: [], unsupported: null,
  });
  assert.deepEqual(names(recommend(detectPlatform(UA.linuxArm), DESKTOP)), {
    primary: 'MusicFree-1.0.0-linux-arm64.deb', alternatives: ['MusicFree-1.0.0-linux-arm64.rpm'], unsupported: null,
  });
  assert.deepEqual(names(recommend(detectPlatform(UA.linuxPlain), DESKTOP))?.alternatives.length, 3);
  assert.deepEqual(names(recommend(detectPlatform(UA.iphone), null)), { primary: null, alternatives: [], unsupported: 'ios' });
  assert.equal(recommend(detectPlatform(UA.chromebook), DESKTOP), null);
  assert.equal(recommend(detectPlatform(UA.win10), null), null);
  // 32 位 Windows 不用等版本数据就能下结论
  assert.deepEqual(names(recommend(detectPlatform(UA.win7x86), null)), { primary: null, alternatives: [], unsupported: 'win32' });
  assert.equal(productFor({ os: 'unknown' }), null);
});

test('recommend：缺首选包时顺延到备选', () => {
  const noArm = { ...ANDROID, files: ANDROID.files.filter(f => f.arch !== 'arm64') };
  assert.deepEqual(names(recommend(detectPlatform(UA.android), noArm)), {
    primary: 'MusicFree-v1.0.0-universal.apk', alternatives: [], unsupported: null,
  });
});

test('classifyAsset 与契约表一致，版本号不符或契约外返回 null', () => {
  assert.deepEqual(classifyAsset('android', 'MusicFree-v1.1.0-beta.1-x86_64.apk', '1.1.0-beta.1'), { os: 'android', arch: 'x64', kind: 'apk' });
  assert.deepEqual(classifyAsset('desktop', 'MusicFree-1.0.0-win32-x64-legacy-portable.zip', '1.0.0'), { os: 'windows', arch: 'x64', kind: 'legacy-portable' });
  assert.equal(classifyAsset('android', 'app-arm64-v8a-release.apk', '0.6.2'), null);
  assert.equal(classifyAsset('android', 'MusicFree-v0.9.0-arm64-v8a.apk', '1.0.0'), null);
  assert.equal(classifyAsset('desktop', 'MusicFree-1.0.0-win32-x64-setup.zip', '1.0.0'), null);
});

test('桌面 macOS 旧版包（1.0.1 起）：能识别，但不是正式版必备，没有它的 1.0.0 清单照常可用', () => {
  assert.deepEqual(classifyAsset('desktop', 'MusicFree-1.0.1-darwin-x64-legacy.dmg', '1.0.1'), { os: 'macos', arch: 'x64', kind: 'legacy-dmg' });
  assert.equal(classifyAsset('desktop', 'MusicFree-1.0.1-darwin-arm64-legacy.dmg', '1.0.1'), null);
  const withLegacy = { ...DESKTOP, files: [...DESKTOP.files, file('MusicFree-1.0.0-darwin-x64-legacy.dmg', 'desktop')] };
  const parsed = parseLatest('desktop', { schema: 1, product: 'desktop', stable: withLegacy, prerelease: null });
  assert.equal(parsed?.stable?.files.length, 11);
  assert.ok(parsed?.stable?.files.some(f => f.kind === 'legacy-dmg'));
  assert.equal(parseLatest('desktop', { schema: 1, product: 'desktop', stable: DESKTOP, prerelease: null })?.stable?.files.length, 10);
  // macOS 浏览器 UA 冻结在 10_15_7，看不出系统版本：主按钮仍推荐正式包
  const rec = names(recommend(detectPlatform(UA.macChrome), parsed?.stable ?? null));
  assert.ok(rec?.primary && !rec.primary.includes('legacy'));
});

test('parseLatest 只接受合契约的 latest.json', () => {
  const good = { schema: 1, product: 'android', stable: ANDROID, prerelease: ANDROID_BETA };
  assert.equal(parseLatest('android', good)?.stable?.files.length, 5);
  assert.equal(parseLatest('android', good)?.prerelease?.version, '1.1.0-beta.1');
  assert.equal(parseLatest('desktop', good), null);
  assert.equal(parseLatest('android', { ...good, schema: 2 }), null);
  const onlyPre = parseLatest('android', { ...good, stable: null });
  assert.equal(onlyPre?.stable, null);
  assert.equal(onlyPre?.prerelease?.version, '1.1.0-beta.1');
  assert.equal(parseLatest('android', { ...good, stable: null, prerelease: null }), null);
});

test('parseLatest：任何一处不合契约整份作废（走 GitHub 兜底）', () => {
  const good = { schema: 1, product: 'android', stable: ANDROID, prerelease: ANDROID_BETA };
  const withFile = (i: number, patch: object) => ({
    ...ANDROID, files: ANDROID.files.map((f, j) => (j === i ? { ...f, ...patch } : f)),
  });
  const bad: Array<[string, object]> = [
    ['第三方 GitHub 链接', { stable: withFile(0, { githubUrl: 'https://evil.example/MusicFree-v1.0.0-arm64-v8a.apk' }) }],
    ['没有主机的 R2 链接', { stable: withFile(0, { url: 'https://' }) }],
    ['http 链接', { stable: withFile(0, { url: 'http://dl.catcat.work/android/v1.0.0/MusicFree-v1.0.0-arm64-v8a.apk' }) }],
    ['arch 与文件名不符', { stable: withFile(0, { arch: 'armv7' }) }],
    ['SHA 不合法', { stable: withFile(0, { sha256: 'zz' }) }],
    ['大小不是正整数', { stable: withFile(0, { size: '1' }) }],
    ['正式版缺通用包', { stable: { ...ANDROID, files: ANDROID.files.filter(f => f.arch !== 'universal') } }],
    ['文件重名', { stable: { ...ANDROID, files: [...ANDROID.files, ANDROID.files[0]] } }],
    ['发布页不是本仓库', { stable: { ...ANDROID, releaseUrl: 'https://github.com/evil/MusicFree/releases/tag/v1.0.0' } }],
    ['正式版通道放了测试版', { stable: ANDROID_BETA, prerelease: null }],
    ['测试版通道放了正式版', { prerelease: ANDROID }],
    ['tag 与版本号不符', { stable: { ...ANDROID, version: '1.0.1' } }],
    ['坏的 stable 不能被悄悄丢掉', { stable: { ...ANDROID, files: [] } }],
    ['发布时间不是字符串', { stable: { ...ANDROID, publishedAt: 1 } }],
    ['发布时间不是日期', { stable: { ...ANDROID, publishedAt: 'yesterday' } }],
    ['更新说明不是数组', { stable: { ...ANDROID, notes: '【新增】' } }],
    ['更新说明含非字符串', { stable: { ...ANDROID, notes: ['a', 1] } }],
  ];
  for (const [label, patch] of bad) {
    assert.equal(parseLatest('android', { ...good, ...patch }), null, label);
  }
  // 换了下载域名时按传入的 dlBase 校验
  const other = { ...ANDROID, files: ANDROID.files.map(f => ({ ...f, url: r2AssetUrl('android', 'v1.0.0', f.name, 'https://dl.test') })) };
  assert.equal(parseLatest('android', { ...good, stable: other, prerelease: null }), null);
  assert.equal(parseLatest('android', { ...good, stable: other, prerelease: null }, 'https://dl.test')?.stable?.files.length, 5);
});

test('parseLatest：不比 stable 新的测试版不再提供', () => {
  const stable11 = {
    ...ANDROID, version: '1.1.0', tag: 'v1.1.0', releaseUrl: releasePageUrl('android', 'v1.1.0'),
    files: ['arm64-v8a', 'armeabi-v7a', 'x86_64', 'x86', 'universal'].map(a => file(`MusicFree-v1.1.0-${a}.apk`, 'android', '1.1.0')),
  };
  const r = parseLatest('android', { schema: 1, product: 'android', stable: stable11, prerelease: ANDROID_BETA });
  assert.equal(r?.stable?.version, '1.1.0');
  assert.equal(r?.prerelease, null);
});

test('R2 地址与发布端一致：<app>/<product>/<tag>/<文件名>', () => {
  assert.equal(
    r2AssetUrl('android', 'v1.0.0', 'MusicFree-v1.0.0-arm64-v8a.apk'),
    'https://dl.catcat.work/musicfree/android/v1.0.0/MusicFree-v1.0.0-arm64-v8a.apk',
  );
});

test('compareSemver 按 semver 优先级比较', () => {
  const ordered = ['1.0.0-alpha', '1.0.0-alpha.1', '1.0.0-alpha.beta', '1.0.0-beta', '1.0.0-beta.2', '1.0.0-beta.11', '1.0.0-rc.1', '1.0.0', '1.0.1', '1.10.0', '10.0.0'];
  for (let i = 0; i < ordered.length; i++) {
    for (let j = 0; j < ordered.length; j++) {
      assert.equal(Math.sign(compareSemver(ordered[i], ordered[j])), Math.sign(i - j), `${ordered[i]} vs ${ordered[j]}`);
    }
  }
  assert.ok(compareSemver('99999999999999999999.0.0', '99999999999999999998.0.0') > 0);
});

test('detectPlatform：已知架构与 32 位、非 Linux 的 X11', () => {
  assert.deepEqual(detectPlatform(UA.android, 5, { architecture: 'x86', bitness: '64' }), { os: 'android', arch: 'x64' });
  assert.deepEqual(detectPlatform(UA.android, 5, { architecture: 'arm', bitness: '32' }), { os: 'android', arch: 'armv7' });
  assert.deepEqual(names(recommend(detectPlatform(UA.android, 5, { architecture: 'x86', bitness: '64' }), ANDROID)), {
    primary: 'MusicFree-v1.0.0-x86_64.apk', alternatives: ['MusicFree-v1.0.0-universal.apk'], unsupported: null,
  });
  assert.deepEqual(detectPlatform(UA.linuxI686), { os: 'linux', arch: 'x86' });
  assert.deepEqual(names(recommend(detectPlatform(UA.linuxI686), DESKTOP)), { primary: null, alternatives: [], unsupported: null });
  assert.deepEqual(names(recommend(detectPlatform(UA.linuxX64, 0, { architecture: 'x86', bitness: '32' }), DESKTOP)), {
    primary: null, alternatives: [], unsupported: null,
  });
  assert.deepEqual(detectPlatform(UA.freebsd), { os: 'unknown' });
  assert.deepEqual(detectPlatform(UA.macChrome, 0, { architecture: 'arm', bitness: '32' }), { os: 'macos', arch: null });
});

test('releaseFromGitHub 只收契约内附件，带上 GitHub 的 sha256', () => {
  const dmg = 'MusicFree-1.0.0-darwin-arm64.dmg';
  const raw = {
    tag_name: 'v1.0.0', html_url: releasePageUrl('desktop', 'v1.0.0'), published_at: 'T',
    assets: [
      { name: dmg, size: 5, browser_download_url: githubAssetUrl('desktop', 'v1.0.0', dmg), digest: `sha256:${'b'.repeat(64)}` },
      { name: 'SHA256SUMS.txt', size: 1, browser_download_url: githubAssetUrl('desktop', 'v1.0.0', 'SHA256SUMS.txt') },
      { name: 'MusicFree-1.0.0-darwin-x64.dmg', size: 5, browser_download_url: 'https://evil.example/x.dmg' },
    ],
  };
  const r = releaseFromGitHub('desktop', raw);
  assert.deepEqual(r?.files.map(f => f.name), [dmg]);
  assert.equal(r?.files[0].url, null);
  assert.equal(r?.files[0].sha256, 'b'.repeat(64));
  assert.equal(releaseFromGitHub('desktop', { ...raw, html_url: 'https://github.com/evil/x/releases/tag/v1.0.0' }), null);
  // 旧版附件名（如 0.6.2 的 app-arm64-v8a-release.apk）一个都识别不了时返回 null，页面落到「去 Releases」
  const old = {
    tag_name: 'v0.6.2', html_url: releasePageUrl('android', 'v0.6.2'),
    assets: [{ name: 'app-arm64-v8a-release.apk', size: 5, browser_download_url: githubAssetUrl('android', 'v0.6.2', 'app-arm64-v8a-release.apk') }],
  };
  assert.equal(releaseFromGitHub('android', old), null);
});

function fakeFetch(routes: Record<string, unknown>) {
  const calls: string[] = [];
  const fetcher = async (url: string) => {
    calls.push(url);
    if (!(url in routes)) {
      throw new Error('network');
    }
    const body = routes[url];
    return { ok: body !== 404, json: async () => body };
  };
  return { fetcher, calls };
}

test('loadProduct：R2 → GitHub → none 逐级兜底', async () => {
  const r2 = 'https://dl.test/android/latest.json';
  const gh = 'https://api.github.com/repos/maotoumao/MusicFree/releases/latest';
  const r2Android = { ...ANDROID, files: ANDROID.files.map(f => ({ ...f, url: r2AssetUrl('android', 'v1.0.0', f.name, 'https://dl.test') })) };
  const good = { schema: 1, product: 'android', stable: r2Android, prerelease: null };
  const apk = 'MusicFree-v1.0.0-arm64-v8a.apk';
  const ghRelease = {
    tag_name: 'v1.0.0', html_url: releasePageUrl('android', 'v1.0.0'),
    assets: [{ name: apk, size: 3, browser_download_url: githubAssetUrl('android', 'v1.0.0', apk) }],
  };

  let f = fakeFetch({ [r2]: good });
  assert.equal((await loadProduct('android', { fetcher: f.fetcher, dlBase: 'https://dl.test' })).source, 'r2');
  assert.deepEqual(f.calls, [r2]);

  f = fakeFetch({ [gh]: ghRelease });
  const viaGh = await loadProduct('android', { fetcher: f.fetcher, dlBase: 'https://dl.test' });
  assert.equal(viaGh.source, 'github');
  assert.equal(viaGh.stable?.version, '1.0.0');

  f = fakeFetch({ [r2]: { schema: 99 }, [gh]: ghRelease });
  assert.equal((await loadProduct('android', { fetcher: f.fetcher, dlBase: 'https://dl.test' })).source, 'github');

  f = fakeFetch({ [r2]: 404, [gh]: 404 });
  assert.deepEqual(await loadProduct('android', { fetcher: f.fetcher, dlBase: 'https://dl.test' }), {
    source: 'none', stable: null, prerelease: null,
  });
});

test('loadProduct：请求不返回时按超时兜底，即使取消信号被忽略', async () => {
  const gh = 'https://api.github.com/repos/maotoumao/MusicFree/releases/latest';
  const calls: string[] = [];
  const hanging = async (url: string) => {
    calls.push(url);
    return new Promise<never>(() => {});
  };
  const started = Date.now();
  const result = await loadProduct('android', { fetcher: hanging, dlBase: 'https://dl.test', r2TimeoutMs: 20, githubTimeoutMs: 20 });
  assert.equal(result.source, 'none');
  assert.deepEqual(calls, ['https://dl.test/android/latest.json', gh]);
  assert.ok(Date.now() - started < 1000);
});
