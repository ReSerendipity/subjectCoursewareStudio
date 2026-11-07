const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
const path = require('node:path'), { pathToFileURL } = require('node:url');
const file = path.resolve(__dirname, '../../课件/高中-物理-电磁感应.html');
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1080 }, offline: true });
    const page = await context.newPage();
    page.on('pageerror', e => console.log('PAGEERROR', e.message));
    page.on('console', m => { if (m.type() === 'error') console.log('CONSOLE', m.text().slice(0, 500)); });
    await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 60000 });
    await page.waitForTimeout(2200);
    const profile = await page.evaluate(() => {
      const root = lessonApp.scene; let textured = 0, triangles = 0, meshes = 0, materials = new Set();
      root.traverse(o => { if (o.isMesh) { meshes++; const ms = Array.isArray(o.material) ? o.material : [o.material]; for (const m of ms) { materials.add(m); if (m.map) textured++; } triangles += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); } });
      return { textured, triangles: Math.round(triangles), meshes, materials: materials.size };
    });
    console.log('PROFILE', JSON.stringify(profile));
    const visible = async () => page.evaluate(() => [...document.querySelectorAll('.scene-label')].filter(el => el.style.display !== 'none' && el.offsetParent !== null && el.textContent.trim()).map(el => el.textContent));
    for (let i = 0; i < 7; i++) {
      await page.locator('#steps [data-stage="' + i + '"]').click();
      await page.waitForTimeout(2300);
      console.log('LABELS', i, JSON.stringify(await visible()));
    }
    // controls
    await page.locator('#steps [data-stage="3"]').click();
    await page.waitForTimeout(600);
    const read = async () => page.evaluate(() => { const d = document.getElementById('phys-hud').dataset; return { peak: d.peak, peakCurrent: d.peakCurrent, flux: d.flux, emf: d.emf, freq: d.freq, mode: d.mode, theta: d.theta, badge: document.getElementById('hud-badge').textContent, metrics: [...document.querySelectorAll('#metrics .metric')].map(m => m.innerText) }; });
    const setCtrl = async (k, v) => { await page.locator('[data-control="' + k + '"]').fill(String(v)); await page.locator('[data-control="' + k + '"]').dispatchEvent('input'); await page.waitForTimeout(150); };
    await setCtrl('turns', 10); const t10 = await read();
    await setCtrl('turns', 300); const t300 = await read();
    await setCtrl('turns', 100);
    console.log('TURNS', t10.peak, t300.peak, 'RATIO', (t300.peak / t10.peak).toFixed(3));
    await setCtrl('field', 0); const b0 = await read();
    console.log('B0', JSON.stringify(b0));
    await setCtrl('field', .8);
    await setCtrl('rpm', 0); const n0 = await read();
    console.log('N0', JSON.stringify(n0), 'freezeDisabled', await page.locator('#hud-freeze').isDisabled());
    await setCtrl('rpm', 45);
    // resistance only exists on stages offering it
    await page.locator('#steps [data-stage="4"]').click();
    await page.waitForTimeout(600);
    await setCtrl('resistance', 10); const r10 = await read();
    await setCtrl('resistance', 100); const r100 = await read();
    console.log('RESIST', r10.peak, r100.peak, r10.peakCurrent, r100.peakCurrent);
    await setCtrl('resistance', 30);
    // frequency timing
    const t0 = Date.now();
    await page.locator('#run').click();
    await page.waitForFunction(() => document.getElementById('phys-hud').dataset.freq !== '', null, { timeout: 20000 });
    console.log('FREQ after ms', Date.now() - t0, JSON.stringify(await read()));
    await page.locator('#run').click();
    await page.waitForTimeout(300);
    // freeze
    await page.locator('#steps [data-stage="3"]').click();
    await page.waitForTimeout(400);
    if (!(await page.evaluate(() => lessonApp.state.playing))) await page.locator('#run').click();
    await page.waitForTimeout(2200);
    await page.locator('#hud-freeze').click();
    await page.waitForFunction(() => document.getElementById('phys-hud').dataset.frozen === '1', null, { timeout: 15000 });
    console.log('FROZEN', JSON.stringify(await page.evaluate(() => { const d = document.getElementById('phys-hud').dataset; return { theta: d.theta, flux: d.flux, emf: d.emf, phiNorm: d.phiNorm, emfNorm: d.emfNorm, badge: document.getElementById('hud-badge').textContent, playing: lessonApp.state.playing }; })));
    await context.close();
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
