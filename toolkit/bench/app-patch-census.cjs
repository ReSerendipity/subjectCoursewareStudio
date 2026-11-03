/* 统计九科 build.cjs 里对共享 app 的补丁：哪些锚点的替换文本九科完全一致（=真正通用件），
   哪些锚点同名但替换值不同（=科目参数）。脚手架只应固化前者，后者留成参数。 */
const fs = require('node:fs'), path = require('node:path');
const ROOT = __dirname;
const dirs = fs.readdirSync(ROOT).filter(d => /-rebuild$/.test(d) && fs.existsSync(path.join(ROOT, d, 'build.cjs')));
const pairs = new Map();
const RE = /replace\(\s*app\s*,\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")\s*,\s*('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")\s*\)/g;
for (const d of dirs) {
  const t = fs.readFileSync(path.join(ROOT, d, 'build.cjs'), 'utf8');
  const id = d.replace('-rebuild', '');
  let m;
  while ((m = RE.exec(t))) {
    const a = m[1], r = m[2];
    if (!pairs.has(a)) pairs.set(a, new Map());
    const by = pairs.get(a);
    if (!by.has(r)) by.set(r, []);
    by.get(r).push(id);
  }
}
const univ = [], param = [];
for (const [a, by] of pairs) {
  const subjects = new Set([...by.values()].flat());
  if (subjects.size >= 8) (by.size === 1 ? univ : param).push({ anchor: a, replacements: by, subjects });
}
console.log('科目数：' + dirs.length + '（' + dirs.map(d => d.replace('-rebuild', '')).join(' ') + '）');
console.log('\n=== 通用件：8/9 以上科目使用、且替换文本完全一致（' + univ.length + ' 条）===');
for (const u of univ) console.log(`[${u.subjects.size}/${dirs.length}] ${u.anchor}\n      → ${[...u.replacements.keys()][0].slice(0, 150)}`);
console.log('\n=== 参数件：同一锚点但替换值随科目不同（' + param.length + ' 条）===');
for (const p of param) console.log(`[${p.subjects.size}/${dirs.length}] ${p.anchor.slice(0, 90)}  变体 ${p.replacements.size} 种：` + [...p.replacements.entries()].map(([r, s]) => `${s.join(',')}=${r.slice(0, 40)}`).join(' | ').slice(0, 300));
fs.writeFileSync(path.join(ROOT, 'app-patch-census.json'), JSON.stringify({ subjects: dirs.length, universal: univ, parameterized: param }, null, 2));
console.log('\n已写 output/app-patch-census.json');
