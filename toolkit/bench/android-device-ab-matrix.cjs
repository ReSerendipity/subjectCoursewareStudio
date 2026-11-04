/* 真机配对 A/B（帧率口径）：每轮跑 基线 → 变体 → 基线，两端各测一次基线。
   为什么用 fps/p50/p95 而不是 gfxinfo 的 Janky%：本机面板 120Hz，判卡阈值≈8.3ms，
   一个稳定 12ms/帧（≈83fps）的场景会被逐帧记成卡顿帧；同一份产物重复实测能在 1.6%–7.7% 之间乱跳。
   帧率与 p50/p95 对 16.67ms（60fps 预算）的位置才是可比口径，jank 只留档不判定。
   变体只改一处（make-variants.cjs 生成，产物本身不动）；每轮测量前先唤醒并确认前台与页面归属。 */
const cp = require('node:child_process'), fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const ADB = process.env.ADB_BIN || path.join(os.homedir(), 'AppData', 'Local', 'Android', 'Sdk', 'platform-tools', 'adb.exe');
const SERIAL = process.env.ANDROID_SERIAL || 'dc57ebe3';
const sh = a => cp.execFileSync(ADB, ['-s', SERIAL].concat(a), { encoding: 'utf8', maxBuffer: 1 << 26 });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const { waitReady } = require('./device-ready.cjs');
const PKG = 'com.heytap.browser', CMP = PKG + '/com.android.browser.RealBrowserActivity';
const SUBS = (process.argv[2] || '生物,历史').split(',');
const VARIANTS = (process.argv[3] || 'dpr1,notransp,noshadow').split(',').filter(Boolean);
const SETTLE = +(process.argv[4] || 10000), WINDOW = +(process.argv[5] || 20000);
const BUDGET = 1000 / 60;
const med = a => +a.slice().sort((x, y) => x - y)[a.length >> 1].toFixed(2);

function wake() {
  sh(['shell', 'svc', 'power', 'stayon', 'true']);
  sh(['shell', 'input', 'keyevent', 'KEYCODE_WAKEUP']);
  return sleep(1400).then(() => { sh(['shell', 'input', 'swipe', '632', '2200', '632', '900', '300']); return sleep(1400); });
}
function heat() {
  const t = sh(['shell', 'dumpsys', 'thermalservice']);
  const cpu = [...t.matchAll(/Temperature\{mValue=([\d.]+), mType=\d+, mName=(CPU\d+), mStatus=\d+\}/g)].map(m => +m[1]);
  return cpu.length ? +Math.max(...cpu).toFixed(1) : null;
}
async function measure(label, url, cn) {
  await wake();
  sh(['shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', url, '-n', CMP]);
  const ready = waitReady(cn, { timeoutMs: 60000 });
  if (!ready.ok) throw new Error(label + '：60s 内 HUD 没出现，不拿加载动画出数');
  await sleep(Math.max(2000, SETTLE - ready.waitedMs));
  const h0 = heat();
  sh(['shell', 'dumpsys', 'gfxinfo', PKG, 'reset']);
  const t0 = Date.now();
  await sleep(WINDOW);
  const ms = Date.now() - t0;
  const focus = (sh(['shell', 'dumpsys', 'window']).match(/mCurrentFocus=Window\{\S+\s+\S+\s+([^\s/]+)/) || [])[1];
  if (focus !== PKG) throw new Error(`${label}：前台不是浏览器（${focus}），本轮数据不成立`);
  sh(['shell', 'uiautomator', 'dump', '/sdcard/t.xml']);
  const raw = sh(['shell', 'cat', '/sdcard/t.xml']);
  if (!raw.includes('高中' + cn)) throw new Error(`${label}：屏幕文本里没有「高中${cn}」，页面没加载，不把「没加载」当成「不卡」`);
  const out = sh(['shell', 'dumpsys', 'gfxinfo', PKG]);
  const g = re => { const m = out.match(re); return m ? m[1] : null; };
  const frames = +(g(/Total frames rendered:\s*(\d+)/) || 0);
  if (!frames) throw new Error(`${label}：gfxinfo 帧数为 0，页面没在渲染`);
  const r = {
    label, 窗口ms: ms, 帧数: frames, fps: +(1000 * frames / ms).toFixed(1),
    p50: +(g(/50th percentile:\s*(\d+)ms/) || 0), p90: +(g(/90th percentile:\s*(\d+)ms/) || 0), p95: +(g(/95th percentile:\s*(\d+)ms/) || 0),
    jank: +(g(/Janky frames:\s*\d+\s*\(([\d.]+)%\)/) || 0), cpu起始: h0, cpu结束: heat(),
  };
  console.log(`${label.padEnd(14)}｜${String(r.fps).padStart(5)}fps｜p50 ${String(r.p50).padStart(2)} p90 ${String(r.p90).padStart(2)} p95 ${String(r.p95).padStart(2)}ms｜jank ${String(r.jank).padStart(5)}%｜CPU ${r.cpu起始}→${r.cpu结束}℃`);
  return r;
}

(async () => {
  const enc = s => encodeURIComponent(s);
  const res = [];
  for (const cn of SUBS) {
    console.log(`\n=== ${cn}（基线→变体→基线，静置 ${SETTLE / 1000}s / 计窗 ${WINDOW / 1000}s）===`);
    const cur = `http://localhost:8778/${enc('高中' + cn + '.html')}`;
    const a1 = await measure('基线 #1', cur, cn);
    const V = {};
    for (const v of VARIANTS) V[v] = await measure('变体 ' + v, `http://localhost:8779/${enc('高中' + cn + '-' + v + '.html')}`, cn);
    const a2 = await measure('基线 #2', cur, cn);
    /* 基线取两端较小值当参照：降幅对基线单调递增，用偏高的热端基线会把「主因」判多。 */
    const A = { fps: Math.min(a1.fps, a2.fps), p50: Math.min(a1.p50, a2.p50), p95: Math.min(a1.p95, a2.p95) };
    const row = { cn, 基线: { fps: A.fps, p50: A.p50, p95: A.p95, 两端: [a1.fps, a2.fps], p50两端: [a1.p50, a2.p50], jank两端: [a1.jank, a2.jank] }, 变体: {} };
    console.log(`→ 基线 fps ${A.fps}（两端 ${a1.fps}/${a2.fps}）｜p50 ${A.p50}ms（${a1.p50}/${a2.p50}）｜p95 ${A.p95}ms`);
    for (const v of VARIANTS) {
      const b = V[v], gainFps = +(100 * (b.fps - A.fps) / A.fps).toFixed(1), cut50 = +(100 * (A.p50 - b.p50) / A.p50).toFixed(1);
      row.变体[v] = { fps: b.fps, p50: b.p50, p95: b.p95, jank: b.jank, 帧率提升pct: gainFps, p50下降pct: cut50, p95入预算: b.p95 <= BUDGET, 判定: gainFps >= 15 ? '主因' : gainFps >= 6 ? '部分相关' : '不相关' };
      console.log(`   ${v.padEnd(10)} ${b.fps}fps p50 ${b.p50} p95 ${b.p95}｜帧率 ${gainFps > 0 ? '+' : ''}${gainFps}%｜p50 降 ${cut50}%｜${row.变体[v].判定}`);
    }
    res.push(row);
    fs.writeFileSync(path.join(__dirname, 'ab-matrix.json'), JSON.stringify({
      PKG, 设备: sh(['shell', 'getprop', 'ro.product.model']).trim(),
      口径: `静置 ${SETTLE / 1000}s → reset gfxinfo → 计窗 ${WINDOW / 1000}s（真实墙钟）；fps=帧数/窗口；基线取两端较小值`,
      说明: 'gfxinfo Janky% 在 120Hz 面板上阈值≈8.3ms，稳定 12ms/帧也算卡顿帧，故只留档不判定',
      rows: res,
    }, null, 2));
  }
})().catch(e => { console.error(e.message || e); process.exitCode = 1; });
