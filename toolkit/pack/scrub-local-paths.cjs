/* 清除仓库副本里的本机绝对路径与用户名（治理 §2 硬约束）。
   用户名不写字面量——本脚本自己也会入库，写死就等于在仓库里留了一个用户名（曾因此自检报残留）。 */
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const ROOT = process.argv[2];
const USER = process.env.SCRUB_USER || os.userInfo().username;
const PAT = new RegExp('[Cc]:[\\\\/]{1,2}Users[\\\\/]{1,2}' + USER + '[^\\s"\'`,;)\\]}]*', 'g');
const TEXT = new Set(['.md', '.json', '.cjs', '.js', '.mjs', '.css', '.py', '.txt', '.html', '.gitignore', '.gitattributes', '.yml']);
let hits = 0, files = 0;
const mapPath = m => (/1763eb57/.test(m) ? '<源工作区>' : /Subject-Courseware-Studio/.test(m) ? '.' : '<本机路径已省略>');
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === '.git') continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) { walk(p); continue; }
    const ext = path.extname(e.name).toLowerCase();
    if (!TEXT.has(ext) && !e.name.startsWith('.')) continue;
    const raw = fs.readFileSync(p, 'utf8');
    if (!PAT.test(raw)) { PAT.lastIndex = 0; continue; }
    const out = raw.replace(PAT, m => { hits++; return mapPath(m); });
    fs.writeFileSync(p, out); files++;
    PAT.lastIndex = 0;
  }
}
walk(ROOT);
const left = [];
(function check(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === '.git') continue;
    const p = path.join(d, e.name);
    // local/ 与 node_modules/ 按治理规则本就不入库，扫描它们只会造成假红
    if (e.isDirectory()) { if (e.name !== 'local' && e.name !== 'node_modules') check(p); continue; }
    if (!TEXT.has(path.extname(e.name).toLowerCase()) && !e.name.startsWith('.')) continue;
    const raw = fs.readFileSync(p, 'utf8');
    const LEAK = new RegExp(USER + '|[Cc]:[\\\\/]{1,2}Users');
    raw.split(/\r?\n/).forEach((l, i) => { if (LEAK.test(l)) left.push(`${p.replace(ROOT, '.')}:${i + 1}: ${l.trim().slice(0, 90)}`); });
  }
})(ROOT);
console.log(JSON.stringify({ replaced: hits, filesTouched: files, residualLines: left.length, residual: left.slice(0, 12) }, null, 1));
