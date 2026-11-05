/* 「上部那片黑到底是什么」的归因探针（第二版）。
   第一版用接管 rAF + 冻结时钟的方法，结果自打嘴巴：冻结帧算出上部近黑 71.8%，
   同一科同一段的取景图只有 7.7%——冻结帧根本不是用户看到的那张图，拿它归因等于胡说。
   所以这版以 PNG 为准：先从真实截图里找出发黑的像素，再回到「机位已沉降」的实时页面
   对这些坐标打射线。截图与射线之间不再有任何改状态的动作，机位是静的。 */
const { chromium } = require('../build/node_modules/playwright');
const path = require('node:path'), fs = require('node:fs'), { pathToFileURL } = require('node:url');
const REG = require('../subjects.cjs');
const { readPng } = require('../png-luma.cjs');
const ROOT = path.resolve(__dirname, '..', '..');
const MAP = { 英文: 'english', 语文: 'chinese', 数学: 'math', 生物: 'biology', 物理: 'physics', 化学: 'chemistry' };
const cn = process.argv[2] || '英文';
const stages = (process.argv[3] || '0').split(',').map(Number);
const PANEL_RIGHT = .64, TOP = .4, THRESH = 10;

/* 从 PNG 里取「可见区 + 画面上部 40%」内的黑像素，并分散挑 6 个采样点 */
function darkPoints(file, vw, vh) {
  const { w, h, ch, px } = readPng(file);
  const xMax = Math.floor(w * PANEL_RIGHT), yMax = Math.floor(h * TOP);
  const cand = [];
  for (let y = 0; y < yMax; y += 4) for (let x = 0; x < xMax; x += 4) {
    const o = (y * w + x) * ch, l = ch === 1 ? px[o] : px[o] * .299 + px[o + 1] * .587 + px[o + 2] * .114;
    if (l < THRESH) cand.push([x, y, +l.toFixed(1)]);
  }
  let dark = 0, tot = 0;
  for (let y = 0; y < yMax; y += 4) for (let x = 0; x < xMax; x += 4) { const o = (y * w + x) * ch; tot++; if ((ch === 1 ? px[o] : px[o] * .299 + px[o + 1] * .587 + px[o + 2] * .114) < THRESH) dark++; }
  const picks = [];
  for (let i = 0; i < cand.length && picks.length < 6; i++) {
    const p = cand[Math.floor(i * cand.length / Math.max(1, Math.min(cand.length, 6)))];
    if (p && !picks.some(q => Math.abs(q[0] - p[0]) < w * .07 && Math.abs(q[1] - p[1]) < h * .07)) picks.push(p);
  }
  return { pct: +(100 * dark / tot).toFixed(1), n: dark, picks: picks.map(([x, y, l]) => [x / w * vw, y / h * vh, l]) };
}

const raycast = (pts) => {
  const T = window.THREE, scene = window.lessonApp.scene, camera = window.lessonApp.camera;
  scene.updateMatrixWorld(true);
  const ray = new T.Raycaster();
  const texLuma = m => {
    if (!m || !m.map || !m.map.image) return null;
    const img = m.map.image, c = document.createElement('canvas'); c.width = 48; c.height = 48;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0, 48, 48);
    const d = x.getImageData(0, 0, 48, 48).data; let s = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { s += d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114; n++; }
    return +(s / n).toFixed(1);
  };
  return pts.map(([cssX, cssY, l]) => {
    /* 截图是 CSS 像素、原点在左上；NDC 的 y 向上，所以要 1-2y */
    ray.setFromCamera(new T.Vector2(cssX / innerWidth * 2 - 1, -(cssY / innerHeight * 2 - 1)), camera);
    const hs = ray.intersectObjects(scene.children, true).filter(o => o.object.visible);
    if (!hs.length) return { 屏位: [Math.round(cssX), Math.round(cssY)], luma: l, 命中: '真空（那里没有任何物体）' };
    const o = hs[0], m = Array.isArray(o.object.material) ? o.object.material[0] : o.object.material, fog = scene.fog;
    const f = fog && fog.near !== undefined ? Math.max(0, Math.min(1, (o.distance - fog.near) / (fog.far - fog.near))) : (fog ? 0 : 0);
    return {
      屏位: [Math.round(cssX), Math.round(cssY)], luma: l,
      命中: (o.object.name || (o.object.parent && o.object.parent.name) || o.object.geometry.type),
      距离: +o.distance.toFixed(1), 受光: !!m.isMeshStandardMaterial,
      材质色: m.color ? '#' + m.color.getHexString() : '-', 贴图均亮: texLuma(m),
      雾占比: +(f * 100).toFixed(0) + '%', 发光: m.emissive ? '#' + m.emissive.getHexString() : '-'
    };
  });
};

(async () => {
  const file = path.join(ROOT, REG.ARTIFACT(cn));
  const LOG = path.join(__dirname, 'blackmap-' + MAP[cn] + '.log');
  const say = m => fs.appendFileSync(LOG, new Date().toISOString().slice(11, 19) + ' ' + m + '\n');
  fs.writeFileSync(LOG, '');
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const out = [];
  try {
    for (const s of stages) {
      /* 视口必须和取景图一致（1440x1080），否则机位构图不同，射线打到的是另一张图上的东西 */
      const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
      const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 100)));
      await page.goto(pathToFileURL(file).href);
      await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 180000 });
      await page.waitForTimeout(2500);
      if (s > 0) { await page.locator(`#steps [data-stage="${s}"]`).click(); await page.waitForTimeout(2600); }
      const tmp = path.join(__dirname, 'blackmap-tmp.png');
      await page.screenshot({ path: tmp });
      const d = darkPoints(tmp, 1440, 1080);
      /* 机位漂移哨兵：同一段的取景图与本次截图若近黑比例差很多，说明相机还没沉降，
         这批射线坐标对应的并不是用户看到的那张构图，结论作废重跑。 */
      const ref = path.join(__dirname, cn, s === 0 ? '0-全景.png' : (s + 1) + '-段.png');
      const base = fs.existsSync(ref) ? darkPoints(ref, 1440, 1080).pct : null;
      const drift = base === null ? null : +(d.pct - base).toFixed(1);
      say(`${cn} 第 ${s} 段 上部近黑 ${d.pct}%（本次截图）vs ${base}%（取景存档）漂移 ${drift}`);
      if (base !== null && Math.abs(drift) > 8) throw new Error(`${cn} 第 ${s} 段截图与存档近黑比例差 ${drift} 个百分点，机位未对齐，归因作废`);
      const hits = d.picks.length ? await page.evaluate(raycast, d.picks) : [];
      const row = { stage: s, topDarkPct: d.pct, 存档同指标: base, darkSamples: d.n, hits, pageErrors: errs };
      out.push(row);
      console.log(`${cn} 第 ${s} 段：取景图上部近黑 ${d.pct}%（存档 ${base}%，漂移 ${drift}）｜黑采样 ${d.n} 个`);
      for (const h of hits) console.log('   ' + JSON.stringify(h));
      await page.close();
    }
    await browser.close();
  } catch (e) {
    say('失败：' + String(e).slice(0, 160));
    await browser.close().catch(() => { });
    throw e;
  }
  fs.writeFileSync(path.join(__dirname, 'blackmap-' + MAP[cn] + '.json'), JSON.stringify({ method: '取景 PNG 里取可见区上部 40% 的 luma<10 像素，再在机位已沉降的实时页面对同一坐标打射线（冻结帧法已废弃：它算出的近黑比例与取景图差 9 倍）', rows: out }, null, 2));
})().catch(e => { console.error(e); process.exitCode = 1; });
