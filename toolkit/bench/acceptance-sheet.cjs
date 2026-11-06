/* 生成一科的视觉验收页：全景 + 逐段 + 移动端，网格缩略、点击放大，
   并把该科已知弱点与门禁数据一并列出——验收要判的是「画面达标没有」，
   所以数字与弱点必须同屏，不能只给一堆好看的图。 */
const fs = require('node:fs'), path = require('node:path');
const REG = require('./subjects.cjs');
const REPO = process.env.COURSEWARE_REPO || '.';
const VIS = '<源工作区>';
const key = process.argv[2];
if (!key) { console.error('用法：node acceptance-sheet.cjs <id｜学科·课题｜取景目录名>'); process.exit(2); }
/* 取景目录名 = shotDir，台账按 id 找。
   这里原来是「按中文名拼 高中<名>.html」+ 一张写死九个学科的 id 映射表：命名迁移后文件名不再是那个形状，
   而第 10、11 科（通用技术、银镜反应）根本不在表里——它们一进来就查不到自己。现在一律走注册表。 */
let ent;
try { ent = REG.resolve(key); } catch { ent = REG.LIST.find(s => s.shotDir === key); }
if (!ent) throw new Error('注册表里没有「' + key + '」');
const cn = ent.shotDir;
const shots = path.join(__dirname, 'acceptance', cn);
if (!fs.existsSync(shots)) throw new Error('还没有该科取景：' + shots);
const report = JSON.parse(fs.readFileSync(path.join(__dirname, 'acceptance', 'shot-report.json'), 'utf8')).report.find(r => r.cn === cn);
const ledger = JSON.parse(fs.readFileSync(path.join(REPO, 'docs', 'ledger.json'), 'utf8')).find(l => l.id === ent.id);
if (!ledger) throw new Error(`台账里没有「${REG.label(ent)}」这一条（先跑 node pack-project.cjs）`);
const idFor = ent.id;
const imgDir = 'img-' + idFor; // 目录与文件名走 ASCII：present_visualization 只接受 [a-zA-Z0-9._-]
fs.mkdirSync(path.join(VIS, imgDir), { recursive: true });
const files = fs.readdirSync(shots).filter(f => f.endsWith('.png')).sort((a, b) => {
  const n = s => (s.match(/(\d+)/) || [, 999])[1] * 1 + (s.startsWith('移动') ? 500 : 0);
  return n(a) - n(b);
});
for (const f of files) fs.copyFileSync(path.join(shots, f), path.join(VIS, imgDir, f));
const lesson = (() => { try { return require(path.join(__dirname, (ledger.id) + '-rebuild', 'lesson-data.cjs')); } catch { return null; } })();
const cells = files.map(f => {
  const cap = f.replace('.png', '');
  return `<figure><a href="${imgDir}/${encodeURIComponent(f)}" target="_blank"><img loading="lazy" src="${imgDir}/${encodeURIComponent(f)}" alt="${cap}"></a><figcaption>${cap}</figcaption></figure>`;
}).join('\n');
const limits = (ledger.limits || []).map(x => `<li>${x}</li>`).join('');
const stages = lesson ? lesson.stages.map((s, i) => `<b>${i}</b> ${s.label}｜${s.title}`).join('<br>') : '（未取得 lesson-data）';
const html = `<style>
.sheet{font:14px/1.6 system-ui,sans-serif;color:#e8eef2;background:#111820;padding:18px;max-width:1180px}
.sheet h2{margin:0 0 4px;font-size:20px}
.meta{color:#9db2c0;margin-bottom:14px}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}
figure{margin:0;background:#18222c;border:1px solid #24313d;border-radius:8px;overflow:hidden}
figure img{display:block;width:100%;height:auto}
figcaption{padding:6px 8px;font-size:12px;color:#9db2c0}
.card{background:#18222c;border:1px solid #24313d;border-radius:8px;padding:12px;margin:14px 0}
.card h3{margin:0 0 8px;font-size:14px;color:#cfe0ea}
.limits li{margin:6px 0;color:#c8d6df}
.verdict{border-left:3px solid #edc465;padding-left:12px;color:#f1e5cb}
</style>
<div class="sheet">
<h2>${REG.label(ent)} · ${ledger.topic || ent.topic}</h2>
<div class="meta">${files.length} 张画面（全景 / 逐段 / 移动端）｜产物 <code>${ledger.file}</code>，${(ledger.bytes / 1048576).toFixed(2)} MiB，sha <code>${ledger.sha256.slice(0, 12)}</code>（与仓库副本字节一致）</div>
<div class="card"><h3>功能与性能证据（同会话实测口径）</h3>
离线 ${ledger.offline}｜外部请求 ${ledger.external}｜控制台报错 ${ledger.errors}｜结构测试 ${ledger.testsPass}/${ledger.testsTotal}<br>
帧时间：实况 ${ledger.perfNew} ms ← ${ledger.oldFiles ? '初版' : '参照（本科无第一轮初版）'} ${ledger.perfOld ?? '—（无配对基线）'} ms；冻结（每帧渲染）${ledger.perfNewFrozen} ms ← ${ledger.perfOldFrozen ?? '—'} ms<br>
网格 ${ledger.perfMeshes} / 三角面 ${ledger.perfTris}${report ? `<br>取景校验：最暗帧均值 ${report.minMean}/255，黑帧 ${report.darkFrames.length}，页面报错 ${report.pageErrors}` : ''}
</div>
<div class="card"><h3>段落与教学标题（点击图可放大）</h3><div style="font-size:12px;color:#9db2c0">${stages}</div></div>
<div class="grid">
${cells}
</div>
<div class="card"><h3>我自报的弱点（请重点判这几处）</h3><ul class="limits">${limits}</ul></div>
<div class="card verdict">请回我一句：<b>通过</b> ／ <b>打回 + 第几段什么问题</b>（例：「打回，3 段塔体材质发灰、6 段标签压住主体」）。<br>
画面达标与否是你的判断；上面这些数字只证明功能、离线与性能，不证明好看。</div>
</div>`;
const outFile = 'accept-' + idFor + '.html';
fs.writeFileSync(path.join(VIS, outFile), html);
console.log(`已生成 ${cn} 验收页：${files.length} 张图 → visualizations/${outFile}`);
