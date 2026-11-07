const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path'),url=require('node:url'),fs=require('node:fs');
const files={new:path.resolve(__dirname,'../../课件/高中-生物-光合作用.html'),old:path.resolve(__dirname,'../../交付/高中生物.html')};
async function measure(browser,file){
 const page=await browser.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
 await page.goto(url.pathToFileURL(file).href);
 await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:90000}).catch(()=>console.log('ready flag never turned true for',path.basename(file)));
 await page.waitForTimeout(3000);
 const batches=[];
 for(let k=0;k<3;k++){
  const deltas=await page.evaluate(()=>new Promise(res=>{const t=[];let last=performance.now(),n=0;const step=now=>{t.push(now-last);last=now;if(++n<61)requestAnimationFrame(step);else res(t.slice(1));};requestAnimationFrame(step);}));
  deltas.sort((a,b)=>a-b);batches.push(deltas[Math.floor(deltas.length/2)]);
 }
 const renderer=await page.evaluate(()=>{try{const gl=lessonApp.renderer.getContext();const ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'';}catch(e){return 'unavailable';}});
 const cost=await page.evaluate(()=>{try{const root=lessonApp.scene;let meshes=0,tris=0;root.traverse(o=>{if(o.isMesh){meshes++;tris+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});return {meshes,tris:Math.round(tris)};}catch(e){return null;}});
 await page.close();
 return {batches,renderer,cost};
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});
 try{
  const out={method:'median rAF interval, 3 x 60 frames, 1440x1080, overview stage, same GPU and browser build',old:{},new:{}};
  for(const key of ['old','new','old','new','old','new']){const r=await measure(browser,files[key]);out[key].batches=(out[key].batches||[]).concat(r.batches);out[key].renderer=r.renderer;out[key].cost=r.cost;}
  for(const key of ['old','new']){const b=out[key].batches.map(Number).sort((a,b)=>a-b);out[key].medianMs=+b[Math.floor(b.length/2)].toFixed(1);out[key].minMs=+b[0].toFixed(1);out[key].maxMs=+b[b.length-1].toFixed(1);delete out[key].batches;}
  out.verdict='new file median frame time '+out.new.medianMs+' ms vs original '+out.old.medianMs+' ms ('+(out.new.cost?out.new.cost.meshes:'?')+' meshes / '+(out.new.cost?out.new.cost.tris:'?')+' triangles vs '+(out.old.cost?out.old.cost.meshes:'?')+' meshes / '+(out.old.cost?out.old.cost.tris:'?')+' triangles)';
  fs.writeFileSync(path.join(__dirname,'evidence','performance-comparison.json'),JSON.stringify(out,null,2));
  console.log(JSON.stringify(out,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
