const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path');
const out=path.join(__dirname,'evidence');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});
 try{
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
  page.on('pageerror',e=>console.log('PAGEERROR',e.message));
  await page.goto('http://127.0.0.1:8785/');
  await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});
  await page.waitForTimeout(2200);
  for(let i=0;i<7;i++){
   await page.locator('#steps [data-stage="'+i+'"]').click();
   await page.waitForTimeout(2300);
   await page.screenshot({path:path.join(out,'mobile-stage-'+i+'.png')});
  }
  console.log('ok');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
