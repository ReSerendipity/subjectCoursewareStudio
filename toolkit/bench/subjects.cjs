/* 学科单一注册表（改名后：学段 + 学科 + 课题三段式）。
   为什么要有这个文件：清单曾在 6 个工具里各抄一份，漏改任何一处不会报错——那一科只是从那道闸里
   静默消失，这正是「十科实测漏了通用技术」那类事故的成因。
   为什么要改文件名：老名 高中化学.html 听着像「化学整科」，实际只是合成氨一节课；等化学要加第二节
   （银镜反应）时名字就不够用了。现在文件名只由 ARTIFACT_NAME() 一处拼出，工具一律调它，
   谁都不许再手抄 高中<学科> 这种串；课题短标 slug 由 topic 派生，文件名与内容的一致性由
   check-naming.cjs 拿产物自己的 <title> 反向核验。 */
const fs = require('node:fs'), path = require('node:path');

const LEVEL = '高中';
const REPO_ROOT = path.resolve(__dirname, '..', '..');
const IN_REPO = fs.existsSync(path.join(REPO_ROOT, 'courseware'));
const LIST = [
  { id: 'chemistry', subject: '化学', topic: '合成氨的生产流程', stages: 10 },
  { id: 'chinese', subject: '语文', topic: '赤壁赋', stages: 8 },
  { id: 'math', subject: '数学', topic: '一刀，切出圆锥曲线', stages: 7 },
  /* 「英文」是从被否初版继承下来的旧称，与课标口径不符。正名只动产线与课件内文本：
     交付/高中英文.html 原件仍按原名被 baseline.json 与各科 protected.json 按路径索引（只读纪律）。 */
  { id: 'english', subject: '英语', topic: '定语从句', stages: 7 },
  { id: 'physics', subject: '物理', topic: '电磁感应', stages: 7 },
  { id: 'lenz', subject: '物理', topic: '楞次定律', stages: 7, shotDir: '楞次定律' },
  { id: 'biology', subject: '生物', topic: '光合作用', stages: 8 },
  { id: 'history', subject: '历史', topic: '工业革命', stages: 8 },
  { id: 'geography', subject: '地理', topic: '水循环', stages: 8 },
  { id: 'politics', subject: '政治', topic: '社会再生产', stages: 7 },
  { id: 'technology', subject: '通用技术', topic: '闭环控制系统', stages: 7 },
  /* 化学名下第二份课件：登记前它必须先真的建出来——提前登记会让 pack-project 拿一份
     没有 review-manifest 的空清单进台账（skill 里记过的「静默进表」事故）。
     产物 课件/高中-化学-银镜反应.html 已构建并通过结构 6/6、功能 7/7，故此刻入表。 */
  { id: 'silver', subject: '化学', topic: '银镜反应', stages: 7, shotDir: '银镜反应' },
];

/* 课题 → 文件名短标：去标点与空白，超 10 字截断（完整课题在台账与 <title> 里，不丢信息）。
   level 也写进每条：将来出初中件时，学段是数据而不是又一处硬编码。 */
const slugOf = topic => topic.replace(/[，。：；、·—…！？\s]/g, '').slice(0, 10);
for (const s of LIST) { s.level = LEVEL; s.slug = slugOf(s.topic); s.cn = s.subject; s.shotDir = s.shotDir || s.cn; }

const byId = new Map(LIST.map(s => [s.id, s]));
const bySubjectTopic = new Map(LIST.map(s => [s.subject + '/' + s.topic, s]));
const label = s => s.subject + '·' + s.topic;
const DELIVERY_DIR = IN_REPO ? 'courseware' : '课件';
const ARTIFACT_NAME = s => { const e = typeof s === 'string' ? resolve(s) : s; return e.level + '-' + e.subject + '-' + e.slug + '.html'; };
const ARTIFACT = s => path.join(DELIVERY_DIR, ARTIFACT_NAME(s));
/* 页内 HUD 与 <title> 的前缀（高中化学 / 高中英语）：真机就绪判据读的是屏幕上的这块文字，
   拿「学科+课题」标签去比会永远等不到。 */
const HUD_TITLE = s => { const e = typeof s === 'string' ? resolve(s) : s; return e.level + e.subject; };
const ids = () => LIST.map(s => s.id);
const count = () => LIST.length;

/* resolve(key)：工具可能拿到 id、学科名或「学科·课题」标签。改名后化学名下有两份课件
   （合成氨与银镜反应），所以裸学科名只在唯一时才允许解析——歧义必须响，不许悄悄挑一份。 */
const resolve = key => {
  const exact = byId.get(key) || bySubjectTopic.get(key) || LIST.find(s => label(s) === key);
  if (exact) return exact;
  const hits = LIST.filter(s => s.subject === key || s.cn === key);
  if (hits.length === 1) return hits[0];
  if (hits.length > 1) throw new Error('「' + key + '」在注册表里指向 ' + hits.length + ' 份课件（' + hits.map(label).join('、') + '），请改用 id 或「学科·课题」');
  throw new Error('注册表里没有「' + key + '」');
};

/* 只读参照不参与改名：交付/ 的被否初版（baseline.json 41 条 + 各科 protected.json 按路径索引）
   与 化学样板/高中化学.html（质量基准，多科护栏把它列在守护名单里）。
   无初版的条目（第 10 科与化学专题）必须显式返回 null——按学科名去拼路径会让银镜反应
   配到合成氨那节课的初版，量了个不相干的东西。 */
const SAMPLE_BAR = IN_REPO ? path.join('courseware', '高中-化学-合成氨的生产流程.html') : path.join('化学样板', '高中化学.html');
const ORIGINAL_LABEL = { english: '英文' };
const NO_ORIGINAL = new Set(['technology', 'silver', 'lenz']);
const ORIGINAL = s => (NO_ORIGINAL.has(s.id) ? null : path.join(IN_REPO ? 'archive/first-batch-rejected' : '交付', '高中' + (ORIGINAL_LABEL[s.id] || s.subject) + '.html'));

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

module.exports = { LIST, byId, bySubjectTopic, ids, count, ARTIFACT, ARTIFACT_NAME, HUD_TITLE, LEVEL, DELIVERY_DIR, SAMPLE_BAR, ORIGINAL, ORIGINAL_LABEL, NO_ORIGINAL, label, slugOf, resolve, shotDirOf: s => s.shotDir, checkAgainstLedger };

/* 直接运行时做四边对账：注册表 ↔ 仓库台账 ↔ 课件目录 ↔ 生产线目录，再加两条迁移残留检查。
   任何一边漂了都算失败——这比「某道闸少跑一科」好查得多。 */
if (require.main === module) {
  const repo = process.env.COURSEWARE_REPO || (IN_REPO ? REPO_ROOT : path.resolve(__dirname, '..', '..', '..', '..', '..', 'APP', 'repository', 'Subject-Courseware-Studio'));
  const sessionRoot = IN_REPO ? repo : path.resolve(__dirname, '..');
  const productionRoot = IN_REPO ? path.join(repo, 'subjects') : __dirname;
  const bad = [];
  const led = checkAgainstLedger(path.join(repo, 'docs', 'ledger.json'));
  if (!led.ok) bad.push('注册表与台账不一致：' + JSON.stringify(led));
  for (const s of LIST) {
    const art = path.join(sessionRoot, ARTIFACT(s));
    if (!fs.existsSync(art)) bad.push(label(s) + ' 产物缺失：' + art);
    if (!fs.existsSync(path.join(productionRoot, s.id))) bad.push(label(s) + ' 生产线目录缺失：' + path.join(productionRoot, s.id));
  }
  const deliveryRoot = path.join(sessionRoot, DELIVERY_DIR);
  if (fs.existsSync(deliveryRoot)) {
    const known = new Set(LIST.map(ARTIFACT_NAME));
    const extra = fs.readdirSync(deliveryRoot).filter(f => f.endsWith('.html') && !known.has(f));
    if (extra.length) bad.push('课件目录里有未登记的产物：' + extra.join('、'));
  }
  const legacy = fs.readdirSync(sessionRoot).filter(d => /[一-龥]+样板$/.test(d) && d !== path.basename(path.dirname(SAMPLE_BAR)));
  if (legacy.length) bad.push('还存在老口径的样板目录（迁移未完）：' + legacy.join('、'));
  console.log('注册表 ' + LIST.length + ' 份课件：' + LIST.map(label).join('、'));
  if (bad.length) { console.error('对账失败：\n  - ' + bad.join('\n  - ')); process.exitCode = 1; }
  else console.log('对账通过：注册表 = 台账 = 课件目录 = 生产线目录');
}
