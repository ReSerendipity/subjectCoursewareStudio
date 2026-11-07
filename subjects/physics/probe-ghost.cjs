const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 } });
    await page.goto('http://127.0.0.1:8781/');
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 60000 });
    await page.locator('#steps [data-stage="3"]').click();
    await page.waitForTimeout(1600);
    console.log(JSON.stringify(await page.evaluate(() => {
      const pole = lessonApp.scene.getObjectByName('pole-south');
      const mats = new Map();
      pole.traverse(o => { if (o.isMesh) { const m = Array.isArray(o.material) ? o.material[0] : o.material; const k = m.type + '|' + m.color.getHexString() + '|' + m.opacity + '|' + m.transparent + '|' + (m.emissive ? m.emissive.getHexString() : ''); mats.set(k, (mats.get(k) || 0) + 1); } });
      const ghosts = [];
      lessonApp.scene.traverse(o => { if (o.isMesh && o.material && o.material.type === 'MeshPhysicalMaterial' && o.material.opacity < .2 && o.material.transparent) ghosts.push({ name: o.name, parent: o.parent && o.parent.name, op: o.material.opacity }); });
      return { mats: [...mats.entries()], ghosts: ghosts.slice(0, 20), stage: lessonApp.state.stage };
    }), null, 2));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
