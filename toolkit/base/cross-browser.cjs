const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium,firefox,webkit}=require('playwright');
const lessons=require('./lesson-data.cjs');
const out=path.resolve(__dirname,'../verification');
const delivery=path.resolve(__dirname,'../../交付');
const results=[];
(async()=>{
 for(const [name,engine]of [['firefox',firefox],['webkit',webkit]]){
  let browser;try{browser=await engine.launch({headless:true});}catch(e){results.push({browser:name,status:'unavailable',error:e.message});continue;}
  for(const lesson of lessons){const context=await browser.newContext({viewport:{width:1024,height:768},offline:name!=='webkit'});const page=await context.newPage(),errors=[],external=[];page.on('pageerror',e=>errors.push(e.message));await context.route(/^https?:/,route=>{external.push(route.request().url());return route.abort();});try{
   await page.goto(pathToFileURL(path.join(delivery,lesson.subject+'.html')).href);await context.setOffline(true);await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:30000});assert.deepEqual(external,[]);
   assert.equal(await page.locator('h1').innerText(),lesson.title);await page.locator('#next').click();assert.equal(await page.locator('#stage-title').innerText(),lesson.stages[1].title);await page.locator('#run').click();await page.waitForFunction(()=>window.lessonApp.state.elapsed>.1);await page.locator('#run').click();await page.locator('#reset').click();
   const desktopReady=await page.evaluate(()=>window.lessonApp.renderer.info.render.triangles>0);assert.equal(desktopReady,true);
   await page.setViewportSize({width:390,height:844});await page.waitForTimeout(200);assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.locator('#next').click();await page.locator('#collapse-panel').click();assert.equal(await page.locator('#collapse-panel').getAttribute('aria-expanded'),'false');await page.locator('#collapse-panel').click();assert.ok(await page.locator('#run').isVisible());
   await page.screenshot({path:path.join(out,lesson.id+'-'+name+'-mobile.png')});assert.deepEqual(errors,[]);assert.deepEqual(external,[]);results.push({browser:name,subject:lesson.subject,status:'pass',offline:true,offlineBeforeNavigation:name!=='webkit',httpRequestsBlocked:true,externalRequests:external.length,tablet:true,mobile:true,errors});console.log(name,lesson.subject,'PASS');
  }catch(e){results.push({browser:name,subject:lesson.subject,status:'fail',error:e.message,errors});console.log(name,lesson.subject,'FAIL',e.message);await page.screenshot({path:path.join(out,lesson.id+'-'+name+'-failure.png')}).catch(()=>{});}finally{await context.close();}}
  await browser.close();
 }
 const chrome=await chromium.launch({channel:'chrome',headless:true});
 for(const lesson of lessons){const context=await chrome.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const page=await context.newPage();try{
  await page.goto(pathToFileURL(path.join(delivery,lesson.subject+'.html')).href);await page.waitForFunction(()=>document.documentElement.dataset.ready==='true');await page.locator('#collapse-panel').tap();
  await page.waitForFunction(()=>document.getElementById('panel').getBoundingClientRect().height<50);
  const points=await page.evaluate(()=>{for(let y=210;y<=370;y+=20)if([120,260].every(x=>document.elementFromPoint(x,y)?.id==='world'))return{x1:120,x2:260,y};return null;});assert.ok(points,'Both touch contacts must target the canvas, not a label');
  const cdp=await context.newCDPSession(page),before=await page.evaluate(()=>window.lessonApp.camera.position.toArray());
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:points.x1,y:points.y,id:0},{x:points.x2,y:points.y,id:1}]});
  for(let i=1;i<=8;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:points.x1-i*5,y:points.y,id:0},{x:points.x2+i*5,y:points.y,id:1}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await page.waitForTimeout(350);const after=await page.evaluate(()=>window.lessonApp.camera.position.toArray());assert.ok(before.some((v,i)=>Math.abs(v-after[i])>.2),'Pinch must zoom camera');
  await page.locator('#collapse-panel').tap();await page.locator('#next').tap();assert.equal(await page.evaluate(()=>window.lessonApp.state.stage),1);await page.locator('#run').tap();await page.waitForFunction(()=>window.lessonApp.state.elapsed>.1);await page.locator('#run').tap();
  await page.setViewportSize({width:320,height:568});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);assert.ok(await page.locator('#run').isVisible());await page.setViewportSize({width:844,height:390});await page.locator('#next').tap();assert.equal(await page.evaluate(()=>window.lessonApp.state.stage),2);assert.ok(await page.locator('#run').isVisible());
  results.push({browser:'chrome-touch',subject:lesson.subject,status:'pass',pinch:true,tap:true,smallScreen:true,landscape:true});console.log('touch',lesson.subject,'PASS');
 }catch(e){results.push({browser:'chrome-touch',subject:lesson.subject,status:'fail',error:e.message});console.log('touch',lesson.subject,'FAIL',e.message);}finally{await context.close();}}
 await chrome.close();fs.writeFileSync(path.join(out,'cross-browser-results.json'),JSON.stringify(results,null,2));if(results.some(x=>x.status==='fail'))process.exitCode=1;
})().catch(e=>{console.error(e);fs.writeFileSync(path.join(out,'cross-browser-results.json'),JSON.stringify(results,null,2));process.exitCode=1;});
