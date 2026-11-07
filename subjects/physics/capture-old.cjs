const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
const path = require('node:path'), url = require('node:url');
const file = path.resolve(__dirname, '../../交付/高中物理.html'), tag = 'before';
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
    page.on('pageerror', e => console.log('PAGEERROR', e.message));
    page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 500)); });
    await page.goto(url.pathToFileURL(file).href);
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
    await page.waitForTimeout(1800);
    const out = path.join(__dirname, 'evidence');
    await page.screenshot({ path: path.join(out, tag + '-overview.png') });
    const stages = await page.locator('#steps button').count();
    for (const i of [Math.min(3, stages - 1), Math.min(5, stages - 1), stages - 1]) {
      await page.locator('#steps [data-stage="' + i + '"]').click();
      await page.waitForTimeout(1600);
      await page.screenshot({ path: path.join(out, tag + '-stage-' + i + '.png') });
    }
    console.log('OLD stages', stages);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
