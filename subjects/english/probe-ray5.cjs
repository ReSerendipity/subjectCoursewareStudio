const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
 const p=await b.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
 await p.goto('http://127.0.0.1:8773/');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await p.waitForTimeout(2000);
 const info=await p.evaluate(()=>{
  const T=window.THREE,app=lessonApp,camera=app.camera,scene=app.scene;scene.updateMatrixWorld(true);
  const ray=new T.Raycaster();
  const chain=o=>{const a=[];let n=o;while(n){a.push((n.name||n.type)+'@'+(n.position?n.position.toArray().map(v=>+v.toFixed(1)).join(','):''));n=n.parent;}return a.join(' < ');};
  const out=[];
  for(const [x,y] of [[303,400],[303,360],[300,330],[500,350],[650,380],[700,330]]){
   ray.setFromCamera(new T.Vector2(x/1440*2-1,-(y/1080*2-1)),camera);
   const hs=ray.intersectObjects(scene.children,true).slice(0,4).map(h=>({chain:chain(h.object),geo:h.object.geometry&&h.object.geometry.type,d:+h.distance.toFixed(1),pt:h.point.toArray().map(v=>+v.toFixed(2))}));
   out.push({x,y,hs});
  }
  return out;
 });
 console.log(JSON.stringify(info,null,1));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
