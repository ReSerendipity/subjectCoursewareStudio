/* 命名迁移执行器：把交付物从 <学科>样板/高中<学科>.html 迁到 课件/<学段>-<学科>-<课题>.html。
   两处只读参照按原路径被哈希索引，不参与迁移：
     交付/ 的 9 份被否初版（baseline.json 41 条 + 各科 protected.json 都按这个路径取值）
     课件/高中-化学-合成氨的生产流程.html（质量基准；英语/数学等科的 protected.json 也把它列在守护名单里）
   化学那一份从基准「复制」成产物，基准原地不动；其余科目是「搬走」，空目录删掉。 */
const fs = require('node:fs'), path = require('node:path');
const REG = require('./subjects.cjs');
const ROOT = path.resolve(__dirname, '..');

/* 迁移前的老名对照（老目录名里带的是旧学科标签，英语那科旧标签是「英文」） */
const OLD_LABEL = {
  chemistry: '化学', chinese: '语文', math: '数学', english: '英文', physics: '物理',
  biology: '生物', history: '历史', geography: '地理', politics: '政治', technology: '通用技术',
  silver: '化学·银镜反应'
};

fs.mkdirSync(path.join(ROOT, '课件'), { recursive: true });
const moves = [];
for (const s of REG.LIST) {
  const oldLabel = OLD_LABEL[s.id];
  if (!oldLabel) { console.log('跳过（无老名对照）：' + s.id); continue; }
  const oldRel = path.join(oldLabel + '样板', '高中' + oldLabel + '.html');
  const newRel = REG.ARTIFACT(s);
  const from = path.join(ROOT, oldRel), to = path.join(ROOT, newRel);
  if (!fs.existsSync(from)) { console.log('缺源文件：' + oldRel); continue; }
  if (fs.existsSync(to) && fs.readFileSync(from).equals(fs.readFileSync(to))) { moves.push([oldRel, newRel, '已就位']); continue; }
  /* 化学：基准目录是只读参照，复制出去当交付物，基准留在原地 */
  const copyOnly = s.id === 'chemistry';
  if (copyOnly) fs.copyFileSync(from, to);
  else { fs.renameSync(from, to); try { fs.rmdirSync(path.dirname(from)); } catch (e) { console.log('老目录非空，保留：' + path.dirname(from)); } }
  const sha = require('node:crypto').createHash('sha256').update(fs.readFileSync(to)).digest('hex');
  moves.push([oldRel, newRel, (copyOnly ? '复制' : '搬移') + ' ' + sha.slice(0, 12)]);
}
for (const [a, b, note] of moves) console.log((note || '').padEnd(18) + a + '  →  ' + b);
console.log('共 ' + moves.length + ' 份');
fs.writeFileSync(path.join(__dirname, 'name-migration.json'), JSON.stringify(moves.map(a => ({ from: a[0], to: a[1], action: a[2] })), null, 2));
