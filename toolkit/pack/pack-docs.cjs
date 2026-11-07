/* 由 docs/ledger.json 生成项目文档；可重复执行。
 * 源工作区数据路径必须显式声明（COURSEWARE_SRC）；本仓内可用 toolkit/bench/ 与 DST 内数据做有限兜底。 */
const fs = require('node:fs'), path = require('node:path');
const { SRC, DST } = require('./pack-project.cjs');
const ledger = JSON.parse(fs.readFileSync(path.join(DST, 'docs', 'ledger.json'), 'utf8'));
const dir = p => fs.mkdirSync(p, { recursive: true });
const fps = ms => (ms ? (1000 / ms).toFixed(0) + ' fps' : '—');
const short = s => (s || '').replace(/\|/g, '/').replace(/\s+/g, ' ').trim();
function reqNum(row, field) {
  if (row[field] === undefined || row[field] === null || row[field] === '') throw new Error(`台账数据完整性：${row.cn || row.id} 缺少必填字段 ${field}。生成器缺值时必须硬失败，不得填空。`);
  return row[field];
}
/* 新学科没有第一轮初版，配对基线在台账里是 null；不兜底就会把 "null" 印进交付文档。 */
const pair = (a, b) => `${a ?? '—'} ← ${b ?? '无配对基线'}`;
const pairC = (a, b) => `${a ?? '—'} / ${b ?? '无初版'}`;
const SRC_REL = process.env.COURSEWARE_SRC || '<未设置:COURSEWARE_SRC>';
function resolveData(...candidates) {
  for (const p of candidates) if (p && fs.existsSync(p)) return p;
  return candidates.find(Boolean) || '';
}
const BENCH = path.join(__dirname, '..', 'bench');

const rows = ledger.map(l => `| ${l.cn} | ${l.topic} | ${reqNum(l, 'stages')} | ${(l.bytes / 1048576).toFixed(2)} MiB | \`${l.sha256.slice(0, 12)}\` | ${reqNum(l, 'testsPass')}/${reqNum(l, 'testsTotal')} | ${reqNum(l, 'external')} | ${reqNum(l, 'errors')} | ${l.oldFiles ?? ''} | 实况 ${pair(l.perfNew, l.perfOld)} ms；冻结 ${pair(l.perfNewFrozen, l.perfOldFrozen)} ms |`).join('\n');
const refLive = (ledger.find(l => l.id === 'chemistry') || {}).perfNew || 0;
const slow = ledger.filter(l => l.perfNew && refLive && l.perfNew >= refLive).sort((a, b) => b.perfNew - a.perfNew);
const perfJsonPath = resolveData(path.join(SRC_REL, 'performance-all-nine-fair.json'), path.join(BENCH, 'performance-all-nine-fair.json'), path.join(DST, 'toolkit', 'bench', 'performance-all-nine-fair.json'));
const perfMethod = perfJsonPath && fs.existsSync(perfJsonPath) ? JSON.parse(fs.readFileSync(perfJsonPath, 'utf8')).method : '同会话配对 rAF 中位（未取得同台实测清单；设置 COURSEWARE_SRC 可读取源工作区方法学）';
const slowest = slow.length ? `其中最重的是 ${slow[0].cn}（实况 ${slow[0].perfNew} ms / 冻结 ${slow[0].perfNewFrozen} ms，约 ${fps(slow[0].perfNew)}）` : '全部学科都快于该参照';
const slowList = slow.map(l => `- **${l.cn}**：同台实测 实况 ${l.perfNew} ms（${fps(l.perfNew)}）/ 冻结 ${l.perfNewFrozen} ms，初版 实况 ${l.perfOld ?? '无配对基线'} / 冻结 ${l.perfOldFrozen ?? '无配对基线'}。科目自报弱点（写作时口径各异，仅摘录）：${short((l.limits[0] || '').slice(0, 120))}`).join('\n');
const sigList = ledger.filter(l => l.signature).map(l => `- **${l.cn}**：${short(l.signature)}`).join('\n');
const limitList = ledger.map(l => `### ${l.cn}\n${(l.limits.length ? l.limits : ['（清单未单列，见 subjects/' + l.id + '/evidence/review-manifest.json）']).map(x => '- ' + short(x)).join('\n')}`).join('\n');

/* 视觉验收结论：来自各科 review-manifest.json（record-verdict.cjs 写入），
   每条结论都绑定被判定那个构建的 sha——产物再变，旧结论自动标为作废。 */
const verdictOf = l => (l.visual && ['通过', '打回'].includes(l.visual.verdict)) ? l.visual : null;
const accepted = ledger.filter(l => verdictOf(l) && l.visual.verdict === '通过');
const rejected = ledger.filter(l => verdictOf(l) && l.visual.verdict === '打回');
const pending = ledger.filter(l => !verdictOf(l));
const visualRows = ledger.map(l => {
  const v = verdictOf(l);
  const bound = v && v.artifactSha ? (v.artifactSha.slice(0, 16) === l.sha256.slice(0, 16) ? '对得上当前产物' : '**与当前产物不符，结论作废**') : '—';
  return `| ${l.cn} | ${v ? v.verdict : '待判'} | ${v ? (v.by === 'user' ? '用户' : '制作方自查') : '—'} | ${v ? String(v.at || '').slice(0, 10) : '—'} | ${v ? v.framesJudged + ' 张' : '—'} | ${bound} | ${v ? short(v.note) : ''} |`;
}).join('\n');
/* 画面客观审计（像素级 + 版面级）：把「比参照空」变成可核对的数字，
   而不是留给「看起来还行」。密度=可见画布区（面板左侧）的边缘密度中位。 */
const vAudit = resolveData(path.join(SRC_REL, 'output', 'acceptance', 'visual-audit.json'), path.join(BENCH, 'acceptance-visual-audit.json'), path.join(DST, 'toolkit', 'bench', 'acceptance-visual-audit.json'));
const lAudit = resolveData(path.join(SRC_REL, 'output', 'acceptance', 'layout-audit.json'), path.join(BENCH, 'acceptance-layout-audit.json'), path.join(DST, 'toolkit', 'bench', 'acceptance-layout-audit.json'));
let densityDoc = '';
if (fs.existsSync(vAudit)) {
  const va = JSON.parse(fs.readFileSync(vAudit, 'utf8'));
  const medOf = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
  const refRow = va.rows.find(r => r.cn === '高中化学' || r.cn === '化学');
  const refMed = refRow ? medOf(refRow.dens) : 0;
  const lines = va.rows.map(r => {
    const m = medOf(r.dens);
    return `| ${r.cn} | ${m}% | ${refMed ? Math.round(100 * m / refMed) + '% of 化学' : '—'} | ${(r.flags || []).length ? (r.flags || []).map(x => short(x)).join('；') : '无'} |`;
  }).join('\n');
  const la = fs.existsSync(lAudit) ? JSON.parse(fs.readFileSync(lAudit, 'utf8')) : null;
  const layoutLines = la ? la.rows.map(r => `| ${r.cn} | ${r.stages} | ${r.minFontPx ?? '—'} | ${(r.flags || []).length ? (r.flags || []).map(x => short(x)).join('；') : '无'} |`).join('\n') : '（未跑版面审计）';
  densityDoc = `## 画面客观审计（像素级密度 + 版面事实）

密度口径：可见画布区（右侧面板左缘之外）的边缘密度中位，参照=已验收的化学。这是「画面空不空」的度量，不是美丑判定。

| 学科 | 可见区密度 | 相对化学 | 像素级告警 |
|---|---|---|---|
${lines}

版面事实（逐段真实 DOM：字号 / 面板遮挡 / 每段标签数 / 移动端溢出）：

| 学科 | 段数 | 最小字号 px | 事实性问题 |
|---|---|---|---|
${layoutLines}

- 工具：\`toolkit/bench/visual-audit.cjs\`（解 PNG 算亮度、边缘密度与「上部近黑占比 topDarkPct」，零 GPU）、\`toolkit/bench/layout-audit.cjs\`（逐段读 DOM 盒与字号）、\`toolkit/bench/png-luma.cjs\`（自带极简 PNG 解码，验的是截图文件本身；早先在页面里 readPixels 会读到空缓冲，把 11 张正常图误报成黑帧）、\`toolkit/bench/acceptance-contact-sheet.cjs\`（一科一张拼图，格子印段号）、\`toolkit/bench/acceptance-probe-blackmap.cjs\`（从取景图取真正发黑的像素，再在机位已沉降的实时页面打射线，回答「这片黑里到底有什么」）。
- topDarkPct 口径：可见区（面板左缘之外）上方 40% 里 luma<10 的像素比例。阈值 25% 的来由是已验收化学在这一列是 0.3%，而「暗得有内容」（夜晚、细胞内）与「暗=背景缺位」必须分开判——后者要拿射线归因，不能靠指标本身。
- 归因链（本轮英语（当时那科还叫英文）与语文都靠这四件才没改错地方）：\`acceptance-probe-band.cjs\` 把每个网格的包围盒投影到屏幕，回答「这片区域谁在占屏」；\`acceptance-probe-lights.cjs\` 读**实时**灯光强度（构造参数常被 scene.js 每帧覆写，改上面那行是死参数）；\`acceptance-probe-bisect.cjs\` 逐个藏物体/换材质/改光照并复测同一指标，其中「三面分色」和「墙改无光照／墙换标准白」两刀才是定位成因的钥匙——射线说打到墙，把墙提亮 3 倍、雾后移 4 倍，指标纹丝不动。
- 夜景学科的密度不可比：边缘密度按构造只数「相邻灰阶差>18」，暗面上的起伏根本进不了统计。实测语文主光 ×3 让上部近黑 18.6%→3.8%，密度却只 9.5%→10.3%；加 4 艘点灯渔舟加第三道山脊，密度 8.6%→8.8%。所以夜景看近黑占比与目视，不看「占化学百分之几」。
`;
}
/* 真机移动端核验：数字来自 output/android/device-audit.json（adb 实测），
   没有这台设备时这段整体省略，不留占位符。 */
let deviceDoc = '';
const devPath = resolveData(path.join(SRC_REL, 'output', 'android', 'device-audit.json'), path.join(BENCH, 'android-device-audit.json'), path.join(DST, 'toolkit', 'bench', 'android-device-audit.json'));
if (fs.existsSync(devPath)) {
  const dv = JSON.parse(fs.readFileSync(devPath, 'utf8'));
  const devRows = dv.rows.map(r => `| ${r.学科} | ${r.归属 === 'ok' ? 'ok' : '**' + r.归属 + '**'} | ${r.页面标题 || '—'} | ${r.帧统计.总帧 ?? '—'} | ${r.帧统计.卡顿帧pct ?? '—'}% | ${r.帧统计.p50ms ?? '—'} / ${r.帧统计.p95ms ?? '—'} ms | ${(r.控制台错误 || []).length} |`).join('\n');
  deviceDoc = `## 真机移动端核验（adb 实测，非视口模拟）

设备 ${dv.设备}｜${dv.系统}｜${dv.屏幕}。页面由本机 HTTP 经 \`adb reverse\` 提供，服务端强制 \`no-store\`（本地静态服务不发 no-cache 时，改过的课件会显示旧版）。

| 学科 | 前台归属 | 页面身份（标题栏实测） | 合成帧数 | 卡顿帧 | p50/p95 | 控制台报错 |
|---|---|---|---|---|---|---|
${devRows}

- 通道口径：这台机器的浏览器**没有 DevTools socket**（\`/proc/net/unix\` 实测无 devtools 条目），所以拿不到 DOM。证据退化为三条：前台归属 + 标题栏文本（两个独立信号）、截图像素、\`dumpsys gfxinfo\` 帧统计；每条结论标记 \`${dv.契约}\`。
- 指纹闸双向证明：同页连拍差 ${dv.指纹闸.同页连拍}（要小）、异页差 ${dv.指纹闸.异页}（要大），两个方向都跑过。
- \`gfxinfo\` 是浏览器进程的合成管线耗时，含它自己的 UI，**不是页面 JS 帧时间**；页面帧时间仍以桌面同会话配对实测为准，这里只回答"真机上会不会卡"。
-   * 下面两列里的学科名与页面标题是**当次实测那一刻**的口径：英语那科当时还叫「英文」，
    表里保留原样是为了让证据对得上当时的构建，不代表台账的学科名没改。
- 未能在真机覆盖的项（点名，不含糊）：DOM 级横向溢出与有效字号（无 CDP 通道）——这两项只有 390×844 视口模拟证据；触控 orbit/双指缩放未做像素级回归。
- 环境事实：该浏览器会在页面下方注入"相关搜索"条与右侧活动图标，与课件页脚按钮共存，属宿主 UI，不是课件缺陷。
`;
  /* 真机帧间隔表：gfxinfo 的 Janky% 与分位数都不能当交付率（120Hz 判卡阈值≈8.3ms；
     Total frames 会超过面板上限；化学 112fps 配 p50 8ms 与政治 26fps 配 p50 6ms 同行自相矛盾）。
     台账改用页内 rAF 探针的帧间隔，覆盖几科写几科，不冒充全库都真机测过。 */
  const tablePath = resolveData(path.join(SRC_REL, 'output', 'android', 'device-frame-table.json'), path.join(BENCH, 'android-device-frame-table.json'), path.join(DST, 'toolkit', 'bench', 'android-device-frame-table.json'));
  if (fs.existsSync(tablePath)) {
    const ft = JSON.parse(fs.readFileSync(tablePath, 'utf8'));
    const names = Object.keys(ft.分科 || {});
    const ftRows = names.map(cn => {
      const v = ft.分科[cn];
      return `| ${cn} | ${v.帧间隔中位ms} | ${v.帧间隔p95ms} | ${v.JS加提交中位ms} | ${v.GPU收尾中位ms} | ${v.交付fps} | ${v.帧间隔中位ms <= 16.67 ? '达 60fps 档' : '**超 60fps 预算**'} | ${v.瓶颈} |`;
    }).join('\n');
    const over = names.filter(cn => ft.分科[cn].帧间隔中位ms > 16.67);
    deviceDoc += `### 真机帧间隔表（页内 rAF 探针，覆盖 ${names.length} 科）

${ft.口径}
${ft.判据}

| 学科 | 帧间隔中位 ms | 帧间隔 p95 ms | JS+提交 ms | GPU 收尾 ms | ≈交付 fps | 判定 | 瓶颈 |
|---|---|---|---|---|---|---|---|
${ftRows}

- 为什么换口径（三条实测）：120Hz 面板上 Janky% 阈值≈8.3ms，同一份生物重复实测在 1.6%–7.7% 之间跳；gfxinfo 的 Total frames 会超过面板上限（语文 133fps 而屏幕只有 120Hz）；它的 p50/p95 与交付率不同口径（化学 112fps 配 p50 8ms、政治 26fps 配 p50 6ms）。
- 协议要点：每科前冷启动浏览器（连跑十个页面会累积状态，同一份生物连跑 58fps、冷启动 77–80fps），并等 HUD 真出现在屏幕上才开测窗（只按秒数静置会把浏览器加载动画当成课件帧率，实测假读过 112fps）。
- 归因证据链：\`android-make-variants.cjs\` 生成单因子臂（先逐字节复现旧变体），\`android-verify-variants.cjs\` 在桌面证明注入生效，\`android-device-ab-matrix.cjs\` 跑 基线→变体→基线 配对，\`android-device-frame-probe.cjs\` 读变体的成本结构。政治七条臂（DPR、阴影、透明、混合、物理附加项、环境反射、静态矩阵）全不动，只留四分之一网格时帧间隔 38.7→15.4ms —— **瓶颈是逐对象 CPU 成本，不是 GPU 填充**，所以桌面集显与填充类指标都推不出手机结论。
- 超 60fps 预算的科：${over.length ? over.join('、') : '无'}。
- 未在本口径下覆盖的科：${ledger.length - names.length > 0 ? '其余 ' + (ledger.length - names.length) + ' 科（旧 jank 口径不可与本表横比）' : '无'}。
`;
  }
}
const visualDoc = `## 视觉验收结论（逐科）

判定人分两种：**用户**=你亲眼看后给的结论；**制作方自查**=我按化学参照逐帧看过并量化打分，
不等于你的验收。自查「通过」的学科若要计入交付认可，仍需你点头。

| 学科 | 结论 | 判定人 | 日期 | 判据 | 结论绑定的构建 | 备注 |
|---|---|---|---|---|---|---|
${visualRows}

已判 ${accepted.length + rejected.length}/${ledger.length}：通过 ${accepted.length}、打回 ${rejected.length}；待判 ${pending.length}（${pending.map(p => p.cn).join('、') || '无'}）。
判据是 \`output/acceptance/<科>/\` 的逐段取景（全景 + 每段 + 移动端），每张都做过 PNG 亮度黑帧校验；
自查时先看 \`output/acceptance/sheets/<科>.png\`（一科一张拼图，格子里印段号），可疑帧再回到单帧全分辨率复核。
`;

const chemName = (ledger.find(x => x.id === 'chemistry') || {}).file || 'courseware/化学.html';
const readme = `# Subject-Courseware-Studio — ${ledger.length} 份离线三维课件（高中学段）

${ledger.length} 份课件按「化学样板」的画质门槛与验证闸门重建/新建后的**完整交付物 + 生产线 + 证据 + 流程技能**。
文件名口径是 \`<学段>-<学科>-<课题>.html\`：同一门课可以有多份课件，各占自己一节课，
名字不再靠「高中化学」这种听着像整科的叫法。
每个课件是一个自包含 HTML：双击即开，无网络、无外部请求、无构建产物依赖。

## 目录

| 路径 | 内容 |
|---|---|
| \`courseware/\` | ${ledger.length} 个最终产物：${ledger.map(x => '`' + short(x.file) + '`').join('、')} |
| \`archive/first-batch-rejected/\` | 初版九件（已被打回的原版），性能 A/B 与前后对照的基线 |
| \`toolkit/base/\` | 共享底座：\`app.js\`、\`template.html\`、\`app.css\`、\`lesson-data.cjs\`、\`build.cjs\`、\`scene-*.js\` 与共享测试 |
| \`subjects/<id>/\` | 每科生产线：\`scene.js\`（化学为 \`plant.js\`/\`industrial.js\`/\`environment.js\`）+ 材质 kit + \`<id>.css\` + \`build.cjs\` + 结构测试 + \`verify.cjs\` + \`perf.cjs\` + 抓取脚本 + 精选证据 |
| \`skills/rebuilding-courseware-subjects/\` | 流程技能（SKILL.md、references、各科提示词） |
| \`docs/\` | 验收台账、生产流程、教学取舍与已知问题 |

## 状态（数据取自各科 evidence，非手填）

| 学科 | 课题 | 段数 | 体积 | sha256(12) | 结构测试 | 外部请求 | 控制台报错 | 原件哈希未改 | 帧时间（实况 / 冻结）新←旧 |
|---|---|---|---|---|---|---|---|---|---|
${rows}

- 结构测试：\`node --test subjects/<id>/<id>.test.cjs\`；化学以 \`sample/material/environment.test.cjs\` 三件为准（清单未单列计数）。
- 帧时间口径：${perfMethod}。「旧」为 \`archive/first-batch-rejected/\` 同科初版，与「新」在同一进程内逐轮交替测量。**绝对值不可跨会话比较**（同一文件在不同时段可差 30%），只有同会话配对差值有意义。
- 实测不比已验收参照（化学样板 ${refLive} ms 实况）更快或持平的学科见 \`docs/验收台账.md\`；${slowest}。九件重建产物都比第一轮成品重——第一轮**不是半成品**：课文内容、段落与交互都齐全，缺的是后处理链与几何/贴图密度，因画质未达标被要求重做。这层重量差就是「按化学样板质量重做」的既定代价。

## 视觉验收进度（数据取自各科清单结论，非手填）

已判 ${accepted.length + rejected.length}/${ledger.length}：通过 ${accepted.length}（${accepted.map(a => a.cn).join('、') || '无'}）、打回 ${rejected.length}（${rejected.map(r => r.cn).join('、') || '无'}）；待判 ${pending.length}：${pending.map(p => p.cn).join('、') || '无'}。
功能全绿不等于画面达标——初版九件正是因为
「只看断言与截图数量、画质不达标」被打回（\`docs/教学取舍与已知问题.md\` 记了原因）。
逐科弱点与逐科结论见 \`docs/验收台账.md\`。

## 跑起来

\`\`\`bash
# 演示：直接打开 ${chemName}（file:// 即可）

# 依赖（显式声明）：Node 24+；在 toolkit/base 安装运行时依赖
cd toolkit/base && npm install          # 安装 three / playwright / esbuild（本仓库不含 node_modules）
# 可选：浏览器验证/性能需要 Chromium
#   npx playwright install chromium

# 重建某一科（在本仓内；如科目脚本依赖源工作区布局，请显式设置变量）
#   $env:COURSEWARE_SRC = "<源工作区绝对路径>"   # 仅打包/部分实测链需要
cd subjects/physics && node build.cjs && node --test physics.test.cjs
# 功能验证/性能冒烟（需要已安装 playwright 浏览器；verify 需 file:// 可访问的产物路径）
node verify.cjs
node perf.cjs
\`\`\`

> 说明：部分历史科目脚本最初按源工作区布局编写；本仓已补充 \`toolkit/base/template.html\` 与依赖路径兜底。若某步仍缺源工作区数据或浏览器环境，脚本应报错并指出所缺变量/依赖，不得静默填空。

## 来源与完整证据

生产线源工作区：\`${SRC_REL}\`（本仓库由 \`output/pack-project.cjs\` + \`output/pack-docs.cjs\` 打包生成，可重跑）。
每科数百张迭代截图（vN-*、diag-*、probe-*）与 \`output/reference-analysis\`、\`output/verification\` 留在源工作区，
本仓库只保留每科关键证据（\`subjects/<id>/evidence/\`：final-overview / final-mobile / before-overview / 对照图 + 四份 JSON）。
`;

/* 后处理档位审计：构造声明（读 render-entry.js）× 实测比例（读 audit-post-chain 的 JSON）。
   缺陷不是「首帧≠resize 后」——共享 app 初始化时就会调一次 resize()，实测首帧已是缩放档；
   缺陷是「构造参数与实际生效不符」：代码里的分辨率是假注释，读源码的人（本轮＝我自己）
   会据此推出错误的性能结论。取不到实测档位的科目单列，不算通过。 */
const auditPath = resolveData(path.join(SRC_REL, 'output', 'post-chain-audit.json'), path.join(BENCH, 'post-chain-audit.json'), path.join(DST, 'toolkit', 'bench', 'post-chain-audit.json'));
const audit = auditPath && fs.existsSync(auditPath) ? JSON.parse(fs.readFileSync(auditPath, 'utf8')) : null;
/* 台账里的 cn 已含「高中」前缀，审计 JSON 记的是文件名——别再拼一次前缀（拼错过一次，
   结果是九科全被标成「未实测」，而「未实测」在本审计里是失败态，不是空值）。 */
const rowFor = l => audit && audit.rows.find(r => r.file === path.basename(l.file));
const ratioOf = (r, kind) => { const s = r && r.initPasses ? r.initPasses.find(x => x.startsWith(kind)) : null; const m = s && s.match(/比例([\d.]+)/); return m ? m[1] : '—'; };
const postAudit = ledger.map(l => {
  const f = path.join(DST, 'subjects', l.id, 'render-entry.js');
  const s = fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/\s+/g, ' ') : '';
  const aoArgs = (s.match(/new SSAOPass\([^)]*\)/) || [''])[0];
  const hasAo = !!aoArgs;
  const ctorFull = hasAo && /innerWidth\s*,\s*innerHeight/.test(aoArgs);
  const r = rowFor(l);
  const ao = ratioOf(r, 'SSAO'), bl = ratioOf(r, 'Bloom');
  const verdict = !s ? '无生产线源文件' : !r ? '未实测' : (r.inconsistent || []).length ? '实测不一致'
    : hasAo && ctorFull && ao !== '—' && +ao < .99 ? '构造≠实际' : '一致';
  return { cn: l.cn, ctor: hasAo ? (ctorFull ? '满分辨率' : '构造即缩放') : '无 AO', ao, bl, verdict };
});
const auditRows = postAudit.map(a => `| ${a.cn} | ${a.ctor} | ${a.ao} | ${a.bl} | ${a.verdict} |`).join('\n');
const affected = postAudit.filter(a => a.verdict === '构造≠实际').map(a => a.cn);
if (audit && postAudit.length && postAudit.every(a => a.verdict === '未实测'))
  throw new Error('审计 JSON 与台账学科名一个都没对上（这是接线错误，不是没测）：' + audit.rows.map(r => r.file).join(','));
const abbaFile = resolveData(path.join(SRC_REL, 'output', 'politics-rebuild', 'evidence', 'performance-post-abba.json'), path.join(DST, 'subjects', 'politics', 'evidence', 'performance-post-abba.json'));
const pairFile = resolveData(path.join(SRC_REL, 'output', 'politics-rebuild', 'evidence', 'performance-post-orig-scaled.json'), path.join(DST, 'subjects', 'politics', 'evidence', 'performance-post-orig-scaled.json'));
let pairNote = '（未取得同页切档实测）';
if (fs.existsSync(abbaFile)) {
  const aj = JSON.parse(fs.readFileSync(abbaFile, 'utf8'));
  const base = aj.baseline || 'full';
  const by = Object.fromEntries(aj.summary.map(x => [x.cfg, x]));
  pairNote = `同页切档（基线=${base}，即出厂件实际跑的档位）：${aj.summary.filter(x => x.cfg !== base).map(x => `${x.cfg} ${x.medianVsBasePct}%`).join('、')}，`
    + `亮度网格差 ${aj.summary.filter(x => x.cfg !== base).map(x => x.gridVsBase).join('/')}（同帧对照）。`
    + `结论：三个旋钮合并 ${by.all ? by.all.medianVsBasePct : '?'}%，属噪声级，因此只保留「构造即声明」这一处修正，`
    + `采样 12→8 与 bloom 1.0→0.5 已回退——不为看不见的收益动画面。`
    + `（此前对「从未运行过的满分辨率档」测得的 −10% 已作废。）`;
} else if (fs.existsSync(pairFile)) {
  pairNote = '（早期跨页面配对结果已作废：加载顺序能翻转符号，见 skills/…/SKILL.md「Performance numbers」）';
}
const postAuditDoc = `## 后处理档位审计（构造声明 × 实测比例）

| 学科 | SSAO 构造声明 | SSAO 实测比例 | Bloom 实测比例 | 判定 |
|---|---|---|---|---|
${auditRows}

- 机理：\`EffectComposer.setSize(w,h)\` 会对每个 pass 再调一次 \`pass.setSize(w,h)\`，构造时写的分辨率被覆写；而共享 app 在初始化阶段就调用 \`resize()\`，所以**首帧实际就是缩放档**——构造参数于是成了假注释。
- 判据来源：\`output/build/audit-post-chain.cjs\` 直接加载产物读取 \`composer.passes\` 的实际宽高（SSAO 取 \`width/height\`，Bloom 取 \`renderTargetsHorizontal[0]×2\`，因为那是 mip1）；读不到档位记「未实测」，不算通过。
- 构造与实际不符的学科：${affected.length ? affected.join('、') : '无'}。修法是把缩放系数同时写进构造与 \`resize()\`，让源码说真话；是否再降档属于画质决策，须逐科实测后单独批。
- 政治：${pairNote}
`;

const ledgerDoc = `# 验收台账

生成时间：${new Date().toISOString()}　数据来源：各科 \`evidence/review-manifest.json\` 与 \`functional-verification.json\`。

| 学科 | 产物 | 段数 | 结构测试 | 离线 | 外部请求 | 报错 | 原件哈希 | 帧时间 实况(新/旧) | 冻结(新/旧) |
|---|---|---|---|---|---|---|---|---|---|
${ledger.map(l => `| ${l.cn} | \`${short(l.file)}\` | ${reqNum(l, 'stages')} | ${reqNum(l, 'testsPass')}/${reqNum(l, 'testsTotal')} | ${l.offline || '—'} | ${reqNum(l, 'external')} | ${reqNum(l, 'errors')} | ${l.oldFiles ?? ''} | ${pairC(l.perfNew, l.perfOld)} ms | ${pairC(l.perfNewFrozen, l.perfOldFrozen)} ms |`).join('\n')}

口径：${perfMethod}。绝对值只在同一会话内可比。

## 每科签名元素（不复用化学装置）

${sigList || '（清单未记录）'}

## 实测 ≥ 已验收参照（化学 ${refLive} ms 实况）的学科

${slowList || '无'}

> 「比第一轮慢」是既定取舍：第一轮九件内容完整、交互齐全（0.70 MiB 级、10–26 段教学标签、有 buildScene），但没有后处理链、几何与贴图密度低，画质未达标被要求重做；重建版用程序化贴图与写实材质换回细节，代价就是上表的集显帧时间（本机 Intel UHD、1440×1080，没有移动端降级分支）。政治另有一处后处理分辨率不一致的缺陷已修，见下一节审计。

${postAuditDoc}

${densityDoc}
${deviceDoc}${visualDoc}
## 每科自报弱点（原文摘自 knownLimits）

${limitList}

## 视觉验收口径

已判 ${accepted.length + rejected.length}/${ledger.length}：通过 ${accepted.length}、打回 ${rejected.length}、待判 ${pending.length}${pending.length ? '（' + pending.map(p => p.cn).join('、') + '）' : ''}。
判定权在用户：需要逐科打开 \`courseware/\` 看画面，不接受以「测试通过 / 截图数量」替代观感判定；
制作方自查的「通过」在台账里单独标注判定人，不冒充用户认可。
`;

const sop = `# 生产流程（一科一遍）

技能正文在 \`skills/rebuilding-courseware-subjects/SKILL.md\`，这里是本仓库视角的操作摘要。

## 前置

- Node 24、Git Bash；\`toolkit/base\` 里 \`npm install\`（three r160 + playwright chromium）。
- 只读红线：\`archive/first-batch-rejected/\`（对应源工作区 \`交付/\`）与已验收样板不得改动；
  开工前校验 \`subjects/<id>/baseline.json\` 的 41 个原件哈希，收口时再校验一次。

## 闸门清单（14 道）

0. 冻结基线（哈希校验在第一次写入之前）
1. 课题 / 段落 / 控件 / 签名元素先出 2-3 个方案给人选
2. 内容先行：\`lesson-data.cjs\` 每段标题·正文·公式或原文·点评·教学说明·evaluate 指标
3. 三维场景重写：\`scene.js\` + 材质 kit，密度对标化学样板
4. 先定全部机位构图，再打磨局部（面板遮右约 490px、点段后等 ≥1.5s 再判图、移动端单独重排）
5. 画面异象禁止猜参数，按四件归因：\`acceptance-probe-band\`（包围盒投影，谁占这块屏）→ \`acceptance-probe-lights\`（实时灯值，构造参数常被每帧覆写）→ \`acceptance-probe-bisect\`（分色 / 换无光照 / 换纯白材质二分）→ \`acceptance-probe-blackmap\`（黑像素打射线）
6. 每次 build 后 grep 产物确认改动真进了文件
7. 结构测试 \`node --test <id>.test.cjs\`
8. 离线功能验证 \`node verify.cjs\`（file:// + offline，0 外部请求 0 报错）
9. 性能 A/B \`node perf.cjs\`（新 vs 初版，同机）
10. 删除调试后门后重跑 7-9
11. 证据 + \`review-manifest.json\`（由 \`manifest.cjs\` 派生，不手填；测试没绿就不生成）
12. 停下等视觉验收，不自动开下一科
13. 实测开工前检查：检测到外来 headless Chrome 就拒绝起跑，失败路径必须关浏览器（否则下一轮绝对值被污染近一倍）
14. 有真机时跑 \`android-device-audit.cjs\`：归属双信号 + 截图指纹双向闸 + gfxinfo；无 CDP 通道就按退路契约取证，并点名真机未覆盖项

## 每科入口文件

| 文件 | 作用 |
|---|---|
| \`build.cjs\` | esbuild 打包 + 共享 app 锚点补丁 → 单文件 HTML |
| \`scene.js\` / \`<id>-kit.js\` | 场景与材质/贴图/道具 |
| \`<id>.test.cjs\` | 结构测试（vm 内跑 scene.js） |
| \`verify.cjs\` | 离线功能验证（Playwright） |
| \`perf.cjs\` | 新旧帧时间 A/B |
| \`capture.cjs\` / \`capture-old.cjs\` | 新产物 / 初版截图 |
| \`manifest.cjs\` | 汇总 review-manifest.json |

## 重新打包 / 生成文档（显式声明源工作区）

\`\`\`bash
# 必须显式声明源工作区（本仓不内置源工作区内容）
$env:COURSEWARE_SRC = "<源工作区绝对路径>"
node "$env:COURSEWARE_SRC/output/finalize-repo.cjs"   # 打包 → 命名一致性 → 回写实测 → 文档 → 去本机路径 → 自检
\`\`\`

手工分步（排错时才用，仍需 COURSEWARE_SRC）：

\`\`\`bash
$env:COURSEWARE_SRC = "<源工作区绝对路径>"
node toolkit/pack/pack-project.cjs "."
node toolkit/pack/pack-docs.cjs
\`\`\`

缺少 \`COURSEWARE_SRC\` 或路径不存在时，脚本必须硬失败并报错，不得静默使用本机路径。
`;

const tradeoff = `# 教学取舍与已知问题

## 1. 初版九件被打回的原因（必须记住的教训）

摘自源工作区 \`output/verification/acceptance.json\`：

- 详细设备剪影与内部结构被换成重复的简化圆柱/托盘；
- 金属质感、表面磨损、光照对比、反射、远景环境不达参考质量；
- 场景构图、机位、面板排版与信息层级和参考差异明显；
- 故障演示没有真正复现参考的火光/黑烟/碎片；
- **截图数量与运行时断言既没证明动画保真，也没证明交付验收**；
- 文件体积与几何预算是自我设定，不是降低保真的理由。

## 2. 生物：CO₂=0 时不整体停摆

已定方案：光反应与碳反应拆成两个回路，中间放 ATP/NADPH 缓冲池。
CO₂=0 → 碳反应速率与糖输出为 0，但光子、水的光解、O₂ 继续，光反应速率随缓冲池积累
从 100% 逐步降到约 30% 低位，不瞬间归零；面板同时给 光反应速率 / 碳反应速率 / 糖输出。
理由：这是高考高频题型（停 CO₂ → C₃↓、C₅↑、ATP/NADPH↑；停光 → 反向）。

## 3. 地理：降水接回因果链（带滞后）

已定方案：引入大气水汽储量 S，\`dS/dt = E(太阳,湿度) − P\`，\`P = k·S·(0.5 + 风速/20)\`。
标定使默认参数下陆地降水仍为 45.5（默认画面与数字不变）；太阳=0 时蒸发先停、
降水在十几秒内衰减到 <5%，而不是立刻归零或一直不停。notes 口径为「准稳态 + 滞后」，
0.5 是非地形性背景降水。

## 4. 通用口径

- 三维场景是教学示意，不是实测/复原：粒子速度、流量、年份节点都为观察做了加速或取整；
- 人物为风格化重建，只在中小景别成立；
- 每科的简化都写进了课件自身的「教学说明」，不接受只在文档里说明。
`;

const gitignore = `# 新仓最小基线（脚手架 §15.7）；其余规则按 §3 / §9 追加
node_modules/
# 依赖锁应入库以保证可复现
# package-lock.json
*.log
serve.log
__pycache__/
.DS_Store
toolkit/base/browsers/
subjects/*/chrome-profile-open/
subjects/*/app.built.js

# 脚手架基线（治理 §2：AGENTS.md 与 local/ 一律不入库）
/local/
AGENTS.md
`;

dir(path.join(DST, 'docs'));
fs.writeFileSync(path.join(DST, 'README.md'), readme);
fs.writeFileSync(path.join(DST, 'docs', '验收台账.md'), ledgerDoc);
fs.writeFileSync(path.join(DST, 'docs', '生产流程.md'), sop);
fs.writeFileSync(path.join(DST, 'docs', '教学取舍与已知问题.md'), tradeoff);
fs.writeFileSync(path.join(DST, '.gitignore'), gitignore);
dir(path.join(DST, 'toolkit', 'pack'));
dir(path.join(DST, 'toolkit', 'bench'));
for (const f of ['pack-project.cjs', 'pack-docs.cjs', 'scrub-local-paths.cjs']) fs.copyFileSync(path.join(__dirname, f), path.join(DST, 'toolkit', 'pack', f));
/* 跨科测量工装与原始实测数据：台账里的帧时间必须能追溯到同一份 JSON，否则数字不可复核。 */
const missing = [];
for (const f of ['bench-nine-v2.cjs', 'apply-nine-perf.cjs', 'analyze-nine.cjs', 'scaffold-subject.cjs', 'scaffold-perf-template.txt', 'patch-scaffold-perf.cjs', 'app-patch-census.cjs', 'verify-repo.cjs', 'finalize-repo.cjs', 'refresh-manifest-sha.cjs', 'visual-parity-ctor.cjs', 'patch-ctor-scale.cjs', 'record-verdict.cjs', 'acceptance-shots.cjs', 'acceptance-sheet.cjs', 'visual-audit.cjs', 'layout-audit.cjs', 'probe-pixel.cjs', 'probe-transp.cjs', 'shot-pair.cjs', 'look-candidates.cjs', 'bench-pair-two.cjs', 'coverage-transp-ten.json', 'test-png-encode.cjs', 'probe-drawparts.cjs', 'politics-merge-parity.cjs', 'politics-merge-parity.json', 'politics-merge-control.json', 'carry-verdict.cjs', 'probe-scatter-fp.cjs', 'png-luma.cjs', 'performance-all-nine-fair.json', 'post-chain-audit.json', 'visual-parity-ctor.json', 'visual-parity-control.json', 'parity-bio-new.json', 'parity-bio-control.json', 'acceptance-shot-report.json', 'acceptance-visual-audit.json', 'acceptance-layout-audit.json', 'acceptance-contact-sheet.cjs', 'acceptance-probe-void.cjs', 'acceptance-probe-tex.cjs', 'acceptance-probe-blackmap.cjs', 'acceptance-probe-band.cjs', 'acceptance-probe-lights.cjs', 'acceptance-probe-bisect.cjs', 'refresh-protected.cjs', 'gallery-inline.cjs', 'png-encode.cjs', 'subjects.cjs', 'check-naming.cjs', 'check-legacy-paths.cjs', 'beep-diff.cjs', 'audio-probe.cjs', 'batch-audio-library.cjs', 'rebaseline-shared-app.cjs', 'audio-batch-batch-report.json', 'audio-batch-rebaseline-audit.json', 'name-migration.json', 'migrate-naming.cjs', 'repoint-guards.cjs', 'android-device-audit.cjs', 'android-serve-device.cjs', 'android-device-audit.json', 'android-device-ab-dpr.cjs', 'android-make-variants.cjs', 'android-verify-variants.cjs', 'android-device-ab-matrix.cjs', 'android-device-perf-final.cjs', 'android-device-frame-probe.cjs', 'android-frame-probe.json', 'android-device-perf-final.json', 'android-device-perf-table.cjs', 'android-frame-split-probe.cjs', 'android-frame-probe-lib.cjs', 'android-device-ready.cjs', 'android-device-frame-table.json', 'android-ab-matrix.json', 'android-ab-matrix-bisect.json', 'android-ab-matrix-diag.json', 'acceptance-probe-draw.cjs', 'acceptance-blackmap-english.json', 'acceptance-blackmap-chinese.json', 'acceptance-blackmap-math.json', 'acceptance-blackmap-biology.json', 'acceptance-blackmap-physics.json', 'acceptance-blackmap-chemistry.json']) {
  /* 工装脚本在 output/；实测 JSON 有的在会话根目录，取景与画面审计在 output/acceptance/ */
  const ACCEPT = { 'acceptance-shot-report.json': 'shot-report.json', 'acceptance-visual-audit.json': 'visual-audit.json', 'acceptance-layout-audit.json': 'layout-audit.json', 'acceptance-contact-sheet.cjs': 'contact-sheet.cjs', 'acceptance-probe-void.cjs': 'probe-void.cjs', 'acceptance-probe-tex.cjs': 'probe-tex.cjs', 'acceptance-probe-blackmap.cjs': 'probe-blackmap.cjs', 'acceptance-probe-band.cjs': 'probe-band.cjs', 'acceptance-probe-lights.cjs': 'probe-lights.cjs', 'acceptance-probe-bisect.cjs': 'probe-bisect.cjs', 'acceptance-probe-draw.cjs': 'probe-draw.cjs', 'acceptance-blackmap-english.json': 'blackmap-english.json', 'acceptance-blackmap-chinese.json': 'blackmap-chinese.json', 'acceptance-blackmap-math.json': 'blackmap-math.json', 'acceptance-blackmap-biology.json': 'blackmap-biology.json', 'acceptance-blackmap-physics.json': 'blackmap-physics.json', 'acceptance-blackmap-chemistry.json': 'blackmap-chemistry.json' };
  const ANDROID = { 'android-device-audit.cjs': 'device-audit.cjs', 'android-serve-device.cjs': 'serve-device.cjs', 'android-device-audit.json': 'device-audit.json', 'android-device-ab-dpr.cjs': 'device-ab-dpr.cjs', 'android-make-variants.cjs': 'make-variants.cjs', 'android-verify-variants.cjs': 'verify-variants.cjs', 'android-device-ab-matrix.cjs': 'device-ab-matrix.cjs', 'android-device-perf-final.cjs': 'device-perf-final.cjs', 'android-device-perf-table.cjs': 'device-perf-table.cjs', 'android-frame-split-probe.cjs': 'frame-split-probe.cjs', 'android-frame-probe-lib.cjs': 'frame-probe-lib.cjs', 'android-device-ready.cjs': 'device-ready.cjs', 'android-device-frame-table.json': 'device-frame-table.json', 'android-device-frame-probe.cjs': 'device-frame-probe.cjs', 'android-frame-probe.json': 'frame-probe.json', 'android-ab-politics.log': 'ab-politics.log', 'android-device-perf-final.json': 'device-perf-final.json', 'android-ab-matrix.json': 'ab-matrix.json', 'android-ab-matrix-bisect.json': 'ab-matrix-bisect.json', 'android-ab-matrix-diag.json': 'ab-matrix-diag.json' };
  /* 全库提示音加固批的两份落盘证据：批报告逐科记「字节差=仅 beep()」，
     护栏刷新审计记来路（HEAD 字节 + 三处补丁 == 工作区字节）。没有它们，台账里那批新 sha 就不可核。 */
  const BATCH = { 'audio-batch-batch-report.json': 'batch-report.json', 'audio-batch-rebaseline-audit.json': 'rebaseline-audit.json' };
  const from = ANDROID[f] ? path.join(__dirname, 'android', ANDROID[f])
    : ACCEPT[f] ? path.join(__dirname, 'acceptance', ACCEPT[f])
      : BATCH[f] ? path.join(__dirname, 'audio-batch', BATCH[f])
        : f === 'performance-all-nine-fair.json' ? path.join(__dirname, '..', f)
          : path.join(__dirname, f);
  if (!fs.existsSync(from)) missing.push(f + '  ← ' + from);
  else fs.copyFileSync(from, path.join(DST, 'toolkit', 'bench', f));
}
/* 清单是手工维护的，缺文件不能只打一行日志就过：
   上一轮 ANDROID 少映射一项，链条全绿但工装没入仓，台账引用的脚本在仓库里根本不存在。 */
if (missing.length) throw new Error('工装清单里有 ' + missing.length + ' 个文件不存在，拒绝出「数字不可追溯」的台账：\n  ' + missing.join('\n  '));
console.log('docs written: ' + ['README.md', 'docs/验收台账.md', 'docs/生产流程.md', 'docs/教学取舍与已知问题.md', '.gitignore', 'toolkit/pack/*'].join(', '));
