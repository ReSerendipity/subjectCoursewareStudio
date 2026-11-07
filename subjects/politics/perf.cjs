const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path'),url=require('node:url'),fs=require('node:fs');
const files={old:path.resolve(__dirname,'../../交付/高中政治.html'),new:path.resolve(__dirname,'../../课件/高中-政治-社会再生产.html')};
async function measure(browser,file){
 const page=await browser.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
 await page.goto(url.pathToFileURL(file).href);
 await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:90000});
 await page.waitForTimeout(2500);
 await page.evaluate(()=>{const r=document.getElementById('run');if(r&&!r.disabled&&!r.getAttribute('aria-pressed'))r.click();});
 await page.waitForTimeout(900);
 const batches=[];
 for(let k=0;k<3;k++){
  const deltas=await page.evaluate(()=>new Promise(res=>{const t=[];let last=performance.now(),n=0;const step=now=>{t.push(now-last);last=now;if(++n<61)requestAnimationFrame(step);else res(t.slice(1));};requestAnimationFrame(step);}));
  deltas.sort((a,b)=>a-b);batches.push(deltas[Math.floor(deltas.length/2)]);
 }
 const stats=await page.evaluate(()=>{
  const s=window.lessonApp&&lessonApp.scene,m=window.lessonApp&&lessonApp.renderer;
  let meshes=0,triangles=0,instances=0,textured=0;
  if(s)s.traverse(o=>{if(o.isMesh){meshes++;if(o.material&&o.material.map)textured++;if(o.isInstancedMesh)instances+=o.count;triangles+=((o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3)*(o.isInstancedMesh?o.count:1);}});
  const info=m?m.info.render:null;const gl=m?m.getContext():null;const ext=gl?gl.getExtension('WEBGL_debug_renderer_info'):null;
  return {sceneMeshes:meshes,sceneTriangles:Math.round(triangles),instancedCrates:instances,texturedMaterials:textured,drawCalls:info?info.calls:null,renderedTriangles:info?info.triangles:null,programs:gl&&m?m.info.programs.length:null,gpu:ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):''};
 });
 await page.close();
 return {batches,stats};
}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});
 try{
  const out={method:'median rAF interval, 3x60 frames at 1440x1080, opening view, loop animation running, offline file://, same GPU',old:{},new:{}};
  const collected={old:null,new:null};
  for(const key of ['old','new','old','new','old','new']){const r=await measure(browser,files[key]);out[key].batches=(out[key].batches||[]).concat(r.batches);collected[key]=r.stats;}
  for(const key of ['old','new']){
   const b=out[key].batches.map(Number).sort((a,b)=>a-b);
   out[key].medianMs=+b[Math.floor(b.length/2)].toFixed(2);
   out[key].minMs=+b[0].toFixed(2);
   out[key].maxMs=+b[b.length-1].toFixed(2);
   out[key].approxFps=+(1000/out[key].medianMs).toFixed(1);
   out[key].scene=collected[key];
   delete out[key].batches;
  }
  out.comparison={frameTimeDeltaMs:+(out.new.medianMs-out.old.medianMs).toFixed(2),fpsRatio:+(out.old.medianMs/out.new.medianMs).toFixed(2),sceneDetailRatio:+(out.new.scene.sceneMeshes/Math.max(1,out.old.scene.sceneMeshes)).toFixed(2)};
  fs.writeFileSync(path.join(__dirname,'evidence/performance-materials.json'),JSON.stringify(out,null,2));
  console.log(JSON.stringify(out,null,2));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
