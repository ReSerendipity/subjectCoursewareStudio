const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path');
const out=path.join(__dirname,'evidence');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
 const p=await b.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
 await p.goto('http://127.0.0.1:8773/');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await p.waitForTimeout(1800);
 await p.mouse.move(700,520);await p.mouse.move(730,540);await p.waitForTimeout(300);
 await p.screenshot({path:path.join(out,'probe-base.png')});
 const names=await p.evaluate(()=>{const s=lessonApp.scene;const names=[];s.traverse(o=>{if(o.name)names.push(o.name);});return names;});
 console.log('names',names.join(','));
 for(const n of ['softboxes','softbox-a','softbox-b']){
  const ok=await p.evaluate(n=>{const s=lessonApp.scene;let hit=null;s.traverse(o=>{if(o.name===n)hit=o;});if(hit)hit.visible=false;return !!hit;},n);
  console.log(n,ok);
  await p.waitForTimeout(260);await p.screenshot({path:path.join(out,'probe-hide-'+n+'.png')});
 }
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
