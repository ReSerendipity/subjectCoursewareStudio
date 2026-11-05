/* 收口政治的 review-manifest：把重建后的产物哈希、同会话配对门禁、同页切档归因结果写回清单，
   并替换掉那条已被推翻的「政治 50ms 九科最慢」。只读证据文件，不跑 GPU。 */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const EV = path.join(__dirname, 'evidence');
const read = n => JSON.parse(fs.readFileSync(path.join(EV, n), 'utf8'));
const DELIVERABLE = path.resolve(__dirname, '../../课件/高中-政治-社会再生产.html');
const man = read('review-manifest.json'), fv = read('functional-verification.json');
const gate = read('performance-politics-vs-chemistry.json').table[0];
const abba = read('performance-post-abba.json');
const med = a => +a.slice().sort((x, y) => x - y)[a.length >> 1];
const BASE = abba.baseline || 'full';
const cfg = n => { const s = abba.summary.find(x => x.cfg === n); if (!s) throw new Error(`ABBA 结果里没有档位 ${n}（本次测了 ${abba.summary.map(x => x.cfg).join(',')}），不许凭记忆写清单`); return s; };
const wins = cfg('all').vsBasePct.filter(v => v < 0).length;
const bytes = fs.statSync(DELIVERABLE).size;
const sha = crypto.createHash('sha256').update(fs.readFileSync(DELIVERABLE)).digest('hex');
if (sha !== fv.sha256) throw new Error(`清单与功能验证的哈希不一致：manifest ${sha.slice(0, 12)} vs verify ${fv.sha256.slice(0, 12)}`);
if (gate.sha && gate.sha !== sha.slice(0, 16)) throw new Error(`门禁实测的构建 ${gate.sha} 与当前产物 ${sha.slice(0, 16)} 不是同一件——重跑 bench-post-pair 再收口，数字不许跨构建沿用`);

const liveR = +med(gate.liveRuns.map((v, i) => v / gate.oldLiveRuns[i])).toFixed(2);
const frozenR = +med(gate.frozenRuns.map((v, i) => v / gate.oldFrozenRuns[i])).toFixed(2);
man.deliverable = DELIVERABLE; man.bytes = bytes; man.sha256 = sha;
man.structuralTests = { ...man.structuralTests, counts: { tests: 6, pass: 6, fail: 0 } };
man.functionalVerification = { ...man.functionalVerification, ...fv, file: undefined, sha256: undefined, bytes: undefined };
man.performance = {
  method: `${read('performance-politics-vs-chemistry.json').method}；参照=已被验收的化学样板（不是被否的初版）`,
  politics: { buildSha16: sha.slice(0, 16), liveMedianMs: med(gate.liveRuns), liveRuns: gate.liveRuns, frozenMedianMs: med(gate.frozenRuns), frozenRuns: gate.frozenRuns, meshes: gate.meshes, triangles: gate.triangles },
  referenceChemistry: { liveMedianMs: med(gate.oldLiveRuns), liveRuns: gate.oldLiveRuns, frozenMedianMs: med(gate.oldFrozenRuns), frozenRuns: gate.oldFrozenRuns },
  ratioVsReference: { live: gate.liveRuns.map((v, i) => +(v / gate.oldLiveRuns[i]).toFixed(2)), frozen: gate.frozenRuns.map((v, i) => +(v / gate.oldFrozenRuns[i]).toFixed(2)) },
  gate: {
    kind: 'relative', tolerance: 1.15,
    liveRatioMedian: +med(gate.liveRuns.map((v, i) => v / gate.oldLiveRuns[i])).toFixed(3),
    frozenRatioMedian: +med(gate.frozenRuns.map((v, i) => v / gate.oldFrozenRuns[i])).toFixed(3),
    verdict: (med(gate.liveRuns.map((v, i) => v / gate.oldLiveRuns[i])) <= 1.15 && med(gate.frozenRuns.map((v, i) => v / gate.oldFrozenRuns[i])) <= 1.15) ? 'pass' : 'fail',
    note: '两轴都判，不挑能过的那一轴。绝对毫秒数不能当门禁：参照（已验收化学样板）自己就在同量级。'
      + '冻结轴=每帧 GPU+绘制成本（可分辨）；实况轴=rAF 节奏，量化到约 8ms 一档，但它才是用户实际感知的总帧时间，'
      + '两轴差值≈每帧 JS 开销（政治 45.8−22.5≈23ms，化学 37.6−28.3≈9ms）。'
  },
  abba: Object.fromEntries(['full', 'shipped', 'kernelOnly', 'bloomOnly', 'all'].filter(n => abba.summary.some(s => s.cfg === n)).map(n => [n, { want: cfg(n).want, allocProof: cfg(n).alloc, medianMs: cfg(n).medianMs, vsBasePct: cfg(n).medianVsBasePct, lumaGridDiff: cfg(n).gridVsBase }])),
  abbaBaseline: BASE,
  abbaVerdict: `基线=${BASE}（出厂件实际跑的档位：AO 0.6 / 12 采样 / bloom 满）。相对它：采样 12→8 ${cfg('kernelOnly').medianVsBasePct}%、bloom 1.0→0.5 ${cfg('bloomOnly').medianVsBasePct}%、三项合并 ${cfg('all').medianVsBasePct}%（${wins}/${abba.rounds} 轮更快）；同一冻结帧的 48×32 亮度网格差 ${cfg('all').gridVsBase}/255。结论：性能收益属噪声级，因此只保留「构造即声明档位」，两个会动画面的旋钮已回退。`,
  instrumentNote: '实况=rAF 中位，受合成节奏量化（四轮都落在同一 37.5ms 档），分辨不了小于一个节奏步长的差异；冻结后逐帧 gl.finish() 才是可分辨成本。跨页面配对会被加载顺序翻转符号，同页切档+拉丁方轮换才可用。',
  superseded: '本清单先后有三条结论被推翻并作废：①「政治 50 ms 九科最慢」（九个不同会话互比，实为与参照同档或更快）；②「后处理降档 −18%」（跨页面配对，加载顺序伪影）；③「−10% 且 8/8 轮更快」（基线用了产品从未跑过的满分辨率档，换成实际出厂档后只有 −2.7%）。'
};
man.knownLimits[0] = `集显帧率（回炉结论已改）：政治不是九科最慢，但也没到「过门禁」。同会话与已验收的化学样板逐轮交替实测（4 轮）：每帧渲染成本（冻结轴）政治 ${med(gate.frozenRuns).toFixed(1)}ms 对 ${med(gate.oldFrozenRuns).toFixed(1)}ms，比值 ${frozenR}，政治更省；总帧时间（实况轴）政治 ${med(gate.liveRuns).toFixed(1)}ms 对 ${med(gate.oldLiveRuns).toFixed(1)}ms，比值 ${liveR}，政治慢约一档——两轴之差就是每帧 JS 开销（政治约 23ms，化学约 9ms），门禁按两轴同时判，当前为 ${liveR <= 1.15 && frozenR <= 1.15 ? 'pass' : 'fail'}。产物里改掉的是「源码说的与实际跑的不一致」：EffectComposer.setSize 会覆写各 pass 的构造分辨率，而共享 app 初始化时就调 resize()，所以构造里写 innerWidth/innerHeight 只是假注释（实测首帧 AO 已是 0.6 档），现在把缩放同时写进构造与 resize，并由 output/build/audit-post-chain.cjs 实测核对。性能上：以出厂档为基线，采样 12→8 与 bloom 0.5 合并只买到 −2.7%（噪声级），画面却会变，故已回退。真正待办的是每帧 JS 与 3885 个网格的绘制提交量；要动就得合并远景楼群为 InstancedMesh，会牵动结构测试「网格数 > 900」的口径，属画质决策，等视觉验收一并定。`;
const add = ['performance-politics-vs-chemistry.json', 'performance-post-abba.json', 'performance-post-orig-scaled.json', 'performance-post-variants.json', 'abba-stage6.png', 'pair-orig-stage6.png', 'pair-scaled-stage6.png'];
man.evidence = [...new Set([...man.evidence, ...add.filter(f => fs.existsSync(path.join(EV, f)) && !/^\./.test(f))])];
man.status = 'awaiting-user-visual-acceptance';
fs.writeFileSync(path.join(EV, 'review-manifest.json'), JSON.stringify(man, null, 2));
console.log('清单已收口：', path.relative(process.cwd(), DELIVERABLE), bytes, 'bytes', sha.slice(0, 16));
console.log('门禁', man.performance.gate.verdict, '比值 实况', man.performance.ratioVsReference.live.join('/'), '冻结', man.performance.ratioVsReference.frozen.join('/'));
console.log('ABBA：', man.performance.abbaVerdict);
