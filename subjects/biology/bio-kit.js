window.BioKit=function(T,root){
 const TAU=Math.PI*2;
 let seed=91357;const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const hasDOM=typeof document!=='undefined';
 const textures={},materials=new Map(),geoms=new Map();
 function canvasTexture(name,w,h,paint,srgb=true){
  if(textures[name])return textures[name];
  if(!hasDOM)return null;
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');paint(x,w,h);
  const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;textures[name]=t;return t;
 }
 function noiseFill(ctx,w,h,cols,alpha=.15){
  const img=ctx.getImageData(0,0,w,h);
  for(let i=0;i<img.data.length;i+=4){const n=(rnd()-.5)*cols;img.data[i]=Math.max(0,Math.min(255,img.data[i]+n));img.data[i+1]=Math.max(0,Math.min(255,img.data[i+1]+n));img.data[i+2]=Math.max(0,Math.min(255,img.data[i+2]+n));}
  ctx.putImageData(img,0,0);
 }
 const tex={};
 tex.membrane=canvasTexture('membrane',512,512,(x,w,h)=>{
  const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#2e8f75');g.addColorStop(.45,'#57b99a');g.addColorStop(1,'#1c6a55');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(const y0 of [h*.28,h*.72]){
   for(let row=-1;row<2;row++)for(let i=0;i<46;i++){
    const px=(i*12+row*6+w)%w,py=y0+row*7;
    x.fillStyle='rgba(226,255,240,.5)';x.beginPath();x.ellipse(px,py,3.4,2.4,0,0,TAU);x.fill();
    x.fillStyle='rgba(16,64,52,.5)';x.beginPath();x.ellipse(px+1.5,py+2.4,3,1.7,0,0,TAU);x.fill();
   }
  }
  for(let i=0;i<38;i++){const px=rnd()*w,py=rnd()*h,r=4+rnd()*13;x.fillStyle='rgba(226,250,218,'+(.08+rnd()*.13)+')';x.beginPath();x.ellipse(px,py,r,r*.62,rnd()*TAU,0,TAU);x.fill();}
  for(let i=0;i<900;i++){const px=rnd()*w,py=rnd()*h;x.fillStyle='rgba(255,255,255,'+(.03+rnd()*.06)+')';x.fillRect(px,py,1.2,1.2);}
  noiseFill(x,w,h,16);
 });
 tex.membraneBump=canvasTexture('membraneBump',256,256,(x,w,h)=>{
  x.fillStyle='#808080';x.fillRect(0,0,w,h);
  for(let i=0;i<2600;i++){const px=rnd()*w,py=rnd()*h,r=1+rnd()*3;x.fillStyle='rgba('+(90+rnd()*90|0)+',0,0,0)';x.fillStyle='rgba('+(90+rnd()*90|0)+','+(90+rnd()*90|0)+','+(90+rnd()*90|0)+','+(.05+rnd()*.16)+')';x.beginPath();x.arc(px,py,r,0,TAU);x.fill();}
 },false);
 tex.protein=canvasTexture('protein',256,256,(x,w,h)=>{
  x.fillStyle='#e7f5ea';x.fillRect(0,0,w,h);
  for(let i=0;i<120;i++){const px=rnd()*w,py=rnd()*h,r=5+rnd()*18;const g=x.createRadialGradient(px-r*.3,py-r*.3,1,px,py,r);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.65,'rgba(186,220,196,.65)');g.addColorStop(1,'rgba(120,165,140,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,TAU);x.fill();}
  for(let i=0;i<700;i++){x.fillStyle='rgba(110,150,128,'+(.03+rnd()*.08)+')';x.fillRect(rnd()*w,rnd()*h,1+rnd()*1.5,1+rnd()*1.5);}
 },true);
 tex.enzyme=canvasTexture('enzyme',512,512,(x,w,h)=>{
  x.fillStyle='#e8f6e8';x.fillRect(0,0,w,h);
  for(let i=0;i<90;i++){const px=rnd()*w,py=rnd()*h,r=14+rnd()*46;const g=x.createRadialGradient(px-r*.3,py-r*.35,2,px,py,r);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.55,'rgba(186,226,190,.7)');g.addColorStop(1,'rgba(96,152,118,0)');x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,TAU);x.fill();}
  for(let i=0;i<250;i++){const px=rnd()*w,py=rnd()*h,r=2+rnd()*8;x.strokeStyle='rgba(94,142,108,'+(.06+rnd()*.1)+')';x.lineWidth=1;x.beginPath();x.arc(px,py,r,0,TAU);x.stroke();}
  noiseFill(x,w,h,10);
 },true);
 tex.stroma=canvasTexture('stroma',512,512,(x,w,h)=>{
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1b624f');g.addColorStop(.5,'#2b8168');g.addColorStop(1,'#144c3d');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<160;i++){const px=rnd()*w,py=rnd()*h,r=6+rnd()*40;const gg=x.createRadialGradient(px,py,1,px,py,r);gg.addColorStop(0,'rgba(170,235,190,'+(.05+rnd()*.12)+')');gg.addColorStop(1,'rgba(30,90,70,0)');x.fillStyle=gg;x.beginPath();x.arc(px,py,r,0,TAU);x.fill();}
  for(let i=0;i<1400;i++){x.fillStyle='rgba(210,245,215,'+(.04+rnd()*.12)+')';const px=rnd()*w,py=rnd()*h,r=.5+rnd()*1.6;x.beginPath();x.arc(px,py,r,0,TAU);x.fill();}
 },true);
 tex.granule=canvasTexture('granule',128,128,(x,w,h)=>{
  x.fillStyle='#8fd6a8';x.fillRect(0,0,w,h);
  for(let i=0;i<500;i++){x.fillStyle='rgba('+(150+rnd()*80|0)+','+(210+rnd()*40|0)+','+(150+rnd()*70|0)+','+(.1+rnd()*.25)+')';x.beginPath();x.arc(rnd()*w,rnd()*h,1+rnd()*4,0,TAU);x.fill();}
 },true);
 tex.lumen=canvasTexture('lumen',256,256,(x,w,h)=>{
  const g=x.createRadialGradient(w/2,h/2,4,w/2,h/2,w*.55);g.addColorStop(0,'rgba(196,255,235,.9)');g.addColorStop(.45,'rgba(74,215,175,.44)');g.addColorStop(1,'rgba(10,80,64,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<26;i++){x.strokeStyle='rgba(210,255,240,'+(.04+rnd()*.08)+')';x.lineWidth=1;x.beginPath();const y=rnd()*h;for(let px=0;px<=w;px+=12)x.lineTo(px,y+Math.sin(px*.05+i)*5);x.stroke();}
 },true);
 tex.wall=canvasTexture('wall',512,512,(x,w,h)=>{
  x.fillStyle='#b9d6bd';x.fillRect(0,0,w,h);
  for(let i=0;i<80;i++){const y=rnd()*h;x.strokeStyle='rgba(244,255,235,'+(.14+rnd()*.2)+')';x.lineWidth=1+rnd()*4;x.beginPath();x.moveTo(0,y);for(let px=0;px<=w;px+=24)x.lineTo(px,y+Math.sin(px*.02+i)*8);x.stroke();}
  for(let i=0;i<40;i++){const px=rnd()*w;x.strokeStyle='rgba(105,150,118,'+(.06+rnd()*.14)+')';x.lineWidth=1+rnd()*3;x.beginPath();x.moveTo(px,0);x.bezierCurveTo(px+30,h*.3,px-30,h*.6,px+10,h);x.stroke();}
  noiseFill(x,w,h,16);
 },true);
 tex.starch=canvasTexture('starch',256,256,(x,w,h)=>{
  x.fillStyle='#efe8d2';x.fillRect(0,0,w,h);
  for(let k=0;k<16;k++){x.strokeStyle='rgba(200,190,160,'+(.1+rnd()*.16)+')';x.lineWidth=1+rnd()*2;x.beginPath();x.ellipse(w/2,h/2,20+k*8,14+k*7,k*.3,0,TAU);x.stroke();}
  noiseFill(x,w,h,9);
 },true);
 tex.water=canvasTexture('water',256,256,(x,w,h)=>{
  x.fillStyle='#8fd8e8';x.fillRect(0,0,w,h);
  for(let i=0;i<30;i++){x.strokeStyle='rgba(235,255,255,'+(.1+rnd()*.2)+')';x.lineWidth=1;x.beginPath();const y=rnd()*h;for(let px=0;px<=w;px+=8)x.lineTo(px,y+Math.sin(px*.08+i)*4);x.stroke();}
 },true);
 tex.glow=canvasTexture('glow',128,128,(x,w,h)=>{
  const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.22,'rgba(255,255,255,.85)');g.addColorStop(.55,'rgba(255,255,255,.28)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
 },false);
 tex.sun=canvasTexture('sun',256,256,(x,w,h)=>{
  const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,252,228,1)');g.addColorStop(.18,'rgba(255,236,166,.98)');g.addColorStop(.42,'rgba(255,198,98,.35)');g.addColorStop(1,'rgba(255,180,80,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
 },true);
 tex.godray=canvasTexture('godray',256,512,(x,w,h)=>{
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,244,206,.5)');g.addColorStop(.35,'rgba(226,255,212,.24)');g.addColorStop(1,'rgba(160,235,196,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<70;i++){x.fillStyle='rgba(255,255,255,'+(.015+rnd()*.04)+')';x.fillRect(rnd()*w,rnd()*h,1+rnd()*3,h*rnd());}
 },true);
 tex.bokeh=canvasTexture('bokeh',128,128,(x,w,h)=>{
  const g=x.createRadialGradient(w/2,h/2,w*.18,w/2,h/2,w*.48);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.68,'rgba(255,255,255,.5)');g.addColorStop(.9,'rgba(255,255,255,.18)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
 },false);
 tex.cellscape=canvasTexture('cellscape',1024,512,(x,w,h)=>{
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0a2b24');g.addColorStop(.45,'#0e3a2e');g.addColorStop(1,'#061a15');x.fillStyle=g;x.fillRect(0,0,w,h);
  for(let i=0;i<26;i++){const px=rnd()*w,py=h*.15+rnd()*h*.8,r=18+rnd()*46;const gg=x.createRadialGradient(px,py,0,px,py,r);gg.addColorStop(0,'rgba(150,228,184,'+(.012+rnd()*.022)+')');gg.addColorStop(1,'rgba(20,60,48,0)');x.fillStyle=gg;x.beginPath();x.arc(px,py,r,0,TAU);x.fill();}
  for(let i=0;i<150;i++){const px=rnd()*w,py=rnd()*h*.95,r=1+rnd()*4.5;const warm=rnd()>.55;const col=warm?'rgba(255,226,160,':'rgba(170,255,215,';const gg=x.createRadialGradient(px,py,0,px,py,r);gg.addColorStop(0,col+(.08+rnd()*.2)+')');gg.addColorStop(1,col+'0)');x.fillStyle=gg;x.beginPath();x.arc(px,py,r,0,TAU);x.fill();}
  for(let i=0;i<30;i++){const px=rnd()*w,py=rnd()*h,ln=8+rnd()*22,a=rnd()*TAU;x.strokeStyle='rgba(180,226,196,'+(.02+rnd()*.05)+')';x.lineWidth=.6+rnd()*1.4;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+Math.cos(a)*ln*.5+8,py+Math.sin(a)*ln*.5,px+Math.cos(a)*ln,py+Math.sin(a)*ln);x.stroke();}
  const vg=x.createLinearGradient(0,0,w,0);vg.addColorStop(0,'rgba(3,14,11,.55)');vg.addColorStop(.5,'rgba(3,14,11,0)');vg.addColorStop(1,'rgba(3,14,11,.5)');x.fillStyle=vg;x.fillRect(0,0,w,h);
 },true);
 tex.dna=canvasTexture('dna',256,256,(x,w,h)=>{
  x.clearRect(0,0,w,h);for(let i=0;i<2;i++){x.strokeStyle=i?'rgba(210,255,235,.55)':'rgba(150,235,205,.4)';x.lineWidth=2;x.beginPath();for(let py=0;py<=h;py+=6){const px=w/2+Math.sin(py*.05+i*Math.PI)*w*.2;x.lineTo(px,py);}x.stroke();}
 },true);
 function material(color,opt={}){const key=color+'|'+JSON.stringify(opt);if(materials.has(key))return materials.get(key);const {physical,...o}=opt;const m=physical?new T.MeshPhysicalMaterial({color,roughness:.5,metalness:0,envMapIntensity:1,...o}):new T.MeshStandardMaterial({color,roughness:.55,metalness:.02,envMapIntensity:1,...o});materials.set(key,m);return m;}
 function textured(name,color,opt={}){const key='t'+name+color+JSON.stringify(opt);if(materials.has(key))return materials.get(key);const {physical,map,roughness=.5,metalness=0,envMapIntensity=1,...o}=opt;const params={color,roughness,metalness,envMapIntensity,map:map===undefined?tex[name]||null:map,...o};if(tex[name+'Bump']||name==='membrane'){params.bumpMap=tex[name+'Bump']||tex[name];params.bumpScale=o.bumpScale??.02;}const m=physical?new T.MeshPhysicalMaterial(params):new T.MeshStandardMaterial(params);materials.set(key,m);return m;}
 const M={
  membrane:textured('membrane',0x1b7459,{physical:true,transparent:true,opacity:.52,roughness:.38,clearcoat:.18,clearcoatRoughness:.22,iridescence:.12,iridescenceIOR:1.27,iridescenceThicknessRange:[140,380],side:T.DoubleSide,depthWrite:false,envMapIntensity:.5,specularIntensity:.45,emissive:0x052a20,emissiveIntensity:.22,bumpScale:.05}),
  membraneSoft:textured('membrane',0x125a46,{physical:true,transparent:true,opacity:.4,roughness:.44,clearcoat:.14,clearcoatRoughness:.24,iridescence:.08,side:T.DoubleSide,depthWrite:false,envMapIntensity:.42,emissive:0x03231a,emissiveIntensity:.22,bumpScale:.04}),
  membraneDeep:textured('membrane',0x0d4a39,{physical:true,transparent:true,opacity:.42,roughness:.46,clearcoat:.12,iridescence:.06,side:T.DoubleSide,depthWrite:false,envMapIntensity:.38,emissive:0x021d16,emissiveIntensity:.2,bumpScale:.03}),
  envelope:textured('membrane',0xa9f2dd,{physical:true,transparent:true,opacity:.07,roughness:.08,clearcoat:1,clearcoatRoughness:.03,iridescence:.3,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.7,bumpScale:.006}),
  envelopeInner:textured('membrane',0xc9ffe9,{physical:true,transparent:true,opacity:.042,roughness:.12,clearcoat:1,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.5}),
  rim:textured('membrane',0x63ffd2,{roughness:.3,metalness:.08,emissive:0x16b98e,emissiveIntensity:1.1,transparent:true,opacity:.92}),
  /* rimSolid：与 rim 同色同发光但不混合。只给最粗的两圈发光环用（每帧整屏 .58 屏的混合面积），
     α .92→1 视觉差别 8%，却能省下这两圈的读-改-写与它挡住的后级过绘。 */
  rimSolid:textured('membrane',0x63ffd2,{roughness:.3,metalness:.08,emissive:0x16b98e,emissiveIntensity:1.1}),
  lumen:new T.MeshStandardMaterial({color:0x062e24,emissive:0x12a37f,emissiveIntensity:.32,transparent:true,opacity:.4,depthWrite:false,side:T.DoubleSide}),
  lumenFloor:textured('membrane',0x0c3a30,{physical:true,transparent:true,opacity:.66,roughness:.52,clearcoat:.08,side:T.DoubleSide,depthWrite:false,envMapIntensity:.16,emissive:0x052a1e,emissiveIntensity:.24,bumpScale:.05}),
  rimSoft:textured('membrane',0x4fe0b8,{roughness:.35,metalness:.05,emissive:0x0e7d60,emissiveIntensity:.5,transparent:true,opacity:.38}),
  lumenGlow:new T.MeshBasicMaterial({color:0x59f0c0,map:tex.glow,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending}),
  stroma:textured('stroma',0x1f735c,{physical:true,transparent:true,opacity:.045,side:T.BackSide,depthWrite:false,roughness:.95,bumpScale:.05}),
  stromaGranule:textured('granule',0x76c997,{transparent:true,opacity:.55,roughness:.7}),
  ribosome:material(0xc9f0d4,{roughness:.85}),
  starch:textured('starch',0xf4efd9,{roughness:.62,clearcoat:.35,physical:true}),
  lipid:textured('water',0xf5c766,{physical:true,transparent:true,opacity:.55,roughness:.16,clearcoat:1,clearcoatRoughness:.1}),
  glass:new T.MeshPhysicalMaterial({color:0xc7ffe9,transparent:true,opacity:.14,roughness:.04,metalness:0,clearcoat:1,clearcoatRoughness:.03,ior:1.46,side:T.DoubleSide,depthWrite:false,envMapIntensity:2.8}),
  enzyme:textured('enzyme',0x8be0ae,{roughness:.45,clearcoat:.45,physical:true,emissive:0x0b3a2a,emissiveIntensity:.3}),
  enzymeDeep:textured('enzyme',0x62c894,{roughness:.5,clearcoat:.35,physical:true}),
  active:new T.MeshStandardMaterial({color:0xffdf8a,emissive:0xffa62f,emissiveIntensity:1.15,roughness:.32}),
  waterO:material(0xff8b74,{emissive:0x7a1e12,emissiveIntensity:.25,roughness:.25}),
  waterH:material(0xf4fbff,{roughness:.2,metalness:.05}),
  o2:material(0xff9a7c,{emissive:0xff5f3a,emissiveIntensity:1.1,roughness:.25}),
  co2C:material(0x4b5a5e,{roughness:.4,metalness:.1}),
  co2O:material(0xff7d63,{emissive:0x7a2014,emissiveIntensity:.3,roughness:.28}),
  photon:new T.MeshBasicMaterial({color:0xffd977,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false,map:tex.glow}),
  electron:new T.MeshBasicMaterial({color:0x74e8ff,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false}),
  proton:new T.MeshBasicMaterial({color:0x9bfff0,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}),
  atp:material(0xffd15e,{emissive:0xffa51f,emissiveIntensity:.85,roughness:.28,metalness:.1}),
  atpDim:material(0x8f7a4a,{roughness:.5}),
  nadph:material(0xc2a6ff,{emissive:0x7a4de0,emissiveIntensity:.85,roughness:.28}),
  nadphDim:material(0x6a6088,{roughness:.5}),
  sugar:material(0xffa63a,{emissive:0xb85e00,emissiveIntensity:.6,roughness:.36}),
  c3:material(0x2fbd8b,{emissive:0x0f6b46,emissiveIntensity:.6,roughness:.3}),
  c5:material(0x5fd6a7,{emissive:0x1e9468,emissiveIntensity:.6,roughness:.3}),
  proteinBase:material(0x5fd2a8,{roughness:.45,metalness:.06}),
  proteinCore:material(0x2b9c78,{roughness:.4,emissive:0x0b4d38,emissiveIntensity:.5}),
  psii:material(0x4fcfa6,{roughness:.36,emissive:0x1f8a65,emissiveIntensity:.55}),
  psi:material(0x49c2c4,{roughness:.34,emissive:0x1a7d84,emissiveIntensity:.55}),
  cyt:material(0xdf9a68,{roughness:.38,emissive:0x7a3d16,emissiveIntensity:.5}),
  atpSynthase:material(0xf2d795,{roughness:.3,emissive:0x8a651d,emissiveIntensity:.5}),
  oec:material(0xffb052,{emissive:0xff7a1c,emissiveIntensity:1.4,roughness:.3,metalness:.35}),
  valveMetal:material(0x2f5547,{roughness:.32,metalness:.82,envMapIntensity:1.5}),
  valveDark:material(0x14241f,{roughness:.55,metalness:.6}),
  brass:material(0xcda35f,{roughness:.28,metalness:.88,envMapIntensity:1.5}),
  valveGlow:new T.MeshStandardMaterial({color:0x9dffd8,emissive:0x27d8a4,emissiveIntensity:1.2,roughness:.3}),
  warn:new T.MeshStandardMaterial({color:0xffc15c,emissive:0xff8a1c,emissiveIntensity:1.3,roughness:.3}),
  wall:textured('wall',0x9dc6a6,{physical:true,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false,roughness:.8}),
  darkGlass:material(0x0a201a,{roughness:.35,metalness:.2,transparent:true,opacity:.35})
 };
 const proteinPalette=[0x63d8ae,0x4dc39b,0x7ce4ba,0x41ad8e,0x8aeec7,0x54c7a1,0x36a583,0x6fddb4,0x2f9277,0x8be8c1];
 function proteinMat(i){const c=proteinPalette[i%proteinPalette.length];return textured('protein',c,{roughness:.42,metalness:.05,emissive:new T.Color(c).multiplyScalar(.18).getHex(),emissiveIntensity:.4});}
 function cached(key,fn){if(!geoms.has(key))geoms.set(key,fn());return geoms.get(key);}
 function group(parent=root,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;}
 function mesh(parent,geometry,material,pos=[0,0,0],scale,rot,opt={}){const m=new T.Mesh(geometry,material);m.position.set(...pos);if(scale)m.scale.set(...scale);if(rot)m.rotation.set(...rot);m.castShadow=opt.cast??!material.transparent;m.receiveShadow=opt.receive??true;parent.add(m);return m;}
 function sphere(parent,x,y,z,r,material,scale=[1,1,1],seg=24){return mesh(parent,cached('sph'+seg,()=>new T.SphereGeometry(1,seg,Math.max(10,seg*.6|0))),material,[x,y,z],[r*scale[0],r*scale[1],r*scale[2]]);}
 function cylinder(parent,x,y,z,r,h,material,seg=40,rt=r){return mesh(parent,cached('cyl'+seg+'-'+(rt/r).toFixed(3),()=>new T.CylinderGeometry(rt/r,1,1,seg)),material,[x,y,z],[r,h,r]);}
 function box(parent,x,y,z,w,h,d,material){return mesh(parent,cached('box',()=>new T.BoxGeometry(1,1,1)),material,[x,y,z],[w,h,d]);}
 function torus(parent,x,y,z,r,tube,material,arc=TAU,rot=[Math.PI/2,0,0],seg=64){return mesh(parent,cached('tor-'+(r*1000|0)+'-'+(tube*1000|0)+'-'+seg+'-'+arc.toFixed(3),()=>new T.TorusGeometry(r,tube,10,seg,arc)),material,[x,y,z],null,rot);}
 const V=a=>new T.Vector3(...a);
 function curve(points,closed=false){return new T.CatmullRomCurve3(points.map(V),closed,'catmullrom',.55);}
 function tube(parent,c,r=.08,material=M.rim,closed=false,segments){return mesh(parent,new T.TubeGeometry(c,segments||Math.max(24,Math.min(180,Math.round(c.getLength()*8))),r,8,closed),material);}
 function ellipsePoints(cx,cy,cz,rx,rz,tilt=0,start=0,end=TAU,segments=72){const pts=[];for(let i=0;i<=segments;i++){const a=start+(end-start)*i/segments;const x=Math.cos(a)*rx,z=Math.sin(a)*rz;pts.push([cx+Math.cos(tilt)*x-Math.sin(tilt)*z,cy,cz+Math.sin(tilt)*x+Math.cos(tilt)*z]);}return pts;}
 function glowSprite(parent,x,y,z,size,color,opacity=.5,map=tex.glow){const m=new T.SpriteMaterial({map:map||null,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,depthTest:true});const s=new T.Sprite(m);s.position.set(x,y,z);s.scale.set(size,size,1);parent.add(s);return s;}
 function sunSprite(parent,x,y,z,size){return glowSprite(parent,x,y,z,size,0xffd27a,.9,tex.sun);}
 function pointsFlow(parent,opt){
  const {points,closed=false,count=48,color=0xffd977,size=.14,opacity=.9,speed=.055,phase=0,spread=.04,additive=true}=opt;
  const c=curve(points,closed);const g=new T.BufferGeometry();const pos=new Float32Array(count*3);g.setAttribute('position',new T.BufferAttribute(pos,3));
  const mat=new T.PointsMaterial({color,size,map:tex.glow||null,transparent:true,opacity,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending,sizeAttenuation:true});
  const pts=new T.Points(g,mat);pts.frustumCulled=false;parent.add(pts);const tan=new T.Vector3(),side=new T.Vector3();
  function update(time,rate=1,visible=true,amount=1){
   const active=Math.max(0,Math.min(count,Math.round(count*amount)));for(let i=0;i<active;i++){const u=(phase+i/count+time*speed*rate)%1;const p=c.getPointAt((u+1)%1);c.getTangentAt((u+1)%1,tan);side.set(-tan.z,0,tan.x).normalize();const w=Math.sin(i*12.9898+time*.7)*spread,ww=Math.cos(i*7.233+time*.5)*spread;pos[i*3]=p.x+side.x*w;pos[i*3+1]=p.y+ww;p[i*3+2]=p.z+side.z*w;}
   g.attributes.position.needsUpdate=true;g.setDrawRange(0,active);pts.visible=visible&&active>0;
  }
  update(0,1,true);return{update,points:pts,curve:c,group:pts};
 }
 function moleculeFlow(parent,opt){
  const {points,closed=false,count=10,atoms,bonds,speed=.05,phase=0,amount=1}=opt;
  const c=curve(points,closed);const g=KGroup();parent.add(g);
  const atomGeo=new T.SphereGeometry(1,12,8);
  const mats=atoms.map(a=>material(a.c,{emissive:a.e??a.c,emissiveIntensity:a.i??.35,roughness:a.r??.35,metalness:.05}));
  const insts=atoms.map((a,i)=>new T.InstancedMesh(atomGeo,mats[i],count));
  insts.forEach(o=>{o.frustumCulled=false;o.castShadow=false;g.add(o);});
  const bondGeo=new T.CylinderGeometry(1,1,1,6),bondMat=material(0x3f9a78,{roughness:.45,emissive:0x125842,emissiveIntensity:.35});
  const bondInst=new T.InstancedMesh(bondGeo,bondMat,count*bonds.length);bondInst.frustumCulled=false;g.add(bondInst);
  const d=new T.Object3D(),up=new T.Vector3(0,1,0),qa=new T.Quaternion(),qb=new T.Quaternion();
  function update(time,rate=1,visible=true,amountScale=1){
   const active=Math.max(0,Math.min(count,Math.round(count*amount*amountScale)));
   let bi=0;const centers=[];
   for(let i=0;i<active;i++){
    const u=(phase+i/count+time*speed*rate)%1;const p=c.getPointAt((u+1)%1);centers.push(p);
    const spin=time*.7+i*1.7;
    const local=[];
    for(let j=0;j<atoms.length;j++){const a=atoms[j],o=a.o||[0,0,0];const v=new T.Vector3(o[0],o[1],o[2]).applyAxisAngle(up,spin).add(p);local.push(v);d.position.copy(v);d.scale.setScalar(a.s||.12);d.rotation.set(0,0,0);d.updateMatrix();insts[j].setMatrixAt(i,d.matrix);}
    for(const [a,b] of bonds){const from=local[a],to=local[b],delta=to.clone().sub(from);d.position.copy(from).add(to).multiplyScalar(.5);d.scale.set(.02,delta.length(),.02);d.quaternion.setFromUnitVectors(up,delta.clone().normalize());d.updateMatrix();bondInst.setMatrixAt(bi++,d.matrix);}
   }
   insts.forEach(o=>{o.count=active;o.instanceMatrix.needsUpdate=true;});
   bondInst.count=bi;bondInst.instanceMatrix.needsUpdate=true;g.visible=visible&&active>0;
  }
  update(0,1,true);return{update,group:g,curve:c};
 }
 function KGroup(){return new T.Group();}
 function proteinCluster(parent,x,y,z,s=1,variant=0,tilt=0){
  const g=group(parent,x,y,z);g.rotation.y=tilt;const mat=proteinMat(variant);const mat2=proteinMat(variant+3);
  for(let i=0;i<4;i++){const a=i/4*TAU+.4;sphere(g,Math.cos(a)*.15*s,.06*s+ (i%2)*.06,Math.sin(a)*.15*s,.16*s,i%2?mat:mat2,[1,1.5,1],14);}
  sphere(g,0,.22*s,0,.2*s,M.proteinCore,[1,1.35,1],16);return g;
 }
 function arrow(parent,from,to,r=.03,color=0x9bffd8,opacity=.8){
  const a=V(from),b=V(to),delta=b.clone().sub(a);const o=cylinder(parent,0,0,0,r,delta.length(),new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.5,transparent:true,opacity,roughness:.4}),10,r*.2);o.position.copy(a).add(b).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize());return o;
 }
 function target(pos,distance,azimuth,polar){return{target:pos,distance,azimuth,polar};}
 function setText(anchor,text){if(anchor&&anchor.userData.element&&anchor.userData.element.textContent!==text)anchor.userData.element.textContent=text;}
 return{T,root,M,tex,material,textured,group,mesh,sphere,cylinder,box,torus,curve,tube,ellipsePoints,glowSprite,sunSprite,pointsFlow,moleculeFlow,proteinCluster,proteinMat,arrow,target,setText,rnd,V,TAU};
};
window.createCellEnvironment=function(T,renderer){
 if(typeof document==='undefined'||!renderer)return null;
 const size=256,faces=[],sun=new T.Vector3(-.5,.62,.6).normalize(),mix=(a,b,t)=>a+(b-a)*t;
 for(let f=0;f<6;f++){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),img=x.createImageData(size,size);
  for(let py=0;py<size;py++)for(let px=0;px<size;px++){const u=(px+.5)/size*2-1,v=1-(py+.5)/size*2;let dx,dy,dz;
   if(f===0){dx=1;dy=v;dz=-u;}else if(f===1){dx=-1;dy=v;dz=u;}else if(f===2){dx=u;dy=1;dz=-v;}else if(f===3){dx=u;dy=-1;dz=v;}else if(f===4){dx=u;dy=v;dz=1;}else{dx=-u;dy=v;dz=-1;}
   const len=Math.hypot(dx,dy,dz)||1;dx/=len;dy/=len;dz/=len;
   let r,g,b;
   if(dy>0){const t=Math.pow(dy,.6);r=mix(.055,.12,t);g=mix(.16,.28,t);b=mix(.13,.21,t);const haze=Math.exp(-dy*8)*.06;r+=haze;g+=haze*.8;b+=haze*.6;}
   else{const t=Math.min(1,-dy/.4);r=mix(.05,.015,t);g=mix(.13,.05,t);b=mix(.11,.04,t);}
   const d=dx*sun.x+dy*sun.y+dz*sun.z;
   if(d>0){const disc=Math.pow(d,900)*2.6,glow=Math.pow(d,20)*.28;r+=disc*1.0+glow*1.0;g+=disc*.9+glow*.72;b+=disc*.66+glow*.42;}
   const i=(py*size+px)*4;img.data[i]=Math.min(255,r*255);img.data[i+1]=Math.min(255,g*255);img.data[i+2]=Math.min(255,b*255);img.data[i+3]=255;}
  x.putImageData(img,0,0);faces.push(c);}
 const env=new T.CubeTexture(faces);env.needsUpdate=true;const pmrem=new T.PMREMGenerator(renderer);const target=pmrem.fromCubemap(env);pmrem.dispose();env.dispose();return target;
};
