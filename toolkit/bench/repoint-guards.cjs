const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const OUT = __dirname, ROOT = path.resolve(OUT, '..');
const REG = require('./subjects.cjs');
const SEP = String.fromCharCode(92);
const norm = p => String(p).split(SEP).join('/');
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const BAR = norm(REG.SAMPLE_BAR);   // 只读基准：多科护栏把它当参照登记，不许跟着产物改名漂走
const moves = JSON.parse(fs.readFileSync(path.join(OUT, 'name-migration.json'), 'utf8'));
const pairs = moves.map(m => [norm(m.from), norm(m.to)]).filter(p => p[0] !== BAR);
console.log('迁移记录 ' + moves.length + ' 条；护栏改键参与 ' + pairs.length + ' 条（基准 ' + BAR + ' 排除在外）');

let touched = 0, repointed = 0, missing = 0;
for (const dir of fs.readdirSync(OUT)) {
  if (dir.indexOf('-rebuild') < 0) continue;
  const p = path.join(OUT, dir, 'protected.json');
  if (!fs.existsSync(p)) continue;
  const j = JSON.parse(fs.readFileSync(p, 'utf8'));
  const table = j.entries ? j.entries : j;
  let changed = 0;
  for (const [from, to] of pairs) {
    if (!(from in table)) continue;
    const hash = table[from];
    delete table[from];
    table[to] = hash;
    changed++; repointed++;
    const abs = path.join(ROOT, to);
    if (!fs.existsSync(abs)) { missing++; console.log('  新路径还不存在：' + to); continue; }
    if (sha(abs) !== hash) throw new Error(dir + '：改键后字节与护栏不符 ' + to + '（护栏 ' + hash.slice(0, 12) + ' ≠ 现在 ' + sha(abs).slice(0, 12) + '）');
  }
  if (changed) {
    fs.writeFileSync(p, JSON.stringify(j.entries ? Object.assign({}, j, { entries: table }) : table, null, 2) + '\n');
    touched++;
    console.log(dir + '/protected.json：改键 ' + changed + ' 条，逐条回读新路径哈希一致');
  }
}
if (missing) throw new Error('有 ' + missing + ' 个护栏键指向还不存在的新路径');
if (!fs.existsSync(path.join(ROOT, BAR))) throw new Error('只读基准不见了：' + BAR);
console.log('基准 ' + BAR + ' 原地未动，sha ' + sha(path.join(ROOT, BAR)).slice(0, 16));
console.log('完成：' + touched + ' 份护栏，' + repointed + ' 个键');
