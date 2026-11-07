const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});
const p=await b.newPage({viewport:{width:1440,height:1080}});
await p.goto('http://127.0.0.1:8772/');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});
await p.locator('#steps [data-stage="1"]').click();await p.waitForTimeout(1200);
await p.locator('#steps [data-stage="2"]').click();await p.waitForTimeout(1600);
const r=await p.evaluate(()=>{
 const cam=lessonApp.camera,rc=new THREE.Raycaster(),res={};
 for(const [px,py] of [[430,500],[400,530],[460,470],[380,560]]){
  rc.setFromCamera(new THREE.Vector2(px/innerWidth*2-1,-(py/innerHeight*2-1)),cam);
  res[px+','+py]=rc.intersectObjects(lessonApp.scene.children,true).slice(0,40).map(h=>{let chain=[],o=h.object;for(let i=0;i<6&&o;i++,o=o.parent)chain.push(o.name||o.type);return{name:h.object.name,type:h.object.type,mat:h.object.material&&h.object.material.type,color:h.object.material&&h.object.material.color&&h.object.material.color.getHexString(),geo:h.object.geometry&&h.object.geometry.type,chain:chain.join('<'),dist:+h.distance.toFixed(2),pos:h.object.getWorldPosition(new THREE.Vector3()).toArray().map(v=>+v.toFixed(2))}});
 }
 return res;
});
console.log(JSON.stringify(r,null,2));await b.close();})();
