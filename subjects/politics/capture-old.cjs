const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path'),url=require('node:url');
const file=path.resolve(__dirname,'../../交付/高中政治.html'),out=path.join(__dirname,'evidence');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
  await page.goto(url.pathToFileURL(file).href);
  await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:90000});
  await page.waitForTimeout(2000);
  const n=await page.locator('#steps button').count();
  await page.screenshot({path:path.join(out,'before-overview.png')});
  for(const i of [1,3]){if(i<n){await page.locator('#steps [data-stage="'+i+'"]').click();await page.waitForTimeout(1800);await page.screenshot({path:path.join(out,'before-stage-'+i+'.png')});}}
  console.log(JSON.stringify(await page.evaluate(()=>{let m=0,t=0,tx=0;lessonApp.scene.traverse(o=>{if(o.isMesh){m++;if(o.material&&o.material.map)tx++;t+=((o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3)*(o.isInstancedMesh?o.count:1);}});return{stages:document.querySelectorAll('#steps button').length,meshes:m,triangles:Math.round(t),textured:tx};})));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
