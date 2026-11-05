/* 绘制构成明细：谁在贡献 draw call。
   政治真机帧间隔 41.2ms、JS+提交 40.3ms、GPU 收尾 0 —— 瓶颈是逐对象的主线程成本，
   所以要回答的不是「场景多大」，而是「2102 个网格里谁占了几成、哪些是同一材质可以合的」。
   用法：node probe-drawparts.cjs <url> [段=0] */
const { chromium } = require('./build/node_modules/playwright');
const url = process.argv[2], STAGE = +(process.argv[3] || 0);

const census = () => {
  const s = window.lessonApp.scene;
  const groups = new Map();
  let total = 0, inst = 0, instCount = 0, casters = 0, visible = 0;
  const pathOf = o => { const p = []; let q = o; while (q && q !== s) { if (q.name) p.unshift(q.name); q = q.parent; } return p.slice(0, 3).join('/') || '(未命名)'; };
  s.traverse(o => {
    if (!o.isMesh) return;
    total++;
    if (!o.visible) return;
    visible++;
    if (o.isInstancedMesh) { inst++; instCount += o.count; }
    if (o.castShadow) casters++;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    const key = pathOf(o) + '｜' + (m && m.type ? m.type : '?') + (o.isInstancedMesh ? '(实例×' + o.count + ')' : '');
    const g = groups.get(key) || { key, n: 0, tris: 0, cast: 0 };
    g.n++;
    const gm = o.geometry;
    if (gm && gm.attributes && gm.attributes.position) g.tris += (gm.index ? gm.index.count : gm.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1);
    if (o.castShadow) g.cast++;
    groups.set(key, g);
  });
  const rows = [...groups.values()].sort((a, b) => b.n - a.n);
  return { total, visible, inst, instCount, casters, 材质数: (() => { const set = new Set(); s.traverse(o => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m && set.add(m.uuid)); }); return set.size; })(), rows };
};

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1 });
    await page.goto(url);
    await page.waitForFunction(() => !!window.lessonApp, null, { timeout: 90000 });
    await page.waitForTimeout(8000);
    if (STAGE > 0) { await page.locator(`#steps [data-stage="${STAGE}"]`).click(); await page.waitForTimeout(3000); }
    const r = await page.evaluate(census);
    console.log(`网格 ${r.total}（可见 ${r.visible}）｜InstancedMesh ${r.inst} 组共 ${r.instCount} 实例｜投影者 ${r.casters}｜材质 ${r.材质数} 个`);
    console.log('按对象数排序的前 18 组：');
    let acc = 0;
    for (const g of r.rows.slice(0, 18)) {
      acc += g.n;
      console.log(`  ${String(g.n).padStart(5)} 个（累计 ${(100 * acc / r.total).toFixed(0)}%）｜三角面 ${String(Math.round(g.tris)).padStart(7)}｜投影者 ${String(g.cast).padStart(4)}｜${g.key}`);
    }
    console.log(`\n前 18 组占 ${r.rows.slice(0, 18).reduce((a, g) => a + g.n, 0)} / ${r.total} 个网格`);
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message || e); process.exitCode = 1; });
