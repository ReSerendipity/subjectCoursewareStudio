/* 真机页内帧探针 v2：把「一秒出多少帧」拆成 JS+提交 / GPU 收尾 / 帧间隔三段。
   为什么需要：gfxinfo 只报合成侧分位数——政治实测 28fps 而 p50 只有 6ms，
   帧间隔 35ms 与渲染 6ms 之间那 29ms 落在谁身上，旧仪器一个都答不了，只能看见「慢」看不见「慢在哪」。
   v1 的两个错（记住，别再犯）：
   ① renderer.render() 只是把命令交给驱动就返回，GPU 还在算，所以「render 中位=0」；要量真实成本必须 gl.finish()。
   ② 带后处理的课件一帧会调用 render() 多次（每个 pass 一次），按 render 调用算「帧间隔」量的是 pass 间距。
   所以 v2 从 rAF 下手：包一层 window.requestAnimationFrame，计回调耗时、finish 耗时与相邻回调起点间隔。
   代价：finish 每帧同步一次，比不探针时略慢——用来读结构与相对差异，不当绝对值用。
   通道：页面 console.log 经 logcat 的 chromium: [INFO:CONSOLE] 回读。
   用法：node device-frame-probe.cjs 政治,生物,化学 [静置ms=12000] [采样帧=240] */
const cp = require('node:child_process'), fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const ADB = process.env.ADB_BIN || path.join(os.homedir(), 'AppData', 'Local', 'Android', 'Sdk', 'platform-tools', 'adb.exe');
const SERIAL = process.env.ANDROID_SERIAL || 'dc57ebe3';
const sh = a => cp.execFileSync(ADB, ['-s', SERIAL].concat(a), { encoding: 'utf8', maxBuffer: 1 << 26 });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const PKG = 'com.heytap.browser', CMP = PKG + '/com.android.browser.RealBrowserActivity';
const REPO = process.env.COURSEWARE_REPO || '.';
const VARDIR = path.join(__dirname, 'variant-root', 'courseware');
const REG = require('../subjects.cjs');
const subs = (process.argv[2] || '政治,生物,化学').split(',');
const SETTLE = +(process.argv[3] || 12000), N = +(process.argv[4] || 240);

const PROBE = (tag, n) => `<script>
setTimeout(()=>{const a=window.lessonApp;if(!a||!a.renderer)return setTimeout(arguments.callee,300);
const TAG='__SUBJECT__',gl=a.renderer.getContext(),raf=window.requestAnimationFrame.bind(window);
const q=x=>{const s=[...x].sort((p,y)=>p-y);return{med:+s[s.length>>1].toFixed(1),p95:+s[Math.floor(s.length*.95)].toFixed(1)}};
let last=0,n=0,gap=[],cb=[],gpu=[];
window.requestAnimationFrame=f=>raf(t=>{
 const s=performance.now();f(t);const c=performance.now()-s;
 const g0=performance.now();gl.finish();const g=performance.now()-g0;
 if(last)gap.push(s-last);
 cb.push(c);gpu.push(g);last=s;
 if(++n===${n}){const G=q(gap),C=q(cb),P=q(gpu);
  console.log('FRAMEPROBE '+TAG+' 帧='+gap.length+' 间隔中位='+G.med+' 间隔p95='+G.p95+' JS加提交中位='+C.med+' GPU收尾中位='+P.med+' 合计中位='+(C.med+P.med).toFixed(1)+' fps='+(1000/G.med).toFixed(1));
  n=0;last=0;gap=[];cb=[];gpu=[];}
});},2500);
</script>`;

(async () => {
  fs.mkdirSync(VARDIR, { recursive: true });
  const out = [];
  for (const spec of subs) {
    /* 支持「政治」= 仓库产物，「政治:staticmat」= 变体上再叠探针（探针要能读变体的成本结构） */
    const [cn, variant] = spec.split(':');
    /* 命名迁移后交付物是 学段-学科-课题.html，取径一律走注册表。
       v1 这里还按 高中<学科>.html 拼——与 acceptance-sheet 是同一类迁移漏网，第 10、11 科一进来就找不到自己。 */
    const ent = REG.resolve(cn);
    const artName = REG.ARTIFACT_NAME(ent);
    const src = variant ? path.join(VARDIR, artName.replace(/\.html$/, '-' + variant + '.html')) : path.join(REPO, 'courseware', artName);
    if (!fs.existsSync(src)) { console.log(`${cn}：基线不存在（${src}），跳过`); continue; }
    const base = fs.readFileSync(src, 'utf8');
    const text = base.replace('</body>', PROBE(cn, N).replace(/__SUBJECT__/g, cn + (variant ? '-' + variant : '')) + '</body>');
    if (text === base) throw new Error(cn + '：探针没注入（找不到 </body>）');
    const fname = artName.replace(/\.html$/, (variant ? '-' + variant : '') + '-probe.html');
    fs.writeFileSync(path.join(VARDIR, fname), text);
    sh(['shell', 'logcat', '-c']);
    sh(['shell', 'input', 'keyevent', 'KEYCODE_WAKEUP']);
    await sleep(1200);
    /* 带时间戳查询：浏览器会复用同名 URL 的既有标签页，复用到上一版探针页时
       那个旧标签还在后台继续打日志，grep 就会把旧格式的行当成本科结果（v2 第一次跑政治就中了）。 */
    const url = `http://localhost:8779/${encodeURIComponent(fname)}?t=${Date.now()}`;
    sh(['shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', url, '-n', CMP]);
    await sleep(SETTLE);
    const focus = (sh(['shell', 'dumpsys', 'window']).match(/mCurrentFocus=Window\{\S+\s+\S+\s+([^\s/]+)/) || [])[1];
    if (focus !== PKG) throw new Error(`${cn}：前台不是浏览器（${focus}）`);
    let line = null, waited = 0;
    while (!line && waited < 60000) {
      line = (sh(['shell', 'logcat', '-d', '-v', 'brief']) || '').split('\n').filter(l => l.includes('FRAMEPROBE ' + cn + (variant ? '-' + variant : '') + ' ')).pop() || null;
      if (!line) { await sleep(3000); waited += 3000; }
    }
    if (!line) throw new Error(`${cn}：60s 内没读到探针输出`);
    const m = line.match(/FRAMEPROBE ([^"]*)/)[1].trim();
    console.log(`${cn.padEnd(5)}｜${m}`);
    out.push({ 学科: cn + (variant ? ':' + variant : ''), 原始: m, 解析: Object.fromEntries(m.split(/\s+/).map(kv => { const [k, v] = kv.split('='); return [k, isNaN(+v) ? v : +v]; })) });
  }
  fs.writeFileSync(path.join(__dirname, 'frame-probe.json'), JSON.stringify({
    说明: '页内 performance.now 计时：JS加提交=rAF 回调耗时（含 WebGL 命令提交）；GPU收尾=回调后 gl.finish() 等待时间；间隔=相邻回调起点；探针本身每帧同步一次，绝对值偏保守，用于读结构与相对差异',
    设备: sh(['shell', 'getprop', 'ro.product.model']).trim(), 采样帧数: N, rows: out,
  }, null, 2));
})().catch(e => { console.error(e.message || e); process.exitCode = 1; });
