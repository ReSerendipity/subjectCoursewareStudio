/* 读取新课产物真实 composer pass 尺寸，比较首帧与同尺寸 resize。 */
const { chromium } = require('../../toolkit/base/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'subject-spec.json'), 'utf8'));
const file = path.resolve(__dirname, '../..', SPEC.deliverable);
const snap = () => {
  const composer = window.__post && window.__post.composer;
  if (!composer) return { error: '取不到 composer' };
  return {
    canvas: [window.lessonApp.renderer.domElement.width, window.lessonApp.renderer.domElement.height],
    passes: composer.passes.map(p => {
      const kind = p.ssaoRenderTarget ? 'SSAO' : p.renderTargetsHorizontal ? 'Bloom' : p.scene !== undefined ? 'Render' : 'Output';
      let w = p.width, h = p.height;
      if (typeof w !== 'number') {
        const rt = (p.renderTargetsHorizontal && p.renderTargetsHorizontal[0]) || p.renderTargetBright || p.renderTarget;
        w = rt && rt.width; h = rt && rt.height;
        if (p.renderTargetsHorizontal) { w *= 2; h *= 2; }
      }
      return { kind, w: w || null, h: h || null, ratio: w ? +(w / innerWidth).toFixed(3) : null };
    })
  };
};
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', e => errors.push(e.message));
    await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
    await page.waitForTimeout(1500);
    const init = await page.evaluate(snap);
    await page.evaluate(() => window.dispatchEvent(new Event('resize')));
    await page.waitForTimeout(900);
    const after = await page.evaluate(snap);
    const bad = [];
    if (init.error || after.error) bad.push(init.error || after.error);
    else init.passes.forEach((p, i) => {
      const q = after.passes[i];
      if (p.ratio === null || !q || p.kind !== q.kind || q.ratio === null) { if (p.kind === 'SSAO' || p.kind === 'Bloom') bad.push(p.kind + ' 档位不可测'); return; }
      if (Math.abs(p.ratio - q.ratio) > .002) bad.push(`${p.kind} ${p.ratio}→${q.ratio}`);
    });
    const result = {
      file: SPEC.deliverable,
      sha256: crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),
      viewport: [1440, 1080], init, after, inconsistent: bad, pageErrors: errors,
      ok: bad.length === 0 && errors.length === 0
    };
    fs.writeFileSync(path.join(__dirname, 'evidence/post-chain-audit.json'), JSON.stringify(result, null, 2) + '\n');
    process.stdout.write(JSON.stringify({ ok: result.ok, init: init.passes, after: after.passes, inconsistent: bad, pageErrors: errors }) + '\n', () => process.exit(result.ok ? 0 : 1));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.stack || e); process.exitCode = 1; });
