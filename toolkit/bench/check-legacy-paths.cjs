/* 老文件名形状的 lint：命名迁移后，交付物是 课件/<学段>-<学科>-<课题>.html，
   取径只能由 subjects.cjs 派生。但同类漏网已经出现三次（acceptance-sheet 拼 高中<中文名>.html、
   device-frame-probe v1 拼 高中<学科>.html、pack-docs 真机表写死 10 科），
   每次都靠"某个工具跑到第 10、11 科才炸"才发现——所以把判据写成闸，而不是靠记住。
   判据只针对交付物路径；交付/ 与 化学样板/ 的只读原件本来就叫旧名，必须放行（带理由登记）。
   用法：node check-legacy-paths.cjs [--print-all] */
const fs = require('node:fs'), path = require('node:path');
const ROOT = __dirname;
const SKIP_DIRS = new Set(['node_modules', 'variant-root', 'naming-migration-kit', 'audio-batch', 'acceptance', 'evidence', 'android-variants']);
const FILES = [];
(function walk(d) {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (f === 'check-legacy-paths.cjs') continue;
    const st = fs.statSync(p);
    if (st.isDirectory()) { if (!SKIP_DIRS.has(f)) walk(p); }
    else if (/\.(cjs|js)$/.test(f)) FILES.push(p);
  }
})(ROOT);

const PATTERNS = [
  { id: 'P1', re: /课件\/高中(?!-)/, why: '交付物路径写成 课件/高中<学科>.html（迁移前形状）' },
  { id: 'P2', re: /courseware\/高中(?!-)/, why: '仓库交付路径写成 courseware/高中<学科>.html' },
  { id: 'P3', re: /高中\$\{[^}]*\}\.html/, why: '用模板字符串拼 高中<变量>.html' },
  { id: 'P4', re: /['"`]高中['"`]\s*\+\s*[A-Za-z_$]/, why: '用字符串相加拼 高中<变量>.html' },
];
/* 放行清单：每条都要写清"为什么这是对的"，没有理由的放行等于把闸拆了 */
const ALLOW = [
  { file: 'subjects.cjs', id: 'P4', reason: 'ORIGINAL() 按原名索引 交付/ 下的被否初版——那是只读参照，本来就不参与改名' },
  { file: 'subjects.cjs', id: 'P1', reason: '注释里描述老名，不构造路径' },
  { file: 'check-naming.cjs', id: 'P1', reason: '它负责检出 课件/ 目录，样例串出现在报错文案里' },
  { file: 'migrate-naming.cjs', id: 'ALL', reason: '迁移器本体：它的职责就是按旧形状（<学科>样板/高中<学科>.html）找到旧文件再改名' },
  { file: 'repoint-tools.cjs', id: 'P3', reason: '迁移器按旧形状找待改的代码' },
  { file: 'repoint-tools.cjs', id: 'P4', reason: '同上' },
  { file: 'repoint-split-forms.cjs', id: 'P3', reason: '迁移器按旧形状找待改的代码' },
  { file: 'rewrite-literal-paths.cjs', id: 'P1', reason: '迁移器按旧形状改写' },
  { file: 'rewrite-artifact-paths.cjs', id: 'P1', reason: '迁移器按旧形状改写' },
  { file: 'repo-rename-courseware.cjs', id: 'P1', reason: '仓库改名脚本按旧名定位待改文件' },
  { file: 'repoint-guards.cjs', id: 'P1', reason: '护栏搬运器要认旧键' },
  { file: 'rollback-naming.cjs', id: 'P1', reason: '回滚器按旧名还原' },
];
/* 已知未迁移，点名而不是放过：这些是真机变体/归因工装，仍按 高中<学科>.html 构造 URL 与文件名。
   与 ALLOW 的区别——ALLOW 是"这样写是对的"（只读原件本来就叫旧名），PENDING 是"这里确实错了，本轮没修"。
   没修的理由写清楚：它们要配 variant-root 里的单因子变体文件与手机才能验，
   本轮没有可验对象（变体是政治/生物那批遗留件），盲改等于交付一段没跑过的代码。
   清单只减不增；新写出的老名形状一律判失败。 */
const PENDING = [
  { file: 'android/device-ab-dpr.cjs', reason: 'DPR 单因子臂对照，依赖已不存在的 高中政治-dpr1.html 变体' },
  { file: 'android/device-ab-matrix.cjs', reason: '七臂归因矩阵，同上；屏幕文本判据也按旧 HUD 名匹配' },
  { file: 'android/device-audit.cjs', reason: 'gfxinfo 时代的老审计，已被 device-perf-table.cjs 取代' },
  { file: 'android/device-perf-final.cjs', reason: '十科收口轮的一次性脚本，历史证据不再重跑' },
  { file: 'android/frame-split-probe.cjs', reason: '拆分注入实验探针，实验已完成，变体文件仍在 variant-root' },
  { file: 'android/make-variants.cjs', reason: '变体生成器，按旧名取仓库产物；重跑归因实验前必须先注册表化' },
  { file: 'android/verify-variants.cjs', reason: '变体桌面校验，同上' },
  { file: 'politics-merge-parity.cjs', reason: '政治静态几何合并的一次性对照，指向的旧路径已不存在' },
  { file: 'update-changelog.cjs', reason: 'CHANGELOG 正文引用历史文件名，属叙述不是取径' },
];
const pendingHit = rel => PENDING.find(p => rel === p.file || rel.endsWith('/' + p.file));
const hits = [];
for (const f of FILES) {
  const rel = path.relative(ROOT, f).split(path.sep).join('/');
  const lines = fs.readFileSync(f, 'utf8').split(/\r?\n/);
  lines.forEach((line, i) => {
    for (const p of PATTERNS) {
      if (!p.re.test(line)) continue;
      /* 同一行提到 交付/ 或 化学样板/ 的是只读原件取径，形状旧是对的 */
      if (/交付|化学样板|SAMPLE_BAR|ORIGINAL/.test(line)) continue;
      /* '高中' + 学科 + ' · ' 拼的是页内 HUD 标题而不是文件名：标题口径本来就是「高中化学」这种连写 */
      if (/'\s*·\s*'|\s·\s/.test(line) && !/\.html/.test(line)) continue;
      const a = ALLOW.find(x => rel.split('/').pop() === x.file || rel === x.file || rel.endsWith(x.file));
      if (a && (a.id === p.id || a.id === 'ALL')) { (global.AlwaysAllow = global.AlwaysAllow || []).push({ rel, line: i + 1, id: p.id, reason: a.reason }); continue; }
      const pd = pendingHit(rel);
      if (pd) { (global.Pending = global.Pending || new Set()).add(rel); continue; }
      hits.push({ 文件: rel, 行: i + 1, 形状: p.id, 说明: p.why, 正文: line.trim().slice(0, 150), 有放行: a ? '放行登记的是另一形状' : '无' });
    }
  });
}
const pendingSeen = global.Pending || new Set();
console.log(`扫描 ${FILES.length} 个工装文件：老名形状命中 ${hits.length} 处` +
  (global.AlwaysAllow ? `；按登记放行 ${global.AlwaysAllow.length} 处` : '') +
  `；已点名未迁移 ${pendingSeen.size}/${PENDING.length} 支`);
for (const h of hits) console.log(`  - ${h.文件}:${h.行} [${h.形状}] ${h.说明}\n      ${h.正文}`);
for (const p of PENDING) if (!pendingSeen.has(p.file)) console.log(`  ℹ PENDING 里「${p.file}」这轮没再出现老名形状——大概已修，请把这条从清单摘掉`);
if (process.argv.includes('--print-all') && global.AlwaysAllow) for (const a of global.AlwaysAllow) console.log(`  ℹ 放行 ${a.rel}:${a.line} [${a.id}] ${a.reason}`);
if (hits.length) { console.log('★ 这些位置在构造迁移前的交付物文件名：新学科（第 10、11 科）走到这里会静默找不到文件或当成 0 命中。改成 subjects.cjs 的 ARTIFACT/ARTIFACT_NAME，或把确属只读原件的取径登记进 ALLOW。'); process.exitCode = 1; }
