/* 把真实取景帧排成一张验收拼图；图片以 data URL 内嵌，不发起外部请求。 */
const { chromium } = require('../../toolkit/base/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'subject-spec.json'), 'utf8'));
const out = path.join(__dirname, 'evidence');
const frames = [
  ['final-overview.png', '全景'],
  ...Array.from({ length: SPEC.stages }, (_, i) => [`final-stage-${i}.png`, `第 ${i} 段`]),
  ['final-mobile.png', '移动端 390×844']
];
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1480, height: 1000 }, deviceScaleFactor: 1 });
    const cards = frames.map(([file, label]) => {
      const data = fs.readFileSync(path.join(out, file)).toString('base64');
      return `<figure><img src="data:image/png;base64,${data}"><figcaption>${label}</figcaption></figure>`;
    }).join('');
    await page.setContent(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><style>body{margin:0;background:#e8eef1;font-family:system-ui,sans-serif;color:#16323e;padding:24px}h1{font-size:26px;margin:0 0 18px}.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:18px}figure{margin:0;background:white;border-radius:10px;overflow:hidden;box-shadow:0 4px 16px rgba(20,50,60,.14)}img{display:block;width:100%;height:auto}figcaption{padding:10px 14px;font-weight:700;font-size:16px}</style></head><body><h1>楞次定律 · 逐段验收拼图</h1><div class="grid">${cards}</div></body></html>`);
    await page.screenshot({ path: path.join(out, 'contact-sheet.png'), fullPage: true });
    process.stdout.write(JSON.stringify({ frames: frames.length, file: path.join(out, 'contact-sheet.png') }) + '\n', () => process.exit(0));
  } finally { await browser.close(); }
})().catch(e => { console.error(e.stack || e); process.exitCode = 1; });
