const {chromium}=require('../build/node_modules/playwright');const fs=require('node:fs'),path=require('node:path');
const out=path.join(__dirname,'evidence');
async function pageFor(browser,w,h){const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});page.on('pageerror',e=>console.log('PAGEERROR',e.message));page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,600));});await page.goto('http://127.0.0.1:8783/');await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await page.waitForTimeout(1900);return page;}
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});try{const tag=process.argv[2]||'v1';
 for(const spec of [['overview',null],['stage-1',1],['stage-2',2],['stage-3',3],['stage-4',4],['stage-5',5],['stage-6',6],['stage-7',7]]){
  const page=await pageFor(browser,1440,1080);if(spec[1]!==null){await page.locator('#steps [data-stage="'+spec[1]+'"]').click();await page.waitForTimeout(2000);}await page.mouse.move(650,500);await page.mouse.move(690,520);await page.waitForTimeout(500);await page.screenshot({path:path.join(out,tag+'-'+spec[0]+'.png')});await page.close();
 }
 const pm=await pageFor(browser,390,844);await pm.mouse.move(195,380);await pm.mouse.move(210,400);await pm.waitForTimeout(500);await pm.screenshot({path:path.join(out,tag+'-mobile.png')});
 console.log(await pm.evaluate(()=>({ready:document.documentElement.dataset.ready,stage:lessonApp.state.stage,title:document.getElementById('stage-title')?.textContent,sw:document.documentElement.scrollWidth,iw:innerWidth,sig:document.getElementById('hist-signature')?.getBoundingClientRect().toJSON()})));
 await pm.close();}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
