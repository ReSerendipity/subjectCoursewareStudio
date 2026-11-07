const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const THREE = (function(){for(const p of ['../build/node_modules/three/build/three.cjs','../../toolkit/base/node_modules/three/build/three.cjs','three/build/three.cjs','three']){try{return require(p)}catch{}}throw new Error('three not found; run: cd toolkit/base && npm install')})();
const lesson = require('./lesson-data.cjs');

function build() {
  for (const f of ['physics-kit.js', 'scene.js']) assert.ok(fs.existsSync(path.join(__dirname, f)), 'Rebuilt ' + f + ' is missing');
  const box = { window: {}, console };
  vm.createContext(box);
  for (const f of ['physics-kit.js', 'scene.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), box);
  const root = new THREE.Group(), labels = [], scene = new THREE.Scene();
  const label = (text, x, y, z, stage = -1, variant = '') => {
    const a = new THREE.Object3D(); a.position.set(x, y, z);
    a.userData.element = { textContent: text, style: {} }; a.userData.stage = stage;
    root.add(a); labels.push(a); return a;
  };
  const samples = [];
  box.window.PhysicsHUD = { sample(s) { samples.push(s); }, preview() {}, stage() {}, reset() {} };
  const model = box.window.buildScene({ THREE, root, label, scene, renderer: null, sun: null, hemi: null });
  return { root, model, labels, samples };
}
const values = (o = {}) => ({ rpm: 45, field: .8, turns: 100, resistance: 30, ...o });
const run = (model, stage, v, t = 1, dt = .016, playing = false) => {
  const st = { values: v, playing, stage };
  model.update(t, dt, st); return st;
};

test('seven stages expose matching navigation targets and physically finite geometry', () => {
  const { root, model, labels } = build();
  assert.equal(model.targets.length, lesson.stages.length);
  assert.equal(model.targets.length, 7);
  assert.ok(labels.length >= 16, 'scene labels missing');
  for (let s = 0; s < 7; s++) {
    model.setStage(s);
    run(model, s, values());
  }
  root.updateMatrixWorld(true);
  let meshes = 0, tris = 0;
  root.traverse(o => {
    assert.ok(o.matrixWorld.elements.every(Number.isFinite), 'non-finite matrix on ' + (o.name || o.type));
    if (o.isMesh) {
      meshes++;
      const a = o.geometry.attributes.position.array;
      assert.ok(a.length > 0 && [...a].every(Number.isFinite), 'non-finite vertex in ' + (o.name || o.type));
      tris += (o.geometry.index ? o.geometry.index.count : a.length / 3) / 3 * (o.isInstancedMesh ? o.count : 1);
    }
  });
  assert.ok(meshes > 400, 'mesh density too low: ' + meshes);
  assert.ok(tris > 80000, 'triangle density too low: ' + tris);
  assert.ok(root.getObjectByName('physics-generator'));
  assert.ok(root.getObjectByName('lab-environment'));
});

test('both slip rings are complete rings and no commutator is modelled', () => {
  const { root, model } = build();
  for (const name of ['slip-ring-upper', 'slip-ring-lower']) {
    const ring = root.getObjectByName(name);
    assert.ok(ring, name + ' missing');
    let fullTori = 0, cylinders = 0;
    ring.traverse(o => {
      if (o.isMesh && o.geometry.type === 'TorusGeometry') {
        assert.equal(o.geometry.parameters.arc, Math.PI * 2, name + ' torus is not a full ring');
        fullTori++;
      }
      if (o.isMesh && o.geometry.type === 'CylinderGeometry' && Math.abs(o.geometry.parameters.height - .032) < 1e-6) cylinders++;
    });
    assert.ok(fullTori >= 2, name + ' should have two full torus edges');
    assert.equal(cylinders, 1, name + ' should have one full cylindrical contact band');
  }
  root.traverse(o => { assert.ok(!/commutator|换向器/i.test(o.name || ''), 'commutator object present: ' + o.name); });
  const text = JSON.stringify(lesson.stages);
  assert.ok(text.includes('两个完整'));
  assert.ok(text.includes('换向器'));
  assert.ok(text.includes('这不是换向器'));
});

test('Φ and e follow textbook laws in the live simulation and reverse with n', () => {
  const { model, samples } = build();
  model.reset(); model.setStage(3);
  const v = values({ rpm: 45 });
  run(model, 3, v, 0, 0);
  run(model, 3, v, .5, .5, true);
  const s = samples[samples.length - 1];
  const omega = 45 * Math.PI * 2 / 60, fluxMax = .8 * .12, peak = 100 * .8 * .12 * omega;
  assert.ok(Math.abs(s.flux - fluxMax * Math.cos(omega * .5)) < 1e-9, 'Φ must be BS cosθ');
  assert.ok(Math.abs(s.emf - peak * Math.sin(omega * .5)) < 1e-9, 'e must be NBSω sinθ');
  assert.ok(Math.abs(s.peakEmf - peak) < 1e-9);
  assert.ok(Math.abs(s.current - s.emf / 30) < 1e-12);
  assert.ok(s.peakEmf > 44 && s.peakEmf < 46);
  // reverse: angle decreases, so at t=0.5 the phase is -ω/2 and e flips sign
  const { model: m2, samples: s2 } = build();
  m2.reset(); m2.setStage(3);
  run(m2, 3, values({ rpm: -45 }), 0, 0);
  run(m2, 3, values({ rpm: -45 }), .5, .5, true);
  const r = s2[s2.length - 1];
  assert.ok(Math.abs(r.flux - s.flux) < 1e-9, 'Φ should be symmetric');
  assert.ok(Math.abs(r.emf + s.emf) < 1e-9, 'e should flip sign when n reverses');
});

test('freezeAtZero stops exactly at θ=0 with Φ maximum and e=0', () => {
  const { model, samples } = build();
  model.reset(); model.setStage(3);
  assert.equal(model.freezeAtZero(), true);
  const st = { values: values({ rpm: 45 }), playing: true, stage: 3 };
  for (let i = 0; i < 400 && st.playing; i++) model.update(i * .01, .01, st);
  assert.equal(st.playing, false, 'freeze must stop playback');
  const s = samples[samples.length - 1];
  assert.equal(s.frozen, true);
  assert.equal(s.pendingFreeze, false);
  assert.ok(Math.abs(s.theta) < .1, 'theta should settle at 0, got ' + s.theta);
  assert.ok(Math.abs(s.flux - .096) < 2e-3, 'flux should be maximum at θ=0, got ' + s.flux);
  assert.ok(Math.abs(s.emf) < 2e-3, 'emf should be zero at θ=0, got ' + s.emf);
  assert.ok(Math.abs(s.flux - s.fluxMax) < 2e-3, 'Φ should equal Φₘ at θ=0');
  assert.ok(Math.abs(s.phase) < 2e-3, 'phase should be exactly zero');
  // low speed refuses to freeze rather than seeking forever
  const { model: slow } = build();
  slow.reset();
  run(slow, 3, values({ rpm: 0 }), 0, 0);
  assert.equal(slow.freezeAtZero(), false);
});

test('each control changes its own named scene quantity', () => {
  const { root, model } = build();
  // rpm: rotor angle advances with signed angular velocity
  model.reset();
  run(model, 2, values({ rpm: 45 }), .5, .5, true);
  const forward = root.getObjectByName('rotor-assembly').rotation.y;
  model.reset();
  run(model, 2, values({ rpm: 0 }), .5, .5, true);
  assert.ok(Math.abs(root.getObjectByName('rotor-assembly').rotation.y) < 1e-9, 'n=0 must not rotate');
  model.reset();
  run(model, 2, values({ rpm: -45 }), .5, .5, true);
  const reverse = root.getObjectByName('rotor-assembly').rotation.y;
  assert.ok(forward > 2.3 && forward < 2.4, 'n=45 should give +2.356 rad in 0.5 s, got ' + forward);
  assert.ok(Math.abs(reverse + forward) < 1e-9, 'negative n must rotate the other way');
  // field: B=0 hides the field pulse layer; field lines opacity responds to B
  model.reset(); model.setStage(1);
  run(model, 1, values({ field: .8 }), 1, .016);
  const pulses = root.getObjectByName('field-lines').children.find(o => o.isPoints);
  assert.equal(pulses.visible, true, 'field pulses should show with B>0');
  run(model, 1, values({ field: 0 }), 1.02, .016);
  assert.equal(pulses.visible, false, 'B=0 must hide field pulses');
  // turns: doubling N raises peak power and therefore resistor heat
  const heat = () => { const m = root.getObjectByName('load-resistor').children.find(o => o.isMesh).material; return m.emissiveIntensity; };
  model.reset(); model.setStage(6);
  run(model, 6, values({ turns: 10 }), 1, .016);
  const lowTurns = heat();
  run(model, 6, values({ turns: 300 }), 1.02, .016);
  const highTurns = heat();
  assert.ok(highTurns > lowTurns + .2, 'N must change resistor heat: ' + lowTurns + ' -> ' + highTurns);
  // resistance: same emf, less current and less heat at higher R
  run(model, 6, values({ resistance: 100, turns: 100 }), 1.04, .016);
  const highR = heat();
  run(model, 6, values({ resistance: 10, turns: 100 }), 1.06, .016);
  const lowR = heat();
  assert.ok(lowR > highR + .2, 'R must change current heat: ' + highR + ' -> ' + lowR);
});

test('stage 3 ghosts the south pole and restores it on other stages', () => {
  const { root, model } = build();
  const south = root.getObjectByName('pole-south');
  const orig = south.children.length;
  model.setStage(0);
  const first = south.children[0];
  const normal = first.material.opacity;
  model.setStage(3);
  assert.equal(first.material.opacity, .04, 'stage 3 should ghost the S pole');
  model.setStage(1);
  assert.equal(first.material.opacity, normal, 'other stages should restore the S pole');
  assert.equal(south.children.length, orig);
});
