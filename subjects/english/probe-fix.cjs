const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path');
const out=path.join(__dirname,'evidence');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
 const p=await b.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
 await p.goto('http://127.0.0.1:8773/');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await p.waitForTimeout(1800);
 const log=await p.evaluate(()=>{
  const s=lessonApp.scene;const log=[];
  const sb=s.getObjectByName('softboxes');if(sb){for(const c of sb.children){const wp=c.getWorldPosition(new THREE.Vector3());log.push(['softbox',wp.x.toFixed(1),wp.y.toFixed(1),wp.z.toFixed(1)]);if(wp.x<-8)c.visible=false;}}
  const gantry=s.getObjectByName('gantry');
  gantry.traverse(o=>{if(o.type==='Group'&&o.parent===gantry){const wp=o.getWorldPosition(new THREE.Vector3());if(wp.x===-4.8&&wp.z===2.6){o.position.x=-1.0;log.push(['moved-hoist',wp.toArray()]);}}});
  return log;
 });
 console.log(log);
 await p.mouse.move(700,520);await p.mouse.move(730,540);await p.waitForTimeout(400);
 await p.screenshot({path:path.join(out,'probe-fix-overview.png')});
 await p.locator('#steps [data-stage="6"]').click();await p.waitForTimeout(1900);await p.mouse.move(700,520);await p.mouse.move(730,540);await p.waitForTimeout(400);
 await p.screenshot({path:path.join(out,'probe-fix-stage-6.png')});
 await p.locator('#steps [data-stage="1"]').click();await p.waitForTimeout(1900);await p.mouse.move(700,520);await p.mouse.move(730,540);await p.waitForTimeout(400);
 await p.screenshot({path:path.join(out,'probe-fix-stage-1.png')});
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
