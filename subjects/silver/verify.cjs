/* 功能契约（最低六条）：离线 file:// 真浏览器里跑，全部计数写入 evidence。 */
const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'subject-spec.json'), 'utf8'));
const file = path.resolve(__dirname, '..', '..', SPEC.deliverable);
const out = path.join(__dirname, 'evidence');
let browser = null, audio = null;
(async () => {
  assert.ok(fs.existsSync(file), '产物尚未构建：' + file);
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const errors = [], external = [];
  const context = await browser.newContext({ viewport: { width: 1440, height: 1080 }, offline: true });
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', r => { if (/^https?:/.test(r.url())) external.push(r.url()); });
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  const n = SPEC.stages;
  // 1 标题与段数
  const lessonTitle = await page.evaluate(() => window.LESSON.title);
  assert.equal(await page.locator('h1').innerText(), lessonTitle, 'h1 必须等于 LESSON.title');
  assert.equal(await page.locator('#steps button').count(), n, '段数与按钮数不符');
  // 2 每段都能切换并出教学文字
  for (let i = 0; i < n; i++) {
    await page.locator('#steps [data-stage="' + i + '"]').click();
    assert.equal(await page.evaluate(() => lessonApp.state.stage), i, '第 ' + i + ' 段未激活');
    assert.ok((await page.locator('#stage-title').innerText()).trim().length > 3, '第 ' + i + ' 段没有教学标题');
    await page.waitForTimeout(350);
  }
  // 3 标签稀疏且锚在真实段落
  await page.locator('#steps [data-stage="0"]').click();
  const counts = [];
  for (let i = 0; i < n; i++) {
    await page.locator('#steps [data-stage="' + i + '"]').click(); await page.waitForTimeout(1500);
    counts.push(await page.evaluate(() => [...document.querySelectorAll('.scene-label')].filter(e => !e.hidden && getComputedStyle(e).display !== 'none').length));
  }
  assert.ok(counts.every(c => c >= 1 && c <= 10), '每段可见标签必须 1–10 个：' + counts.join(','));
  // 4 控件改变读数
  const ctlKeys = await page.evaluate(() => Object.keys(window.LESSON.controls));
  for (const k of ctlKeys) {
    const before = await page.evaluate(() => document.querySelector('#metrics').textContent);
    const moved = await page.evaluate(key => {
      const el = document.getElementById('control-' + key) || document.querySelector('[data-control="' + key + '"]');
      if (!el) return false;
      el.value = String(+el.max - (el.max - el.min) * .25); el.dispatchEvent(new Event('input', { bubbles: true })); return true;
    }, k);
    if (!moved) continue;
    await page.waitForTimeout(500);
    assert.notEqual(await page.evaluate(() => document.querySelector('#metrics').textContent), before, '控件 ' + k + ' 改了但读数没变');
  }
  // 5 播放/暂停真的切换，且只有播放时仿真时钟才走
  assert.equal(await page.locator('#run').count(), 1, '缺 #run 播放/暂停控件，暂停断言无法执行');
  const p0 = await page.evaluate(() => lessonApp.state.playing);
  await page.locator('#run').click();
  await page.waitForTimeout(250);
  assert.notEqual(await page.evaluate(() => lessonApp.state.playing), p0, '#run 没有切换播放状态');
  const clock = await page.evaluate(() => new Promise(r => { const a = lessonApp.state.elapsed; setTimeout(() => r([a, lessonApp.state.elapsed, lessonApp.state.playing]), 600); }));
  if (clock[2]) assert.ok(clock[1] > clock[0], '播放状态下仿真时钟没有推进');
  else assert.equal(clock[1], clock[0], '暂停状态下仿真时钟仍在前进');
  // 6 重置：改控件后 reset 必须回到声明初值并把时钟归零
  await page.evaluate(keys => {
    const el = document.getElementById('control-' + keys[0]);
    if (el) { el.value = String(+el.min + (+el.max - +el.min) * .1); el.dispatchEvent(new Event('input', { bubbles: true })); }
  }, ctlKeys);
  await page.waitForTimeout(300);
  await page.locator('#reset').click();
  await page.waitForTimeout(300);
  const restored = await page.evaluate(keys => keys.every(k => lessonApp.state.values[k] === window.LESSON.controls[k].value), ctlKeys);
  assert.ok(restored, 'reset 后控件值未回到声明初值');
  assert.equal(await page.evaluate(() => lessonApp.state.elapsed), 0, 'reset 后仿真时钟未归零');
  await page.locator('#run').click();
  // 7 移动端无横向溢出且读数可见
  const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, offline: true });
  const mp = await mob.newPage();
  const merr = []; mp.on('pageerror', e => merr.push(e.message));
  await mp.goto(pathToFileURL(file).href);
  await mp.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await mp.waitForTimeout(2500);
  const scroll = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(scroll <= 1, '移动端出现横向溢出 ' + scroll + 'px');
  const readable = await mp.evaluate(() => [...document.querySelectorAll('.metric')].every(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }));
  assert.ok(readable || (await mp.locator('.metric').count()) === 0, '移动端读数条滑出视口');
  assert.deepEqual(merr, [], '移动端加载报错');
  await mp.screenshot({ path: path.join(out, 'verified-mobile.png') });
  /* 8 音效：这是第 8 条，因为前 7 条全绿时它可以一声不响。
     用户实测反馈「一点音效都没有」——查下来声音链路本身是通的，但没有任何断言覆盖它，
     而共享 app 的提示音弱到笔记本喇叭上听不见。所以这里不测"响不响"，测"有没有真的发声"：
     给 AudioContext 打桩，数真实的 oscillator.start 与触发时刻的 ctx.state。 */
  const actx = await browser.newContext({ viewport: { width: 1280, height: 800 }, offline: true });
  const ap = await actx.newPage();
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
  await ap.goto(pathToFileURL(file).href);
  await ap.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  assert.equal(await ap.evaluate(() => !!window.__audio && !window.__audio.noApi), true, '这个浏览器没有 Web Audio API，音效断言无法执行');
  assert.equal(await ap.getAttribute('#sound', 'aria-pressed'), 'false', '音效默认必须是关（页面自己响起来不礼貌）');
  const silentBefore = await ap.evaluate(() => window.__audio.osc);
  assert.equal(silentBefore, 0, '未开音效时就已经在发声：' + silentBefore + ' 次');
  await ap.click('#sound');
  assert.equal(await ap.getAttribute('#sound', 'aria-pressed'), 'true', '点「音效」后按钮状态没变成已开启');
  await ap.locator('#steps [data-stage="2"]').click(); await ap.waitForTimeout(350);
  await ap.click('#run'); await ap.waitForTimeout(450);
  await ap.click('#reset'); await ap.waitForTimeout(350);
  const snd = await ap.evaluate(() => ({ osc: window.__audio.osc, ctx: window.__audio.ctx, states: window.__audio.states }));
  assert.ok(snd.osc >= 4, '开启音效后 开关/切段/播放/重置 应有 ≥4 次真实发声，实测 ' + snd.osc + ' 次');
  assert.ok(snd.states.length === snd.osc && snd.states.every(s => s === 'running'),
    '有发声发生在 AudioContext 非 running 状态（被浏览器自动播放策略挂起，用户听不到）：' + JSON.stringify(snd.states));
  audio = { osc: snd.osc, ctxCreated: snd.ctx, allRunning: true };
  await ap.close(); await actx.close();
  const buf = fs.readFileSync(file);
  const result = {
    offline: true, file: path.relative(path.resolve(__dirname, '..', '..'), file), bytes: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'), externalRequests: external.length, errors,
    stages: n, labelCountsPerStage: counts, controlsChecked: ctlKeys.length,
    mobile: { noSideScroll: scroll <= 1, metricsInsideViewport: readable }, functionalContract: '8/8',
    playback: { toggles: true, advancedWhilePlaying: clock[2] ? clock[1] > clock[0] : null, frozenWhilePaused: clock[2] ? null : clock[1] === clock[0] },
    resetRestoresControls: restored, audio,
    visualAcceptance: 'pending-user-review'
  };
  fs.writeFileSync(path.join(out, 'functional-verification.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result));
  await context.close(); await mob.close(); await browser.close();
})().catch(async e => {
  console.error('功能契约未通过：' + (e.message || e));
  /* 失败也要收干净：不关浏览器时 Node 会一直占着进程，看起来就像「卡住」 */
  try { await browser.close(); } catch { }
  process.exit(1);
});
