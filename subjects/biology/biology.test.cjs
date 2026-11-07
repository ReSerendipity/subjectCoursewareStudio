const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const THREE=(function(){for(const p of ['../build/node_modules/three/build/three.cjs','../../toolkit/base/node_modules/three/build/three.cjs','three/build/three.cjs','three']){try{return require(p)}catch{}}throw new Error('three not found; run: cd toolkit/base && npm install')})();
const lesson=require('./lesson-data.cjs');
function build(){
 for(const f of ['bio-kit.js','scene.js'])assert.ok(fs.existsSync(path.join(__dirname,f)),'missing '+f);
 const box={window:{},console,innerWidth:1440,innerHeight:1080};
 vm.createContext(box);
 vm.runInContext(fs.readFileSync(path.join(__dirname,'bio-kit.js'),'utf8'),box);
 box.window.LESSON=lesson;
 vm.runInContext(fs.readFileSync(path.join(__dirname,'scene.js'),'utf8'),box);
 const root=new THREE.Group(),scene=new THREE.Scene(),labels=[];
 const label=(text,x,y,z,stage=-1,variant='')=>{const a=new THREE.Object3D();a.position.set(x,y,z);a.userData.element={textContent:text,style:{}};a.userData.stage=stage;a.userData.variant=variant;root.add(a);labels.push(a);return a;};
 const model=box.window.buildScene({THREE,root,label,scene});
 return{root,model,labels};
}
const values={light:65,co2:65,temp:25,water:80};
function state(values,v={},stage=0,playing=false){return{values:{...values,...v},stage,playing,cutaway:true};}
function findColor(obj,hex){const out=[];obj.traverse(o=>{if(o.material&&o.material.color&&o.material.color.getHex()===hex)out.push(o);});return out;}
function snapshot(group){const a=[];group.traverse(o=>{if(o.isInstancedMesh)a.push(...o.instanceMatrix.array);});return a;}

test('stage targets match the lesson and every matrix/vertex stays finite',()=>{
 const {root,model}=build();
 assert.equal(model.targets.length,lesson.stages.length);
 for(let s=0;s<lesson.stages.length;s++){model.setStage(s);model.update(1+s*.15,.016,state(values,{},s,true));}
 root.updateMatrixWorld(true);
 let meshes=0,instanced=0;
 root.traverse(o=>{
  assert.ok(o.matrixWorld.elements.every(Number.isFinite),'non-finite matrix on '+o.name);
  if(o.isInstancedMesh){instanced++;assert.ok(o.instanceMatrix.array.every(Number.isFinite),'non-finite instance matrix');}
  if(o.isMesh){
   meshes++;
   const p=o.geometry.attributes.position;
   assert.ok(p&&p.array.length>0,'mesh without positions');
   for(let i=0;i<p.array.length;i++)assert.ok(Number.isFinite(p.array[i]),'non-finite vertex');
  }
 });
 assert.ok(meshes>300,'mesh density '+meshes);
 assert.ok(instanced>=20,'instanced clusters '+instanced);
 for(const name of ['hero-granum','grana','calvin-cycle','valve-rig','valve-light','valve-co2','valve-water','valve-temp','co2-inlet','sugar-output','light-reaction','lumen-protons','electron-flow','buffer-pool'])assert.ok(root.getObjectByName(name),'missing '+name);
});

test('the four throttle controls move their own named parts',()=>{
 const {root,model,labels}=build();
 model.setStage(7);
 model.update(1,0,state(values,{light:100,water:100,co2:100,temp:50}));
 const lightValve=root.getObjectByName('valve-light'),waterValve=root.getObjectByName('valve-water'),co2Valve=root.getObjectByName('valve-co2'),tempGauge=root.getObjectByName('valve-temp');
 const iris=lightValve.children.filter(o=>o.isSprite).find(o=>o.material.color.getHex()===0xffd77a);
 const irisOpen=iris.material.opacity;
 const waterGates=findColor(waterValve,0x8fd8ff);assert.ok(waterGates.length>=2);
 const waterX=waterGates.map(o=>o.position.x);
 const co2Gates=findColor(co2Valve,0x9dffd8);assert.ok(co2Gates.length>=2);
 const co2X=co2Gates.map(o=>o.position.x);
 const fill=findColor(tempGauge,0xff7a52)[0];assert.ok(fill,'thermometer fill missing');
 const fillHigh=fill.scale.y;
 model.update(2,0,state(values,{light:0,water:10,co2:10,temp:5}));
 const irisShut=iris.material.opacity;
 assert.ok(irisOpen-irisShut>.2,'light control does not move the iris ('+irisOpen+' -> '+irisShut+')');
 assert.notDeepEqual(waterGates.map(o=>o.position.x),waterX,'water control does not move the gate');
 assert.notDeepEqual(co2Gates.map(o=>o.position.x),co2X,'co2 control does not move the gate');
 assert.ok(fillHigh-fill.scale.y>1,'temperature does not move the column');
 assert.equal(root.getObjectByName('co2-inlet').visible,true,'CO2 flow should run while supply is above zero');
 model.update(2.1,0,state(values,{co2:0,light:0,water:10,temp:5},7,false));
 assert.equal(root.getObjectByName('co2-inlet').visible,false,'co2 cutoff should hide the CO2 flow');
 assert.ok(labels.some(o=>o.userData.element.textContent.includes('无光')),'light-off status label not updated');
});

test('flows advance with simulation time and freeze when paused',()=>{
 const {root,model}=build();
 model.setStage(2);
 const co2=root.getObjectByName('co2-inlet'),c3=root.getObjectByName('c3-flow'),o2=root.getObjectByName('o2-emission');
 model.update(1,.016,state(values,{},2,true));
 const a=[snapshot(co2),snapshot(c3),snapshot(o2)];
 model.update(2.2,.016,state(values,{},2,true));
 const b=[snapshot(co2),snapshot(c3),snapshot(o2)];
 assert.notDeepEqual(b,a,'flows did not advance');
 model.update(2.2,0,state(values,{},2,false));
 const c=[snapshot(co2),snapshot(c3),snapshot(o2)];
 model.update(3.4,0,state(values,{},2,false));
 assert.deepEqual([snapshot(co2),snapshot(c3),snapshot(o2)],c,'flows moved while paused');
});

test('stage switching gates the valve rig and all seven stages render labels',()=>{
 const {root,model,labels}=build();
 assert.ok(labels.length>=28,'label count '+labels.length);
 for(const s of [0,7]){model.setStage(s);model.update(4,0,state(values,{},s,false));assert.equal(root.getObjectByName('valve-rig').visible,true,'valves hidden on stage '+s);}
 for(const s of [2,5]){model.setStage(s);model.update(4,0,state(values,{},s,false));assert.equal(root.getObjectByName('valve-rig').visible,false,'valves shown on stage '+s);}
 model.update(5,0,state(values,{co2:0},7,false));
 const warn=[];root.getObjectByName('valve-co2').traverse(o=>{if(o.isMesh&&o.material.color&&o.material.color.getHex()===0xffc15c&&o.visible)warn.push(o);});
 assert.ok(warn.length>0,'CO2 limit ring not shown');
});
