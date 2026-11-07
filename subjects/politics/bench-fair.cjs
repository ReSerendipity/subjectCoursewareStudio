/* 公平性能对照：多轮交替测量多个单文件课件，报中位数与离散度。只读。 */
const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
const path = require('node:path'), { pathToFileURL } = require('node:url');
const ROOT = path.resolve(__dirname, '../..');
const FILES = [
  ['政治-新', '课件/高中-政治-社会再生产.html'],
  ['政治-初版', '交付/高中政治.html'],
  ['化学-样板', '化学样板/高中化学.html'],
  ['语文-新', '课件/高中-语文-赤壁赋.html'],
];
const REPS = +(process.argv[2] || 5);
const measure = () => new Promise(res => {
  const t = []; let last = performance.now(), n = 0;
  const step = now => { t.push(now - last); last = now; if (++n < 91) requestAnimationFrame(step); else { t.sort((a, b) => a - b); res({ med: +t[Math.floor(t.length / 2)].toFixed(1), lo: +t[2].toFixed(1), hi: +t[t.length - 3].toFixed(1) }); } };
  requestAnimationFrame(step);
});
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const out = {};
  for (let rep = 0; rep < REPS; rep++) {
    for (const [label, rel] of FILES) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
      await page.goto(pathToFileURL(path.join(ROOT, rel)).href);
      await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
      await page.waitForTimeout(2500);
      const r = await page.evaluate(`(${measure.toString()})()`);
      (out[label] = out[label] || []).push(r.med);
      await page.close();
    }
    console.log(`rep ${rep + 1}/${REPS} done: ` + FILES.map(([l]) => `${l}=${out[l].slice(-1)[0]}ms`).join('  '));
  }
  const summary = {};
  for (const [label] of FILES) {
    const v = out[label].slice().sort((a, b) => a - b);
    summary[label] = { medianOfRuns: v[Math.floor(v.length / 2)], min: v[0], max: v[v.length - 1], spread: +(v[v.length - 1] - v[0]).toFixed(1), runs: v };
  }
  console.log(JSON.stringify(summary, null, 1));
  require('node:fs').writeFileSync(path.join(__dirname, 'evidence', 'performance-fair-repeat.json'), JSON.stringify({ method: `${REPS} 轮交替、每轮 90 帧中位、1440×1080、离线 file://、同一 Intel UHD`, summary }, null, 2));
  await browser.close();
})().catch(e => { console.error(e); process.exitCode = 1; });
