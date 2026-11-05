/* 帧内成本拆分探针：把 rAF 回调时长、render 调用次数与总时长、GPU 收尾分开报，并支持「空转 render」对照。
   为什么要它：政治 draw call 从 3385 砍到 459（−86%），真机帧间隔只从 41.2ms 到 21.1ms（−49%），
   说明「成本 ∝ draw call」在低段不成立，还有约 20ms 说不清在哪。
   只看中位数会被长尾骗（单次 render 中位=0，但一帧里可能有 20 次 render），所以这里同时报次数与总和。
   用法：node frame-split-probe.cjs 政治 | 政治:nostub（后者在 variant-root 里找已生成的空转变体） */
const cp = require('node:child_process'), fs = require('node:fs'), path = require('node:path'), os = require('node:os');
const ADB = process.env.ADB_BIN || path.join(os.homedir(), 'AppData', 'Local', 'Android', 'Sdk', 'platform-tools', 'adb.exe');
const SERIAL = process.env.ANDROID_SERIAL || 'dc57ebe3';
const sh = a => cp.execFileSync(ADB, ['-s', SERIAL].concat(a), { encoding: 'utf8', maxBuffer: 1 << 26, env: Object.assign({}, process.env, { MSYS2_ARG_CONV_EXCL: '*' }) });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const { waitReady } = require('./device-ready.cjs');
const PKG = 'com.heytap.browser', CMP = PKG + '/com.android.browser.RealBrowserActivity';
const REPO = process.env.COURSEWARE_REPO || '.';
const VARDIR = path.join(__dirname, 'variant-root', 'courseware');
const specs = (process.argv[2] || '政治').split(',');
const N = +(process.argv[3] || 160);

/* 探针自己不再包 render 计时（那是中位=0 的来源），改记：回调总时长、render 次数、render 总时长、finish */
const PROBE = tag => `<script>
setTimeout(()=>{const a=window.lessonApp;if(!a||!a.renderer)return setTimeout(arguments.callee,300);
const TAG='${tag}',r=a.renderer,orig=r.render.bind(r),gl=r.getContext(),raf2=window.requestAnimationFrame.bind(window);
let cb=[],ren=[],gpu=[],gap=[],last=0,n=0;
r.render=function(s,c){const t0=performance.now();const out=orig(s,c);ren.push(performance.now()-t0);return out;};
window.requestAnimationFrame=f=>raf2(t=>{
 const s0=performance.now();f(t);const c1=performance.now()-s0;
 const g0=performance.now();gl.finish();gpu.push(performance.now()-g0);
 if(last)gap.push(s0-last);
 cb.push(c1);last=s0;
 if(n++===${N}){
  const q=x=>{const s=[...x].sort((p,y)=>p-y);return +s[s.length>>1].toFixed(1);};
  const sum=x=>x.reduce((p,y)=>p+y,0),k=Math.round(ren.length/n);
  console.log('FRAMESPLIT '+TAG+' 间隔中位='+q(gap)+' 回调中位='+q(cb)+' render次数/帧='+k+' render总时长中位='+q([sum(ren.slice(0,k))].concat([0]))+' 回调内非render≈='+(q(cb)-sum(ren)/ren.length*k).toFixed(1)+' GPU收尾中位='+q(gpu));
  n=0;last=0;cb=[];ren=[];gpu=[];gap=[];}
});},2500);
</script>`;

(async () => {
  for (const spec of specs) {
    const [cn, variant] = spec.includes(':') ? spec.split(':') : [spec, null];
    const tag = cn + (variant ? '-' + variant : '');
    const src = variant ? path.join(VARDIR, `高中${tag}.html`) : path.join(REPO, 'courseware', `高中${cn}.html`);
    if (!fs.existsSync(src)) throw new Error(`${tag}：基线不存在 ${src}`);
    const base = fs.readFileSync(src, 'utf8');
    const text = base.replace('</body>', PROBE(tag) + '</body>');
    if (text === base) throw new Error(tag + '：注入失败');
    const fname = `高中${tag}-split.html`;
    fs.writeFileSync(path.join(VARDIR, fname), text);
    sh(['shell', 'logcat', '-c']);
    sh(['shell', 'input', 'keyevent', 'KEYCODE_WAKEUP']);
    await sleep(1000);
    sh(['shell', 'am', 'force-stop', PKG]);
    await sleep(2500);
    sh(['shell', 'am', 'start', '-a', 'android.intent.action.VIEW', '-d', `http://localhost:8779/${encodeURIComponent(fname)}?t=${Date.now()}`, '-n', CMP]);
    const ready = waitReady(cn, { timeoutMs: 60000 });
    if (!ready.ok) throw new Error(tag + '：HUD 没出现');
    await sleep(4000);
    let line = null, waited = 0;
    while (!line && waited < 90000) {
      line = (sh(['shell', 'logcat', '-d', '-v', 'brief']) || '').split('\n').filter(l => l.includes('FRAMESPLIT ' + tag + ' ')).pop() || null;
      if (!line) { await sleep(3000); waited += 3000; }
    }
    if (!line) throw new Error(tag + '：没读到拆分数据');
    console.log(tag + '｜' + line.match(/FRAMESPLIT [^ ]+ (.*)/)[1].replace(/", source.*$/, ''));
  }
})().catch(e => { console.error(e.message || e); process.exitCode = 1; });
