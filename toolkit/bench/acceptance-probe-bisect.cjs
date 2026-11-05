/* 上部黑带的真凶二分：逐个关掉可疑对象/后处理链，看哪一刀让近黑比例掉下来。
   背景：改亮 room 背壁贴图与雾之后，英文上部近黑 57.5%→57.3%，等于没改——
   说明射线打到的物体并不是那片像素的成因（这是语文那两次「改了测不出」的同款错误）。
   做法不冻结帧：直接改可见性/pass.enabled，等一帧再截图，用同一套 PNG 指标判定。 */
const { chromium } = require('../build/node_modules/playwright');
const path = require('node:path'), fs = require('node:fs'), { pathToFileURL } = require('node:url');
const REG = require('../subjects.cjs');
const { readPng } = require('../png-luma.cjs');
const ROOT = path.resolve(__dirname, '..', '..');
const cn = process.argv[2] || '英文';
const stage = +(process.argv[3] || 0);
const PR = .64, TOP = .4, TH = 10;

function dens(file) {
  const { w, h, ch, px } = readPng(file); const step = 3;
  const L = [];
  for (let y = 0; y < h; y += step) { const r = []; for (let x = 0; x < w; x += step) { const o = (y * w + x) * ch; r.push(px[o] * .299 + px[o + 1] * .587 + px[o + 2] * .114); } L.push(r); }
  let e = 0, n = 0; const H = L.length, W = L[0].length;
  for (let y = 1; y < H - 1; y++) for (let x = 0; x < Math.floor(W * .64); x++) { n++; if (Math.abs(L[y][x + 1] - L[y][x]) > 18 || Math.abs(L[y + 1][x] - L[y][x]) > 18) e++; }
  return +(100 * e / n).toFixed(1);
}
function topDark(file) {
  const { w, h, ch, px } = readPng(file);
  const xM = Math.floor(w * PR), yM = Math.floor(h * TOP);
  let d = 0, n = 0, sum = 0;
  for (let y = 0; y < yM; y += 3) for (let x = 0; x < xM; x += 3) {
    const o = (y * w + x) * ch, l = px[o] * .299 + px[o + 1] * .587 + px[o + 2] * .114;
    n++; sum += l; if (l < TH) d++;
  }
  return { pct: +(100 * d / n).toFixed(1), mean: +(sum / n).toFixed(1) };
}

const VARIANTS = [
  ['基线', () => { }],
  ['背景改亮', () => { lessonApp.scene.background = new THREE.Color(0x88ccff); return 'ok'; }],
  ['藏 room', () => { const o = lessonApp.scene.getObjectByName('room'); if (o) o.visible = false; return !!o; }],
  ['藏 syntax-foundry', () => { const o = lessonApp.scene.getObjectByName('syntax-foundry'); if (o) o.visible = false; return !!o; }],
  ['藏 dust/Points', () => { let n = 0; lessonApp.scene.traverse(o => { if (o.isPoints) { o.visible = false; n++; } }); return n; }],
  ['关 SSAO', () => { const p = (window.post || lessonApp.post); if (!p || !p.passes) return 'no-post-handle'; p.passes.forEach(x => { if (x.constructor && /SSAO/.test(x.constructor.name)) x.enabled = false; }); return p.passes.map(x => x.constructor.name + (x.enabled ? '' : '×')).join(','); }],
  ['关 Bloom', () => { const p = (window.post || lessonApp.post); if (!p || !p.passes) return 'no-post-handle'; p.passes.forEach(x => { if (/UnrealBloom/.test(x.constructor.name)) x.enabled = false; }); return 'ok'; }],
  ['关整条后处理', () => { const p = (window.post || lessonApp.post); if (!p) return 'no-post-handle'; p.enabled = false; return 'ok'; }],
  ['藏雾', () => { lessonApp.scene.fog = null; return 'ok'; }],
  ['墙改无光照', () => { let n = 0; lessonApp.scene.traverse(o => { const m = o.material; if (o.isMesh && m && m.color && m.color.getHexString() === '6b7885') { o.material = new THREE.MeshBasicMaterial({ color: 0x88aaff, side: m.side }); n++; } }); return n + ' 片墙'; }],
  ['主灯不投影', () => { let n = 0; lessonApp.scene.traverse(o => { if (o.isDirectionalLight && o.castShadow) { o.castShadow = false; n++; } }); lessonApp.renderer.shadowMap.needsUpdate = true; lessonApp.renderer.shadowMap.autoUpdate = true; return n + ' 盏'; }],
  ['阴影法线偏移加大', () => { let n = 0; lessonApp.scene.traverse(o => { if (o.isDirectionalLight && o.shadow) { o.shadow.normalBias = 0.25; o.shadow.bias = -0.00002; n++; } }); lessonApp.renderer.shadowMap.needsUpdate = true; lessonApp.renderer.shadowMap.autoUpdate = true; return n + ' 盏'; }],
  ['三面分色', () => { let n = 0; lessonApp.scene.traverse(o => { const m = o.material; if (!o.isMesh || !m || !m.color || m.color.getHexString() !== '6b7885') return; const x = o.getWorldPosition(new THREE.Vector3()).x; o.material = new THREE.MeshBasicMaterial({ color: x < -5 ? 0x00ff00 : x > 5 ? 0xff0000 : 0x0000ff }); n++; }); return n + ' 片（左绿 右红 背蓝）'; }],
  ['墙换标准白', () => { let n = 0; lessonApp.scene.traverse(o => { const m = o.material; if (!o.isMesh || !m || !m.color || m.color.getHexString() !== '6b7885') return; o.material = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 }); n++; }); return n + ' 片'; }],
  ['墙去贴图', () => { let n = 0; lessonApp.scene.traverse(o => { const m = o.material; if (!o.isMesh || !m || !m.color || m.color.getHexString() !== '6b7885') return; m.map = null; m.needsUpdate = true; n++; }); return n + ' 片'; }],
  ['墙去金属度', () => { let n = 0; lessonApp.scene.traverse(o => { const m = o.material; if (!o.isMesh || !m || !m.color || m.color.getHexString() !== '6b7885') return; m.metalness = 0; m.envMapIntensity = 0; m.needsUpdate = true; n++; }); return n + ' 片'; }],
  ['墙贴图色彩空间改sRGB', () => { let n = 0; lessonApp.scene.traverse(o => { const m = o.material; if (!o.isMesh || !m || !m.map || m.color.getHexString() !== '6b7885') return; m.map.colorSpace = THREE.SRGBColorSpace; m.needsUpdate = true; n++; }); return n + ' 片'; }],
  ['水面提浪减雾', () => { let n = 0; lessonApp.scene.traverse(o => { const m = o.material; if (m && m.isShaderMaterial && m.uniforms && m.uniforms.uFog) { m.uniforms.uWind.value = 2.0; m.uniforms.uFogNear.value = 60; m.uniforms.uFogFar.value = 420; m.uniforms.uSky.value.setHex(0x3d5f70); m.uniforms.uDeep.value.setHex(0x0d2029); n++; } }); return n + ' 片水面'; }],
  ['远脊提色', () => { let n = 0; lessonApp.scene.traverse(o => { const m = o.material; if (o.isMesh && m && m.isMeshBasicMaterial && m.color && (m.color.getHexString() === '0e1c26' || m.color.getHexString() === '172a36')) { m.color.setHex(m.color.getHexString() === '0e1c26' ? 0x24384a : 0x2f4a5e); n++; } }); return n + ' 片'; }],
  ['墙上加一盏灯', () => { const l = new THREE.PointLight(0xffffff, 300, 80, 2); l.position.set(0, 12, 6); lessonApp.scene.add(l); return 'ok'; }],
  ['墙自发光', () => { let n = 0; lessonApp.scene.traverse(o => { const m = o.material; if (o.isMesh && m && m.color && m.color.getHexString() === '6b7885') { m.emissive.setHex(0x2a3b4c); m.emissiveIntensity = 1; n++; } }); return n + ' 片'; }],
  ['墙法线朝相机', () => { let n = 0; lessonApp.scene.traverse(o => { const m = o.material; if (o.isMesh && m && m.color && m.color.getHexString() === '6b7885') { o.lookAt(lessonApp.camera.position); n++; } }); return n + ' 片'; }],
  ['墙双面可见', () => { let n = 0; lessonApp.scene.traverse(o => { const m = o.material; if (o.isMesh && m && m.color && m.color.getHexString() === '6b7885') { m.side = THREE.DoubleSide; m.needsUpdate = true; n++; } }); return n + ' 片墙'; }],
  ['全部网格不投影', () => { let n = 0; lessonApp.scene.traverse(o => { if (o.isMesh && o.castShadow) { o.castShadow = false; n++; } }); lessonApp.renderer.shadowMap.needsUpdate = true; lessonApp.renderer.shadowMap.autoUpdate = true; return n + ' 个'; }],
  ['按序第1光×3', () => { const ls = []; lessonApp.scene.traverse(o => { if (o.isDirectionalLight) ls.push(o); }); if (ls[0]) { ls[0].intensity *= 3; return ls.map((l, i) => i + ':' + (l.intensity / (i ? 1 : 3)).toFixed(1)).join(' '); } return 'none'; }],
  ['按序第2光×3', () => { const ls = []; lessonApp.scene.traverse(o => { if (o.isDirectionalLight) ls.push(o); }); if (ls[1]) { ls[1].intensity *= 3; return 'ok'; } return 'none'; }],
  ['按序第3光×3', () => { const ls = []; lessonApp.scene.traverse(o => { if (o.isDirectionalLight) ls.push(o); }); if (ls[2]) { ls[2].intensity *= 3; return 'ok'; } return 'none'; }],
  ['半球光×3且主光×1.5', () => { let h = 0, d = 0; lessonApp.scene.traverse(o => { if (o.isHemisphereLight) { o.intensity *= 3; h++; } else if (o.isDirectionalLight && o.castShadow) { o.intensity *= 1.5; d++; } }); return h + 'h/' + d + 'd'; }],
  ['太阳光×3', () => { let n = 0; lessonApp.scene.traverse(o => { if (o.isDirectionalLight) { o.intensity *= 3; n++; } }); return n + ' 盏'; }],
  ['半球光×4', () => { let n = 0; lessonApp.scene.traverse(o => { if (o.isHemisphereLight) { o.intensity *= 4; n++; } }); return n + ' 盏'; }],
  ['关阴影', () => { const r = lessonApp.renderer; r.shadowMap.enabled = false; r.shadowMap.needsUpdate = true; r.shadowMap.autoUpdate = true; lessonApp.scene.traverse(o => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.needsUpdate = true); }); return 'ok'; }],
  ['关影子接收', () => { let n = 0; lessonApp.scene.traverse(o => { if (o.isMesh && (o.receiveShadow || o.castShadow)) { o.receiveShadow = false; o.castShadow = false; n++; } }); const r = lessonApp.renderer; r.shadowMap.needsUpdate = true; r.shadowMap.autoUpdate = true; return n + ' 个网格'; }],
  ['环境贴图强度×3', () => { let n = 0; lessonApp.scene.traverse(o => { if (o.material && o.material.envMapIntensity !== undefined) { o.material.envMapIntensity *= 3; n++; } }); return n + ' 个材质'; }],
];

(async () => {
  /* 第 4 个参数按名字子串筛变体，基线始终跑（没有基线就没有对照） */
  const filter = (process.argv[4] || '').split(',').filter(Boolean);
  const SET = VARIANTS.filter(v => v[0] === '基线' || !filter.length || filter.some(f => v[0].includes(f)));
  const src = path.join(ROOT, REG.ARTIFACT(cn));
  /* composer 实例是模块内 const，页外拿不到。这里做一个「只加一句暴露」的临时副本，
     产物本身不动（skill 里的 throwaway experiment），否则后处理这一类变体根本没证据。 */
  const tmpFile = path.join(__dirname, 'bisect-probe-' + cn + '.html');
  const html = fs.readFileSync(src, 'utf8');
  const anchor = 'const post=window.createPost(renderer,scene,camera);';
  if (!html.includes(anchor)) throw new Error('注入锚点缺失，无法暴露 composer：' + anchor);
  fs.writeFileSync(tmpFile, html.replace(anchor, anchor + 'window.post=post;'));
  const file = tmpFile;
  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });
  const rows = [];
  try {
    for (const [label, fn] of SET) {
      /* 每个变体都重新加载一次：可见性/pass 状态会互相污染，同页连改测不出单独因果 */
      const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });
      const errs = []; page.on('pageerror', e => errs.push(String(e).slice(0, 90)));
      await page.goto(pathToFileURL(file).href);
      await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 180000 });
      await page.waitForTimeout(2500);
      if (stage > 0) { await page.locator(`#steps [data-stage="${stage}"]`).click(); await page.waitForTimeout(2600); }
      const note = await page.evaluate(`(()=>{try{return String((${fn.toString()})())}catch(e){return 'ERR '+e.message}})()`);
      await page.waitForTimeout(700);
      const tmp = path.join(__dirname, 'bisect-tmp.png');
      await page.screenshot({ path: tmp });
      const m = topDark(tmp);
      fs.copyFileSync(tmp, path.join(__dirname, 'bisect-' + label.replace(/[^\w一-龥]/g, '') + '.png'));
      const edge = dens(tmp);
      rows.push({ 变体: label, 应用: note, 上部近黑: m.pct, 可见区边缘密度: edge, 上部均亮: m.mean, 报错: errs });
      console.log(`${label}：上部近黑 ${m.pct}%｜可见区密度 ${edge}%（化学参照 34.7）｜均亮 ${m.mean} 应用=${note}`);
      await page.close();
    }
    await browser.close();
  } catch (e) { await browser.close().catch(() => { }); throw e; }
  fs.writeFileSync(path.join(__dirname, 'bisect-' + cn + (filter.length ? '-' + filter.join('_') : '') + '.json'), JSON.stringify({ 判据: '可见区 x<64% 上方 40% 内 luma<10 的比例', rows }, null, 2));
})().catch(e => { console.error(e); process.exitCode = 1; });
