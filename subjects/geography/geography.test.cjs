const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const THREE=(function(){for(const p of ['../build/node_modules/three/build/three.cjs','../../toolkit/base/node_modules/three/build/three.cjs','three/build/three.cjs','three']){try{return require(p)}catch{}}throw new Error('three not found; run: cd toolkit/base && npm install')})();
const DEFAULTS={sun:70,humidity:65,wind:4,permeability:35};

function build(){
  for(const f of ['geography-kit.js','scene.js'])assert.ok(fs.existsSync(path.join(__dirname,f)),f+' is missing');
  const box={window:{},console,Math,Date,performance:{now:()=>0}};
  vm.createContext(box);
  for(const f of ['geography-kit.js','scene.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),box);
  const scene=new THREE.Scene(),root=new THREE.Group();scene.add(root);
  const sun=new THREE.DirectionalLight(0xffffff,2.9),hemi=new THREE.HemisphereLight(0xffffff,0x444444,.85);
  scene.add(sun,hemi);
  const labels=[];
  const label=(text,x,y,z,stage=-1,variant='')=>{
    const a=new THREE.Object3D();a.position.set(x,y,z);
    a.userData.element={textContent:text,style:{},dataset:{}};a.userData.stage=stage;
    root.add(a);labels.push({anchor:a,text,stage,variant});return a;
  };
  const model=box.window.buildScene({THREE,root,label,scenario:'geography',scene,sun,hemi,renderer:null});
  return {box,scene,root,sun,hemi,labels,model,HydroModel:box.window.HydroModel};
}
const state=(over)=>Object.assign({values:Object.assign({},DEFAULTS),playing:false,cycle:'all',cutaway:true,stage:0},over||{});
const drawRange=(root,name)=>{const o=root.getObjectByName(name);assert.ok(o,'named object missing: '+name);return o.geometry.drawRange.count;};

test('hydro model is calibrated to the textbook teaching quantities',()=>{
  const {HydroModel}=build();
  const s=HydroModel.sample(DEFAULTS);
  assert.equal(+s.S.toFixed(1),65.0);
  assert.equal(+s.P.toFixed(1),45.5);
  assert.equal(+s.runoff.toFixed(1),29.6);
  assert.equal(+s.infiltration.toFixed(1),15.9);
  const hi=HydroModel.sample(Object.assign({},DEFAULTS,{permeability:80}));
  assert.equal(+hi.infiltration.toFixed(1),36.4);
  assert.equal(+hi.runoff.toFixed(1),9.1);
  const calm=HydroModel.sample(Object.assign({},DEFAULTS,{wind:0})).P;
  const gale=HydroModel.sample(Object.assign({},DEFAULTS,{wind:10})).P;
  assert.ok(gale>calm*1.4,'wind must visibly increase land precipitation: '+calm+' -> '+gale);
});

test('eight stages expose navigation targets and stay numerically finite',()=>{
  const {root,model}=build();
  assert.equal(model.targets.length,8);
  for(let s=0;s<8;s++){model.setStage(s);model.update(1.5,.016,state({stage:s}));}
  root.updateMatrixWorld(true);
  let meshes=0,triangles=0,textured=0;
  root.traverse(o=>{
    assert.ok(o.matrixWorld.elements.every(Number.isFinite),'non-finite matrix on '+(o.name||o.type));
    if(o.isMesh||o.isPoints){
      const arr=o.geometry.attributes.position.array;
      for(let i=0;i<arr.length;i+=97)if(!Number.isFinite(arr[i]))throw new Error('non-finite vertex on '+(o.name||o.type));
    }
    if(o.isMesh){
      meshes++;
      const mats=Array.isArray(o.material)?o.material:[o.material];
      if(mats.some(m=>m&&m.map))textured++;
      const per=o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count;
      triangles+=per/3*(o.isInstancedMesh?o.count:1);
    }
    if(o.isInstancedMesh){
      for(let i=0;i<o.instanceMatrix.count*16;i++)assert.ok(Number.isFinite(o.instanceMatrix.array[i]),'non-finite instance matrix');
    }
  });
  assert.ok(meshes>150,'mesh density below the sample bar: '+meshes);
  assert.ok(textured>60,'textured materials below the sample bar: '+textured);
  assert.ok(triangles>100000,'triangle budget below the sample bar: '+triangles);
});

test('every named water-path object exists on the section',()=>{
  const {root,model}=build();
  model.setStage(7);model.update(1,.016,state({stage:7}));
  for(const n of ['terrain','strata','river','river-glow','ocean','evap-ocean-near','evap-ocean-far','evap-land',
    'transport-vapor','transpiration','rain-main','rain-lee','rain-ocean','rain-inland','river-runoff',
    'infiltration','groundwater','hero-trail','underground','cycle-ocean-land','cycle-ocean-ocean','cycle-land-land'])
    assert.ok(root.getObjectByName(n),'missing scene object: '+n);
});

test('each calibration control moves its own part of the scene',()=>{
  const {root,sun,model}=build();
  model.setStage(0);
  model.update(1,.016,state());
  const base={runoff:drawRange(root,'river-runoff'),infil:drawRange(root,'infiltration'),
    evap:drawRange(root,'evap-ocean-near'),sun:sun.intensity,
    slant:root.getObjectByName('rain-main').material.uniforms.uSlant.value,
    transport:drawRange(root,'transport-vapor')};
  model.update(1,.016,state({values:Object.assign({},DEFAULTS,{permeability:80})}));
  assert.ok(drawRange(root,'river-runoff')<base.runoff-20,'permeability must thin surface runoff');
  model.update(1,.016,state({values:Object.assign({},DEFAULTS,{wind:10})}));
  assert.ok(root.getObjectByName('rain-main').material.uniforms.uSlant.value<base.slant-.05,'wind must slant the rain');
  assert.ok(drawRange(root,'transport-vapor')>base.transport,'wind must thicken the vapour stream');
  model.update(1,.016,state({values:Object.assign({},DEFAULTS,{humidity:100})}));
  assert.ok(drawRange(root,'evap-ocean-near')>base.evap,'humidity must lift ocean evaporation');
  model.update(1,.016,state({values:Object.assign({},DEFAULTS,{sun:100})}));
  assert.ok(sun.intensity>base.sun+.2,'sun control must brighten the key light');
});

test('stage emphasis and cycle isolation really change the scene',()=>{
  const {root,model}=build();
  model.setStage(1);model.update(1,.016,state({stage:1}));
  const evapOnly=drawRange(root,'evap-ocean-near'),rainIn1=drawRange(root,'rain-main');
  model.setStage(3);model.update(1,.016,state({stage:3}));
  const rainIn3=drawRange(root,'rain-main');
  assert.ok(rainIn3>rainIn1+100,'precipitation stage must rain harder than the evaporation stage');
  assert.ok(evapOnly>drawRange(root,'evap-ocean-near'),'evaporation stage must outrank the precipitation stage');
  const oceanRain=()=>root.getObjectByName('rain-ocean').material.uniforms.uOpacity.value;
  model.setStage(7);model.update(1,.016,state({stage:7}));
  const all=oceanRain();
  model.setCycle('ocean-land');model.update(1,.016,state({stage:7,cycle:'ocean-land'}));
  assert.ok(oceanRain()<all*.3,'highlighting one cycle must dim the marine-only particles');
  model.setCycle('all');model.update(1,.016,state({stage:7,cycle:'all'}));
  assert.ok(Math.abs(oceanRain()-all)<1e-6,'returning to all cycles must restore the marine particles');
});

test('labels belong to exactly one stage and cutaway hides the underground',()=>{
  const {root,labels,model}=build();
  const staged=labels.filter(l=>l.stage>=0);
  assert.ok(staged.length>15,'the section needs per-stage labels');
  for(let s=0;s<8;s++)assert.ok(staged.some(l=>l.stage===s),'stage '+s+' has no label');
  model.setCutaway(false);
  assert.equal(root.getObjectByName('underground').visible,false);
  model.setCutaway(true);
  assert.equal(root.getObjectByName('underground').visible,true);
});

test('running integrates the atmosphere and pausing freezes it',()=>{
  const {HydroModel,model,root}=build();
  HydroModel.reset();
  model.setStage(7);
  const hot=state({playing:true,stage:7,values:Object.assign({},DEFAULTS,{sun:100})});
  for(let i=0;i<60;i++)model.update(i*.05,.05,hot);
  const risen=HydroModel.S;
  assert.ok(risen>66,'a radiation surplus must load the atmosphere: S='+risen);
  const before=drawRange(root,'rain-ocean');
  for(let i=0;i<20;i++)model.update(10,.05,state({stage:7}));
  assert.equal(HydroModel.S,risen,'paused time must not change storage');
  assert.ok(before>0);
});
