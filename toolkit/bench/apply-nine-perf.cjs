/* 把同台实测（output/performance-all-nine-fair.json）写回仓库 docs/ledger.json 的帧时间字段。
   单独一步而不是改 pack-project：pack-project 读的是各科自报 manifest，而 manifest 里的数字
   来自九个不同会话，彼此不可比；这里只用同会话配对实测覆盖。 */
const fs = require('node:fs'), path = require('node:path');
const { DST } = require('./pack-project.cjs');
const perf = JSON.parse(fs.readFileSync(path.resolve(__dirname, process.argv[2] || '..', 'performance-all-nine-fair.json'), 'utf8'));
const file = path.join(DST, 'docs', 'ledger.json');
const ledger = JSON.parse(fs.readFileSync(file, 'utf8'));
const byId = Object.fromEntries(perf.table.map(t => [t.id, t]));
const missing = ledger.filter(l => !byId[l.id]).map(l => l.cn);
if (missing.length) throw new Error('实测表缺少学科：' + missing.join(','));
for (const l of ledger) {
  const t = byId[l.id];
  if (!t.liveMs || !t.frozenMs) throw new Error(`${l.cn} 实测值缺失：${JSON.stringify({ live: t.liveMs, frozen: t.frozenMs })}`);
  if (t.sha && l.sha256.slice(0, 16) !== t.sha) throw new Error(`${l.cn} 实测对不上当前产物：实测构建 ${t.sha} ≠ 清单 ${l.sha256.slice(0, 16)}（产物已变，数字必须重测）`);
  Object.assign(l, { perfBuildSha: t.sha, perfOldSha: t.oldSha, perfBytes: t.bytes, perfNew: t.liveMs, perfOld: t.oldLiveMs, perfNewFrozen: t.frozenMs, perfOldFrozen: t.oldFrozenMs, perfMeshes: t.meshes, perfTris: t.triangles, perfReps: perf.reps });
}
fs.writeFileSync(file, JSON.stringify(ledger, null, 2));
console.log('已写回 ' + ledger.length + ' 科帧时间（口径：' + perf.method + '）');
console.log(ledger.map(l => `${l.cn} 实况 ${l.perfNew}←${l.perfOld ?? '—（新学科无配对基线）'} 冻结 ${l.perfNewFrozen}←${l.perfOldFrozen ?? '—'}`).join('\n'));
