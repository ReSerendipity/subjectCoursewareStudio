const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path');const {pathToFileURL}=require('node:url');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});const p=await b.newPage({viewport:{width:1440,height:1080}});await p.goto(pathToFileURL(path.resolve(__dirname,'../../课件/高中-数学-一刀切出圆锥曲线.html')).href);await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:90000});await p.waitForTimeout(1600);
console.log('hit',await p.evaluate(()=>{const e=document.elementFromPoint(430,560);return {tag:e.tagName,id:e.id,cls:e.className,text:(e.textContent||'').slice(0,20)};}));
const p0=await p.evaluate(()=>lessonApp.camera.position.toArray());
await p.mouse.move(430,560);await p.mouse.down();await p.mouse.move(610,560,{steps:12});await p.mouse.up();await p.waitForTimeout(700);
const p1=await p.evaluate(()=>lessonApp.camera.position.toArray());
console.log(p0,p1);
await p.mouse.wheel(0,-220);await p.waitForTimeout(700);console.log('p2',await p.evaluate(()=>lessonApp.camera.position.toArray()));
await b.close();})();
