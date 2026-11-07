const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
const fs = require('node:fs'), path = require('node:path');
const out = path.join(__dirname, 'evidence');
const tag = process.argv[2] || 'v1';
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
    page.on('pageerror', e => console.log('PAGEERROR', e.message));
    page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 800)); });
    await page.goto('http://127.0.0.1:8781/');
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
    await page.waitForTimeout(1900);
    const top = async () => { await page.evaluate(() => { const el = document.getElementById('panel-scroll'); if (el) el.scrollTop = 0; }); };
    const probe = async () => page.evaluate(() => ({
      ready: document.documentElement.dataset.ready,
      camera: lessonApp.camera.position.toArray().map(v => +v.toFixed(2)),
      objects: (() => { let n = 0; lessonApp.scene.traverse(() => n++); return n; })(),
      hud: (() => { const h = document.getElementById('phys-hud'); return h ? { mode: h.dataset.mode, peak: h.dataset.peak, freq: h.dataset.freq, theta: h.dataset.theta } : null; })()
    }));
    console.log(JSON.stringify(await probe()));
    const setStage = async i => {
      if (await page.evaluate(() => lessonApp.state.playing)) { await page.locator('#run').click(); await page.waitForTimeout(200); }
      await page.locator('#steps [data-stage="' + i + '"]').click();
      await top(); await page.waitForTimeout(1700);
    };
    const setRpm = async v => {
      await page.locator('[data-control="rpm"]').fill(String(v));
      await page.locator('[data-control="rpm"]').dispatchEvent('input');
    };
    const pauseIfPlaying = async () => { if (await page.evaluate(() => lessonApp.state.playing)) { await page.locator('#run').click(); await page.waitForTimeout(220); } };
    await page.screenshot({ path: path.join(out, tag + '-overview.png') });
    for (const i of [1, 2, 3, 4, 5, 6]) {
      await setStage(i);
      if (i === 4 || i === 6) {
        await setRpm(45); await page.locator('#run').click(); await page.waitForTimeout(5500); await pauseIfPlaying(); await top(); await page.waitForTimeout(300);
      }
      await page.screenshot({ path: path.join(out, tag + '-stage-' + i + '.png') });
    }
    // signature: theta = 0 freeze
    await setStage(3); await setRpm(45);
    if (!(await page.evaluate(() => lessonApp.state.playing))) await page.locator('#run').click();
    await page.waitForTimeout(5500);
    await page.locator('#hud-freeze').click();
    await page.waitForFunction(() => document.getElementById('phys-hud').dataset.frozen === '1', null, { timeout: 15000 });
    await top(); await page.waitForTimeout(700);
    console.log('FREEZE', JSON.stringify(await page.evaluate(() => {
      const d = document.getElementById('phys-hud').dataset;
      return { mode: d.mode, theta: d.theta, flux: d.flux, emf: d.emf, phiNorm: d.phiNorm, emfNorm: d.emfNorm, freq: d.freq, badge: document.getElementById('hud-badge').textContent, frozen: d.frozen };
    })));
    await page.screenshot({ path: path.join(out, tag + '-freeze-theta0-rpm45.png') });
    // reverse rpm (live)
    await page.locator('#reset').click(); await page.waitForTimeout(400);
    await setStage(4); await setRpm(-45);
    await page.locator('#run').click(); await page.waitForTimeout(6500); await top();
    console.log('REVERSE', JSON.stringify(await page.evaluate(() => {
      const d = document.getElementById('phys-hud').dataset;
      return { rpm: d.rpm, sign: d.sign, mode: d.mode, freq: d.freq, theta: d.theta, emf: d.emf, reverse: !document.getElementById('hud-reverse').hidden };
    })));
    await page.screenshot({ path: path.join(out, tag + '-reverse-rpm-minus45.png') });
    await pauseIfPlaying();
    // forward comparison
    await setRpm(45); await page.locator('#run').click(); await page.waitForTimeout(6500); await top();
    await page.screenshot({ path: path.join(out, tag + '-forward-rpm45.png') });
    await pauseIfPlaying();
    // mobile
    await page.locator('#reset').click();
    await page.setViewportSize({ width: 390, height: 844 });
    await top(); await page.waitForTimeout(1700);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    console.log('MOBILE overflow', overflow);
    await page.screenshot({ path: path.join(out, tag + '-mobile.png') });
    console.log('DONE');
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
