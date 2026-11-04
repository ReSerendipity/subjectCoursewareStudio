/* 散布指纹：把「随机布局有没有被挪动」变成可比对的数。
   起因：性能改动里把共享定序 rnd() 的循环次数从 9 改成 5，下游所有用 rnd() 的散布（基粒、核糖体、蛋白、颗粒）
   会整体换成另一套布局——画面看起来同类，但已经不是用户验收过的那一版。像素对照只能发现「差了多少」，
   这个指纹能直接回答「差的是不是我打算改的那几处」。
   用法：node probe-scatter-fp.cjs <url1> [url2] */
const { chromium } = require('./build/node_modules/playwright');
const crypto = require('node:crypto');
const urls = process.argv.slice(2);

/* 页内自求哈希：evaluate 只把函数源码送进浏览器，Node 侧的 crypto 在页面里不存在 */
const fp = () => {
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(16); };
  const s = window.lessonApp.scene;
  const inst = [], sprites = [], pts = [];
  s.traverse(o => {
    if (o.isInstancedMesh && o.instanceMatrix) {
      const a = o.instanceMatrix.array;
      let h = 0; for (let i = 0; i < a.length; i++) h = (Math.imul(h, 31) + Math.round(a[i] * 1e4)) | 0;
      inst.push([o.count, a.length, (h >>> 0).toString(16)]);
    }
    if (o.isSprite) sprites.push([Math.round(o.position.x * 1e4), Math.round(o.position.y * 1e4), Math.round(o.position.z * 1e4), Math.round(o.scale.x * 1e4), o.material.color.getHexString(), Math.round(o.material.opacity * 1e4)]);
    if (o.isPoints && o.geometry && o.geometry.attributes.position) {
      const a = o.geometry.attributes.position.array; let h = 0;
      for (let i = 0; i < a.length; i++) h = (Math.imul(h, 31) + Math.round(a[i] * 1e4)) | 0;
      pts.push([a.length / 3, (h >>> 0).toString(16)]);
    }
  });
  return { 实例组数: inst.length, sprite数: sprites.length, 点云组数: pts.length, inst, pts, sprite哈希: hash(JSON.stringify(sprites)) };
};

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const out = [];
  try {
    for (const u of urls) {
      const page = await browser.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 1 });
      await page.goto(u);
      await page.waitForFunction(() => !!window.lessonApp, null, { timeout: 90000 });
      await page.waitForTimeout(7000);
      const r = await page.evaluate(fp);
      out.push({ u, ...r });
      await page.close();
    }
  } finally { await browser.close(); }
  for (const r of out) console.log(`${r.u.replace(/^.*\//, '').slice(0, 40)}｜实例组 ${r.实例组数}｜sprite ${r.sprite数}｜点云组 ${r.点云组数}｜sprite哈希 ${r.sprite哈希}｜实例指纹 ${JSON.stringify(r.inst).slice(0, 120)}`);
  for (const r of out) console.log('   实例矩阵指纹 ' + JSON.stringify(r.inst));
  if (out.length === 2) {
    console.log(`\n实例/点云（=下游随机散布）是否一致：${JSON.stringify(out[0].inst) === JSON.stringify(out[1].inst) && JSON.stringify(out[0].pts) === JSON.stringify(out[1].pts) ? '一致 ✓' : '不一致 ✗ 说明改动挪动了共享随机流'}`);
    console.log(`sprite 集合是否一致：${out[0].sprite哈希 === out[1].sprite哈希 ? '一致' : '不一致（本轮预期：少了 4 个雾团 + 叠层光柱合并）'}`);
  }
})().catch(e => { console.error(e.message || e); process.exitCode = 1; });
