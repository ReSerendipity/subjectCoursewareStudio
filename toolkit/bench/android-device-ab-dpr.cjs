/* 真机 A/B：判别移动端卡顿是 fill 受限还是几何/draw call 受限。
   判别量只有一个：把像素比上限从 1.35 降到 1.0（渲染像素少约 46%）。
   卡顿帧显著下降 → fill 受限；几乎不动 → 不是 fill，别在分辨率上打转。
   顺序按 现→变→变→现 走两遍，避免把"手机越跑越热"当成结论。 */
const cp = require('node:child_process'), fs = require('node:fs'), path = require('node:path');
const os = require('node:os');
/* adb 位置从家目录派生，不写死用户名：写死的副本入仓后会被 scrub 改成跑不通的占位符 */
const ADB = process.env.ADB_BIN || path.join(os.homedir(), 'AppData', 'Local', 'Android', 'Sdk', 'platform-tools', 'adb.exe');
const SERIAL = process.env.ANDROID_SERIAL || 'dc57ebe3';
const sh = a => cp.execFileSync(ADB, ['-s', SERIAL].concat(a), { encoding: 'utf8', maxBuffer: 1 << 26 });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PKG = 'com.heytap.browser', CMP = PKG + '/com.android.browser.RealBrowserActivity';
const SUBS = (process.argv[2] || '生物,历史').split(',');
const med = a => +a.slice().sort((x, y) => x - y)[a.length >> 1].toFixed(2);

function jank() {
  const out = sh(['shell', 'dumpsys', 'gfxinfo', PKG]);
  const g = re => { const m = out.match(re); return m ? m[1] : null; };
  return { frames: +(g(/Total frames rendered:\s*(\d+)/) || 0), jankPct: +(g(/Janky frames:\s*\d+\s*\(([\d.]+)%\)/) || 0), p50: +(g(/50th percentile:\s*(\d+)ms/) || 0), p95: +(g(/95th percentile:\s*(\d+)ms/) || 0) };
}
function open(url) {
  sh(['shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', url, '-n', CMP]);
}
async function wake() {
  /* 息屏会让前台变成 NotificationShade，测量就成了假数据：上一版就是在这里被归属守护拦下。
     所以每次开测前先唤醒、上滑解锁（实测该机无 PIN），并常亮到本轮结束。 */
  sh(['shell', 'svc', 'power', 'stayon', 'true']);
  sh(['shell', 'input', 'keyevent', 'KEYCODE_WAKEUP']);
  await sleep(1200);
  sh(['shell', 'input', 'swipe', '632', '2200', '632', '900', '300']);
  await sleep(1200);
}
async function measure(label, url) {
  await wake();
  sh(['shell', 'dumpsys', 'gfxinfo', PKG, 'reset']);
  open(url);
  await sleep(17000);
  const focus = (sh(['shell', 'dumpsys', 'window']).match(/mCurrentFocus=Window\{\S+\s+\S+\s+([^\s/]+)/) || [])[1];
  if (focus !== PKG) throw new Error('前台不是浏览器：' + focus);
  const j = jank();
  console.log(`${label}｜帧 ${j.frames}｜卡顿 ${j.jankPct}%｜p50 ${j.p50}ms｜p95 ${j.p95}ms`);
  return j;
}

(async () => {
  const enc = s => encodeURIComponent(s);
  for (const cn of SUBS) {
    const cur = `http://localhost:8778/${enc('高中' + cn + '.html')}`;
    const var1 = `http://localhost:8779/${enc('高中' + cn + '-dpr1.html')}`;
    console.log(`\n=== ${cn}（ABBA 两遍）===`);
    const a1 = await measure('现 1.35  #1', cur);
    const b1 = await measure('变 1.00  #1', var1);
    const b2 = await measure('变 1.00  #2', var1);
    const a2 = await measure('现 1.35  #2', cur);
    const A = med([a1.jankPct, a2.jankPct]), B = med([b1.jankPct, b2.jankPct]);
    const drop = A ? +(100 * (A - B) / A).toFixed(1) : null;
    console.log(`→ ${cn}：卡顿中位 现 ${A}% vs 变 ${B}%｜降幅 ${drop}%`);
    fs.writeFileSync(path.join(__dirname, 'ab-dpr-' + cn + '.json'), JSON.stringify({ cn, 现: [a1, a2], 变: [b1, b2], 卡顿中位: { 现: A, 变: B, 降幅pct: drop }, 判定: drop >= 25 ? 'fill 受限（像素比是有效杠杆）' : '非 fill 受限（该查几何与透明层）' }, null, 2));
  }
})().catch(e => { console.error(e.message || e); process.exitCode = 1; });
