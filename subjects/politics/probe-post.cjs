const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path'),{pathToFileURL}=require('node:url');
const FILE=path.resolve(__dirname,'../../课件/高中-政治-社会再生产.html');
const measure=()=>new Promise(res=>{const t=[];let last=performance.now(),n=0;const step=now=>{t.push(now-last);last=now;if(++n<51)requestAnimationFrame(step);else{t.sort((a,b)=>a-b);res(+t[Math.floor(t.length/2)].toFixed(1));}};requestAnimationFrame(step);});
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true,args:['--disable-background-timer-throttling']});
for(const mode of ['full-post','no-post']){
 const ctx=await b.newContext({viewport:{width:1440,height:1080},deviceScaleFactor:1});
 if(mode==='no-post')await ctx.addInitScript(()=>{Object.defineProperty(window,'createPost',{configurable:true,get(){return (r,s,c)=>({render(){r.render(s,c);},resize(){}});},set(){}});});
 const p=await ctx.newPage();p.on('pageerror',e=>console.log('PAGEERROR',e.message));
 await p.goto(pathToFileURL(FILE).href);await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:90000});await p.waitForTimeout(2500);
 const ms=await p.evaluate(`(${measure.toString()})()`);
 console.log('MS',mode,'=',ms);await ctx.close();}
await b.close();})().catch(e=>{console.error(e);process.exitCode=1;});
