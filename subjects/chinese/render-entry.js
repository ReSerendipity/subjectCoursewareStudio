import * as THREE from '../build/node_modules/three/build/three.module.js';
import {EffectComposer} from '../build/node_modules/three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from '../build/node_modules/three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from '../build/node_modules/three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from '../build/node_modules/three/examples/jsm/postprocessing/OutputPass.js';
window.THREE=THREE;
window.createPost=function(renderer,scene,camera){
 const composer=new EffectComposer(renderer);
 composer.addPass(new RenderPass(scene,camera));
 const bloom=new UnrealBloomPass(new THREE.Vector2(innerWidth,innerHeight),.24,.55,.85);composer.addPass(bloom);composer.addPass(new OutputPass());
 return{render(){composer.render();},resize(w,h){composer.setSize(w,h);},bloom,composer};
};
