const fs=require('fs'),path=require('path'),vm=require('vm');const THREE=(function(){for(const p of ['../build/node_modules/three/build/three.cjs','../../toolkit/base/node_modules/three/build/three.cjs','three/build/three.cjs','three']){try{return require(p)}catch{}}throw new Error('three not found; run: cd toolkit/base && npm install')})();const lesson=require('./lesson-data.cjs');
const box={window:{},console,innerWidth:1440,innerHeight:1080};vm.createContext(box);vm.runInContext(fs.readFileSync('bio-kit.js','utf8'),box);box.window.LESSON=lesson;vm.runInContext(fs.readFileSync('scene.js','utf8'),box);
const root=new THREE.Group(),labels=[];const label=(t,x,y,z,s=-1)=>{const a=new THREE.Object3D();a.position.set(x,y,z);a.userData.element={textContent:t,style:{}};a.userData.stage=s;root.add(a);labels.push(a);return a;};
const model=box.window.buildScene({THREE,root,label,scene:new THREE.Scene()});
model.update(2,0,{values:{light:0,co2:10,temp:5,water:10},stage:7,playing:false,cutaway:true});
console.log(labels.map(l=>l.userData.element.textContent).filter(t=>t.includes('光')));
console.log('has 无光:',labels.some(l=>l.userData.element.textContent.includes('无光')));
