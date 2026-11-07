const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const THREE=(function(){for(const p of ['../build/node_modules/three/build/three.cjs','../../toolkit/base/node_modules/three/build/three.cjs','three/build/three.cjs','three']){try{return require(p)}catch{}}throw new Error('three not found; run: cd toolkit/base && npm install')})();
const G=require('./grammar.cjs');
const L=require('./lesson-data.cjs');
function boot(){
 const box={window:{RelativeGrammar:G},console};vm.createContext(box);
 for(const f of ['grammar.cjs','syntax-kit.js','scene.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),box,{filename:f});
 const root=new THREE.Group(),scene=new THREE.Scene(),sun=new THREE.DirectionalLight(),hemi=new THREE.HemisphereLight();
 const label=(t,x,y,z,st=-1,v='')=>{const a=new THREE.Object3D();a.position.set(x,y,z);a.userData.element={textContent:t,hidden:false,style:{}};a.userData.stage=st;root.add(a);return a;};
 const model=box.window.buildScene({THREE,root,label,scene,sun,hemi,renderer:{shadowMap:{needsUpdate:false}}});
 return {box,root,scene,model};
}
test('lesson: seven stages, three controls, and the antecedent/role engine',()=>{
 assert.equal(L.stages.length,7);
 assert.deepEqual(Object.keys(L.controls).sort(),['antecedent','clause','pronoun']);
 const ok=L.evaluate({antecedent:'person',pronoun:'who',clause:'restrictive'});
 assert.equal(ok.valid,true);assert.equal(ok.roleLabel,'主语');assert.equal(ok.sentence,'The scientist who discovered radium won a prize.');
 const bad=L.evaluate({antecedent:'person',pronoun:'that',clause:'nonrestrictive'});
 assert.equal(bad.valid,false);assert.equal(bad.comma,true);assert.match(bad.explanation,/不能用 that/);
 const adv=L.evaluate({antecedent:'place',pronoun:'where',clause:'restrictive'});
 assert.equal(adv.roleLabel,'状语');assert.equal(adv.sentence,'This is the school where we first met.');
});
test('scene: seven targets and a dense, finite letterpress workshop',()=>{
 const {root,scene,model}=boot();
 assert.equal(model.targets.length,7);
 assert.equal(model.kind,'syntax-foundry');
 root.updateMatrixWorld(true);
 let meshes=0,tris=0;const mats=new Set();
 root.traverse(o=>{if(o.isMesh){meshes++;mats.add(o.material);const p=o.geometry.attributes.position;if(p){let n=(o.geometry.index?o.geometry.index.count:p.count)/3;if(o.isInstancedMesh)n*=o.count;tris+=n;}
  for(const el of o.matrixWorld.elements)assert.ok(Number.isFinite(el),'non-finite matrix');
  for(let i=0;i<p.count*3;i++)assert.ok(Number.isFinite(p.array[i]),'non-finite vertex');
 }});
 assert.ok(meshes>600,'meshes '+meshes);
 assert.ok(tris>100000,'triangles '+tris);
 assert.ok(mats.size>30,'materials '+mats.size);
 assert.ok(root.getObjectByName('type-sorts'),'instanced type sorts');
});
test('scene: pronoun wheel, role turret, comma gate, clause carriage and validity edge all move',()=>{
 const {root,model}=boot();
 const wheel=root.getObjectByName('pronoun-wheel-disc'),pointer=root.getObjectByName('role-pointer');
 const left=root.getObjectByName('comma-gate-left'),right=root.getObjectByName('comma-gate-right');
 const clause=root.getObjectByName('clause-rig'),edge=root.getObjectByName('antecedent-edge');
 assert.ok(wheel&&pointer&&left&&right&&clause&&edge);
 let values={antecedent:'person',pronoun:'who',clause:'restrictive'};for(let i=0;i<27;i++)model.update(i*.05,.05,{values,playing:true});
 const w0=wheel.rotation.z,r0=pointer.rotation.z,c0=clause.position.z,l0=left.rotation.z;
 values={antecedent:'place',pronoun:'where',clause:'nonrestrictive'};for(let i=0;i<40;i++)model.update(2+i*.05,.05,{values,playing:true});
 assert.notEqual(wheel.rotation.z,w0,'wheel must turn to the new pronoun');
 assert.notEqual(pointer.rotation.z,r0,'role pointer must move');
 assert.notEqual(clause.position.z,c0,'clause carriage must take the supplement lane');
 assert.notEqual(left.rotation.z,l0,'comma gate must open');
 assert.equal(left.rotation.z,-right.rotation.z);
 assert.equal(edge.material.color.getHex(),0xffc86a);
});
test('scene: invalid match turns the antecedent edge red',()=>{
 const {root,model}=boot();const edge=root.getObjectByName('antecedent-edge');
 model.update(0,.05,{values:{antecedent:'person',pronoun:'where',clause:'restrictive'},playing:false});
 assert.equal(edge.material.color.getHex(),0xa53b2d);
});
test('scene: stage props are scoped to their stage',()=>{
 const {root,model}=boot();
 const wheel=root.getObjectByName('pronoun-wheel'),turret=root.getObjectByName('role-turret'),gate=root.getObjectByName('comma-gate'),screen=root.getObjectByName('sentence-board'),err=root.getObjectByName('error-station'),out=root.getObjectByName('output-tray');
 for(const [stage,vis] of [[1,[0,0,0,0,0]],[2,[1,0,0,0,0]],[4,[0,1,0,0,0]],[5,[1,0,1,0,0]],[6,[0,0,0,1,1]]]){
  model.setStage(stage);
  assert.equal(+wheel.visible,vis[0],'wheel stage '+stage);
  assert.equal(+turret.visible,vis[1],'turret stage '+stage);
  assert.equal(+gate.visible,vis[2],'gate stage '+stage);
  assert.equal(+screen.visible,vis[3],'screen stage '+stage);
  assert.equal(+err.visible,vis[4],'error stage '+stage);
  assert.equal(+out.visible,vis[4],'output stage '+stage);
 }
});
test('scene: reading head follows play/pause and stage updates survive finite check',()=>{
 const {root,model}=boot();const head=root.getObjectByName('reading-head');assert.ok(head);
 model.update(1,.05,{values:{antecedent:'person',pronoun:'who',clause:'restrictive'},playing:true});assert.equal(head.visible,true);
 model.update(1,.05,{values:{antecedent:'person',pronoun:'who',clause:'restrictive'},playing:false});assert.equal(head.visible,false);
 for(let s=0;s<7;s++){model.setStage(s);model.update(s,.05,{values:{antecedent:'thing',pronoun:'which',clause:s===5?'nonrestrictive':'restrictive'},playing:false});}
});
test('grammar: matrix is 5 antecedents by 4 roles and the selected cell is unique',()=>{
 assert.equal(Object.keys(G.MATRIX).length,5);assert.ok(G.MATRIX.person.every(r=>typeof r==='string'));
 assert.equal(G.ROLES.length,4);
 for(const a of Object.keys(G.MATRIX))assert.equal(G.MATRIX[a].length,4);
 const r=G.analyze({antecedent:'thing',pronoun:'which',clause:'nonrestrictive'});
 assert.equal(r.matrixRow,'thing');assert.equal(r.matrixCol,'object');assert.equal(r.valid,true);assert.equal(r.comma,true);
});
