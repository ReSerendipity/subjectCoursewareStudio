const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');const {pathToFileURL}=require('node:url');
const lesson=require('./lesson-data.cjs');
const output=path.join(__dirname,'evidence'),file=path.resolve(__dirname,'../../课件/高中-历史-工业革命.html');
const setYear=async(page,v)=>{await page.locator('[data-control="year"]').fill(String(v));await page.locator('[data-control="year"]').dispatchEvent('input');};
const setSpeed=async(page,v)=>{await page.locator('[data-control="speed"]').fill(String(v));await page.locator('[data-control="speed"]').dispatchEvent('input');};
(async()=>{assert.ok(fs.existsSync(file),'History deliverable has not been built');
 const browser=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});
 const errors=[],external=[];
 try{
  const context=await browser.newContext({viewport:{width:1440,height:1080},offline:true});
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:90000});
  assert.equal(await page.locator('h1').innerText(),lesson.title,'deliverable title');
  assert.equal(await page.locator('#steps button').count(),lesson.stages.length,'one navigation button per stage');

  const sig=await page.evaluate(()=>{const s=document.getElementById('hist-signature');return {exists:!!s,cards:document.querySelectorAll('#hist-cards .hist-card').length,axis:!!document.getElementById('hist-axis'),lanes:document.querySelectorAll('.hist-lane').length,nodes:document.querySelectorAll('.hist-node').length};});
  assert.ok(sig.exists,'signature timeline must be mounted');
  assert.equal(sig.cards,lesson.events.length,'every source card must exist');
  assert.equal(sig.lanes,3,'causal track needs technology / organisation / society lanes');
  assert.ok(sig.nodes>=3,'causal lanes must carry content');

  const laneShapes=new Set();
  for(let i=0;i<lesson.stages.length;i++){
   await page.locator('#steps [data-stage="'+i+'"]').click();
   assert.equal(await page.evaluate(()=>lessonApp.state.stage),i,'stage index must follow the click');
   assert.ok((await page.locator('#stage-title').innerText()).length>3,'stage '+i+' needs a title');
   assert.equal(await page.locator('#hist-feature').getAttribute('data-year'),String(lesson.stageEvent[i]),'stage '+i+' must light its own year card');
   laneShapes.add(await page.evaluate(()=>[...document.querySelectorAll('.hist-lane')].map(l=>l.querySelectorAll('.hist-node').length).join('-')));
  }
  assert.ok(laneShapes.size>=5,'the causal track must re-shape itself as the story advances');
  await page.locator('#steps [data-stage="7"]').click();
  assert.equal(await page.locator('#hist-impact').isHidden(),false,'cost/credit panel must show on the impact stage');
  assert.ok(await page.locator('#hist-impact .hist-tag').count()>=5,'impact tags must render');
  await page.locator('#steps [data-stage="3"]').click();
  assert.equal(await page.locator('#hist-impact').isHidden(),true,'impact tags must stay off other stages');

  const labelCount=async()=>page.evaluate(()=>[...document.querySelectorAll('.scene-label')].filter(b=>!b.hidden&&b.offsetParent!==null).map(b=>b.textContent.trim()));
  await page.locator('#steps [data-stage="0"]').click();await page.waitForTimeout(2200);
  const overview=await labelCount();
  assert.ok(overview.length>=4,'the overview must carry its landmark labels, got '+overview.join('/'));
  assert.ok(!overview.some(t=>/竖井与卷扬机|斯托克顿|克莱蒙特|查德威克/.test(t)),'stage detail labels must not leak into the overview: '+overview.join('/'));
  await page.locator('#steps [data-stage="4"]').click();await page.waitForTimeout(2200);
  const rail=await labelCount();
  assert.ok(rail.some(t=>t.includes('斯托克顿')),'the rail stage must label the railway, got '+rail.join('/'));
  assert.ok(!rail.some(t=>t.includes('汽船 · 1807')),'overview labels must not leak into the rail stage');
  const overviewLabels=overview.length,railLabels=rail;

  await page.locator('#steps [data-stage="0"]').click();
  await setYear(page,1765);
  const millAt1765=await page.evaluate(()=>{const o=lessonApp.scene.getObjectByName('textile-mill');return o?o.visible:null;});
  assert.equal(millAt1765,false,'the mill must stay hidden before 1771');
  assert.equal(await page.locator('#hist-year').innerText(),'1765','signature must echo the year');
  assert.equal((await page.locator('#metrics .metric').first().locator('strong').innerText()).replace(/\s/g,''),'1765年','metric must echo the year');
  const hidden1765=await page.evaluate(()=>{const n={};document.querySelectorAll('#hist-cards .hist-card').forEach(c=>{if(!c.hidden)n[c.dataset.year]=1;});return Object.keys(n).length;});
  await setYear(page,1848);
  const shown1848=await page.evaluate(()=>{const n={};document.querySelectorAll('#hist-cards .hist-card').forEach(c=>{if(!c.hidden)n[c.dataset.year]=1;});return Object.keys(n).length;});
  assert.ok(shown1848>hidden1765,'source cards must unlock as the year advances');
  const featureClass=await page.locator('#hist-feature').getAttribute('class');
  assert.ok(!/pending/.test(featureClass||''),'the 1848 card must be live at 1848');
  assert.equal(await page.evaluate(()=>lessonApp.scene.getObjectByName('steamboat').visible),true,'the steamer must be on the river by 1848');
  assert.equal(await page.evaluate(()=>lessonApp.scene.getObjectByName('railway').visible),true,'the railway must be open by 1848');
  await setYear(page,1770);
  assert.equal(await page.evaluate(()=>lessonApp.state.values.year),1770);
  assert.equal(await page.evaluate(()=>lessonApp.scene.getObjectByName('textile-mill').visible),false,'the mill must hide again at 1770');
  await setYear(page,1771);
  assert.equal(await page.evaluate(()=>lessonApp.scene.getObjectByName('textile-mill').visible),true,'the mill must appear in 1771');

  await page.locator('#run').click();
  await page.waitForFunction(()=>lessonApp.state.elapsed>.3,null,{timeout:15000});
  await page.locator('#run').click();
  const frozen=await page.evaluate(()=>lessonApp.state.elapsed);
  await page.waitForTimeout(400);
  assert.equal(await page.evaluate(()=>lessonApp.state.elapsed),frozen,'pause must freeze the run clock');
  const wheelAt=async()=>page.evaluate(()=>{const o=lessonApp.scene.getObjectByName('flywheel');return o?o.rotation.z:null;});
  await setYear(page,1840);
  assert.equal(await page.evaluate(()=>lessonApp.scene.getObjectByName('watt-engine').visible),true,'the engine house must be running for the speed probe');
  await setSpeed(page,0);await page.locator('#run').click();
  const w0a=await wheelAt();await page.waitForTimeout(900);const w0b=await wheelAt();await page.locator('#run').click();
  await setSpeed(page,100);await page.locator('#run').click();
  const w1a=await wheelAt();await page.waitForTimeout(900);const w1b=await wheelAt();await page.locator('#run').click();
  const slow=Math.abs(w0b-w0a),fast=Math.abs(w1b-w1a);
  assert.ok(slow>=0&&fast>slow,'a faster speed setting must advance the machinery further');

  await setYear(page,1830);
  const sceneProfile=await page.evaluate(()=>{const root=lessonApp.scene;let textured=0,triangles=0,meshes=0;root.traverse(o=>{if(o.isMesh){meshes++;if(o.material.map)textured++;const g=o.geometry;triangles+=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});return {textured,triangles:Math.round(triangles),meshes};});
  assert.ok(sceneProfile.meshes>800,'built deliverable must carry the dense scene, got '+sceneProfile.meshes);
  assert.ok(sceneProfile.textured>100,'textured materials must reach the geometry, got '+sceneProfile.textured);
  assert.ok(sceneProfile.triangles>150000,'geometry budget, got '+sceneProfile.triangles);

  await page.locator('#reset').click();
  await page.setViewportSize({width:390,height:844});
  await page.locator('#next').click();
  assert.equal(await page.evaluate(()=>lessonApp.state.stage),1,'next must advance on mobile');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'mobile must not overflow horizontally');
  const mob=await page.evaluate(()=>{const s=document.getElementById('hist-signature');const r=s.getBoundingClientRect();const sc=document.getElementById('panel-scroll');return {top:r.top,height:r.height,scrollable:sc.scrollHeight>sc.clientHeight,yearVisible:(()=>{const y=document.querySelector('[data-control="year"]').getBoundingClientRect();return y.top<innerHeight&&y.bottom>0;})()};});
  assert.ok(mob.height>150,'signature must render on mobile');
  assert.ok(mob.scrollable,'the panel must scroll to reveal the rest');
  assert.ok(mob.yearVisible,'the year control must stay reachable on mobile');
  await page.locator('#run').click();await page.waitForFunction(()=>lessonApp.state.elapsed>.1,null,{timeout:15000});await page.locator('#run').click();
  await page.screenshot({path:path.join(output,'verified-mobile.png')});

  await page.setViewportSize({width:1440,height:1080});
  await page.locator('#steps [data-stage="0"]').click();await page.waitForTimeout(1600);
  const p0=await page.evaluate(()=>lessonApp.camera.position.toArray());
  await page.mouse.move(500,570);await page.mouse.down();await page.mouse.move(640,570,{steps:12});await page.mouse.up();
  await page.waitForTimeout(700);
  const p1=await page.evaluate(()=>lessonApp.camera.position.toArray());
  assert.ok(p0.some((x,i)=>Math.abs(x-p1[i])>.3),'drag must orbit the valley');
  await page.mouse.wheel(0,-200);await page.waitForTimeout(700);
  const p2=await page.evaluate(()=>lessonApp.camera.position.toArray());
  assert.ok(p1.some((x,i)=>Math.abs(x-p2[i])>.3),'wheel must zoom');
  await page.locator('#reset').click();await page.waitForTimeout(1800);
  const p3=await page.evaluate(()=>lessonApp.camera.position.toArray());
  assert.ok(p3.every((x,i)=>Math.abs(x-p0[i])<1.5),'reset must restore the overview framing');
  await page.screenshot({path:path.join(output,'final-overview.png')});
  for(let i=0;i<lesson.stages.length;i++){await page.locator('#steps [data-stage="'+i+'"]').click();await page.waitForTimeout(1900);await page.screenshot({path:path.join(output,'final-stage-'+(i+1)+'.png')});}

  assert.deepEqual(errors,[],'page errors: '+errors.join(' | '));
  assert.deepEqual(external,[],'offline file must not reach the network: '+external.join(' | '));
  const baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'baseline.json'),'utf8'));
  const root=path.resolve(__dirname,'../..');
  for(const [f,hash] of Object.entries(baseline))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex'),hash,'Original changed: '+f);
  const result={offline:true,file:path.relative(root,file).replace(/\\/g,'/'),bytes:fs.statSync(file).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'),
   externalRequests:external.length,errors,stages:lesson.stages.length,pauseFreezesClock:true,speedChangesMachinery:true,yearGating:true,sourceCardsUnlock:true,impactTags:true,signatureMobile:mob,labels:{overview:overviewLabels,rail:railLabels.length,railTexts:railLabels},
   orbit:true,wheel:true,reset:true,mobile:true,oldFilesUnchanged:Object.keys(baseline).length,profile:sceneProfile,visualAcceptance:'pending-user-review'};
  fs.writeFileSync(path.join(output,'functional-verification.json'),JSON.stringify(result,null,2));
  console.log(JSON.stringify(result,null,2));
  await context.close();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
