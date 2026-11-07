const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path');
const out=path.join(__dirname,'evidence');
(async()=>{const tag=process.argv[2]||'spot';const stages=(process.argv[3]||'0').split(',').map(Number);
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});
try{const page=await browser.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
page.on('pageerror',e=>console.log('PAGEERROR',e.message));page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,600));});
await page.goto('http://127.0.0.1:8782/');await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:90000});await page.waitForTimeout(2200);
for(const i of stages){await page.locator('#steps [data-stage="'+i+'"]').click();await page.waitForTimeout(2400);
if(process.argv.includes('--play')&&!(await page.locator('#run').getAttribute('aria-pressed')==='true')){await page.locator('#run').click();await page.waitForTimeout(1400);}
await page.screenshot({path:path.join(out,tag+'-stage-'+i+'.png')});console.log('shot',i);}
if(process.argv.includes('--mobile')){await page.locator('#steps [data-stage="0"]').click();await page.setViewportSize({width:390,height:844});await page.waitForTimeout(2000);await page.screenshot({path:path.join(out,tag+'-mobile.png')});console.log('shot mobile');}
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
