/* 命名一致性闸：文件名不许与内容脱钩。
   为什么要有它：改名之前，名字是人手抄的（高中化学.html 其实是合成氨一节课）；改名之后，名字仍然是一串字符，
   照样可能和课件里的 <title> 说的不是一件事。这道闸把「文件名」与「产物自己的标题」互为证据：
   名字由注册表派生，注册表里的课题又必须能在产物 <title> 里找到，两边漂了就 exit 1。 */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const REG = require('./subjects.cjs');
const ROOT = path.resolve(__dirname, '..', '..');
const strip = s => String(s).replace(/[，。：；、·—…！？\s]/g, '');
const bad = [], notes = [];

for (const s of REG.LIST) {
  const rel = REG.ARTIFACT(s);
  const p = path.join(ROOT, rel);
  const wantName = REG.ARTIFACT_NAME(s);
  if (path.basename(p) !== wantName) bad.push(`${s.id}：文件名不是派生结果（实际 ${path.basename(p)} ≠ ${wantName}）`);
  if (!fs.existsSync(p)) { bad.push(`${s.id}：产物缺失 ${rel}（先跑 node ${s.id}-rebuild/build.cjs）`); continue; }
  const head = fs.readFileSync(p, 'utf8').slice(0, 200000);
  const m = head.match(/<title>([^<]*)<\/title>/i);
  if (!m) { bad.push(`${s.id}：产物没有 <title>，无法核验命名口径`); continue; }
  const title = m[1].trim();
  /* 三段都要能在标题里对上：学段+学科、课题（去标点后） */
  if (!title.includes(s.level + s.subject)) bad.push(`${s.id}：<title>「${title}」里没有「${s.level}${s.subject}」这一段`);
  if (!strip(title).includes(strip(s.slug))) bad.push(`${s.id}：<title>「${title}」里找不到文件名用的课题短标「${s.slug}」`);
  if (strip(s.topic).slice(0, 10) !== s.slug) bad.push(`${s.id}：注册表 slug「${s.slug}」≠ 由课题派生的短标「${strip(s.topic).slice(0, 10)}」（课题与名字不许各写一遍）`);
}

/* 未登记的产物文件：迁移残留或手放的新文件，都会让「台账=目录」这句话失守 */
const deliveryDir = path.join(ROOT, REG.DELIVERY_DIR);
if (fs.existsSync(deliveryDir)) {
  const known = new Set(REG.LIST.map(REG.ARTIFACT_NAME));
  for (const f of fs.readdirSync(deliveryDir)) {
    if (f.endsWith('.html') && !known.has(f)) bad.push(`课件目录里有未登记的产物：${f}`);
  }
}

/* 化学基准与化学产物必须逐字节相同：基准是只读参照，产物是交付物，两者一旦漂了，
   后面所有「相对化学」的密度与性能口径都在拿旧图比新图 */
const bar = path.join(ROOT, REG.SAMPLE_BAR);
const chem = REG.byId.get('chemistry');
if (fs.existsSync(bar) && chem && fs.existsSync(path.join(ROOT, REG.ARTIFACT(chem)))) {
  const h = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
  const a = h(bar), b = h(path.join(ROOT, REG.ARTIFACT(chem)));
  if (a !== b) {
    /* 基准与产物本来就该是同一份文件；共享层做过「只动提示音」这类非画面改动后，
       只读的 化学样板/ 不会跟着变，两者就会出现一个已证明的差。
       这里不许一句"已知差异"放过：只有除 beep() 体外逐字节相同才算已知差，其余一律算漂移。 */
    const cmp = require('./beep-diff.cjs').compare(bar, path.join(ROOT, REG.ARTIFACT(chem)));
    if (cmp.same || cmp.onlyAudioDiffers) {
      notes.push(`化学基准与化学产物的差只在提示音：${REG.SAMPLE_BAR} ${a.slice(0, 12)}（出厂默认关的旧 beep）↔ ${REG.ARTIFACT(chem)} ${b.slice(0, 12)}（加固后的 beep）；其余字节逐字节相同`);
    } else bad.push(`化学基准与化学产物已漂移：${REG.SAMPLE_BAR} ${a.slice(0, 12)} ≠ ${REG.ARTIFACT(chem)} ${b.slice(0, 12)}` +
      (cmp.reason ? `（${cmp.reason}）` : `（除 beep() 外首个差异在第 ${cmp.at} 字节：旧 …${cmp.ctxA} 新 …${cmp.ctxB}）`));
  }
}

console.log(`命名核验 ${REG.count()} 份课件：${bad.length ? '失败 ' + bad.length + ' 项' : '全部通过（文件名与 <title> 口径一致）'}`);
for (const b of bad) console.log('  - ' + b);
for (const n of notes) console.log('  ℹ 已知差（闸门已核对，非放过）：' + n);
if (bad.length) process.exitCode = 1;
