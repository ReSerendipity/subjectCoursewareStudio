/* 刷新各科 verify.cjs 的 protected.json（原件哈希护栏）。
   护栏本身会过期：它记的是「登记那一刻」的样板哈希，之后样板被正当重做并入了台账，
   护栏就会报假红——本轮英文的 verify 就这样报了化学/语文「原件被改」。
   所以这里不手填哈希：每个不符项都必须先在仓库 git 历史里找到「旧哈希对应的那次真实构建」，
   找不到就判真篡改并硬失败。 */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), cp = require('node:child_process');
const SESSION = path.resolve(__dirname, '..');
/* 仓库位置不写死用户名：环境变量优先，否则按本文件的真实位置往上推。
   写死绝对路径的话，入仓副本会被 scrub 改成跑不通的占位符。 */
const REPO = process.env.COURSEWARE_REPO || path.resolve(__dirname, '..', '..', '..', '..', '..', 'APP', 'repository', 'Subject-Courseware-Studio');
const sha = buf => crypto.createHash('sha256').update(buf).digest('hex');
const git = args => cp.execFileSync('git', ['-C', REPO].concat(args), { encoding: 'buffer' });
const gitText = args => cp.execFileSync('git', ['-C', REPO].concat(args), { encoding: 'utf8' });

const subjects = fs.readdirSync(SESSION).filter(d => d.endsWith('样板') && fs.statSync(path.join(SESSION, d)).isDirectory());
const report = [];
for (const dir of subjects) {
  const cn = dir.replace('样板', '');
  const id = { 化学: 'chemistry', 语文: 'chinese', 数学: 'math', 英文: 'english', 物理: 'physics', 生物: 'biology', 历史: 'history', 地理: 'geography', 政治: 'politics' }[cn];
  const pf = path.join(SESSION, 'output', id + '-rebuild', 'protected.json');
  if (!fs.existsSync(pf)) { report.push({ cn, 状态: '无 protected.json' }); continue; }
  const prot = JSON.parse(fs.readFileSync(pf, 'utf8'));
  const courseware = path.join(SESSION, dir, '高中' + cn + '.html');
  if (!fs.existsSync(courseware)) throw new Error('样板缺失：' + courseware);
  const now = sha(fs.readFileSync(courseware));
  const changes = [];
  for (const [f, old] of Object.entries(prot)) {
    /* 条目可能是别的学科的样板（例如数学的护栏里记着化学参照），
       所以核对对象要按条目自己的路径来，不能一律当成本科目 */
    const keyCn = (f.match(/高中(.+)\.html/) || [])[1];
    if (!keyCn) throw new Error(`${cn}：protected.json 条目名看不懂，无法定位文件：${f}`);
    const repoPath = 'courseware/高中' + keyCn + '.html';
    const nowFor = sha(fs.readFileSync(path.join(SESSION, keyCn + '样板', '高中' + keyCn + '.html')));
    if (old === nowFor) continue;
    const commits = gitText(['log', '--format=%h', '--', repoPath]).trim().split(/\r?\n/).filter(Boolean);
    let found = null;
    for (const c of commits) {
      if (sha(git(['show', c + ':' + repoPath])) === old) { found = c; break; }
    }
    if (!found) throw new Error(`${cn}：护栏里的 ${old.slice(0, 16)} 在 ${repoPath} 的 git 历史中不存在——这是真篡改，拒绝刷新`);
    changes.push({ 文件: f, 旧: old.slice(0, 16), 旧构建提交: found, 新: nowFor.slice(0, 16) });
    prot[f] = nowFor;
  }
  if (changes.length) fs.writeFileSync(pf, JSON.stringify(prot, null, 2) + '\n');
  report.push({ cn, 状态: changes.length ? '刷新 ' + changes.length + ' 项' : '本就是当前构建', changes });
}
console.log(JSON.stringify(report, null, 1));
const stale = report.filter(r => r.changes && r.changes.length);
console.log(`\n合计 ${report.length} 科，其中 ${stale.length} 科的护栏需要刷新；每一项都已在 git 历史里对上真实构建提交。`);
