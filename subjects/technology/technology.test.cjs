/* 结构契约（最低六条，必须计数入库）：在 vm 里用真 three 跑 scene.js，不开浏览器。 */
const { test } = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const T = (function(){for(const p of ['../build/node_modules/three/build/three.cjs','../../toolkit/base/node_modules/three/build/three.cjs','three/build/three.cjs','three']){try{return require(p)}catch{}}throw new Error('three not found; run: cd toolkit/base && npm install')})();
const lesson = require(path.join(__dirname, 'lesson-data.cjs'));
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'subject-spec.json'), 'utf8'));
const sceneSrc = fs.readFileSync(path.join(__dirname, 'scene.js'), 'utf8');
const kitFile = path.join(__dirname, SPEC.id + '-kit.js');
/* 测试环境必须复刻产物的装配顺序：先 KIT 再 scene.js，否则 scene 里调 window.createXxxKit 就是空。
   kit 用 canvas 现生成贴图，所以这里要有 document 桩——桩只要能让构造跑通，
   不真画像素（无 WebGL 环境下贴图内容本来就不参与断言）。 */
const noop = new Proxy(function () { }, { get: () => noop, apply: () => noop, set: () => true });
const makeCanvas = () => ({ width: 0, height: 0, style: {}, getContext: () => noop, toDataURL: () => '' });
const sandbox = { window: {}, THREE: T, Math, console, document: { createElement: t => (t === 'canvas' ? makeCanvas() : { style: {}, appendChild() { }, setAttribute() { } }) } };
sandbox.global = sandbox; vm.createContext(sandbox);
sandbox.window.LESSON = lesson;   // 产物里由 app 注入 window.LESSON，测试必须同样给它
if (fs.existsSync(kitFile)) vm.runInContext(fs.readFileSync(kitFile, 'utf8'), sandbox);
vm.runInContext(sceneSrc, sandbox);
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
test('3 每个控件都必须驱动它所在段的可控量读数', () => {
  const keys = Object.keys(lesson.controls);
  assert.ok(keys.length >= 1, '课件至少要有可探究的可控量');
  const dflt = Object.fromEntries(keys.map(x => [x, lesson.controls[x].value]));
  /* 按段声明的 controls 逐条验，而不是拿默认段一刀切：
     位式段不吃比例增益是事实，把 gain 塞进段 1 才是造假。
     产物的面板本来也只渲染该段声明的控件，所以这条口径更贴产品，也更严——
     它同时要求「每个控件至少在一段里出现」，漏挂的控件会被判红。 */
  const declared = new Set();
  lesson.stages.forEach((st, i) => {
    for (const k of (st.controls || [])) {
      declared.add(k);
      const c = lesson.controls[k];
      assert.ok(c, `第 ${i + 1} 段声明了不存在的可控量：${k}`);
      const lo = lesson.evaluate({ ...dflt, [k]: c.min }, i);
      const hi = lesson.evaluate({ ...dflt, [k]: c.max }, i);
      assert.ok(JSON.stringify(lo.metrics) !== JSON.stringify(hi.metrics) || lo.status !== hi.status,
        `控件 ${k} 在第 ${i + 1} 段拖动后没有任何读数变化`);
    }
  });
  const orphan = keys.filter(k => !declared.has(k));
  assert.deepEqual(orphan, [], '这些可控量没有挂到任何一段：' + orphan.join(','));
});
test('4 读数健全：每段默认参数下至少两个读数、标签唯一、含数字的读数必须可解析', () => {
  const dflt = Object.fromEntries(Object.keys(lesson.controls).map(k => [k, lesson.controls[k].value]));
  const r = lesson.evaluate(dflt);
  assert.ok(Array.isArray(r.metrics) && r.metrics.length >= 2, 'evaluate() 默认参数下至少要有两个读数：' + JSON.stringify(r.metrics));
  const names = r.metrics.map(m => m[0]);
  assert.equal(new Set(names).size, names.length, '读数标签重复：' + names.join(','));
  for (const [k, v] of r.metrics) {
    const s = String(v);
    if (/\d/.test(s)) { const n = parseFloat(s.replace(/[^0-9.\-]/g, '')); assert.ok(Number.isFinite(n), '读数「' + k + '」含数字却无法解析：' + s); }
    assert.ok(s.trim().length > 0, '读数「' + k + '」为空');
  }
  for (const pair of SPEC.exclusivePairs) {
    const nums = pair.map(field => parseFloat(String((r.metrics.find(m => m[0] === field) || ['', '0'])[1]).replace(/[^0-9.\-]/g, '')));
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
