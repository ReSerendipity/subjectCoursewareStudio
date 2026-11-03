/* 打包后的仓库自检：台账里的产物哈希必须等于仓库里那份文件的字节哈希，
   且不得有本机用户名/绝对路径残留，AGENTS.md 与 local/ 必须被忽略。
   （此前踩过两次：pack-docs 覆盖脚手架 .gitignore 导致 AGENTS.md 变成可跟踪；
   以及台账记的是源工作区哈希、仓库副本被 scrub 改过字节，两边其实已经不一致。） */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), os = require('node:os');
const { execFileSync } = require('node:child_process');
const DST = process.argv[2] || require('./pack-project.cjs').DST;
const ledger = JSON.parse(fs.readFileSync(path.join(DST, 'docs', 'ledger.json'), 'utf8'));
const fails = [], notes = [];
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
for (const l of ledger) {
  const f = path.join(DST, l.file);
  if (!fs.existsSync(f)) { fails.push(`${l.cn}：台账指向的产物不存在 ${l.file}`); continue; }
  const real = sha(f), size = fs.statSync(f).size;
  if (real !== l.sha256) fails.push(`${l.cn}：仓库副本哈希不等于台账（scrub 或行尾改动过字节）${real.slice(0, 16)} ≠ ${l.sha256.slice(0, 16)}`);
  if (size !== l.bytes) fails.push(`${l.cn}：仓库副本字节不等于台账 ${size} ≠ ${l.bytes}`);
  if (l.perfBuildSha && l.sha256.slice(0, 16) !== l.perfBuildSha) fails.push(`${l.cn}：帧时间对应的构建 ${l.perfBuildSha} 与当前产物不符，数字已过期`);
  if (!l.perfBuildSha) notes.push(`${l.cn}：帧时间缺少构建指纹（旧数据，重测后会自动补）`);
  const v = l.visual && ['通过', '打回'].includes(l.visual.verdict) ? l.visual : null;
  if (v) {
    if (!v.artifactSha || v.artifactSha.slice(0, 16) !== real.slice(0, 16))
      fails.push(`${l.cn}：视觉验收「${v.verdict}」绑定的是 ${v.artifactSha ? v.artifactSha.slice(0, 16) : '无 sha'}，当前产物 ${real.slice(0, 16)}——产物已变，这条结论作废，需重新判定`);
    if (!v.framesJudged) fails.push(`${l.cn}：验收结论没记判据帧数，无法证明看过全部段落`);
  } else notes.push(`${l.cn}：视觉验收未判定`);
}
const user = os.userInfo().username;
const TEXT = new Set(['.md', '.json', '.cjs', '.js', '.mjs', '.css', '.py', '.txt', '.html']);
const leak = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === '.git') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    if (!TEXT.has(path.extname(e.name).toLowerCase())) continue;
    const raw = fs.readFileSync(p, 'utf8');
    if (raw.includes(user)) leak.push(path.relative(DST, p));
  }
})(DST);
if (leak.length) fails.push('本机用户名残留在：' + leak.slice(0, 6).join(', '));
let tracked = [];
if (fs.existsSync(path.join(DST, '.git'))) {
  const ign = p => { try { execFileSync('git', ['check-ignore', '-q', p], { cwd: DST }); return true; } catch { return false; } };
  if (!(ign('AGENTS.md') && ign('local/'))) fails.push('.gitignore 未忽略 AGENTS.md / local/（治理 §2）');
  tracked = execFileSync('git', ['ls-files'], { cwd: DST }).toString().trim().split('\n');
  const badTrack = tracked.filter(f => /^AGENTS\.md$|^local\//.test(f));
  if (badTrack.length) fails.push('这些文件被跟踪了，必须 git rm --cached：' + badTrack.join(', '));
} else notes.push('目标不是 git 仓库，跳过 .gitignore / 跟踪集检查');
console.log(notes.length ? '提示：\n  ' + notes.join('\n  ') : '提示：无');
console.log(`台账 ${ledger.length} 科 / 仓库跟踪 ${tracked.length} 文件 / 字节与哈希全部对齐：${fails.length ? '否' : '是'}`);
for (const f of fails) console.log('FAIL ' + f);
process.exitCode = fails.length ? 1 : 0;
