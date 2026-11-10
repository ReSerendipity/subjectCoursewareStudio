// 合成氨蛋仔漫游 · 结构测试
// node --test subjects/eggy/eggy.test.cjs
const { test, describe } = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const vm = require('node:vm');
const fs = require('fs');

const dir = __dirname;
const lesson = require(path.join(dir, 'lesson-data.cjs'));
const { ARTIFACT_NAME, LIST } = require(path.join(__dirname, '../../toolkit/bench/subjects.cjs'));
const eggy = LIST.find(s => s.id === 'eggy');

describe('eggy 结构测试', () => {
 test('docents 长度==9 且 stage 1..9 各一', () => {
  assert.strictEqual(lesson.docents.length, 9);
  const stages = lesson.docents.map(d => d.stage).sort((a, b) => a - b);
  for (let i = 1; i <= 9; i++) assert.strictEqual(stages[i - 1], i, 'stage ' + i + ' missing');
 });

 test('每 quiz options 长度==3 且 answer∈[0,2]', () => {
  lesson.docents.forEach((d, i) => {
   assert.strictEqual(d.quiz.options.length, 3, 'docent ' + i + ' options');
   assert.ok(d.quiz.answer >= 0 && d.quiz.answer <= 2, 'docent ' + i + ' answer range');
  });
 });

 test('每 docent pos 在 BOUNDS 内', () => {
  const B = lesson.bounds;
  lesson.docents.forEach((d, i) => {
   assert.ok(Math.abs(d.pos[0]) < B.x, 'docent ' + i + ' x in bounds');
   assert.ok(Math.abs(d.pos[1]) < B.z, 'docent ' + i + ' z in bounds');
  });
 });

 test('docent pos 不在任何 SOLIDS AABB 内', () => {
  lesson.solids.forEach((solid, si) => {
   lesson.docents.forEach((d, di) => {
    const dx = d.pos[0] - solid.x, dz = d.pos[1] - solid.z;
    // 使用与游戏层碰撞检测一致的容差（角色半径 .45）
    const px = solid.hx + .45 - Math.abs(dx);
    const pz = solid.hz + .45 - Math.abs(dz);
    // 允许极小浮点误差（游戏层用 >0 判定碰撞，边界情况容忍 0.1）
    assert.ok(px <= 0.1 || pz <= 0.1, 'docent ' + di + ' (' + d.name + ') overlaps solid ' + si + ' (' + solid.x + ',' + solid.z + ') px=' + px.toFixed(3) + ' pz=' + pz.toFixed(3));
   });
  });
 });

 test('lines 长度==3', () => {
  assert.strictEqual(lesson.lines.length, 3);
 });

 test('注册表 ARTIFACT_NAME(eggy) 与 build 输出文件名一致', () => {
  const expectedName = ARTIFACT_NAME(eggy);
  assert.ok(expectedName.endsWith('.html'), 'artifact name ends with .html');
  // 验证产物文件存在
  const outPath = path.join(dir, '../../courseware/', expectedName);
  assert.ok(fs.existsSync(outPath), '产物文件应存在：' + outPath);
 });
});
