/* 四科「构造即声明档位」修正：把 SSAO 的构造分辨率改成与 resize() 相同的缩放档。
   行为无损——共享 app 初始化即调 resize()，首帧本来就跑缩放档；改的只是让源码说实话，
   并少一次渲染目标重分配。锚点必须唯一命中，否则中止。 */
const fs = require('node:fs'), path = require('node:path');
const JOBS = [
  ['chemistry', 'new SSAOPass(scene,camera,innerWidth,innerHeight,12)', 'new SSAOPass(scene,camera,Math.ceil(innerWidth*.6),Math.ceil(innerHeight*.6),12)'],
  ['physics', 'new SSAOPass(scene, camera, innerWidth, innerHeight, 12)', 'new SSAOPass(scene, camera, Math.ceil(innerWidth * .58), Math.ceil(innerHeight * .58), 12)'],
  ['biology', 'new SSAOPass(scene,camera,innerWidth,innerHeight,10)', 'new SSAOPass(scene,camera,Math.ceil(innerWidth*.6),Math.ceil(innerHeight*.6),10)'],
  ['geography', 'new SSAOPass(scene,camera,innerWidth,innerHeight,12)', 'new SSAOPass(scene,camera,Math.ceil(innerWidth*.6),Math.ceil(innerHeight*.6),12)']
];
for (const [id, from, to] of JOBS) {
  const p = path.join(__dirname, id + '-rebuild', 'render-entry.js');
  const t = fs.readFileSync(p, 'utf8');
  const hits = t.split(from).length - 1;
  if (hits !== 1) throw new Error(`${id}: 锚点命中 ${hits} 次（要求恰好 1 次），中止：${from}`);
  const flat = t.replace(/\s+/g, '');
  if (!flat.includes('ao.setSize(Math.ceil(w*')) throw new Error(id + ': resize() 里没有 ao.setSize(Math.ceil(w*…))，系数无法对齐，中止');
  fs.writeFileSync(p, t.replace(from, to));
  console.log(id + ': 构造已改为缩放档（与 resize() 同系数）');
}
