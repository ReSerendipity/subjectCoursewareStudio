'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const THREE = require('three');
const subjects = ['chinese','math','english','physics','chemistry','biology','history','geography','politics'];
const stages = [8,6,7,7,10,8,8,8,7];
const defaults = {
 chinese:{time:21,wind:4}, math:{angle:35,height:2}, english:{example:0,relative:'who'},
 physics:{rpm:60,field:1,turns:100,resistance:40}, chemistry:{temp:450,pressure:20,ratio:3,recycle:80},
 biology:{light:70,co2:70,temp:25,water:80}, history:{year:1840,speed:60},
 geography:{sun:70,humidity:70,wind:5,permeability:55}, politics:{production:80,demand:80,income:65,saving:20}
};
function load(subject, scenario) {
 const sandbox = {window:{}, console};
 vm.createContext(sandbox);
 for (const file of ['scene-kit.js',`scene-${subject}.js`]) {
  const full=path.join(__dirname,file);
  assert.ok(fs.existsSync(full),`missing geometry file: ${file}`);
  vm.runInContext(fs.readFileSync(full,'utf8'),sandbox,{filename:file});
 }
 const root=new THREE.Group();
 const label=(text,x,y,z,stage=-1,variant='')=>{
  const a=new THREE.Object3D(); a.position.set(x,y,z);
  a.userData={text,stage,variant,element:{textContent:text,style:{}}}; root.add(a); return a;
 };
 const api=sandbox.window.buildScene({THREE,root,label,scenario});
 return {sandbox,root,api};
}
test('all eleven owned geometry deliverables exist and JavaScript parses',()=>{
 for(const file of ['scene-kit.js',...subjects.map(s=>`scene-${s}.js`),'geometry.test.cjs']){
  const full=path.join(__dirname,file); assert.ok(fs.existsSync(full),`missing geometry file: ${file}`);
  new vm.Script(fs.readFileSync(full,'utf8'),{filename:file});
 }
});
subjects.forEach((subject,index)=>test(`${subject}: real THREE build, controls, stages, finite geometry and budget`,()=>{
 for(const scenario of subject==='chemistry'?['ammonia','refinery']:[undefined]){
  const {root,api}=load(subject,scenario);
  for(const method of ['update','setStage','setCutaway']) assert.equal(typeof api[method],'function');
  assert.equal(api.targets.length,stages[index]);
  const values={...defaults[subject]};
  if(scenario==='refinery') Object.assign(values,{temp:365,pressure:5});
  const state={values,stage:0,playing:true,elapsed:0,scenario:scenario||'',cutaway:true};
  for(let i=0;i<stages[index];i++){state.stage=i; api.setStage(i);api.update(i*2,1/60,state);}
  api.setCutaway(false); api.update(21,0,{...state,playing:false,cutaway:false});
  api.setCutaway(true);
  if(subject==='chemistry') { values.temp=430;values.pressure=35;api.update(21,0,{...state,playing:false}); }
  if(subject==='biology') { values.light=0; api.update(21,0,{...state,playing:false}); }
  if(subject==='history') { values.year=1760; api.update(21,0,{...state,playing:false}); }
  if(subject==='english') for(let e=0;e<4;e++) {values.example=e; values.relative='whose';api.update(21,0,{...state,playing:false});}
  if(subject==='physics') {values.rpm=-120;api.update(21,0,{...state,playing:false});}
  root.updateMatrixWorld(true);
  let meshes=0,triangles=0,objects=0;
  root.traverse(o=>{
   objects++;
   assert.ok(o.matrixWorld.elements.every(Number.isFinite),`${subject} invalid transform ${o.name}`);
   if(o.isMesh){
    meshes++;const g=o.geometry;
    if(g.attributes.position) assert.ok(Array.from(g.attributes.position.array).every(Number.isFinite),`${subject} invalid vertices`);
    triangles+=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);
   }
  });
  assert.ok(meshes>=25,`${subject} insufficient scene detail: ${meshes}`);
  assert.ok(meshes<800,`${subject} drawcall proxy: ${meshes}`);
  assert.ok(triangles<200000,`${subject} triangle budget: ${triangles}`);
  console.log(`GEOMETRY ${subject}${scenario?'/'+scenario:''}: ${objects} objects, ${meshes} meshes, ${Math.round(triangles)} triangles`);
 }
}));
test('sampled conics independently satisfy both exact equations at all regimes',()=>{
 const {sandbox}=load('math');
 const sample=sandbox.window.SceneKit.conic;
 assert.equal(typeof sample,'function');
 for(const angle of [0,15,45,59.99,60,60.01,70,85]) for(const h of [0.5,2,4]){
  const segments=sample(angle,h,8,1800);
  assert.ok(segments.length>0,`no intersection at ${angle}/${h}`);
  let positive=false,negative=false,count=0;
  for(const segment of segments){
   assert.ok(segment.length>=2);
   let prev;
   for(const p of segment){
    const [x,y,z]=p;count++;
    assert.ok([x,y,z].every(Number.isFinite));
    assert.ok(Math.abs(x*x+z*z-y*y/3)<1e-7);
    assert.ok(Math.abs(y-Math.tan(angle*Math.PI/180)*x-h)<1e-7);
    assert.ok(Math.abs(y)<=8+1e-8);
    if(prev) assert.ok(Math.hypot(x-prev[0],y-prev[1],z-prev[2])<1,'curve must not cross a clipped gap');
    prev=p;positive ||= y>0;negative ||= y<0;
   }
  }
  assert.ok(count>20);
  if(angle===0) assert.ok(segments.flat().every(p=>Math.abs(p[1]-h)<1e-9));
  if(angle===85) assert.ok(positive&&negative,'steep plane intersects both nappes');
 }
});
test('math controls replace real intersection geometry even while paused',()=>{
 const {api,root}=load('math');
 const state={values:{angle:0,height:2},stage:0,playing:false,cutaway:true};
 api.update(0,0,state);
 const curve=root.getObjectByName('conic-intersection');assert.ok(curve);
 const snapshot=()=>{const p=[];curve.traverse(o=>{if(o.geometry?.attributes.position)p.push(...o.geometry.attributes.position.array);});return p;};
 const circle=snapshot();state.values.angle=75;api.update(0,0,state);
 assert.notDeepEqual(snapshot(),circle);
});
test('stage highlighting handles repeated and nested teaching actors',()=>{
 const {sandbox}=load('math');const root=new THREE.Group(),K=sandbox.window.SceneKit.create({THREE,root});
 const parent=K.group(),child=K.group(parent),box=K.box(child,0,0,0,1,1,1,0xffffff),other=K.box(root,3,0,0,1,1,1,0xffffff);
 const select=K.highlight([null,parent,child,parent]);
 for(const stage of [1,2,3]){select(stage);assert.notEqual(box.material.emissive.getHex(),0,`stage ${stage} must highlight the shared actor`);assert.equal(other.material.emissive.getHex(),0);}
 select(0);assert.equal(box.material.emissive.getHex(),0);
});
test('generator bulb emissive follows current and responds while paused',()=>{
 const {root,api}=load('physics');const state={values:{...defaults.physics},playing:false};
 let bulb;root.traverse(o=>{if(o.isMesh&&o.material.color.getHex()===0xffe8a5)bulb=o;});assert.ok(bulb);
 api.update(.25,0,state);assert.ok(bulb.material.emissiveIntensity>0.1,'current must illuminate the actual bulb material');
 state.values.rpm=0;api.update(.25,0,state);assert.equal(bulb.material.emissiveIntensity,0);
});
test('all scenes are deterministic at frozen simulation time despite wall delta',()=>{
 for(const subject of subjects){const {root,api}=load(subject);const state={values:{...defaults[subject]},playing:false,stage:0,cutaway:true};
  const snapshot=()=>{const a=[];root.traverse(o=>{a.push(...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray());if(o.isInstancedMesh)a.push(o.count,...o.instanceMatrix.array);});return a;};
  api.update(7,1/60,state);const before=snapshot();api.update(7,1,state);assert.deepEqual(snapshot(),before,`${subject} moves on wall time while paused`);
 }
});
test('history timeline hides rail before 1825 and steamship before 1807',()=>{
 const {root,api}=load('history');const state={values:{year:1850,speed:60},playing:false};
 const visibleCount=()=>{let n=0;root.traverseVisible(o=>{if(o.isMesh)n++;});return n;};
 api.update(5,0,state);const late=visibleCount();state.values.year=1810;api.update(5,0,state);const middle=visibleCount();state.values.year=1760;api.update(5,0,state);
 assert.ok(late>middle+10);assert.ok(middle>visibleCount()+10);
});
test('chemistry failure appears at thresholds even if playback has stopped',()=>{
 for(const scenario of ['ammonia','refinery']){const {root,api}=load('chemistry',scenario),fault=root.getObjectByName('failure-demonstration');
  const state={values:{...defaults.chemistry,temp:365,pressure:20},playing:false,scenario};api.update(0,0,state);assert.equal(fault.visible,false);
  if(scenario==='ammonia')state.values.pressure=31;else state.values.temp=420;
  api.update(0,0,state);assert.equal(fault.visible,true);
 }
});
test('biology darkness stops energy carriers and geography permeability reroutes flow',()=>{
 const bio=load('biology'),state={values:{...defaults.biology},playing:false};
 const count=(root,color)=>{let n=0;root.traverse(o=>{if(o.isInstancedMesh&&(color===undefined||o.material.color.getHex()===color))n+=o.count;});return n;};
 bio.api.update(5,0,state);const lit=count(bio.root,0xf2cb66);state.values.light=0;bio.api.update(5,0,state);assert.ok(lit>0);assert.equal(count(bio.root,0xf2cb66),0);
 const geo=load('geography'),gs={values:{...defaults.geography,permeability:0},playing:false};geo.api.update(5,0,gs);assert.equal(count(geo.root,0x9e91c1),0);
 gs.values.permeability=100;geo.api.update(5,0,gs);assert.ok(count(geo.root,0x9e91c1)>10);
});
test('inventory reacts to production-demand imbalance without advancing time',()=>{
 const {root,api}=load('politics');let inventory;root.traverse(o=>{if(o.isInstancedMesh&&o.instanceMatrix.count===60)inventory=o;});assert.ok(inventory);
 const state={values:{...defaults.politics,production:120,demand:20},playing:false};api.update(3,0,state);assert.equal(inventory.count,60);
 state.values.production=20;state.values.demand=120;api.update(3,0,state);assert.equal(inventory.count,0);
});
