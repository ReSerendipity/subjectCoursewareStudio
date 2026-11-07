const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const THREE=(function(){for(const p of ['../build/node_modules/three/build/three.cjs','../../toolkit/base/node_modules/three/build/three.cjs','three/build/three.cjs','three']){try{return require(p)}catch{}}throw new Error('three not found; run: cd toolkit/base && npm install')})();
const lesson=require('./lesson-data.cjs');
function build(){
 const box={window:{},console};vm.createContext(box);
 for(const f of ['lab-kit.js','scene.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),box,{filename:f});
 const root=new THREE.Group(),scene=new THREE.Scene(),sun=new THREE.DirectionalLight(),hemi=new THREE.HemisphereLight(),labels=[];
 const label=(text,x,y,z,stage=-1,variant='')=>{const a=new THREE.Object3D();a.position.set(x,y,z);a.userData.element={textContent:text,hidden:false,style:{}};a.userData.stage=stage;a.userData.variant=variant;root.add(a);labels.push(a);return a;};
 const model=box.window.buildScene({THREE,root,label,scene,sun,hemi,renderer:{shadowMap:{needsUpdate:false}}});
 return {root,model,labels};
}
function curveVerts(root){
 const out=[];root.traverse(o=>{if(o.isMesh&&o.name==='intersection-curve')out.push([...o.geometry.attributes.position.array]);});return out;
}
function objectsNamed(root,name){const out=[];root.traverse(o=>{if(o.name===name)out.push(o);});return out;}
test('lesson stages and camera targets agree, and every stage carries real content',()=>{
 const {model}=build();
 assert.equal(lesson.stages.length,7);
 assert.equal(model.targets.length,7);
 for(const t of model.targets){
  assert.ok(t.target.every(Number.isFinite)&&Number.isFinite(t.distance)&&Number.isFinite(t.azimuth)&&Number.isFinite(t.polar));
  assert.ok(t.distance>4&&t.distance<40);
 }
 lesson.stages.forEach((s,i)=>{
  assert.ok(s.title&&s.title.length>=4,'stage '+i+' title');
  assert.ok(s.body&&s.body.length>=90,'stage '+i+' body is a real paragraph, got '+(s.body||'').length);
  assert.ok(s.callout&&s.callout.title&&s.callout.body,'stage '+i+' callout');
  if(i>0){assert.equal(typeof s.preset?.angle,'number');assert.equal(typeof s.preset?.height,'number');}
 });
});
test('evaluate classifies all four conics, computes e and the projection equation',()=>{
 const cases=[
  {a:0,h:2,kind:'圆',e:0,A:1},
  {a:35,h:2.5,kind:'椭圆',e:Math.sin(35*Math.PI/180)/Math.cos(Math.PI/6),A:1-Math.tan(35*Math.PI/180)**2/3},
  {a:60,h:2,kind:'抛物线',e:1,A:0},
  {a:73,h:3,kind:'双曲线',e:Math.sin(73*Math.PI/180)/Math.cos(Math.PI/6),A:1-Math.tan(73*Math.PI/180)**2/3}
 ];
 for(const c of cases){
  const r=lesson.evaluate({angle:c.a,height:c.h});
  assert.equal(r.kind,c.kind);
  assert.ok(Math.abs(r.e-c.e)<1e-9,'e at '+c.a);
  assert.ok(Math.abs(r.A-c.A)<1e-9,'A at '+c.a);
  assert.ok(r.equation&&r.equation.length>8);
  assert.ok(r.explanation&&r.explanation.length>8);
 }
});
test('scene builds dense, finite geometry across all seven stages',()=>{
 const {root,model}=build();
 const seen=new Set();let meshes=0,tris=0;const perStage=[];
 const vis=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
 for(let s=0;s<7;s++){
  model.setStage(s);model.update(1.4,.016,{values:{angle:[30,35,35,60,73,45,50][s],height:[2,2,2.5,2,3,2.5,2.5][s]},playing:true});
  root.updateMatrixWorld(true);
  let vm=0,vt=0;
  root.traverse(o=>{
   assert.ok(o.matrixWorld.elements.every(Number.isFinite),o.name+' matrix');
   if(o.isMesh){
    meshes++;seen.add(o.material);
    const pos=o.geometry.attributes.position;if(pos){assert.ok([...pos.array].every(Number.isFinite),o.name+' positions');const n=(o.geometry.index?o.geometry.index.count:pos.count)/3;tris+=n;if(vis(o)){vm++;vt+=n;}}
   }
  });
  perStage.push({stage:s,visibleMeshes:vm,visibleTris:Math.round(vt)});
 }
 console.log('  cumulative mesh refs:',meshes,'distinct materials:',seen.size,'triangles:',Math.round(tris));console.log('  per-stage visible:',JSON.stringify(perStage));
 assert.ok(seen.size>40,'expected >=40 distinct materials, got '+seen.size);
 for(const p of perStage){assert.ok(p.visibleMeshes>350,'stage '+p.stage+' visible meshes '+p.visibleMeshes);assert.ok(p.visibleTris>85000,'stage '+p.stage+' visible triangles '+p.visibleTris);}
});
test('alpha and h drive named instruments, the plane transform and the intersection curve',()=>{
 const {root,model}=build();
 const state={values:{angle:35,height:2.5},playing:false};
 model.update(2,.016,state);
 const plane=root.getObjectByName('cutting-plane');
 const curveA=curveVerts(root);
 assert.ok(curveA.length>=1,'one closed curve');
 assert.ok(Math.abs(plane.position.y-2.5)<1e-6,'h sets plane y');
 assert.ok(Math.abs(plane.rotation.z-35*Math.PI/180)<1e-6,'alpha tilts plane');
 const cursor=root.getObjectByName('e-cursor');const needle=root.getObjectByName('angle-needle');const carriage=root.getObjectByName('height-carriage');
 assert.ok(cursor&&needle&&carriage,'instrument parts are named');
 assert.ok(Math.abs(cursor.position.x-(-3.1+Math.min(1,(Math.sin(35*Math.PI/180)/Math.cos(Math.PI/6))/1.2)*6.2))<1e-6,'e-scale cursor tracks e');
 assert.ok(Math.abs(needle.rotation.z-35*Math.PI/180)<1e-6,'dial needle tracks alpha');
 assert.ok(Math.abs(carriage.position.y-2.5)<1e-6,'height carriage tracks h');
 state.values={angle:35,height:3.2};model.update(2.2,.016,state);
 assert.ok(Math.abs(plane.position.y-3.2)<1e-6,'h moves the plane');
 const curveH=curveVerts(root);assert.notDeepEqual(curveH,curveA,'h changes the intersection');
 state.values={angle:60,height:3.2};model.update(2.4,.016,state);
 assert.ok(Math.abs(plane.rotation.z-Math.PI/3)<1e-6,'alpha tilts by 60 deg');
 assert.notDeepEqual(curveVerts(root),curveH,'alpha changes the intersection');
 assert.ok(Math.abs(cursor.position.x-(-3.1+Math.min(1,1/1.2)*6.2))<1e-6,'e=1 parks the cursor at the parabola mark');
});
test('stage-specific props only appear on their own stage',()=>{
 const {root,model}=build();
 const visibleByStage={};
 for(let s=0;s<7;s++){
  model.setStage(s);root.updateMatrixWorld(true);
  const get=n=>{const o=root.getObjectByName(n);return o?o.visible:null;};
  visibleByStage[s]={eScale:get('e-scale'),screen:get('equation-screen'),focus:get('focus-overlay'),directrix:get('directrix'),chrome:get('cutting-plane-chrome')};
 }
 for(const s of [0,1,2,3,4,6])assert.equal(visibleByStage[s].eScale,false,'e-scale hidden on stage '+s);
 assert.equal(visibleByStage[5].eScale,true);
 for(const s of [0,1,2,3,4,5])assert.equal(visibleByStage[s].screen,false,'screen hidden on stage '+s);
 assert.equal(visibleByStage[6].screen,true);
 for(const s of [0,1,5,6])assert.equal(visibleByStage[s].focus,false,'focus hidden on stage '+s);
 for(const s of [2,3,4])assert.equal(visibleByStage[s].focus,true);
 for(const s of [0,1,2,4,5,6])assert.equal(visibleByStage[s].directrix,false,'directrix hidden on stage '+s);
 assert.equal(visibleByStage[3].directrix,true);
 for(const s of [0,1])assert.equal(visibleByStage[s].chrome,true);
 for(const s of [2,3,4,5,6])assert.equal(visibleByStage[s].chrome,false);
});
test('every stage owns at least one label and no label is blank',()=>{
 const {labels}=build();
 const byStage={};
 for(const a of labels){assert.ok(a.userData.stage>=0&&a.userData.stage<=6);if(!a.userData.element.textContent.trim())assert.ok(a.userData.element.hidden,'blank label must be hidden');(byStage[a.userData.stage]??=[]).push(a.userData.element.textContent);}
 for(let s=0;s<7;s++)assert.ok((byStage[s]||[]).length>=1,'stage '+s+' has a label');
 console.log('  labels per stage:',Object.fromEntries(Object.entries(byStage).map(([k,v])=>[k,v.length])));
});
test('extreme controls keep every curve vertex finite and produce the right branch count',()=>{
 const {root,model}=build();
 const state={values:{angle:35,height:2.5},playing:false};
 for(const [angle,height,branches] of [[0,2,1],[35,.5,1],[60,4,1],[73,.5,2],[85,4,2]]){
  state.values={angle,height};model.update(3,.016,state);
  const curves=curveVerts(root);
  assert.equal(curves.length,branches,'branches at '+angle+'/'+height);
  for(const arr of curves)assert.ok(arr.every(Number.isFinite));
 }
});
test('glass A/B switch swaps the cone material and hides the fresnel shells',()=>{
 const {root,model}=build();
 const upper=root.getObjectByName('cone-upper'),lower=root.getObjectByName('cone-lower'),fu=root.getObjectByName('cone-fresnel-upper'),fl=root.getObjectByName('cone-fresnel-lower');
 assert.ok(upper&&lower&&fu&&fl);
 assert.equal(upper.material.type,'MeshPhysicalMaterial');
 assert.equal(fu.visible,true);assert.equal(fl.visible,true);
 model.setGlassMode('A');
 assert.equal(upper.material.type,'MeshStandardMaterial');
 assert.equal(lower.material,upper.material);
 assert.equal(root.getObjectByName('cone-fresnel-upper').visible,false);
 assert.equal(root.getObjectByName('cone-fresnel-lower').visible,false);
 model.setGlassMode('B');
 assert.equal(upper.material.type,'MeshPhysicalMaterial');
 assert.equal(root.getObjectByName('cone-fresnel-upper').visible,true);
});
