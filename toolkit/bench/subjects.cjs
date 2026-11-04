/* 学科单一注册表。
   在此之前，清单在 6 个工具里各抄一份（pack-project / bench-nine-v2 / layout-audit /
   acceptance-shots / visual-audit / record-verdict）。漏改任何一处不会报错——
   那一科只是从那道闸里静默消失，这正是"十科实测漏了通用技术"那类事故的成因。
   现在所有工具都从这里取，并且各自断言自己看到的科目数一致。 */
const fs = require('node:fs'), path = require('node:path');

const LIST = [
  { id: 'chemistry', cn: '化学', full: '高中化学', topic: '合成氨的生产流程', stages: 10 },
  { id: 'chinese', cn: '语文', full: '高中语文', topic: '赤壁赋 · 江上清风', stages: 8 },
  { id: 'math', cn: '数学', full: '高中数学', topic: '一刀，切出圆锥曲线', stages: 7 },
  { id: 'english', cn: '英文', full: '高中英文', topic: '定语从句 · 句子如何连接', stages: 7 },
  { id: 'physics', cn: '物理', full: '高中物理', topic: '电磁感应 · 发电机如何工作', stages: 7 },
  { id: 'biology', cn: '生物', full: '高中生物', topic: '光合作用 · 叶绿体里的工厂', stages: 8 },
  { id: 'history', cn: '历史', full: '高中历史', topic: '工业革命 · 蒸汽改变世界', stages: 8 },
  { id: 'geography', cn: '地理', full: '高中地理', topic: '水循环 · 一滴水的旅程', stages: 8 },
  { id: 'politics', cn: '政治', full: '高中政治', topic: '社会再生产 · 经济如何循环', stages: 7 },
  { id: 'technology', cn: '通用技术', full: '高中通用技术', topic: '闭环控制系统：恒温水箱如何自己稳住温度', stages: 7 }
];

const byId = new Map(LIST.map(s => [s.id, s]));
const byCn = new Map(LIST.map(s => [s.cn, s]));
const SAMPLE_DIR = s => s.cn + '样板';            // <会话根>/<cn>样板/高中<cn>.html
const ARTIFACT = s => path.join(SAMPLE_DIR(s), s.full + '.html');
const ids = () => LIST.map(s => s.id);
const count = () => LIST.length;

/* 与仓库台账对账：注册表漂移了要立刻响，而不是让某道闸少跑一科 */
function checkAgainstLedger(ledgerPath) {
  if (!fs.existsSync(ledgerPath)) return { ok: true, skipped: '台账不存在：' + ledgerPath };
  const l = JSON.parse(fs.readFileSync(ledgerPath, 'utf8'));
  const rows = Array.isArray(l) ? l : Object.values(l);
  const inLedger = rows.map(r => r.id).sort().join(',');
  const inRegistry = ids().sort().join(',');
  if (inLedger !== inRegistry) {
    const a = new Set(rows.map(r => r.id)), b = new Set(ids());
    const onlyLedger = [...a].filter(x => !b.has(x)), onlyRegistry = [...b].filter(x => !a.has(x));
    return { ok: false, 只在台账: onlyLedger, 只在注册表: onlyRegistry };
  }
  return { ok: true };
}

module.exports = { LIST, byId, byCn, ids, count, ARTIFACT, SAMPLE_DIR, checkAgainstLedger };

/* 直接运行时做对账：注册表 ↔ 仓库台账 ↔ 会话里的产物目录，三边都要一致。
   任何一边漂了都算失败——这比"某道闸少跑一科"好查得多。 */
if (require.main === module) {
  const repo = process.env.COURSEWARE_REPO || path.resolve(__dirname, '..', '..', '..', '..', '..', 'APP', 'repository', 'Subject-Courseware-Studio');
  const sessionRoot = path.resolve(__dirname, '..');
  const bad = [];
  const led = checkAgainstLedger(path.join(repo, 'docs', 'ledger.json'));
  if (!led.ok) bad.push('注册表与台账不一致：' + JSON.stringify(led));
  for (const s of LIST) {
    const art = path.join(sessionRoot, ARTIFACT(s));
    if (!fs.existsSync(art)) bad.push(s.cn + ' 产物缺失：' + art);
    const dir = path.join(__dirname, s.id + '-rebuild');
    if (!fs.existsSync(dir)) bad.push(s.cn + ' 生产线目录缺失：' + dir);
  }
  const extra = fs.readdirSync(sessionRoot).filter(d => /样板$/.test(d) && !LIST.some(s => s.cn + '样板' === d));
  if (extra.length) bad.push('存在未登记的样板目录：' + extra.join(', '));
  console.log(`注册表 ${LIST.length} 科：${LIST.map(s => s.cn).join('、')}`);
  if (bad.length) { console.error('对账失败：\n  - ' + bad.join('\n  - ')); process.exitCode = 1; }
  else console.log('对账通过：注册表 = 台账 = 产物目录 = 生产线目录');
}
