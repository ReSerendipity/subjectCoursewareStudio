import * as THREE from '../build/node_modules/three/build/three.module.js';
import {EffectComposer} from '../build/node_modules/three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from '../build/node_modules/three/examples/jsm/postprocessing/RenderPass.js';
import {SSAOPass} from '../build/node_modules/three/examples/jsm/postprocessing/SSAOPass.js';
import {UnrealBloomPass} from '../build/node_modules/three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from '../build/node_modules/three/examples/jsm/postprocessing/OutputPass.js';
window.THREE = THREE;
/* 档位必须「构造时就声明」：共享 app 在初始化阶段就会调一次 resize()，
   所以只在 resize() 里缩放的写法实际首帧就是缩放档——构造参数于是变成假注释，
   读代码的人会判成满分辨率（本轮我自己就据此写错过结论）。
   构造与 resize 两处都用同一个系数，档位可被 output/build/audit-post-chain.cjs 实测核对。 */
window.createPost = function (renderer, scene, camera) {
  const Q = Object.assign({ aoScale: .6, aoSamples: 12, bloomScale: 1, bloomStrength: .16, bloomRadius: .32, bloomThreshold: 1.05 }, window.__POST || {});
  const aoW = Math.ceil(innerWidth * Q.aoScale), aoH = Math.ceil(innerHeight * Q.aoScale);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const ao = new SSAOPass(scene, camera, aoW, aoH, Q.aoSamples);
  ao.kernelRadius = .5; ao.minDistance = .0015; ao.maxDistance = .06;
  composer.addPass(ao);
  const bloom = new UnrealBloomPass(new THREE.Vector2(Math.ceil(innerWidth * Q.bloomScale), Math.ceil(innerHeight * Q.bloomScale)), Q.bloomStrength, Q.bloomRadius, Q.bloomThreshold);
  composer.addPass(bloom); composer.addPass(new OutputPass());
  const api = { render() { composer.render(); }, resize(w, h) { composer.setSize(w, h); ao.setSize(Math.ceil(w * Q.aoScale), Math.ceil(h * Q.aoScale)); bloom.setSize(Math.ceil(w * Q.bloomScale), Math.ceil(h * Q.bloomScale)); }, composer, ao, bloom, Q };
  window.__post = api; return api;
};
