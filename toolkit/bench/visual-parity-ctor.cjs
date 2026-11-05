/* 行为无损证明：同一科目「改前产物（仓库里那份）」与「改后产物（工作区新构建）」
   在同一冻结帧上的画面差。改的只是 SSAO 构造参数（首帧本来就被 init resize() 覆写成缩放档），
   所以预期差值≈0；若不为 0，说明这个改动并不无损，必须回头。 */
const { chromium } = require('./build/node_modules/playwright');
const path = require('node:path'), fs = require('node:fs'), { pathToFileURL } = require('node:url');
const REG = require('./subjects.cjs');
const ROOT = path.resolve(__dirname, '..');
const REPO = '.';
const SUBS = REG.LIST.map(s => [s.id, s]);
const STAGE = +(process.argv[2] || 0);
const probe = () => {
  let pending = null;
  window.requestAnimationFrame = cb => { pending = cb; return 1; };
  window.cancelAnimationFrame = () => { pending = null; };
  return new Promise(res => {
    const t0 = performance.now();
    const wait = () => { if (pending || performance.now() - t0 > 2000) return go(); setTimeout(wait, 16); };
    const go = () => {
      if (!pending) { res({ error: '没捕获到动画回调' }); return; }
      const T = performance.now() + 500;
      const drive = () => { const cb = pending; pending = null; if (cb) cb(T); };
      /* 把仿真时钟钉回 0：两次加载在接管前各自跑过的帧数不同，不归零就会拿「动画相位差」
         冒充「改动造成的画面差」——这正是上一轮对照实验里的噪声源。 */
      lessonApp.state.elapsed = 0;
      for (let i = 0; i < 6; i++) drive();
      const r = lessonApp.renderer, gl = r.getContext();
      drive(); gl.finish();
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      const cols = 48, rows = 32, g = [];
      for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < cols; gx++) {
        let s = 0, c = 0;
        for (let y = (gy * h / rows) | 0; y < ((gy + 1) * h / rows) | 0; y += 4) {
          const b = y * w * 4;
          for (let x = (gx * w / cols) | 0; x < ((gx + 1) * w / cols) | 0; x += 4) { const o = b + x * 4; s += px[o] * .299 + px[o + 1] * .587 + px[o + 2] * .114; c++; }
        }
        g.push(+(s / c).toFixed(1));
      }
      res({ grid: g, elapsed: lessonApp.state.elapsed, stage: lessonApp.state.stage, canvas: [w, h] });
    };
    wait();
  });
};
async function snap(browser, file, label) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push('' + e));
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await page.waitForTimeout(2200);
  if (STAGE > 0) { await page.locator(`#steps [data-stage="${STAGE}"]`).click(); await page.waitForTimeout(1800); }
  const r = await page.evaluate(probe);
  await page.close();
  if (r.error) throw new Error(label + '：' + r.error);
  if (errs.length) throw new Error(label + '：页面报错 ' + errs[0].slice(0, 120));
  return r;
}
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const out = [];
  const only = (process.env.PARITY_ONLY || '').split(',').filter(Boolean);
  const list = only.length ? SUBS.filter(([id]) => only.includes(id)) : SUBS;
  for (const [id, ent] of list) {
    const cn = REG.label(ent);
    const oldFile = path.join(REPO, 'courseware', REG.ARTIFACT_NAME(ent));
    /* 对照组：PARITY_CONTROL=1 时两边用同一个文件，量「同一份产物两次加载」的差值——
       科目里若有 Math.random 的程序化散布，这就是地板噪声，不能记在改动头上。 */
    const newFile = process.env.PARITY_CONTROL === '1' ? oldFile : path.join(ROOT, REG.ARTIFACT(ent));
    if (!fs.existsSync(oldFile) || !fs.existsSync(newFile)) throw new Error(cn + '：新旧文件缺一');
    const a = await snap(browser, oldFile, cn + ' 改前'), b = await snap(browser, newFile, cn + ' 改后');
    const d = a.grid.map((v, i) => Math.abs(v - b.grid[i]));
    const rec = { cn, meanAbs: +(d.reduce((x, y) => x + y, 0) / d.length).toFixed(3), maxAbs: +Math.max(...d).toFixed(1), cellsOver2: d.filter(v => v > 2).length, elapsedOld: a.elapsed, elapsedNew: b.elapsed };
    out.push(rec);
    console.log(`${cn}：同帧亮度网格平均差 ${rec.meanAbs}/255，最大 ${rec.maxAbs}，>2 的格子 ${rec.cellsOver2}/1536（时钟 ${rec.elapsedOld} vs ${rec.elapsedNew}）`);
  }
  await browser.close();
  const worst = Math.max(...out.map(o => o.meanAbs));
  fs.writeFileSync(path.join(__dirname, process.env.PARITY_OUT || 'visual-parity-ctor.json'), JSON.stringify({ method: `改前(仓库副本) vs 改后(新构建)，同页接管 rAF、固定时间戳冻结后 readPixels 出 48×32 亮度网格；stage ${STAGE}${process.env.PARITY_CONTROL === '1' ? '【对照组：同一文件两次加载】' : ''}`, stage: STAGE, control: process.env.PARITY_CONTROL === '1', rows: out, verdict: worst <= 0.5 ? '无损（差值在量化噪声内）' : '有可见差异，需回查' }, null, 2));
  console.log('\n判定：' + (worst <= 0.5 ? '无损（最大平均差 ' + worst + '/255）' : '有可见差异（' + worst + '/255），这个改动不是无损的'));
  process.exitCode = worst <= 0.5 ? 0 : 1;
})().catch(e => { console.error(e.message || e); process.exit(1); });
