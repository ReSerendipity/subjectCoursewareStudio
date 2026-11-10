// 合成氨蛋仔漫游 · 性能测试（无初版基线，NO_ORIGINAL）
const path = require('path'), fs = require('fs');
const subjects = require(path.join(__dirname, '../../toolkit/bench/subjects.cjs'));
const { LIST, ARTIFACT_NAME } = subjects;
const eggy = LIST.find(s => s.id === 'eggy');
const AN = ARTIFACT_NAME;
const FILE = path.join(__dirname, '../../courseware/', AN(eggy));
if (!fs.existsSync(FILE)) { console.error('产物不存在：' + FILE); process.exit(1); }

let playwrightCore;
try { playwrightCore = require(path.join(__dirname, '../../toolkit/base/node_modules/playwright-core')); } catch {
 try { playwrightCore = require('playwright-core'); } catch { console.error('无法加载 playwright-core'); process.exit(1); }
}
const { chromium } = playwrightCore;

(async function run() {
 const browser = await chromium.launch({ channel: 'chrome', headless: true });
 const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
 await page.goto('file://' + FILE);
 await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', { timeout: 30000 });
 await page.waitForTimeout(2000);

 // rAF 中位数（切换至漫游模式以获得完整场景负载）
 await page.click('#mode-game');
 await page.waitForTimeout(500);
 const rafTimes = await page.evaluate(() => new Promise(resolve => {
  const times = []; let last = 0;
  function measure(ts) {
   if (last) times.push(ts - last);
   if (times.length >= 60) { resolve(times.slice(10)); return; }
   last = ts;
   requestAnimationFrame(measure);
  }
  requestAnimationFrame(measure);
 }));

 // 简单冻结：接管 rAF 并用固定时间戳驱动渲染
 const frozenTimes = await page.evaluate(() => new Promise(resolve => {
  const gl = document.getElementById('world').getContext('webgl');
  if (!gl || !gl.finish) { resolve([]); return; }
  const finish = gl.finish.bind(gl);
  const times = []; let last = 0;
  function measure() {
   window.lessonApp.renderer.render(window.lessonApp.scene, window.lessonApp.camera);
   const t = performance.now();
   finish();
   const ft = performance.now();
   if (last) times.push(ft - last);
   last = ft;
   if (times.length >= 20) { resolve(times); return; }
   requestAnimationFrame(measure);
  }
  requestAnimationFrame(measure);
 }));

 function median(arr) {
  if (!arr.length) return 0;
  const s = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
 }

 const result = {
  artifact: AN(eggy),
  noBaseline: true,
  baselineNote: '无配对初版基线（NO_ORIGINAL）',
  rAF_median_ms: Math.round(median(rafTimes) * 100) / 100,
  frozen_gl_finish_median_ms: Math.round(median(frozenTimes) * 100) / 100,
  samples: { rAF: rafTimes.length, frozen: frozenTimes.length },
  mode: 'game-mode (漫游模式)'
 };

 fs.writeFileSync(path.join(__dirname, 'evidence/perf.json'), JSON.stringify(result, null, 2));
 console.log('perf.json written');
 console.log('  rAF median: ' + result.rAF_median_ms + ' ms (' + result.samples.rAF + ' samples)');
 if (result.frozen_gl_finish_median_ms > 0)
  console.log('  frozen gl.finish median: ' + result.frozen_gl_finish_median_ms + ' ms (' + result.samples.frozen + ' samples)');
 else console.log('  frozen gl.finish: N/A (headless WebGL finish unavailable)');
 console.log('  无配对初版基线（NO_ORIGINAL）');

 await browser.close();
})().catch(e => { console.error('PERF CRASH', e); process.exit(1); });
