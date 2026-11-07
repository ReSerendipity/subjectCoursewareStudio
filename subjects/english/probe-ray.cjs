const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
 const p=await b.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
 await p.goto('http://127.0.0.1:8773/');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await p.waitForTimeout(1800);
 const info=await p.evaluate(()=>{
  const T=window.THREE, app=window.lessonApp; const scene=app.scene, camera=app.camera;
  if(!camera) return {err:'no camera',keys:Object.keys(app)};
  const ray=new T.Raycaster(); const pts=[[440,350],[300,400],[520,340],[360,460],[700,330]];
  const out=[];
  for(const [x,y] of pts){ray.setFromCamera(new T.Vector2(x/1440*2-1,-(y/1080*2-1)),camera);
   const hits=ray.intersectObjects(scene.children,true).slice(0,5).map(h=>({name:h.object.name,type:h.object.type,dist:+h.distance.toFixed(2),pt:[+h.point.x.toFixed(2),+h.point.y.toFixed(2),+h.point.z.toFixed(2)],parent:h.object.parent&&h.object.parent.name}));
   out.push({x,y,hits});}
  return {out,cam:camera.position.toArray().map(v=>+v.toFixed(2)),keys:Object.keys(app)};
 });
 console.log(JSON.stringify(info,null,1));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
