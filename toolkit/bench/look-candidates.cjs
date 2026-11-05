/* 画面候选试样：把「还能再省哪一刀」做成看得见、量得出的编号选项。
   每一刀都是运行时注入（按材质色/类型找对象），不动产物源码，也不动上一轮已定的三处改动；
   每个候选同时给两个数：透明层覆盖（省了多少屏）与 stage0 截图（画面长什么样）。
   用法：node look-candidates.cjs [科目=生物] [段=0] */
const { chromium } = require('./build/node_modules/playwright');
const path = require('node:path'), fs = require('node:fs'), { pathToFileURL } = require('node:url');
const REG = require('./subjects.cjs');
const ROOT = path.resolve(__dirname, '..');
const cn = process.argv[2] || '生物';
const STAGE = +(process.argv[3] || 0);
const SRC = path.join(ROOT, REG.ARTIFACT(cn));
const OUTDIR = path.join(__dirname, 'look');
const VARDIR = path.join(__dirname, 'android', 'variant-root', 'courseware');
const W = 1280, H = 800;

/* 注入体：hideByColor / scaleSprite / tunePoints 三种动作，都写 document.title 回命中数（可证伪） */
const inj = body => `<script>setTimeout(()=>{const a=window.lessonApp;if(!a||!a.scene)return setTimeout(arguments.callee,300);${body}},3500);</script>`;
const C = {
  c0: { 名: '现状（本轮三处已改）', body: `document.title='现状';` },
  c1: {
    名: '① 撤内壳 envelopeInner，α 折进外壳',
    body: `let n=0;a.scene.traverse(o=>{if(o.isMesh){const m=Array.isArray(o.material)?o.material:[o.material];if(m[0]&&m[0].color&&m[0].color.getHexString()==='c9ffe9'){o.visible=false;n++;}if(m[0]&&m[0].color&&m[0].color.getHexString()==='a9f2dd'){m[0].opacity=.105;}}});document.title='撤内壳 '+n+' 个';`
  },
  c2: {
    名: '② 太阳晕缩到 0.72 并提不透明',
    body: `let n=0;a.scene.traverse(o=>{if(o.isSprite&&o.material.color.getHexString()==='ffd27a'){o.scale.multiplyScalar(.72);o.material.opacity=1;n++;}});document.title='太阳晕缩放 '+n+' 个';`
  },
  c3: {
    名: '③ 雾团 5→3，α 按比例补回',
    body: `const s=[];a.scene.traverse(o=>{if(o.isSprite&&o.material.color.getHexString()==='8fe8c0')s.push(o);});s.forEach((o,i)=>{if(i>=3){o.visible=false;}else o.material.opacity*=1.667;});document.title='雾团留 3 撤 '+(s.length-3);`
  },
  c4: {
    名: '④ 景深粒子尺寸 ×0.7',
    body: `let n=0;a.scene.traverse(o=>{if(o.isPoints&&o.material.size){o.material.size*=.7;n++;}});document.title='粒子缩径 '+n+' 组';`
  },
  c5: {
    名: '①+②+③+④ 全做',
    body: `let n=0;a.scene.traverse(o=>{const m=Array.isArray(o.material)?o.material:[o.material];if(o.isMesh&&m[0]&&m[0].color){const h=m[0].color.getHexString();if(h==='c9ffe9'){o.visible=false;n++;}if(h==='a9f2dd')m[0].opacity=.105;}if(o.isSprite){const h=o.material.color.getHexString();if(h==='ffd27a'){o.scale.multiplyScalar(.72);o.material.opacity=1;}if(h==='8fe8c0')o.material.opacity*=1.667;}if(o.isPoints&&o.material.size)o.material.size*=.7;});const s=[];a.scene.traverse(o=>{if(o.isSprite&&o.material.color.getHexString()==='8fe8c0')s.push(o);});s.forEach((o,i)=>{if(i>=3)o.visible=false;});document.title='全做 撤内壳 '+n;`
  },
};

/* 覆盖度普查（与 probe-transp 同口径：包围盒投影，只用于排序与相对比较） */
const census = ([w, h]) => {
  const s = window.lessonApp.scene, cam = window.lessonApp.camera, V = cam.position.constructor;
  s.updateMatrixWorld(true); cam.updateMatrixWorld(true);
  const CORN = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
  let screens = 0, objs = 0;
  /* Points 的覆盖必须逐点算：整个点云的外接矩形跟「混合了多少像素」没关系，
     改小 material.size 时外接矩形一动不动，用包围盒口径就会把这一刀测成 0 收益。 */
  const pointScreens = o => {
    const g = o.geometry; if (!g || !g.attributes.position) return 0;
    const n = g.attributes.position.count, sz = o.material.size || 1;
    const half = Math.tan((cam.fov * Math.PI / 180) / 2);
    const attenuate = o.material.sizeAttenuation !== false;
    let acc = 0;
    for (let i = 0; i < n; i++) {
      const p = new V(g.attributes.position.getX(i), g.attributes.position.getY(i), g.attributes.position.getZ(i));
      p.applyMatrix4(o.matrixWorld);
      const view = p.clone().applyMatrix4(cam.matrixWorldInverse);
      const d = Math.abs(view.z); if (!(d > 0.01) || d > (cam.far || 1000)) continue;
      const px = attenuate ? sz * (h / (2 * half * d)) : sz;
      acc += Math.min(px, w) * Math.min(px, h);
    }
    return acc / (w * h);
  };
  s.traverse(o => {
    if (!(o.isMesh || o.isSprite || o.isPoints) || !o.visible) return;
    const m = Array.isArray(o.material) ? o.material[0] : o.material;
    if (!m || !m.transparent) return;
    objs++;
    if (o.isPoints) { screens += pointScreens(o); return; }
    let lb;
    if (o.isSprite) { const sx = (o.scale.x || 1) / 2, sy = (o.scale.y || 1) / 2; lb = { min: { x: -sx, y: -sy, z: 0 }, max: { x: sx, y: sy, z: 0 } }; }
    else if (o.geometry) { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); lb = o.geometry.boundingBox; }
    if (!lb) return;
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, seen = false;
    for (const [a, b, c] of CORN) {
      const p = new V(a ? lb.max.x : lb.min.x, b ? lb.max.y : lb.min.y, c ? lb.max.z : lb.min.z);
      p.applyMatrix4(o.matrixWorld).project(cam);
      if (!isFinite(p.x) || !isFinite(p.y) || p.z > 1 || p.z < -1) continue;
      const px = (p.x + 1) / 2 * w, py = (1 - p.y) / 2 * h;
      minX = Math.min(minX, px); maxX = Math.max(maxX, px); minY = Math.min(minY, py); maxY = Math.max(maxY, py); seen = true;
    }
    if (!seen) return;
    const area = Math.max(0, Math.min(maxX, w) - Math.max(minX, 0)) * Math.max(0, Math.min(maxY, h) - Math.max(minY, 0));
    screens += area / (w * h); objs++;
  });
  return { screens: +screens.toFixed(2), objs };
};

(async () => {
  fs.mkdirSync(OUTDIR, { recursive: true });
  const base = fs.readFileSync(SRC, 'utf8');
  const rows = [];
  for (const [k, v] of Object.entries(C)) {
    const file = path.join(VARDIR, `高中生物-${k}.html`);
    const text = k === 'c0' ? base : base.replace('</body>', inj(v.body) + '</body>');
    if (k !== 'c0' && text === base) throw new Error(`${k}：注入没落地（找不到 </body>）`);
    fs.writeFileSync(file, text);
    rows.push({ k, 名: v.名, file });
  }
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  try {
    for (const r of rows) {
      const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
      await page.goto(pathToFileURL(r.file).href);
      await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
      await page.waitForTimeout(2600);
      if (STAGE > 0) { await page.locator(`#steps [data-stage="${STAGE}"]`).click(); await page.waitForTimeout(2200); }
      if (r.k !== 'c0') await page.waitForTimeout(4200); /* 注入在 3.5s 触发，等它落地再量 */
      const c = await page.evaluate(census, [W, H]);
      const title = await page.title();
      await page.screenshot({ path: path.join(OUTDIR, `${r.k}-${r.名.replace(/[^\w\u4e00-\u9fa5]/g, '').slice(0, 12)}.png`) });
      await page.close();
      r.覆盖屏 = c.screens; r.透明对象 = c.objs; r.注入回执 = title;
      console.log(`${r.k} ${r.名.padEnd(22)}｜覆盖 ${c.screens} 屏｜透明对象 ${c.objs}｜title=「${title}」`);
    }
  } finally {
    await browser.close();
  }
  const ref = rows[0].覆盖屏;
  for (const r of rows) r.相对现状 = +(100 * (r.覆盖屏 - ref) / ref).toFixed(1);
  fs.writeFileSync(path.join(OUTDIR, 'candidates.json'), JSON.stringify({ 科目: cn, 段: STAGE, 参照: 'c0=本轮已改后的现状', 视口: W + 'x' + H, rows }, null, 2));
  console.log('\n相对现状：' + rows.map(r => `${r.k} ${r.相对现状 > 0 ? '+' : ''}${r.相对现状}%`).join('　'));
})().catch(e => { console.error(e.message || e); process.exitCode = 1; });
