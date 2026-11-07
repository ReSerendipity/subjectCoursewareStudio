/* 性能契约：同会话配对测帧时间，并把「这份数据属于哪个构建」写进证据。
   新学科没有第一轮初版时，参照换成化学样板并在 verdict 里写明——不假装配上了初版。 */
const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
const path = require('node:path'), { pathToFileURL } = require('node:url'), fs = require('node:fs'), crypto = require('node:crypto');
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'subject-spec.json'), 'utf8'));
const REG = require('../subjects.cjs');
const ent = REG.byId.get(SPEC.id);
const newFile = path.resolve(__dirname, '..', '..', SPEC.deliverable);
/* 初版按注册表给：新学科与专题课没有第一轮初版，返回 null 时显式改用质量基准当参照，
   绝不按学科名去猜一个初版（银镜反应若按「化学」去拼，会配到合成氨那节课的旧文件）。 */
const origRel = REG.ORIGINAL(ent);
const oldFile = origRel ? path.resolve(__dirname, '..', '..', origRel) : null;
const refFile = path.resolve(__dirname, '..', '..', REG.SAMPLE_BAR);
const baseline = oldFile && fs.existsSync(oldFile) ? { file: oldFile, role: '第一轮初版' } : { file: refFile, role: '化学基准（本科无第一轮初版，参照它）' };

async function measure(browser, file) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await page.waitForTimeout(3000);
  const batches = [];
  for (let k = 0; k < 3; k++) {
    const d = await page.evaluate(() => new Promise(res => {
      const t = []; let last = performance.now(), n = 0;
      const step = now => { t.push(now - last); last = now; if (++n < 61) requestAnimationFrame(step); else res(t.slice(1)); };
      requestAnimationFrame(step);
    }));
    d.sort((a, b) => a - b); batches.push(+d[Math.floor(d.length / 2)].toFixed(2));
  }
  const cost = await page.evaluate(() => {
    let meshes = 0, tris = 0;
    lessonApp.renderer.info.reset(); lessonApp.renderer.render(lessonApp.scene, lessonApp.camera);
    const calls = lessonApp.renderer.info.render.calls;
    lessonApp.scene.traverse(o => { if (o.isMesh) { meshes++; tris += ((o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); } });
    return { meshes, tris: Math.round(tris), calls };
  });
  await page.close();
  return { batches, cost };
}
const med = a => +a.slice().sort((x, y) => x - y)[a.length >> 1].toFixed(1);

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  try {
    const out = { method: '同会话配对 rAF 帧间隔中位，3×60 帧 ×2 轮，1440×1080，全景段', 参照角色: baseline.role, newB: [], oldB: [] };
    for (let r = 0; r < 2; r++) {
      const n = await measure(browser, newFile), o = await measure(browser, baseline.file);
      out.newB.push(...n.batches); out.oldB.push(...o.batches);
      out.newCost = n.cost; out.oldCost = o.cost;
    }
    out.sha256 = crypto.createHash('sha256').update(fs.readFileSync(newFile)).digest('hex');
    out.new = { medianMs: med(out.newB), minMs: Math.min(...out.newB), maxMs: Math.max(...out.newB), cost: out.newCost };
    out.old = { medianMs: med(out.oldB), minMs: Math.min(...out.oldB), maxMs: Math.max(...out.oldB), cost: out.oldCost };
    delete out.newB; delete out.oldB;
    out.verdict = '新构建中位帧时间 ' + out.new.medianMs + 'ms vs ' + baseline.role + ' ' + out.old.medianMs + 'ms；draw call ' + out.new.cost.calls + ' vs ' + out.old.cost.calls + '，网格 ' + out.new.cost.meshes + ' vs ' + out.old.cost.meshes;
    fs.mkdirSync(path.join(__dirname, 'evidence'), { recursive: true });
    fs.writeFileSync(path.join(__dirname, 'evidence', 'performance-comparison.json'), JSON.stringify(out, null, 2));
    console.log(out.verdict);
    /* 正向闸：新学科不该比参照慢一档以上（帧时间 1.6 倍），超了就停下别往下走 */
    if (out.new.medianMs > out.old.medianMs * 1.6) { console.error('★帧时间超出参照 1.6 倍，性能门未过'); process.exitCode = 1; }
  } finally { await browser.close(); }
})().catch(e => { console.error(e.message || e); process.exit(1); });
