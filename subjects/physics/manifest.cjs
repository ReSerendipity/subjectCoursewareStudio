const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const ev = path.join(__dirname, 'evidence');
const deliverable = path.resolve(__dirname, '../../课件/高中-物理-电磁感应.html');
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const functional = JSON.parse(fs.readFileSync(path.join(ev, 'functional-verification.json'), 'utf8'));
const perf = JSON.parse(fs.readFileSync(path.join(ev, 'performance-generator.json'), 'utf8'));
const baseline = JSON.parse(fs.readFileSync(path.join(__dirname, 'baseline.json'), 'utf8'));
let structural;
try {
  const out = execFileSync(process.execPath, ['--test', 'physics.test.cjs'], { cwd: __dirname, encoding: 'utf8' });
  const pass = +(out.match(/ℹ pass (\d+)/) || [0, 0])[1];
  const fail = +(out.match(/ℹ fail (\d+)/) || [0, -1])[1];
  structural = { file: 'physics.test.cjs', pass, fail, command: 'node --test physics.test.cjs' };
} catch (e) { structural = { file: 'physics.test.cjs', error: String(e.message).slice(0, 400) }; }
const evidence = fs.readdirSync(ev).filter(f => /\.(png|json)$/.test(f) && f !== 'review-manifest.json')
  .map(f => ({ file: f, bytes: fs.statSync(path.join(ev, f)).size }));
const manifest = {
  subject: '高中物理',
  topic: '电磁感应 · 交流发电机（磁场 · 转动线圈 · 两个完整集流环）',
  deliverable: {
    path: deliverable,
    bytes: fs.statSync(deliverable).size,
    sha256: sha(deliverable),
    standalone: true,
    externalRequests: functional.externalRequests,
    builtFrom: ['lesson-data.cjs', 'physics-kit.js', 'scene.js', 'physics-hud.js', 'physics.css', 'refine.css', 'build.cjs']
  },
  stages: ['全景', '磁场', '线圈', '磁通量', '电流', '集流环', '能量'],
  controls: ['rpm（含负值反转）', 'field B', 'turns N', 'resistance R'],
  keyInstrument: '异步示波镜：e(t) 实时波形 + Φ/Φₘ 叠画 + θ=0 触发标记 + Φ 与 e 双指针表 + 定格 θ=0',
  structural,
  functional,
  performance: perf,
  baseline: { entries: Object.keys(baseline).length, unchanged: functional.oldFilesUnchanged === Object.keys(baseline).length },
  evidence,
  knownLimits: [
    '视觉风格尚未获得用户验收，本清单只证明功能与结构闸门通过。',
    '移动端 390×844：底部面板占 47dvh，集流环/能量等阶段的三维标签大多被面板遮挡（每阶段 0–1 个可见），HUD 读数第二行需下滑才完整可见；横向溢出为 0。',
    'S 极正面在高光下偏银白，磁极颜色主要靠 N/S 铭牌；叠片铁芯正面仍偏亮板，层理对比弱于参考照片。',
    '实测频率需累计 2 个 e 的上穿越（45 r/min 约 2.4 s 连续运行）；暂停、切阶段或改参数后读数回到"—"，属设计行为。',
    '三维绕组只画 11 匝示意，Eₘ 使用滑条 N 计算；课件正文与教学说明已声明该理想化。',
    '性能：本机 Intel UHD 上重建版 20.8–25.0 ms/帧（40–48 fps，终版两次复测 25.0 / 20.8，共享显卡有波动），原交付 8.3 ms/帧（120.5 fps）；重建版增加 SSAO+bloom、527 网格 / 131k 三角 / 310 处带贴图的网格材质引用，仍快于已验收化学样板的 29.2 ms/帧（34.2 fps）。'
  ]
};
fs.writeFileSync(path.join(ev, 'review-manifest.json'), JSON.stringify(manifest, null, 2));
console.log(JSON.stringify({ deliverable: manifest.deliverable.path, bytes: manifest.deliverable.bytes, structural, perf: { newMs: perf.new.medianMs, oldMs: perf.old.medianMs }, evidence: evidence.length, knownLimits: manifest.knownLimits.length }, null, 2));
