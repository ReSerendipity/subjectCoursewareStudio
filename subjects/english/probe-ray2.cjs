const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
 const p=await b.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
 await p.goto('http://127.0.0.1:8773/');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await p.waitForTimeout(1800);
 const info=await p.evaluate(()=>{
  const T=window.THREE, app=window.lessonApp; const scene=app.scene, camera=app.camera;
  const ray=new T.Raycaster(); const out=[];
  for(let x=280;x<=360;x+=20)for(let y=340;y<=430;y+=30){
   ray.setFromCamera(new T.Vector2(x/1440*2-1,-(y/1080*2-1)),camera);
   const h=ray.intersectObjects(scene.children,true).find(h=>h.object.type==='Mesh');
   out.push([x,y,h?h.object.parent.name+'/'+h.object.type+'/d'+h.distance.toFixed(1):'-']);
  }
  return out;
 });
 console.log(JSON.stringify(info));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
