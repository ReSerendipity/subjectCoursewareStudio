/* 合并等价性判定：在指定滑块状态下冻结同一帧，比较改前/改后的画面。
   不能用「可见网格数」比：合并后一个网格代表原来几十个，数量必然下降，那不代表画面变了。
   用法：node politics-merge-parity.cjs  （改前=仓库产物，改后=工作区新构建） */
const { chromium } = require('./build/node_modules/playwright');
const path = require('node:path'), fs = require('node:fs'), { pathToFileURL } = require('node:url');
const ROOT = path.resolve(__dirname, '..');
const OLD = '.';
const NEW = path.join(ROOT, '课件', '高中-政治-社会再生产.html');

const CASES = [
  { 名: '供给足需求少', values: { production: 100, demand: 5 } },
  { 名: '供给缺需求多', values: { production: 5, demand: 100 } },
  { 名: '中间态', values: { production: 60, demand: 55 } },
];

const freeze = () => new Promise(res => {
  let pending = null;
  window.requestAnimationFrame = cb => { pending = cb; return 1; };
  window.cancelAnimationFrame = () => { pending = null; };
  const t0 = performance.now();
  const wait = () => { if (pending || performance.now() - t0 > 2500) return go(); setTimeout(wait, 16); };
  const go = () => {
    if (!pending) return res(null);
    const T = performance.now() + 500;
    const drive = () => { const cb = pending; pending = null; if (cb) cb(T); };
    lessonApp.state.elapsed = 0;
    for (let i = 0; i < 8; i++) drive();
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
    res({ grid: g, canvas: [w, h] });
  };
  wait();
});

async function shot(browser, url, c) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push('' + e));
  await page.goto(url);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await page.waitForTimeout(3000);
  await page.evaluate(v => {
    const set = (id, x) => { const el = document.getElementById(id); if (!el) return; el.value = String(x); el.dispatchEvent(new Event('input', { bubbles: true })); };
    set('control-production', v.production); set('control-demand', v.demand);
    lessonApp.state.playing = true;
  }, c.values);
  await page.waitForTimeout(2500);
  const r = await page.evaluate(freeze);
  await page.close();
  if (!r) throw new Error(c.名 + '：没捕获到动画回调');
  if (errs.length) throw new Error(c.名 + '：页面报错 ' + errs[0].slice(0, 120));
  return r;
}

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const rows = [];
  try {
    for (const c of CASES) {
      const a = await shot(browser, 'file:///' + OLD.replace(/\\/g, '/'), c);
      const b = await shot(browser, pathToFileURL(process.env.PARITY_CONTROL === '1' ? OLD : NEW).href, c);
      const d = a.grid.map((v, i) => Math.abs(v - b.grid[i]));
      const mean = +(d.reduce((x, y) => x + y, 0) / d.length).toFixed(3);
      const over2 = d.filter(v => v > 2).length;
      rows.push({ 用例: c.名, 平均差: mean, 最大差: +Math.max(...d).toFixed(1), 大于2的格子: over2 + '/1536', 画布: a.canvas });
      console.log(`${c.名.padEnd(14)}｜平均差 ${mean}/255 最大 ${Math.max(...d).toFixed(1)}｜>2 的格子 ${over2}/1536`);
    }
  } finally { await browser.close(); }
  const worst = Math.max(...rows.map(r => r.平均差));
  fs.writeFileSync(path.join(__dirname, process.env.PARITY_OUT || 'politics-merge-parity.json'), JSON.stringify({ 方法: '同一滑块状态下接管 rAF、时钟归零冻结同一帧，readPixels 出 48×32 亮度网格；改前=仓库产物，改后=静态合并新构建', rows, 判定: worst <= 0.5 ? '画面等价' : '有可见差异，需回查' }, null, 2));
  console.log('\n判定：' + (worst <= 0.5 ? '画面等价（最大平均差 ' + worst + '/255）' : '★有可见差异（' + worst + '/255），合并改变了画面'));
  process.exitCode = worst <= 0.5 ? 0 : 1;
})().catch(e => { console.error(e.message || e); process.exitCode = 1; });

