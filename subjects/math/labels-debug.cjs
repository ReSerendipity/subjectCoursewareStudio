const {chromium}=require('../build/node_modules/playwright');const path=require('node:path');const {pathToFileURL}=require('node:url');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});const p=await b.newPage({viewport:{width:1440,height:1080}});await p.goto(pathToFileURL(path.resolve(__dirname,'../../课件/高中-数学-一刀切出圆锥曲线.html')).href);await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:90000});await p.waitForTimeout(2200);
for(const stage of [0,1,2]){if(stage)await p.locator('#steps [data-stage="'+stage+'"]').click();await p.waitForTimeout(2000);
console.log('stage',stage,await p.evaluate(()=>({state:lessonApp.state.stage,els:[...document.querySelectorAll('.scene-label')].map(e=>({stage:e.dataset.stage,text:e.textContent.slice(0,12),display:e.style.display,hidden:e.hidden,rect:[Math.round(e.getBoundingClientRect().x),Math.round(e.getBoundingClientRect().y)]}))})));}
await b.close();})();
