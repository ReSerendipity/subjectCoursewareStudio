/* 视觉验收判定的搬运工：manifest/review-manifest 生成器每次从零构造再整份写回，
   会把 record-verdict 记进 review-manifest.json 的 visualAcceptance/status 抹掉
   （今天重跑生物闸门就中了：十科里唯一丢了验收记录的就是生物）。
   各科的生成器文件名与变量名都不一样（manifest.cjs / review-manifest.cjs，manifest / out / ev / evDir），
   所以不在生成器里插代码，改在「写回之后」统一搬运一次，判定以仓库里那份为权威。
   规则：只有产物 sha 一致才跟随；sha 变了就不跟随并点名要重录——绝不把旧判定挂到新产物上。 */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const REG = require('./subjects.cjs');
const LIST = REG.LIST;
const REPO = process.env.COURSEWARE_REPO || '.';
const ROOT = path.resolve(__dirname, '..');
const OUT = __dirname;
const only = (process.argv[2] || '').split(',').filter(Boolean);
/* 判定的锚是「产物文件的哈希」，与 record-verdict 的取法一致。
   manifest 里的 sha256 字段各科含义不同（有的指产物、有的指证据），拿它当锚会误报五科「需重录」。 */
const artifactSha = cn => {
  const p = path.join(ROOT, REG.ARTIFACT(cn));
  return fs.existsSync(p) ? crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex') : null;
};

const results = [];
for (const s of only.length ? LIST.filter(x => only.includes(x.id)) : LIST) {
  const freshP = path.join(OUT, s.id + '-rebuild', 'evidence', 'review-manifest.json');
  const authP = path.join(REPO, 'subjects', s.id, 'evidence', 'review-manifest.json');
  if (!fs.existsSync(freshP)) { results.push([s.id, '工作区无 review-manifest', 'skip']); continue; }
  const fresh = JSON.parse(fs.readFileSync(freshP, 'utf8'));
  /* 各科 manifest 的 schema 不一样：生物走 deliverable.sha256，化学/语文等走顶层 sha256。
     只读一种会把「读不到」当成「sha 变了」，九科一起误报要重录（第一版就中了这条）。 */
  const cur = artifactSha(s.cn) || (fresh.deliverable && fresh.deliverable.sha256) || fresh.sha256 || null;
  const logP = path.join(OUT, s.id + '-rebuild', 'evidence', 'verdict-log.json');
  const readLog = () => (fs.existsSync(logP) ? JSON.parse(fs.readFileSync(logP, 'utf8')) : []);
  const addLog = e => { const l = readLog(); if (!l.some(x => x.artifactSha === e.artifactSha && x.at === e.at)) fs.writeFileSync(logP, JSON.stringify(l.concat([e]), null, 2) + '\n'); };
  if (fresh.visualAcceptance && typeof fresh.visualAcceptance === 'object') {
    const bound = fresh.visualAcceptance.artifactSha === cur;
    if (bound) addLog(fresh.visualAcceptance);
    results.push([s.id, bound ? '判定已在且 sha 一致（已登记进 verdict-log）'
      : '★工作区判定绑的是旧产物（' + String(fresh.visualAcceptance.artifactSha).slice(0, 12) + ' ≠ ' + String(cur).slice(0, 12) + '），需重录',
    bound ? 'ok' : 'STALE']);
    continue;
  }
  /* 被生成器抹掉时先问追加日志，再问仓库：日志里最新那条才是这一版产物上真正发生过的判定，
     仓库那份可能是抹掉之前的旧判定人（本轮通用技术就是 user 被降回 agent）。 */
  const fromLog = readLog().filter(e => e && e.artifactSha === cur).sort((a, b) => String(a.at).localeCompare(String(b.at))).pop();
  if (fromLog) {
    fresh.visualAcceptance = fromLog;
    fresh.status = fromLog.verdict === '通过' ? 'visually-accepted' : 'rejected-awaiting-rework';
    fs.writeFileSync(freshP, JSON.stringify(fresh, null, 2));
    results.push([s.id, '判定随未变的产物从 verdict-log 回填（' + fromLog.verdict + '/' + fromLog.by + '，' + fromLog.at + '）', 'carried']);
    continue;
  }
  if (!fs.existsSync(authP)) { results.push([s.id, '仓库无权威判定，工作区判定保持原样', 'none']); continue; }
  const auth = JSON.parse(fs.readFileSync(authP, 'utf8'));
  /* 仓库那份也可能是生成器写的字符串占位（'pending-user-review'），它没有 artifactSha，
     当成判定去比 sha 会报一条「产物已变需重录」的假信号。 */
  const av = (auth.visualAcceptance && typeof auth.visualAcceptance === 'object') ? auth.visualAcceptance : null;
  if (!av) { results.push([s.id, '仓库这份也没有判定（该科从未录过）', 'none']); continue; }
  if (av.artifactSha === cur) {
    fresh.visualAcceptance = av; fresh.status = auth.status;
    fs.writeFileSync(freshP, JSON.stringify(fresh, null, 2));
    results.push([s.id, '判定随未变的产物回填（' + av.verdict + '/' + av.by + '）', 'carried']);
  } else {
    results.push([s.id, '产物 sha 已变（旧绑 ' + String(av.artifactSha).slice(0, 12) + ' ≠ 新 ' + String(cur).slice(0, 12) + '），不跟随，需重跑 record-verdict', 'STALE']);
  }
}
for (const [id, msg, tag] of results) console.log(`${tag.padEnd(8)} ${id.padEnd(11)} ${msg}`);
const stale = results.filter(r => r[2] === 'STALE');
if (stale.length) console.log(`\n需要重录判定的学科 ${stale.length} 个：${stale.map(r => r[0]).join('、')}（不重录就别进 pack-project，台账会少这一科的验收状态）`);
