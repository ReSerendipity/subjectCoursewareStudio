const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path');
const out=path.join(__dirname,'evidence');
async function setv(page,id,v){await page.evaluate(([id,v])=>{const el=document.getElementById(id);el.value=String(v);el.dispatchEvent(new Event('input',{bubbles:true}));},[id,v]);await page.waitForTimeout(500);}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
  await page.goto('http://127.0.0.1:8785/');
  await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});
  await page.waitForTimeout(2200);
  await page.locator('#steps [data-stage="5"]').click();await page.waitForTimeout(2300);
  await setv(page,'control-production',110);await setv(page,'control-demand',50);
  await page.screenshot({path:path.join(out,'对照-供给110需求50-库存60-未满足0.png')});
  await page.locator('#steps [data-stage="3"]').click();await page.waitForTimeout(2300);
  await setv(page,'control-production',50);await setv(page,'control-demand',110);
  await page.screenshot({path:path.join(out,'对照-供给50需求110-库存0-未满足60.png')});
  await page.locator('#steps [data-stage="5"]').click();await page.waitForTimeout(2300);
  await setv(page,'control-production',80);await setv(page,'control-demand',80);
  await page.screenshot({path:path.join(out,'对照-供给80需求80-库存0-未满足0.png')});
  console.log(await page.evaluate(()=>[...document.querySelectorAll('#metrics .metric')].map(e=>e.querySelector('span').textContent+'='+e.querySelector('strong').textContent)));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
