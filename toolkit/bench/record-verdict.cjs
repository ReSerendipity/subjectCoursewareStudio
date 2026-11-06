/* 登记一科的视觉验收结论。结论必须绑定「被判定那个构建的 sha」——
   否则产物后来变了，旧的「通过」会被当成对新产物的认可（性能数字我已经踩过这个坑，
   画面判定同理）。 */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const REG = require('./subjects.cjs');
const ROOT = path.resolve(__dirname, '..');
const MAP = Object.fromEntries(REG.LIST.map(s => [s.id, s]));
const argv = process.argv.slice(2);
const byIdx = argv.findIndex(a => a.startsWith('--by='));
/* 判定人必须写实：我自查的不能记成 user 认可，否则产物一改，「用户已通过」就是假凭证 */
const by = byIdx >= 0 ? argv.splice(byIdx, 1)[0].slice(5) : 'agent';
if (!['user', 'agent'].includes(by)) { console.error('--by 只能是 user / agent'); process.exit(2); }
const [idArg, verdictArg, ...rest] = argv;
if (!MAP[idArg]) { console.error('未知科目：' + idArg + '（可选 ' + Object.keys(MAP).join('、') + '）'); process.exit(2); }
if (!['通过', '打回'].includes(verdictArg)) { console.error('结论只能是 通过 / 打回'); process.exit(2); }
const ent = MAP[idArg];
const cn = REG.label(ent);
const art = path.join(ROOT, REG.ARTIFACT(ent));
const sha = crypto.createHash('sha256').update(fs.readFileSync(art)).digest('hex');
const manPath = path.join(__dirname, idArg + '-rebuild', 'evidence', 'review-manifest.json');
const shotsDir = path.join(__dirname, 'acceptance', ent.shotDir);
const frames = fs.existsSync(shotsDir) ? fs.readdirSync(shotsDir).filter(f => f.endsWith('.png')).length : 0;
if (!frames) throw new Error('该科没有取景图，无法登记验收（先跑 acceptance-shots.cjs）');
const man = JSON.parse(fs.readFileSync(manPath, 'utf8'));
/* --via= 用来如实写"这次判定凭什么"。默认那句「逐格看过」只适用于人真的重新看过画面；
   共享层改动导致产物 sha 变化而画面被证明未变时，必须换成证据说法，
   否则等于把一次机器证明冒充成一次人工复核。 */
const viaIdx = argv.findIndex(a => a.startsWith('--via='));
const via = viaIdx >= 0 ? argv.splice(viaIdx, 1)[0].slice(6) : 'acceptance/sheets/' + cn + '.png 逐格看过，可疑帧回到全分辨率复核';
/* rest 是在这里之前从 argv 解构出来的副本，splice 不会回灌它——必须自己剔掉，
   否则 --via= 整串会被当成备注正文写进台账。 */
const noteArgs = rest.filter(a => !a.startsWith('--via='));
man.visualAcceptance = {
  verdict: verdictArg,
  by,
  at: new Date().toISOString(),
  artifactSha: sha,
  framesJudged: frames,
  judgedVia: via,
  note: noteArgs.join(' ') || (verdictArg === '通过' ? '逐段取景 + 移动端全看过' : '')
};
man.status = verdictArg === '通过' ? 'visually-accepted' : 'rejected-awaiting-rework';
fs.writeFileSync(manPath, JSON.stringify(man, null, 2));
/* 判定同时追加进 verdict-log.json：review-manifest.json 每次由生成器从零构造，
   重跑一次就会把这里的判定抹掉，而工作区一旦被抹掉，搬运工只能去仓库取旧的那份——
   本轮通用技术的 user 认可就是这样被静默降回 agent 的。日志只追加，抹不掉。 */
const logPath = path.join(path.dirname(manPath), 'verdict-log.json');
const log = fs.existsSync(logPath) ? JSON.parse(fs.readFileSync(logPath, 'utf8')) : [];
if (!log.some(e => e.artifactSha === sha && e.at === man.visualAcceptance.at)) log.push(man.visualAcceptance);
fs.writeFileSync(logPath, JSON.stringify(log, null, 2) + '\n');
console.log(`${cn}：视觉验收 ${verdictArg}（判定人 ${by}），绑定构建 ${sha.slice(0, 16)}，判据 ${frames} 张取景${noteArgs.length ? '；备注：' + noteArgs.join(' ') : ''}`);
