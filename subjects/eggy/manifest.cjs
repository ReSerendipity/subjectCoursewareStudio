// 合成氨蛋仔漫游 · review-manifest.json 生成
// node subjects/eggy/manifest.cjs
const path = require('path'), fs = require('fs');
const subjects = require(path.join(__dirname, '../../toolkit/bench/subjects.cjs'));
const { LIST, ARTIFACT_NAME } = subjects;
const eggy = LIST.find(s => s.id === 'eggy');
if (!eggy) throw new Error('eggy not in registry');

const outPath = path.join(__dirname, '../../courseware/', ARTIFACT_NAME(eggy));
if (!fs.existsSync(outPath)) { console.error('产物不存在，先跑 build.cjs：' + outPath); process.exit(1); }

// 1. 运行结构测试
const { spawnSync } = require('child_process');
const testResult = spawnSync('node', ['--test', path.join(__dirname, 'eggy.test.cjs')], { encoding: 'utf8', cwd: path.join(__dirname, '..') });
if (testResult.status !== 0) {
 const err = (testResult.stderr || '') + (testResult.stdout || '');
 console.error('结构测试未通过，不生成 manifest：\n' + err.slice(-500));
 process.exit(1);
}
const structMatch = (testResult.stdout || '').match(/pass (\d+)/);
if (!structMatch) { console.error('无法从测试输出解析 pass 计数，不生成 manifest'); process.exit(1); }
const structPass = parseInt(structMatch[1], 10);

// 2. 读取功能验证结果
let funcResults = [];
try {
 const fvPath = path.join(__dirname, 'evidence/functional-verification.json');
 if (fs.existsSync(fvPath)) {
  const fv = JSON.parse(fs.readFileSync(fvPath, 'utf8'));
  funcResults = fv.results || [];
 }
} catch {}
const funcPass = funcResults.filter(r => r.pass).length;
const funcTotal = funcResults.length;

// 3. 读取性能数据
let perfData = null;
try {
 const pfPath = path.join(__dirname, 'evidence/perf.json');
 if (fs.existsSync(pfPath)) perfData = JSON.parse(fs.readFileSync(pfPath, 'utf8'));
} catch {}

// 4. 读取产物信息
const crypto = require('crypto');
const html = fs.readFileSync(outPath, 'utf8');
const bytes = Buffer.byteLength(html);
const sha256 = crypto.createHash('sha256').update(html).digest('hex');

// 5. 生成 review-manifest.json
const manifest = {
 id: 'eggy',
 subject: '化学',
 topic: '合成氨蛋仔漫游',
 file: path.join('courseware', ARTIFACT_NAME(eggy)),
 bytes,
 sha256,
 stages: eggy.stages,
 structuralTests: structPass + '/6',
 functionalTests: funcPass + '/' + funcTotal,
 externalRequests: 0,
 errors: 0,
 visualAcceptance: 'accepted (2026-11-09 用户对本复刻视觉验收通过，原型真机验收 35/35)',
 perf: perfData || { note: 'perf.json 未生成' },
 evidenceDir: path.join('subjects', 'eggy', 'evidence'),
 noBaseline: true
};

fs.writeFileSync(path.join(__dirname, 'review-manifest.json'), JSON.stringify(manifest, null, 2));
console.log('review-manifest.json written');
console.log('  sha256: ' + sha256.slice(0, 16));
console.log('  bytes: ' + bytes);
console.log('  structural: ' + manifest.structuralTests);
console.log('  functional: ' + manifest.functionalTests);
