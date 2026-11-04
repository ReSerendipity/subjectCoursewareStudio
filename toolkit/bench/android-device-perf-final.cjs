/* 真机性能终测（帧率口径）：回答「这科在真机上到底能不能跑满 60fps」。
   为什么不用 gfxinfo 的 Janky frames 百分比当结论口径：本机面板 activeMode=120Hz，
   ViewRootImpl 判卡顿的阈值是 1/vsync≈8.3ms，于是一个稳定 12ms/帧（≈83fps，远超 60fps）的场景
   会被逐帧记成「卡顿帧」，同一份产物重复测能在 1.6%–7.7% 之间乱跳（本轮实测）。
   这里改报：窗口内实际帧率 + p50/p90/p95 对 16.67ms（60fps 预算）的位置，并同批记录热状态。 */
const cp = require('node:child_process'), fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const ADB = process.env.ADB_BIN || path.join(os.homedir(), 'AppData', 'Local', 'Android', 'Sdk', 'platform-tools', 'adb.exe');
const SERIAL = process.env.ANDROID_SERIAL || 'dc57ebe3';
const sh = a => cp.execFileSync(ADB, ['-s', SERIAL].concat(a), { encoding: 'utf8', maxBuffer: 1 << 26 });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const { waitReady } = require('./device-ready.cjs');
const PKG = 'com.heytap.browser', CMP = PKG + '/com.android.browser.RealBrowserActivity';
const LIST = require('../subjects.cjs').LIST.map(s => s.cn);
const ONLY = (process.argv[2] || '').split(',').filter(Boolean);
const REPS = +(process.argv[3] || 1);
const SETTLE = +(process.argv[4] || 10000), WINDOW = +(process.argv[5] || 20000);
const BUDGET = 1000 / 60;

function wake() {
  sh(['shell', 'svc', 'power', 'stayon', 'true']);
  sh(['shell', 'input', 'keyevent', 'KEYCODE_WAKEUP']);
  return sleep(1400).then(() => { sh(['shell', 'input', 'swipe', '632', '2200', '632', '900', '300']); return sleep(1400); });
}
function heat() {
  const t = sh(['shell', 'dumpsys', 'thermalservice']);
  const vals = [...t.matchAll(/Temperature\{mValue=([\d.]+), mType=\d+, mName=([a-zA-Z0-9-]+), mStatus=(\d+)\}/g)];
  const cpu = vals.filter(v => /^CPU\d+$/.test(v[2])).map(v => +v[1]);
  const bat = vals.find(v => v[2] === 'battery');
  return { cpuMax: cpu.length ? +Math.max(...cpu).toFixed(1) : null, battery: bat ? +bat[1] : null, status: Math.max(0, ...vals.map(v => +v[3])) };
}
function gfx() {
  const out = sh(['shell', 'dumpsys', 'gfxinfo', PKG]);
  const g = re => { const m = out.match(re); return m ? m[1] : null; };
  return {
    frames: +(g(/Total frames rendered:\s*(\d+)/) || 0),
    jankPct: +(g(/Janky frames:\s*\d+\s*\(([\d.]+)%\)/) || 0),
    p50: +(g(/50th percentile:\s*(\d+)ms/) || 0), p90: +(g(/90th percentile:\s*(\d+)ms/) || 0),
    p95: +(g(/95th percentile:\s*(\d+)ms/) || 0), p99: +(g(/99th percentile:\s*(\d+)ms/) || 0),
    onTime: g(/\(On-time rate:\s*([\d.]+)%\)/) ? +g(/\(On-time rate:\s*([\d.]+)%\)/) : null,
  };
}
async function once(cn, rep) {
  await wake();
  /* 每科之前冷启动浏览器：十科连跑在同一个浏览器进程里会累积标签页与内存，
     实测同一份生物产物在连跑第 6 位是 58–59fps/p50 15ms，冷启动后是 77–80fps/p50 9–10ms——
     差值比任何一科的学科间差距都大，不隔离就等于把测量协议的开销记到课件头上。 */
  sh(['shell', 'am', 'force-stop', PKG]);
  await sleep(2500);
  const url = `http://localhost:8778/${encodeURIComponent('高中' + cn + '.html')}`;
  sh(['shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', url, '-n', CMP]);
  /* 静置秒数只是下限，真正的闸门是「HUD 已经在屏幕上」：冷启动时课件要 10–20s 才建好场景，
     只睡 SETTLE 会把浏览器自己的加载动画当成课件帧率（实测假读到 112fps）。 */
  const ready = waitReady(cn, { timeoutMs: 60000 });
  if (!ready.ok) throw new Error(cn + '：60s 内 HUD 没出现（最后 dump：' + ready.sample.slice(0, 60) + '），不拿加载动画出数');
  await sleep(Math.max(2000, SETTLE - ready.waitedMs));
  const h0 = heat();
  sh(['shell', 'dumpsys', 'gfxinfo', PKG, 'reset']);
  const t0 = Date.now();
  await sleep(WINDOW);
  const ms = Date.now() - t0;
  const focus = (sh(['shell', 'dumpsys', 'window']).match(/mCurrentFocus=Window\{\S+\s+\S+\s+([^\s/]+)/) || [])[1];
  if (focus !== PKG) throw new Error(`${cn}#第${rep}轮：前台不是浏览器（${focus}）`);
  sh(['shell', 'uiautomator', 'dump', '/sdcard/t.xml']);
  const raw = sh(['shell', 'cat', '/sdcard/t.xml']);
  if (!raw.includes('高中' + cn)) throw new Error(`${cn}#第${rep}轮：屏幕文本里没有「高中${cn}」，页面没加载成功`);
  const h1 = heat(), j = gfx();
  const fps = +(1000 * j.frames / ms).toFixed(1);
  const r = { 学科: cn, 轮次: rep, 窗口ms: ms, 帧数: j.frames, fps, p50ms: j.p50, p90ms: j.p90, p95ms: j.p95, p99ms: j.p99, 对60fps预算: j.p95 <= BUDGET ? '内' : '超', jankPct_120Hz口径: j.jankPct, 热: { CPU最高: h1.cpuMax, 电池: h1.battery, 起始CPU: h0.cpuMax } };
  console.log(`${cn.padEnd(5)}#${rep}｜${fps}fps｜p50 ${j.p50} p90 ${j.p90} p95 ${j.p95}ms｜p95 ${r.对60fps预算}预算｜jank(120Hz口径) ${j.jankPct}%｜CPU ${h0.cpuMax}→${h1.cpuMax}℃`);
  return r;
}

(async () => {
  const disp = sh(['shell', 'dumpsys', 'SurfaceFlinger']).match(/activeMode=\{[^}]*vsyncRate=([\d.]+)\s*Hz/);
  const OUT = path.join(__dirname, 'device-perf-final.json');
  /* 每轮测完立刻落盘：这是一次 11 分钟的跑批，中途息屏或断电不该把已测的科全丢掉。
     RESUME=1 时读回已有结果，只补没测够轮次的科。 */
  const rows = process.env.RESUME === '1' && fs.existsSync(OUT) ? (JSON.parse(fs.readFileSync(OUT, 'utf8')).rows || []) : [];
  const dump = () => {
    const bySubject = {};
    for (const cn of [...new Set(rows.map(r => r.学科))]) {
      const mine = rows.filter(r => r.学科 === cn);
      const med = k => mine.map(r => r[k]).sort((a, b) => a - b)[mine.length >> 1];
      bySubject[cn] = { fps中位: med('fps'), p50中位: med('p50ms'), p95中位: med('p95ms'), 轮数: mine.length, p95超预算轮: mine.filter(r => r.对60fps预算 === '超').length };
    }
    fs.writeFileSync(OUT, JSON.stringify({
      设备: sh(['shell', 'getprop', 'ro.product.model']).trim(),
      面板: 'activeMode ' + (disp ? disp[1] : '?') + 'Hz（gfxinfo 判卡阈值≈' + (disp ? (1000 / +disp[1]).toFixed(1) : '?') + 'ms，故 Janky% 不可跨科横比，也不可与桌面口径互证）',
      口径: `每科前冷启动浏览器（force-stop）→ 加载静置 ${SETTLE / 1000}s → reset gfxinfo → 计 ${WINDOW / 1000}s 窗口（真实墙钟）→ fps=帧数/窗口，p50/p90/p95 对 16.67ms 预算`,
      rows, 分科: bySubject,
    }, null, 2));
    return bySubject;
  };
  for (const cn of (ONLY.length ? LIST.filter(x => ONLY.includes(x)) : LIST)) {
    const done = rows.filter(r => r.学科 === cn).length;
    for (let r = done + 1; r <= REPS; r++) { rows.push(await once(cn, r)); dump(); }
  }
  const bySubject = dump();
  console.log('\n=== 分科中位（目标 ' + REPS + ' 轮/科）===');
  for (const [cn, v] of Object.entries(bySubject)) console.log(`${cn.padEnd(5)}｜${String(v.fps中位).padStart(5)}fps｜p50 ${v.p50中位}ms｜p95 ${v.p95中位}ms｜超预算轮 ${v.p95超预算轮}/${v.轮数}`);
  const bad = Object.entries(bySubject).filter(([, v]) => v.fps中位 < 55 || v.p95中位 > BUDGET);
  console.log('\n判定：' + (bad.length ? '低于 60fps 档：' + bad.map(([c, v]) => `${c}(${v.fps中位}fps,p95 ${v.p95中位}ms)`).join('、') : '已测各科在真机均达 60fps 档（p95 ≤ 16.67ms 且 fps ≥ 55）'));
})().catch(e => { console.error(e.message || e); process.exitCode = 1; });
