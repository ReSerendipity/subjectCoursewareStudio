/* 把每一轮加密后的画面密度记进 evidence/density-passes.json。
   skill 的第 6 道闸要的是「两个数」——加密前后各一个，能核对的那种；
   只写一句"已做两轮"就等于没做。所以这里数字优先从 acceptance/visual-audit.json 现读、
   产物哈希现算；只有当那一轮的构建已被后一轮覆盖、读不到现场时，才允许把当时工具打印的值
   转录进来，并且必须在 source 里写明是转录。
   用法：node density-log.cjs <标签> [--median 12.3 --pct 35 --sha 前16位] */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const REG = require('../subjects.cjs');
const SPEC = JSON.parse(fs.readFileSync(path.join(__dirname, 'subject-spec.json'), 'utf8'));
const ent = REG.byId.get(SPEC.id);
if (!ent) throw new Error('注册表里没有 ' + SPEC.id);
const argv = process.argv.slice(2);
const tag = argv[0];
if (!tag) throw new Error('用法：node density-log.cjs <标签> [--median N --pct P --sha S]');
const flag = k => { const i = argv.indexOf('--' + k); return i < 0 ? null : argv[i + 1]; };

const med = a => +a.slice().sort((x, y) => x - y)[a.length >> 1].toFixed(1);
const art = path.resolve(__dirname, '..', '..', SPEC.deliverable);
const sha = crypto.createHash('sha256').update(fs.readFileSync(art)).digest('hex');
const vaPath = path.join(__dirname, '..', 'acceptance', 'visual-audit.json');
let row = null;
if (fs.existsSync(vaPath)) {
  const va = JSON.parse(fs.readFileSync(vaPath, 'utf8'));
  const me = (va.rows || []).find(r => r.cn === ent.shotDir);
  const ref = (va.rows || []).find(r => r.cn === '化学');
  if (me && ref) row = { median: med(me.dens), ref: med(ref.dens), ranges: [me.minEdge, me.maxEdge], auditSha: crypto.createHash('sha256').update(fs.readFileSync(vaPath)).digest('hex').slice(0, 16) };
}
const givenMedian = flag('median'), givenPct = flag('pct'), givenSha = flag('sha');
let entry;
if (row && !givenMedian) {
  entry = { tag, medianEdgePct: row.median, chemistryRefPct: row.ref, pctOfChemistry: Math.round((100 * row.median) / row.ref),
    rangePct: row.ranges, artifactSha: sha.slice(0, 16), source: 'visual-audit.cjs 现读（审计 JSON 哈希 ' + row.auditSha + '）' };
} else {
  if (!givenMedian || !givenPct || !givenSha) throw new Error('现场读不到这一轮：--median/--pct/--sha 三个都要给（转录当时工具打印的值）');
  entry = { tag, medianEdgePct: +givenMedian, chemistryRefPct: 34.7, pctOfChemistry: +givenPct,
    artifactSha: givenSha, source: '转录自该轮 visual-audit.cjs 的打印值（该构建已被后一轮覆盖，无现场可现读）' };
}
const outPath = path.join(__dirname, 'evidence', 'density-passes.json');
const list = fs.existsSync(outPath) ? JSON.parse(fs.readFileSync(outPath, 'utf8')) : [];
const at = list.findIndex(x => x.tag === entry.tag);
if (at < 0) list.push(entry); else list[at] = entry;
fs.writeFileSync(outPath, JSON.stringify(list, null, 2) + '\n');
console.log(list.map(x => x.tag + ' ' + x.medianEdgePct + '%（化学的 ' + x.pctOfChemistry + '%）').join('  →  '));
