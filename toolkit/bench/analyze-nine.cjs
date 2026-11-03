/* 读 output/performance-all-nine-fair.json，按「逐轮配对」而不是绝对中位排名：
   时段漂移能让同一文件的绝对值翻倍，只有同一轮内的新/旧差值才是代码的证据。 */
const fs = require('node:fs'), path = require('node:path');
const j = JSON.parse(fs.readFileSync(path.resolve(__dirname, '..', process.argv[2] || 'performance-all-nine-fair.json'), 'utf8'));
console.log('口径：' + j.method);
const med = a => +a.slice().sort((x, y) => x - y)[a.length >> 1];
const pct = (o, n) => (100 * (n - o) / o);
const rows = j.table.map(t => {
  const dLive = t.liveRuns.map((n, i) => pct(t.oldLiveRuns[i], n));
  const dFroz = t.frozenRuns.map((n, i) => pct(t.oldFrozenRuns[i], n));
  return { cn: t.cn, liveNew: med(t.liveRuns), liveOld: med(t.oldLiveRuns), frozenNew: med(t.frozenRuns), frozenOld: med(t.oldFrozenRuns), dLive: med(dLive), dFroz: med(dFroz), meshes: t.meshes, tris: t.triangles, via: t.via, liveRuns: t.liveRuns, frozenRuns: t.frozenRuns };
});
rows.sort((a, b) => b.frozenNew - a.frozenNew);
console.log('科目   冻结新(ms)      冻结Δ%(新vs初版)   实况新/初版      实况Δ%    网格    三角面    渲染入口');
for (const r of rows) console.log(`${r.cn}  ${String(r.frozenNew).padStart(6)}  ${String(r.dFroz).padStart(6)}%  ${String(r.liveNew).padStart(6)}/${String(r.liveOld).padEnd(6)}  ${String(r.dLive).padStart(6)}%  ${String(r.meshes).padStart(5)}  ${String(r.tris).padStart(8)}  ${r.via}`);
console.log('\n每科逐轮冻结差值%（同轮内配对）：');
for (const r of rows) console.log(`  ${r.cn} ` + r.frozenRuns.map((n, i) => pct(j.table.find(t => t.cn === r.cn).oldFrozenRuns[i], n).toFixed(0) + '%').join(' '));
const over = rows.filter(r => r.liveNew > 50);
console.log('\n实况 > 50 ms（约 20 fps 以下）的学科：' + (over.map(r => `${r.cn} ${r.liveNew}ms`).join('、') || '无'));
const byMesh = rows.slice().sort((a, b) => b.meshes - a.meshes);
console.log('按网格数排名：' + byMesh.map(r => `${r.cn} ${r.meshes}`).join(' / '));
const corr = (xs, ys) => { const mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length; const s = Math.sqrt(xs.reduce((a, b) => a + (b - mx) ** 2, 0) * ys.reduce((a, b) => a + (b - my) ** 2, 0)); return +(xs.reduce((a, b, i) => a + (b - mx) * (ys[i] - my), 0) / s).toFixed(2); };
console.log(`相关性：网格数↔冻结帧时 r=${corr(rows.map(r => r.meshes), rows.map(r => r.frozenNew))}  三角面↔冻结帧时 r=${corr(rows.map(r => r.tris), rows.map(r => r.frozenNew))}`);
