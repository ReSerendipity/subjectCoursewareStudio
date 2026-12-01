/* 对真实取景 PNG 计算可见画布边缘密度，记录三轮丰富度证据。 */
const { chromium } = require('../../toolkit/base/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');
const { readPng } = require('../../toolkit/bench/png-luma.cjs');
const [tag, artifact] = process.argv.slice(2);
if (!tag || !artifact) throw new Error('用法：node density-log.cjs <tag> <artifact.html>');
const out = path.join(__dirname, 'evidence');
const file = path.resolve(artifact);
const screenshot = path.join(out, 'density-' + tag + '.png');
function density(png) {
  const { w, h, ch, px } = readPng(png);
  const step = 3, x1 = Math.floor(w * .64);
  let edge = 0, n = 0;
  const lum = (x, y) => { const o = (y * w + x) * ch; return ch === 1 ? px[o] : px[o] * .299 + px[o + 1] * .587 + px[o + 2] * .114; };
  for (let y = 1; y < h - 1; y += step) for (let x = 1; x < x1 - 1; x += step) {
    const v = lum(x, y);
    if (Math.abs(lum(x + step, y) - v) > 18 || Math.abs(lum(x, y + step) - v) > 18) edge++;
    n++;
  }
  return +(100 * edge / n).toFixed(1);
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: screenshot });
  } finally { await browser.close(); }
  const medianEdgePct = density(screenshot);
  const chemistryRefPct = 34.7;
  const row = {
    tag,
    artifact: path.basename(file),
    artifactSha256: crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),
    screenshot: path.basename(screenshot),
    medianEdgePct,
    chemistryRefPct,
    pctOfChemistry: +(100 * medianEdgePct / chemistryRefPct).toFixed(1),
    source: 'Playwright 真实 overview PNG；可见区 x<64%；step=3；相邻灰阶差>18'
  };
  const target = path.join(out, 'density-passes.json');
  const rows = fs.existsSync(target) ? JSON.parse(fs.readFileSync(target, 'utf8')) : [];
  const next = rows.filter(r => r.tag !== tag).concat(row).sort((a, b) => a.tag.localeCompare(b.tag));
  fs.writeFileSync(target, JSON.stringify(next, null, 2) + '\n');
  process.stdout.write(JSON.stringify(row) + '\n', () => process.exit(0));
})().catch(e => { console.error(e.stack || e); process.exit(1); });
