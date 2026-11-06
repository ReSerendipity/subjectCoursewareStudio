/* 全库提示音加固批：共享 app.js 的 beep() 改了（45ms/正弦/.045 → 90ms/三角/.12），11 份产物都要重建。
   每科四道闸，顺序不能换：
     ① 字节差闸门——新旧产物只允许在 beep() 函数体内不同，其余一个字节都不许变。
        这是这批的核心闸：源文件自上次构建后若漂移过，重建会把无关改动一起带进交付物，
        而「看起来只是改了音量」是最容易蒙过去的事故形态。
     ② 结构契约（该科全部 *.test.cjs）
     ③ 功能契约（verify.cjs）
     ④ 该科 perf.cjs + 清单重生成（证据跟着构建指纹走，不能留旧 sha）
   失败处理：该科产物还原成备份，其余科继续跑完，报告逐科落盘（中断也不丢现场）。
   用法：node batch-audio-library.cjs [--from <id>] [--only id,id] */
const fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process'),
  crypto = require('node:crypto'), net = require('node:net');
const REG = require('./subjects.cjs');
const ROOT = path.resolve(__dirname, '..');
const BK = path.join(__dirname, 'audio-batch', 'backup');
const RP = path.join(__dirname, 'audio-batch', 'batch-report.json');
fs.mkdirSync(BK, { recursive: true });
const sha = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
/* stdout 与 stderr 分开留：拼在一起再截断，会把真正的失败原因挤出窗口（GOTCHAS 56） */
const run = (args, cwd) => {
  try { return { code: 0, so: cp.execFileSync('node', args, { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }), se: '' }; }
  catch (e) { return { code: e.status == null ? 1 : e.status, signal: e.signal || null, so: String(e.stdout || ''), se: String(e.stderr || '') }; }
};
const why = r => {
  const tail = (s, n) => (s.length > n ? '…' + s.slice(-n) : s);
  return '退出码 ' + r.code + (r.signal ? '（信号 ' + r.signal + '）' : '') +
    '\n— stdout 尾 —\n' + tail(r.so.trim(), 300) + '\n— stderr —\n' + (r.se.trim() || '（空）');
};
const { compare: beepCompare } = require('./beep-diff.cjs');
/* 解析子进程输出的最后一份 JSON：老科是单行，math 是 pretty 多行（GOTCHAS 58） */
function lastJson(out) {
  const s = String(out).trim();
  try { const j = JSON.parse(s); if (j && typeof j === 'object') return j; } catch { }
  const e = s.lastIndexOf('}');
  if (e < 0) return null;
  let d = 0, st = -1;
  for (let i = e; i >= 0; i--) { if (s[i] === '}') d++; else if (s[i] === '{') { d--; if (d === 0) { st = i; break; } } }
  if (st < 0) return null;
  try { return JSON.parse(s.slice(st, e + 1)); } catch { return null; }
}
const portOpen = port => new Promise(res => {
  const sk = net.connect(port, '127.0.0.1');
  sk.setTimeout(400);
  sk.once('connect', () => { sk.destroy(); res(true); });
  sk.once('error', () => res(false)); sk.once('timeout', () => { sk.destroy(); res(false); });
});
const waitPort = async (port, tries) => { for (let i = 0; i < tries; i++) { if (await portOpen(port)) return true; await new Promise(r => setTimeout(r, 300)); } return false; };
const args = process.argv.slice(2);
const flag = k => { const i = args.indexOf('--' + k); return i < 0 ? null : args[i + 1]; };
const FROM = flag('from'), ONLY = (flag('only') || '').split(',').filter(Boolean);
const rows = fs.existsSync(RP) ? JSON.parse(fs.readFileSync(RP, 'utf8')) : [];
const done = new Set(rows.filter(r => r.状态 === '通过').map(r => r.id));
let ran = 0, FROM_DONE = false;
const upsert = row => { const i = rows.findIndex(x => x.id === row.id); if (i < 0) rows.push(row); else rows[i] = row; fs.writeFileSync(RP, JSON.stringify(rows, null, 2) + '\n'); };
async function main() {
for (const ent of REG.LIST) {
  if (ONLY.length && !ONLY.includes(ent.id)) continue;
  if (FROM) { if (ent.id !== FROM) continue; FROM_DONE = true; }
  if (done.has(ent.id) && !ONLY.length && !FROM) { console.log('– ' + ent.id + ' 已过闸（报告里已有），跳过'); continue; }
  const dir = path.join(__dirname, ent.id + '-rebuild');
  const art = path.join(ROOT, REG.ARTIFACT(ent));
  const bak = path.join(BK, REG.ARTIFACT_NAME(ent));
  if (!fs.existsSync(bak)) fs.copyFileSync(art, bak);

  const fail = (step, detail) => {
    console.error('★ ' + ent.id + ' 在「' + step + '」不过，已还原产物\n' + detail);
    fs.copyFileSync(bak, art);
    upsert({ id: ent.id, 科: REG.label(ent), 状态: '还原', 卡在哪: step, 详情: String(detail).slice(0, 1200) });
  };
  const b = run([path.join(dir, 'build.cjs')], dir);
  if (b.code !== 0) { fail('构建', why(b)); continue; }
  const cmp = beepCompare(bak, art);
  if (!(cmp.same || cmp.onlyAudioDiffers)) {
    fail('字节差闸门', cmp.reason ? cmp.reason : ('除 beep() 外首个差异在第 ' + cmp.at + ' 字节：旧 …' + cmp.ctxA + ' 新 …' + cmp.ctxB));
    continue;
  }
  let bad = null, tp = 0, tf = 0, tnames = [];
  for (const t of fs.readdirSync(dir).filter(f => /\.test\.cjs$/.test(f))) {
    const r = run(['--test', t], dir), all = r.so + r.se;
    const p = +(all.match(/^ℹ pass (\d+)/m) || [])[1] || 0, f = +(all.match(/^ℹ fail (\d+)/m) || [])[1] || 0;
    tp += p; tf += f; tnames.push(t.replace('.test.cjs', '') + ' ' + p + '/' + (p + f));
    if (f || r.code !== 0) { bad = t + ' ' + why(r); break; }
  }
  if (bad) { fail('结构契约', bad); continue; }
  const v = run(['verify.cjs'], dir);
  const vm = v.code === 0 ? lastJson(v.so) : null;
  if (v.code !== 0 || !vm) { fail('功能契约', why(v)); continue; }
  const fsum = vm.functionalContract || ('errors=' + (Array.isArray(vm.errors) ? vm.errors.length : (vm.errors ?? '?')) +
    ' ext=' + (vm.external ?? vm.externalRequests ?? '?') + ' 只读原件 ' + (vm.oldFilesUnchanged ?? vm.baselineUnchanged ?? '?') + ' 条哈希未变');
  /* 该科 perf 若走本地预览服务器（只有英文这样），批处理自己把它带起来再收掉 */
  const perfSrc = fs.readFileSync(path.join(dir, 'perf.cjs'), 'utf8');
  const pm = perfSrc.match(/127\.0\.0\.1:(\d+)/);
  let srv = null;
  if (pm) {
    const port = +pm[1], sp = path.join(dir, 'serve.cjs');
    if (!fs.existsSync(sp)) { fail('性能门', 'perf 要 127.0.0.1:' + port + ' 但该科没有 serve.cjs'); continue; }
    if (!(await portOpen(port))) {
      srv = cp.spawn('node', [sp], { cwd: dir, stdio: ['ignore', 'ignore', 'ignore'] });
      if (!(await waitPort(port, 40))) { if (srv) srv.kill(); fail('性能门', 'serve.cjs 起了但端口 ' + port + ' 没开'); continue; }
    }
  }
  const pf = run(['perf.cjs'], dir);
  if (srv) srv.kill();
  if (pf.code !== 0) { fail('性能门', why(pf)); continue; }
  const mf = ['manifest.cjs', 'review-manifest.cjs', 'finalize-manifest.cjs'].find(f => fs.existsSync(path.join(dir, f)));
  let mnote = '无清单工具';
  if (mf) {
    const mr = run([mf], dir);
    if (mr.code !== 0) { fail('清单重生成', why(mr)); continue; }
    mnote = mf;
  } else {
    /* 化学样板的 review-manifest.json 是早期手写的，没有生成器。只把它的 sha256/bytes 换成新产物实测值，
       并写明这批改动的性质与「视觉判定不重录」的理由——不假装是工具产出的。 */
    const mp = path.join(dir, 'evidence', 'review-manifest.json');
    const j = JSON.parse(fs.readFileSync(mp, 'utf8'));
    j.sha256 = sha(art); j.bytes = fs.statSync(art).size;
    j.revisionNote = '2026-11-06 全库提示音加固（共享 app.js 的 beep()：45ms 正弦 .045 → 90ms 三角 .12）后重建；' +
      '字节差闸门证明除 beep() 函数体外产物一个字节未变，画面与交互不变，故不重新请求视觉验收；' +
      '本文件的 sha256/bytes 由 output/batch-audio-library.cjs 现算写入（该科没有清单生成器）。';
    fs.writeFileSync(mp, JSON.stringify(j, null, 2) + '\n');
    mnote = '手写清单按实测刷新 sha/bytes';
  }
  upsert({
    id: ent.id, 科: REG.label(ent), 状态: '通过', 旧sha: sha(bak).slice(0, 12), 新sha: sha(art).slice(0, 12),
    字节差: '仅 beep()', 结构: tnames.join(' + '), 功能: fsum, 音效: vm.audio ? vm.audio.osc + ' 次' : '未断言(旧模板)',
    性能: ((pf.so + pf.se).match(/新构建中位帧时间 [0-9.]+ms|median[^"]{0,24}/) || ['未打印'])[0], 清单: mnote });
  ran++;
  console.log('✓ ' + REG.label(ent) + '  ' + sha(art).slice(0, 12) + '  功能 ' + fsum + '  结构 ' + tp + '/' + (tp + tf));
}
if (FROM && !FROM_DONE) throw new Error('--from ' + FROM + ' 不在注册表里');
console.log('\n=== 本轮跑了 ' + ran + ' 科；报告累计 ' + rows.length + ' 行 → audio-batch/batch-report.json ===');
const order = REG.ids();
rows.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
for (const r of rows) console.log([r.状态, r.科, r.新sha || '—', r.结构 || r.卡在哪 || '', r.功能 || ''].join(' | '));
const 还原 = rows.filter(r => r.状态 !== '通过');
console.log('\n结论：' + rows.length + '/' + order.length + ' 科在报告里' +
  (还原.length ? '；未过 ' + 还原.length + ' 科 → ' + 还原.map(r => r.科 + '(' + r.卡在哪 + ')').join('、') : '；已登记的科全部通过'));
if (还原.length || rows.length !== order.length) process.exitCode = 1;
}
main().catch(e => { console.error('批次异常终止：' + (e.message || e)); process.exit(1); });
