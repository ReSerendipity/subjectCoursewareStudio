const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});const p=await b.newPage({viewport:{width:1440,height:1080}});await p.goto('http://127.0.0.1:8772/');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await p.locator('#steps [data-stage="2"]').click();await p.waitForTimeout(1500);
const names=['cutting-plane-sheet','glass-cone','lift-rig','turntable','gantry','lab-environment','specimen-cabinet','cart','focus-overlay'];
for(const n of names){await p.evaluate(n=>{const o=lessonApp.scene.getObjectByName(n);if(o)o.visible=false;},n);await p.waitForTimeout(300);await p.screenshot({path:'diag-hide-'+n+'.png'});await p.evaluate(n=>{const o=lessonApp.scene.getObjectByName(n);if(o)o.visible=true;},n);}
await p.screenshot({path:'diag-hide-none.png'});
await b.close();})();
