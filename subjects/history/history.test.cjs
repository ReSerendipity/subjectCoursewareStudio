const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const THREE=(function(){for(const p of ['../build/node_modules/three/build/three.cjs','../../toolkit/base/node_modules/three/build/three.cjs','three/build/three.cjs','three']){try{return require(p)}catch{}}throw new Error('three not found; run: cd toolkit/base && npm install')})();
const lesson=require('./lesson-data.cjs');

function build(){
 for(const f of ['history-kit.js','scene.js'])assert.ok(fs.existsSync(path.join(__dirname,f)),f+' is missing');
 const box={window:{},console};vm.createContext(box);
 for(const f of ['history-kit.js','scene.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),box);
 assert.equal(typeof box.window.HistoryKit,'function','kit must register on window');
 const root=new THREE.Group(),scene=new THREE.Scene(),labels=[];
 const label=(text,x,y,z,stage=-1,variant='')=>{const a=new THREE.Object3D();a.position.set(x,y,z);a.userData.element={textContent:text,style:{},hidden:false};a.userData.stage=stage;root.add(a);labels.push(a);return a;};
 const sun=new THREE.DirectionalLight(0xffffff,1);sun.shadow={mapSize:{set(){}},camera:{},bias:0,normalBias:0,autoUpdate:true};
 const model=box.window.buildScene({THREE,root,scene,sun,hemi:new THREE.HemisphereLight(),renderer:null,label});
 return {root,scene,labels,model,kit:box.window.HistoryKit};
}
const state=(year,playing)=>({values:{year,speed:50},playing});

test('eight teaching views carry finite, dense geometry',()=>{
 const {root,model}=build();
 assert.equal(model.targets.length,8,'one camera framing per stage');
 for(let s=0;s<8;s++){model.setStage(s);model.update(1,.016,state(1830,true));}
 root.updateMatrixWorld(true);
 let meshes=0,triangles=0,instanced=0;
 root.traverse(o=>{
  assert.ok(o.matrixWorld.elements.every(Number.isFinite),'non-finite matrix on '+(o.name||o.type));
  if(o.isMesh){meshes++;const g=o.geometry;assert.ok([...g.attributes.position.array].every(Number.isFinite),'non-finite vertex on '+(o.name||g.type));
   const t=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1);triangles+=t;if(o.isInstancedMesh)instanced++;}
 });
 assert.ok(meshes>400,'expected a dense bespoke scene, got '+meshes);
 assert.ok(triangles>100000,'expected >100k triangles, got '+Math.round(triangles));
 assert.ok(instanced>4,'instanced vegetation/props expected, got '+instanced);
 for(const t of model.targets){assert.equal(t.target.length,3);assert.ok(t.distance>5&&t.distance<120);assert.ok(t.polar>.6&&t.polar<1.55);}
});

test('every element appears only from its documented year',()=>{
 const {root,model}=build();
 const g=model.groups;
 const vis=y=>{model.applyYear(y);return{mill:g.mill.visible,watt:g.watt.visible,boat:g.boat.visible,rail:g.railway.visible,town:[g.town1,g.town2,g.town3,g.town4].map(t=>t.visible?1:0).join('')};};
 assert.deepEqual(vis(1770),{mill:false,watt:false,boat:false,rail:false,town:'0000'});
 assert.equal(vis(1771).mill,true,'Cromford mill must appear in 1771');
 assert.equal(vis(1776).watt,true,'Watt engine must appear in 1776');
 assert.equal(vis(1806).boat,false,'the steamer must stay hidden before 1807');
 assert.equal(vis(1807).boat,true,'the steamer must appear in 1807');
 assert.equal(vis(1824).rail,false,'the railway must stay hidden before 1825');
 assert.equal(vis(1825).rail,true,'the railway must appear in 1825');
 assert.equal(vis(1777).town,'0000');assert.equal(vis(1778).town,'1000');
 assert.equal(vis(1795).town,'1100');assert.equal(vis(1815).town,'1110');assert.equal(vis(1835).town,'1111');
 assert.equal(model.getYear(),1835);
});

test('machinery moves with the run clock and freezes without it',()=>{
 const {root,model}=build();
 model.applyYear(1840);
 const snap=()=>{const pick=n=>root.getObjectByName(n);return [pick('engine-beam').rotation.z,pick('flywheel').rotation.z,pick('water-wheel').rotation.z,pick('governor').rotation.y,pick('power-loom-1').position.x,pick('locomotive').position.x,pick('steamboat').position.x,pick('mine-cage').position.y];};
 model.update(1,.016,state(1840,true));const a=snap();
 model.update(2,.016,state(1840,true));const b=snap();
 assert.ok(a.some((v,i)=>Math.abs(v-b[i])>1e-4),'playing must advance the mechanism state');
 assert.notEqual(a[0],b[0],'beam');assert.notEqual(a[1],b[1],'flywheel');assert.notEqual(a[6],b[6],'boat drifts on the river');
 const c=snap();
 model.update(3,.5,state(1840,false));assert.deepEqual(snap(),c,'pausing must freeze every mechanism');
});

test('surface families stay distinct',()=>{
 const {root,scene}=build();
 const mats=new Set();root.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>mats.add(m));});
 scene.traverse(o=>{if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>mats.add(m));});
 assert.ok(mats.size>60,'expected a broad material set, got '+mats.size);
 const list=[...mats];
 assert.ok(list.some(m=>m.isMeshPhysicalMaterial&&m.clearcoat>=.5),'glass needs a physical clearcoat layer');
 assert.ok(list.filter(m=>m.metalness>=.6).length>=3,'iron/brass/copper must read as metal');
 assert.ok(list.filter(m=>m.roughness>=.9).length>=6,'brick, stone, slate, wood, soil and grass must read as dielectrics');
 assert.ok(list.filter(m=>m.isShaderMaterial).length>=2,'sky and river water run on their own shaders');
 assert.ok(list.some(m=>m.flatShading),'vegetation and rock use flat shading');
});

test('lesson content keeps the historiography line and full stage coverage',()=>{
 assert.equal(lesson.stages.length,8);
 assert.equal(lesson.stageEvent.length,8);
 assert.ok(lesson.stages[2].title.includes('而不是发明'),'the Watt stage must state improvement, not invention');
 assert.ok(lesson.stages[2].body.includes('分离冷凝器'));
 assert.ok(!/瓦特发明了蒸汽机/.test(lesson.stages.map(s=>s.body+s.formula).join('')),'no text may credit Watt with inventing the engine');
 for(const [i,s] of lesson.stages.entries()){
  assert.ok(s.title.length>3,'stage '+i+' title');
  assert.ok(s.body.length>60,'stage '+i+' body');
  assert.ok(s.formula,'stage '+i+' formula/source line');
  assert.ok(s.cause&&s.cause.tech.length&&s.cause.org.length&&s.cause.soc.length&&s.cause.note,'stage '+i+' causal track');
  assert.ok(Array.isArray(s.controls)&&s.controls.includes('year'),'stage '+i+' controls');
 }
 const years=lesson.events.map(e=>e.year);
 assert.deepEqual(years,[...years].sort((a,b)=>a-b),'events must be chronological');
 for(const e of lesson.events){assert.ok(e.year>=1760&&e.year<=1850);assert.ok(e.title.length>3&&e.source.length>3,'event '+e.year+' needs a title and a source');}
 assert.ok(lesson.events.some(e=>e.year===1769&&/专利/.test(e.title+e.source)));
 const early=lesson.evaluate({year:1765,speed:50},1),late=lesson.evaluate({year:1848,speed:50},7);
 assert.equal(early.metrics.length,3);assert.ok(late.seen>early.seen,'seen count must grow with the year');
 assert.ok(lesson.stages[7].impact&&lesson.stages[7].impact.good.length>=2&&lesson.stages[7].impact.cost.length>=3,'final stage needs both credit and cost tags');
});

test('labels belong to a stage and never leak across the timeline',()=>{
 const {labels,model}=build();
 assert.ok(labels.length>=18,'expected overview plus per-stage labels, got '+labels.length);
 const stages=new Set(labels.map(a=>a.userData.stage));
 for(const s of stages)assert.ok(s===0||s===-1||(s>=1&&s<=7),'label stage out of range: '+s);
 assert.ok([...stages].length>=8,'labels must cover every teaching view');
});
