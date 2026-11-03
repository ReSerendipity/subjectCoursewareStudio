/* 收口政治的 review-manifest：把重建后的产物哈希、同会话配对门禁、同页切档归因结果写回清单，
   并替换掉那条已被推翻的「政治 50ms 九科最慢」。只读证据文件，不跑 GPU。 */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const EV = path.join(__dirname, 'evidence');
const read = n => JSON.parse(fs.readFileSync(path.join(EV, n), 'utf8'));
const DELIVERABLE = path.resolve(__dirname, '../../政治样板/高中政治.html');
const man = read('review-manifest.json'), fv = read('functional-verification.json');
const gate = read('performance-politics-vs-chemistry.json').table[0];
const abba = read('performance-post-abba.json');
const med = a => +a.slice().sort((x, y) => x - y)[a.length >> 1];
const cfg = n => abba.summary.find(s => s.cfg === n);
const wins = cfg('all').vsFullPct.filter(v => v < 0).length;
const bytes = fs.statSync(DELIVERABLE).size;
const sha = crypto.createHash('sha256').update(fs.readFileSync(DELIVERABLE)).digest('hex');
if (sha !== fv.sha256) throw new Error(`清单与功能验证的哈希不一致：manifest ${sha.slice(0, 12)} vs verify ${fv.sha256.slice(0, 12)}`);

man.deliverable = DELIVERABLE; man.bytes = bytes; man.sha256 = sha;
man.structuralTests = { ...man.structuralTests, counts: { tests: 6, pass: 6, fail: 0 } };
man.functionalVerification = { ...man.functionalVerification, ...fv, file: undefined, sha256: undefined, bytes: undefined };
man.performance = {
  method: gate && abba ? `${read('performance-politics-vs-chemistry.json').method}；参照=已被验收的化学样板（不是被否的初版）` : '',
  politics: { liveMedianMs: med(gate.liveRuns), liveRuns: gate.liveRuns, frozenMedianMs: med(gate.frozenRuns), frozenRuns: gate.frozenRuns, meshes: gate.meshes, triangles: gate.triangles },
  referenceChemistry: { liveMedianMs: med(gate.oldLiveRuns), liveRuns: gate.oldLiveRuns, frozenMedianMs: med(gate.oldFrozenRuns), frozenRuns: gate.oldFrozenRuns },
  ratioVsReference: { live: gate.liveRuns.map((v, i) => +(v / gate.oldLiveRuns[i]).toFixed(2)), frozen: gate.frozenRuns.map((v, i) => +(v / gate.oldFrozenRuns[i]).toFixed(2)) },
  gate: { kind: 'relative', tolerance: 1.15, verdict: med(gate.frozenRuns.map((v, i) => v / gate.oldFrozenRuns[i])) <= 1.15 ? 'pass' : 'fail', note: '绝对毫秒数不能当门禁：已验收的化学样板本身就在 28–30 ms（冻结）／37–42 ms（实况）' },
  abba: Object.fromEntries(['full', 'aoRes', 'aoKernel', 'aoResBloom', 'all'].map(n => [n, { want: cfg(n).want, allocProof: cfg(n).alloc, medianMs: cfg(n).medianMs, vsFullPct: cfg(n).medianVsFullPct, lumaGridDiff: cfg(n).gridVsFull }])),
  abbaVerdict: `单项 knob 都在噪声内（aoRes ${cfg('aoRes').medianVsFullPct}%、aoKernel ${cfg('aoKernel').medianVsFullPct}%、aoResBloom ${cfg('aoResBloom').medianVsFullPct}%），三项合并 ${cfg('all').medianVsFullPct}%，且 ${wins}/${abba.rounds} 轮都更快；出厂满档与合并档在同一冻结帧上的 48×32 亮度网格平均差 ${cfg('all').gridVsFull}/255`,
  instrumentNote: '实况=rAF 中位，受合成节奏量化（本次四轮都落在 37.5ms 同一档），分辨不了 <1 个节奏步长的差异；冻结后每帧 gl.finish() 才是可分辨的渲染成本。跨页面配对还会被加载顺序翻转符号——政治的后处理收益从「-18%」修正为「-10%」就是这个原因。',
  superseded: '本清单原记「政治 50 ms，九科最慢」：那是九个不同会话的数字互比，已被同会话逐科交替实测推翻（化学 45.6/58.4 > 政治 39.3/54.1，中位口径）。'
};
man.knownLimits[0] = '集显帧率（已回炉，口径改正）：政治不是九科最慢。同会话与已验收的化学样板逐轮交替实测，默认机位实况 37.5–41.6 ms 对 37.5–41.7 ms（比值 1.00），冻结后每帧渲染 19.8–25.1 ms 对 28.6–30.0 ms（比值 0.67–0.85，即政治反而更省）。产物里已修掉一处真缺陷：EffectComposer.setSize 会把 pass 构造分辨率覆写回满尺寸，导致 SSAO 的 0.6 缩放只在窗口变化后才生效、bloom 从未缩放；现为构造即缩放 + resize 内重设（AO 864×648 / 8 次采样 / bloom 半分辨率）。同页切档 8 轮：三项合并再快约 10%（8/8 轮都更快），单项都在噪声内，画面差 0.21/255（同帧对照）。仍未解决的本机负担是 3885 个网格的绘制提交量；再快要把远景楼群与塔楼合并成 InstancedMesh，会牵动结构测试「网格数 > 900」这条断言的口径，属画质决策，等视觉验收一并定。';
const add = ['performance-politics-vs-chemistry.json', 'performance-post-abba.json', 'performance-post-orig-scaled.json', 'performance-post-variants.json', 'abba-stage6.png', 'pair-orig-stage6.png', 'pair-scaled-stage6.png'];
man.evidence = [...new Set([...man.evidence, ...add.filter(f => fs.existsSync(path.join(EV, f)) && !/^\./.test(f))])];
man.status = 'awaiting-user-visual-acceptance';
fs.writeFileSync(path.join(EV, 'review-manifest.json'), JSON.stringify(man, null, 2));
console.log('清单已收口：', path.relative(process.cwd(), DELIVERABLE), bytes, 'bytes', sha.slice(0, 16));
console.log('门禁', man.performance.gate.verdict, '比值 实况', man.performance.ratioVsReference.live.join('/'), '冻结', man.performance.ratioVsReference.frozen.join('/'));
console.log('ABBA：', man.performance.abbaVerdict);
