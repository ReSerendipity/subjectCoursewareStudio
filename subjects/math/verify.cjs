const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');const {pathToFileURL}=require('node:url');
const output=path.join(__dirname,'evidence'),file=path.resolve(__dirname,'../../课件/高中-数学-一刀切出圆锥曲线.html');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function input(page,key,value){const el=page.locator('[data-control="'+key+'"]');await el.fill(String(value));await el.dispatchEvent('input');await page.waitForTimeout(380);}
async function labelsNow(page){return page.evaluate(()=>[...document.querySelectorAll('.scene-label')].filter(e=>e.style.display!=='none'&&e.textContent.trim()).map(e=>({stage:e.dataset.stage,text:e.textContent.trim()})));}
(async()=>{
 assert.ok(fs.existsSync(file),'deliverable missing');
 const browser=await chromium.launch({channel:'chrome',headless:true});
 const errors=[],external=[];
 try{
  const context=await browser.newContext({viewport:{width:1440,height:1080},offline:true});
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
  await page.goto(pathToFileURL(file).href);
  await page.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:90000});
  await page.waitForTimeout(1400);
  assert.equal(await page.title(),'高中数学 · 一刀，切出圆锥曲线');
  assert.equal(await page.locator('.masthead h1').innerText(),'一刀，切出圆锥曲线');
  assert.equal(await page.locator('#steps button').count(),7);

  const profile=await page.evaluate(()=>{const root=lessonApp.scene;let textured=0,triangles=0,meshes=0;const mats=new Set();root.traverse(o=>{if(o.isMesh){meshes++;if(o.material){mats.add(o.material);if(o.material.map)textured++;}triangles+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}});return {meshes,materials:mats.size,textured,triangles:Math.round(triangles),environment:!!root.getObjectByName('lab-environment'),backdoors:['__model','__view','__state'].filter(k=>k in window)};});
  assert.ok(profile.environment,'lab environment present');
  assert.ok(profile.textured>20,'textured materials reach rendered geometry: '+profile.textured);
  assert.deepEqual(profile.backdoors,[]);
  assert.ok(profile.triangles>100000);

  const stageFacts=[];
  for(let i=0;i<7;i++){
   await page.locator('#steps [data-stage="'+i+'"]').click();
   await page.waitForTimeout(650);
   assert.equal(await page.evaluate(()=>lessonApp.state.stage),i);
   const title=await page.locator('#stage-title').innerText();
   assert.ok(title.length>3,'stage '+i+' title');
   const props=await page.evaluate(()=>{const s=n=>{const o=lessonApp.scene.getObjectByName(n);return o?o.visible:null;};return {eScale:s('e-scale'),screen:s('equation-screen'),focus:s('focus-overlay'),directrix:s('directrix')};});
   const labels=await labelsNow(page);
   assert.ok(labels.length>=1,'stage '+i+' shows at least one scene label');
   assert.ok(labels.every(l=>l.stage===String(i)),'stage '+i+' leaked labels: '+JSON.stringify(labels));
   stageFacts.push({stage:i,title,props,labels:labels.length});
  }
  const propTruth={0:{eScale:false,screen:false,focus:false,directrix:false},1:{eScale:false,screen:false,focus:false,directrix:false},2:{eScale:false,screen:false,focus:true,directrix:false},3:{eScale:false,screen:false,focus:true,directrix:true},4:{eScale:false,screen:false,focus:true,directrix:false},5:{eScale:true,screen:false,focus:false,directrix:false},6:{eScale:false,screen:true,focus:false,directrix:false}};
  for(const f of stageFacts)assert.deepEqual(f.props,propTruth[f.stage],'stage '+f.stage+' prop visibility');

  await page.locator('#steps [data-stage="2"]').click();
  await input(page,'angle',60);
  const a60=await page.evaluate(()=>({values:lessonApp.state.values,kind:document.getElementById('posture').dataset.kind,e:document.getElementById('posture').dataset.e,postureE:document.getElementById('posture-e').textContent,planeRot:lessonApp.scene.getObjectByName('cutting-plane').rotation.z,cursor:lessonApp.scene.getObjectByName('e-cursor').position.x,metrics:document.getElementById('metrics').innerText}));
  assert.equal(a60.values.angle,60);
  assert.equal(a60.kind,'抛物线');
  assert.ok(Math.abs(Number(a60.e)-1)<1e-3,'posture e at 60: '+a60.e);
  assert.equal(a60.postureE,'1.000');
  assert.ok(a60.metrics.includes('抛物线'));
  assert.ok(Math.abs(a60.planeRot-Math.PI/3)<1e-6);
  assert.ok(Math.abs(a60.cursor-(-3.1+Math.min(1,1/1.2)*6.2))<1e-5);
  await input(page,'height',3.2);
  const h32=await page.evaluate(()=>({values:lessonApp.state.values,planeY:lessonApp.scene.getObjectByName('cutting-plane').position.y,carriage:lessonApp.scene.getObjectByName('height-carriage').position.y,postureH:document.getElementById('posture').dataset.height,metrics:document.getElementById('metrics').innerText}));
  assert.equal(h32.values.height,3.2);
  assert.ok(Math.abs(h32.planeY-3.2)<1e-6);
  assert.ok(Math.abs(h32.carriage-3.2)<1e-6);
  assert.equal(h32.postureH,'3.2');
  assert.ok(h32.metrics.includes('3.2'));
  await page.locator('#posture').scrollIntoViewIfNeeded();
  await page.waitForTimeout(350);
  await page.screenshot({path:path.join(output,'verified-signature.png')});

  await page.locator('#steps [data-stage="0"]').click();
  await page.locator('#run').click();
  await page.waitForFunction(()=>lessonApp.state.elapsed>.3);
  assert.equal(await page.locator('#run-text').innerText(),'暂停光刃演示');
  await page.locator('#run').click();
  const frozen=await page.evaluate(()=>lessonApp.state.elapsed);
  await page.waitForTimeout(260);
  assert.equal(await page.evaluate(()=>lessonApp.state.elapsed),frozen,'elapsed frozen while paused');
  assert.equal(await page.locator('#run-text').innerText(),'开始光刃演示');

  await page.locator('#reset').click();
  await page.waitForTimeout(1300);
  const reset=await page.evaluate(()=>({stage:lessonApp.state.stage,values:lessonApp.state.values,elapsed:lessonApp.state.elapsed,posture:[document.getElementById('posture').dataset.angle,document.getElementById('posture').dataset.height,document.getElementById('posture').dataset.kind]}));
  assert.equal(reset.stage,0);
  assert.equal(reset.values.angle,30);assert.equal(reset.values.height,2);assert.equal(reset.elapsed,0);
  assert.deepEqual(reset.posture,['30','2','椭圆']);

  const glassState=()=>page.evaluate(()=>{const u=lessonApp.scene.getObjectByName('cone-upper'),f=lessonApp.scene.getObjectByName('cone-fresnel-upper'),b=document.getElementById('glass-toggle');return {mode:lessonApp.state.glassMode,material:u&&u.material.type,fresnel:!!(f&&f.visible),text:b&&b.innerText.trim(),pressed:b&&b.getAttribute('aria-pressed')};});
  const glassB=await glassState();assert.equal(glassB.mode,'B');assert.equal(glassB.material,'MeshPhysicalMaterial');assert.equal(glassB.fresnel,true);assert.equal(glassB.text,'玻璃 B');
  await page.locator('#glass-toggle').click();await page.waitForTimeout(350);const glassA=await glassState();assert.equal(glassA.mode,'A');assert.equal(glassA.material,'MeshStandardMaterial');assert.equal(glassA.fresnel,false);assert.equal(glassA.text,'玻璃 A');assert.equal(glassA.pressed,'true');
  await page.screenshot({path:path.join(output,'verified-glass-A.png')});
  await page.locator('#glass-toggle').click();await page.waitForTimeout(350);const glassB2=await glassState();assert.equal(glassB2.mode,'B');assert.equal(glassB2.material,'MeshPhysicalMaterial');assert.equal(glassB2.fresnel,true);
  await page.screenshot({path:path.join(output,'verified-glass-B.png')});
  await page.locator('#glass-toggle').click();await page.waitForTimeout(200);await page.locator('#reset').click();await page.waitForTimeout(700);const glassReset=await glassState();assert.equal(glassReset.mode,'B');assert.equal(glassReset.material,'MeshPhysicalMaterial');assert.equal(glassReset.fresnel,true);
  const p0=await page.evaluate(()=>lessonApp.camera.position.toArray());
  await page.mouse.move(430,700);await page.mouse.down();await page.mouse.move(610,700,{steps:12});await page.mouse.up();await page.waitForTimeout(600);
  const p1=await page.evaluate(()=>lessonApp.camera.position.toArray());
  assert.ok(p0.some((v,i)=>Math.abs(v-p1[i])>.3),'drag orbits the camera');
  await page.mouse.wheel(0,-220);await page.waitForTimeout(600);
  const p2=await page.evaluate(()=>lessonApp.camera.position.toArray());
  assert.ok(p1.some((v,i)=>Math.abs(v-p2[i])>.3),'wheel zooms the camera');

  await page.setViewportSize({width:390,height:844});
  await page.waitForTimeout(1100);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'mobile has no horizontal overflow');
  await page.locator('#steps [data-stage="3"]').click();
  await page.waitForTimeout(900);
  assert.equal(await page.evaluate(()=>lessonApp.state.stage),3);
  const runBox=await page.locator('#run').boundingBox();assert.ok(runBox&&runBox.y>=0&&runBox.y+runBox.height<=844,'run button inside mobile viewport');
  await page.screenshot({path:path.join(output,'verified-mobile.png')});

  assert.deepEqual(errors,[],'no page errors');
  assert.deepEqual(external,[],'no external requests');
  const baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'baseline.json'),'utf8'));const repo=path.resolve(__dirname,'../..');
  for(const [f,h]of Object.entries(baseline))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(repo,f))).digest('hex'),h,'Original changed: '+f);
  const protectedMap=JSON.parse(fs.readFileSync(path.join(__dirname,'protected.json'),'utf8'));
  for(const [f,h]of Object.entries(protectedMap))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(repo,f))).digest('hex'),h,'Protected sample changed: '+f);
  const buf=fs.readFileSync(file);
  const result={offline:true,externalRequests:external.length,errors,title:await page.title(),file:path.relative(repo,file).split(path.sep).join('/'),bytes:buf.length,sha256:crypto.createHash('sha256').update(buf).digest('hex'),stages:stageFacts.length,stageFacts,pause:true,signatureUI:true,glassSwitch:{default:glassB,A:glassA,B:glassB2,resetRestoresB:true},controls:{angle:{value:60,kind:a60.kind,planeRot:a60.planeRot,cursor:a60.cursor},height:{value:3.2,planeY:h32.planeY,carriage:h32.carriage}},labelsStageScoped:true,stageProps:true,reset,mobile:true,orbit:true,wheel:true,profile,oldFilesUnchanged:Object.keys(baseline).length,protectedUnchanged:Object.keys(protectedMap).length,visualAcceptance:'pending-user-review'};
  fs.writeFileSync(path.join(output,'functional-verification.json'),JSON.stringify(result,null,2));
  console.log(JSON.stringify({ok:true,profile,stageFacts:stageFacts.map(f=>({stage:f.stage,labels:f.labels})),errors:errors.length,external:external.length,bytes:buf.length,sha256:result.sha256,visualAcceptance:result.visualAcceptance},null,2));
  await context.close();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
