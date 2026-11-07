const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});const p=await b.newPage({viewport:{width:1440,height:1080}});
await p.goto('http://127.0.0.1:8772/');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await p.waitForTimeout(1400);
await p.locator('#steps [data-stage="2"]').click();await p.waitForTimeout(2000);await p.screenshot({path:'diag8-idle.png'});
await p.mouse.move(600,500);await p.mouse.move(620,520);await p.waitForTimeout(600);await p.screenshot({path:'diag8-move.png'});
await p.evaluate(()=>{const a=lessonApp;if(a&&a.renderer&&a.scene&&a.camera)a.renderer.render(a.scene,a.camera);});await p.waitForTimeout(300);await p.screenshot({path:'diag8-render.png'});
await b.close();})();
