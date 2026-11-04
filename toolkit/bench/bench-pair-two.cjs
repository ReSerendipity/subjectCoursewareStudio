/* 两份产物的同会话配对台架：A/B 交替测，只回答「这一处改动在这台机上值多少毫秒」。
   为什么不直接引用上一轮的绝对值：跨会话连「初版」自己都能从 12.5ms 测成 8.4ms
   （同一份 交付/高中化学.html，两轮差 4ms），绝对值不可比，只有同会话配对差可比。
   用法：node bench-pair-two.cjs <A=改前> <B=改后> [reps=5] [frames=40] */
const { chromium } = require('./build/node_modules/playwright');
const path = require('node:path'), fs = require('node:fs'), crypto = require('node:crypto'), { pathToFileURL } = require('node:url');
const ROOT = path.resolve(__dirname, '..');
const A = process.argv[2], B = process.argv[3];
const REPS = +(process.argv[4] || 5), FRAMES = +(process.argv[5] || 40);
if (!A || !B) { console.error('用法：node bench-pair-two.cjs <改前产物> <改后产物> [reps] [frames]'); process.exit(2); }
const abs = p => path.isAbsolute(p) ? p : path.join(ROOT, p);
for (const p of [A, B]) if (!fs.existsSync(abs(p))) { console.error('文件不存在：' + abs(p)); process.exit(2); }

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
    let m = 0, tri = 0, transp = 0, transpArea = 0;
    lessonApp.scene.traverse(o => {
      if (o.isMesh || o.isInstancedMesh) {
        m++; const g = o.geometry;
        if (g && g.attributes.position) tri += ((g.index ? g.index.count : g.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1);
        const mm = Array.isArray(o.material) ? o.material[0] : o.material;
        if (mm && mm.transparent) { transp++; transpArea += (g && g.attributes.position ? g.attributes.position.count : 0); }
      }
    });
    res({ med: +t[t.length >> 1].toFixed(2), p90: +t[Math.floor(t.length * .9)].toFixed(2), via: window.__post ? 'composer' : 'renderer', meshes: m, triangles: Math.round(tri), transpMeshes: transp });
  }, 150));
}
async function one(browser, p) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push('' + e));
  await page.addInitScript(TRAP);
  await page.goto(pathToFileURL(abs(p)).href);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await page.waitForTimeout(2200);
  const live = await page.evaluate(rafMedian);
  const fz = await page.evaluate(frozen, FRAMES);
  await page.close();
  if (errs.length) throw new Error(p + ' 页面报错：' + errs[0].slice(0, 140));
  return { live, ...fz };
}
const med = a => +a.slice().sort((x, y) => x - y)[a.length >> 1].toFixed(2);

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const ra = [], rb = [], fa = [], fb = [];
  try {
    /* 交替顺序每轮翻转（ABBA / BAAB），把「谁先跑」的热漂移摊平到两边 */
    for (let r = 0; r < REPS; r++) {
      const order = r % 2 ? [B, A] : [A, B];
      const res = {};
      for (const p of order) res[p] = await one(browser, p);
      ra.push(res[A].live); rb.push(res[B].live); fa.push(res[A].med); fb.push(res[B].med);
      console.log(`rep${r + 1}｜A 实况${res[A].live} 冻结${res[A].med}(${res[A].via}) 透明网格${res[A].transpMeshes}｜B 实况${res[B].live} 冻结${res[B].med} 透明网格${res[B].transpMeshes}`);
    }
  } finally {
    await browser.close().catch(() => { });
  }
  const dLive = +(med(rb) - med(ra)).toFixed(2), dFroz = +(med(fb) - med(fa)).toFixed(2);
  const spread = Math.max(...ra, ...rb) - Math.min(...ra, ...rb);
  console.log(`\nA=${A}\nB=${B}`);
  console.log(`实况中位 A ${med(ra)} → B ${med(rb)}（Δ ${dLive}ms，${dLive < 0 ? 'B 更快' : 'B 更慢'}）｜冻结中位 A ${med(fa)} → B ${med(fb)}（Δ ${dFroz}ms）`);
  console.log(`轮间散布 ${spread.toFixed(1)}ms（reps=${REPS}）：|Δ| 小于散布就不能宣称有差别`);
  fs.writeFileSync(path.join(__dirname, 'bench-pair-two.json'), JSON.stringify({
    A, B, reps: REPS, frames: FRAMES, 实况A: ra, 实况B: rb, 冻结A: fa, 冻结B: fb,
    中位: { 实况A: med(ra), 实况B: med(rb), 冻结A: med(fa), 冻结B: med(fb) }, Δ实况: dLive, Δ冻结: dFroz, 轮间散布: +spread.toFixed(1),
    判定: Math.abs(dFroz) <= spread ? '差别不超过噪声' : dFroz < 0 ? 'B 更快（同会话配对）' : 'B 更慢（同会话配对）',
  }, null, 2));
})().catch(e => { console.error(e.message || e); process.exitCode = 1; });
