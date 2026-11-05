/* 真机十科帧间隔表（台账里的真机性能表就是它出的）。
   为什么换掉 gfxinfo 口径，三条都是本轮实测：
   · Janky% 在 120Hz 面板上判卡阈值≈8.3ms，稳定 12ms/帧也算卡顿帧，同一份产物能从 1.6% 跳到 7.7%；
   · Total frames rendered 是应用侧计数，会超过面板上限（语文实测 133fps，而屏幕只有 120Hz），不是交付率；
   · 它的 p50/p95 与交付率不同口径（化学 112fps 配 p50 8ms、政治 26fps 配 p50 6ms，同一行自相矛盾）。
   协议：每科前冷启动浏览器（连跑十个页面会累积状态，同一份生物连跑 58fps、冷启动 77–80fps）
   → 等 HUD 真出现在屏幕上（device-ready.cjs；静置秒数不够，会把浏览器加载动画当成课件帧率，
     实测假读过「化学 112fps」）→ 注入探针取 200 帧 → logcat 回读。
   用法：node device-perf-table.cjs [科目csv=十科] [采样帧=200]；RESUME=1 跳过已测科。 */
const cp = require('node:child_process'), fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const ADB = process.env.ADB_BIN || path.join(os.homedir(), 'AppData', 'Local', 'Android', 'Sdk', 'platform-tools', 'adb.exe');
const SERIAL = process.env.ANDROID_SERIAL || 'dc57ebe3';
const sh = a => cp.execFileSync(ADB, ['-s', SERIAL].concat(a), { encoding: 'utf8', maxBuffer: 1 << 26, env: Object.assign({}, process.env, { MSYS2_ARG_CONV_EXCL: '*' }) });
const sleep = ms => new Promise(r => setTimeout(r, ms));
/* 就绪判定已移入页内探针（见 frame-probe-lib.cjs 的注释），device-ready 仍供 gfxinfo 类脚本使用 */
const { PROBE_JS, parseLine, BUDGET_MS } = require('./frame-probe-lib.cjs');
const PKG = 'com.heytap.browser', CMP = PKG + '/com.android.browser.RealBrowserActivity';
const REPO = process.env.COURSEWARE_REPO || '.';
const VARDIR = path.join(__dirname, 'variant-root', 'courseware');
const OUT = path.join(__dirname, 'device-frame-table.json');
const REG = require('../subjects.cjs');
const LIST = REG.LIST.map(s => REG.label(s));
const subs = process.argv[2] ? process.argv[2].split(',') : LIST;
const N = +(process.argv[3] || 200);

function aggregate(rows) {
  const bySubject = {};
  for (const cn of [...new Set(rows.map(r => r.学科))]) {
    const mine = rows.filter(r => r.学科 === cn);
    const med = k => +mine.map(r => r[k]).sort((a, b) => a - b)[mine.length >> 1].toFixed(1);
    bySubject[cn] = {
      帧间隔中位ms: med('间隔中位ms'), 帧间隔p95ms: med('间隔p95ms'),
      JS加提交中位ms: med('JS加提交中位ms'), GPU收尾中位ms: med('GPU收尾中位ms'),
      交付fps: med('fps'), 轮数: mine.length,
      超60fps预算轮: mine.filter(r => r.间隔中位ms > BUDGET_MS).length,
      瓶颈: med('GPU收尾中位ms') <= 0.5 ? '主线程（JS+绘制提交）' : 'GPU 收尾',
    };
  }
  return {
    说明: '页内 performance.now 计时：JS加提交=rAF 回调耗时（含 WebGL 命令提交），GPU收尾=回调后 gl.finish() 等待，帧间隔=相邻回调起点。探针每帧同步一次，绝对值略保守，用于读结构与相对差异。',
    口径: `每科前冷启动浏览器 → 页内等 dataset.ready（探针自报建场耗时）→ 取 ${N} 帧 → logcat 回读`,
    判据: '帧间隔中位 ≤ 16.67ms 记为达 60fps 档；GPU收尾≈0 说明瓶颈在主线程而不是 GPU 填充',
    设备: sh(['shell', 'getprop', 'ro.product.model']).trim(), rows, 分科: bySubject,
  };
}

async function once(cn) {
  const src = path.join(REPO, 'courseware', REG.ARTIFACT_NAME(cn));
  if (!fs.existsSync(src)) throw new Error(cn + '：仓库无产物');
  const base = fs.readFileSync(src, 'utf8');
  const text = base.replace('</body>', PROBE_JS(cn, N) + '</body>');
  if (text === base) throw new Error(cn + '：探针没注入（找不到 </body>）');
  const fname = REG.ARTIFACT_NAME(cn).replace(/\.html$/, '-probe.html');
  fs.writeFileSync(path.join(VARDIR, fname), text);
  sh(['shell', 'logcat', '-c']);
  sh(['shell', 'input', 'keyevent', 'KEYCODE_WAKEUP']);
  await sleep(1200);
  sh(['shell', 'am', 'force-stop', PKG]);
  await sleep(2500);
  /* 时间戳查询：浏览器会复用同名 URL 的既有标签页，复用到旧探针页时那个标签还在后台打日志 */
  sh(['shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', `http://localhost:8779/${encodeURIComponent(fname)}?t=${Date.now()}`, '-n', CMP]);
  /* 就绪由页内探针自己声明（等 dataset.ready 才装探针），不再用 uiautomator：
     动画页永远不空闲，dump 报 could not get idle state，生物上 60s 全失败，
     而「静置 N 秒」会把浏览器加载动画当成课件帧率（假读过 112fps）。 */
  await sleep(4000);
  const focus = (sh(['shell', 'dumpsys', 'window']).match(/mCurrentFocus=Window\{\S+\s+\S+\s+([^\s/]+)/) || [])[1];
  if (focus !== PKG) throw new Error(`${cn}：前台不是浏览器（${focus}）`);
  let parsed = null, buildMs = null, waited = 0;
  while (!parsed && waited < 150000) {
    const lines = (sh(['shell', 'logcat', '-d', '-v', 'brief']) || '').split('\n').filter(l => l.includes('FRAMEPROBE ' + cn + ' '));
    const ready = lines.map(l => l.match(/就绪=1 建场耗时=(\d+)ms/)).filter(Boolean).pop();
    if (ready) buildMs = +ready[1];
    if (lines.some(l => l.includes('就绪=0'))) throw new Error(`${cn}：页内 60s 没等到 dataset.ready，课件没建好场景`);
    const stats = lines.filter(l => l.includes('间隔中位=')).pop();
    parsed = stats ? parseLine(stats, cn) : null;
    if (!parsed) { await sleep(3000); waited += 3000; }
  }
  if (!parsed) throw new Error(`${cn}：150s 内没读到探针统计行`);
  const r = { 学科: cn, 就绪方式: '页内 dataset.ready', 建场耗时s: buildMs != null ? +(buildMs / 1000).toFixed(1) : null, ...parsed };
  console.log(`${cn.padEnd(6)}｜间隔 ${String(r.间隔中位ms).padStart(5)}ms（p95 ${String(r.间隔p95ms).padStart(5)}）≈${String(r.fps).padStart(5)}fps｜JS+提交 ${String(r.JS加提交中位ms).padStart(5)}｜GPU ${String(r.GPU收尾中位ms).padStart(4)}｜建场 ${String(r.建场耗时s).padStart(4)}s｜${r.间隔中位ms <= BUDGET_MS ? '达 60fps 档' : '**超预算**'}`);
  return r;
}

(async () => {
  fs.mkdirSync(VARDIR, { recursive: true });
  const rows = process.env.RESUME === '1' && fs.existsSync(OUT) ? (JSON.parse(fs.readFileSync(OUT, 'utf8')).rows || []) : [];
  for (const cn of subs) {
    if (rows.some(r => r.学科 === cn)) { console.log(`${cn}：已有数据，跳过（RESUME）`); continue; }
    rows.push(await once(cn));
    fs.writeFileSync(OUT, JSON.stringify(aggregate(rows), null, 2));
  }
  const { 分科: bySubject } = aggregate(rows);
  fs.writeFileSync(OUT, JSON.stringify(aggregate(rows), null, 2));
  console.log(`\n=== 分科（页内帧间隔口径，覆盖 ${Object.keys(bySubject).length} 科）===`);
  for (const [cn, v] of Object.entries(bySubject)) console.log(`${cn.padEnd(6)}｜间隔 ${String(v.帧间隔中位ms).padStart(5)}ms｜≈${String(v.交付fps).padStart(5)}fps｜JS+提交 ${String(v.JS加提交中位ms).padStart(5)}｜GPU ${String(v.GPU收尾中位ms).padStart(4)}｜瓶颈：${v.瓶颈}`);
  const bad = Object.entries(bySubject).filter(([, v]) => v.帧间隔中位ms > BUDGET_MS);
  console.log('\n判定：' + (bad.length ? '超 60fps 预算：' + bad.map(([c, v]) => `${c} 间隔 ${v.帧间隔中位ms}ms（≈${v.交付fps}fps）`).join('、') : '已测各科帧间隔均 ≤16.67ms'));
})().catch(e => { console.error(e.message || e); process.exitCode = 1; });
