/* 射线打到东西了，但那片像素仍然是黑的——那就问贴图本身有多暗，
   以及雾在该距离上吃掉多少亮度。两者分开测，才知道该改贴图还是改雾。 */
const { chromium } = require('../build/node_modules/playwright');
const path = require('node:path'), { pathToFileURL } = require('node:url');
const REG = require('../subjects.cjs');
const ROOT = path.resolve(__dirname, '..', '..');
const cn = process.argv[2] || '英文';
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(path.join(ROOT, REG.ARTIFACT(cn))).href);
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 180000 });
    await page.waitForTimeout(2500);
    const r = await page.evaluate(() => {
      const app = window.lessonApp, scene = app.scene, camera = app.camera, T = window.THREE;
      scene.updateMatrixWorld(true);
      const texLuma = m => {
        if (!m || !m.map || !m.map.image) return null;
        const img = m.map.image, c = document.createElement('canvas');
        c.width = 64; c.height = 64;
        const x = c.getContext('2d'); x.drawImage(img, 0, 0, 64, 64);
        const d = x.getImageData(0, 0, 64, 64).data; let s = 0, n = 0;
        for (let i = 0; i < d.length; i += 4) { s += d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114; n++; }
        return +(s / n).toFixed(1);
      };
      const ray = new T.Raycaster(); const out = [];
      for (const [fx, fy] of [[0.08, 0.06], [0.28, 0.06], [0.48, 0.06], [0.08, 0.18], [0.48, 0.3]]) {
        const x = Math.round(760 * fx), y = Math.round(1080 * fy);
        ray.setFromCamera(new T.Vector2(x / 1440 * 2 - 1, -(y / 1080 * 2 - 1)), camera);
        const h = ray.intersectObjects(scene.children, true).filter(h => h.object.visible)[0];
        if (!h) { out.push({ 屏位: [x, y], 命中: '真空' }); continue; }
        const m = h.object.material, fog = scene.fog;
        const t = Math.max(0, Math.min(1, (h.distance - fog.near) / (fog.far - fog.near)));
        out.push({ 屏位: [x, y], 命中: h.object.parent && h.object.parent.name, 距离: +h.distance.toFixed(1), 贴图均亮: texLuma(m), 材质色: m.color ? '#' + m.color.getHexString() : '-', 受光: !!m.isMeshStandardMaterial, 雾占比: +(t * 100).toFixed(0) + '%' });
      }
      return out;
    });
    for (const o of r) console.log(JSON.stringify(o));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
