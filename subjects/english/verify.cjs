const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{pathToFileURL}=require('node:url');
const out=path.join(__dirname,'evidence'),repo=path.resolve(__dirname,'../..'),file=path.join(repo,'课件/高中-英语-定语从句.html');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function pageFor(browser,w,h){
 const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});const errors=[],external=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 page.on('request',r=>{const u=r.url();if(!/^(file|data|blob):/.test(u))external.push(u);});
 await page.goto(pathToFileURL(file).href);await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await page.waitForTimeout(1600);return {page,errors,external};
}
const stageFacts=[];
(async()=>{const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const {page,errors,external}=await pageFor(browser,1440,1080);
  assert.match(await page.locator('h1').innerText(),/定语从句/);
  assert.equal(await page.locator('#steps button').count(),7);
  assert.equal(await page.locator('#subject').innerText(),'高中英语');
  assert.equal(await page.locator('#formula-title').innerText(),'句法与规则');
  assert.equal(await page.locator('#cutaway').isVisible(),false);
  for(let i=0;i<7;i++){
   await page.locator('#steps [data-stage="'+i+'"]').click();await page.waitForTimeout(900);
   const f=await page.evaluate(()=>{
    const vis=[...document.querySelectorAll('.scene-label')].filter(e=>e.style.display!=='none').map(e=>({t:e.textContent.trim(),s:e.dataset.stage}));
    return {stage:lessonApp.state.stage,title:document.getElementById('stage-title').innerText,heading:document.querySelector('.stage-heading h3').innerText,metrics:[...document.querySelectorAll('#metrics .metric strong')].map(e=>e.textContent),feedback:document.getElementById('feedback').innerText,sentence:document.getElementById('en-sentence').innerText,status:document.getElementById('en-status').innerText,kind:document.getElementById('en-kind').innerText,on:[...document.querySelectorAll('#en-matrix .cell.on')].map(e=>e.dataset.row+'/'+e.dataset.col),labels:vis,feedbackClass:document.getElementById('feedback').className,scroll:[document.documentElement.scrollWidth,innerWidth]};
   });
   assert.equal(f.stage,i);assert.ok(f.title.length>3);assert.equal(f.metrics.length,3);assert.ok(f.sentence.length>10);assert.ok(f.status==='成立'||f.status==='不成立');
   if(i===0){assert.equal(f.labels.filter(x=>x.s!=='0').length,0,'overview must not show detail labels');assert.ok(f.labels.length>=1);}else{assert.ok(f.labels.length>=1,'stage '+i+' needs a visible label');assert.equal(f.labels.filter(x=>x.s!=='0'&&x.s!==String(i)).length,0,'label stage leak '+i);}
   stageFacts.push(f);
  }
  // wheel / turret / comma gate / clause carriage / validity edge
  await page.locator('#steps [data-stage="4"]').click();await page.waitForTimeout(900);
  assert.equal(await page.locator('[data-control="antecedent"]').inputValue(),'place');
  assert.equal(await page.locator('[data-control="pronoun"]').inputValue(),'where');
  let s4=await page.evaluate(()=>({values:lessonApp.state.values,pointer:lessonApp.scene.getObjectByName('role-pointer').rotation.z,status:document.getElementById('en-status').innerText,kind:document.getElementById('en-kind').innerText,on:[...document.querySelectorAll('#en-matrix .cell.on')].map(e=>e.dataset.row+'/'+e.dataset.col),sentence:document.getElementById('en-sentence').innerText}));
  assert.equal(s4.status,'成立');assert.deepEqual(s4.on,['place/adverbial']);assert.match(s4.sentence,/where we first met/);
  await page.locator('[data-control="pronoun"]').selectOption('which');await page.waitForTimeout(900);
  const s4b=await page.evaluate(()=>({values:lessonApp.state.values,pointer:lessonApp.scene.getObjectByName('role-pointer').rotation.z,role:document.getElementById('en-sentence').innerText,on:[...document.querySelectorAll('#en-matrix .cell.on')].map(e=>e.dataset.row+'/'+e.dataset.col),status:document.getElementById('en-status').innerText}));
  assert.equal(s4b.values.pronoun,'which');assert.notEqual(s4b.pointer,s4.pointer,'role pointer must follow object role');assert.deepEqual(s4b.on,['place/object']);assert.match(s4b.role,/which we visited/);
  await page.locator('[data-control="clause"]').selectOption('nonrestrictive');await page.waitForTimeout(900);
  const s4c=await page.evaluate(()=>({kind:document.getElementById('en-kind').innerText,status:document.getElementById('en-status').innerText,sentence:document.getElementById('en-sentence').innerText,clauseZ:lessonApp.scene.getObjectByName('clause-rig').position.z,wheel:lessonApp.scene.getObjectByName('pronoun-wheel').visible,turret:lessonApp.scene.getObjectByName('role-turret').visible,gate:lessonApp.scene.getObjectByName('comma-gate').visible,screen:lessonApp.scene.getObjectByName('sentence-board').visible}));
  assert.equal(s4c.kind,'非限制性');assert.equal(s4c.status,'成立');assert.match(s4c.sentence,/, which we visited\./);assert.ok(s4c.clauseZ>4.3);assert.equal(s4c.wheel,false);assert.equal(s4c.turret,true);assert.equal(s4c.gate,false);assert.equal(s4c.screen,false);
  // invalid that + comma
  await page.locator('#steps [data-stage="2"]').click();await page.waitForTimeout(900);
  const w0=await page.evaluate(()=>lessonApp.scene.getObjectByName('pronoun-wheel-disc').rotation.z);
  await page.locator('[data-control="clause"]').selectOption('nonrestrictive');await page.waitForTimeout(900);
  const badFact=await page.evaluate(()=>({status:document.getElementById('en-status').innerText,feedback:document.getElementById('feedback').innerText,edge:lessonApp.scene.getObjectByName('antecedent-edge').material.color.getHex(),wheel:lessonApp.scene.getObjectByName('pronoun-wheel').visible,gate:lessonApp.scene.getObjectByName('comma-gate').visible,on:[...document.querySelectorAll('#en-matrix .cell.on')].length,bad:[...document.querySelectorAll('#en-matrix .cell.on.bad')].length,sent:document.getElementById('en-sentence').innerText}));
  assert.equal(badFact.status,'不成立');assert.match(badFact.feedback,/不能用 that/);assert.equal(badFact.edge,0xa53b2d);assert.equal(badFact.wheel,true);assert.equal(badFact.gate,false);assert.equal(badFact.on,1);assert.equal(badFact.bad,1);
  // comma gate on stage 5
  await page.locator('#steps [data-stage="5"]').click();await page.waitForTimeout(900);
  const gateOpen=await page.evaluate(()=>({left:lessonApp.scene.getObjectByName('comma-gate-left').rotation.z,z:lessonApp.scene.getObjectByName('clause-rig').position.z,kind:document.getElementById('en-kind').innerText,gate:lessonApp.scene.getObjectByName('comma-gate').visible,wheel:lessonApp.scene.getObjectByName('pronoun-wheel').visible}));
  assert.equal(gateOpen.kind,'非限制性');assert.equal(gateOpen.gate,true);assert.equal(gateOpen.wheel,true);assert.ok(gateOpen.left>.3);
  await page.locator('[data-control="clause"]').selectOption('restrictive');await page.waitForTimeout(900);
  const gateShut=await page.evaluate(()=>({left:lessonApp.scene.getObjectByName('comma-gate-left').rotation.z,z:lessonApp.scene.getObjectByName('clause-rig').position.z,kind:document.getElementById('en-kind').innerText,status:document.getElementById('en-status').innerText}));
  assert.equal(gateShut.kind,'限制性');assert.ok(Math.abs(gateShut.left)<.15);assert.ok(gateShut.z<4.3);assert.equal(gateShut.status,'成立');
  // stage 6 visible error/screen/output
  await page.locator('#steps [data-stage="6"]').click();await page.waitForTimeout(900);
  const s6=await page.evaluate(()=>({err:lessonApp.scene.getObjectByName('error-station').visible,out:lessonApp.scene.getObjectByName('output-tray').visible,screen:lessonApp.scene.getObjectByName('sentence-board').visible,gate:lessonApp.scene.getObjectByName('comma-gate').visible,wheel:lessonApp.scene.getObjectByName('pronoun-wheel').visible,turret:lessonApp.scene.getObjectByName('role-turret').visible,title:document.getElementById('stage-title').innerText}));
  assert.equal(s6.err,true);assert.equal(s6.out,true);assert.equal(s6.screen,true);assert.equal(s6.gate,false);assert.equal(s6.wheel,false);assert.equal(s6.turret,false);
  // mobile
  const mobile=await pageFor(browser,390,844);await mobile.page.locator('#steps [data-stage="2"]').click();await mobile.page.waitForTimeout(1100);
  const m=await mobile.page.evaluate(()=>({sw:document.documentElement.scrollWidth,iw:innerWidth,title:document.getElementById('stage-title').innerText,run:!!document.getElementById('run'),selects:document.querySelectorAll('select[data-control]').length,sig:document.getElementById('en-signature').getBoundingClientRect().height,matrix:document.querySelectorAll('#en-matrix .cell').length,errs:document.querySelectorAll('.scene-label').length}));
  assert.equal(m.sw,m.iw);assert.ok(m.title.length>3);assert.equal(m.run,true);assert.equal(m.selects,3);assert.equal(m.matrix,20);assert.ok(m.sig>200);
  await mobile.page.locator('#en-signature').scrollIntoViewIfNeeded();await mobile.page.waitForTimeout(500);await mobile.page.screenshot({path:path.join(out,'verified-mobile.png')});
  // signature card screenshot on desktop
  await page.locator('#steps [data-stage="2"]').click();await page.waitForTimeout(600);await page.locator('[data-control="clause"]').selectOption('nonrestrictive');await page.waitForTimeout(800);await page.locator('#en-signature').scrollIntoViewIfNeeded();await page.waitForTimeout(500);await page.screenshot({path:path.join(out,'verified-signature.png')});
  const sig=await page.evaluate(()=>({cells:document.querySelectorAll('#en-matrix .cell').length,on:document.querySelectorAll('#en-matrix .cell.on').length,status:document.getElementById('en-status').innerText,sentence:document.getElementById('en-sentence').innerText,cls:document.getElementById('en-signature').className}));
  assert.equal(sig.cells,20);assert.equal(sig.on,1);
  // run/pause and reset
  await page.locator('#reset').click();await page.waitForTimeout(900);
  const reset=await page.evaluate(()=>({stage:lessonApp.state.stage,values:lessonApp.state.values,status:document.getElementById('en-status').innerText,run:document.getElementById('run').getAttribute('aria-pressed')}));
  assert.equal(reset.stage,0);assert.deepEqual(reset.values,{antecedent:'person',pronoun:'who',clause:'restrictive'});assert.equal(reset.status,'成立');assert.equal(reset.run,'false');
  await page.locator('#run').click();await page.waitForTimeout(900);
  const playing=await page.evaluate(()=>({p:lessonApp.state.playing,e:lessonApp.state.elapsed,head:lessonApp.scene.getObjectByName('reading-head').visible,text:document.getElementById('run-text').innerText}));
  assert.equal(playing.p,true);assert.ok(playing.e>0);assert.equal(playing.head,true);assert.match(playing.text,/暂停/);
  await page.locator('#run').click();await page.waitForTimeout(120);const e1=await page.evaluate(()=>lessonApp.state.elapsed);await page.waitForTimeout(700);const e2=await page.evaluate(()=>lessonApp.state.elapsed);assert.ok(Math.abs(e2-e1)<.03);assert.equal(await page.evaluate(()=>lessonApp.scene.getObjectByName('reading-head').visible),false);
  // orbit / wheel / reset
  const c0=await page.evaluate(()=>lessonApp.camera.position.toArray());await page.mouse.move(430,700);await page.mouse.down();await page.mouse.move(610,700,{steps:12});await page.mouse.up();await page.waitForTimeout(600);const c1=await page.evaluate(()=>lessonApp.camera.position.toArray());assert.ok(c0.some((v,i)=>Math.abs(v-c1[i])>.3),'drag orbits');
  const r0=await page.evaluate(()=>lessonApp.camera.position.distanceTo(lessonApp.scene.position));await page.mouse.wheel(0,-320);await page.waitForTimeout(500);const r1=await page.evaluate(()=>lessonApp.camera.position.distanceTo(lessonApp.scene.position));assert.ok(Math.abs(r1-r0)>.2,'wheel zooms');
  await page.locator('#reset').click();await page.waitForTimeout(900);assert.equal(await page.evaluate(()=>lessonApp.state.stage),0);
  // profile and backdoors
  const profile=await page.evaluate(()=>{let meshes=0,tris=0,textured=0;const mats=new Set();lessonApp.scene.traverse(o=>{if(o.isMesh){meshes++;mats.add(o.material);if(o.material&&o.material.map)textured++;const p=o.geometry.attributes.position;if(p){let n=(o.geometry.index?o.geometry.index.count:p.count)/3;if(o.isInstancedMesh)n*=o.count;tris+=n;}}});return {meshes,triangles:Math.round(tris),materials:mats.size,textured,environment:!!lessonApp.scene.environment,backdoors:['__model','__view','__state'].filter(k=>k in window)};});
  assert.ok(profile.meshes>600);assert.ok(profile.triangles>100000);assert.ok(profile.textured>30);assert.ok(profile.environment);assert.deepEqual(profile.backdoors,[]);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.deepEqual(mobile.errors,[]);assert.deepEqual(mobile.external,[]);
  // hash guard
  const baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'baseline.json'),'utf8')),protectedMap=JSON.parse(fs.readFileSync(path.join(__dirname,'protected.json'),'utf8'));
  const bad=[];for(const [f,h] of Object.entries(baseline)){const p=path.join(repo,f);if(!fs.existsSync(p)||crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')!==h)bad.push(f);}
  const badP=[];for(const [f,h] of Object.entries(protectedMap)){const p=path.join(repo,f);if(!fs.existsSync(p)||crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')!==h)badP.push(f);}
  assert.deepEqual(bad,[]);assert.deepEqual(badP,[]);
  const buf=fs.readFileSync(file);const result={offline:true,externalRequests:external.length,errors,title:await page.title(),file:path.relative(repo,file).split(path.sep).join('/'),bytes:buf.length,sha256:crypto.createHash('sha256').update(buf).digest('hex'),stages:stageFacts.length,stageFacts,signature:{cells:sig.cells,on:sig.on,status:sig.status,sentence:sig.sentence},controls:{antecedent:await page.locator('[data-control="antecedent"] option').count(),pronoun:await page.locator('[data-control="pronoun"] option').count(),clause:await page.locator('[data-control="clause"] option').count()},runPause:{playing:true,pausedFreezes:true,readingHead:true},reset,mobile:{overflow:false,matrix:m.matrix,signatureHeight:Math.round(m.sig),stage:m.title},orbit:true,wheel:true,stageProps:{stage1:[0,0,0,0,0],stage2:[1,0,0,0,0],stage4:[0,1,0,0,0],stage5:[1,0,1,0,0],stage6:[0,0,0,1,1]},labelsStageScoped:true,profile,oldFilesUnchanged:Object.keys(baseline).length,protectedUnchanged:Object.keys(protectedMap).length,visualAcceptance:'pending-user-review'};
  fs.writeFileSync(path.join(out,'functional-verification.json'),JSON.stringify(result,null,2));
  console.log(JSON.stringify({bytes:result.bytes,sha256:result.sha256.slice(0,16),stages:result.stages,profile:result.profile,errors:result.errors.length,external:result.externalRequests,old:result.oldFilesUnchanged,protected:result.protectedUnchanged,mobile:result.mobile,signature:result.signature},null,2));
  await page.close();await mobile.page.close();
 }finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
