/* 九科同台公平对照（v2）：同一会话内逐科「新产物 → 初版」配对交替测量。
   两个口径同时给出：
   · 实况 = rAF 120 帧中位（与旧台账同口径，含 vsync 合成节奏）
   · 冻结 = 停掉动画循环后，每次渲染调用 gl.finish() 的每帧中位（真实 GPU+CPU 渲染耗时）
   渲染入口：新产物若有后处理链则走 composer（window.__post），否则走 renderer.render。 */
const { chromium } = require('./build/node_modules/playwright');
const path = require('node:path'), fs = require('node:fs'), crypto = require('node:crypto'), { pathToFileURL } = require('node:url');
const ROOT = path.resolve(__dirname, '..');
const SUBS = [['chemistry', '化学'], ['chinese', '语文'], ['math', '数学'], ['english', '英文'], ['physics', '物理'], ['biology', '生物'], ['history', '历史'], ['geography', '地理'], ['politics', '政治'], ['technology', '通用技术']];
const REPS = +(process.argv[2] || 3);
const FRAMES = +(process.argv[3] || 40);
const ONLY = (process.argv[4] || '').split(',').filter(Boolean);
const OUT = path.join(ROOT, 'performance-all-nine-fair.json');
/* 开工前检查：此刻本脚本还没起任何浏览器，所以数到的 headless 全是外来者。
   上一轮就是被一个父进程已退出的孤儿 headless 污染，绝对值整体抬高近一倍——
   配对差值还能看，但台账里的数字就成了垃圾。宁可拒绝起跑，也不要一份看起来正常的脏数据。 */
if (!process.env.ALLOW_DIRTY_GPU) {
  const { execSync } = require('node:child_process');
  const ps = path.join(__dirname, 'check-foreign-browsers.ps1');
  if (!fs.existsSync(ps)) fs.writeFileSync(ps, '$cs = Get-CimInstance Win32_Process -Filter "Name=\'chrome.exe\'" | Where-Object { $_.CommandLine -match \'--headless\' }\nWrite-Output @($cs).Count\n');
  let foreign = 0;
  try { foreign = +execSync('powershell -NoProfile -ExecutionPolicy Bypass -File "' + ps + '"', { encoding: 'utf8' }).trim(); }
  catch (e) { console.log('（外来浏览器检查跳过：' + String(e.message).slice(0, 60) + '）'); }
  if (foreign > 0) { console.error(`拒绝起跑：检测到 ${foreign} 个外来 headless Chrome（本脚本尚未启动任何浏览器）。先清干净，或确认无误后用 ALLOW_DIRTY_GPU=1 强制。`); process.exit(1); }
  console.log('开工前检查：无外来 headless Chrome，GPU 独占');
}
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
  if (!postCache.has(rel)) postCache.set(rel, /EffectComposer|UnrealBloomPass|SSAOPass/.test(fs.readFileSync(path.join(ROOT, rel), 'utf8')));
  return postCache.get(rel);
}
async function one(browser, rel) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push('' + e));
  await page.addInitScript(TRAP);
  await page.goto(pathToFileURL(path.join(ROOT, rel)).href);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await page.waitForTimeout(2200);
  const live = await page.evaluate(rafMedian);
  const fz = await page.evaluate(frozen, FRAMES);
  await page.close();
  const understate = usesPost(rel) && fz.via !== 'composer';
  const buf = fs.readFileSync(path.isAbsolute(rel) ? rel : path.join(ROOT, rel));
  return { live, ...fz, understate, sha: crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16), bytes: buf.length, errors: errs.length };
}
(async () => {
  let browser = null;
  try {
    browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const list = ONLY.length ? SUBS.filter(([id]) => ONLY.includes(id)) : SUBS;
  const rows = {};
  const med = a => a.length ? +a.slice().sort((x, y) => x - y)[a.length >> 1] : null;
  for (let rep = 0; rep < REPS; rep++) {
    for (const [id, cn] of list) {
      const nw = await one(browser, `${cn}样板/高中${cn}.html`);
      /* 新学科没有「第一轮初版」可配对——这是常态而不是异常。缺文件就只测新产物，
         并把 old 记为 null，让下游（apply-nine-perf / 台账）显式处理，而不是假装配上了。 */
      const oldRel = `交付/高中${cn}.html`;
      const old = fs.existsSync(path.join(ROOT, oldRel)) ? await one(browser, oldRel) : null;
      (rows[id] = rows[id] || { cn, new: [], old: [], ...Object.fromEntries(Object.entries(nw).filter(([k]) => ['meshes', 'triangles', 'via'].includes(k))), oldMeshes: old && old.meshes, oldTris: old && old.triangles, oldVia: old && old.via, sha: nw.sha, bytes: nw.bytes, oldSha: old && old.sha });
      rows[id].new.push(nw); if (old) rows[id].old.push(old);
      console.log(`rep${rep + 1} ${cn}: 新 实况${nw.live}/冻结${nw.med}(${nw.via})  ` + (old ? `初版 实况${old.live}/冻结${old.med}(${old.via})  Δ实况${(nw.live - old.live).toFixed(1)} Δ冻结${(nw.med - old.med).toFixed(1)}` : '初版 无（新学科，无配对基线）') + `  网格${nw.meshes} 面${nw.triangles}`);
      fs.writeFileSync(OUT, JSON.stringify({ method: `同会话逐科「新→初版」配对 ${rep + 1}/${REPS} 轮 · 1440×1080 · 离线 file:// · 实况=rAF 120 帧中位 · 冻结=动画停止后每帧 gl.finish() ${FRAMES} 帧中位`, reps: rep + 1, rows, generatedAt: new Date().toISOString() }, null, 2));
    }
  }
  await browser.close();
  const table = Object.entries(rows).map(([id, r]) => {
    const nl = med(r.new.map(x => x.live)), ol = med(r.old.map(x => x.live)), nf = med(r.new.map(x => x.med)), of = med(r.old.map(x => x.med));
    /* 新学科没有配对基线：差值直接记 null，而不是让 NaN 变成 JSON 里的 null 混过去 */
    const dlt = (a, b) => (a === null || b === null || !isFinite(a) || !isFinite(b)) ? null : +(a - b).toFixed(1);
    return { id, cn: r.cn, sha: r.sha, oldSha: r.oldSha, bytes: r.bytes, meshes: r.meshes, triangles: r.triangles, oldMeshes: r.oldMeshes, oldTris: r.oldTris, via: r.via, liveMs: nl, oldLiveMs: ol, deltaLiveMs: dlt(nl, ol), frozenMs: nf, oldFrozenMs: of, deltaFrozenMs: dlt(nf, of), fps: +(1000 / nl).toFixed(0), liveRuns: r.new.map(x => x.live), frozenRuns: r.new.map(x => x.med), oldLiveRuns: r.old.map(x => x.live), oldFrozenRuns: r.old.map(x => x.med) };
  });
  fs.writeFileSync(OUT, JSON.stringify({ method: `同会话逐科「新→初版」配对 ${REPS} 轮 · 1440×1080 · 离线 file:// · 实况=rAF 120 帧中位 · 冻结=动画停止后每帧 gl.finish() ${FRAMES} 帧中位 · Intel UHD 集显`, reps: REPS, generatedAt: new Date().toISOString(), table, rows }, null, 2));
  console.log('\n科目   实况新/初版      冻结新/初版      Δ实况   Δ冻结    网格    三角面');
  for (const t of table) console.log(`${t.cn}  ${String(t.liveMs).padStart(6)} / ${String(t.oldLiveMs ?? "—").padEnd(6)}  ${String(t.frozenMs).padStart(6)} / ${String(t.oldFrozenMs ?? "—").padEnd(6)}  ${String(t.deltaLiveMs ?? "—").padStart(6)}  ${String(t.deltaFrozenMs ?? "—").padStart(6)}  ${String(t.meshes).padStart(5)}  ${String(t.triangles).padStart(8)}`);
  } finally {
    /* 失败也必须关浏览器：上一轮中途抛错没关，留下 2 个孤儿 headless，
       下一轮要么被开工前检查拒绝，要么把绝对值污染近一倍。 */
    if (browser) await browser.close().catch(() => { });
  }
})().catch(e => { console.error(e); process.exitCode = 1; });
