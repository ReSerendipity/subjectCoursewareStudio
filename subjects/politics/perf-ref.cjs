const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path'),url=require('node:url');
const file=path.resolve(__dirname,'../../化学样板/高中化学.html');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});
 try{
 const page=await browser.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
 await page.goto(url.pathToFileURL(file).href);
 await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:90000});
 await page.waitForTimeout(2500);
 await page.evaluate(()=>{const r=document.getElementById('run');if(r&&!r.disabled&&!r.getAttribute('aria-pressed'))r.click();});
 await page.waitForTimeout(900);
 const b=[];
 for(let k=0;k<3;k++){const d=await page.evaluate(()=>new Promise(res=>{const t=[];let last=performance.now(),n=0;const step=now=>{t.push(now-last);last=now;if(++n<61)requestAnimationFrame(step);else res(t.slice(1));};requestAnimationFrame(step);}));d.sort((a,b)=>a-b);b.push(d[Math.floor(d.length/2)]);}
 const s=await page.evaluate(()=>{let m=0,tr=0,tx=0;lessonApp.scene.traverse(o=>{if(o.isMesh){m++;if(o.material&&o.material.map)tx++;tr+=((o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3)*(o.isInstancedMesh?o.count:1);}});return{meshes:m,triangles:Math.round(tr),textured:tx};});
 b.sort((a,c)=>a-c);
 console.log(JSON.stringify({file:'化学样板 medianMs',medianMs:+b[Math.floor(b.length/2)].toFixed(2),fps:+(1000/b[Math.floor(b.length/2)]).toFixed(1),scene:s}));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
