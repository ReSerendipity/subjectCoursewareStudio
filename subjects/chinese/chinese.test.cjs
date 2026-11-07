const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const THREE=(function(){for(const p of ['../build/node_modules/three/build/three.cjs','../../toolkit/base/node_modules/three/build/three.cjs','three/build/three.cjs','three']){try{return require(p)}catch{}}throw new Error('three not found; run: cd toolkit/base && npm install')})();
function build(){for(const f of ['river-kit.js','scene.js'])assert.ok(fs.existsSync(path.join(__dirname,f)),'Missing '+f);const box={window:{},console};vm.createContext(box);for(const f of ['river-kit.js','scene.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),box);
 const root=new THREE.Group(),labels=[];const label=(text,x,y,z,stage=-1,variant='')=>{const a=new THREE.Object3D();a.position.set(x,y,z);a.userData.element={textContent:text,style:{}};a.userData.stage=stage;root.add(a);labels.push({text,x,y,z,stage,variant});return a;};
 const model=box.window.buildScene({THREE,root,label,scenario:'chinese',scene:new THREE.Scene(),sun:new THREE.DirectionalLight(),hemi:new THREE.HemisphereLight()});
 return{root,model,labels};}
const state=(time=21,wind=3,extra={})=>({values:{time,wind},playing:false,stage:0,...extra});
test('eight teaching views expose finite navigation targets',()=>{const {root,model}=build();assert.equal(model.targets.length,8);for(const t of model.targets){assert.equal(t.target.length,3);assert.ok(t.distance>3&&t.distance<95);assert.ok(t.polar>.2&&t.polar<1.6);}
 for(let i=0;i<8;i++){model.setStage(i);model.update(i*.7,.016,state(21,3));}
 root.updateMatrixWorld(true);let meshes=0;root.traverse(o=>{assert.ok(o.matrixWorld.elements.every(Number.isFinite),'Non-finite matrix on '+o.type);if(o.isMesh||o.isPoints){meshes++;const pos=o.geometry.attributes.position;if(pos)assert.ok([...pos.array].every(Number.isFinite),'Non-finite vertex in a '+o.geometry.type);}});assert.ok(meshes>120,'The river stage must be densely modelled, got '+meshes);});
test('moon rises with the hour and wind drives the water shader',()=>{const {root,model}=build();const moon=root.getObjectByName('moon'),water=root.getObjectByName('water');assert.ok(moon&&water);
 model.update(0,0,state(18));const low=moon.position.y;model.update(0,0,state(24));const high=moon.position.y;assert.ok(high>low+8,'The moon must climb across the night sky');
 const u=water.material.uniforms;model.update(0,0,state(21,0));const calm=u.uWind.value;model.update(0,0,state(21,10));assert.ok(u.uWind.value>calm+.8,'Wind must reach the water surface');});
test('the guest only raises the flute at the flute stage',()=>{const {root,model}=build();const flute=root.getObjectByName('flute'),guest=root.getObjectByName('guest');assert.ok(flute&&guest);
 model.setStage(4);for(let i=0;i<80;i++)model.update(i*.05,.05,state(21,3));assert.equal(flute.visible,true);const raised=guest.userData.armR.position.y+guest.userData.armR.quaternion.w;
 model.setStage(1);for(let i=0;i<120;i++)model.update(i*.05,.05,state(21,3));assert.equal(flute.visible,false);assert.notEqual(guest.userData.armR.quaternion.w,raised);});
test('every stage carries its scene labels and the boat stays on the river',()=>{const {root,model,labels}=build();const boat=root.getObjectByName('boat');assert.ok(boat);
 const covered=new Set(labels.filter(l=>l.stage>0).map(l=>l.stage));for(let i=1;i<8;i++)assert.ok(covered.has(i),'Stage '+i+' has no scene label');
 assert.ok(labels.length>=8);model.setStage(0);for(let i=0;i<40;i++)model.update(i*.05,.05,state(21,3));
 root.updateMatrixWorld(true);const p=new THREE.Vector3();boat.getWorldPosition(p);assert.ok(Math.abs(p.x+1.2)<2&&Math.abs(p.z-3)<3&&p.y<1.2,'The boat must stay near its waterline, got '+p.toArray());});
