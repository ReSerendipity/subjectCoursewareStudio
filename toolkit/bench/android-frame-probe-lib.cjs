/* 页内帧探针的注入体（十科表与变体诊断共用这一份，避免两处各抄一遍漂移）。
   计三段：JS加提交=rAF 回调耗时（含 WebGL 命令提交）；GPU收尾=回调后 gl.finish() 的等待；
   帧间隔=相邻回调起点。为什么必须包 rAF 而不是包 renderer.render：
   ① render() 只是把命令交给驱动就返回，不 gl.finish() 量到 0；
   ② 带后处理的课件一帧调用 render() 多次，按 render 计数得到的是 pass 间距不是帧间距。
   就绪判定也放在页内：等 document.documentElement.dataset.ready==='true' 才装探针——
   这是课件自己声明「场景建好了」的标记（桌面取景与配对台架用的就是同一个信号）。
   不用 uiautomator 判就绪：动画页永远不空闲，dump 会报 could not get idle state（生物实测 60s 全失败）。
   探针每帧同步一次，绝对值略保守，用于读结构与相对差异。 */
const PROBE_JS = (tag, n) => `<script>
const TAG='${tag}';
const install=()=>{const a=window.lessonApp;
 if(!a||!a.renderer||a.scene===undefined)return setTimeout(install,300);
 const gl=a.renderer.getContext(),raf=window.requestAnimationFrame.bind(window);
 const q=x=>{const s=[...x].sort((p,y)=>p-y);return{med:+s[s.length>>1].toFixed(1),p95:+s[Math.floor(s.length*.95)].toFixed(1)}};
 let last=0,n=0,gap=[],cb=[],gpu=[];
 console.log('FRAMEPROBE '+TAG+' 就绪=1 建场耗时='+Math.round(performance.now())+'ms');
 window.requestAnimationFrame=f=>raf(t=>{
  const s=performance.now();f(t);const c=performance.now()-s;
  const g0=performance.now();gl.finish();const g=performance.now()-g0;
  if(last)gap.push(s-last);
  cb.push(c);gpu.push(g);last=s;
  if(++n===${n}){const G=q(gap),C=q(cb),P=q(gpu);
   console.log('FRAMEPROBE '+TAG+' 样本='+gap.length+' 间隔中位='+G.med+' 间隔p95='+G.p95+' JS加提交中位='+C.med+' GPU收尾中位='+P.med+' fps='+(1000/G.med).toFixed(1));
   n=0;last=0;gap=[];cb=[];gpu=[];}
 });};
const gate=()=>{if(document.documentElement.dataset.ready==='true')return install();if(performance.now()<60000)return setTimeout(gate,300);console.log('FRAMEPROBE '+TAG+' 就绪=0 超时');};
setTimeout(gate,1500);
</script>`;

/* 把 logcat 里那一行解成结构化数（logcat 会附带 source 尾巴，所以取到引号前为止） */
function parseLine(line, tag) {
  const m = line.match(new RegExp('FRAMEPROBE ' + tag.replace(/[-/\\\\^$*+?.()|[\\]{}]/g, '\\$&') + ' ([^"]*)'));
  if (!m) return null;
  const txt = m[1].trim();
  const num = k => +((txt.match(new RegExp(k + '=([\\d.]+)')) || [0, 0])[1]);
  return { 原始: txt, 样本: num('样本'), 间隔中位ms: num('间隔中位'), 间隔p95ms: num('间隔p95'), JS加提交中位ms: num('JS加提交中位'), GPU收尾中位ms: num('GPU收尾中位'), fps: num('fps') };
}

module.exports = { PROBE_JS, parseLine, BUDGET_MS: 1000 / 60 };
