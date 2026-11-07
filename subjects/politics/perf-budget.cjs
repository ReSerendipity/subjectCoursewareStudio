/* 性能门禁（相对口径）：政治不得比「已被验收的化学样板」在同一会话里更慢，
   且绝对值不超过集显可用下限。绝对毫秒数当门禁是不可证的——已验收的样板本身就在 36–54 ms，
   任何低于它的阈值都会被九科同时踩红，等于没有门禁。
   用法：node perf-budget.cjs [reps] ；环境变量 PERF_REF 换参照文件。 */
const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
const path = require('node:path'), fs = require('node:fs'), { pathToFileURL } = require('node:url');
const ROOT = path.resolve(__dirname, '../..');
const FILE = path.resolve(__dirname, process.env.PERF_FILE || '../../课件/高中-政治-社会再生产.html');
const REF = path.join(ROOT, process.env.PERF_REF || '化学样板/高中化学.html');
const REPS = +(process.argv[2] || 3);
const TOLERANCE = +(process.env.PERF_TOLERANCE || 1.15);   // 允许比参照慢 15%
const CEILING = +(process.env.PERF_CEILING_MS || 60);      // 集显 1440×1080 可用下限
const rafMedian = () => new Promise(res => {
  const t = []; let last = performance.now(), n = 0;
  const step = now => { t.push(now - last); last = now; if (++n < 121) requestAnimationFrame(step); else { t.sort((a, b) => a - b); res(+t[Math.floor(t.length / 2)].toFixed(1)); } };
  requestAnimationFrame(step);
});
function frozen(frames) {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
  return new Promise(res => setTimeout(() => {
    const r = lessonApp.renderer, gl = r.getContext();
    const render = window.__post ? () => window.__post.render() : () => r.render(lessonApp.scene, lessonApp.camera);
    const once = () => { render(); gl.finish(); };
    for (let i = 0; i < 6; i++) once();
    const t = [];
    for (let i = 0; i < frames; i++) { const a = performance.now(); once(); t.push(performance.now() - a); }
    t.sort((x, y) => x - y);
    res({ med: +t[t.length >> 1].toFixed(2), via: window.__post ? 'composer' : 'renderer' });
  }, 150));
}
async function one(browser, file) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await page.waitForTimeout(2200);
  const live = await page.evaluate(rafMedian);
  const fz = await page.evaluate(frozen, 40);
  await page.close();
  return { live, ...fz };
}
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const a = [], b = [];
  for (let i = 0; i < REPS; i++) { a.push(await one(browser, FILE)); b.push(await one(browser, REF)); console.log(`rep${i + 1} 政治 实况${a[i].live}/冻结${a[i].med}  化学参照 实况${b[i].live}/冻结${b[i].med}`); }
  await browser.close();
  const med = (rs, k) => +rs.map(r => r[k]).sort((x, y) => x - y)[rs.length >> 1];
  const v = { live: med(a, 'live'), frozen: med(a, 'med') }, ref = { live: med(b, 'live'), frozen: med(b, 'med') };
  const overLive = +(v.live / ref.live).toFixed(3), overFrozen = +(v.frozen / ref.frozen).toFixed(3);
  const pass = overLive <= TOLERANCE && overFrozen <= TOLERANCE && v.live <= CEILING && v.frozen <= CEILING;
  const record = {
    file: path.basename(FILE), reference: path.basename(REF), reps: REPS, politics: v, referenceValue: ref,
    ratio: { live: overLive, frozen: overFrozen }, tolerance: TOLERANCE, ceilingMs: CEILING, pass,
    note: '1440×1080、离线 file://、Intel UHD、同会话逐轮交替；实况=rAF 120 帧中位，冻结=动画停止后每帧 gl.finish() 40 帧中位。绝对值不可跨会话比较。'
  };
  fs.writeFileSync(path.join(__dirname, 'evidence', 'perf-budget.json'), JSON.stringify({ ...record, runs: { politics: a, reference: b } }, null, 2));
  console.log(JSON.stringify(record));
  if (!pass) process.exitCode = 1;
})().catch(e => { console.error(e); process.exitCode = 2; });
