'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
// An explicit CJS entry avoids the dependency's legacy UMD `main` entry under modern Node.
const THREE = (function(){for(const p of ['../build/node_modules/three/build/three.cjs','../../toolkit/base/node_modules/three/build/three.cjs','three/build/three.cjs','three']){try{return require(p)}catch{}}throw new Error('three not found; run: cd toolkit/base && npm install')})();

const sourcePath = path.join(__dirname, 'environment.js');

function build(document) {
  assert.ok(fs.existsSync(sourcePath), 'environment.js must exist before it can be executed');
  const sandbox = { window: {}, console };
  if (document !== undefined) sandbox.document = document;
  vm.runInNewContext(fs.readFileSync(sourcePath, 'utf8'), sandbox, { filename: sourcePath });
  assert.equal(typeof sandbox.window.buildEnvironment, 'function');
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xb0b8bd, 0.005);
  const group = sandbox.window.buildEnvironment({ THREE, scene });
  group.updateMatrixWorld(true);
  return { group, scene };
}

function meshes(group) {
  const result = [];
  group.traverse(object => { if (object.isMesh) result.push(object); });
  return result;
}

function worldBounds(mesh, index) {
  if (!mesh.geometry.boundingBox) mesh.geometry.computeBoundingBox();
  const matrix = mesh.matrixWorld.clone();
  if (index !== undefined) {
    const instance = new THREE.Matrix4();
    mesh.getMatrixAt(index, instance);
    matrix.multiply(instance);
  }
  return mesh.geometry.boundingBox.clone().applyMatrix4(matrix);
}

function intersectsEquipment(bounds) {
  return bounds.max.x > -15 && bounds.min.x < 15 && bounds.max.z > -6 && bounds.min.z < 7;
}

function signature(group) {
  return meshes(group).map(mesh => ({
    name: mesh.name,
    matrix: Array.from(mesh.matrixWorld.elements),
    position: Array.from(mesh.geometry.attributes.position.array),
    instances: mesh.isInstancedMesh ? Array.from(mesh.instanceMatrix.array) : null,
    colors: mesh.instanceColor ? Array.from(mesh.instanceColor.array) : null
  }));
}

function budget(group) {
  let drawCalls = 0, triangles = 0, instanceBatches = 0, shadowBatches = 0;
  for (const mesh of meshes(group)) {
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    drawCalls += materials.reduce((sum, material) => sum + (material.transparent && material.side === THREE.DoubleSide && !material.forceSinglePass ? 2 : 1), 0);
    if (mesh.isInstancedMesh) instanceBatches++;
    if (mesh.castShadow) shadowBatches++;
    triangles += (mesh.geometry.index ? mesh.geometry.index.count : mesh.geometry.attributes.position.count) / 3 * (mesh.isInstancedMesh ? mesh.count : 1);
  }
  return { drawCalls, triangles, instanceBatches, shadowBatches };
}

test('environment.js exists (test-first contract)', () => {
  assert.ok(fs.existsSync(sourcePath), 'Missing environment.js');
});

test('actual THREE builds a nonempty named scene without document or canvas', () => {
  const { scene, group } = build();
  assert.ok(group instanceof THREE.Group);
  assert.equal(group.name, 'factory-environment');
  assert.equal(group.parent, scene);
  assert.equal(scene.children.length, 1, 'Only the owned group is added to the scene');
  assert.ok(meshes(group).length > 20, 'Environment contains more than a token ground and boxes');
  for (const name of ['site-ground', 'site-roads', 'workshop-walls', 'factory-walls', 'perimeter-fence', 'street-lamps', 'parked-cars', 'distant-process-towers', 'tree-canopies', 'horizon-hills', 'industrial-sky']) {
    assert.ok(group.getObjectByName(name), `Missing ${name}`);
  }
  assert.ok(group.getObjectByName('workshop-windows').isInstancedMesh);
  assert.ok(group.getObjectByName('tree-canopies').isInstancedMesh);
  assert.ok(group.getObjectByName('pipe-rack-railings').isInstancedMesh);
  assert.equal(scene.fog.density, 0.005, 'The environment does not replace renderer-owned fog');
});

test('every vertex, material, and instance transform is finite', () => {
  const { group } = build();
  group.traverse(object => {
    assert.ok(object.matrixWorld.elements.every(Number.isFinite), object.name);
    if (!object.isMesh) return;
    const geometry = object.geometry;
    for (const [name, attribute] of Object.entries(geometry.attributes)) {
      assert.ok(Array.from(attribute.array).every(Number.isFinite), `${object.name}.${name}`);
    }
    if (object.isInstancedMesh) {
      assert.ok(object.count > 0, object.name);
      assert.ok(Array.from(object.instanceMatrix.array).every(Number.isFinite), object.name);
      const matrix = new THREE.Matrix4();
      for (let i = 0; i < object.count; i++) {
        object.getMatrixAt(i, matrix);
        assert.ok(Math.abs(matrix.determinant()) > 1e-12, `${object.name} instance ${i} is degenerate`);
      }
    }
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    materials.forEach(material => {
      if (material.color) assert.ok(material.color.toArray().every(Number.isFinite));
      if (object.name !== 'industrial-sky') assert.equal(material.fog, true, object.name);
    });
  });
});

test('all site structures leave the central equipment rectangle unobstructed', () => {
  const { group } = build();
  for (const mesh of meshes(group)) {
    if (mesh.name === 'industrial-sky' || mesh.name === 'site-ground') continue;
    const count = mesh.isInstancedMesh ? mesh.count : 1;
    for (let i = 0; i < count; i++) {
      const bounds = worldBounds(mesh, mesh.isInstancedMesh ? i : undefined);
      assert.ok(!intersectsEquipment(bounds), `${mesh.name}[${i}] intrudes into equipment footprint: ${JSON.stringify(bounds)}`);
    }
  }
  const ground = group.getObjectByName('site-ground');
  const bounds = worldBounds(ground);
  assert.ok(bounds.max.x - bounds.min.x >= 200);
  assert.ok(bounds.max.z - bounds.min.z >= 200);
  const positions = ground.geometry.attributes.position;
  const index = ground.geometry.index;
  const count = index ? index.count : positions.count;
  for (let i = 0; i < count; i += 3) {
    const triangleBounds = new THREE.Box3();
    for (let j = 0; j < 3; j++) {
      const vertex = new THREE.Vector3().fromBufferAttribute(positions, index ? index.getX(i + j) : i + j);
      triangleBounds.expandByPoint(vertex.applyMatrix4(ground.matrixWorld));
    }
    assert.ok(!intersectsEquipment(triangleBounds), 'Ground must also leave the equipment floor clear');
  }
});

test('foreground roads, low workshops, skyline and sky have the requested scale', () => {
  const { group } = build();
  const roads = group.getObjectByName('site-roads');
  assert.ok(roads.isInstancedMesh);
  let foregroundRoad = false;
  for (let i = 0; i < roads.count; i++) {
    const bounds = worldBounds(roads, i);
    if (bounds.min.z <= 11.01 && bounds.max.z >= 15.99 && bounds.max.x - bounds.min.x > 80) foregroundRoad = true;
  }
  assert.ok(foregroundRoad, 'Continuous road must span z=11..16');
  const walls = group.getObjectByName('workshop-walls');
  for (let i = 0; i < walls.count; i++) assert.ok(worldBounds(walls, i).max.y <= 3.2);
  const towers = group.getObjectByName('distant-process-towers');
  for (let i = 0; i < towers.count; i++) assert.ok(worldBounds(towers, i).max.z < -50);
  const sky = group.getObjectByName('industrial-sky');
  assert.equal(sky.geometry.parameters.radius, 220);
  assert.ok(sky.material.isShaderMaterial);
  assert.match(sky.material.fragmentShader, /cloud|fbm/);
  assert.equal(sky.material.depthWrite, false);
});

test('geometry is seeded and repeated details stay inside the performance budget', () => {
  const first = build().group;
  assert.deepEqual(signature(first), signature(build().group));
  const { drawCalls, triangles, instanceBatches, shadowBatches } = budget(first);
  assert.ok(instanceBatches >= 15, `Only ${instanceBatches} instanced batches`);
  assert.ok(drawCalls + shadowBatches <= 220, `${drawCalls} color-pass + ${shadowBatches} single-light shadow batches exceeds 220`);
  assert.ok(triangles <= 250000, `${triangles} triangles exceeds the headless fallback budget`);
  console.log(`Headless geometry: ${drawCalls} color-pass draw calls; ${triangles} triangles; ${instanceBatches} instanced batches.`);
});

test('unavailable 2D canvas context safely falls back to self-contained geometry', () => {
  const { group } = build({ createElement: () => ({ getContext: () => null }) });
  assert.ok(meshes(group).length > 20);
});

test('procedural textures use a guarded canvas path and mipmapped filtering', () => {
  const canvases = [];
  const gradient = { addColorStop() {} };
  const context = new Proxy({
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
    createLinearGradient: () => gradient,
    createRadialGradient: () => gradient,
    getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
    measureText: () => ({ width: 60 })
  }, { get: (target, key) => key in target ? target[key] : () => {} });
  const document = { createElement: () => {
    const canvas = { width: 0, height: 0, getContext: () => context };
    canvases.push(canvas);
    return canvas;
  } };
  const { group } = build(document);
  const textures = new Set();
  for (const mesh of meshes(group)) {
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    materials.forEach(material => {
      for (const key of ['map', 'alphaMap', 'bumpMap', 'roughnessMap']) if (material[key]) textures.add(material[key]);
    });
  }
  assert.ok(canvases.length >= 5, 'Generate asphalt, concrete, roof, fencing and foliage textures');
  assert.ok(textures.size >= 5);
  for (const texture of textures) {
    assert.ok(texture.isCanvasTexture);
    assert.notEqual(texture.magFilter, THREE.NearestFilter);
    assert.notEqual(texture.minFilter, THREE.NearestFilter);
    assert.ok(texture.image.width >= 256);
  }
  const { drawCalls, triangles, shadowBatches } = budget(group);
  assert.ok(drawCalls + shadowBatches <= 220, 'Canvas path also respects the draw-call budget');
  assert.ok(triangles <= 200000, `${triangles} triangles exceeds the textured-path target`);
  for (const mesh of meshes(group)) {
    if (mesh.name === 'industrial-sky' || mesh.name === 'site-ground') continue;
    for (let i = 0; i < (mesh.isInstancedMesh ? mesh.count : 1); i++) {
      assert.ok(!intersectsEquipment(worldBounds(mesh, mesh.isInstancedMesh ? i : undefined)), `${mesh.name} textured geometry intrudes into equipment footprint`);
    }
  }
  console.log(`Canvas geometry (not a browser render): ${drawCalls} color-pass draw calls + ${shadowBatches} single-light shadow batches; ${triangles} triangles.`);
});

test('independent builds own their resources and can be disposed without touching caller assets', () => {
  const first = build();
  const second = build();
  const external = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial());
  first.scene.add(external);
  const ownedGeometries = new Set(meshes(first.group).map(mesh => mesh.geometry));
  let disposed = 0;
  ownedGeometries.forEach(geometry => geometry.addEventListener('dispose', () => disposed++));
  for (const mesh of meshes(second.group)) assert.ok(!ownedGeometries.has(mesh.geometry));
  first.group.userData.dispose();
  assert.equal(disposed, ownedGeometries.size);
  assert.equal(first.group.parent, null);
  assert.equal(external.parent, first.scene);
  assert.equal(second.group.parent, second.scene);
});
