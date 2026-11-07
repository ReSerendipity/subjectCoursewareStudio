const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
const names=['none','focus-overlay','lift-rig','cutting-plane','glass-cone','lab-environment','type-plaque'];
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});
for(const n of names){
 const p=await b.newPage({viewport:{width:1440,height:1080}});
 await p.goto('http://127.0.0.1:8772/');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});
 await p.locator('#steps [data-stage="1"]').click();await p.waitForTimeout(1000);
 await p.locator('#steps [data-stage="2"]').click();await p.waitForTimeout(1500);
 if(n!=='none'){
  const ok=await p.evaluate(n=>{const o=lessonApp.scene.getObjectByName(n);if(!o)return false;o.visible=false;return true;},n);console.log(n,ok);
  // also hide dust children of lab if lab; if focus, hide directrix too
  if(n==='lab-environment'){}
 }
 await p.waitForTimeout(300);await p.screenshot({path:'diag6-'+n+'.png'});await p.close();
}
await b.close();})();
