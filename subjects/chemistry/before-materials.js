/* Rebuilds the pre-material-pass look (old constants + old 64px gradient env) for same-camera A/B evidence only. Not shipped. */
(function(){
 const app=window.lessonApp;if(!app)throw new Error('before-materials: app missing');
 let mats=null;app.scene.traverse(o=>{if(!mats&&o.userData&&o.userData.materials)mats=o.userData.materials;});
 if(!mats||!mats.tex)throw new Error('before-materials: material set not found');
 const T=window.THREE,renderer=app.renderer,scene=app.scene,{M,tex}=mats; const reset=(m,metalness,roughness)=>{m.metalness=metalness;m.roughness=roughness;m.envMapIntensity=1;if('roughnessMap'in m)m.roughnessMap=null;if('clearcoat'in m){m.clearcoat=0;m.clearcoatRoughness=0;}if('ior'in m)m.ior=1.5;if('specularIntensity'in m)m.specularIntensity=1;m.needsUpdate=true;};
 reset(M.steel,.85,.3);reset(M.copper,.72,.32);reset(M.white,.32,.47);reset(M.dark,.75,.38);
 reset(M.red,.48,.4);M.red.color.set(0xffffff);M.red.map=tex.red;M.red.bumpMap=tex.red;M.red.bumpScale=.007;M.red.needsUpdate=true;
 reset(M.concrete,.03,.93);reset(M.asphalt,.04,.95);reset(M.grating,.68,.6);
 M.black.metalness=.3;M.black.roughness=.6;M.black.envMapIntensity=1;M.black.needsUpdate=true;
 M.rail.color.set(0xbeab6e);M.rail.metalness=.62;M.rail.roughness=.35;M.rail.envMapIntensity=1;M.rail.needsUpdate=true;
 M.chrome.color.set(0xd4e0e3);M.chrome.roughness=.17;M.chrome.envMapIntensity=1;M.chrome.needsUpdate=true;
 M.blue.metalness=.62;M.blue.roughness=.34;M.blue.envMapIntensity=1;M.blue.needsUpdate=true;
 M.gold.color.set(0xaa7642);M.gold.metalness=.82;M.gold.roughness=.32;M.gold.envMapIntensity=1;M.gold.needsUpdate=true;
 M.glass.color.set(0x99cbd0);M.glass.metalness=.08;M.glass.roughness=.1;M.glass.opacity=.09;M.glass.envMapIntensity=1;M.glass.ior=1.5;M.glass.specularIntensity=1;M.glass.clearcoat=0;M.glass.clearcoatRoughness=0;M.glass.needsUpdate=true;
 const images=[];
 for(let i=0;i<6;i++){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#a9cfe8');g.addColorStop(.45,'#f5f4e8');g.addColorStop(.55,'#bcc4bc');g.addColorStop(1,'#7f8e96');x.fillStyle=g;x.fillRect(0,0,64,64);images.push(c);}
 const env=new T.CubeTexture(images);env.needsUpdate=true;const pmrem=new T.PMREMGenerator(renderer);const target=pmrem.fromCubemap(env);pmrem.dispose();env.dispose();
 scene.environment=target.texture;
})();
