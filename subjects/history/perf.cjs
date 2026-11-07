const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path'),fs=require('node:fs'),url=require('node:url');
const files={newFile:path.resolve(__dirname,'../../课件/高中-历史-工业革命.html'),oldFile:path.resolve(__dirname,'../../交付/高中历史.html'),chemFile:path.resolve(__dirname,'../../化学样板/高中化学.html')};
async function measure(browser,file){
 const page=await browser.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
 await page.goto(url.pathToFileURL(file).href);
 await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});
 await page.waitForTimeout(2600);
 const batches=[];
 for(let k=0;k<3;k++){
  const deltas=await page.evaluate(()=>new Promise(res=>{const t=[];let last=performance.now(),n=0;const step=now=>{t.push(now-last);last=now;if(++n<61)requestAnimationFrame(step);else res(t.slice(1));};requestAnimationFrame(step);}));
  const sorted=[...deltas].sort((a,b)=>a-b);batches.push(sorted[Math.floor(sorted.length/2)]);
 }
 const renderer=await page.evaluate(()=>{const gl=lessonApp.renderer.getContext();const ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'';});
 const cost=await page.evaluate(()=>{const root=lessonApp.scene;let meshes=0,triangles=0,textured=0;root.traverse(o=>{if(o.isMesh){meshes++;if(o.material.map)textured++;const g=o.geometry;triangles+=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});
  return {meshes,triangles:Math.round(triangles),textured};});
 await page.close();
 return {batches,renderer,cost};
}
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});
 try{
  const KEYS=['old','new','chem'];
  const out={method:'median rAF interval over 3x60 frames at 1440x1080, overview view, continuous render; three builds interleaved twice on one GPU',caveat:'headless rAF on this integrated GPU snaps to vsync steps (about 8 / 16.7 / 33.4 ms), so read these as coarse tiers rather than exact frame times',old:{},new:{},chem:{}};
  for(const round of [0,1])for(const key of KEYS){
   const r=await measure(browser,files[key+'File']);
   out[key].batches=(out[key].batches||[]).concat(r.batches);
   out[key].renderer=r.renderer;out[key].scene=r.cost;
  }
  for(const key of KEYS){
   const b=out[key].batches.map(Number).sort((a,b)=>a-b);
   out[key].medianMs=+b[Math.floor(b.length/2)].toFixed(1);
   out[key].minMs=+b[0].toFixed(1);
   out[key].samples=b.length;
   delete out[key].batches;
  }
  out.verdict={newMedianMs:out.new.medianMs,oldMedianMs:out.old.medianMs,chemistryMedianMs:out.chem.medianMs,
   vsOld:new Number(out.new.medianMs)<new Number(out.old.medianMs),
   vsChemistry:new Number(out.new.medianMs)<=new Number(out.chem.medianMs)};
  fs.writeFileSync(path.join(__dirname,'evidence','performance-AB.json'),JSON.stringify(out,null,2));
  console.log(JSON.stringify(out,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
