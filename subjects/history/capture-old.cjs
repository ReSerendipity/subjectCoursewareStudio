const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path'),fs=require('node:fs');const {pathToFileURL}=require('node:url');
const out=path.join(__dirname,'evidence'),old=path.resolve(__dirname,'../../交付/高中历史.html');
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});
 try{fs.mkdirSync(out,{recursive:true});
  const page=await browser.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
  page.on('pageerror',e=>console.log('PAGEERROR',e.message.slice(0,200)));
  await page.goto(pathToFileURL(old).href);
  await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});
  await page.waitForTimeout(2600);
  await page.screenshot({path:path.join(out,'before-overview.png')});
  const n=await page.locator('#steps button').count();
  for(let i=1;i<Math.min(n,8);i++){await page.locator('#steps button').nth(i).click();await page.waitForTimeout(2200);await page.screenshot({path:path.join(out,'before-stage-'+(i+1)+'.png')});}
  await page.setViewportSize({width:390,height:844});await page.waitForTimeout(1500);
  await page.screenshot({path:path.join(out,'before-mobile.png')});
  console.log(JSON.stringify({file:path.basename(old),stageButtons:n}));
  await page.close();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
