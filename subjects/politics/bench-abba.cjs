/* 同页 ABBA 轮换：一个页面、一个冻结场景里运行时切后处理档位。
   冻结方式=接管 requestAnimationFrame 后用固定时间戳手工驱动一帧（dt 恒为 0），
   不用 document.hidden：强制 hidden 会让隐藏页在 setSize 之后卡住 GPU 队列（实测挂死 >170s）。
   计时对象=整帧（含相机阻尼、model.update、标签定位与合成链），比只量 render() 更贴近用户感受。
   每块单独一次 evaluate 并分段回报（切档/首帧/预热/计时），卡在哪一段看得见。 */
const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
const path = require('node:path'), fs = require('node:fs'), { pathToFileURL } = require('node:url');
const FILE = path.resolve(__dirname, process.env.PERF_FILE || '../../课件/高中-政治-社会再生产.html');
const ROUNDS = +(process.argv[2] || 3);
const FRAMES = +(process.argv[3] || 20);
const STAGE = +(process.argv[4] || 6);
const ONLY = (process.env.ABBA_CFGS || '').split(',').filter(Boolean);
const OUT = path.join(__dirname, 'evidence', process.env.ABBA_OUT || 'performance-post-abba.json');
const BLOCK_TIMEOUT = +(process.env.ABBA_BLOCK_TIMEOUT_MS || 60000);
const CFGS = {
  full: { ao: 1, kernel: 12, bloom: 1 },
  shipped: { ao: .6, kernel: 12, bloom: 1 },
  kernelOnly: { ao: .6, kernel: 8, bloom: 1 },
  bloomOnly: { ao: .6, kernel: 12, bloom: .5 },
  aoRes: { ao: .6, kernel: 12, bloom: 1 },
  aoKernel: { ao: 1, kernel: 8, bloom: 1 },
  aoResBloom: { ao: .6, kernel: 12, bloom: .5 },
  all: { ao: .6, kernel: 8, bloom: .5 }
};
const NAMES = ONLY.length ? ONLY : Object.keys(CFGS);
const BASE = process.env.ABBA_BASE || 'full';
if (!NAMES.includes(BASE)) throw new Error('基线档位 ' + BASE + ' 不在本次测量集合里：' + NAMES.join(','));
const LOGF = process.env.ABBA_LOG || '';
const log = s => { process.stdout.write(s + '\n'); if (LOGF) fs.appendFileSync(LOGF, s + '\n'); };
const withTimeout = (p, ms, label) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error(`${label} 超过 ${ms}ms 未返回`)), ms))]);
const SETUP = async arg => {
  const cfgs = arg.cfgs, names = arg.names;
  let pending = null, seq = 0;
  window.requestAnimationFrame = cb => { pending = cb; return ++seq; };
  window.cancelAnimationFrame = () => { pending = null; };
  // 已被真实 rAF 队列排上的那一帧要等它触发一次， animate() 才会经过我的 stub 重新登记
  const t0 = performance.now();
  while (!pending && performance.now() - t0 < 2000) await new Promise(r => setTimeout(r, 16));
  if (!pending) throw new Error('接管 rAF 后 2s 内没捕获到动画回调（页面可能已停止产帧）');
  const T = performance.now() + 500;
  const drive = () => { const cb = pending; pending = null; if (cb) cb(T); return !!cb; };
  const post = window.__post, ao = post.ao, bloom = post.bloom, gl = lessonApp.renderer.getContext();
  for (let i = 0; i < 5; i++) drive();
  const once = () => { const ok = drive(); gl.finish(); return ok; };
  const live = once();
  if (!live) throw new Error('驱动一帧后没有重新登记动画回调，无法继续驱动');
  window.__p = {
    block(cfg, frames) {
      const t0 = performance.now();
      ao.setSize(Math.ceil(innerWidth * cfg.ao), Math.ceil(innerHeight * cfg.ao));
      if (ao.ssaoMaterial.defines.KERNEL_SIZE !== cfg.kernel) {
        // generateSampleKernel 是往 this.kernel 里 push，必须先清空，否则 uniform 数组比 KERNEL_SIZE 长/短都会让上传阶段炸
        ao.kernel.length = 0; ao.generateSampleKernel(cfg.kernel);
        ao.ssaoMaterial.uniforms.kernel.value = ao.kernel;
        ao.ssaoMaterial.defines.KERNEL_SIZE = cfg.kernel; ao.ssaoMaterial.needsUpdate = true;
      }
      bloom.setSize(Math.ceil(innerWidth * cfg.bloom), Math.ceil(innerHeight * cfg.bloom));
      const applyMs = performance.now() - t0;
      const t1 = performance.now(); once(); const firstMs = performance.now() - t1;
      const t2 = performance.now(); for (let i = 0; i < 7; i++) once(); const warmMs = performance.now() - t2;
      const t = [];
      for (let i = 0; i < frames; i++) { const a = performance.now(); once(); t.push(performance.now() - a); }
      t.sort((x, y) => x - y);
      return {
        med: +t[t.length >> 1].toFixed(2), mean: +(t.reduce((a, b) => a + b, 0) / t.length).toFixed(2), p90: +t[Math.floor(t.length * .9)].toFixed(2),
        alloc: [ao.width, ao.ssaoRenderTarget.width, ao.ssaoMaterial.defines.KERNEL_SIZE, bloom.renderTargetsHorizontal[0].width],
        applyMs: +applyMs.toFixed(0), firstMs: +firstMs.toFixed(0), warmMs: +warmMs.toFixed(0),
        canvas: [gl.drawingBufferWidth, gl.drawingBufferHeight]
      };
    },
    grid() {
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, px = new Uint8Array(w * h * 4);
      once(); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      const cols = 48, rows = 32, g = [];
      for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < cols; gx++) {
        let s = 0, c = 0;
        for (let y = (gy * h / rows) | 0; y < ((gy + 1) * h / rows) | 0; y += 4) {
          const b = y * w * 4;
          for (let x = (gx * w / cols) | 0; x < ((gx + 1) * w / cols) | 0; x += 4) { const o = b + x * 4; s += px[o] * .299 + px[o + 1] * .587 + px[o + 2] * .114; c++; }
        }
        g.push(+(s / c).toFixed(1));
      }
      return g;
    },
    sanity() { return { driven: !!drive(), elapsed: lessonApp.state.elapsed, stage: lessonApp.state.stage }; }
  };
  const s = window.__p.block(cfgs[names[0]], 1);
  return { W: innerWidth, H: innerHeight, alloc0: s.alloc, firstMs0: s.firstMs, sanity: window.__p.sanity() };
};
let browser = null;
(async () => {
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push('' + e));
  await page.goto(pathToFileURL(FILE).href);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await page.waitForTimeout(2200);
  await page.locator(`#steps [data-stage="${STAGE}"]`).click();
  await page.waitForTimeout(1800);
  log(`载入完成，接管 rAF…`);
  const s = await withTimeout(page.evaluate(SETUP, { cfgs: CFGS, names: NAMES }), BLOCK_TIMEOUT, 'SETUP');
  log(`视口 ${s.W}×${s.H} 初始分配 ${JSON.stringify(s.alloc0)} 首帧 ${s.firstMs0}ms 驱动校验 ${JSON.stringify(s.sanity)}`);
  const res = {}, detail = {}, grids = {};
  for (let r = 0; r < ROUNDS; r++) {
    for (const n of NAMES.map((_, i) => NAMES[(i + r) % NAMES.length])) {
      const b = await withTimeout(page.evaluate(a => window.__p.block(a.cfg, a.frames), { cfg: CFGS[n], frames: FRAMES }), BLOCK_TIMEOUT, `块 ${n}`);
      (res[n] = res[n] || []).push(b.med); (detail[n] = detail[n] || []).push(b);
      if (r === 0) grids[n] = await withTimeout(page.evaluate(() => window.__p.grid()), BLOCK_TIMEOUT, `网格 ${n}`);
      log(`rep${r + 1} ${n.padEnd(11)} 中位${String(b.med).padStart(6)} p90${String(b.p90).padStart(6)} 分配${JSON.stringify(b.alloc)} 切档${b.applyMs}ms 首帧${b.firstMs}ms 预热${b.warmMs}ms`);
    }
  }
  log('驱动校验（末）：' + JSON.stringify(await page.evaluate(() => window.__p.sanity())));
  await page.screenshot({ path: path.join(__dirname, 'evidence', `abba-stage${STAGE}.png`) });
  await browser.close();
  const med = a => +a.slice().sort((x, y) => x - y)[a.length >> 1];
  const st = (a, b) => { const d = a.map((v, i) => Math.abs(v - b[i])); return +(d.reduce((x, y) => x + y, 0) / d.length).toFixed(3); };
  const summary = NAMES.map(n => ({
    cfg: n, want: CFGS[n], alloc: detail[n][detail[n].length - 1].alloc, blocks: res[n], medianMs: +med(res[n]).toFixed(2),
    vsBasePct: res[n].map((v, i) => +(100 * (v - res[BASE][i]) / res[BASE][i]).toFixed(1))
  })).map(x => ({ ...x, medianVsBasePct: +med(x.vsBasePct).toFixed(1), gridVsBase: x.cfg === BASE ? 0 : +st(grids[x.cfg], grids[BASE]).toFixed(3) }));
  const report = {
    file: path.basename(FILE), stage: STAGE, rounds: ROUNDS, framesPerBlock: FRAMES, baseline: BASE, viewport: [1440, 1080], configs: CFGS,
    method: '同页接管 rAF、固定时间戳驱动（dt=0）冻结场景；切档 + 1 帧吸收重编译/重分配 + 7 帧预热 + ' + FRAMES + ' 帧逐帧 gl.finish() 取中位；轮间拉丁方打散顺序；计时含整帧（场景+合成+标签）',
    order: Array.from({ length: ROUNDS }, (_, r) => NAMES.map((_, i) => NAMES[(i + r) % NAMES.length])),
    summary, grids, detail, errors: errs
  };
  fs.writeFileSync(OUT, JSON.stringify(report, null, 2));
  log(`\n档位         各块中位(ms)              对 ${BASE} 逐轮%          中位Δ%   亮度网格差`);
  for (const x of summary) log(`${x.cfg.padEnd(12)} ${x.blocks.join(' ').padEnd(26)} ${x.vsBasePct.join(' ').padEnd(24)} ${String(x.medianVsBasePct).padStart(6)}%  ${x.gridVsBase}`);
  log(`\n${BASE} 各块中位（同页热漂移诊断）：` + res[BASE].join(' '));
  log('报错：' + (errs.length ? errs.slice(0, 3).join(' | ') : '无'));
})().catch(async e => {
  log('FAILED: ' + e.message);
  if (browser) { try { await browser.close(); } catch { } }
  process.exit(1);
});
