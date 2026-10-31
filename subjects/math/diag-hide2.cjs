const {chromium}=require('../build/node_modules/playwright');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});const p=await b.newPage({viewport:{width:1440,height:1080}});await p.goto('http://127.0.0.1:8772/');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await p.locator('#steps [data-stage="2"]').click();await p.waitForTimeout(1500);
for(const n of ['cutting-plane','height-rig','angle-dial']){await p.evaluate(n=>{const o=lessonApp.scene.getObjectByName(n);if(o)o.visible=false;},n);await p.waitForTimeout(200);await p.screenshot({path:'diag2-hide-'+n+'.png'});await p.evaluate(n=>{const o=lessonApp.scene.getObjectByName(n);if(o)o.visible=true;},n);}
// hide all lab children except focus/intersection
await p.evaluate(()=>{lessonApp.scene.getObjectByName('lab-environment').visible=false;lessonApp.scene.getObjectByName('cutting-plane').visible=false;lessonApp.scene.getObjectByName('glass-cone').visible=false;lessonApp.scene.getObjectByName('height-rig').visible=false;lessonApp.scene.getObjectByName('angle-dial').visible=false;lessonApp.scene.getObjectByName('lift-rig').visible=false;});
await p.waitForTimeout(300);await p.screenshot({path:'diag2-only-curve.png'});
await b.close();})();
