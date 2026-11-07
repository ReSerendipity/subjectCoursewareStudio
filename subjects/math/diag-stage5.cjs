const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();const path=require('node:path');
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});const p=await b.newPage({viewport:{width:1440,height:1080}});await p.goto('http://127.0.0.1:8772/');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await p.locator('#steps [data-stage="5"]').click();await p.waitForTimeout(1800);
console.log(await p.evaluate(()=>{
 const s=lessonApp.scene,cam=lessonApp.camera;const names=['height-rig','e-scale','angle-dial','equation-screen','focus-overlay','directrix','cutting-plane','glass-cone','specimen-cabinet','cart'];
 const out={};for(const n of names){const o=s.getObjectByName(n);out[n]=o?{visible:o.visible,pos:o.position.toArray()}:null;}
 const e=s.getObjectByName('e-scale');const pts=[];if(e){for(const y of [-6,-3,0,3,6]){const v=new e.constructor.prototype.constructor();}}
 const proj=(x,y,z)=>{const v=new window.THREE.Vector3(x,y,z).project(cam);return[Math.round((v.x*.5+.5)*innerWidth),Math.round((-v.y*.5+.5)*innerHeight)];};
 return {out,cam:cam.position.toArray(),esPos:e?e.position.toArray():null,proj:[proj(-7.7,-6,4.3),proj(-7.7,0,4.3),proj(-7.7,6,4.3),proj(-5.4,-2.6,3.4),proj(-6.35,2,0.9)]};
}));await b.close();})();
