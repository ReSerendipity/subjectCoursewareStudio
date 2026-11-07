/* 拆分成本：同一会话内交替测「带后处理 / 无后处理」的中位帧时间。只读。 */
const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
const path = require('node:path'), { pathToFileURL } = require('node:url');
const ROOT = path.resolve(__dirname, '../..');
const TARGETS = (process.argv[2] || '课件/高中-政治-社会再生产.html,化学样板/高中化学.html').split(',');
const REPS = +(process.argv[3] || 3);
const measure = () => new Promise(res => {
  const t = []; let last = performance.now(), n = 0;
  const step = now => { t.push(now - last); last = now; if (++n < 91) requestAnimationFrame(step); else { t.sort((a, b) => a - b); res(+t[Math.floor(t.length / 2)].toFixed(1)); } };
  requestAnimationFrame(step);
});
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  for (const rel of TARGETS) {
    const res = { post: [], nopost: [], nopostNoShadow: [] };
    for (let rep = 0; rep < REPS; rep++) {
      for (const mode of ['post', 'nopost', 'nopostNoShadow']) {
        const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
        if (mode !== 'post') await page.addInitScript(() => { Object.defineProperty(window, 'createPost', { configurable: true, get() { return (r, s, c) => ({ render() { r.render(s, c); }, resize() { } }); }, set() { } }); });
        await page.goto(pathToFileURL(path.join(ROOT, rel)).href);
        await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
        if (mode === 'nopostNoShadow') await page.evaluate(() => { lessonApp.renderer.shadowMap.enabled = false; lessonApp.scene.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.needsUpdate = true); }); });
        await page.waitForTimeout(2000);
        res[mode].push(await page.evaluate(`(${measure.toString()})()`));
        await page.close();
      }
    }
    const med = a => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)];
    const p = med(res.post), n = med(res.nopost), ns = med(res.nopostNoShadow);
    console.log(`${rel}\n  带后处理 ${p}ms | 无后处理 ${n}ms（后处理占 ${(p - n).toFixed(1)}ms / ${((p - n) / p * 100).toFixed(0)}%）| 无后处理+无关阴影 ${ns}ms（阴影再占 ${(n - ns).toFixed(1)}ms）\n  各轮 post=[${res.post}] nopost=[${res.nopost}]`);
  }
  await browser.close();
})().catch(e => { console.error(e); process.exitCode = 1; });
