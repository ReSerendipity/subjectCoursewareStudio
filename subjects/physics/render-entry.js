import * as THREE from '../build/node_modules/three/build/three.module.js';
import { RoundedBoxGeometry } from '../build/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from '../build/node_modules/three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '../build/node_modules/three/examples/jsm/postprocessing/RenderPass.js';
import { SSAOPass } from '../build/node_modules/three/examples/jsm/postprocessing/SSAOPass.js';
import { UnrealBloomPass } from '../build/node_modules/three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../build/node_modules/three/examples/jsm/postprocessing/OutputPass.js';

window.THREE = Object.assign({}, THREE, { RoundedBoxGeometry });
window.createPost = function (renderer, scene, camera) {
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const ao = new SSAOPass(scene, camera, Math.ceil(innerWidth * .58), Math.ceil(innerHeight * .58), 12);
  ao.kernelRadius = .26; ao.minDistance = .0012; ao.maxDistance = .055;
  composer.addPass(ao);
  const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .26, .42, .84);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  return {
    render() { composer.render(); },
    resize(w, h) { composer.setSize(w, h); ao.setSize(Math.ceil(w * .58), Math.ceil(h * .58)); },
    composer
  };
};
