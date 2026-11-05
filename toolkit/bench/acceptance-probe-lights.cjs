const { chromium } = require('../build/node_modules/playwright');
const path = require('node:path'), { pathToFileURL } = require('node:url');
const REG = require('../subjects.cjs');
const ROOT = path.resolve(__dirname, '..', '..');
const cn = process.argv[2] || '英文';
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
    await page.goto(pathToFileURL(path.join(ROOT, REG.ARTIFACT(cn))).href);
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 180000 });
    await page.waitForTimeout(2500);
    const r = await page.evaluate(() => {
      const out = [];
      window.lessonApp.scene.traverse(o => {
        if (!o.isLight) return;
        const p = o.position.toArray().map(v => +v.toFixed(1));
        out.push({ 类: o.type, 名: o.name || (o.parent && o.parent.name) || '-', 强度: +o.intensity.toFixed(2), 色: o.color ? '#' + o.color.getHexString() : '-', 位: p.join(','), 投影: !!o.castShadow, 可见: !!o.visible });
      });
      return { 灯数: out.length, rows: out, 曝光: window.lessonApp.renderer.toneMappingExposure, 映射: window.lessonApp.renderer.toneMapping, 传统光: window.lessonApp.renderer.useLegacyLights };
    });
    console.log(JSON.stringify(r, null, 1));
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
