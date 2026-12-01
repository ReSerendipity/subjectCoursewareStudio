/* 同会话 ABBA 配对：实况 rAF 与冻结帧 gl.finish 两轴，绑定当前产物 SHA。 */
const { chromium } = require('../../toolkit/base/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'subject-spec.json'), 'utf8'));
const repo = path.resolve(__dirname, '../..');
const newFile = path.resolve(repo, SPEC.deliverable);
const oldFile = path.resolve(repo, 'courseware/高中-化学-合成氨的生产流程.html');
const med = a => +a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)].toFixed(2);

async function frozenCost(page) {
  return page.evaluate(() => new Promise(resolve => {
    const original = window.requestAnimationFrame;
    let next = null;
    const fixed = performance.now();
    window.requestAnimationFrame = cb => { next = cb; return 1; };
    setTimeout(() => {
      try {
        if (!next) throw new Error('动画循环没有重新注册 rAF');
        next(fixed);
        const gl = window.lessonApp.renderer.getContext();
        const samples = [];
        for (let i = 0; i < 46; i++) {
          const cb = next; next = null;
          if (!cb) throw new Error('第 ' + i + ' 帧没有回调');
          const a = performance.now();
          cb(fixed);
          gl.finish();
          const b = performance.now();
          if (i >= 6) samples.push(b - a);
        }
        window.requestAnimationFrame = original;
        const sorted = samples.sort((x, y) => x - y);
        resolve({ medianMs: +sorted[Math.floor(sorted.length / 2)].toFixed(2), samples: samples.length });
      } catch (e) {
        window.requestAnimationFrame = original;
        resolve({ error: String(e.message || e) });
      }
    }, 80);
  }));
}

async function measure(browser, file) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await page.goto(pathToFileURL(file).href, { timeout: 90000 });
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
    await page.waitForTimeout(3000);
    const batches = [];
    for (let k = 0; k < 2; k++) {
      const d = await page.evaluate(() => new Promise(resolve => {
        const t = []; let last = performance.now(), n = 0;
        const step = now => { t.push(now - last); last = now; if (++n < 61) requestAnimationFrame(step); else resolve(t.slice(1)); };
        requestAnimationFrame(step);
      }));
      batches.push(med(d));
    }
    const frozen = await frozenCost(page);
    if (frozen.error) throw new Error('冻结帧测量失败：' + frozen.error);
    const cost = await page.evaluate(() => {
      let meshes = 0, tris = 0;
      window.lessonApp.scene.traverse(o => {
        if (!o.isMesh || !o.geometry) return;
        meshes++;
        const p = o.geometry.attributes.position;
        tris += ((o.geometry.index ? o.geometry.index.count : p.count) / 3) * (o.isInstancedMesh ? o.count : 1);
      });
      return { meshes, triangles: Math.round(tris) };
    });
    return { liveMs: med(batches), liveBatches: batches, frozenMs: frozen.medianMs, frozenSamples: frozen.samples, cost, errors };
  } finally {
    await page.close();
  }
}

(async () => {
  if (!fs.existsSync(newFile) || !fs.existsSync(oldFile)) throw new Error('缺少新课产物或化学参照产物');
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  try {
    const rounds = [];
    for (let r = 0; r < 4; r++) {
      const order = r % 2 === 0 ? [['new', newFile], ['old', oldFile]] : [['old', oldFile], ['new', newFile]];
      const got = {};
      for (const [name, file] of order) got[name] = await measure(browser, file);
      rounds.push({ round: r + 1, order: order.map(x => x[0]), new: got.new, old: got.old, deltaLive: +(got.new.liveMs - got.old.liveMs).toFixed(2), deltaFrozen: +(got.new.frozenMs - got.old.frozenMs).toFixed(2) });
      console.log(JSON.stringify({ round: r + 1, newLive: got.new.liveMs, oldLive: got.old.liveMs, newFrozen: got.new.frozenMs, oldFrozen: got.old.frozenMs }));
    }
    const newLive = med(rounds.map(r => r.new.liveMs));
    const oldLive = med(rounds.map(r => r.old.liveMs));
    const newFrozen = med(rounds.map(r => r.new.frozenMs));
    const oldFrozen = med(rounds.map(r => r.old.frozenMs));
    const sha256 = crypto.createHash('sha256').update(fs.readFileSync(newFile)).digest('hex');
    const out = {
      method: '同会话 ABBA 4 轮；1440×1080；每文件 2×60 rAF；冻结固定时间戳 rAF + 46 帧 gl.finish（6 预热）',
      baselineRole: '已验收化学·合成氨的生产流程',
      sha256,
      new: { medianLiveMs: newLive, medianFrozenMs: newFrozen, cost: rounds[0].new.cost },
      old: { medianLiveMs: oldLive, medianFrozenMs: oldFrozen, cost: rounds[0].old.cost },
      pairedMedianDelta: { liveMs: med(rounds.map(r => r.deltaLive)), frozenMs: med(rounds.map(r => r.deltaFrozen)) },
      rounds,
      verdict: ''
    };
    out.verdict = `新课实况 ${newLive}ms / 冻结 ${newFrozen}ms；化学参照 ${oldLive}ms / ${oldFrozen}ms；配对差 ${out.pairedMedianDelta.liveMs}ms / ${out.pairedMedianDelta.frozenMs}ms`;
    fs.writeFileSync(path.join(__dirname, 'evidence/performance-comparison.json'), JSON.stringify(out, null, 2) + '\n');
    console.log(out.verdict);
    const errors = rounds.flatMap(r => [...r.new.errors, ...r.old.errors]);
    if (errors.length) throw new Error('性能测量出现页面错误：' + errors.join('; '));
    if (newLive > oldLive * 1.6 || newFrozen > oldFrozen * 1.6) {
      console.error('★性能门未过：新课任一轴超过化学参照 1.6 倍');
      process.exitCode = 1;
    }
    process.stdout.write('', () => process.exit(process.exitCode || 0));
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e.stack || e); process.exitCode = 1; });
