/* 政治课件性能取证：运行时逐项开关，测中位帧时间与渲染统计。只读，不改产物。 */
const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
const path = require('node:path'), { pathToFileURL } = require('node:url');
const FILE = process.argv[2] || path.resolve(__dirname, '../../课件/高中-政治-社会再生产.html');

const measure = () => new Promise(res => {
  const t = []; let last = performance.now(), n = 0;
  const step = now => { t.push(now - last); last = now; if (++n < 51) requestAnimationFrame(step); else { t.sort((a, b) => a - b); res(+t[Math.floor(t.length / 2)].toFixed(1)); } };
  requestAnimationFrame(step);
});

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.log('PAGEERROR', e.message));
  await page.goto(pathToFileURL(FILE).href);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await page.waitForTimeout(2500);

  const stats = await page.evaluate(() => {
    const r = lessonApp.renderer, info = r.info;
    info.autoReset = false; info.reset();
    const root = lessonApp.scene;
    const groups = [];
    root.traverse(o => { if (o.isGroup || o.isScene) { let m = 0; o.traverse(c => { if (c.isMesh || c.isInstancedMesh) m++; }); if (m > 40) groups.push({ name: o.name || '(unnamed)', meshes: m, visible: o.visible }); } });
    let textured = 0, uniqueTex = new Set();
    root.traverse(o => { if (o.material) { const mats = Array.isArray(o.material) ? o.material : [o.material]; for (const mt of mats) { if (mt.map) { textured++; uniqueTex.add(mt.map.source ? mt.map.source.uuid : mt.map.uuid); } } } });
    return {
      drawCalls: info.render.calls, tris: info.render.triangles, programs: info.programs ? info.programs.length : '?',
      geometries: info.memory.geometries, texturesGPU: info.memory.textures,
      meshes: (() => { let n = 0; root.traverse(o => { if (o.isMesh || o.isInstancedMesh) n++; }); return n; })(),
      materialsWithMap: textured, uniqueMapSources: uniqueTex.size,
      pixelRatio: r.getPixelRatio(), shadows: r.shadowMap.enabled, shadowTypes: (() => { const s = []; root.traverse(o => { if (o.isLight && o.shadow) s.push(o.type + ':' + o.shadow.mapSize.width); }); return s; })(),
      topGroups: groups.sort((a, b) => b.meshes - a.meshes).slice(0, 8),
    };
  });
  console.log('STATS ' + JSON.stringify(stats, null, 1));

  const scenarios = [
    ['baseline', () => { }],
    ['shadows-off', () => { lessonApp.renderer.shadowMap.enabled = false; lessonApp.scene.traverse(o => { if (o.isMesh) o.material.needsUpdate = true; }); }],
    ['pixelRatio-1.0', () => { lessonApp.renderer.setPixelRatio(1); lessonApp.renderer.setSize(innerWidth, innerHeight, false); }],
    ['hide-residential(876)', () => { const g = lessonApp.scene.getObjectByName('residential'); if (g) g.visible = false; }],
    ['hide-residential+cityring', () => { const g = lessonApp.scene.getObjectByName('city-ring'); if (g) g.visible = false; }],
    ['post-cost-probe', () => { const r = lessonApp.renderer; r.info.autoReset = false; r.info.reset(); r.render(lessonApp.scene, lessonApp.camera); window.__direct = r.info.render.calls; }],
  ];
  for (const [label, fn] of scenarios) {
    await page.evaluate(`(${fn.toString()})()`);
    await page.waitForTimeout(700);
    const ms = await page.evaluate(`(${measure.toString()})()`);
    console.log(`MS ${label} = ${ms}`);
  }
  await browser.close();
})().catch(e => { console.error(e); process.exitCode = 1; });
