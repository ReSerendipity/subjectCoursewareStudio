import * as THREE from '../../toolkit/base/node_modules/three/build/three.module.js';
import {EffectComposer} from '../../toolkit/base/node_modules/three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from '../../toolkit/base/node_modules/three/examples/jsm/postprocessing/RenderPass.js';
import {SSAOPass} from '../../toolkit/base/node_modules/three/examples/jsm/postprocessing/SSAOPass.js';
import {UnrealBloomPass} from '../../toolkit/base/node_modules/three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from '../../toolkit/base/node_modules/three/examples/jsm/postprocessing/OutputPass.js';
window.THREE = THREE;
window.createPost = function (renderer, scene, camera) {
  const Q = Object.assign({ aoScale: .6, aoSamples: 12, bloomScale: 1, bloomStrength: .16, bloomRadius: .32, bloomThreshold: 1.05 }, window.__POST || {});
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const ao = new SSAOPass(scene, camera, Math.ceil(innerWidth * Q.aoScale), Math.ceil(innerHeight * Q.aoScale), Q.aoSamples);
  ao.kernelRadius = .42; ao.minDistance = .0015; ao.maxDistance = .055;
  composer.addPass(ao);
  const bloom = new UnrealBloomPass(new THREE.Vector2(Math.ceil(innerWidth * Q.bloomScale), Math.ceil(innerHeight * Q.bloomScale)), Q.bloomStrength, Q.bloomRadius, Q.bloomThreshold);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());
  const api = {
    render() { composer.render(); },
    resize(w, h) {
      composer.setSize(w, h);
      ao.setSize(Math.ceil(w * Q.aoScale), Math.ceil(h * Q.aoScale));
      bloom.setSize(Math.ceil(w * Q.bloomScale), Math.ceil(h * Q.bloomScale));
    },
    composer, ao, bloom, Q
  };
  window.__post = api;
  return api;
};
