/* 真机「页面已就绪」判定：所有 adb 侧测量脚本共用这一份。
   为什么不能靠固定静置秒数：冷启动浏览器后，课件从加载到建场景要 10–20 秒，
   静置 10s 就开测会量到浏览器自己的加载动画（实测被当成「化学 112fps」——比任何课件都快，因为那是转圈的帧）。
   信号实测（高中语文，冷启动）：4s 时 uiautomator 里没有「知识面板」，16s 时有。
   「正在构建三维课堂」那条文案在 dump 里始终不出现，所以只能当正向信号用，不能反过来当「未就绪」的证据。 */
const cp = require('node:child_process'), path = require('node:path'), os = require('node:os');
const REG = require('../subjects.cjs');
const ADB = process.env.ADB_BIN || path.join(os.homedir(), 'AppData', 'Local', 'Android', 'Sdk', 'platform-tools', 'adb.exe');
const SERIAL = process.env.ANDROID_SERIAL || 'dc57ebe3';
const sh = a => cp.execFileSync(ADB, ['-s', SERIAL].concat(a), { encoding: 'utf8', maxBuffer: 1 << 26, env: Object.assign({}, process.env, { MSYS2_ARG_CONV_EXCL: '*' }) });

function dumpText() {
  sh(['shell', 'uiautomator', 'dump', '/sdcard/q.xml']);
  return sh(['shell', 'cat', '/sdcard/q.xml']);
}
/* 等到「这一科的 HUD 真的在屏幕上」为止；超时就把最后一次 dump 抛出去，让调用方中止而不是拿脏数据出数。 */
function waitReady(cn, { timeoutMs = 60000, everyMs = 3000 } = {}) {
  const t0 = Date.now();
  let last = '';
  for (; ;) {
    try { last = dumpText(); } catch (e) { last = ''; }
    if (last.includes('知识面板') && last.includes(REG.HUD_TITLE(cn))) return { ok: true, waitedMs: Date.now() - t0, sample: last.slice(0, 200) };
    if (Date.now() - t0 > timeoutMs) return { ok: false, waitedMs: Date.now() - t0, sample: last.slice(0, 200) };
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, everyMs);
  }
}
module.exports = { waitReady, dumpText, sh, ADB, SERIAL };
