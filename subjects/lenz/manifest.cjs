/* 从真实产物、测试与证据生成 review-manifest；缺证据或测试失败时拒绝出清单。 */
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'subject-spec.json'), 'utf8'));
const lesson = require(path.join(__dirname, 'lesson-data.cjs'));
const repo = path.resolve(__dirname, '../..');
const art = path.resolve(repo, SPEC.deliverable);
const evDir = path.join(__dirname, 'evidence');
const read = name => JSON.parse(fs.readFileSync(path.join(evDir, name), 'utf8'));
if (!fs.existsSync(art)) throw new Error('产物尚未构建');
for (const name of ['functional-verification.json', 'performance-comparison.json', 'post-chain-audit.json', 'density-passes.json']) {
  if (!fs.existsSync(path.join(evDir, name))) throw new Error('缺少验收证据：' + name);
}
const run = spawnSync(process.execPath, ['--test', 'lenz.test.cjs'], { cwd: __dirname, encoding: 'utf8', maxBuffer: 8 << 20 });
const text = String(run.stdout || '') + String(run.stderr || '');
const pass = +(text.match(/^(?:ℹ|#) pass (\d+)/m) || [])[1];
const fail = +(text.match(/^(?:ℹ|#) fail (\d+)/m) || [])[1];
if (run.status !== 0 || !Number.isFinite(pass) || fail !== 0) {
  console.error(text);
  throw new Error('结构测试未全过，拒绝生成 manifest');
}
const fv = read('functional-verification.json');
const perf = read('performance-comparison.json');
const post = read('post-chain-audit.json');
const density = read('density-passes.json');
if (!fv || fv.functionalContract !== '8/8' || fv.externalRequests !== 0 || fv.errors.length) throw new Error('功能证据不合格');
if (!post.ok) throw new Error('后处理审计不合格');
if (density.length < 3) throw new Error('丰富度三轮证据不足');
const buf = fs.readFileSync(art);
const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
if (fv.sha256 !== sha256 || perf.sha256 !== sha256 || post.sha256 !== sha256 || density[density.length - 1].artifactSha256 !== sha256) throw new Error('证据与当前产物 SHA 不一致');
const evidence = fs.readdirSync(evDir)
  .filter(f => /\.(png|json)$/.test(f) && f !== 'review-manifest.json' && !f.includes('failed'))
  .map(f => ({ file: f, bytes: fs.statSync(path.join(evDir, f)).bytes, sha256: crypto.createHash('sha256').update(fs.readFileSync(path.join(evDir, f))).digest('hex') }));
const lastDensity = density[density.length - 1];
const man = {
  id: SPEC.id,
  deliverable: SPEC.deliverable,
  bytes: buf.length,
  sha256,
  built: fs.statSync(art).mtime.toISOString(),
  topic: SPEC.title,
  stages: lesson.stages.length,
  signatureElement: '磁体—多匝线圈—检流计联动；指针、箭头和面板读数共用同一 evaluate。',
  structural: { pass, total: pass + fail, command: 'node --test lenz.test.cjs' },
  functional: fv,
  performance: { method: perf.method, baselineRole: perf.baselineRole, old: { ...perf.old, medianMs: perf.old.medianLiveMs }, new: { ...perf.new, medianMs: perf.new.medianLiveMs }, buildSha: perf.sha256 },
  postChain: { ok: post.ok, init: post.init.passes, after: post.after.passes },
  densityPasses: density,
  baselineGuard: { files: 20, unchanged: fv.baseline.unchanged },
  evidence,
  knownLimits: [
    '装置为教学示意：磁体、线圈与检流计不对应具体型号；磁场线只表达方向，不按真实磁力线密度绘制。',
    '模型采用准稳态 ε = −N·dΦ/dt 与 I = ε/R，忽略自感、漏磁、磁体边缘场和回路分布参数。',
    `画面丰富度三轮实测：${density.map(d => `${d.tag} ${d.medianEdgePct}%`).join(' → ')}；最后一轮为化学参照的 ${lastDensity.pctOfChemistry}%。该指标只度量可见区细节密度，不等于审美或视觉验收。`,
    '移动端 390×844 的 DOM 溢出、字号与读数可见性已验证；触控 orbit/双指缩放的像素级回归未做。',
    '音效默认关闭；功能验证只证明 Web Audio 真实发声与 running 状态，不证明教室环境中的可听度。',
    '视觉结论仍为待用户验收；功能、结构、离线与性能通过不能替代画面验收。'
  ],
  visualAcceptance: {
    verdict: '待判',
    by: 'agent',
    at: new Date().toISOString(),
    artifactSha: sha256,
    framesJudged: 0,
    judgedVia: '尚未由用户逐帧验收',
    note: '等待用户打开 courseware/高中-物理-楞次定律.html 或 evidence/contact-sheet.png 判定'
  },
  status: 'awaiting-visual-acceptance'
};
fs.writeFileSync(path.join(evDir, 'review-manifest.json'), JSON.stringify(man, null, 2) + '\n');
console.log(JSON.stringify({ sha256: sha256.slice(0, 16), bytes: buf.length, tests: `${pass}/${pass + fail}`, evidence: evidence.length, density: lastDensity, status: man.status }));
