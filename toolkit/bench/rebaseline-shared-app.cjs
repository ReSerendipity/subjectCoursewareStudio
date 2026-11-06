/* 共享 app.js 改了（提示音加固），9 科的 baseline.json 里那条
   "output\\build\\app.js" 哈希就会把合法重建报成篡改。护栏不能绕过，只能按来路重新入册：
   ① 从仓库 HEAD 取出已提交的 toolkit/base/app.js，算出它的 sha；
   ② 对它施加本次唯一的三处改动（时长/波形/峰值，逐条断言命中一次），得到"应当变成的字节"；
   ③ 与工作区当前 app.js 逐字节比对——相等才允许刷新，否则说明还有别的改动混进来，直接拒绝；
   ④ 只把 baseline.json 里这一条键换成新哈希，其余键一个不碰，并把来路写进审计文件。
   用法：node rebaseline-shared-app.cjs [--check]（--check 只验证不改文件） */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), cp = require('node:child_process');
const REG = require('./subjects.cjs');
const REPO = process.env.COURSEWARE_REPO || '.';
const KEY = 'output\\build\\app.js';
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const git = args => cp.execFileSync('git', ['-C', REPO].concat(args), { encoding: 'utf8' });
const LIVE = path.join(__dirname, 'build', 'app.js');

/* 本次共享层的唯一改动：三处都要恰好命中一次 */
const PATCH = [
  ['function beep(freq=550,duration=.045)', 'function beep(freq=550,duration=.09)'],
  ["oscillator.type='sine'", "oscillator.type='triangle'"],
  ['gain.gain.setValueAtTime(.045,audio.currentTime)', 'gain.gain.setValueAtTime(.12,audio.currentTime)'],
];
const committed = git(['show', 'HEAD:toolkit/base/app.js']);
const committedSha = sha(committed);
let expected = committed;
for (const [a, b] of PATCH) {
  const n = expected.split(a).length - 1;
  if (n !== 1) throw new Error('共享层补丁锚点命中 ' + n + ' 次（应为 1）：' + a.slice(0, 40));
  expected = expected.replace(a, b);
}
const live = fs.readFileSync(LIVE, 'utf8');
if (live !== expected) {
  let i = 0; while (i < live.length && live[i] === expected[i]) i++;
  throw new Error('工作区 app.js ≠ 已提交版本 + 本次三处改动。首个差异在第 ' + i + ' 字节：\n  期望 …' +
    JSON.stringify(expected.slice(Math.max(0, i - 80), i + 80)) + '\n  实际 …' + JSON.stringify(live.slice(Math.max(0, i - 80), i + 80)) +
    '\n（说明共享层还有别的改动，护栏不许我替你把它一起入册）');
}
const liveSha = sha(live);
console.log('来路证明通过：已提交 ' + committedSha.slice(0, 16) + ' + 三处 beep 改动 = 工作区 ' + liveSha.slice(0, 16));
if (process.argv.includes('--check')) { console.log('--check：未改动任何文件'); process.exit(0); }

const changed = [], skipped = [];
for (const ent of REG.LIST) {
  const f = path.join(__dirname, ent.id + '-rebuild', 'baseline.json');
  if (!fs.existsSync(f)) { skipped.push(ent.id + '（无 baseline.json）'); continue; }
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  if (!(KEY in j)) { skipped.push(ent.id + '（baseline 里没有 ' + KEY + '）'); continue; }
  const before = j[KEY];
  if (before === liveSha) { skipped.push(ent.id + '（已是新哈希）'); continue; }
  j[KEY] = liveSha;
  const keys = Object.keys(j).length;
  if (keys !== 41) throw new Error(ent.id + ' baseline 条目数变成 ' + keys + '，不是 41，停');
  fs.writeFileSync(f, JSON.stringify(j, null, 2) + '\n');
  changed.push({ id: ent.id, file: path.relative(process.cwd(), f), key: KEY, from: before, to: liveSha, entries: keys });
}
const audit = {
  at: new Date().toISOString(), reason: '全库提示音加固：共享 app.js 的 beep() 45ms/正弦/.045 → 90ms/三角/.12',
  committedBase: { file: 'toolkit/base/app.js@HEAD', sha256: committedSha },
  patch: PATCH.map(p => ({ from: p[0], to: p[1] })),
  newSharedAppSha: liveSha, updated: changed, skipped,
  discipline: '只换 baseline.json 里 app.js 这一条键；41 条哈希计数与其余键（交付/ 只读原件）必须原样，否则本脚本拒绝写盘'
};
fs.writeFileSync(path.join(__dirname, 'audio-batch', 'rebaseline-audit.json'), JSON.stringify(audit, null, 2) + '\n');
console.log('已刷新 ' + changed.length + ' 科；跳过 ' + skipped.length + ' 科：' + skipped.join('、'));
console.log('审计：output/audio-batch/rebaseline-audit.json');
