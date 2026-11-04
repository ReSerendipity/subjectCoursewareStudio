/* 视觉验收取景器：每科一次页面加载，逐段截图（含全景与移动端），
   并对每张做亮度采样——黑帧/空帧要在这里被抓出来，而不是等用户看到空白图。
   用法：node acceptance-shots.cjs            # 九科全跑
         node acceptance-shots.cjs 化学       # 只跑一科 */
const { chromium } = require('./build/node_modules/playwright');
const path = require('node:path'), fs = require('node:fs'), { pathToFileURL } = require('node:url');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(__dirname, 'acceptance');
const SUBS = [['化学', 10], ['语文', 8], ['数学', 7], ['英文', 7], ['物理', 7], ['生物', 8], ['历史', 8], ['地理', 8], ['政治', 7], ['通用技术', 7]];
const only = process.argv[2];
const { stats } = require('./png-luma.cjs');
/* 亮度从截图文件本身算（见 png-luma.cjs 的说明）；在页面里 readPixels 会读到空缓冲。 */
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const report = [];
  for (const [cn, stages] of SUBS) {
    if (only && only !== cn) continue;
    const file = path.join(ROOT, cn + '样板', '高中' + cn + '.html');
    if (!fs.existsSync(file)) { console.log(cn + '：产物缺失，跳过'); continue; }
    const dir = path.join(OUT, cn); fs.mkdirSync(dir, { recursive: true });
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
    const errs = []; page.on('pageerror', e => errs.push('' + e));
    await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
    await page.waitForTimeout(2500);
    const shots = [];
    await page.screenshot({ path: path.join(dir, '0-全景.png') });
    shots.push({ view: '0-全景', ...stats(path.join(dir, '0-全景.png')) });
    const real = await page.locator('#steps [data-stage]').count();
    for (let i = 1; i < real; i++) {
      await page.locator(`#steps [data-stage="${i}"]`).click();
      await page.waitForTimeout(2200);   // 阻尼机位未到位就截，等于截到过程帧
      const name = (i + 1) + '-段.png';
      await page.screenshot({ path: path.join(dir, name) });
      shots.push({ view: name, ...stats(path.join(dir, name)) });
    }
    await page.close();
    const m = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    await m.goto(pathToFileURL(file).href);
    await m.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
    await m.waitForTimeout(2500);
    await m.screenshot({ path: path.join(dir, '移动端.png') });
    const mob = stats(path.join(dir, '移动端.png'));
    await m.close();
    const all = shots.concat([{ view: '移动端', ...mob }]);
    const dark = all.filter(s => s.mean < 6 || s.darkPct > 60);
    report.push({ cn, ledgerStages: stages, capturedButtons: real, shots: all.length, minMean: Math.min(...all.map(s => s.mean)), darkFrames: dark, pageErrors: errs.length });
    console.log(`${cn}：截 ${all.length} 张（按钮 ${real} 个，台账记 ${stages} 段），最暗均值 ${Math.min(...all.map(s => s.mean))}/255，黑帧 ${dark.length}，页面报错 ${errs.length}`);
  }
  await browser.close();
  const repPath = path.join(OUT, 'shot-report.json');
  /* 单科重跑时合并旧报告，别把另外八科的取景记录覆盖掉 */
  const prev = fs.existsSync(repPath) ? JSON.parse(fs.readFileSync(repPath, 'utf8')).report : [];
  const merged = [...prev.filter(r => !report.some(n => n.cn === r.cn)), ...report].sort((a, b) => SUBS.findIndex(s => s[0] === a.cn) - SUBS.findIndex(s => s[0] === b.cn));
  fs.writeFileSync(repPath, JSON.stringify({ method: '每科一次加载逐段截图；每张解 PNG 算平均亮度，mean<6 或 darkPct>60% 判黑帧', generatedAt: new Date().toISOString(), report: merged }, null, 2));
  const bad = report.filter(r => r.darkFrames.length || r.pageErrors || Math.abs(r.capturedButtons - r.ledgerStages) > 0);
  console.log('\n汇总：' + report.length + ' 科 · 异常 ' + bad.length + ' 科' + (bad.length ? '：' + bad.map(b => b.cn).join('、') : ''));
  for (const b of bad) console.log('  注意 ' + b.cn + '：黑帧 ' + b.darkFrames.length + '，报错 ' + b.pageErrors + '，按钮数 ' + b.capturedButtons + ' vs 台账 ' + b.ledgerStages);
})().catch(e => { console.error(e.message || e); process.exit(1); });
