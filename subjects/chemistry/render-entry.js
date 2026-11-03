import * as THREE from '../build/node_modules/three/build/three.module.js';
import {EffectComposer} from '../build/node_modules/three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from '../build/node_modules/three/examples/jsm/postprocessing/RenderPass.js';
import {SSAOPass} from '../build/node_modules/three/examples/jsm/postprocessing/SSAOPass.js';
import {UnrealBloomPass} from '../build/node_modules/three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from '../build/node_modules/three/examples/jsm/postprocessing/OutputPass.js';
window.THREE=THREE;
window.createPost=function(renderer,scene,camera){
 const composer=new EffectComposer(renderer);
 composer.addPass(new RenderPass(scene,camera));
 const ao=new SSAOPass(scene,camera,Math.ceil(innerWidth*.6),Math.ceil(innerHeight*.6),12);ao.kernelRadius=.38;ao.minDistance=.002;ao.maxDistance=.06;composer.addPass(ao);
 const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.18,.28,1.15);composer.addPass(bloom);composer.addPass(new OutputPass());
 return{render(){composer.render();},resize(w,h){composer.setSize(w,h);ao.setSize(Math.ceil(w*.6),Math.ceil(h*.6));},composer};
};
