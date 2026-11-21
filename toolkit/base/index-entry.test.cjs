'use strict';
// index.html 入口页的静态契约：11 张卡、链接可达、筛选控件齐全、零外部请求。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const HTML = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

test('index.html: 11 张课件卡，href 指向真实文件', () => {
  const hrefs = [...HTML.matchAll(/<a class="card" href="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(hrefs.length, 11);
  for (const href of hrefs) {
    assert.ok(fs.existsSync(path.join(ROOT, href)), '课件不存在: ' + href);
  }
});

test('index.html: 10 个学科，筛选控件与空态就位', () => {
  const subjects = [...HTML.matchAll(/<span class="chip">([^<]+)<\/span>/g)].map((m) => m[1]);
  assert.equal(new Set(subjects).size, 10);
  for (const id of ['q', 'chips', 'count', 'empty']) {
    assert.match(HTML, new RegExp('id="' + id + '"'), '缺少 #' + id);
  }
  assert.match(HTML, /按 \/ 聚焦/, '搜索框应提示 / 快捷键');
});

test('index.html: 零外部请求（无 http(s) 资源、无 src 外链）', () => {
  assert.equal(/https?:\/\//.test(HTML), false, '入口页不应引用任何 http(s) 资源');
  assert.equal(/<script[^>]+src=/.test(HTML), false, '入口页脚本必须内联');
});
