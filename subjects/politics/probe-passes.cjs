const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});
for(const n of ['orig','scaled']){const p=await b.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
 await p.goto(pathToFileURL(path.join(__dirname,'variants',n+'.html')).href);
 await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:90000});await p.waitForTimeout(1800);
 console.log(n,JSON.stringify(await p.evaluate(()=>({Q:window.__post.Q,ao:[window.__post.ao.width,window.__post.ao.height],bloom:[window.__post.bloom.width,window.__post.bloom.height],db:window.__post.bloom.renderTargetsHorizontal.length,rtW:window.__post.bloom.renderTargetsHorizontal[0].width}))))
 ;await p.close();}
await b.close();})().catch(e=>{console.error(e.message);process.exitCode=1;});
