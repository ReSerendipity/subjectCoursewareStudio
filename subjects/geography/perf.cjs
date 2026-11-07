const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path'),url=require('node:url'),fs=require('node:fs');
const files={new:path.resolve(__dirname,'../../课件/高中-地理-水循环.html'),old:path.resolve(__dirname,'../../交付/高中地理.html')};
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
 const renderer=await page.evaluate(()=>{const gl=lessonApp.renderer.getContext();const ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'';});
 const weight=await page.evaluate(()=>({drawCalls:(lessonApp.renderer.info.render.calls||0),triangles:(lessonApp.renderer.info.render.triangles||0)}));
 await page.close();
 return {batches,renderer,weight};
}
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});
 try{
  const out={method:'median rAF interval over 3x60 frames at 1440x1080, overview stage, continuous render, same GPU',old:{},new:{}};
  for(const key of ['old','new','old','new','old','new']){const r=await measure(browser,files[key]);out[key].batches=(out[key].batches||[]).concat(r.batches);out[key].renderer=r.renderer;out[key].weight=r.weight;}
  for(const key of ['old','new']){const b=out[key].batches.map(Number).sort((a,b)=>a-b);
   out[key].medianMs=+b[Math.floor(b.length/2)].toFixed(1);out[key].minMs=+b[0].toFixed(1);out[key].fps=+(1000/out[key].medianMs).toFixed(1);delete out[key].batches;}
  out.verdict={newVsOldMs:+(out.new.medianMs-out.old.medianMs).toFixed(1),
   note:'Both files measured on the same GPU in the same browser session order; lower ms is better.'};
  fs.writeFileSync(path.join(__dirname,'evidence/performance-geography.json'),JSON.stringify(out,null,2));
  console.log(JSON.stringify(out,null,2));
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
