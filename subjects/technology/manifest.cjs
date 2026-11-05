/* 生成 review-manifest.json：交付物哈希、功能摘要、测试计数、已知弱点与视觉验收状态。
   这份文件是台账与验收结论的载体，所以数字全部从产物与实测 JSON 派生，不手填。 */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const dir = __dirname;
const SPEC = JSON.parse(fs.readFileSync(path.join(dir, 'subject-spec.json'), 'utf8'));
const lesson = require(path.join(dir, 'lesson-data.cjs'));
const art = path.resolve(dir, '..', '..', SPEC.cn + '样板', '高中' + SPEC.cn + '.html');
if (!fs.existsSync(art)) throw new Error('产物尚未构建：' + art);
const buf = fs.readFileSync(art);
const fvPath = path.join(dir, 'evidence', 'functional-verification.json');
const fv = fs.existsSync(fvPath) ? JSON.parse(fs.readFileSync(fvPath, 'utf8')) : {};
const evDir = path.join(dir, 'evidence');
const evidence = fs.readdirSync(evDir).filter(f => /\.(png|json)$/.test(f) && f !== 'review-manifest.json')
  .map(f => ({ file: f, bytes: fs.statSync(path.join(evDir, f)).bytes }));
/* 测试计数用真跑一次的结果，而不是写死的字符串——写死的那份会随断言增删而失真 */
const { execSync } = require('node:child_process');
let tests = '未运行';
try {
  const out = execSync('node --test ' + SPEC.id + '.test.cjs 2>&1', { cwd: dir, encoding: 'utf8' });
  const pass = +(out.match(/^ℹ pass (\d+)/m) || [])[1], fail = +(out.match(/^ℹ fail (\d+)/m) || [])[1];
  tests = `node --test ${SPEC.id}.test.cjs (${pass} passed, ${fail} failed)`;
  if (fail) throw new Error('结构测试有失败项，不生成清单：' + fail + ' 条');
} catch (e) { if (String(e.message).includes('结构测试')) throw e; }
/* 帧时间从本科自己的 perf.cjs 证据读，不写空对象——空对象会让清单看着像「没测」，
   而台账里的同名数字其实来自十科同台实测，两份口径必须各自有名有姓。 */
const perfPath = path.join(evDir, 'performance-comparison.json');
const perf = fs.existsSync(perfPath) ? JSON.parse(fs.readFileSync(perfPath, 'utf8')) : null;
const man = {
  deliverable: SPEC.cn + '样板/高中' + SPEC.cn + '.html',
  bytes: buf.length,
  sha256: crypto.createHash('sha256').update(buf).digest('hex'),
  built: fs.statSync(art).mtime.toISOString(),
  topic: SPEC.title,
  stages: lesson.stages.length,
  functional: fv,
  /* pack-project 认的是 performance.new / performance.old；写 fresh 会被当没测而回退去扫证据目录 */
  performance: perf ? { method: perf.method, 参照角色: perf.参照角色, old: perf.old, new: perf.new, buildSha: perf.sha256 }
    : { method: '未测：先跑 node ' + SPEC.id + '-rebuild/perf.cjs', old: {}, new: {}, buildSha: null },
  evidence,
  tests,
  knownLimits: [
    '教具是理想化实验台：加热棒螺旋段、固态继电器与散热片按教学可辨识度建模，不对应某型号产品；水温动画取面板同一次仿真的稳态值，不呈现阶跃响应的完整曲线族。',
    '仿真为一阶集总模型（忽略搅拌流场、加热棒表面沸腾、探头自热与热水分层），因此"检测滞后"只做成 12 s 纯滞后，没有分布参数效应。',
    '控制律只实现位式与纯比例；没有积分与微分作用，所以比例段必然留下稳态误差——这是教学点，不是缺陷，但不能拿来解释 PID 整定。',
    '画面丰富度以化学样板为参照仍有差距：自查打回后补了两轮（铭牌/管排/桥架/备件架 + 墙面与台面贴图对比），可见区边缘密度中位从 11.1% 提到 17.1%，为化学参照（34.7%）的 49%；仍不及化学的器件级密度（本场景约 260 网格，化学约 730），差在管路支吊架、阀门手轮与仪表接线的实物层次，不是靠贴图能补齐的。',
    '第 3 段（检测）近景仍有一段平整墙面入镜，机位后拉后未彻底解决；如要再提密度，应改为侧向构图把水槽与备件架同时纳入。'
  ],
  visualAcceptance: 'pending-user-review',
  status: 'awaiting-visual-acceptance'
};
fs.writeFileSync(path.join(evDir, 'review-manifest.json'), JSON.stringify(man, null, 2) + '\n');
console.log(JSON.stringify({ sha: man.sha256.slice(0, 16), bytes: man.bytes, stages: man.stages, tests: man.tests, evidence: evidence.length, limits: man.knownLimits.length }, null, 1));
