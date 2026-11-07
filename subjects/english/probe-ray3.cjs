const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
 const p=await b.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
 await p.goto('http://127.0.0.1:8773/');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await p.waitForTimeout(1800);
 const info=await p.evaluate(()=>{
  const T=window.THREE, app=window.lessonApp; const scene=app.scene, camera=app.camera;
  const ray=new T.Raycaster(); ray.setFromCamera(new T.Vector2(310/1440*2-1,-(380/1080*2-1)),camera);
  const hits=ray.intersectObjects(scene.children,true).slice(0,6);
  const chain=o=>{const arr=[];let n=o;while(n){arr.push(n.name||n.type);n=n.parent;}return arr;};
  return hits.map(h=>({type:h.object.type,geo:h.object.geometry&&h.object.geometry.type,params:h.object.geometry&&h.object.geometry.parameters,pos:h.object.getWorldPosition(new T.Vector3()).toArray().map(v=>+v.toFixed(2)),chain:chain(h.object),mat:h.object.material&&{color:h.object.material.color&&h.object.material.color.getHexString(),map:!!h.object.material.map,emissive:h.object.material.emissive&&h.object.material.emissive.getHexString()},pt:h.point.toArray().map(v=>+v.toFixed(2)),dist:+h.distance.toFixed(2)}));
 });
 console.log(JSON.stringify(info,null,1));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
