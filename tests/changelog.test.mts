// 更新日志：解析两端 changelog 的格式、条目渲染与转义、按语言展开、默认展开哪些版本。
// 运行：npm test（即 node --test 'tests/*.test.mts'）
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { toTraditional } from '../docs/.vitepress/i18n/zh-tw.mjs';
import { parseChangelog, renderInline, renderReleases, splitReleases } from '../docs/.vitepress/theme/changelog/parse.ts';

const ISSUES = 'https://github.com/maotoumao/MusicFree/issues';

// 安卓版格式：版本号带方括号
const ANDROID = `# 更新日志

本项目所有值得注意的变更都记录在此文件。

- 这一行在版本节之前，不算条目

## [Unreleased]

### 新增

- 新增音效设置（仅 Android）
- 支持 10 段均衡器

### 开发者

- 发版流程调整

### Added

- Sound effect settings (Android only)
- 10-band EQ

### Developers

- Release flow changes

## [1.0.1] - 2026-12-06

### 修复

- 修复 WebDAV 连接失败的问题（#731）

### Fixed

- WebDAV connection failures (#731)

## [1.0.0] - 2026-12-02

### 新增

- 只有中文说明的版本
`;

// 桌面版格式：版本号不带方括号，预发布版本带后缀，标题是 Unreleased
const DESKTOP = `# Changelog

## Unreleased

### 变更

- 调整了托盘图标

### Changed

- Tray icon

## 1.0.1 - 2026-12-06

### 修复

- 修复了一个问题

## 1.0.0-beta.4 - 2026-03-23 · 预发布 Pre-release

### 修复

- beta 里的修复

## 1.0.0 - 2026-12-02

### 新增

- 正式版
`;

test('解析安卓版格式：版本行、日期、中英小节、开发者小节', () => {
  const releases = parseChangelog(ANDROID);
  assert.deepEqual(
    releases.map(r => [r.version, r.unreleased, r.prerelease, r.date]),
    [
      ['unreleased', true, false, null],
      ['1.0.1', false, false, '2026-12-06'],
      ['1.0.0', false, false, '2026-12-02'],
    ],
  );
  const [unreleased] = releases;
  assert.deepEqual(unreleased.zh.map(s => [s.kind, s.label, s.entries.length]), [
    ['added', '新增', 2],
    ['developers', '开发者', 1],
  ]);
  assert.deepEqual(unreleased.en.map(s => [s.kind, s.label]), [
    ['added', 'Added'],
    ['developers', 'Developers'],
  ]);
  assert.equal(releases[2].en.length, 0);
});

test('解析桌面版格式：无方括号、预发布后缀、Unreleased', () => {
  const releases = parseChangelog(DESKTOP);
  assert.deepEqual(
    releases.map(r => [r.version, r.unreleased, r.prerelease, r.date]),
    [
      ['unreleased', true, false, null],
      ['1.0.1', false, false, '2026-12-06'],
      ['1.0.0-beta.4', false, true, '2026-03-23'],
      ['1.0.0', false, false, '2026-12-02'],
    ],
  );
});

test('续行并进上一条，空小节和空版本不保留', () => {
  const releases = parseChangelog(`## 1.0.0 - 2026-01-01

### 新增

- 第一行
  接着写的第二行
- 另一条

### 修复

## [Unreleased]
`);
  assert.equal(releases.length, 1);
  assert.deepEqual(releases[0].zh.map(s => s.entries), [['第一行 接着写的第二行', '另一条']]);
});

test('条目渲染：行内代码、加粗、链接、裸 issue 号', () => {
  assert.equal(
    renderInline('支持 `musicfree://install` 链接，**开始频率**有限制（#740、#751）', ISSUES),
    '支持 <code>musicfree://install</code> 链接，<strong>开始频率</strong>有限制（' +
      `<a class="cl-ref" href="${ISSUES}/740" target="_blank" rel="noopener">#740</a>、` +
      `<a class="cl-ref" href="${ISSUES}/751" target="_blank" rel="noopener">#751</a>）`,
  );
  assert.equal(
    renderInline('由 [@dyfllll](https://github.com/dyfllll) 贡献（[#757](https://github.com/maotoumao/MusicFree/issues/757)）', ISSUES),
    '由 <a class="cl-ref" href="https://github.com/dyfllll" target="_blank" rel="noopener">@dyfllll</a> 贡献（' +
      '<a class="cl-ref" href="https://github.com/maotoumao/MusicFree/issues/757" target="_blank" rel="noopener">#757</a>）',
  );
  assert.equal(
    renderInline('[文档](https://example.com/a?x=1&y=2)', ISSUES),
    '<a href="https://example.com/a?x=1&amp;y=2" target="_blank" rel="noopener">文档</a>',
  );
});

test('条目渲染：HTML 与危险链接一律当文字', () => {
  assert.equal(
    renderInline('<img src=x onerror=alert(1)> 和 `<b>`', ISSUES),
    '&lt;img src=x onerror=alert(1)&gt; 和 <code>&lt;b&gt;</code>',
  );
  assert.equal(renderInline('[点我](javascript:alert(1))', ISSUES), '[点我](javascript:alert(1))');
  assert.equal(renderInline('[x](https://a.com/"onmouseover="y)', ISSUES).includes('"onmouseover'), false);
  // 代码里的 # 号与 Vue 插值符号不被处理
  assert.equal(renderInline('`#123` {{ x }}', ISSUES), '<code>#123</code> {{ x }}');
});

test('按语言展开：英文缺失时回退中文并标记，繁体页转换文字但不动链接', () => {
  const releases = parseChangelog(ANDROID);
  const en = renderReleases(releases, { lang: 'en', issueBase: ISSUES });
  assert.equal(en[0].fallback, false);
  assert.equal(en[0].sections[0].label, 'Added');
  assert.equal(en[2].fallback, true);
  assert.equal(en[2].sections[0].label, '新增');

  const zhTW = renderReleases(releases, { lang: 'zh', issueBase: ISSUES, convert: toTraditional });
  assert.equal(zhTW[0].sections[0].entries[0], '新增音效設定（僅 Android）');
  assert.ok(zhTW[1].sections[0].entries[0].includes(`href="${ISSUES}/731"`));
  assert.equal(zhTW[1].sections[0].label, '修復');
});

test('默认展开：开发中 + 最新正式版及比它新的预发布版，其余折叠', () => {
  const mk = (version: string, unreleased = false) => ({ version, unreleased, prerelease: version.includes('-') });
  const names = (r: { shown: { version: string }[]; folded: { version: string }[] }) => [
    r.shown.map(x => x.version),
    r.folded.map(x => x.version),
  ];
  assert.deepEqual(names(splitReleases([mk('u', true), mk('1.0.1'), mk('1.0.0')])), [['u', '1.0.1'], ['1.0.0']]);
  assert.deepEqual(names(splitReleases([mk('1.0.2-beta.1'), mk('1.0.1'), mk('1.0.0')])), [['1.0.2-beta.1', '1.0.1'], ['1.0.0']]);
  assert.deepEqual(names(splitReleases([mk('u', true), mk('1.0.0-beta.2'), mk('1.0.0-beta.1')])), [['u', '1.0.0-beta.2'], ['1.0.0-beta.1']]);
  assert.deepEqual(names(splitReleases([mk('u', true)])), [['u'], []]);
});

test('真实格式：两端 changelog 的版本行都能识别', () => {
  for (const head of ['## [1.0.1] - 2026-12-06', '## 1.0.1 - 2026-12-06', '## 1.0.0-beta.4 - 2026-03-23 · 预发布 Pre-release', '## 0.0.8 - 2025-10-26']) {
    const releases = parseChangelog(`${head}\n\n### 修复\n\n- x\n`);
    assert.equal(releases.length, 1, head);
  }
});
