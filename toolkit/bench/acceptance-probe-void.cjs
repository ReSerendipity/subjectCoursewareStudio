/* 「上部黑空」与「表面无纹理」的成因探针。
   教训来自语文：连着两次改雾/改发光，像素上测不出任何差别，因为归因本身就错了。
   所以打回之前，先让场景自己回答：那片黑到底是"没有几何体"、"被雾吞了"，还是"背景色就是黑"。 */
const { chromium } = require('../build/node_modules/playwright');
const path = require('node:path'), { pathToFileURL } = require('node:url');
const REG = require('../subjects.cjs');
const ROOT = path.resolve(__dirname, '..', '..');
const MAP = { 英文: 'english', 语文: 'chinese', 数学: 'math' };
const cn = process.argv[2] || '英文';
const stage = +(process.argv[3] || 0);

(async () => {
  const file = path.join(ROOT, REG.ARTIFACT(cn));
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
    const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 120)));
    await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 180000 });
    await page.waitForTimeout(2500);
    const out = await page.evaluate((stage) => {
      const app = window.lessonApp, scene = app.scene, camera = app.camera, T = window.THREE;
      scene.updateMatrixWorld(true);
      const panel = document.getElementById('panel') || [...document.querySelectorAll('div,aside')].find(e => e.getBoundingClientRect().left > innerWidth * .5 && e.getBoundingClientRect().width > 300);
      const pl = panel ? panel.getBoundingClientRect().left : innerWidth;
      const bg = scene.background;
      const info = {
        background: bg ? (bg.isColor ? '#' + bg.getHexString() : bg.type || bg.constructor.name) : '未设置（画布清屏色即最终背景）',
        clearColor: (() => { const c = new T.Color(); app.renderer.getClearColor(c); return '#' + c.getHexString() + ' a=' + app.renderer.getClearAlpha(); })(),
        fog: scene.fog ? { color: '#' + scene.fog.color.getHexString(), near: scene.fog.near, far: scene.fog.far } : '无',
        toneMapping: app.renderer.toneMapping, exposure: app.renderer.toneMappingExposure,
      };
      const chain = o => { const a = []; let n = o; while (n) { a.push(n.name || n.type); n = n.parent; } return a.reverse().join('/'); };
      const matDesc = m => m ? ({ lit: !!m.isMeshStandardMaterial, map: !!m.map, emissive: m.emissive ? '#' + m.emissive.getHexString() : '-', color: m.color ? '#' + m.color.getHexString() : '-' }) : null;
      const ray = new T.Raycaster();
      const grid = [];
      for (const fy of [0.06, 0.18, 0.3]) {
        for (const fx of [0.08, 0.28, 0.48]) {
          const x = Math.round(pl * fx), y = Math.round(1080 * fy);
          ray.setFromCamera(new T.Vector2(x / 1440 * 2 - 1, -(y / 1080 * 2 - 1)), camera);
          const hs = ray.intersectObjects(scene.children, true).filter(h => h.object.visible);
          grid.push({ 屏位: [x, y], 命中: hs.length ? chain(hs[0].object) + ' d=' + hs[0].distance.toFixed(1) : '无任何几何体（真空）', 材质: hs.length ? matDesc(hs[0].object.material) : null });
        }
      }
      // 无纹理面统计：按几何体类型汇总「有 map / 无 map」的三角面数
      const tex = new Map();
      scene.traverse(o => {
        if (!o.isMesh || !o.geometry) return;
        const idx = o.geometry.index ? o.geometry.index.count / 3 : (o.geometry.attributes.position ? o.geometry.attributes.position.count / 3 : 0);
        if (idx < 8) return;
        for (const m of (Array.isArray(o.material) ? o.material : [o.material])) {
          const k = (o.geometry.type || '?') + (m && m.map ? '｜贴图' : '｜无贴图');
          const a = tex.get(k) || [0, 0]; a[0] += idx; a[1]++; tex.set(k, a);
        }
      });
      const tris = [...tex.entries()].map(([k, v]) => ({ 类别: k, 三角面: Math.round(v[0]), 网格数: v[1] })).sort((a, b) => b.三角面 - a.三角面).slice(0, 8);
      return { info, grid, tris };
    }, stage);
    console.log(cn + ' 第 ' + stage + ' 段');
    console.log(JSON.stringify(out.info, null, 1));
    console.log('— 上部网格射线 —'); for (const g of out.grid) console.log(JSON.stringify(g));
    console.log('— 大面几何体贴图统计 —'); for (const t of out.tris) console.log(JSON.stringify(t));
    if (errs.length) console.log('页面报错：' + errs.join(' | '));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
