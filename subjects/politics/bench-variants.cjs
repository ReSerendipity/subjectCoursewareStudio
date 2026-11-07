/* 变体同台对比：交替测量三个后处理质量档的中位帧时间，并出同机位截图。 */
const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
const path = require('node:path'), { pathToFileURL } = require('node:url');
const NAMES = (process.argv[3] || 'orig,scaled').split(',');
const REPS = +(process.argv[2] || 4);
  const pairs = [];
const measure = () => new Promise(res => {
  const t = []; let last = performance.now(), n = 0;
  const step = now => { t.push(now - last); last = now; if (++n < 121) requestAnimationFrame(step); else { t.sort((a, b) => a - b); res(+t[Math.floor(t.length / 2)].toFixed(1)); } };
  requestAnimationFrame(step);
});
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const runs = { orig: [], half: [], light: [] };
  for (let rep = 0; rep < REPS; rep++) {
    for (const name of NAMES) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
      await page.goto(pathToFileURL(path.join(__dirname, 'variants', name + '.html')).href);
      await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
      await page.waitForTimeout(2200);
      runs[name].push(await page.evaluate(`(${measure.toString()})()`));
      if (rep === 0) {
        await page.screenshot({ path: path.join(__dirname, 'evidence', `variant-${name}-overview.png`) });
        await page.locator('#steps [data-stage="6"]').click(); await page.waitForTimeout(2200);
        await page.screenshot({ path: path.join(__dirname, 'evidence', `variant-${name}-stage6.png`) });
      }
      await page.close();
    }
    if (runs.orig && runs.scaled) pairs.push(+(runs.scaled.slice(-1)[0] - runs.orig.slice(-1)[0]).toFixed(1));
    console.log(`rep ${rep + 1}: ` + NAMES.map(n => `${n}=${runs[n].slice(-1)[0]}ms`).join('  ') + (pairs.length ? `  配对Δ=${pairs.slice(-1)[0]}` : ''));
  }
  console.log('配对差值(scaled-orig) 各轮: [' + pairs.join(', ') + ']  中位 ' + pairs.slice().sort((a,b)=>a-b)[Math.floor(pairs.length/2)]);
  const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
  const base = med(runs.orig);
  console.log(JSON.stringify(NAMES.map(n => ({ variant: n, medianMs: med(runs[n]), runs: runs[n], vsOrig: +(med(runs[n]) - base).toFixed(1), fps: +(1000 / med(runs[n])).toFixed(0) })), null, 1));
  require('node:fs').writeFileSync(path.join(__dirname, 'evidence', 'performance-post-variants.json'), JSON.stringify({ method: '同会话交替 4 轮，1440×1080，120 帧中位', runs, medians: Object.fromEntries(NAMES.map(n => [n, med(runs[n])])) }, null, 2));
  await browser.close();
})().catch(e => { console.error(e); process.exitCode = 1; });
