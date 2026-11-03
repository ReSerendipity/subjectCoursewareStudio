/* 读 politics-rebuild/evidence/performance-post-variants.json，把配对差值与「处理 vs 对照」的
   画面差异算成可判定的数字（对照 = 同变体跨轮，来自场景动画相位差，永远不为零）。 */
const fs = require('node:fs');
const j = JSON.parse(fs.readFileSync(process.argv[2] || './evidence/performance-post-variants.json', 'utf8'));
const names = Object.keys(j.rows);
const med = a => +a.slice().sort((x, y) => x - y)[a.length >> 1].toFixed(2);
const stats = (a, b) => {
  const d = a.map((v, i) => Math.abs(v - b[i]));
  return { mean: +(d.reduce((x, y) => x + y, 0) / d.length).toFixed(2), max: +Math.max(...d).toFixed(1), over8: d.filter(v => v > 8).length };
};
console.log('口径：' + j.method);
const F = n => j.rows[n].map(r => r.median), L = n => j.rows[n].map(r => r.live);
for (let i = 0; i < j.rows[names[0]].length; i++) {
  const a = names.map(n => j.rows[n][i]);
  console.log(`rep${i + 1} ` + names.map((n, k) => `${n} 冻结${a[k].median}/实况${a[k].live}`).join('  ') + (a.length > 1 ? `  Δ冻结${(a[1].median - a[0].median).toFixed(1)} (${(100 * (a[1].median - a[0].median) / a[0].median).toFixed(0)}%) Δ实况${(a[1].live - a[0].live).toFixed(1)} (${(100 * (a[1].live - a[0].live) / a[0].live).toFixed(0)}%)` : ''));
}
for (const n of names.slice(1)) {
  const pf = F(names[0]).map((v, i) => 100 * (F(n)[i] - v) / v), pl = L(names[0]).map((v, i) => 100 * (L(n)[i] - v) / v);
  console.log(`vs ${names[0]}：${n} 逐轮冻结% ${pf.map(x => x.toFixed(0)).join(' ')} 中位 ${med(pf).toFixed(0)}% ｜ 逐轮实况% ${pl.map(x => x.toFixed(0)).join(' ')} 中位 ${med(pl).toFixed(0)}%`);
}
console.log(`绝对中位：` + names.map(n => `${n} 冻结${med(F(n))}/实况${med(L(n))}`).join('  '));
if (j.rows[names[0]][0].grid) {
  const control = [], treat = {};
  for (const n of names) for (let i = 0; i < j.rows[n].length; i++) for (let k = i + 1; k < j.rows[n].length; k++) control.push(stats(j.rows[n][i].grid, j.rows[n][k].grid));
  for (const n of names.slice(1)) { treat[n] = []; for (let i = 0; i < j.rows[names[0]].length; i++) treat[n].push(stats(j.rows[names[0]][i].grid, j.rows[n][i].grid)); }
  const agg = s => ({ mean: +(s.reduce((a, x) => a + x.mean, 0) / s.length).toFixed(2), max: +Math.max(...s.map(x => x.max)).toFixed(1), over8: +(s.reduce((a, x) => a + x.over8, 0) / s.length).toFixed(1) });
  const c = agg(control);
  console.log(`画面差异网格 对照(同变体跨轮 n=${control.length}) ` + JSON.stringify(c));
  for (const n of names.slice(1)) {
    const t = agg(treat[n]);
    console.log(`  ${n}：处理 ` + JSON.stringify(t) + ` 处理/对照 mean 比 ${(t.mean / c.mean).toFixed(2)} → ${t.mean <= c.mean * 1.2 ? '在噪声地板内，判无可见差异' : '高于噪声地板，需目视复核'}`);
  }
}
if (j.summary) console.log('报错合计：' + j.summary.map(s => `${s.variant}=${s.errors}`).join(' '));
