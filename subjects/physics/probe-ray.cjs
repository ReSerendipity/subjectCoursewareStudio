const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 } });
    await page.goto('http://127.0.0.1:8781/');
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 60000 });
    await page.locator('#steps [data-stage="3"]').click();
    await page.waitForTimeout(1600);
    const hits = await page.evaluate(() => {
      const cam = lessonApp.camera, rc = new THREE.Raycaster(), out = [];
      for (const [px, py] of [[760, 520], [850, 600], [700, 500], [820, 300]]) {
        rc.setFromCamera(new THREE.Vector2(px / innerWidth * 2 - 1, -(py / innerHeight * 2 - 1)), cam);
        out.push(rc.intersectObjects(lessonApp.scene.children, true).filter(h => h.object.isMesh).slice(0, 4).map(h => ({
          name: h.object.name, parent: h.object.parent && h.object.parent.name,
          mat: h.object.material && h.object.material.type, color: h.object.material && h.object.material.color && h.object.material.color.getHexString(),
          op: h.object.material && h.object.material.opacity, point: h.point.toArray().map(v => +v.toFixed(2)), chain: (()=>{let a=[],o=h.object;while(o){a.push(o.name||o.type);o=o.parent;}return a.join('<');})()
        })));
      }
      return out;
    });
    console.log(JSON.stringify(hits, null, 2));
    
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
