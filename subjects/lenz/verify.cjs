/* 楞次定律功能契约：任一 context 的外部请求/错误、缺失控件、零移动端读数都硬失败。 */
const { chromium } = require('../../toolkit/base/node_modules/playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'subject-spec.json'), 'utf8'));
const lesson = require(path.join(__dirname, 'lesson-data.cjs'));
const repo = path.resolve(__dirname, '../..');
const file = path.resolve(repo, SPEC.deliverable);
const out = path.join(__dirname, 'evidence');
const baseline = JSON.parse(fs.readFileSync(path.join(__dirname, 'baseline.json'), 'utf8'));
let browser = null;

function checkBaseline() {
  for (const ent of baseline.entries) {
    const p = path.join(repo, ent.file);
    const sha = crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
    assert.equal(sha, ent.sha256, '只读基线被改动：' + ent.file);
  }
  return baseline.entries.length;
}
function watch(page, bag) {
  page.on('request', r => { if (/^https?:/i.test(r.url())) bag.external.push(r.url()); });
  page.on('pageerror', e => bag.errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') bag.errors.push('console: ' + m.text()); });
}
async function ready(page) {
  await page.goto(pathToFileURL(file).href, { timeout: 90000 });
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
}

(async () => {
  assert.ok(fs.existsSync(file), '产物尚未构建：' + file);
  fs.mkdirSync(out, { recursive: true });
  const failedPath = path.join(out, 'functional-verification.failed.json');
  if (fs.existsSync(failedPath)) fs.rmSync(failedPath);
  const baselineBefore = checkBaseline();
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const desktop = { external: [], errors: [] };
  const context = await browser.newContext({ viewport: { width: 1440, height: 1080 }, offline: true });
  const page = await context.newPage();
  watch(page, desktop);
  await ready(page);
  assert.equal(await page.locator('h1').innerText(), lesson.title);
  assert.equal(await page.locator('#steps [data-stage]').count(), lesson.stages.length);

  let controlPairs = 0;
  const controlKeys = new Set();
  for (let i = 0; i < lesson.stages.length; i++) {
    await page.locator(`#steps [data-stage="${i}"]`).click();
    assert.equal(await page.evaluate(() => window.lessonApp.state.stage), i);
    assert.ok((await page.locator('#stage-title').innerText()).trim().length > 3);
    for (const key of lesson.stages[i].controls || []) {
      const input = page.locator('#control-' + key);
      assert.equal(await input.count(), 1, `第 ${i + 1} 段缺控件 ${key}`);
      for (const resetKey of lesson.stages[i].controls || []) {
        const resetInput = page.locator('#control-' + resetKey);
        await resetInput.evaluate((el, v) => { el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true })); }, lesson.controls[resetKey].value);
      }
      await page.waitForTimeout(100);
      const before = await page.locator('#metrics').innerText();
      const range = await input.evaluate(el => ({ min: +el.min, max: +el.max, value: +el.value }));
      const target = range.value === range.min ? range.max : range.min;
      await input.evaluate((el, v) => { el.value = String(v); el.dispatchEvent(new Event('input', { bubbles: true })); }, target);
      await page.waitForTimeout(180);
      assert.notEqual(await page.locator('#metrics').innerText(), before, `控件 ${key} 在第 ${i + 1} 段没有改变读数`);
      controlPairs++;
      controlKeys.add(key);
    }
  }
  assert.deepEqual([...controlKeys].sort(), Object.keys(lesson.controls).sort(), '有控件未在任何声明段真实驱动');

  const labelCounts = [];
  for (let i = 0; i < lesson.stages.length; i++) {
    await page.locator(`#steps [data-stage="${i}"]`).click();
    await page.waitForTimeout(1600);
    const count = await page.evaluate(() => [...document.querySelectorAll('.scene-label')].filter(e => !e.hidden && getComputedStyle(e).display !== 'none').length);
    assert.ok(count >= 1 && count <= 10, `第 ${i + 1} 段可见标签 ${count} 个`);
    labelCounts.push(count);
  }

  const p0 = await page.evaluate(() => window.lessonApp.state.playing);
  await page.locator('#run').click();
  await page.waitForTimeout(250);
  assert.notEqual(await page.evaluate(() => window.lessonApp.state.playing), p0);
  const clock = await page.evaluate(() => new Promise(resolve => {
    const a = window.lessonApp.state.elapsed;
    setTimeout(() => resolve([a, window.lessonApp.state.elapsed, window.lessonApp.state.playing]), 650);
  }));
  if (clock[2]) assert.ok(clock[1] > clock[0], '播放时仿真时钟未推进');
  else assert.equal(clock[1], clock[0], '暂停时仿真时钟仍推进');
  await page.evaluate(keys => {
    for (const key of keys) {
      const el = document.getElementById('control-' + key);
      if (el) { el.value = String(+el.min + (+el.max - +el.min) * .17); el.dispatchEvent(new Event('input', { bubbles: true })); }
    }
  }, Object.keys(lesson.controls));
  await page.locator('#reset').click();
  await page.waitForTimeout(350);
  const restored = await page.evaluate(keys => keys.every(k => window.lessonApp.state.values[k] === window.LESSON.controls[k].value), Object.keys(lesson.controls));
  assert.ok(restored, 'reset 未恢复全部控件初值');
  assert.equal(await page.evaluate(() => window.lessonApp.state.elapsed), 0);
  await context.close();

  const mobile = { external: [], errors: [] };
  const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, offline: true });
  const mp = await mob.newPage();
  watch(mp, mobile);
  await ready(mp);
  await mp.waitForTimeout(2500);
  const scroll = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(scroll <= 1, '移动端横向溢出 ' + scroll + 'px');
  const metricCount = await mp.locator('.metric').count();
  assert.ok(metricCount >= 2, '移动端没有足够读数');
  const readable = await mp.evaluate(() => [...document.querySelectorAll('.metric')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; }));
  assert.ok(readable, '移动端读数条滑出视口');
  await mp.screenshot({ path: path.join(out, 'verified-mobile.png') });
  await mob.close();

  const audioBag = { external: [], errors: [] };
  const actx = await browser.newContext({ viewport: { width: 1280, height: 800 }, offline: true });
  const ap = await actx.newPage();
  watch(ap, audioBag);
  await ap.addInitScript(() => {
    const L = { osc: 0, ctx: 0, states: [] };
    window.__audio = L;
    const Orig = window.AudioContext || window.webkitAudioContext;
    if (!Orig) { L.noApi = true; return; }
    function Wrapped() {
      const c = new Orig(); L.ctx++;
      const os = c.createOscillator.bind(c);
      c.createOscillator = function () {
        const o = os(), st = o.start.bind(o);
        o.start = function () { L.osc++; L.states.push(c.state); return st.apply(o, arguments); };
        return o;
      };
      return c;
    }
    Wrapped.prototype = Orig.prototype;
    window.AudioContext = Wrapped; window.webkitAudioContext = Wrapped;
  });
  await ready(ap);
  assert.equal(await ap.evaluate(() => !!window.__audio && !window.__audio.noApi), true);
  assert.equal(await ap.getAttribute('#sound', 'aria-pressed'), 'false');
  assert.equal(await ap.evaluate(() => window.__audio.osc), 0);
  await ap.click('#sound');
  await ap.locator('#steps [data-stage="2"]').click();
  await ap.waitForTimeout(350);
  await ap.click('#run');
  await ap.waitForTimeout(450);
  await ap.click('#reset');
  await ap.waitForTimeout(350);
  const snd = await ap.evaluate(() => ({ osc: window.__audio.osc, ctx: window.__audio.ctx, states: window.__audio.states }));
  assert.ok(snd.osc >= 4, '开启音效后真实发声次数不足：' + snd.osc);
  assert.ok(snd.states.length === snd.osc && snd.states.every(s => s === 'running'), '有发声发生在非 running 状态');
  await actx.close();

  const baselineAfter = checkBaseline();
  const bags = [desktop, mobile, audioBag];
  const external = bags.flatMap(b => b.external);
  const errors = bags.flatMap(b => b.errors);
  assert.deepEqual(external, [], '任一上下文出现外部请求');
  assert.deepEqual(errors, [], '任一上下文出现控制台/页面错误');
  const buf = fs.readFileSync(file);
  const result = {
    offline: true,
    file: SPEC.deliverable,
    bytes: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'),
    externalRequests: external.length,
    externalByContext: { desktop: desktop.external.length, mobile: mobile.external.length, audio: audioBag.external.length },
    errors,
    stages: lesson.stages.length,
    labelCountsPerStage: labelCounts,
    controlsChecked: controlPairs,
    controlKeysChecked: [...controlKeys].sort(),
    mobile: { noSideScroll: scroll <= 1, metricCount, metricsInsideViewport: readable },
    playback: { toggles: true, advancedWhilePlaying: clock[2] ? clock[1] > clock[0] : null, frozenWhilePaused: clock[2] ? null : clock[1] === clock[0] },
    resetRestoresControls: restored,
    audio: { osc: snd.osc, ctxCreated: snd.ctx, allRunning: true },
    baseline: { before: baselineBefore, after: baselineAfter, unchanged: true },
    functionalContract: '8/8',
    visualAcceptance: 'pending-user-review'
  };
  fs.writeFileSync(path.join(out, 'functional-verification.json'), JSON.stringify(result, null, 2) + '\n');
  process.stdout.write(JSON.stringify(result) + '\n', () => process.exit(0));
})().catch(async e => {
  const message = e && e.stack || String(e);
  try { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'functional-verification.failed.json'), JSON.stringify({ error: message, at: new Date().toISOString() }, null, 2) + '\n'); } catch { }
  console.error('功能契约未通过：' + message);
  try { if (browser) await browser.close(); } catch { }
  process.exit(1);
});
