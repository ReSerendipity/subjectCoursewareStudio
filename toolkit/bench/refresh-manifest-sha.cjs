/* 用当前产物刷新各科 review-manifest.json 的 sha256/bytes；
   若该科 functional-verification.json 记的是另一个构建，直接报错——先重跑验证再收清单。 */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const ROOT = path.resolve(__dirname, '..');
const SUBS = [['chemistry', '化学'], ['chinese', '语文'], ['math', '数学'], ['english', '英文'], ['physics', '物理'], ['biology', '生物'], ['history', '历史'], ['geography', '地理'], ['politics', '政治']];
const only = (process.argv[2] || '').split(',').filter(Boolean);
const changed = [];
for (const [id, cn] of SUBS) {
  if (only.length && !only.includes(id)) continue;
  const art = path.join(ROOT, cn + '样板', '高中' + cn + '.html');
  const man = path.join(__dirname, id + '-rebuild', 'evidence', 'review-manifest.json');
  if (!fs.existsSync(art) || !fs.existsSync(man)) { console.log(`跳过 ${id}（产物或清单缺失）`); continue; }
  const buf = fs.readFileSync(art);
  const sha = crypto.createHash('sha256').update(buf).digest('hex');
  const fvPath = path.join(__dirname, id + '-rebuild', 'evidence', 'functional-verification.json');
  if (fs.existsSync(fvPath)) {
    const fv = JSON.parse(fs.readFileSync(fvPath, 'utf8'));
    if (fv.sha256 && fv.sha256 !== sha) throw new Error(`${id}: 功能验证记的是构建 ${fv.sha256.slice(0, 16)}，当前产物 ${sha.slice(0, 16)}——先重跑 verify.cjs，别拿旧验证配新产物`);
  }
  const j = JSON.parse(fs.readFileSync(man, 'utf8'));
  /* deliverable 各科目写法不统一（politics 是字符串、physics 是对象），
     直接 path.basename 会炸；取名字前先判类型。 */
  const nameOf = d => (typeof d === 'string' ? path.basename(d) : d && typeof d === 'object' ? path.basename(d.path || d.file || '') : '');
  const before = JSON.stringify([j.sha256, j.bytes, nameOf(j.deliverable)]);
  // 缺字段的科目补上，让每份清单都能追溯到具体构建
  j.sha256 = sha; j.bytes = buf.length;
  fs.writeFileSync(man, JSON.stringify(j, null, 2));
  const after = JSON.stringify([j.sha256, j.bytes, nameOf(j.deliverable)]);
  console.log(`${id.padEnd(10)} ${before === after ? '已对齐（原本就一致）' : '已刷新 → ' + sha.slice(0, 16) + ' / ' + buf.length + 'B'}`);
  if (before !== after) changed.push(id);
}
console.log('\n本次刷新：' + (changed.length ? changed.join('、') : '无（清单与产物本来就一致）'));
