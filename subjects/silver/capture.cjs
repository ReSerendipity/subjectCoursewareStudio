/* 逐段截图 + 移动端：交给用户做视觉验收的证据（闸门 11）。 */
const { chromium } = (function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
const fs = require('node:fs'), path = require('node:path'), { pathToFileURL } = require('node:url');
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'subject-spec.json'), 'utf8'));
const file = path.resolve(__dirname, '..', '..', SPEC.deliverable), out = path.join(__dirname, 'evidence');
let browser = null;
(async () => {
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 } });
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(out, 'final-overview.png') });
  for (let i = 0; i < SPEC.stages; i++) {
    await page.locator('#steps [data-stage="' + i + '"]').click();
    await page.waitForTimeout(2000);  // 早于 1.5s 的截图不可用（阻尼机位还没到位）
    await page.screenshot({ path: path.join(out, 'final-stage-' + i + '.png') });
  }
  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
  await m.goto(pathToFileURL(file).href);
  await m.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await m.waitForTimeout(2500);
  await m.screenshot({ path: path.join(out, 'final-mobile.png') });
  await browser.close();
  console.log('截图已出：' + out);
})().catch(async e => { console.error('截图失败：' + (e.message || e)); try { await browser.close(); } catch { } process.exit(1); });
