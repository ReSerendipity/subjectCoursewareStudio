/* 九科同台公平对照（v2）：同一会话内逐科「新产物 → 初版」配对交替测量。
   两个口径同时给出：
   · 实况 = rAF 120 帧中位（与旧台账同口径，含 vsync 合成节奏）
   · 冻结 = 停掉动画循环后，每次渲染调用 gl.finish() 的每帧中位（真实 GPU+CPU 渲染耗时）
   渲染入口：新产物若有后处理链则走 composer（window.__post），否则走 renderer.render。 */
const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
const path = require('node:path'), fs = require('node:fs'), { pathToFileURL } = require('node:url');
const ROOT = path.resolve(__dirname, '../..');
const SUBS = process.env.PAIR_SETS.split(';').map(p => { const [id, cn, a, b] = p.split(','); return [id, cn, a, b]; });
const REPS = +(process.argv[2] || 3);
const FRAMES = +(process.argv[3] || 40);
const ONLY = (process.argv[4] || '').split(',').filter(Boolean);
const OUT = path.join(__dirname, 'evidence', process.env.PAIR_OUT || 'performance-post-pair.json');
const TRAP = () => {
  let real;
  Object.defineProperty(window, 'createPost', {
    configurable: true,
    get() { return real ? (r, s, c) => { const api = real(r, s, c); window.__post = api; return api; } : undefined; },
    set(f) { real = f; }
  });
};
const rafMedian = () => new Promise(res => {
  const t = []; let last = performance.now(), n = 0;
  const step = now => { t.push(now - last); last = now; if (++n < 121) requestAnimationFrame(step); else { t.sort((a, b) => a - b); res(+t[Math.floor(t.length / 2)].toFixed(1)); } };
  requestAnimationFrame(step);
});
function frozen(frames) {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
  return new Promise(res => setTimeout(() => {
    const r = lessonApp.renderer, gl = r.getContext();
    const render = window.__post ? () => window.__post.render() : () => r.render(lessonApp.scene, lessonApp.camera);
    const once = () => { render(); gl.finish(); };
    for (let i = 0; i < 6; i++) once();
    const t = [];
    for (let i = 0; i < frames; i++) { const a = performance.now(); once(); t.push(performance.now() - a); }
    t.sort((x, y) => x - y);
    let m = 0, tri = 0;
    lessonApp.scene.traverse(o => {
      if (o.isMesh || o.isInstancedMesh) { m++; const g = o.geometry; if (g && g.attributes.position) tri += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); }
    });
    res({ med: +t[t.length >> 1].toFixed(2), p90: +t[Math.floor(t.length * .9)].toFixed(2), via: window.__post ? 'composer' : 'renderer', meshes: m, triangles: Math.round(tri) });
  }, 150));
}
const postCache = new Map();
function usesPost(rel) {
  if (!postCache.has(rel)) postCache.set(rel, /EffectComposer|UnrealBloomPass|SSAOPass/.test(fs.readFileSync(path.isAbsolute(rel) ? rel : path.join(ROOT, rel), 'utf8')));
  return postCache.get(rel);
}
async function one(browser, rel) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push('' + e));
  await page.addInitScript(TRAP);
  await page.goto(pathToFileURL(path.isAbsolute(rel) ? rel : path.join(ROOT, rel)).href);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await page.waitForTimeout(2200);
  const live = await page.evaluate(rafMedian);
  const fz = await page.evaluate(frozen, FRAMES);
  await page.close();
  const understate = usesPost(rel) && fz.via !== 'composer';
  return { live, ...fz, understate, errors: errs.length };
}
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const list = ONLY.length ? SUBS.filter(([id]) => ONLY.includes(id)) : SUBS;
  const rows = {};
  const med = a => a.length ? +a.slice().sort((x, y) => x - y)[a.length >> 1] : null;
  for (let rep = 0; rep < REPS; rep++) {
    for (const [id, cn, a, b] of list) {
      const nw = await one(browser, a);
      const old = await one(browser, b);
      (rows[id] = rows[id] || { cn, new: [], old: [], ...Object.fromEntries(Object.entries(nw).filter(([k]) => ['meshes', 'triangles', 'via'].includes(k))), oldMeshes: old.meshes, oldTris: old.triangles, oldVia: old.via });
      rows[id].new.push(nw); rows[id].old.push(old);
      console.log(`rep${rep + 1} ${cn}: A 实况${nw.live}/冻结${nw.med}(${nw.via})  B 实况${old.live}/冻结${old.med}(${old.via})  Δ(A-B)实况${(nw.live - old.live).toFixed(1)} Δ(A-B)冻结${(nw.med - old.med).toFixed(1)}  网格${nw.meshes} 面${nw.triangles}`);
      fs.writeFileSync(OUT, JSON.stringify({ method: `同会话 A→B 逐轮交替（标签 ${process.env.PAIR_LABEL || id}）${rep + 1}/${REPS} 轮 · 1440×1080 · 离线 file:// · 实况=rAF 120 帧中位 · 冻结=动画停止后每帧 gl.finish() ${FRAMES} 帧中位`, reps: rep + 1, rows, generatedAt: new Date().toISOString() }, null, 2));
    }
  }
  await browser.close();
  const table = Object.entries(rows).map(([id, r]) => {
    const nl = med(r.new.map(x => x.live)), ol = med(r.old.map(x => x.live)), nf = med(r.new.map(x => x.med)), of = med(r.old.map(x => x.med));
    return { id, cn: r.cn, meshes: r.meshes, triangles: r.triangles, oldMeshes: r.oldMeshes, oldTris: r.oldTris, via: r.via, liveMs: nl, oldLiveMs: ol, deltaLiveMs: +(nl - ol).toFixed(1), frozenMs: nf, oldFrozenMs: of, deltaFrozenMs: +(nf - of).toFixed(1), fps: +(1000 / nl).toFixed(0), liveRuns: r.new.map(x => x.live), frozenRuns: r.new.map(x => x.med), oldLiveRuns: r.old.map(x => x.live), oldFrozenRuns: r.old.map(x => x.med) };
  });
  fs.writeFileSync(OUT, JSON.stringify({ method: `同会话 A→B 逐轮交替（标签 ${process.env.PAIR_LABEL || 'pair'}）${REPS} 轮 · 1440×1080 · 离线 file:// · 实况=rAF 120 帧中位 · 冻结=动画停止后每帧 gl.finish() ${FRAMES} 帧中位 · Intel UHD 集显`, reps: REPS, generatedAt: new Date().toISOString(), table, rows }, null, 2));
  console.log('\n科目   实况新/初版      冻结新/初版      Δ(A-B)实况   Δ(A-B)冻结    网格    三角面');
  for (const t of table) console.log(`${t.cn}  ${String(t.liveMs).padStart(6)} / ${String(t.oldLiveMs).padEnd(6)}  ${String(t.frozenMs).padStart(6)} / ${String(t.oldFrozenMs).padEnd(6)}  ${String(t.deltaLiveMs).padStart(6)}  ${String(t.deltaFrozenMs).padStart(6)}  ${String(t.meshes).padStart(5)}  ${String(t.triangles).padStart(8)}`);
})().catch(e => { console.error(e); process.exitCode = 1; });
