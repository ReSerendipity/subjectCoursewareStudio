const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path'),url=require('node:url'),fs=require('node:fs');
const files={new:path.resolve(__dirname,'../../课件/高中-数学-一刀切出圆锥曲线.html'),old:path.resolve(__dirname,'../../交付/高中数学.html')};
async function measure(browser,file){
 const page=await browser.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
 await page.goto(url.pathToFileURL(file).href);
 await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});
 await page.waitForTimeout(2500);
 const batches=[];
 for(let k=0;k<3;k++){
  const deltas=await page.evaluate(()=>new Promise(res=>{const t=[];let last=performance.now(),n=0;const step=now=>{t.push(now-last);last=now;if(++n<61)requestAnimationFrame(step);else res(t.slice(1));};requestAnimationFrame(step);}));
  deltas.sort((a,b)=>a-b);batches.push(deltas[Math.floor(deltas.length/2)]);
 }
 const renderer=await page.evaluate(()=>{try{const gl=lessonApp.renderer.getContext();const ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'unknown';}catch{return 'unknown';}});
 await page.close();
 return {batches,renderer};
}
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});try{const out={method:'median rAF interval over 3x60 frames at 1440x1080, overview, continuous render',old:{},new:{}};for(const key of ['old','new','old','new']){const r=await measure(browser,files[key]);out[key].batches=(out[key].batches||[]).concat(r.batches);out[key].renderer=r.renderer;}for(const key of ['old','new']){const b=out[key].batches.map(Number).sort((a,b)=>a-b);out[key].medianMs=+b[Math.floor(b.length/2)].toFixed(1);out[key].minMs=+b[0].toFixed(1);out[key].maxMs=+b[b.length-1].toFixed(1);delete out[key].batches;}fs.writeFileSync(path.join(__dirname,'evidence/performance-math.json'),JSON.stringify(out,null,2));console.log(JSON.stringify(out,null,2));}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
