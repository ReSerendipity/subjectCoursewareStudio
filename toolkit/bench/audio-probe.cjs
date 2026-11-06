/* 音效探针：功能契约里那 7 条断言不测声音，所以"画面绿、按钮在、其实一点声音没有"是查不出来的。
   这里不靠听——给 AudioContext 打桩，数真实的 oscillator.start 次数与触发时刻的 ctx.state，
   再把控件/段落/播放/重置逐个走一遍。用法：node audio-probe.cjs <产物路径> [产物路径2 …] */
const { chromium } = require('./build/node_modules/playwright');
const path = require('node:path'), { pathToFileURL } = require('node:url');

const INIT = () => {
  const L = { ctxCreated: 0, oscStarted: 0, states: [], peaks: [], durs: [], freqs: [] };
  window.__audioLog = L;
  const Orig = window.AudioContext || window.webkitAudioContext;
  if (!Orig) { L.noAudioApi = true; return; }
  /* 不只数"有没有发声"，还要量"响到什么程度"：把 app 真正排程的峰值/时长/频率抓下来，
     「提示音加固了」才是可核对的数字，而不是形容词。
     app.js 里只有 beep() 会调 gain.setValueAtTime，所以 peaks 就是提示音的峰值序列。 */
  function Wrapped() {
    const c = new Orig();
    L.ctxCreated++;
    const os = c.createOscillator.bind(c);
    c.createOscillator = function () {
      const o = os();
      const st = o.start.bind(o), sp = o.stop.bind(o);
      let t0 = 0;
      o.start = function (when) { t0 = when == null ? c.currentTime : when; L.oscStarted++; L.states.push(c.state); return st.apply(o, arguments); };
      o.stop = function (when) { if (when != null && t0) L.durs.push(+(when - t0).toFixed(3)); L.freqs.push(+o.frequency.value); return sp.apply(o, arguments); };
      return o;
    };
    const og = c.createGain.bind(c);
    c.createGain = function () {
      const g = og(), sv = g.gain.setValueAtTime.bind(g.gain);
      g.gain.setValueAtTime = function (v, t) { L.peaks.push(+v); return sv(v, t); };
      return g;
    };
    return c;
  }
  Wrapped.prototype = Orig.prototype;
  window.AudioContext = Wrapped;
  window.webkitAudioContext = Wrapped;
};

async function probe(browser, file) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await page.addInitScript(INIT);
  const msgs = [];
  page.on('console', m => { if (m.type() === 'error') msgs.push('' + m.text()); });
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await page.waitForTimeout(1200);
  const before = await page.evaluate(() => ({ ...window.__audioLog, pressed: document.getElementById('sound').getAttribute('aria-pressed'), label: document.getElementById('sound').getAttribute('aria-label') }));
  const steps = [];
  const snap = async (what) => {
    const s = await page.evaluate(() => ({ n: window.__audioLog.oscStarted, states: window.__audioLog.states.slice(-1)[0] || null }));
    steps.push({ 动作: what, 累计发声: s.n, 触发时ctx: s.states });
  };
  await page.click('#sound'); await snap('点「音效」开启');
  await page.locator('#steps [data-stage="1"]').click(); await page.waitForTimeout(400); await snap('切到第 2 段');
  await page.locator('#steps [data-stage="3"]').click(); await page.waitForTimeout(400); await snap('切到第 4 段');
  await page.click('#run'); await page.waitForTimeout(700); await snap('点「开始联动演示」');
  await page.click('#reset'); await page.waitForTimeout(400); await snap('点「重置」');
  const after = await page.evaluate(() => ({
    pressed: document.getElementById('sound').getAttribute('aria-pressed'),
    osc: window.__audioLog.oscStarted, ctx: window.__audioLog.ctxCreated,
    states: [...new Set(window.__audioLog.states)],
    peaks: window.__audioLog.peaks, durs: window.__audioLog.durs, freqs: window.__audioLog.freqs,
    toast: document.getElementById('toast').textContent
  }));
  const db = v => v > 0 ? +(20 * Math.log10(v)).toFixed(1) : null;
  const peak = after.peaks.length ? Math.max(...after.peaks) : null;
  await page.close();
  return { file: path.basename(file), 默认: before, 逐动作: steps,
    结束: { pressed: after.pressed, 发声次数: after.osc, 上下文数: after.ctx, ctx状态: after.states,
      峰值: peak, 峰值dBFS: db(peak), 时长s: after.durs, 频率Hz: after.freqs, toast: after.toast },
    页面错误: msgs };
}

(async () => {
  /* 默认按真实用户条件跑（不禁用自动播放策略）——放宽策略只会把"代码根本没发声"
     和"被浏览器策略拦下"两件事混成一个结论。要分开看，另跑一遍带 AUTOPLAY=1。 */
  const args = ['--disable-background-timer-throttling'];
  if (process.env.AUTOPLAY === '1') args.push('--autoplay-policy=no-user-gesture-required');
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args });
  for (const f of process.argv.slice(2)) {
    const r = await probe(browser, path.resolve(f));
    console.log(JSON.stringify(r));
  }
  await browser.close();
})().catch(e => { console.error('探针失败：' + (e.message || e)); process.exit(1); });
