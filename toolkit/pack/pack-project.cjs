/* 把各科课件产物、工具代码、证据与技能打包成一个独立项目文件夹。可重复执行，只写入目标目录。学科清单就是下面的 SUBJECTS——它目前是唯一一份，其它工具各自复制了一份（已记为待办）。 */
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const SRC = '<源工作区>';
const DST = process.argv[2] || '.';
const REG = require('./subjects.cjs');
const { LIST: REGISTRY, ARTIFACT, ARTIFACT_NAME, ORIGINAL } = REG;
/* 学科清单唯一来源是 subjects.cjs；这里保持原来的三元组形状给下游用 */
const labelOf = s => s.subject + '·' + s.topic;
const SUBJECTS = REGISTRY.map(s => [s.id, labelOf(s), s.topic, s]);
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const size = f => fs.statSync(f).size;
const dir = p => fs.mkdirSync(p, { recursive: true });
const readJson = p => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return null; } };
const CODE_EXT = new Set(['.cjs', '.js', '.mjs', '.css', '.py', '.json', '.md']);
const SKIP_DIRS = new Set(['node_modules', 'browsers', 'chrome-profile-open', 'evidence', 'visualizations', '__pycache__', 'variants']);
const SKIP_FILES = new Set(['app.built.js', 'package-lock.json', 'serve.log', 'verify.out']);
const isCode = name => CODE_EXT.has(path.extname(name).toLowerCase()) && !SKIP_FILES.has(name);
const EV_PATTERN = /^(functional-verification|review-manifest|manifest|performance[-\w]*|acceptance|final-overview|verified-overview|before-overview|.*对照.*|contact-sheet.*|sheet[-\w]*)\.(json|png)$/i;
const EV_EXTRA = new Set(['final-mobile.png', 'verified-mobile.png', 'verdict-log.json']);
const notes = [], verdictLoss = [];

function copyTree(src, dst, allow) {
  let n = 0, bytes = 0;
  dir(dst);
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) { if (SKIP_DIRS.has(e.name)) continue; const r = copyTree(s, d, allow); n += r.n; bytes += r.bytes; continue; }
    if (!allow(e.name)) continue;
    fs.copyFileSync(s, d); n++; bytes += size(d);
  }
  return { n, bytes };
}
const pick = (o, keys) => { for (const k of keys) { const v = o && o[k]; if (v !== undefined && v !== null) return v; } return undefined; };
const ms = v => (v && typeof v.medianMs === 'number' ? v.medianMs : (typeof v === 'number' ? v : undefined));

function testCounts(merged) {
  for (const key of ['structural', 'structuralTests', 'tests']) {
    const t = merged[key];
    if (!t) continue;
    if (typeof t === 'string') { const m = t.match(/(\d+)\s*(?:tests?\s*)?pass/i); if (m) return { testsPass: m[1], testsTotal: m[1] }; continue; }
    if (typeof t !== 'object') continue;
    const c = t.counts || {};
    let pass = t.pass ?? t.passed ?? c.pass, total = t.total ?? c.tests;
    if (pass === undefined && Array.isArray(t.summary)) {
      const dig = s => { const m = (s || '').match(/\d+/); return m ? +m[0] : undefined; };
      pass = dig(t.summary.find(x => /pass/.test(x)));
      total = dig(t.summary.find(x => /tests/.test(x))) || total;
    }
    if (total === undefined && pass !== undefined && t.fail !== undefined) total = pass + t.fail;
    if (pass !== undefined || total !== undefined) return { testsPass: pass ?? '', testsTotal: total ?? '' };
  }
  return { testsPass: '', testsTotal: '' };
}

function summarize(merged, evidenceDir) {
  const f = pick(merged, ['functional', 'functionalVerification']) || {};
  let perf = pick(merged, ['performance', 'performanceA_B', 'performanceAB']) || {};
  if (!perf.new || !perf.old) {
    for (const n of (fs.existsSync(evidenceDir) ? fs.readdirSync(evidenceDir) : []).filter(x => /^performance/.test(x))) {
      const j = readJson(path.join(evidenceDir, n));
      if (j && j.new && j.old) { perf = j; break; }
    }
  }
  const pnew = perf.new || {}, pold = perf.old || {};
  const stagesField = pick(merged, ['stages', 'stageCount']) ?? pick(merged, ['lessonStages', 'teachingViews']) ?? f.stages;
  const errors = f.errors ?? f.consoleErrors ?? merged.errors;
  const sig = pick(merged, ['signatureElement', 'keyInstrument', 'signature']);
  const limits = merged.knownLimits ?? merged.remainingVisualDifferences ?? merged.notes;
  return {
    stages: Array.isArray(stagesField) ? stagesField.length : (stagesField ?? ''),
    ...testCounts(merged),
    offline: (f.offline ?? merged.offline) ? '是' : '',
    external: f.externalRequests ?? f.external ?? merged.externalRequests ?? '',
    errors: Array.isArray(errors) ? errors.length : (errors ?? ''),
    oldFiles: f.oldFilesUnchanged ?? merged.oldFilesUnchanged ?? (merged.hashGuard && merged.hashGuard.files) ?? (merged.baselineGuard && merged.baselineGuard.files) ?? (merged.originalsUnchanged && merged.originalsUnchanged.files) ?? '',
    perfNew: ms(pnew), perfOld: ms(pold),
    signature: typeof sig === 'string' ? sig : '',
    limits: Array.isArray(limits) ? limits : (limits ? [String(limits)] : []),
    visual: merged.visualAcceptance && typeof merged.visualAcceptance === 'object' ? merged.visualAcceptance : null,
  };
}

function build() {
  dir(path.join(DST, 'courseware'));
  dir(path.join(DST, 'archive', 'first-batch-rejected'));
  dir(path.join(DST, 'docs'));
  /* 1+2 最终产物与初版 */
  for (const ent of REGISTRY) {
    const s = path.join(SRC, ARTIFACT(ent));
    if (!fs.existsSync(s)) { notes.push('缺产物：' + s); continue; }
    const d = path.join(DST, 'courseware', ARTIFACT_NAME(ent));
    fs.copyFileSync(s, d);
    if (sha(s) !== sha(d)) throw new Error('产物 sha256 回读不一致：' + ARTIFACT_NAME(ent));
    const oldRel = ORIGINAL(ent);
    const old = oldRel ? path.join(SRC, oldRel) : null;
    if (old && fs.existsSync(old)) fs.copyFileSync(old, path.join(DST, 'archive', 'first-batch-rejected', path.basename(old)));
  }
  /* 3 共享底座 */
  copyTree(path.join(SRC, 'output', 'build'), path.join(DST, 'toolkit', 'base'), isCode);
  /* 4 每科管线 + 精选证据 */
  const ledger = [];
  for (const [id, cn, topic, ent] of SUBJECTS) {
    const srcDir = path.join(SRC, 'output', id + '-rebuild');
    if (!fs.existsSync(srcDir)) { notes.push('缺管线目录：' + srcDir); continue; }
    const dstDir = path.join(DST, 'subjects', id);
    copyTree(srcDir, dstDir, isCode);
    if (fs.existsSync(path.join(srcDir, 'evidence'))) {
      /* 覆盖前先验判定不会被抹掉：manifest 生成器每次从零构造，会把 record-verdict 写进去的
         visualAcceptance/status 一起清掉（本轮生物就中了）。这里不静默搬运旧判定——
         判定绑的是构建 sha，产物变了就必须显式重录；但静默丢失一定要拦下来。 */
      const srcMan = readJson(path.join(srcDir, 'evidence', 'review-manifest.json')) || {};
      const dstMan = readJson(path.join(dstDir, 'evidence', 'review-manifest.json')) || {};
      /* 判定必须是对象才算「有」：新学科清单里的 'pending-user-review' 是字符串占位，
         按真假判断会放过一条没有判定的证据，台账那一科就成了「未验收却已入库」。 */
      const vOf = m => (m.visualAcceptance && typeof m.visualAcceptance === 'object') ? m.visualAcceptance : null;
      if (vOf(dstMan) && !vOf(srcMan)) {
        const d = vOf(dstMan);
        verdictLoss.push(`${cn}：仓库里有判定（${d.verdict}/${d.by}，绑 ${String(d.artifactSha).slice(0, 12)}），工作区这份没有——先跑 carry-verdict.cjs，产物变了就重跑 record-verdict`);
      } else {
        copyTree(path.join(srcDir, 'evidence'), path.join(dstDir, 'evidence'), n => EV_PATTERN.test(n) || EV_EXTRA.has(n));
      }
    }
    const merged = Object.assign({}, readJson(path.join(srcDir, 'evidence', 'functional-verification.json')), readJson(path.join(srcDir, 'evidence', 'review-manifest.json')));
    const deliverable = path.join(DST, 'courseware', ARTIFACT_NAME(ent));
    ledger.push(Object.assign({ id, cn, topic, subject: ent.subject, level: ent.level, artifact: ARTIFACT(ent), file: 'courseware/' + ARTIFACT_NAME(ent), bytes: size(deliverable), sha256: sha(deliverable) }, summarize(merged, path.join(srcDir, 'evidence'))));
  }
  /* 5 技能 */
  copyTree('<本机路径已省略>', path.join(DST, 'skills', 'rebuilding-courseware-subjects'), () => true);
  dir(path.join(DST, 'docs'));
  fs.writeFileSync(path.join(DST, 'docs', 'ledger.json'), JSON.stringify(ledger, null, 2));
  return ledger;
}
module.exports = { build, sha, size, DST, SRC, SUBJECTS };
if (require.main === module) {
  const ledger = build();
  console.log(JSON.stringify(ledger.map(l => ({ s: l.cn, kb: Math.round(l.bytes / 1024), sha: l.sha256.slice(0, 10), stages: l.stages, tests: l.testsPass + '/' + l.testsTotal, ext: l.external, err: l.errors, old: l.oldFiles, perf: l.perfNew + 'ms←' + l.perfOld + 'ms' })), null, 1));
  if (notes.length) console.log('NOTES: ' + notes.join(' | '));
  /* 判定丢失不是「提醒」级别：台账与图集都从 review-manifest 读验收状态，
     静默少一科的结果是那一科看起来像没验收过，或更糟——被上一份旧判定顶着看起来像过了。 */
  if (verdictLoss.length) { console.error('拒绝打包（判定会被抹掉）：\n  ' + verdictLoss.join('\n  ')); process.exitCode = 1; }
}
