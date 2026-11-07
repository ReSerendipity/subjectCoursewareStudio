const {chromium}=(function(){for(const p of ['../build/node_modules/playwright','../../toolkit/base/node_modules/playwright','playwright']){try{return require(p)}catch{}}throw new Error('playwright not found; run: cd toolkit/base && npm install && npx playwright install chromium')})();
(async()=>{const b=await chromium.launch({channel:'chrome',headless:true});try{
 const p=await b.newPage({viewport:{width:1440,height:1080},deviceScaleFactor:1});
 await p.goto('http://127.0.0.1:8773/');await p.waitForFunction(()=>document.documentElement.dataset.ready==='true',null,{timeout:120000});await p.waitForTimeout(1800);
 await p.evaluate(()=>{const s=lessonApp.scene;const sb=s.getObjectByName('softboxes');if(sb)sb.children[0].visible=false;const gantry=s.getObjectByName('gantry');gantry.traverse(o=>{if(o.type==='Group'&&o.parent===gantry){const wp=o.getWorldPosition(new THREE.Vector3());if(wp.x===-4.8&&wp.z===2.6){o.position.x=-1.0;}}});});
 const info=await p.evaluate(()=>{
  const T=window.THREE,app=lessonApp,scene=app.scene,camera=app.camera;
  const out=[];
  const proj=(label,obj,local)=>{const v=(local?local.clone():obj.getWorldPosition(new T.Vector3())).project(camera);out.push([label,+((v.x+1)/2*1440).toFixed(0),+((1-v.y)/2*1080).toFixed(0)]);};
  const sb=scene.getObjectByName('sentence-board');proj('screenCenter',sb);
  const gantry=scene.getObjectByName('gantry');
  gantry.traverse(o=>{if(o.type==='Group'&&o.parent===gantry){const wp=o.getWorldPosition(new T.Vector3());if(wp.y===7)out.push(['hoist',wp.x,wp.z,+((wp.clone().project(camera).x+1)/2*1440).toFixed(0),+((1-wp.clone().project(camera).y)/2*1080).toFixed(0)]);}});
  scene.traverse(o=>{if(o.type==='Group'&&o!==gantry&&!o.parent)return;});
  for(const [lx,ly,lz] of [[-4.6,6.2,1.15],[-.2,6.2,1.15],[4.2,6.2,1.15]]){
   const g=new T.Vector3(lx,6.2,lz).project(camera);out.push(['pendantTop',lx,+((g.x+1)/2*1440).toFixed(0),+((1-g.y)/2*1080).toFixed(0)]);
   const s=new T.Vector3(lx,5.14,lz).project(camera);out.push(['pendantShade',lx,+((s.x+1)/2*1440).toFixed(0),+((1-s.y)/2*1080).toFixed(0)]);
  }
  return out;
 });
 console.log(JSON.stringify(info,null,1));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
