/* 真机移动端逐科取证（退路契约：fallback-outside-mobile-use-contract）
   这台设备的浏览器没有 DevTools socket（/proc/net/unix 实测无 devtools 条目），
   所以拿不到 DOM。可用的通道只有三条，全部在本文件里实测：
     1 前台归属：mCurrentFocus + uiautomator 标题文本（两个独立信号，缺一个就不算证据）
     2 像素：screencap 解码后算网格差——同页连拍要小（正控）、异页要大（反控）
     3 帧节奏：dumpsys SurfaceFlinger --latency 读真实合成间隔
   页面 JS 报错走 logcat 的 chromium INFO:CONSOLE（本会话实测该通道存在）。 */
const cp = require('node:child_process'), fs = require('node:fs'), path = require('node:path');
const { readPng } = require('../png-luma.cjs');
const os = require('node:os');
/* adb 位置从家目录派生，不写死用户名：写死的副本入仓后会被 scrub 改成跑不通的占位符 */
const ADB = process.env.ADB_BIN || path.join(os.homedir(), 'AppData', 'Local', 'Android', 'Sdk', 'platform-tools', 'adb.exe');
const SERIAL = process.env.ANDROID_SERIAL || 'dc57ebe3';
const OUT = __dirname;
const SUBS = [['化学', 'chemistry'], ['语文', 'chinese'], ['数学', 'math'], ['英文', 'english'], ['物理', 'physics'], ['生物', 'biology'], ['历史', 'history'], ['地理', 'geography'], ['政治', 'politics']];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const sh = args => cp.execFileSync(ADB, ['-s', SERIAL].concat(args), { encoding: 'utf8', maxBuffer: 1 << 26 });
const url = cn => 'http://localhost:8778/' + encodeURIComponent('高中' + cn + '.html');

function focusOf() {
  const m = sh(['shell', 'dumpsys', 'window']).match(/mCurrentFocus=Window\{\S+\s+\S+\s+([^\s/]+)/);
  return m ? m[1] : 'unknown';
}
function titleOf() {
  sh(['shell', 'uiautomator', 'dump', '/sdcard/ui.xml']);
  const xml = sh(['shell', 'cat', '/sdcard/ui.xml']);
  const t = [...xml.matchAll(/text="([^"]*)"/g)].map(x => x[1]).filter(s => /高中.+·/.test(s));
  return t[0] || '';
}
function shot(name) {
  const f = path.join(OUT, 'device-' + name + '.png');
  fs.writeFileSync(f, cp.execFileSync(ADB, ['-s', SERIAL, 'exec-out', 'screencap', '-p'], { maxBuffer: 1 << 27 }));
  return f;
}
/* 网格指纹：48×32 亮度格，比的是"画面结构"而不是逐像素（浏览器时钟秒数每次都变） */
function gridOf(file) {
  const { w, h, ch, px } = readPng(file), cols = 48, rows = 32, g = [];
  for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < cols; gx++) {
    let s = 0, n = 0;
    for (let y = (gy * h / rows) | 0; y < ((gy + 1) * h / rows) | 0; y += 6) {
      const b = y * w * 4;
      for (let x = (gx * w / cols) | 0; x < ((gx + 1) * w / cols) | 0; x += 6) { const o = b + x * ch; s += px[o] * .299 + px[o + 1] * .587 + px[o + 2] * .114; n++; }
    }
    g.push(s / n);
  }
  return g;
}
const diff = (a, b) => +(a.reduce((s, v, i) => s + Math.abs(v - b[i]), 0) / a.length).toFixed(2);

/* SurfaceFlinger --latency 在这台机上对该层只回一行（实测），换 gfxinfo：
   每科前 reset，取的是"这一科期间"的帧统计，而不是累计值。
   注意口径：gfxinfo 是浏览器进程的合成管线耗时，含它自己的 UI，不是页面 JS 帧时间——
   页面侧的帧时间仍以桌面同会话配对实测为准，这里只回答"真机上会不会卡"。 */
function frameReset(pkg) { sh(['shell', 'dumpsys', 'gfxinfo', pkg, 'reset']); }
function frameStats(pkg) {
  const out = sh(['shell', 'dumpsys', 'gfxinfo', pkg]);
  const g = re => { const m = out.match(re); return m ? m[1] : null; };
  const total = +(g(/Total frames rendered:\s*(\d+)/) || 0);
  if (total < 10) return { 总帧: total, 说明: '该窗口内合成帧太少，不足以判定' };
  return {
    总帧: total, 卡顿帧pct: g(/Janky frames:\s*\d+\s*\(([\d.]+)%\)/),
    p50ms: +(g(/50th percentile:\s*(\d+)ms/) || 0), p90ms: +(g(/90th percentile:\s*(\d+)ms/) || 0),
    p95ms: +(g(/95th percentile:\s*(\d+)ms/) || 0), p99ms: +(g(/99th percentile:\s*(\d+)ms/) || 0),
    gpu_p50ms: +(g(/50th gpu percentile:\s*(\d+)ms/) || 0)
  };
}

(async () => {
  const ledger = { 设备: sh(['shell', 'getprop', 'ro.product.model']).trim(), 系统: 'Android ' + sh(['shell', 'getprop', 'ro.build.version.release']).trim() + ' (SDK ' + sh(['shell', 'getprop', 'ro.build.version.sdk']).trim() + ')', 屏幕: sh(['shell', 'wm', 'size']).trim() + ' / ' + sh(['shell', 'wm', 'density']).trim(), 通道: { DevTools: 'absent（/proc/net/unix 实测无 devtools 条目）', logcat: '可用（chromium INFO:CONSOLE）', 像素: '可用（screencap）', 帧节奏: '可用（dumpsys gfxinfo；SurfaceFlinger --latency 对该层实测只回一行，弃用）' }, 契约: 'fallback-outside-mobile-use-contract', rows: [] };
  /* 反控一次：两个不同学科的截图必须差异明显，否则"去重"就是假绿 */
  console.log('== 指纹正/反控 ==');
  const a1 = shot('ctl-a1'); await sleep(1200); const a2 = shot('ctl-a2');
  sh(['shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', url('语文'), '-n', 'com.heytap.browser/com.android.browser.RealBrowserActivity']);
  await sleep(15000);
  const b1 = shot('ctl-b1');
  const same = diff(gridOf(a1), gridOf(a2)), other = diff(gridOf(a1), gridOf(b1));
  console.log(`同页连拍 ${same}｜异页 ${other}`);
  if (same > 6) throw new Error('正控失败：同页连拍差异过大，指纹不可用');
  if (other < 3) throw new Error('反控失败：异页差异不比同页大，指纹等于没有闸');
  ledger.指纹闸 = { 同页连拍: same, 异页: other, 判定: '双向都通过' };

  for (const [cn, id] of SUBS) {
    sh(['shell', 'logcat', '-c']);
    frameReset('com.heytap.browser');
    sh(['shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', url(cn), '-n', 'com.heytap.browser/com.android.browser.RealBrowserActivity']);
    await sleep(16000);
    const focus = focusOf(), title = titleOf();
    const owned = focus === 'com.heytap.browser';
    const png = shot(id);
    const st = frameStats('com.heytap.browser');
    const log = sh(['shell', 'logcat', '-d']);
    const errs = [...log.matchAll(/INFO:CONSOLE\(\d+\)\s+"?([^"]*(?:Uncaught|is not defined|Failed to|WebGL[^"]*(?:fail|unavailable)|ERROR)[^"]*)/gi)].map(m => m[1].slice(0, 160));
    const row = { 学科: cn, id, 归属: owned ? 'ok' : 'FAIL:' + focus, 页面标题: title, 截图: path.basename(png), 帧统计: st, 控制台错误: errs };
    ledger.rows.push(row);
    console.log(`${cn}｜归属 ${row.归属}｜标题「${title}」｜帧 ${st.总帧 ?? '—'} 卡顿 ${st.卡顿帧pct ?? '—'}% p50 ${st.p50ms ?? '—'}ms p95 ${st.p95ms ?? '—'}ms｜报错 ${errs.length}`);
    for (const e of errs.slice(0, 3)) console.log('   · ' + e);
    if (!owned || !title) throw new Error(cn + '：归属/身份信号缺失，后续结论不成立');
    await sleep(1500);
  }
  fs.writeFileSync(path.join(OUT, 'device-audit.json'), JSON.stringify(ledger, null, 2));
  console.log('\n→ device-audit.json');
})().catch(e => { console.error(e.message || e); process.exitCode = 1; });
