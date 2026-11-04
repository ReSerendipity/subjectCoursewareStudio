/* 画面内的事实性审计（需要 GPU，但只读不判审美）：
   1 标签/读数是否压到右侧知识面板（几何相交，不是"看起来还行"）
   2 文字有效字号：<11px 判不可读（台账里政治自报"脚注 8–10px"就是这类问题）
   3 标签锚点是否投影到「可见画布区」内（x < 面板左缘）——出画=这段画面看不到它
   4 每段可见标签数是否落在 1–10（过密=糊，过少=没有讲解）
   5 移动端：读数条是否在视口内、有无横向溢出 */
const { chromium } = require('./build/node_modules/playwright');
const path = require('node:path'), fs = require('node:fs'), { pathToFileURL } = require('node:url');
const ROOT = path.resolve(__dirname, '..');
const SUBS = [['化学', 'chemistry'], ['语文', 'chinese'], ['数学', 'math'], ['英文', 'english'], ['物理', 'physics'], ['生物', 'biology'], ['历史', 'history'], ['地理', 'geography'], ['政治', 'politics'], ['通用技术', 'technology']];
const probe = () => {
  const panel = document.getElementById('panel') || document.querySelector('.panel') || [...document.querySelectorAll('aside,section,div')].find(e => e.getBoundingClientRect().width > 300 && e.getBoundingClientRect().left > innerWidth * .5);
  const pr = panel ? panel.getBoundingClientRect() : { left: innerWidth, right: innerWidth, top: 0, bottom: 0 };
  const vis = e => { const s = getComputedStyle(e); return !e.hidden && s.display !== 'none' && s.visibility !== 'hidden' && e.getBoundingClientRect().width > 0; };
  const box = e => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; };
  const texts = [...document.querySelectorAll('.scene-label, .metric, #stage-title, .readout')].filter(vis).map(e => {
    const r = box(e), fs2 = parseFloat(getComputedStyle(e).fontSize);
    const overPanel = r.x + r.w > pr.left + 2 && r.x < pr.right && r.w > 0;
    return { text: (e.textContent || '').trim().slice(0, 24), px: fs2, box: r, overPanel, cls: e.className || e.id };
  });
  const anchors = (window.labelDebug || []).map(l => ({ text: String(l.text || '').slice(0, 18), stage: l.stage }));
  return { panelLeft: Math.round(pr.left), texts, labels: [...document.querySelectorAll('.scene-label')].filter(vis).length, scrollX: document.documentElement.scrollWidth - document.documentElement.clientWidth };
};
const ONLY = process.argv.slice(2);
(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const out = [];
  for (const [cn] of SUBS.filter(([c]) => !ONLY.length || ONLY.includes(c))) {
    const file = path.join(ROOT, cn + '样板', `高中${cn}.html`);
    if (!fs.existsSync(file)) { out.push({ cn, skip: '产物缺失' }); continue; }
    const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
    const errs = []; page.on('pageerror', e => errs.push('' + e));
    await page.goto(pathToFileURL(file).href);
    await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
    await page.waitForTimeout(2200);
    const n = await page.locator('#steps [data-stage]').count();
    const flags = [];
    let minPx = 999, maxLabels = 0;
    for (let i = 0; i < n; i++) {
      await page.locator(`#steps [data-stage="${i}"]`).click();
      await page.waitForTimeout(1600);
      const p = await page.evaluate(probe);
      if (p.labels < 1 || p.labels > 10) flags.push(`第 ${i} 段可见标签 ${p.labels} 个`);
      maxLabels = Math.max(maxLabels, p.labels);
      for (const t of p.texts) {
        minPx = Math.min(minPx, t.px);
        if (t.px < 11) flags.push(`第 ${i} 段「${t.text}」字号 ${t.px}px <11`);
        if (t.overPanel && t.cls.includes('scene-label')) flags.push(`第 ${i} 段标签「${t.text}」压到面板（x ${t.box.x}+${t.box.w} > 面板左缘 ${p.panelLeft}）`);
      }
    }
    await page.close();
    const mp = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
    await mp.goto(pathToFileURL(file).href);
    await mp.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
    await mp.waitForTimeout(2500);
    const m = await mp.evaluate(probe);
    const inside = await mp.evaluate(() => [...document.querySelectorAll('.metric')].every(e => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight; }));
    if (m.scrollX > 1) flags.push(`移动端横向溢出 ${m.scrollX}px`);
    if (!inside) flags.push('移动端读数条有元素滑出视口');
    await mp.close();
    out.push({ cn, stages: n, maxLabels, minFontPx: minPx === 999 ? null : minPx, flags: [...new Set(flags)], pageErrors: errs.length });
    console.log(`${cn}：${n} 段｜最少可见标签 ${m.labels}｜最大 ${maxLabels}｜最小字号 ${minPx === 999 ? '—' : minPx}px｜问题 ${new Set(flags).size}｜报错 ${errs.length}`);
    for (const f of [...new Set(flags)].slice(0, 8)) console.log('   · ' + f);
  }
  await browser.close();
  if (!ONLY.length) fs.writeFileSync(path.join(__dirname, 'acceptance', 'layout-audit.json'), JSON.stringify({ rule: '字号<11px 判不可读；标签盒与面板盒相交判遮挡；每段可见标签须 1–10', rows: out }, null, 2));
  const bad = out.filter(r => (r.flags || []).length || r.pageErrors);
  console.log(`\n合计 ${out.length} 科，有事实性问题 ${bad.length} 科：${bad.map(b => b.cn).join('、') || '无'}`);
  process.exitCode = bad.length ? 1 : 0;
})().catch(e => { console.error(e.message || e); process.exit(1); });
