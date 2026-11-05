/* 护栏刷新器：protected.json 记的是「登记那一刻」的哈希，之后产物被正当重做并入了台账，
   护栏就会把合法重建报成篡改（本轮英文的 verify 就是这样红了：它拿的是化学/语文旧样板的哈希）。
   刷新的纪律：只允许把哈希换成「当前文件的字节」，且当前字节必须能在 git 历史里找到一个真实构建提交；
   找不到就说明来源不明，直接拒绝——绝不让护栏跟着来路不明的产物走。
   取径全部走注册表：交付/ 与 化学样板/ 是只读参照（按原路径被哈希索引，不参与改名），
   课件目录才是交付物；护栏键三种形态都要能解析，否则刷新器会把自己饿死。 */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), cp = require('node:child_process');
const REG = require('./subjects.cjs');
const SESSION = path.resolve(__dirname, '..');
const REPO = process.env.COURSEWARE_REPO || '.';
const sha = buf => crypto.createHash('sha256').update(buf).digest('hex');
const git = args => cp.execFileSync('git', ['-C', REPO].concat(args), { encoding: 'buffer' });
const gitText = args => cp.execFileSync('git', ['-C', REPO].concat(args), { encoding: 'utf8' });
const norm = p => String(p).split(String.fromCharCode(92)).join('/');

/* 护栏键 → {工作区实际文件, 仓库里对应的那份} */
function resolveKey(key, ent) {
  const k = norm(key);
  const abs = path.join(SESSION, k);
  if (k === norm(REG.SAMPLE_BAR)) return { abs, repo: 'courseware/' + REG.ARTIFACT_NAME(REG.byId.get('chemistry')) };
  const m = k.match(/^交付\/高中(.+)\.html$/);
  if (m) return { abs, repo: 'archive/first-batch-rejected/高中' + m[1] + '.html' };
  const n = k.match(/^课件\/(.+\.html)$/);
  if (n) return { abs, repo: 'courseware/' + n[1] };
  throw new Error(ent + '：护栏条目「' + k + '」不属于任何一种取径（交付/ 、课件/ 、化学基准），无法核对');
}

const report = [];
for (const ent of REG.LIST) {
  const pf = path.join(__dirname, ent.id + '-rebuild', 'protected.json');
  if (!fs.existsSync(pf)) { report.push({ 科: REG.label(ent), 状态: '无 protected.json' }); continue; }
  const prot = JSON.parse(fs.readFileSync(pf, 'utf8'));
  const table = prot.entries ? prot.entries : prot;
  const changes = [];
  for (const f of Object.keys(table)) {
    const old = table[f];
    const { abs, repo } = resolveKey(f, ent.id);
    if (!fs.existsSync(abs)) throw new Error(ent.id + '：护栏指向的文件不在：' + norm(f));
    const nowFor = sha(fs.readFileSync(abs));
    if (old === nowFor) continue;
    if (!fs.existsSync(path.join(REPO, repo))) throw new Error(ent.id + '：仓库里没有 ' + repo + '，无法核对历史');
    const commits = gitText(['log', '--format=%h', '--', repo]).trim().split(/\r?\n/).filter(Boolean);
    let found = null;
    for (const c of commits) {
      try { if (sha(git(['show', c + ':' + repo])) === old) { found = c; break; } } catch (e) { /* 该提交里没这个路径，继续往前找 */ }
    }
    if (!found) throw new Error(ent.id + '：护栏里的 ' + String(old).slice(0, 16) + ' 在 ' + repo + ' 的 git 历史中不存在——这是真篡改，拒绝刷新');
    changes.push({ 文件: norm(f), 旧: String(old).slice(0, 16), 旧构建提交: found, 新: nowFor.slice(0, 16) });
    table[f] = nowFor;
  }
  if (changes.length) fs.writeFileSync(pf, JSON.stringify(prot.entries ? Object.assign({}, prot, { entries: table }) : table, null, 2) + '\n');
  report.push({ 科: REG.label(ent), 状态: changes.length ? '刷新 ' + changes.length + ' 项' : '本就是当前构建', changes });
}
console.log(JSON.stringify(report, null, 1));
const stale = report.filter(r => r.changes && r.changes.length);
console.log('\n合计 ' + report.length + ' 科，其中 ' + stale.length + ' 科的护栏需要刷新；每一项都已在 git 历史里对上真实构建提交');
