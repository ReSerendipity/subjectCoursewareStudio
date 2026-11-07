const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});const p=await b.newPage({viewport:{width:1440,height:1080}});await p.goto('http://127.0.0.1:8772/');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await p.locator('#steps [data-stage="2"]').click();await p.waitForTimeout(1800);
const hits=await p.evaluate(()=>{
 const cam=lessonApp.camera,rc=new THREE.Raycaster(),res={};
 for(const [px,py] of [[410,520],[360,560],[430,470],[300,600],[470,430]]){
  rc.setFromCamera(new THREE.Vector2(px/innerWidth*2-1,-(py/innerHeight*2-1)),cam);
  res[px+','+py]=rc.intersectObjects(lessonApp.scene.children,true).slice(0,6).map(h=>({name:h.object.name,type:h.object.type,mat:h.object.material&&h.object.material.type,geo:h.object.geometry&&h.object.geometry.type,parent:h.object.parent&&h.object.parent.name,par2:h.object.parent&&h.object.parent.parent&&h.object.parent.parent.name,pos:h.object.getWorldPosition(new THREE.Vector3()).toArray().map(v=>+v.toFixed(2))}));
 }
 const vis={};for(const n of ['height-rig','angle-dial','cutting-plane','focus-overlay']){const o=lessonApp.scene.getObjectByName(n);vis[n]=o?o.visible:null;}
 return {hits:res};
});
console.log(JSON.stringify(hits,null,2));await b.close();})();
