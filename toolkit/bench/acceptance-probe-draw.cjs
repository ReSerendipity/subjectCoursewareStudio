/* 绘制构成探针：回答"真机在替我们扛什么"。
   renderer.info 给的是真实一帧的 draw call 与三角面；透明网格数与粒子数是移动端 fill 的主要来源。
   只在桌面跑（有完整 JS 通道），拿到结论后再回真机 A/B 验证。 */
const { chromium } = require('../build/node_modules/playwright');
const path = require('node:path'), { pathToFileURL } = require('node:url');
const ROOT = path.resolve(__dirname, '..', '..');
const REPO = '.';
const SUBS = (process.argv[2] || '化学,生物,历史,政治').split(',');
const stage = +(process.argv[3] || 0);

const read = () => {
  const app = window.lessonApp, r = app.renderer, sc = app.scene;
  let transparent = 0, points = 0, pointCount = 0, meshes = 0, lit = 0, unlit = 0, shadowCasters = 0;
  const mats = new Set();
  sc.traverse(o => {
    if (o.isPoints) { points++; pointCount += o.geometry.attributes.position ? o.geometry.attributes.position.count : 0; }
    if (!o.isMesh) return;
    meshes++;
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of ms) { if (!m) continue; mats.add(m); if (m.transparent) transparent++; if (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) lit++; else unlit++; }
    if (o.castShadow) shadowCasters++;
  });
  r.render(sc, app.camera);
  const info = { calls: r.info.render.calls, tris: r.info.render.triangles, lines: r.info.render.lines, points: r.info.render.points };
  return { meshes, transparent, pointsObj: points, pointCount, lit, unlit, shadowCasters, materials: mats.size, info, post: !!window.__post, pixelRatio: r.getPixelRatio() };
};

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const rows = [];
  try {
    for (const cn of SUBS) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
      await page.goto(pathToFileURL(path.join(REPO, '高中' + cn + '.html')).href);
      await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 180000 });
      await page.waitForTimeout(2500);
      if (stage > 0) { await page.locator(`#steps [data-stage="${stage}"]`).click(); await page.waitForTimeout(2400); }
      const r = await page.evaluate(read);
      r.cn = cn; r.stage = stage;
      rows.push(r);
      console.log(`${cn} 第${stage}段｜draw call ${r.info.calls}｜三角面 ${r.info.tris}｜粒子对象 ${r.pointsObj} 个共 ${r.pointCount} 点｜透明网格 ${r.transparent}｜受光 ${r.lit}/未受光 ${r.unlit}｜投影者 ${r.shadowCasters}｜材质 ${r.materials} 个｜后处理 ${r.post ? '有' : '无'}`);
      await page.close();
    }
  } finally { await browser.close(); }
  const fs = require('node:fs');
  fs.writeFileSync(path.join(__dirname, 'draw-' + (process.argv[4] || 'default') + '.json'), JSON.stringify({ stage, rows }, null, 2));
})().catch(e => { console.error(e); process.exitCode = 1; });
