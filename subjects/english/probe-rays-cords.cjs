const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
 const p=await b.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
 await p.goto('http://127.0.0.1:8773/');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await p.waitForTimeout(1800);
 const info=await p.evaluate(()=>{
  const s=lessonApp.scene;const sb=s.getObjectByName('softboxes');if(sb)sb.children[0].visible=false;
  const gantry=s.getObjectByName('gantry');const moved=[];gantry.traverse(o=>{if(o.type==='Group'&&o.parent===gantry){const wp=o.getWorldPosition(new THREE.Vector3());if(wp.x===-4.8&&wp.z===2.6){o.position.x=-1.0;moved.push('hoist');}}});
  return moved;
 });
 const T=await p.evaluateHandle(()=>window.THREE);
 const res=await p.evaluate(()=>{
  const T=window.THREE,app=lessonApp,scene=app.scene,camera=app.camera;const ray=new T.Raycaster();
  const chain=o=>{const a=[];let n=o;while(n){a.push(n.name||n.type);n=n.parent;}return a.join('<');};
  const out=[];
  for(let x=250;x<=330;x+=10)for(let y=320;y<=470;y+=30){
   ray.setFromCamera(new T.Vector2(x/1440*2-1,-(y/1080*2-1)),camera);
   const hits=ray.intersectObjects(scene.children,true).filter(h=>h.object.type==='Mesh'&&h.distance<31).slice(0,2);
   if(hits.length)out.push([x,y,hits.map(h=>chain(h.object)+'/'+h.object.geometry.type+'/d'+h.distance.toFixed(1))]);
  }
  return out;
 });
 console.log(JSON.stringify(res,null,1));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
