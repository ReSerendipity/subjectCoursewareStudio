/* 像素级归因：对指定产物/段落/屏幕坐标打射线，报告命中的对象与材质。
   用法：node probe-pixel.cjs <中文名> <段号> <x,y 可逗号多个>
   目的：把「看起来像缺贴图」变成「就是名为 X 的网格，material.map=null」。 */
const { chromium } = require('./build/node_modules/playwright');
const path = require('node:path'), { pathToFileURL } = require('node:url');
const REG = require('./subjects.cjs');
const [cn, stage, pts] = process.argv.slice(2);
if (!cn || !stage || !pts) { console.error('用法：node probe-pixel.cjs <中文名> <段号> <x,y[;x,y…]>'); process.exit(2); }
const file = path.resolve(__dirname, '..', REG.ARTIFACT(cn));
const probe = ({ points, w, h }) => {
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const out = [];
  for (const [sx, sy] of points) {
    /* 截图坐标是 CSS 像素（含面板），转成画布 NDC；画布尺寸取 renderer.domElement 的盒子 */
    const box = lessonApp.renderer.domElement.getBoundingClientRect();
    ndc.x = ((sx - box.left) / box.width) * 2 - 1;
    ndc.y = -(((sy - box.top) / box.height) * 2 - 1);
    ray.setFromCamera(ndc, lessonApp.camera);
    const hits = ray.intersectObject(lessonApp.scene, true).filter(x => x.object.visible && x.object.type !== 'Group').slice(0, 6);
    out.push({ at: [sx, sy], hits: hits.map(x => {
      const m = x.object.material || {}, mats = Array.isArray(m) ? m : [m];
      return {
        name: x.object.name || '(未命名)', type: x.object.type,
        dist: +x.distance.toFixed(1),
        mat: mats.map(mm => ({
          kind: mm.constructor && mm.constructor.name, color: mm.color ? '#' + mm.color.getHexString() : null,
          hasMap: !!mm.map, mapSize: mm.map && mm.map.image ? [mm.map.image.width, mm.map.image.height] : null,
          transparent: !!mm.transparent, opacity: mm.opacity, emissive: mm.emissive ? '#' + mm.emissive.getHexString() : null,
          side: mm.side
        })).filter(Boolean),
        scale: x.object.scale.toArray().map(v => +v.toFixed(2)),
        parentName: (x.object.parent && x.object.parent.name) || ''
      };
    }) });
  }
  return out;
};
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await page.waitForTimeout(2200);
  await page.locator(`#steps [data-stage="${stage}"]`).click();
  await page.waitForTimeout(2200);
  const points = pts.split(';').map(s => s.split(',').map(Number));
  const r = await page.evaluate(probe, { points, w: 1440, h: 1080 });
  for (const q of r) {
    console.log(`屏幕 (${q.at.join(',')}) →`);
    if (!q.hits.length) console.log('   没命中任何可见网格（背景/天空盒之外）');
    q.hits.forEach((x, i) => console.log(`   [${i}] ${x.name} <${x.type}> 距离 ${x.dist} 父 ${x.parentName} scale ${JSON.stringify(x.scale)}` + x.mat.map(m => `｜材质 ${m.kind} ${m.color} map=${m.hasMap}${m.mapSize ? ' ' + m.mapSize.join('×') : ''} 透明 ${m.transparent} opacity ${m.opacity}`).join('')));
  }
  await browser.close();
})().catch(e => { console.error(e.message || e); process.exit(1); });
