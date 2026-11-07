const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path');
const out=path.join(__dirname,'evidence');
async function setv(page,id,v){await page.evaluate(([id,v])=>{const el=document.getElementById(id);el.value=String(v);el.dispatchEvent(new Event('input',{bubbles:true}));},[id,v]);await page.waitForTimeout(700);}
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
  await page.goto('http://127.0.0.1:8785/');
  await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});
  await page.waitForTimeout(2200);
  // inventory: supply 110 > demand 50
  await page.locator('#steps [data-stage="5"]').click();await page.waitForTimeout(2400);
  await setv(page,'control-production',110);await setv(page,'control-demand',50);
  await page.screenshot({path:path.join(out,'data-inventory-stage5.png')});
  await page.locator('#steps [data-stage="0"]').click();await page.waitForTimeout(2400);
  await page.screenshot({path:path.join(out,'data-inventory-overview.png')});
  // unmet: demand 110 > supply 50
  await page.locator('#steps [data-stage="3"]').click();await page.waitForTimeout(2400);
  await setv(page,'control-production',50);await setv(page,'control-demand',110);
  await page.screenshot({path:path.join(out,'data-unmet-stage3.png')});
  await page.locator('#steps [data-stage="5"]').click();await page.waitForTimeout(2400);
  await page.screenshot({path:path.join(out,'data-unmet-stage5.png')});
  // low capacity: income 40, saving 40 -> 24
  await page.locator('#steps [data-stage="4"]').click();await page.waitForTimeout(2400);
  await setv(page,'control-demand',80);await setv(page,'control-income',40);await setv(page,'control-saving',40);
  await page.screenshot({path:path.join(out,'data-capacity-low-stage4.png')});
  console.log(await page.evaluate(()=>({values:lessonApp.state.values,metrics:[...document.querySelectorAll('#metrics .metric')].map(m=>m.textContent.replace(/\s+/g,' ').trim())})));
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
