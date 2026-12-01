/* 逐段真实截图 + 移动端；机位等待 ≥2s，不使用缓存或伪造图像。 */
const { chromium } = require('../../toolkit/base/node_modules/playwright');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'subject-spec.json'), 'utf8'));
const repo = path.resolve(__dirname, '../..');
const file = path.resolve(repo, SPEC.deliverable);
const out = path.join(__dirname, 'evidence');
let browser = null;
(async () => {
  fs.mkdirSync(out, { recursive: true });
  browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: path.join(out, 'final-overview.png') });
  for (let i = 0; i < SPEC.stages; i++) {
    await page.locator(`#steps [data-stage="${i}"]`).click();
    await page.waitForTimeout(2100);
    await page.screenshot({ path: path.join(out, 'final-stage-' + i + '.png') });
  }
  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await mobile.goto(pathToFileURL(file).href);
  await mobile.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await mobile.waitForTimeout(2500);
  await mobile.screenshot({ path: path.join(out, 'final-mobile.png') });
  process.stdout.write(JSON.stringify({ overview: true, stages: SPEC.stages, mobile: true, out }) + '\n', () => process.exit(0));
})().catch(async e => {
  console.error(e.stack || e);
  try { if (browser) await browser.close(); } catch { }
  process.exit(1);
});
