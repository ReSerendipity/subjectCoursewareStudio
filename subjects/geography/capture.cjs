const {chromium}=require('../build/node_modules/playwright');const fs=require('node:fs'),path=require('node:path');
const out=path.join(__dirname,'evidence');
async function pageFor(browser,w,h){const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});page.on('pageerror',e=>console.log('PAGEERROR',e.message));page.on('console',m=>{if(m.type()==='error')console.log('CONSOLE',m.text().slice(0,900));});page.on('requestfailed',r=>console.log('REQFAIL',r.url()));await page.goto('http://127.0.0.1:8784/');await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await page.waitForTimeout(2400);return page;}
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});try{const tag=process.argv[2]||'v1';
 const specs=[['overview',null],['stage-1',1],['stage-2',2],['stage-3',3],['stage-4',4],['stage-5',5],['stage-6',6],['stage-7',7]];
 for(const spec of specs){
  const page=await pageFor(browser,1440,1080);if(spec[1]!==null){await page.locator('#steps [data-stage="'+spec[1]+'"]').click();await page.waitForTimeout(2400);}await page.mouse.move(700,520);await page.mouse.move(730,540);await page.waitForTimeout(450);await page.screenshot({path:path.join(out,tag+'-'+spec[0]+'.png')});
  if(spec[0]==='overview')console.log(await page.evaluate(()=>({stage:lessonApp.state.stage,title:document.getElementById('stage-title')?.textContent,metrics:[...document.querySelectorAll('#metrics .metric')].map(m=>m.innerText.replace(/\n/g,':')),cam:lessonApp.camera.position.toArray().map(v=>+v.toFixed(1)),split:document.querySelector('#splitter')?.innerText.replace(/\n/g,' | '),renderer:(()=>{const gl=lessonApp.renderer.getContext();const ext=gl.getExtension('WEBGL_debug_renderer_info');return ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'';})()})));
  await page.close();
 }
 const pm=await pageFor(browser,390,844);await pm.mouse.move(195,420);await pm.mouse.move(210,440);await pm.waitForTimeout(500);await pm.screenshot({path:path.join(out,tag+'-mobile.png')});
 console.log(await pm.evaluate(()=>({ready:document.documentElement.dataset.ready,stage:lessonApp.state.stage,sw:document.documentElement.scrollWidth,iw:innerWidth,panel:document.getElementById('panel').getBoundingClientRect().toJSON(),cam:lessonApp.camera.position.toArray().map(v=>+v.toFixed(1))})));
 await pm.close();}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
