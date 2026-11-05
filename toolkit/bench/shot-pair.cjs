/* 改前/改后同段对照图：左右并排 + 差值放大图，用来「看见」性能改动落在画面哪里。
   平均亮度差能告诉我们总体偏移量，但看不见偏移发生在哪；差值放大图（|Δ|×8）负责这个。
   用法：node shot-pair.cjs 生物 0,2,5   （改前=仓库产物，改后=工作区新构建） */
const { chromium } = require('./build/node_modules/playwright');
const path = require('node:path'), fs = require('node:fs'), { pathToFileURL } = require('node:url');
const REG = require('./subjects.cjs');
const ROOT = path.resolve(__dirname, '..');
const REPO = process.env.COURSEWARE_REPO || '.';
const { readPng } = require('./png-luma.cjs');
const { writePng } = require('./png-encode.cjs');

const cn = process.argv[2] || '生物';
const stages = (process.argv[3] || '0').split(',').map(Number);
const before = path.join(REPO, 'courseware', REG.ARTIFACT_NAME(cn));
const after = path.join(ROOT, REG.ARTIFACT(cn));
const OUT = path.join(__dirname, 'pair');
const VW = 1280, VH = 800;

async function shot(browser, file, stage) {
  const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push('' + e));
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await page.waitForTimeout(2600);
  if (stage > 0) { await page.locator(`#steps [data-stage="${stage}"]`).click(); await page.waitForTimeout(2400); }
  /* 冻结帧：接管 rAF 并把仿真时钟归零后手动驱动。不冻结的话，两张图比的是
     「两次加载各自的动画相位」，电子流小球的相位差能造出 200+/255 的假差异。 */
  await page.evaluate(() => new Promise(res => {
    let pending = null;
    window.requestAnimationFrame = cb => { pending = cb; return 1; };
    window.cancelAnimationFrame = () => { pending = null; };
    const t0 = performance.now();
    const wait = () => { if (pending || performance.now() - t0 > 2000) return go(); setTimeout(wait, 16); };
    const go = () => {
      if (!pending) return res(false);
      const T = performance.now() + 500;
      const drive = () => { const cb = pending; pending = null; if (cb) cb(T); };
      lessonApp.state.elapsed = 0;
      for (let i = 0; i < 8; i++) drive();
      res(true);
    };
    wait();
  }));
  await page.waitForTimeout(300);
  const buf = await page.screenshot({ type: 'png' });
  await page.close();
  if (errs.length) throw new Error(path.basename(file) + ' 页面报错：' + errs[0].slice(0, 140));
  const p = path.join(OUT, `.tmp-${cn}-${stage}-${path.basename(file).replace(/\W/g, '')}.png`);
  fs.writeFileSync(p, buf);
  return p;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  try {
    for (const st of stages) {
      const a = readPng(await shot(browser, before, st));
      const b = readPng(await shot(browser, after, st));
      if (a.w !== b.w || a.h !== b.h) throw new Error('两张图尺寸不一致，没法逐像素比');
      const w = a.w, h = a.h;
      const two = Buffer.alloc(w * 2 * h * 3), dif = Buffer.alloc(w * h * 3);
      let sum = 0, max = 0, over2 = 0, n = 0;
      const lum = (px, ch, o) => px[o] * .299 + px[o + 1] * .587 + px[o + 2] * .114;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = (y * w + x) * a.ch, o = (y * w * 2 + x) * 3, o2 = (y * w * 2 + w + x) * 3, od = (y * w + x) * 3;
        for (let c = 0; c < 3; c++) { two[o + c] = a.px[i + c]; two[o2 + c] = b.px[i + c]; }
        const d = Math.abs(lum(a.px, a.ch, i) - lum(b.px, a.ch, i));
        sum += d; if (d > max) max = d; if (d > 2) over2++;
        const v = Math.min(255, d * 8); dif[od] = dif[od + 1] = dif[od + 2] = v; n++;
      }
      const f1 = path.join(OUT, `${cn}-s${st}-2up.png`), f2 = path.join(OUT, `${cn}-s${st}-diff.png`);
      writePng(f1, w * 2, h, two, { quant: 1 });
      writePng(f2, w, h, dif, { quant: 2 });
      for (const t of [a.file || '', b.file || '']) if (t && t.includes('.tmp-')) fs.rmSync(t, { force: true });
      console.log(`${cn} 第${st}段｜左=改前 右=改后｜平均亮度差 ${(sum / n).toFixed(3)}/255 最大 ${max.toFixed(1)} >2 的像素 ${(100 * over2 / n).toFixed(2)}%`);
      console.log(`   ${f1}\n   ${f2}`);
    }
  } finally {
    await browser.close();
    for (const f of fs.readdirSync(OUT)) if (f.startsWith('.tmp-')) fs.rmSync(path.join(OUT, f));
  }
})().catch(e => { console.error(e.message || e); process.exitCode = 1; });
