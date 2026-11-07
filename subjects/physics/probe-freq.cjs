const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 } });
    page.on('pageerror', e => console.log('PAGEERROR', e.message));
    await page.goto('http://127.0.0.1:8781/');
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 60000 });
    await page.locator('#steps [data-stage="4"]').click();
    await page.waitForTimeout(1500);
    const rpm = page.locator('[data-control="rpm"]');
    await rpm.fill('-45'); await rpm.dispatchEvent('input');
    await page.waitForTimeout(500);
    const before = await page.evaluate(() => ({ ...document.getElementById('phys-hud').dataset }));
    await page.locator('#run').click();
    for (let i = 0; i < 8; i++) {
      await page.waitForTimeout(500);
      const d = await page.evaluate(() => ({ ...document.getElementById('phys-hud').dataset, theta: document.getElementById('phys-hud').dataset.theta }));
      console.log(i * 0.5 + 0.5 + 's', JSON.stringify({ mode: d.mode, t: d.lastT, samples: d.samples, liveSamples: d.liveSamples, crossings: d.crossings, freq: d.freq, theta: d.theta, emf: d.emf }));
    }
    console.log('before', JSON.stringify(before));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
