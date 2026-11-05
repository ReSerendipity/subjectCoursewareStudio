/* 上部黑带的「占屏者」清单。
   为什么不用射线：上一轮射线说黑像素打在 room 背壁上，我把背壁提亮 3 倍、雾后移 4 倍，
   近黑比例 57.5%→57.3%，等于没改；而把 syntax-foundry 藏起来反而更黑。
   也就是说「射到的是谁」和「这个像素是谁画的」不是一回事（单面/被裁/被覆盖都会这样）。
   这版直接把每个网格的包围盒投到屏幕，算它在目标带子里占了多少像素——占屏者才是成因。 */
const { chromium } = require('../build/node_modules/playwright');
const path = require('node:path'), fs = require('node:fs'), { pathToFileURL } = require('node:url');
const REG = require('../subjects.cjs');
const ROOT = path.resolve(__dirname, '..', '..');
const cn = process.argv[2] || '英文';
const stage = +(process.argv[3] || 0);
const PR = .64, TOP = .4;

const scan = () => {
  /* 台账第 20 条说得很清楚：evaluate 只送函数源码，Node 侧常量在页面里不存在。
     刚写完那条就在这里踩回来，所以这行注释留着当反面教材。 */
  const PR = .64, TOP = .4;
  const T = window.THREE, app = window.lessonApp, scene = app.scene, camera = app.camera;
  scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  const W = innerWidth, H = innerHeight;
  const band = { x0: 0, x1: Math.floor(W * PR), y0: 0, y1: Math.floor(H * TOP) };
  const v = new T.Vector3();
  const rows = [];
  scene.traverse(o => {
    if (!o.isMesh && !o.isPoints) return;
    if (!o.visible) return;
    let p = o, vis = true;
    while (p) { if (!p.visible) { vis = false; break; } p = p.parent; }
    if (!vis) return;
    if (!o.geometry.boundingBox) { try { o.geometry.computeBoundingBox(); } catch (e) { return; } }
    const bb = o.geometry.boundingBox.clone();
    /* 8 角点投影，取屏幕包围矩形；相机后方角点 w<0 会翻转，用 0.5 附近插值近似 */
    let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9, behind = 0;
    for (let i = 0; i < 8; i++) {
      v.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z)
        .applyMatrix4(o.matrixWorld).project(camera);
      if (v.z > 1) behind++;
      minX = Math.min(minX, (v.x * .5 + .5) * W); maxX = Math.max(maxX, (v.x * .5 + .5) * W);
      minY = Math.min(minY, (1 - (v.y * .5 + .5)) * H); maxY = Math.max(maxY, (1 - (v.y * .5 + .5)) * H);
    }
    if (behind === 8) return;
    const ix = Math.max(band.x0, minX), ax = Math.min(band.x1, maxX);
    const iy = Math.max(band.y0, minY), ay = Math.min(band.y1, maxY);
    if (ax <= ix || ay <= iy) return;
    const area = (ax - ix) * (ay - iy);
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    const lum = c => c ? +(c.r * .299 + c.g * .587 + c.b * .114) .toFixed(3) : null;
    rows.push({
      名: o.name || (o.parent && o.parent.name) || o.geometry.type, 类: o.isPoints ? 'Points' : o.geometry.type,
      带内占屏: +(100 * area / ((band.x1 - band.x0) * (band.y1 - band.y0))).toFixed(1),
      受光: !!m.isMeshStandardMaterial, 色: m.color ? '#' + m.color.getHexString() : '-', 色亮度: lum(m.color),
      贴图: !!m.map, 发光: m.emissive ? lum(m.emissive) : null, 透明: !!m.transparent, 面: m.side === 0 ? '前' : m.side === 1 ? '后' : '双',
      不透明度: m.opacity
    });
  });
  rows.sort((a, b) => b.带内占屏 - a.带内占屏);
  const bg = scene.background;
  return {
    带子: `${band.x1}x${band.y1} 占画面 ${(100 * band.x1 * band.y1 / (W * H)).toFixed(0)}%`,
    背景: bg ? (bg.isColor ? '#' + bg.getHexString() + ' 亮度 ' + +(bg.r * .299 + bg.g * .587 + bg.b * .114).toFixed(3) : bg.type) : '无',
    顶占屏合计: +rows.slice(0, 12).reduce((a, r) => a + r.带内占屏, 0).toFixed(1),
    rows: rows.slice(0, 12)
  };
};

(async () => {
  const file = path.join(ROOT, REG.ARTIFACT(cn));
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 180000 });
    await page.waitForTimeout(2500);
    if (stage > 0) { await page.locator(`#steps [data-stage="${stage}"]`).click(); await page.waitForTimeout(2600); }
    const r = await page.evaluate(scan);
    console.log(`${cn} 第 ${stage} 段｜上部带 ${r.带子}｜背景 ${r.背景}｜前 12 名占屏合计 ${r.顶占屏合计}%`);
    for (const x of r.rows) console.log('   ' + JSON.stringify(x));
    fs.writeFileSync(path.join(__dirname, 'band-' + cn + '-' + stage + '.json'), JSON.stringify(r, null, 2));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
