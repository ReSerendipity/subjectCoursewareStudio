const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const fs=require('node:fs'),path=require('node:path');
const out=path.join(__dirname,'evidence');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});try{const page=await browser.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});page.on('pageerror',e=>console.log('PAGEERROR',e.message));page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,900));});await page.goto('http://127.0.0.1:8782/');await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:90000});await page.waitForTimeout(2200);const tag=process.argv[2]||'v1';
 await page.screenshot({path:path.join(out,tag+'-overview.png')});
 console.log(await page.evaluate(()=>{const root=lessonApp.scene;let meshes=0,tris=0,textured=0;root.traverse(o=>{if(o.isMesh){meshes++;if(o.material&&o.material.map)textured++;tris+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});return{ready:document.documentElement.dataset.ready,meshes,tris:Math.round(tris),textured,draw:lessonApp.renderer.info.render,objects:(()=>{let n=0;root.traverse(()=>n++);return n;})()};}));
 if(process.argv.includes('--all')){
  for(let i=0;i<8;i++){await page.locator('#steps [data-stage="'+i+'"]').click();await page.waitForTimeout(1600);if(!(await page.locator('#run').getAttribute('aria-pressed')==='true'))await page.locator('#run').click();await page.waitForTimeout(1100);await page.screenshot({path:path.join(out,tag+'-stage-'+i+'.png')});}
  await page.locator('#steps [data-stage="7"]').click();await page.waitForTimeout(1200);
  await page.locator('[data-control="co2"]').fill('0');await page.locator('[data-control="co2"]').dispatchEvent('input');await page.waitForTimeout(5200);await page.screenshot({path:path.join(out,tag+'-contrast-co2-0.png')});
  await page.locator('[data-control="co2"]').fill('65');await page.locator('[data-control="co2"]').dispatchEvent('input');
  await page.locator('[data-control="temp"]').fill('50');await page.locator('[data-control="temp"]').dispatchEvent('input');await page.waitForTimeout(2600);await page.screenshot({path:path.join(out,tag+'-contrast-temp-50c.png')});
  await page.locator('[data-control="temp"]').fill('25');await page.locator('[data-control="temp"]').dispatchEvent('input');
  await page.locator('[data-control="light"]').fill('0');await page.locator('[data-control="light"]').dispatchEvent('input');await page.waitForTimeout(3000);await page.screenshot({path:path.join(out,tag+'-contrast-light-0.png')});
  await page.locator('#reset').click();await page.waitForTimeout(1200);
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(1500);await page.screenshot({path:path.join(out,tag+'-mobile.png')});
 }
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
