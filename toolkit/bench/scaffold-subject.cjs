#!/usr/bin/env node
/* 新学科脚手架：一条命令生成一整套可跑的生产线骨架，把九科复制粘贴时漂移出来的东西收干净。
   用法：node scaffold-subject.cjs <id> <中文名> <课题标题> [--stages 6]
   生成 output/<id>-rebuild/：subject-spec.json + render-entry.js + build.cjs + lesson-data.cjs
   + scene.js + <id>.css + <id>.test.cjs（结构契约）+ verify.cjs（功能契约）+ capture.cjs
   生成完立刻自检：esbuild 出 HTML → 跑结构契约 → 报告还欠什么。 */
const fs = require('node:fs'), path = require('node:path');
const REG = require('./subjects.cjs');
const OUT_ROOT = __dirname;
const [idArg, cnArg, titleArg, ...rest] = process.argv.slice(2);
const flag = (name, dft) => { const i = rest.indexOf('--' + name); return i >= 0 ? rest[i + 1] : dft; };
if (!idArg || !cnArg) { console.error('用法：node scaffold-subject.cjs <id> <中文名> <课题标题> [--stages 6]'); process.exit(2); }
const id = idArg, cn = cnArg, title = titleArg || cn, STAGES = +flag('stages', 6);
const dir = path.join(OUT_ROOT, id + '-rebuild');
if (fs.existsSync(dir)) { console.error('已存在：' + dir + '（脚手架不覆盖已有科目）'); process.exit(1); }
fs.mkdirSync(path.join(dir, 'evidence'), { recursive: true });
const sampleStages = Array.from({ length: STAGES }, (_, i) => ({
  key: 'stage' + (i + 1), label: ['全景', '结构', '原理', '过程', '变量', '小结'][i % 6], group: i ? '探究' : '',
  title: '第 ' + (i + 1) + ' 段 · 换成真实课文标题',
  text: '这里写教学内容本体（教材原文口径），不要写"如图所示"。',
  formula: '待填', controls: ['demo'], flags: {}
}));
const write = (name, text) => fs.writeFileSync(path.join(dir, name), text);

const SPEC = {
  id, cn, title, stages: STAGES,
  deliverable: REG.DELIVERY_DIR + '/' + REG.LEVEL + '-' + cn + '-' + REG.slugOf(title) + '.html',
  app: { exposure: 1, fov: 43, near: 0.1, far: 900, hemi: [0xcfe3ef, 0x5a5348, 1.6], sun: [0xffeed6, 2.8], sunPos: [-24, 34, 20], fill: [0xa9c8e0, 0.45], shadow: 4096, shadowStatic: true, fog: [70, 220], fogColor: 'sky', envBuilder: null },
  post: { aoScale: 0.6, aoSamples: 12, bloomScale: 1, bloomStrength: 0.16, bloomRadius: 0.32, bloomThreshold: 1.05 },
  budget: { minMeshes: 120, minTriangles: 40000, minTextured: 40 },
  forbiddenProps: ['reactor', 'distillation-tower', 'cracking-riser', 'regenerator'],
  exclusivePairs: [],
  visualAcceptance: 'pending-user-review'
};
write('subject-spec.json', JSON.stringify(SPEC, null, 2));

write('render-entry.js', `import * as THREE from '../build/node_modules/three/build/three.module.js';
import {EffectComposer} from '../build/node_modules/three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from '../build/node_modules/three/examples/jsm/postprocessing/RenderPass.js';
import {SSAOPass} from '../build/node_modules/three/examples/jsm/postprocessing/SSAOPass.js';
import {UnrealBloomPass} from '../build/node_modules/three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from '../build/node_modules/three/examples/jsm/postprocessing/OutputPass.js';
window.THREE = THREE;
/* 档位必须「构造时就声明」：共享 app 在初始化阶段就会调一次 resize()，
   所以只在 resize() 里缩放的写法实际首帧就是缩放档——构造参数于是变成假注释，
   读代码的人会判成满分辨率（本轮我自己就据此写错过结论）。
   构造与 resize 两处都用同一个系数，档位可被 output/build/audit-post-chain.cjs 实测核对。 */
window.createPost = function (renderer, scene, camera) {
  const Q = Object.assign({ aoScale: .6, aoSamples: 12, bloomScale: 1, bloomStrength: .16, bloomRadius: .32, bloomThreshold: 1.05 }, window.__POST || {});
  const aoW = Math.ceil(innerWidth * Q.aoScale), aoH = Math.ceil(innerHeight * Q.aoScale);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const ao = new SSAOPass(scene, camera, aoW, aoH, Q.aoSamples);
  ao.kernelRadius = .5; ao.minDistance = .0015; ao.maxDistance = .06;
  composer.addPass(ao);
  const bloom = new UnrealBloomPass(new THREE.Vector2(Math.ceil(innerWidth * Q.bloomScale), Math.ceil(innerHeight * Q.bloomScale)), Q.bloomStrength, Q.bloomRadius, Q.bloomThreshold);
  composer.addPass(bloom); composer.addPass(new OutputPass());
  const api = { render() { composer.render(); }, resize(w, h) { composer.setSize(w, h); ao.setSize(Math.ceil(w * Q.aoScale), Math.ceil(h * Q.aoScale)); bloom.setSize(Math.ceil(w * Q.bloomScale), Math.ceil(h * Q.bloomScale)); }, composer, ao, bloom, Q };
  window.__post = api; return api;
};
`);

write('build.cjs', `/* 用共享补丁层装配单文件产物；科目私有补丁写在 EXTRA 里。 */
const fs = require('node:fs'), path = require('node:path');
const { patchApp, assemble } = require('../build/subject-build.cjs');
let esbuild; for (const p of ['esbuild', '../build/node_modules/esbuild', '../chemistry-rebuild/node_modules/esbuild']) { try { esbuild = require(p); break; } catch { } }
if (!esbuild) throw new Error('找不到 esbuild：先在 output/build 里 npm install，或参照 output/chemistry-rebuild 的安装位置');
const base = path.resolve(__dirname, '../build'), dir = __dirname;
const SPEC = JSON.parse(fs.readFileSync(path.join(dir, 'subject-spec.json'), 'utf8'));
const read = (f, d = dir) => fs.readFileSync(path.join(d, f), 'utf8');
const literal = v => (typeof v === 'function' ? '(' + (/^function/.test(v.toString()) ? v.toString() : 'function ' + v.toString()) + ')'
  : Array.isArray(v) ? '[' + v.map(literal).join(',') + ']'
    : v && typeof v === 'object' ? '{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ':' + literal(x)).join(',') + '}'
      : JSON.stringify(v));
const EXTRA = [
  // ['共享 app 里的原文', '替换后的原文'],  ← 科目专属补丁写在这里，缺失一样会抛错
  ['l.stage<0||state.stage===0||l.stage===state.stage', "l.stage<0||(state.stage===0?l.variant!=='detail':l.stage===state.stage)"], // 默认带上：共享 app 在全景段放出所有标签，段一多就撞破「每段 1–10 个」上限
];
(async () => {
  const bundle = await esbuild.build({ entryPoints: [path.join(dir, 'render-entry.js')], bundle: true, minify: true, format: 'iife', write: false, target: ['es2020'], legalComments: 'inline' });
  const lesson = require(path.join(dir, 'lesson-data.cjs'));
  const app = patchApp(read('app.js', base), SPEC.app, EXTRA);
  const template = read('template.html', base);
  const parts = { TITLE: '高中' + SPEC.cn + ' · ' + SPEC.title, CSS: read('app.css', base) + '\\n' + read(SPEC.id + '.css'), THREE: 'window.__POST=' + JSON.stringify(SPEC.post) + ';' + bundle.outputFiles[0].text, DATA: literal(lesson), KIT: fs.existsSync(path.join(dir, SPEC.id + '-kit.js')) ? read(SPEC.id + '-kit.js') : '', SCENE: read('scene.js'), APP: app };
  const r = assemble({ template, parts, out: path.resolve(__dirname, '..', '..', SPEC.deliverable), dir, lesson });
  console.log(r.sha256.slice(0, 16) + ' ' + (r.bytes / 1048576).toFixed(2) + ' MiB');
})().catch(e => { console.error(e.message || e); process.exitCode = 1; });
`);

write('lesson-data.cjs', `/* 教学内容本体：先填内容再动像素（闸门 3）。 */
const range = (label, min, max, value, unit, step = 1) => ({ label, min, max, value, unit, step });
const step = (key, group, title, text, formula, controls = [], extra = {}) => ({ key, group, label: title, title, text, formula, controls, ...extra });
const lesson = {
  id: '${id}', subject: '高中${cn}', title: '${title}', kicker: '待填：教材模块', subtitle: '待填：一句话副标题',
  sky: 0xdfe8ee, ground: 0x9aa79b,
  controls: { demo: range('示例可控量', 0, 100, 50, '') },
  stages: ${JSON.stringify(sampleStages, null, 1).replace(/\\n/g, '\n')},
  legend: [['#888888', '待填：图例']], notes: ['待填：教学模型假设与不用于应试的声明'],
  evaluate(v) {
    const metrics = [['示例读数', Math.round(v.demo) + ' 单位'], ['示例派生量', (v.demo / 2).toFixed(1) + '']];
    return { metrics, status: 'normal', headline: '待填：本段结论', explanation: '待填：读数含义与边界' };
  }
};
module.exports = lesson;
`);

write('scene.js', `/* 科目三维场景骨架：buildScene 契约 = window.buildScene({THREE,root,label,scenario,scene,sun,hemi})
   → { targets:[{target,distance,azimuth,polar}×段数], setStage(i), update(elapsed,dt,state) }
   骨架每段一个锚点、机位与锚点互相可见，因此 verify 的机位/标签类断言在骨架阶段就能跑通；
   网格与三角形预算断言则必须靠真实建模才过——那是故意的，不许用空壳凑数。 */
window.buildScene = function ({ THREE: T, root, label }) {
  const g = new T.Group(); root.add(g); g.name = '${id}-scene';
  const floor = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshStandardMaterial({ color: 0x8d9a8b, roughness: .95 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; g.add(floor);
  const hero = new T.Mesh(new T.BoxGeometry(4, 3, 4), new T.MeshStandardMaterial({ color: 0x9aa6b2, roughness: .6, metalness: .2 }));
  hero.position.set(0, 1.5, 0); hero.castShadow = true; g.add(hero);
  const targets = Array.from({ length: ${STAGES} }, (_, i) => ({ target: [i * 2 - (${STAGES} - 1), 1.6, 0], distance: 14, azimuth: .5 + i * .5, polar: 1.42 }));
  /* 共享 app 的签名是 label(text, x, y, z, stage, variant)——位置参数，不是 Vector3。
     骨架必须按真实签名调用，否则标签会因为坐标非有限而整段不可见。 */
  targets.forEach((v, i) => label('第 ' + (i + 1) + ' 段锚点（换成真实地名/器件名）', v.target[0], 2.6, v.target[2], i));
  return {
    targets,
    setStage(i) { hero.visible = true; void i; },
    update(elapsed) { hero.rotation.y = elapsed * .25; }
  };
};
`);

write(id + '.css', '/* 科目私有样式（共享 app.css 之外） */\n');

write(id + '.test.cjs', `/* 结构契约（最低六条，必须计数入库）：在 vm 里用真 three 跑 scene.js，不开浏览器。 */
const { test } = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const T = require('../build/node_modules/three/build/three.cjs');
const lesson = require(path.join(__dirname, 'lesson-data.cjs'));
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'subject-spec.json'), 'utf8'));
const sceneSrc = fs.readFileSync(path.join(__dirname, 'scene.js'), 'utf8');
const sandbox = { window: {}, THREE: T, Math, console };
sandbox.global = sandbox; vm.createContext(sandbox); vm.runInContext(sceneSrc, sandbox);
const root = new T.Object3D();
const labels = [];
const model = sandbox.window.buildScene({ THREE: T, root, label: (text, x, y, z, stage = -1, variant = '') => {
  /* 桩必须复刻共享 app 的真实签名 label(text,x,y,z,stage,variant)：
     签名写错会让这条断言变成空转——它曾经就这样放过一个不可见的骨架标签。 */
  assert.ok([x, y, z].every(Number.isFinite), '标签坐标非有限：' + text);
  const o = { text, anchor: new T.Vector3(x, y, z), stage, variant }; labels.push(o); return o;
}, scene: new T.Scene(), sun: new T.DirectionalLight(), hemi: new T.HemisphereLight() });
const all = [];
root.traverse(o => all.push(o));
const finite = n => typeof n === 'number' && Number.isFinite(n);

test('1 段数 = 机位数，机位数值全部有限且相机在地面以上', () => {
  assert.equal(model.targets.length, lesson.stages.length, '每段必须有自己的机位');
  for (const v of model.targets) {
    assert.ok(v.target.every(finite) && finite(v.distance) && finite(v.azimuth) && finite(v.polar), '机位出现 NaN/Inf：' + JSON.stringify(v));
    assert.ok(v.target[1] > 0, '机位目标必须在地面以上：' + JSON.stringify(v.target));
    assert.ok(v.distance > 1, '机位距离过近会穿模：' + v.distance);
  }
});
test('2 几何存在且有限，并达到最低预算', () => {
  let meshes = 0, tris = 0, bad = 0;
  root.traverse(o => {
    if (!(o.isMesh || o.isInstancedMesh) || !o.geometry) return;
    meshes++;
    const pos = o.geometry.attributes && o.geometry.attributes.position;
    if (pos) for (let i = 0; i < pos.count; i++) if (!finite(pos.getX(i)) || !finite(pos.getY(i)) || !finite(pos.getZ(i))) bad++;
    tris += pos ? ((o.geometry.index ? o.geometry.index.count : pos.count) / 3) * (o.isInstancedMesh ? o.count : 1) : 0;
  });
  assert.equal(bad, 0, '出现非有限顶点坐标');
  assert.ok(meshes >= SPEC.budget.minMeshes, '网格数低于预算下限：' + meshes);
  assert.ok(tris >= SPEC.budget.minTriangles, '三角形数低于预算下限：' + Math.round(tris));
});
test('3 每个控件都必须驱动自己的读数', () => {
  const keys = Object.keys(lesson.controls);
  assert.ok(keys.length >= 1, '课件至少要有可探究的可控量');
  for (const k of keys) {
    const c = lesson.controls[k];
    const lo = lesson.evaluate({ ...Object.fromEntries(keys.map(x => [x, lesson.controls[x].value])), [k]: c.min });
    const hi = lesson.evaluate({ ...Object.fromEntries(keys.map(x => [x, lesson.controls[x].value])), [k]: c.max });
    assert.ok(JSON.stringify(lo.metrics) !== JSON.stringify(hi.metrics) || (lo.rate !== hi.rate) || (lo.status !== hi.status),
      '控件 ' + k + ' 拖动后没有任何读数变化');
  }
});
test('4 读数健全：每段默认参数下至少两个读数、标签唯一、含数字的读数必须可解析', () => {
  const dflt = Object.fromEntries(Object.keys(lesson.controls).map(k => [k, lesson.controls[k].value]));
  const r = lesson.evaluate(dflt);
  assert.ok(Array.isArray(r.metrics) && r.metrics.length >= 2, 'evaluate() 默认参数下至少要有两个读数：' + JSON.stringify(r.metrics));
  const names = r.metrics.map(m => m[0]);
  assert.equal(new Set(names).size, names.length, '读数标签重复：' + names.join(','));
  for (const [k, v] of r.metrics) {
    const s = String(v);
    if (/\\d/.test(s)) { const n = parseFloat(s.replace(/[^0-9.\\-]/g, '')); assert.ok(Number.isFinite(n), '读数「' + k + '」含数字却无法解析：' + s); }
    assert.ok(s.trim().length > 0, '读数「' + k + '」为空');
  }
  for (const pair of SPEC.exclusivePairs) {
    const nums = pair.map(field => parseFloat(String((r.metrics.find(m => m[0] === field) || ['', '0'])[1]).replace(/[^0-9.\\-]/g, '')));
    assert.ok(!nums.every(n => Number.isFinite(n) && n > 0), pair.join(' / ') + ' 本应互斥，却同时有值：' + nums.join(','));
  }
});
test('5 标签锚点落在其所属段的视锥内', () => {
  assert.ok(labels.length >= lesson.stages.length, '每段至少一个场景锚点');
  for (const l of labels) {
    const v = model.targets[l.stage || 0];
    assert.ok(l.anchor && finite(l.anchor.x) && finite(l.anchor.y) && finite(l.anchor.z), '锚点坐标非有限：' + l.text);
    const d = Math.hypot(l.anchor.x - v.target[0], l.anchor.y - v.target[1], l.anchor.z - v.target[2]);
    assert.ok(d < v.distance * 3.2, '「' + l.text + '」离该机位太远（' + d.toFixed(1) + ' > ' + (v.distance * 3.2).toFixed(1) + '），该段画面里看不见它');
  }
});
test('6 不复用其他科目的标志装置', () => {
  const names = [];
  root.traverse(o => { if (o.name) names.push(o.name.toLowerCase()); });
  for (const bad of SPEC.forbiddenProps) assert.ok(!names.some(n => n.includes(bad)), '场景里出现了别的科目的装置命名：' + bad + '（科目签名必须自建）');
});
`);

write('verify.cjs', `/* 功能契约（最低六条）：离线 file:// 真浏览器里跑，全部计数写入 evidence。 */
const { chromium } = require('../build/node_modules/playwright');
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { pathToFileURL } = require('node:url');
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'subject-spec.json'), 'utf8'));
const file = path.resolve(__dirname, '..', '..', SPEC.deliverable);
const out = path.join(__dirname, 'evidence');
let browser = null;
(async () => {
  assert.ok(fs.existsSync(file), '产物尚未构建：' + file);
  browser = await chromium.launch({ channel: 'chrome', headless: true });
  const errors = [], external = [];
  const context = await browser.newContext({ viewport: { width: 1440, height: 1080 }, offline: true });
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('request', r => { if (/^https?:/.test(r.url())) external.push(r.url()); });
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  const n = SPEC.stages;
  // 1 标题与段数
  const lessonTitle = await page.evaluate(() => window.LESSON.title);
  assert.equal(await page.locator('h1').innerText(), lessonTitle, 'h1 必须等于 LESSON.title');
  assert.equal(await page.locator('#steps button').count(), n, '段数与按钮数不符');
  // 2 每段都能切换并出教学文字
  for (let i = 0; i < n; i++) {
    await page.locator('#steps [data-stage="' + i + '"]').click();
    assert.equal(await page.evaluate(() => lessonApp.state.stage), i, '第 ' + i + ' 段未激活');
    assert.ok((await page.locator('#stage-title').innerText()).trim().length > 3, '第 ' + i + ' 段没有教学标题');
    await page.waitForTimeout(350);
  }
  // 3 标签稀疏且锚在真实段落
  await page.locator('#steps [data-stage="0"]').click();
  const counts = [];
  for (let i = 0; i < n; i++) {
    await page.locator('#steps [data-stage="' + i + '"]').click(); await page.waitForTimeout(1500);
    counts.push(await page.evaluate(() => [...document.querySelectorAll('.scene-label')].filter(e => !e.hidden && getComputedStyle(e).display !== 'none').length));
  }
  assert.ok(counts.every(c => c >= 1 && c <= 10), '每段可见标签必须 1–10 个：' + counts.join(','));
  // 4 控件改变读数
  const ctlKeys = await page.evaluate(() => Object.keys(window.LESSON.controls));
  for (const k of ctlKeys) {
    const before = await page.evaluate(() => document.querySelector('#metrics').textContent);
    const moved = await page.evaluate(key => {
      const el = document.getElementById('control-' + key) || document.querySelector('[data-control="' + key + '"]');
      if (!el) return false;
      el.value = String(+el.max - (el.max - el.min) * .25); el.dispatchEvent(new Event('input', { bubbles: true })); return true;
    }, k);
    if (!moved) continue;
    await page.waitForTimeout(500);
    assert.notEqual(await page.evaluate(() => document.querySelector('#metrics').textContent), before, '控件 ' + k + ' 改了但读数没变');
  }
  // 5 播放/暂停真的切换，且只有播放时仿真时钟才走
  assert.equal(await page.locator('#run').count(), 1, '缺 #run 播放/暂停控件，暂停断言无法执行');
  const p0 = await page.evaluate(() => lessonApp.state.playing);
  await page.locator('#run').click();
  await page.waitForTimeout(250);
  assert.notEqual(await page.evaluate(() => lessonApp.state.playing), p0, '#run 没有切换播放状态');
  const clock = await page.evaluate(() => new Promise(r => { const a = lessonApp.state.elapsed; setTimeout(() => r([a, lessonApp.state.elapsed, lessonApp.state.playing]), 600); }));
  if (clock[2]) assert.ok(clock[1] > clock[0], '播放状态下仿真时钟没有推进');
  else assert.equal(clock[1], clock[0], '暂停状态下仿真时钟仍在前进');
  // 6 重置：改控件后 reset 必须回到声明初值并把时钟归零
  await page.evaluate(keys => {
    const el = document.getElementById('control-' + keys[0]);
    if (el) { el.value = String(+el.min + (+el.max - +el.min) * .1); el.dispatchEvent(new Event('input', { bubbles: true })); }
  }, ctlKeys);
  await page.waitForTimeout(300);
  await page.locator('#reset').click();
  await page.waitForTimeout(300);
  const restored = await page.evaluate(keys => keys.every(k => lessonApp.state.values[k] === window.LESSON.controls[k].value), ctlKeys);
  assert.ok(restored, 'reset 后控件值未回到声明初值');
  assert.equal(await page.evaluate(() => lessonApp.state.elapsed), 0, 'reset 后仿真时钟未归零');
  await page.locator('#run').click();
  // 7 移动端无横向溢出且读数可见
  const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, offline: true });
  const mp = await mob.newPage();
  const merr = []; mp.on('pageerror', e => merr.push(e.message));
  await mp.goto(pathToFileURL(file).href);
  await mp.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  await mp.waitForTimeout(2500);
  const scroll = await mp.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(scroll <= 1, '移动端出现横向溢出 ' + scroll + 'px');
  const readable = await mp.evaluate(() => [...document.querySelectorAll('.metric')].every(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }));
  assert.ok(readable || (await mp.locator('.metric').count()) === 0, '移动端读数条滑出视口');
  assert.deepEqual(merr, [], '移动端加载报错');
  await mp.screenshot({ path: path.join(out, 'verified-mobile.png') });
  /* 8 音效：前 7 条全绿时它可以一声不响——这条是用户实测"一点音效都没有"问出来的。
     不测响度也不靠耳朵：给 AudioContext 打桩数真实的 oscillator.start 与触发时刻的 ctx.state。 */
  let audioOut = null;
  const actx = await browser.newContext({ viewport: { width: 1280, height: 800 }, offline: true });
  const ap = await actx.newPage();
  await ap.addInitScript(() => {
    const L = { osc: 0, ctx: 0, states: [] };
    window.__audio = L;
    const Orig = window.AudioContext || window.webkitAudioContext;
    if (!Orig) { L.noApi = true; return; }
    function Wrapped() {
      const c = new Orig(); L.ctx++;
      const os = c.createOscillator.bind(c);
      c.createOscillator = function () {
        const o = os(), st = o.start.bind(o);
        o.start = function () { L.osc++; L.states.push(c.state); return st.apply(o, arguments); };
        return o;
      };
      return c;
    }
    Wrapped.prototype = Orig.prototype;
    window.AudioContext = Wrapped; window.webkitAudioContext = Wrapped;
  });
  await ap.goto(pathToFileURL(file).href);
  await ap.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });
  assert.equal(await ap.evaluate(() => !!window.__audio && !window.__audio.noApi), true, '这个浏览器没有 Web Audio API，音效断言无法执行');
  assert.equal(await ap.getAttribute('#sound', 'aria-pressed'), 'false', '音效默认必须是关（页面自己响起来不礼貌）');
  assert.equal(await ap.evaluate(() => window.__audio.osc), 0, '未开音效时就已经在发声');
  await ap.click('#sound');
  assert.equal(await ap.getAttribute('#sound', 'aria-pressed'), 'true', '点「音效」后按钮状态没变成已开启');
  await ap.locator('#steps [data-stage="2"]').click(); await ap.waitForTimeout(350);
  await ap.click('#run'); await ap.waitForTimeout(450);
  await ap.click('#reset'); await ap.waitForTimeout(350);
  const snd = await ap.evaluate(() => ({ osc: window.__audio.osc, ctx: window.__audio.ctx, states: window.__audio.states }));
  assert.ok(snd.osc >= 4, '开启音效后 开关/切段/播放/重置 应有 ≥4 次真实发声，实测 ' + snd.osc + ' 次');
  assert.ok(snd.states.length === snd.osc && snd.states.every(s => s === 'running'),
    '有发声发生在 AudioContext 非 running 状态（被自动播放策略挂起，用户听不到）：' + JSON.stringify(snd.states));
  audioOut = { osc: snd.osc, ctxCreated: snd.ctx, allRunning: true };
  await ap.close(); await actx.close();
  const buf = fs.readFileSync(file);
  const result = {
    offline: true, file: path.relative(path.resolve(__dirname, '..', '..'), file), bytes: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex'), externalRequests: external.length, errors,
    stages: n, labelCountsPerStage: counts, controlsChecked: ctlKeys.length,
    mobile: { noSideScroll: scroll <= 1, metricsInsideViewport: readable }, functionalContract: '8/8',
    playback: { toggles: true, advancedWhilePlaying: clock[2] ? clock[1] > clock[0] : null, frozenWhilePaused: clock[2] ? null : clock[1] === clock[0] },
    resetRestoresControls: restored, audio: audioOut,
    visualAcceptance: 'pending-user-review'
  };
  fs.writeFileSync(path.join(out, 'functional-verification.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result));
  await context.close(); await mob.close(); await browser.close();
})().catch(async e => {
  console.error('功能契约未通过：' + (e.message || e));
  /* 失败也要收干净：不关浏览器时 Node 会一直占着进程，看起来就像「卡住」 */
  try { await browser.close(); } catch { }
  process.exit(1);
});
`);

write('perf.cjs', "/* 性能契约：同会话配对测帧时间，并把「这份数据属于哪个构建」写进证据。\n   新学科没有第一轮初版时，参照换成化学样板并在 verdict 里写明——不假装配上了初版。 */\nconst { chromium } = require('../build/node_modules/playwright');\nconst path = require('node:path'), { pathToFileURL } = require('node:url'), fs = require('node:fs'), crypto = require('node:crypto');\nconst SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'subject-spec.json'), 'utf8'));\nconst REG = require('../subjects.cjs');\nconst ent = REG.byId.get(SPEC.id);\nconst newFile = path.resolve(__dirname, '..', '..', SPEC.deliverable);\n/* 初版按注册表给：新学科与专题课没有第一轮初版，返回 null 时显式改用质量基准当参照，\n   绝不按学科名去猜一个初版（银镜反应若按「化学」去拼，会配到合成氨那节课的旧文件）。 */\nconst origRel = REG.ORIGINAL(ent);\nconst oldFile = origRel ? path.resolve(__dirname, '..', '..', origRel) : null;\nconst refFile = path.resolve(__dirname, '..', '..', REG.SAMPLE_BAR);\nconst baseline = oldFile && fs.existsSync(oldFile) ? { file: oldFile, role: '第一轮初版' } : { file: refFile, role: '化学基准（本科无第一轮初版，参照它）' };\n\nasync function measure(browser, file) {\n  const page = await browser.newPage({ viewport: { width: 1440, height: 1080 }, deviceScaleFactor: 1 });\n  await page.goto(pathToFileURL(file).href);\n  await page.waitForFunction(() => document.documentElement.dataset.ready === 'true', null, { timeout: 90000 });\n  await page.waitForTimeout(3000);\n  const batches = [];\n  for (let k = 0; k < 3; k++) {\n    const d = await page.evaluate(() => new Promise(res => {\n      const t = []; let last = performance.now(), n = 0;\n      const step = now => { t.push(now - last); last = now; if (++n < 61) requestAnimationFrame(step); else res(t.slice(1)); };\n      requestAnimationFrame(step);\n    }));\n    d.sort((a, b) => a - b); batches.push(+d[Math.floor(d.length / 2)].toFixed(2));\n  }\n  const cost = await page.evaluate(() => {\n    let meshes = 0, tris = 0;\n    lessonApp.renderer.info.reset(); lessonApp.renderer.render(lessonApp.scene, lessonApp.camera);\n    const calls = lessonApp.renderer.info.render.calls;\n    lessonApp.scene.traverse(o => { if (o.isMesh) { meshes++; tris += ((o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3) * (o.isInstancedMesh ? o.count : 1); } });\n    return { meshes, tris: Math.round(tris), calls };\n  });\n  await page.close();\n  return { batches, cost };\n}\nconst med = a => +a.slice().sort((x, y) => x - y)[a.length >> 1].toFixed(1);\n\n(async () => {\n  const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-background-timer-throttling'] });\n  try {\n    const out = { method: '同会话配对 rAF 帧间隔中位，3×60 帧 ×2 轮，1440×1080，全景段', 参照角色: baseline.role, newB: [], oldB: [] };\n    for (let r = 0; r < 2; r++) {\n      const n = await measure(browser, newFile), o = await measure(browser, baseline.file);\n      out.newB.push(...n.batches); out.oldB.push(...o.batches);\n      out.newCost = n.cost; out.oldCost = o.cost;\n    }\n    out.sha256 = crypto.createHash('sha256').update(fs.readFileSync(newFile)).digest('hex');\n    out.new = { medianMs: med(out.newB), minMs: Math.min(...out.newB), maxMs: Math.max(...out.newB), cost: out.newCost };\n    out.old = { medianMs: med(out.oldB), minMs: Math.min(...out.oldB), maxMs: Math.max(...out.oldB), cost: out.oldCost };\n    delete out.newB; delete out.oldB;\n    out.verdict = '新构建中位帧时间 ' + out.new.medianMs + 'ms vs ' + baseline.role + ' ' + out.old.medianMs + 'ms；draw call ' + out.new.cost.calls + ' vs ' + out.old.cost.calls + '，网格 ' + out.new.cost.meshes + ' vs ' + out.old.cost.meshes;\n    fs.mkdirSync(path.join(__dirname, 'evidence'), { recursive: true });\n    fs.writeFileSync(path.join(__dirname, 'evidence', 'performance-comparison.json'), JSON.stringify(out, null, 2));\n    console.log(out.verdict);\n    /* 正向闸：新学科不该比参照慢一档以上（帧时间 1.6 倍），超了就停下别往下走 */\n    if (out.new.medianMs > out.old.medianMs * 1.6) { console.error('★帧时间超出参照 1.6 倍，性能门未过'); process.exitCode = 1; }\n  } finally { await browser.close(); }\n})().catch(e => { console.error(e.message || e); process.exit(1); });\n");
write('capture.cjs', `/* 逐段截图 + 移动端：交给用户做视觉验收的证据（闸门 11）。 */
const { chromium } = require('../build/node_modules/playwright');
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
`);

/* —— 生成后自检：构建 + 结构契约（--no-selftest 跳过，用于 GPU 正被其他测量占用时） —— */
const cp = require('node:child_process');
console.log('已生成 ' + dir);
for (const f of fs.readdirSync(dir)) console.log('  ' + f);
if (rest.includes('--no-selftest')) { console.log('已跳过自检（--no-selftest）：稍后手动跑 build.cjs 与 --test。'); process.exit(0); }
try { cp.execFileSync(process.execPath, [path.join(dir, 'build.cjs')], { stdio: 'inherit' }); }
catch { console.log('构建自检未通过（骨架阶段属正常：scene.js 还没建模，模板里可能缺 KIT 占位）。'); }
try {
  const out = cp.execFileSync(process.execPath, ['--test', path.join(dir, id + '.test.cjs')], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  console.log(out); console.log('结构契约 6/6');
} catch (e) {
  const out = String((e.stdout || '') + (e.stderr || ''));
  process.stdout.write(out.split('\n').filter(l => /^(not ok|ok|# (tests|pass|fail))|^ℹ (tests|pass|fail)/.test(l.trim()) || /ERR_ASSERTION|AssertionError/.test(l)).slice(0, 24).join('\n') + '\n');
  const p = (out.match(/^ℹ pass (\d+)/m) || [, '?'])[1], f = (out.match(/^ℹ fail (\d+)/m) || [, '?'])[1];
  console.log(`结构契约 ${p}/6 通过、${f} 条未过——骨架阶段这是预期（还没建模），但交付前必须 6/6，且不许为了过检改断言口径。`);
}
console.log('\n下一步（顺序不能换）：\n  1. 填 lesson-data.cjs 的真实教学内容与 evaluate()\n  2. 建模 scene.js，并给每段填 targets/anchors\n  3. node ' + id + '-rebuild/build.cjs\n  4. node ' + id + '-rebuild/verify.cjs\n  5. node ' + id + '-rebuild/perf.cjs\n  6. node output/build/audit-post-chain.cjs "' + SPEC.deliverable + '"\n  7. node ' + id + '-rebuild/capture.cjs\n  8. 停下来向用户要视觉验收');
