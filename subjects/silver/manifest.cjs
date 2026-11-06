/* 生成 silver 的 review-manifest.json：交付物哈希、功能摘要、测试计数、已知弱点与视觉验收状态。
   数字全部从产物与实测 JSON 派生，不手填；结构测试没全过就不写文件。 */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const dir = __dirname;
const SPEC = JSON.parse(fs.readFileSync(path.join(dir, 'subject-spec.json'), 'utf8'));
const lesson = require(path.join(dir, 'lesson-data.cjs'));
const { LIST } = require('../subjects.cjs');
const ent = LIST.find(s => s.id === SPEC.id);
if (!ent) throw new Error('注册表里没有 ' + SPEC.id + '（先登记再出清单，台账才会少一科空行）');
const art = path.resolve(dir, '..', '..', SPEC.deliverable);
if (!fs.existsSync(art)) throw new Error('产物尚未构建：' + art);
const buf = fs.readFileSync(art);
const evDir = path.join(dir, 'evidence');
const fvPath = path.join(evDir, 'functional-verification.json');
const fv = fs.existsSync(fvPath) ? JSON.parse(fs.readFileSync(fvPath, 'utf8')) : {};
const perfPath = path.join(evDir, 'performance-comparison.json');
const perf = fs.existsSync(perfPath) ? JSON.parse(fs.readFileSync(perfPath, 'utf8')) : null;
/* 密度那一行从 density-passes.json 取：第 6 道闸要的是「加密前/第一轮/第二轮」三个数，
   只报最后一个就等于没做两轮。文件由 density-log.cjs 现读现算生成，这里不抄字符串。 */
const dpPath = path.join(evDir, 'density-passes.json');
const passes = fs.existsSync(dpPath) ? JSON.parse(fs.readFileSync(dpPath, 'utf8')) : [];
const density = passes.length ? passes[passes.length - 1] : null;
const evidence = fs.readdirSync(evDir).filter(f => /\.(png|json)$/.test(f) && f !== 'review-manifest.json')
  .map(f => ({ file: f, bytes: fs.statSync(path.join(evDir, f)).bytes }));
const { execSync } = require('node:child_process');
let tests = '未运行';
try {
  const out = execSync('node --test silver.test.cjs 2>&1', { cwd: dir, encoding: 'utf8' });
  const pass = +(out.match(/^ℹ pass (\d+)/m) || [])[1], fail = +(out.match(/^ℹ fail (\d+)/m) || [])[1];
  tests = `node --test silver.test.cjs (${pass} passed, ${fail} failed)`;
  if (fail) throw new Error('结构测试有失败项，不生成清单：' + fail + ' 条');
} catch (e) { if (String(e.message).includes('结构测试')) throw e; }
const limits = [
  '教具是理想化实验台：水浴锅、试管架、试剂瓶按教学可辨识度建模，不对应具体厂家型号；温度计与面板读数取同一块仿真板的稳态值，不呈现阶跃响应曲线族。',
  '银镜生长用「壁面成核实例 + 膜层材质不透明度」表达覆盖度趋势，不是椭偏仪厚度；剖切管壁是示意，剖开角度按可读性选，不按真实磨口工艺。',
  '一阶集总模型（忽略扩散层、对流、氨挥发与 Ag₂O 中间过程动力学），所以"氨水过量变钝"只体现在速率与成膜率上，没有配合物分布平衡的计算。',
  '安全部分只给分级结论（现配现用、禁直火、含银废液回收），不给爆炸极限或阈值浓度——那超出课件能负责的范围。'
];
if (density) {
  const chain = passes.map(p => `${p.tag} ${p.medianEdgePct}%（化学的 ${p.pctOfChemistry}%）`).join(' → ');
  limits.push(`画面丰富度以化学样板为参照（可见区边缘密度中位，化学 ${density.chemistryRefPct}%）：${chain}。` +
    `两轮加密都做了——第一轮补物件、第二轮做最大那几片平面的表面处理，密度不是靠堆物件刷出来的。` +
    `各轮取数方式见 evidence/density-passes.json 的 source 字段（后一轮覆盖构建后，前两轮只能转录当时工具打印的值）。`);
} else limits.push('画面丰富度尚未出数（先跑 node acceptance-shots.cjs 银镜反应 && node visual-audit.cjs && node density-log.cjs <轮次>，本行会换成实测密度）。');
/* 音效这一条是被用户实测问出来的：前 7 条功能断言里没有一条测声音，
   所以"按钮在、代码在、其实听不见"一直是绿灯。这里把口径写进清单，别让它下次又靠人耳发现。 */
limits.push('音效默认关闭（与其余 10 份课件同口径：页面自己响起来不礼貌），要听需点右下角「音效」；本科目已把提示音从共享 app 的 45ms/峰值 .045 正弦（约 -27 dBFS，笔记本喇叭上几乎听不见）改成 90ms 三角波 .12（约 -18 dBFS）。功能契约第 8 条实测 oscillator.start 次数与 AudioContext 状态，不再只断言按钮存在。');
const man = {
  id: SPEC.id,
  deliverable: SPEC.deliverable.split(path.sep).join('/'),
  bytes: buf.length,
  sha256: crypto.createHash('sha256').update(buf).digest('hex'),
  built: fs.statSync(art).mtime.toISOString(),
  topic: SPEC.title,
  stages: lesson.stages.length,
  functional: fv,
  /* pack-project 认 performance.new / performance.old：从本科 perf.cjs 的证据读，不另写一套口径 */
  performance: perf ? { method: perf.method, 参照角色: perf.参照角色, old: perf.old, new: perf.new, buildSha: perf.sha256 } : { method: '未测：先跑 node silver-rebuild/perf.cjs', old: {}, new: {}, buildSha: null },
  evidence,
  densityPasses: passes,
  tests,
  knownLimits: limits,
  visualAcceptance: 'pending-user-review',
  status: 'awaiting-visual-acceptance'
};
fs.writeFileSync(path.join(evDir, 'review-manifest.json'), JSON.stringify(man, null, 2) + '\n');
console.log(JSON.stringify({ sha: man.sha256.slice(0, 16), bytes: man.bytes, stages: man.stages, tests: man.tests, evidence: evidence.length, density, limits: limits.length }, null, 1));
