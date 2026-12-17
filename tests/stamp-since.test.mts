// 版本徽章：发版后把某一端的「待发布」换成版本号。
// 运行：npm test（即 node --test 'tests/*.test.mts'）
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { lintSince, listSourceFiles, stampDocs, stampSince } from '../scripts/stamp-since.mjs';

test('只换指定一端的 next，另一端和已有版本号不动', () => {
  const md = [
    '#### 响度与峰值 <Since android="next" desktop="next" /> {#loudness-peak}',
    "| `maxAge` | <Since desktop='next' /> |",
    '#### 结构化歌词 <Since android="1.0.1" desktop="1.0.1" />',
  ].join('\n');
  const { text, count } = stampSince(md, 'android', '1.0.2');
  assert.equal(count, 1);
  assert.equal(
    text,
    [
      '#### 响度与峰值 <Since android="1.0.2" desktop="next" /> {#loudness-peak}',
      "| `maxAge` | <Since desktop='next' /> |",
      '#### 结构化歌词 <Since android="1.0.1" desktop="1.0.1" />',
    ].join('\n'),
  );
  assert.equal(stampSince(text, 'desktop', '1.0.3').count, 2);
});

test('代码块、引用块里的代码块、行内代码里的示例不动，相似的标签和属性不动', () => {
  const untouched = [
    '写法：`<Since android="next" />`',
    '多反引号：`` a ` <Since android="next" /> ``',
    '```md',
    '### foo <Since android="next" />',
    '```',
    '> ```md',
    '> <Since android="next" />',
    '> ```',
    '<Badge android="next" />',
    '<Since-test android="next" />',
    '<Since data-android="next" />',
  ];
  const md = [...untouched, '### bar <Since android="next" /> 后面 `x` <Since android="next" />'].join('\n');
  const { text, count } = stampSince(md, 'android', '1.0.2');
  assert.equal(count, 2);
  assert.equal(text, [...untouched, '### bar <Since android="1.0.2" /> 后面 `x` <Since android="1.0.2" />'].join('\n'));
});

test('只接受正式版版本号和已知平台', () => {
  assert.throws(() => stampSince('', 'android', '1.0.2-beta.1'));
  assert.throws(() => stampSince('', 'android', 'v1.0.2'));
  assert.throws(() => stampSince('', 'android', '1.0.2; rm -rf /'));
  assert.throws(() => stampSince('', 'ios', '1.0.2'));
});

test('改简体和英文源文件，跳过生成的繁体页面与配置目录，记录已处理的版本', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'stamp-since-'));
  const write = (rel: string, text: string) => {
    fs.mkdirSync(path.dirname(path.join(dir, rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, rel), text);
  };
  const read = (rel: string) => fs.readFileSync(path.join(dir, rel), 'utf8');
  const tag = '### x <Since android="next" />\n';
  try {
    write('plugin/protocol.md', tag);
    write('en/plugin/protocol.md', tag);
    write('zh-TW/plugin/protocol.md', tag);
    write('.vitepress/x.md', tag);
    write('plugin/other.md', '没有徽章\n');
    const first = stampDocs(dir, 'android', '1.0.2');
    assert.equal(first.skipped, null);
    assert.deepEqual(first.changed.map(c => c.file).sort(), ['en/plugin/protocol.md', 'plugin/protocol.md']);
    assert.equal(read('zh-TW/plugin/protocol.md'), tag);
    assert.equal(read('plugin/protocol.md'), '### x <Since android="1.0.2" />\n');
    assert.deepEqual(JSON.parse(read('.vitepress/theme/since/released.json')), { android: '1.0.2' });

    // 发版后又加了新的 next：同一版本重跑、补发旧版本都不能把它标成旧版本号
    write('plugin/protocol.md', tag);
    assert.ok(stampDocs(dir, 'android', '1.0.2').skipped);
    assert.ok(stampDocs(dir, 'android', '1.0.1').skipped);
    assert.equal(read('plugin/protocol.md'), tag);
    // 另一端不受影响；更新的版本照常替换
    assert.equal(stampDocs(dir, 'desktop', '1.0.0').skipped, null);
    assert.deepEqual(stampDocs(dir, 'android', '1.0.10').changed.map(c => c.file), ['plugin/protocol.md']);
    assert.deepEqual(JSON.parse(read('.vitepress/theme/since/released.json')), { android: '1.0.10', desktop: '1.0.0' });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('写法检查能发现替换脚本认不出的徽章', () => {
  assert.deepEqual(lintSince('# a <Since android="next" desktop="1.0.1" />\n`<Since x="y" />`'), []);
  assert.equal(lintSince('<Since android="Next" />').length, 1);
  assert.equal(lintSince('<Since android="v1.0.2" />').length, 1);
  assert.equal(lintSince('<Since ios="next" />').length, 1);
  assert.equal(lintSince('<Since android="next">').length, 1);
  assert.equal(lintSince('<Since\n  android="next" />').length, 1);
  assert.equal(lintSince('<Since android="1.0.1" desktop=next />').length, 1);
  assert.equal(lintSince(`<Since android="1.0.1" :desktop="'next'" />`).length, 1);
});

test('文档里的徽章都按规定写', () => {
  const docsDir = fileURLToPath(new URL('../docs/', import.meta.url));
  const problems = listSourceFiles(docsDir).flatMap(rel =>
    lintSince(fs.readFileSync(path.join(docsDir, rel), 'utf8')).map(p => `${rel} ${p}`),
  );
  assert.deepEqual(problems, []);
});
