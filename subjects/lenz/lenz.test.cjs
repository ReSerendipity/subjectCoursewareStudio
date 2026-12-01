/* 楞次定律结构契约：真实 three.js、真实 kit/scene 装配顺序，不启动浏览器。 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const T = require('../../toolkit/base/node_modules/three/build/three.cjs');
const lesson = require(path.join(__dirname, 'lesson-data.cjs'));
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'subject-spec.json'), 'utf8'));
const repo = path.resolve(__dirname, '../..');
const noop = new Proxy(function () { }, { get: () => noop, apply: () => noop, set: () => true });
const makeCanvas = () => ({ width: 0, height: 0, style: {}, getContext: () => noop, toDataURL: () => '' });
const sandbox = {
  window: { LESSON: lesson, __LENZ_PASS__: 2 }, THREE: T, Math, console,
  document: { createElement: type => type === 'canvas' ? makeCanvas() : { style: {}, appendChild() { }, setAttribute() { } } }
};
sandbox.global = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'lenz-kit.js'), 'utf8'), sandbox);
vm.runInContext(fs.readFileSync(path.join(__dirname, 'scene.js'), 'utf8'), sandbox);
const root = new T.Object3D();
const labels = [];
const model = sandbox.window.buildScene({
  THREE: T, root,
  label: (text, x, y, z, stage = -1, variant = '') => {
    assert.ok([x, y, z].every(Number.isFinite), '标签坐标非有限：' + text);
    const o = { text, anchor: new T.Vector3(x, y, z), stage, variant };
    labels.push(o);
    return o;
  },
  scene: new T.Scene(), sun: new T.DirectionalLight(), hemi: new T.HemisphereLight()
});
const finite = n => typeof n === 'number' && Number.isFinite(n);

test('1 段数 = 机位数，机位数值有限且目标在地面以上', () => {
  assert.equal(model.targets.length, lesson.stages.length);
  for (const v of model.targets) {
    assert.ok(v.target.every(finite) && finite(v.distance) && finite(v.azimuth) && finite(v.polar));
    assert.ok(v.target[1] > 0 && v.distance > 5);
  }
});

test('2 几何有限，并达到网格/三角形/贴图材质预算', () => {
  let meshes = 0, tris = 0, bad = 0;
  const textured = new Set();
  root.traverse(o => {
    if (!(o.isMesh || o.isInstancedMesh) || !o.geometry) return;
    meshes++;
    const pos = o.geometry.attributes && o.geometry.attributes.position;
    if (pos) for (let i = 0; i < pos.count; i++) if (!finite(pos.getX(i)) || !finite(pos.getY(i)) || !finite(pos.getZ(i))) bad++;
    tris += pos ? ((o.geometry.index ? o.geometry.index.count : pos.count) / 3) * (o.isInstancedMesh ? o.count : 1) : 0;
    for (const m of Array.isArray(o.material) ? o.material : [o.material]) if (m && m.map) textured.add(m.uuid);
  });
  assert.equal(bad, 0);
  assert.ok(meshes >= SPEC.budget.minMeshes, `网格数 ${meshes} < ${SPEC.budget.minMeshes}`);
  assert.ok(tris >= SPEC.budget.minTriangles, `三角形 ${Math.round(tris)} < ${SPEC.budget.minTriangles}`);
  assert.ok(textured.size >= SPEC.budget.minTextured, `贴图材质 ${textured.size} < ${SPEC.budget.minTextured}`);
  console.log(`LENZ_GEOMETRY meshes=${meshes} triangles=${Math.round(tris)} textured=${textured.size}`);
});

test('3 每个控件在声明段都改变读数，且没有孤儿控件', () => {
  const keys = Object.keys(lesson.controls);
  const dflt = Object.fromEntries(keys.map(k => [k, lesson.controls[k].value]));
  const declared = new Set();
  lesson.stages.forEach((st, i) => {
    for (const k of st.controls || []) {
      declared.add(k);
      const c = lesson.controls[k];
      assert.ok(c, `第 ${i + 1} 段声明不存在的控件 ${k}`);
      const lo = lesson.evaluate({ ...dflt, [k]: c.min }, i);
      const hi = lesson.evaluate({ ...dflt, [k]: c.max }, i);
      assert.notDeepEqual(lo.metrics, hi.metrics, `控件 ${k} 在第 ${i + 1} 段没有读数变化`);
    }
  });
  assert.deepEqual(keys.filter(k => !declared.has(k)), []);
});

test('4 读数健全、标签唯一、含数字值可解析', () => {
  const dflt = Object.fromEntries(Object.keys(lesson.controls).map(k => [k, lesson.controls[k].value]));
  for (let i = 0; i < lesson.stages.length; i++) {
    const r = lesson.evaluate(dflt, i);
    assert.ok(r.metrics.length >= 2);
    assert.equal(new Set(r.metrics.map(m => m[0])).size, r.metrics.length);
    for (const [, v] of r.metrics) {
      const s = String(v);
      assert.ok(s.trim().length > 0);
      if (/\d/.test(s)) assert.ok(Number.isFinite(parseFloat(s.replace(/[^0-9.\-]/g, ''))));
    }
  }
});

test('5 标签锚点投影到面板左侧可见画布', () => {
  const camera = new T.PerspectiveCamera(43, 1440 / 1080, .1, 900);
  camera.setViewOffset(1440, 1080, 233, 0, 1440, 1080);
  for (const l of labels) {
    const v = model.targets[l.stage || 0];
    const radius = v.distance;
    camera.position.set(
      v.target[0] + radius * Math.sin(v.polar) * Math.sin(v.azimuth),
      v.target[1] + radius * Math.cos(v.polar),
      v.target[2] + radius * Math.sin(v.polar) * Math.cos(v.azimuth)
    );
    camera.lookAt(new T.Vector3(...v.target));
    camera.updateMatrixWorld();
    const p = l.anchor.clone().project(camera);
    const x = (p.x * .5 + .5) * 1440, y = (-p.y * .5 + .5) * 1080;
    assert.ok(p.z > -1 && p.z < 1, `标签 ${l.text} 在相机后`);
    assert.ok(x > 10 && x < 930, `标签 ${l.text} 投影 x=${x.toFixed(1)} 不在可见画布`);
    assert.ok(y > 70 && y < 1000, `标签 ${l.text} 投影 y=${y.toFixed(1)} 不可读`);
  }
});

test('6 不复用化学样板标志装置', () => {
  const names = [];
  root.traverse(o => { if (o.name) names.push(o.name.toLowerCase()); });
  for (const bad of SPEC.forbiddenProps) assert.ok(!names.some(n => n.includes(bad)), `出现外学科装置 ${bad}`);
});

test('7 电磁学不变量：速度为零无电流，匝数增电动势，电阻增电流减，磁极反转方向', () => {
  const base = { speed: 50, turns: 40, resistance: 8, pole: 1 };
  const zero = lesson.evaluate({ ...base, speed: 0 }, 1);
  assert.equal(zero.metrics.find(m => m[0] === '感应电流 |I|')[1], '0.000 A');
  const moreTurns = lesson.evaluate({ ...base, turns: 80 }, 1);
  const fewerTurns = lesson.evaluate({ ...base, turns: 20 }, 1);
  assert.ok(parseFloat(moreTurns.metrics[1][1]) > parseFloat(fewerTurns.metrics[1][1]));
  const moreR = lesson.evaluate({ ...base, resistance: 20 }, 1);
  const lessR = lesson.evaluate({ ...base, resistance: 2 }, 1);
  assert.ok(parseFloat(moreR.metrics[2][1]) < parseFloat(lessR.metrics[2][1]));
  const flipped = lesson.evaluate({ ...base, pole: -1 }, 2);
  assert.notEqual(flipped.metrics[3][1], lesson.evaluate(base, 2).metrics[3][1]);
});

test('8 开工前 20 份只读产物与历史初版哈希未变', () => {
  const baseline = JSON.parse(fs.readFileSync(path.join(__dirname, 'baseline.json'), 'utf8'));
  assert.equal(baseline.entries.length, 20);
  for (const ent of baseline.entries) {
    const file = path.join(repo, ent.file);
    const sha = crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    assert.equal(sha, ent.sha256, `只读基线被改动：${ent.file}`);
  }
});
