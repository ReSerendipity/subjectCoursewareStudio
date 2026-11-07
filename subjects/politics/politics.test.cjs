const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const THREE=(function(){for(const p of ['../build/node_modules/three/build/three.cjs','../../toolkit/base/node_modules/three/build/three.cjs','three/build/three.cjs','three']){try{return require(p)}catch{}}throw new Error('three not found; run: cd toolkit/base && npm install')})();
function build(){
 for(const f of ['city-kit.js','scene.js'])assert.ok(fs.existsSync(path.join(__dirname,f)),f+' is missing');
 const box={window:{},console,innerWidth:1440,innerHeight:1080};
 vm.createContext(box);
 for(const f of ['city-kit.js','scene.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),box);
 const root=new THREE.Group(),scene=new THREE.Scene(),sun=new THREE.DirectionalLight(),hemi=new THREE.HemisphereLight(),labels=[];
 const label=(text,x,y,z,stage=-1,variant='')=>{const a=new THREE.Object3D();a.position.set(x,y,z);a.userData.element={textContent:text,style:{}};a.userData.stage=stage;a.userData.variant=variant;root.add(a);labels.push(a);return a;};
 const model=box.window.buildScene({THREE,root,label,scene,sun,hemi,renderer:null});
 const named=n=>{const hits=[];root.traverse(o=>{if(o.name===n)hits.push(o);});assert.equal(hits.length,1,'exactly one object must be named '+n);return hits[0];};
 const run=(t,values,playing=false)=>model.update(t,0,{values,playing});
 return {root,scene,model,labels,named,run};
}
const V=(production,demand,income=70,saving=20)=>({production,demand,income,saving});

test('seven teaching stages expose seven finite camera rigs',()=>{
 const {root,model,run}=build();
 assert.equal(model.targets.length,7,'one navigation target per stage');
 assert.equal(model.setStage.length,1);
 model.targets.forEach((t,i)=>{
  assert.equal(t.target.length,3,'stage '+(i+1)+' needs a look-at point');
  assert.ok(t.target.every(Number.isFinite)&&t.distance>0&&Number.isFinite(t.azimuth)&&t.polar>0&&t.polar<Math.PI,'stage '+(i+1)+' camera values must be finite and above ground');
 });
 for(let i=0;i<7;i++){model.setStage(i);run(1.5+i,V(80,80));}
 root.updateMatrixWorld(true);
 let meshes=0,triangles=0;
 root.traverse(o=>{
  assert.ok(o.matrixWorld.elements.every(Number.isFinite),'non-finite matrix on '+(o.name||o.type));
  if(o.isMesh){meshes++;const g=o.geometry;assert.ok(g.attributes.position,'mesh without vertices');
   assert.ok([...g.attributes.position.array].every(Number.isFinite),'non-finite vertex on '+(o.name||g.type));
   triangles+=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);}
 });
 assert.ok(meshes>900,'the city must be modelled, not implied: '+meshes+' meshes');
 assert.ok(triangles>60000,'the city must carry real geometry: '+Math.round(triangles)+' triangles');
});

test('the four controls move their own classroom readings',()=>{
 const {named,run}=build();
 const board=n=>named(n).userData.value;
 run(1,V(110,50));
 assert.equal(board('production-board'),110,'supply drives the factory board');
 assert.equal(board('inventory-board'),60,'a supply surplus becomes inventory');
 assert.equal(board('unmet-board'),0,'a surplus cannot also be a shortage');
 assert.equal(board('capacity-board'),56,'surplus must not touch consumption capacity');
 run(2,V(50,110));
 assert.equal(board('inventory-board'),0,'a shortage must clear the inventory board');
 assert.equal(board('unmet-board'),60,'demand above supply shows as unmet demand');
 run(3,V(80,80));
 assert.equal(board('inventory-board'),0,'balanced quantities mean no inventory');
 assert.equal(board('unmet-board'),0,'balanced quantities mean no unmet demand');
 run(4,V(80,80,40,40));
 assert.equal(board('capacity-board'),24,'capacity = income x (1 - saving)');
 assert.equal(board('production-board'),80,'changing income must not change the supply reading');
 const bar=named('capacity-bar');
 const before=bar.scale.y;
 run(5,V(80,80,40,10));
 assert.equal(board('capacity-board'),36,'a lower saving rate raises consumption capacity');
 assert.ok(Math.abs(bar.scale.y-before)>.1,'the gauge bar must actually move');
 assert.equal(board('distribution-board'),36,'the distribution board carries the same capacity index');
 for(const [income,saving] of [[100,0],[60,50],[20,25],[88,13]]){
  run(6,V(80,80,income,saving));
  assert.equal(board('capacity-board'),+(income*(1-saving/100)).toFixed(1),'capacity formula must hold for income '+income+' saving '+saving);
 }
});

test('inventory crates and the unmet queue are physically mutually exclusive',()=>{
 const {root,named,run}=build();
 const stack=named('inventory-crates'),queue=named('unmet-queue');
 const visible=g=>g.children.filter(c=>c.isGroup&&c.visible).length;
 run(1,V(120,20));
 assert.equal(visible(stack),20,'a 100-unit surplus stacks twenty crates');
 assert.equal(visible(queue),0,'no queue may form while goods pile up');
 run(2,V(20,120));
 assert.equal(visible(stack),0,'no inventory may pile up while demand goes unmet');
 assert.equal(visible(queue),12,'every 5 unmet units add one shopper, capped at 12');
 run(3,V(80,80));
 assert.equal(visible(stack),0);assert.equal(visible(queue),0);
 run(4,V(100,70));
 assert.equal(visible(stack),6,'inventory crates scale with the surplus');
 assert.equal(visible(queue),0);
 assert.ok(named('produce-stand'),'the market keeps a visible goods stall while signals change');
});

test('the ring stays lit through all stages and the feedback arrow answers only the loop views',()=>{
 const {root,model,named,run}=build();
 const stations=['production','distribution','exchange','consumption'].map(k=>named('station-'+k));
 assert.equal(stations.length,4,'the four links of reproduction each need their own station');
 const feedback=named('feedback-arrow');
 const ring=named('ring-crates');
 for(let i=0;i<7;i++){
  model.setStage(i);run(i,V(80,80));
  assert.ok(stations.every(s=>s.visible),'station '+i+' must stay visible in stage '+i);
  assert.ok(ring.children.length>0,'crates must ride the ring in every stage');
 }
 model.setStage(1);assert.equal(feedback.visible,false,'a close-up of one link must not be crossed by the arrow');
 assert.equal(named('inventory-board').parent.visible,false,'the inventory signal waits for the feedback stage');
 model.setStage(4);assert.equal(feedback.visible,false);
 model.setStage(5);assert.equal(feedback.visible,true,'the feedback stage must show the arrow');
 model.setStage(6);
 assert.equal(feedback.visible,true,'the loop stage closes the circle');
 for(const n of ['production-board','inventory-board','unmet-board','exchange-board'])assert.ok(named(n).parent.visible,'stage 6 must keep the '+n+' board up');
 assert.ok(named('distribution-board').visible,'stage 6 keeps the distribution board up');
 assert.ok(feedback.children.some(c=>c.isMesh&&c.geometry.type==='TubeGeometry'),'the arrow needs a real tube, not a label');
});

test('crates, belts and smoke run on simulation time and freeze with it',()=>{
 const {root,model,named,run}=build();
 const inst=named('ring-crates').children.find(c=>c.isInstancedMesh);
 assert.ok(inst,'the ring needs instanced crates');
 run(1,V(80,80),true);const a=Float32Array.from(inst.instanceMatrix.array);
 run(2,V(80,80),true);const b=Float32Array.from(inst.instanceMatrix.array);
 assert.notDeepEqual(b,a,'crates must travel while the clock runs');
 run(2,V(80,80),false);assert.deepEqual(Float32Array.from(inst.instanceMatrix.array),b,'a paused clock freezes the ring');
 const conveyor=root.children.length;
 const belt=named('sorting-belt');
 run(3,V(80,80),true);const before=belt.children.map(c=>c.position.z);
 run(6,V(80,80),true);assert.notDeepEqual(belt.children.map(c=>c.position.z),before,'the sorting line keeps working');
 assert.ok(conveyor>0);
});

test('every stage label is anchored to a real place and a real stage',()=>{
 const {labels,model}=build();
 assert.ok(labels.length>=16,'the city needs named places, not floating prose: '+labels.length);
 for(const l of labels){
  assert.ok(l.userData.element.textContent.trim().length>1,'empty label at '+l.position.x);
  assert.ok(/[一-龥]/.test(l.userData.element.textContent),'signage must carry Chinese teaching text: '+l.userData.element.textContent);
  assert.ok(Number.isFinite(l.position.x)&&Number.isFinite(l.position.y)&&Number.isFinite(l.position.z));
  assert.ok(l.userData.stage>=0&&l.userData.stage<=6,'label belongs to a real stage: '+l.userData.element.textContent);
 }
 const overview=labels.filter(l=>l.userData.variant!=='detail');
 assert.ok(overview.length>=4,'the opening view must name the four links');
 model.setStage(3);
 assert.ok(labels.some(l=>l.userData.stage===3&&/未满足/.test(l.userData.element.textContent)),'the exchange stage must point at the unmet-demand queue');
});
