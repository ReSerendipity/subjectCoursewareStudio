/* History kit: procedural textures, materials and reusable industrial-valley props. */
window.HistoryKit=function(T,root,scene,renderer){
'use strict';
const TAU=Math.PI*2;
let seed=0x9e3779b9>>>0;
function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
function rng(a,b){return a+(b-a)*rnd();}
function pick(list){return list[Math.floor(rnd()*list.length)%list.length];}
const hasDoc=typeof document!=='undefined'&&typeof document.createElement==='function';
function canvas(w,h){if(!hasDoc)return null;const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext?c:null;}
function texOf(w,h,paint,repeat){
 const c=canvas(w,h);if(!c)return null;const x=c.getContext('2d');paint(x,w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;
 if(repeat)t.repeat.set(repeat[0],repeat[1]);return t;
}
function noiseFill(x,w,h,base,amp,fn){
 const img=x.createImageData(w,h);for(let y=0;y<h;y++)for(let xx=0;xx<w;xx++){const i=(y*w+xx)*4;const n=(rnd()-.5)*amp;let r=base[0]+n,g=base[1]+n,b=base[2]+n;if(fn){const f=fn(xx,y,w,h);r+=f[0];g+=f[1];b+=f[2];}img.data[i]=r;img.data[i+1]=g;img.data[i+2]=b;img.data[i+3]=255;}x.putImageData(img,0,0);
}
function stains(x,w,h,count,color,alpha,maxR){
 for(let i=0;i<count;i++){const px=rnd()*w,py=rnd()*h,r=maxR*(.15+rnd()*.85);const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,color.replace('ALPHA',String(alpha*(.4+rnd()*.6))));g.addColorStop(1,color.replace('ALPHA','0'));x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}
}
const TEX={};
function buildTextures(){
 if(!hasDoc)return;
 TEX.brick=texOf(1024,1024,(x,w,h)=>{
  x.fillStyle='#a09383';x.fillRect(0,0,w,h);
  const rows=20,cols=13.4,bh=h/rows;
  for(let r=0;r<rows;r++){
   const off=(r%2)*.5;
   for(let c=-1;c<cols+1;c++){
    const bw=w/cols*.93,bx=(c+off)*w/cols+3,by=r*bh+2;
    const v=rnd();let col=v<.08?'#4a332c':v<.2?'#6e4433':v<.72?'#8e5038':'#a56344';
    if(r>rows*.82&&rnd()<.3)col='#5f4a3c';
    x.fillStyle=col;x.fillRect(bx+1,by+1,bw-2,bh-3);x.strokeStyle='rgba(52,38,30,.28)';x.lineWidth=1;x.strokeRect(bx+.5,by+.5,bw-1,bh-3);
    x.fillStyle='rgba(255,220,180,'+(.03+rnd()*.07)+')';x.fillRect(bx+2,by+2,bw-4,2);
    if(rnd()<.06){x.fillStyle='rgba(30,24,20,.45)';x.fillRect(bx+rnd()*bw*.6,by+rnd()*bh*.6,bw*.25,bh*.35);}
   }
  }
  stains(x,w,h,36,'rgba(38,34,28,ALPHA)',.10,140);
  for(let i=0;i<30;i++){const px=rnd()*w;const g=x.createLinearGradient(px,0,px,h);g.addColorStop(0,'rgba(30,28,22,.18)');g.addColorStop(.4,'rgba(30,28,22,.04)');g.addColorStop(1,'rgba(30,28,22,0)');x.fillStyle=g;x.fillRect(px,0,2+rnd()*7,h);}
  for(let i=0;i<160;i++){x.fillStyle='rgba(235,220,190,'+(.02+rnd()*.05)+')';x.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1);}
 });
 TEX.brickDark=texOf(1024,1024,(x,w,h)=>{
  x.drawImage(TEX.brick.image,0,0);
  x.fillStyle='rgba(24,22,19,.26)';x.fillRect(0,0,w,h);
  stains(x,w,h,80,'rgba(18,16,13,ALPHA)',.28,190);
  for(let i=0;i<50;i++){const px=rnd()*w;const g=x.createLinearGradient(px,0,px,h);g.addColorStop(0,'rgba(12,12,10,.3)');g.addColorStop(1,'rgba(12,12,10,0)');x.fillStyle=g;x.fillRect(px,0,3+rnd()*10,h);}
 });
 TEX.stone=texOf(1024,1024,(x,w,h)=>{
  noiseFill(x,w,h,[148,142,126],30);
  const rows=8,cols=5.5;
  for(let r=0;r<rows;r++){const off=(r%2)*.5;for(let c=-1;c<cols+1;c++){const bw=w/cols,bh=h/rows,bx=(c+off)*w/cols,by=r*bh;x.fillStyle='rgba(60,56,48,'+(.1+rnd()*.2)+')';x.fillRect(bx+2,by+2,bw-4,bh-4);x.fillStyle='rgba(210,202,182,'+(.04+rnd()*.09)+')';x.fillRect(bx+4,by+3,bw-8,4);}}
  x.strokeStyle='rgba(50,48,42,.35)';x.lineWidth=3;for(let r=0;r<=rows;r++){x.beginPath();x.moveTo(0,r*h/rows);x.lineTo(w,r*h/rows);x.stroke();}
  stains(x,w,h,70,'rgba(40,42,34,ALPHA)',.15,160);
 });
 TEX.slate=texOf(1024,1024,(x,w,h)=>{
  x.fillStyle='#4c565c';x.fillRect(0,0,w,h);
  const rows=22,cols=16;
  for(let r=0;r<rows;r++){const off=(r%2)*.5;for(let c=-1;c<cols+1;c++){const bw=w/cols,bh=h/rows,bx=(c+off)*w/cols,by=r*bh;const v=rnd();x.fillStyle=v<.1?'#3b474e':v<.24?'#56626a':v<.82?'#5f6d73':'#74807f';if(rnd()<.09)x.fillStyle='#6d6a55';x.fillRect(bx+1,by+1,bw-2,bh*.9);x.fillStyle='rgba(225,232,230,'+(.03+rnd()*.06)+')';x.fillRect(bx+2,by+2,bw-4,2);x.fillStyle='rgba(20,24,26,.28)';x.fillRect(bx,by+bh*.86,bw,2);}}
  stains(x,w,h,40,'rgba(74,82,58,ALPHA)',.14,90);
 });
 TEX.wood=texOf(512,512,(x,w,h)=>{
  noiseFill(x,w,h,[92,68,46],26);
  for(let i=0;i<70;i++){const y=rnd()*h;x.strokeStyle='rgba(42,28,16,'+(.08+rnd()*.18)+')';x.lineWidth=.6+rnd()*1.6;x.beginPath();x.moveTo(0,y);for(let xx=0;xx<w;xx+=22)x.lineTo(xx,y+Math.sin(xx*.05+i)*2.2+rnd()*1.6);x.stroke();}
  for(let i=0;i<14;i++){const px=rnd()*w,py=rnd()*h;x.strokeStyle='rgba(32,20,12,.35)';x.lineWidth=2;x.beginPath();x.ellipse(px,py,4+rnd()*10,2+rnd()*5,rnd(),0,TAU);x.stroke();}
  for(let py=0;py<h;py+=86){x.fillStyle='rgba(25,16,9,.4)';x.fillRect(0,py,w,2);x.fillStyle='rgba(190,160,120,.12)';x.fillRect(0,py+2,w,1);}
 });
 TEX.cobble=texOf(512,512,(x,w,h)=>{
  noiseFill(x,w,h,[104,98,84],26);
  for(let i=0;i<220;i++){const px=rnd()*w,py=rnd()*h,r=6+rnd()*12;x.fillStyle='rgba('+(96+rnd()*40|0)+','+(92+rnd()*36|0)+','+(78+rnd()*30|0)+',.85)';x.beginPath();x.ellipse(px,py,r,r*(.55+rnd()*.5),rnd()*3,0,TAU);x.fill();x.fillStyle='rgba(230,220,190,.08)';x.beginPath();x.ellipse(px-r*.2,py-r*.25,r*.6,r*.3,0,0,TAU);x.fill();}
  stains(x,w,h,18,'rgba(30,28,22,ALPHA)',.2,90);
 });
 TEX.dirt=texOf(512,512,(x,w,h)=>{
  noiseFill(x,w,h,[110,96,74],36);
  for(let i=0;i<50;i++){const px=rnd()*w;x.strokeStyle='rgba(60,48,34,'+(.08+rnd()*.15)+')';x.lineWidth=1+rnd()*3;x.beginPath();x.moveTo(px,0);for(let yy=0;yy<h;yy+=22)x.lineTo(px+Math.sin(yy*.03+i)*7+rnd()*3,yy);x.stroke();}
  stains(x,w,h,14,'rgba(55,45,32,ALPHA)',.25,100);
 });
 TEX.grass=texOf(1024,1024,(x,w,h)=>{
  noiseFill(x,w,h,[122,134,94],34);
  for(let i=0;i<18000;i++){const px=rnd()*w,py=rnd()*h;x.strokeStyle='rgba('+(78+rnd()*45|0)+','+(92+rnd()*45|0)+','+(52+rnd()*30|0)+',.19)';x.lineWidth=.7;x.beginPath();x.moveTo(px,py);x.lineTo(px+(rnd()-.5)*3,py-1-rnd()*3);x.stroke();}
  stains(x,w,h,26,'rgba(52,58,34,ALPHA)',.12,150);
  for(let i=0;i<14;i++){const px=rnd()*w,py=rnd()*h,r=30+rnd()*120;const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(120,112,72,.12)');g.addColorStop(1,'rgba(120,112,72,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}
 });
 TEX.furrow=texOf(512,512,(x,w,h)=>{
  noiseFill(x,w,h,[112,99,74],28);
  for(let row=0;row<h;row+=16){const v=rnd();x.fillStyle=v<.5?'rgba(62,52,36,.32)':'rgba(168,154,120,.22)';x.fillRect(0,row,w,6);x.fillStyle='rgba(50,42,30,.18)';x.fillRect(0,row+11,w,2);}
  for(let i=0;i<2600;i++){x.fillStyle='rgba(180,168,132,'+(.04+rnd()*.09)+')';x.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1);}
  stains(x,w,h,22,'rgba(60,52,38,ALPHA)',.14,120);
 });
 TEX.coal=texOf(512,512,(x,w,h)=>{
  noiseFill(x,w,h,[34,34,33],24);
  for(let i=0;i<500;i++){const px=rnd()*w,py=rnd()*h,r=2+rnd()*9;x.fillStyle='rgba('+(28+rnd()*30|0)+','+(28+rnd()*28|0)+','+(30+rnd()*28|0)+',.8)';x.beginPath();x.moveTo(px+r,py);for(let a=0;a<6;a++)x.lineTo(px+Math.cos(a/6*TAU)*r*(.7+rnd()*.5),py+Math.sin(a/6*TAU)*r*(.7+rnd()*.5));x.fill();x.fillStyle='rgba(190,195,200,.16)';x.beginPath();x.moveTo(px-r*.5,py-r*.5);x.lineTo(px,py-r*.8);x.lineTo(px+r*.4,py-r*.4);x.fill();}
 });
 TEX.iron=texOf(512,512,(x,w,h)=>{
  noiseFill(x,w,h,[66,68,68],18);
  for(let i=0;i<240;i++){const px=rnd()*w,py=rnd()*h,r=1+rnd()*5;x.fillStyle='rgba('+(104+rnd()*40|0)+','+(56+rnd()*26|0)+','+(30+rnd()*18|0)+',.14)';x.beginPath();x.arc(px,py,r,0,TAU);x.fill();}
  for(let i=0;i<80;i++){const px=rnd()*w,py=rnd()*h;x.fillStyle='rgba(150,158,158,.14)';x.fillRect(px,py,1+rnd()*2,1+rnd()*8);}
  stains(x,w,h,30,'rgba(30,30,28,ALPHA)',.2,70);
 });
 TEX.waterNormal=(function(){
  const c=canvas(512,512);if(!c)return null;const x=c.getContext('2d'),img=x.createImageData(512,512);
  const H=(u,v)=>Math.sin(u*TAU*3+v*TAU*2)*.5+Math.sin(u*TAU*7-v*TAU*3+1.3)*.28+Math.sin(v*TAU*11+u*TAU*2)*.15;
  for(let y=0;y<512;y++)for(let xx=0;xx<512;xx++){const u=xx/512,v=y/512,e=1/512;const dx=(H(u+e,v)-H(u-e,v))/(2*e)*.06,dy=(H(u,v+e)-H(u,v-e))/(2*e)*.06;const nx=-dx,ny=-dy,nz=1,len=Math.hypot(nx,ny,nz)||1;const i=(y*512+xx)*4;img.data[i]=(nx/len*.5+.5)*255;img.data[i+1]=(ny/len*.5+.5)*255;img.data[i+2]=(nz/len*.5+.5)*255;img.data[i+3]=255;}
  x.putImageData(img,0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(18,6);t.colorSpace=T.NoColorSpace;t.anisotropy=8;return t;
 })();
 TEX.puff=(function(){
  const c=canvas(256,256);if(!c)return null;const x=c.getContext('2d');const g=x.createRadialGradient(128,128,4,128,128,124);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(.72,'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,256,256);
  x.globalCompositeOperation='destination-out';for(let i=0;i<90;i++){const px=40+rnd()*176,py=40+rnd()*176,r=8+rnd()*30;const gg=x.createRadialGradient(px,py,0,px,py,r);gg.addColorStop(0,'rgba(0,0,0,.14)');gg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gg;x.fillRect(px-r,py-r,r*2,r*2);}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
 })();
 TEX.haze=(function(){
  const c=canvas(512,256);if(!c)return null;const x=c.getContext('2d');for(let i=0;i<70;i++){const px=60+rnd()*392,py=70+rnd()*120,r=30+rnd()*90;const g=x.createRadialGradient(px,py,0,px,py,r);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(px-r,py-r,r*2,r*2);}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
 })();
 TEX.blob=(function(){
  const c=canvas(128,128);if(!c)return null;const x=c.getContext('2d');const g=x.createRadialGradient(64,64,2,64,64,62);g.addColorStop(0,'rgba(0,0,0,.62)');g.addColorStop(.55,'rgba(0,0,0,.24)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
 })();
}
buildTextures();
const matTile={
 brick:[3.2,1.6],brickDark:[3.2,1.6],stone:[2.4,1.6],slate:[2.4,1.8],wood:[2,2],cobble:[3,3],dirt:[5,5],furrow:[6,6],grass:[9,9],coal:[2,2],iron:[2,2]
};
function standard(opts){return new T.MeshStandardMaterial(Object.assign({roughness:.86,metalness:.02,envMapIntensity:.9},opts));}
const M={
 brick:standard({map:TEX.brick||null,bumpMap:TEX.brick||null,bumpScale:.015,roughness:.95,color:0xcfc2b2}),
 brickDark:standard({map:TEX.brickDark||null,bumpMap:TEX.brickDark||null,bumpScale:.015,roughness:.95,color:0xb9ad9f}),
 stone:standard({map:TEX.stone||null,bumpMap:TEX.stone||null,bumpScale:.03,roughness:.94,color:0xddd5c3}),
 slate:standard({map:TEX.slate||null,bumpMap:TEX.slate||null,bumpScale:.02,roughness:.82,metalness:.05}),
 wood:standard({map:TEX.wood||null,bumpMap:TEX.wood||null,bumpScale:.02,roughness:.9}),
 cobble:standard({map:TEX.cobble||null,bumpMap:TEX.cobble||null,bumpScale:.04,roughness:.97}),
 dirt:standard({map:TEX.dirt||null,bumpMap:TEX.dirt||null,bumpScale:.04,roughness:1}),
 furrow:standard({map:TEX.furrow||null,bumpMap:TEX.furrow||null,bumpScale:.03,roughness:1}),
 grass:standard({map:TEX.grass||null,bumpMap:TEX.grass||null,bumpScale:.02,roughness:1}),
 coal:standard({map:TEX.coal||null,bumpMap:TEX.coal||null,bumpScale:.06,roughness:.94,color:0xbfbfbf}),
 iron:standard({map:TEX.iron||null,bumpMap:TEX.iron||null,bumpScale:.02,metalness:.74,roughness:.48,envMapIntensity:1.1}),
 ironDark:standard({color:0x2c3133,metalness:.7,roughness:.5}),
 rust:standard({color:0x7a3f26,metalness:.42,roughness:.72}),
 brass:standard({color:0xa98343,metalness:.9,roughness:.28,envMapIntensity:1.3}),
 copper:standard({color:0x8d5432,metalness:.82,roughness:.34,envMapIntensity:1.15}),
 cream:standard({color:0xd8d0bc,roughness:.78}),
 whitewash:standard({color:0xcac3b0,roughness:.92}),
 black:standard({color:0x171b1c,metalness:.35,roughness:.6}),
 paintGreen:standard({color:0x2f463a,metalness:.3,roughness:.5}),
 paintRed:standard({color:0x7f3326,metalness:.25,roughness:.55}),
 glass:new T.MeshPhysicalMaterial({color:0x26363b,metalness:.42,roughness:.07,transparent:false,ior:1.46,envMapIntensity:2.3,clearcoat:1,clearcoatRoughness:.05,side:T.DoubleSide}),
 glassWarm:standard({color:0x3c2a16,emissive:0xffa95b,emissiveIntensity:.55,roughness:.5}),
 rope:standard({color:0x8a7454,roughness:1}),
 canvas:new T.MeshStandardMaterial({color:0xc7b99b,roughness:.95,side:T.DoubleSide}),
 water:new T.MeshPhysicalMaterial({color:0x2f4443,metalness:.08,roughness:.16,envMapIntensity:1.25,normalMap:TEX.waterNormal||null,normalScale:new T.Vector2(.45,.45),transparent:true,opacity:.93}),
 blob:new T.MeshBasicMaterial({map:TEX.blob||null,color:0x000000,transparent:true,opacity:.5,depthWrite:false,transparent:true,blending:T.NormalBlending}),
 skin:standard({color:0xb28b6c,roughness:.9}),
 coat:standard({color:0x4b433a,roughness:.95}),
 coatBlue:standard({color:0x3d4a52,roughness:.95}),
 apron:standard({color:0x9a927f,roughness:.95}),
};
M.brick.userData.tile=matTile.brick;M.brickDark.userData.tile=matTile.brickDark;M.stone.userData.tile=matTile.stone;M.slate.userData.tile=matTile.slate;M.wood.userData.tile=matTile.wood;M.cobble.userData.tile=matTile.cobble;M.dirt.userData.tile=matTile.dirt;M.grass.userData.tile=matTile.grass;M.coal.userData.tile=matTile.coal;M.iron.userData.tile=matTile.iron;
const GEO=new Map();
function cached(key,fn){if(!GEO.has(key))GEO.set(key,fn());return GEO.get(key);}
function group(parent=root,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;}
function mesh(parent,geo,mat,p=[0,0,0],scale,rot){const o=new T.Mesh(geo,mat);o.position.set(p[0],p[1],p[2]);if(scale)o.scale.set(scale[0],scale[1],scale[2]);if(rot)o.rotation.set(rot[0],rot[1],rot[2]);o.castShadow=!(mat&&mat.transparent);o.receiveShadow=true;parent.add(o);return o;}
function box(parent,x,y,z,w,h,d,mat=M.iron,rot){return mesh(parent,cached('box',()=>new T.BoxGeometry(1,1,1)),mat,[x,y,z],[w,h,d],rot);}
function cyl(parent,x,y,z,r,h,mat=M.iron,rt=r,seg=12,rot){const key='cyl'+seg+'-'+(rt/r).toFixed(3);return mesh(parent,cached(key,()=>new T.CylinderGeometry(rt/r,1,1,seg)),mat,[x,y,z],[r,h,r],rot);}
function sphere(parent,x,y,z,r,mat=M.iron,scale=[1,1,1]){return mesh(parent,cached('sph',()=>new T.SphereGeometry(1,20,14)),mat,[x,y,z],[r*scale[0],r*scale[1],r*scale[2]]);}
function plane(parent,w,h,mat,p=[0,0,0],rot=[0,0,0]){
 const tile=mat.userData&&mat.userData.tile||[1,1];const key='plane-'+w.toFixed(2)+'-'+h.toFixed(2)+'-'+mat.uuid;
 const g=cached(key,()=>{const geo=new T.PlaneGeometry(w,h);const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/tile[0],uv.getY(i)*h/tile[1]);return geo;});
 const o=mesh(parent,g,mat,p,undefined,rot);o.castShadow=false;o.receiveShadow=true;return o;
}
function beam(parent,a,b,r=.08,mat=M.iron,seg=8){const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A);const o=cyl(parent,0,0,0,r,d.length(),mat,r,seg);o.position.copy(A.clone().add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return o;}
function torus(parent,x,y,z,r,tube,mat=M.iron,axis='z',arc=TAU){const key='tor'+r.toFixed(2)+tube.toFixed(2)+arc.toFixed(2);const o=mesh(parent,cached(key,()=>new T.TorusGeometry(r,tube,8,Math.max(12,Math.ceil(48*arc/TAU)),arc)),mat,[x,y,z]);if(axis==='z')o.rotation.x=0;if(axis==='x')o.rotation.x=Math.PI/2;if(axis==='y')o.rotation.x=Math.PI/2;return o;}
function ringY(parent,x,y,z,r,tube,mat=M.iron){const o=torus(parent,x,y,z,r,tube,mat);o.rotation.x=Math.PI/2;return o;}
function mergeGeos(geos){
 const parts=geos.map(g=>g.index?g.toNonIndexed():g);let total=0;for(const g of parts)total+=g.attributes.position.count;
 const pos=new Float32Array(total*3),nor=new Float32Array(total*3),uv=new Float32Array(total*2);let o=0,t=0;
 for(const g of parts){const p=g.attributes.position.array,n=g.attributes.normal?g.attributes.normal.array:null,u=g.attributes.uv?g.attributes.uv.array:null;pos.set(p,o*3);if(n)nor.set(n,o*3);if(u)uv.set(u,t*2);o+=g.attributes.position.count;t+=g.attributes.position.count;}
 const out=new T.BufferGeometry();out.setAttribute('position',new T.BufferAttribute(pos,3));out.setAttribute('normal',new T.BufferAttribute(nor,3));out.setAttribute('uv',new T.BufferAttribute(uv,2));return out;
}
function boxGeo(w,h,d,x=0,y=0,z=0){const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);return g;}
const winFrameGeo=(function(){
 const bars=[boxGeo(.07,1,.09,-.5,0,0),boxGeo(.07,1,.09,.5,0,0),boxGeo(1,.07,.09,0,.5,0),boxGeo(1,.07,.09,0,-.5,0),boxGeo(.035,.86,.05,0,0,0),boxGeo(.88,.032,.05,0,.18,0)];
 return mergeGeos(bars);
})();
function windowBatch(parent){
 const frames=[],glass=[],sills=[],stoneSills=M.stone,lintels=M.stone;const M4=new T.Matrix4(),Q=new T.Quaternion(),S=new T.Vector3(),P=new T.Vector3(),E=new T.Euler();
 function add(o){
  const {x,y,z,w,h,yaw=0}=o;E.set(0,yaw,0);Q.setFromEuler(E);P.set(x,y,z);S.set(w,h,1);M4.compose(P,Q,S);frames.push(M4.clone());
  P.set(x,y,z-.035);S.set(w*.9,h*.9,1);M4.compose(P,Q,S);glass.push(M4.clone());
  E.set(0,yaw,0);Q.setFromEuler(E);P.set(x,y-h/2-.05,z);S.set(w+.22,.1,.2);M4.compose(P,Q,S);sills.push(M4.clone());
  P.set(x,y+h/2+.07,z);S.set(w+.26,.12,.16);M4.compose(P,Q,S);sills.push(M4.clone());
 }
 function finish(){
  if(frames.length){const f=new T.InstancedMesh(winFrameGeo,M.cream,frames.length);f.castShadow=false;f.receiveShadow=true;frames.forEach((m,i)=>f.setMatrixAt(i,m));parent.add(f);
   const g=new T.InstancedMesh(cached('planeWin',()=>new T.PlaneGeometry(1,1)),M.glass,glass.length);g.castShadow=false;g.receiveShadow=false;glass.forEach((m,i)=>g.setMatrixAt(i,m));g.renderOrder=2;parent.add(g);
   const s=new T.InstancedMesh(cached('box',()=>new T.BoxGeometry(1,1,1)),stoneSills,sills.length);s.castShadow=false;s.receiveShadow=true;sills.forEach((m,i)=>s.setMatrixAt(i,m));parent.add(s);
   return[f,g,s];
  }return[];
 }
 return{add,finish};
}
function door(parent,x,y,z,w,h,yaw=0,mat=M.wood){
 const g=group(parent,x,y,z);g.rotation.y=yaw;
 box(g,0,h/2,0,w,h,.1,mat);
 box(g,0,h/2,.06,w*.86,h*.94,.04,M.black);
 for(let i=0;i<2;i++)box(g,0,h*(.35+i*.34),.11,w*.5,.035,.02,M.ironDark);
 sphere(g,w*.32,h*.5,.12,.035,M.brass);
 box(g,0,-.03,.08,w+.4,.08,.3,M.stone);
 const step=box(g,0,-.16,.3,w+.5,.16,.6,M.stone);step.receiveShadow=true;return g;
}
function gableRoof(parent,w,d,rise,ridgeAxis='x',mat=M.slate,overhang=.35){
 const g=group(parent);const angle=Math.atan2(rise,d/2),slopeLen=Math.hypot(d/2+overhang,rise);
 for(const sign of [-1,1]){
  const p=plane(g,w+overhang*2,slopeLen,mat,[0,rise/2,sign*(d/4)],[ -Math.PI/2+sign*angle,0,0]);
  p.castShadow=false;p.position.y=rise/2;p.position.z=sign*(d/4+overhang*.5);
 }
 box(g,0,rise+.03,0,w+overhang*2,.07,.2,M.slate);
 for(const sign of [-1,1])box(g,0,-.03,sign*(d/2+overhang),w+overhang*2,.12,.16,M.wood);
 if(ridgeAxis==='z')g.rotation.y=Math.PI/2;
 return g;
}
function chimney(parent,x,y,z,h,r=.42,mat=M.brickDark,pots=2){
 const g=group(parent,x,y,z);
 const geo=new T.CylinderGeometry(r*.8,r,h,10,1,false);
 const uv=geo.attributes.uv;const circ=Math.PI*2*r;
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*circ/3.2,uv.getY(i)*h/1.6);
 const body=new T.Mesh(geo,mat);body.position.y=h/2;body.castShadow=true;body.receiveShadow=true;g.add(body);
 for(let i=1;i<=Math.floor(h/2.6);i++)box(g,0,i*2.6,0,r*2.12,.09,r*2.12,M.stone);
 box(g,0,h+.12,0,r*1.9,.24,r*1.9,M.stone);
 for(let i=0;i<pots;i++){const a=pots===1?0:(i-.5)*.8;cyl(g,Math.sin(a)*r*.55,h+.44,Math.cos(a)*r*.55,r*.19,.42,M.rust,r*.15,8);}
 return g;
}
function signPlaque(parent,text,x,y,z,w,h,opts={}){
 const c=canvas(512,192);let map=null;if(c){const a=c.getContext('2d');a.fillStyle=opts.dark||'#23302f';a.fillRect(0,0,512,192);a.strokeStyle=opts.edge||'#c9b98e';a.lineWidth=8;a.strokeRect(7,7,498,178);a.fillStyle=opts.ink||'#e9ddbb';a.textAlign='center';a.textBaseline='middle';a.font='700 '+(opts.size||58)+'px Georgia, serif';a.fillText(text,256,100,460);map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;}
 const m=new T.MeshBasicMaterial({map,color:map?0xffffff:0x2b3432,toneMapped:false});return mesh(parent,cached('planeSign',()=>new T.PlaneGeometry(1,1)),m,[x,y,z],[w,h,1]);
}
function clockFace(parent,x,y,z,r){
 const c=canvas(256,256);let map=null;if(c){const a=c.getContext('2d');a.fillStyle='#e8dfc7';a.beginPath();a.arc(128,128,124,0,TAU);a.fill();a.strokeStyle='#3a3126';a.lineWidth=8;a.stroke();for(let i=0;i<12;i++){const t=i/12*TAU;a.strokeStyle='#2c2620';a.lineWidth=i%3?4:8;a.beginPath();a.moveTo(128+Math.sin(t)*102,128-Math.cos(t)*102);a.lineTo(128+Math.sin(t)*116,128-Math.cos(t)*116);a.stroke();}a.strokeStyle='#241f1a';a.lineWidth=10;a.beginPath();a.moveTo(128,128);a.lineTo(128,52);a.stroke();a.lineWidth=7;a.beginPath();a.moveTo(128,128);a.lineTo(186,128);a.stroke();a.fillStyle='#241f1a';a.beginPath();a.arc(128,128,9,0,TAU);a.fill();map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;}
 return mesh(parent,cached('circle',()=>new T.CircleGeometry(1,40)),new T.MeshBasicMaterial({map,color:map?0xffffff:0xd8d0ba,toneMapped:false}),[x,y,z],[r,r,1]);
}
function treeGeo(type){
 if(type==='pine'){
  const parts=[];for(let i=0;i<3;i++){const g=new T.ConeGeometry(1-i*.24,1.3,7);g.translate(0,.7+i*.75,0);parts.push(g);}return mergeGeos(parts);
 }
 const parts=[];const blobs=[[0,1.55,0,1.1],[.65,1.25,.25,.78],[-.6,1.2,-.3,.75],[.1,2.1,.1,.82],[-.15,1.6,.7,.7]];
 for(const[bx,by,bz,br]of blobs){const g=new T.IcosahedronGeometry(br,1);g.scale(1,.82,1);g.translate(bx,by,bz);parts.push(g);}return mergeGeos(parts);
}
function treeField(parent,points,opts={}){
 const type=opts.type||'oak',scale=opts.scale||1,colors=opts.colors||[0x4d5f38,0x596b3e,0x435334,0x6b7445];
 const can=new T.InstancedMesh(treeGeo(type),new T.MeshStandardMaterial({vertexColors:false,roughness:.95,flatShading:true,color:0xffffff}),points.length);
 const trunk=new T.InstancedMesh(cached('trunk',()=>new T.CylinderGeometry(.12,.2,1.7,5)),M.wood,points.length);
 const d=new T.Object3D(),col=new T.Color();points.forEach((p,i)=>{const gy=p.y||0,s=(p.s||1)*scale;d.position.set(p.x,gy,p.z);d.rotation.y=rnd()*TAU;d.scale.set(s,s*(.85+rnd()*.4),s);d.updateMatrix();can.setMatrixAt(i,d.matrix);d.scale.set(s,s,s);d.position.y=gy+.8*s;d.updateMatrix();trunk.setMatrixAt(i,d.matrix);col.setHex(pick(colors));can.setColorAt(i,col);});
 can.castShadow=!!opts.shadow;can.receiveShadow=true;trunk.castShadow=false;parent.add(can,trunk);return{can,trunk};
}
function hedge(parent,points){
 const geo=cached('hedgeBlob',()=>new T.IcosahedronGeometry(1,1));const list=[];
 for(const p of points){const w=p.w||2.2,n=Math.max(3,Math.round(w/1.0)),ang=p.r||0,base=p.y||0;
  for(let i=0;i<n;i++){const u=(i+.5)/n-.5;
   for(const side of [-.3,.3]){const lx=u*w,lz=side;list.push({x:p.x+Math.cos(ang)*lx-Math.sin(ang)*lz,z:p.z+Math.sin(ang)*lx+Math.cos(ang)*lz,y:base,s:.72+rnd()*.5,rot:rnd()*TAU});}}}
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true});
 const im=new T.InstancedMesh(geo,mat,list.length);const d=new T.Object3D();const col=new T.Color();
 const pal=[0x3f5130,0x465636,0x39492c,0x4d5c3a,0x33422a];
 list.forEach((p,i)=>{d.position.set(p.x,p.y+.32*p.s,p.z);d.rotation.set(0,p.rot,0);d.scale.set(.8*p.s,.44*p.s,.68*p.s);d.updateMatrix();im.setMatrixAt(i,d.matrix);col.setHex(pick(pal));im.setColorAt(i,col);});
 im.castShadow=false;im.receiveShadow=true;parent.add(im);return im;
}
function person(parent,x,z,opts={}){
 const s=opts.scale||1,g=group(parent,x,opts.y||0,z);g.rotation.y=opts.yaw||0;const coat=opts.coat||M.coat,apron=opts.apron!==false?M.apron:null;
 const legs=[],arms=[];for(const sx of [-1,1]){const leg=box(g,sx*.09,.38,0,.15,.76,.17,M.ironDark);leg.pivot={x:sx*.09,y:.76};legs.push(leg);}
 box(g,0,1.08,0,.46,.62,.3,coat);
 if(apron)box(g,0,1.02,.16,.34,.52,.02,apron);
 for(const sx of [-1,1]){const arm=box(g,sx*.29,1.12,0,.12,.56,.14,coat);arm.rotation.z=-sx*.08;arms.push(arm);}
 sphere(g,0,1.56,0,.115,M.skin,[1,1.12,1]);
 if(opts.cap!==false)cyl(g,0,1.67,0,.13,.09,M.ironDark,.125,10);
 if(opts.shadow!==false){const b=new T.Mesh(cached('blobPlane',()=>new T.PlaneGeometry(1,1)),M.blob);b.rotation.x=-Math.PI/2;b.scale.set(.9,.6,1);b.position.y=.02;b.renderOrder=1;g.add(b);}
 g.scale.setScalar(s);
 return{g,legs,arms,phase:rnd()*TAU,scale:s};
}
function smoke(capacity=900){
 const geo=new T.BufferGeometry();const pos=new Float32Array(capacity*3),size=new Float32Array(capacity),alpha=new Float32Array(capacity),color=new Float32Array(capacity*3);
 geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));geo.setAttribute('aSize',new T.BufferAttribute(size,1).setUsage(T.DynamicDrawUsage));geo.setAttribute('aAlpha',new T.BufferAttribute(alpha,1).setUsage(T.DynamicDrawUsage));geo.setAttribute('aColor',new T.BufferAttribute(color,3).setUsage(T.DynamicDrawUsage));
 geo.setDrawRange(0,0);
 const mat=new T.ShaderMaterial({uniforms:{uMap:{value:TEX.puff},uPR:{value:typeof devicePixelRatio!=='undefined'?Math.min(devicePixelRatio,1.35):1}},vertexShader:'attribute float aSize;attribute float aAlpha;attribute vec3 aColor;varying float vA;varying vec3 vC;uniform float uPR;void main(){vA=aAlpha;vC=aColor;vec4 mv=modelViewMatrix*vec4(position,1.0);gl_PointSize=aSize*uPR*(560.0/max(1.0,-mv.z));gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform sampler2D uMap;varying float vA;varying vec3 vC;void main(){vec4 t=texture2D(uMap,gl_PointCoord);if(t.a*vA<.004)discard;gl_FragColor=vec4(vC,t.a*vA);}',transparent:true,depthWrite:false,depthTest:true});
 const points=new T.Points(geo,mat);points.frustumCulled=false;points.renderOrder=6;if(scene)scene.add(points);
 const parts=[],emitters=[];let cursor=0;
 function addEmitter(o){const e=Object.assign({rate:4,life:8,rise:1.6,spread:.5,drift:1,windX:.55,windZ:.22,size0:2.2,size1:6,alpha:.5,color:[.78,.76,.7],enabled:true,acc:0,pos:new T.Vector3()},o);emitters.push(e);return e;}
 function spawn(e){
  if(parts.length>=capacity)return;const p={x:e.pos.x+rng(-e.spread,e.spread),y:e.pos.y+rng(-e.spread*.4,e.spread*.4),z:e.pos.z+rng(-e.spread,e.spread),vx:rng(-.16,.16)+e.windX*.3,vy:e.rise*rng(.75,1.25),vz:rng(-.16,.16)+e.windZ*.3,age:0,life:e.life*rng(.72,1.2),s0:e.size0*rng(.7,1.3),s1:e.size1*rng(.8,1.2),a:e.alpha*rng(.75,1.2),color:e.color,wx:e.windX,wz:e.windZ,spin:rnd()*TAU};parts.push(p);
 }
 function update(dt){
  for(const e of emitters){if(!e.enabled){e.acc=0;continue;}e.acc+=dt*e.rate;while(e.acc>=1){spawn(e);e.acc-=1;}}
  let n=0;for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.age+=dt;if(p.age>=p.life){parts.splice(i,1);continue;}}
  for(const p of parts){const t=p.age/p.life;const x=p.x+p.vx*p.age+p.wx*p.age*p.age*.5,y=p.y+p.vy*p.age,z=p.z+p.vz*p.age+p.wz*p.age*p.age*.5;pos[n*3]=x;pos[n*3+1]=y;pos[n*3+2]=z;size[n]=p.s0+(p.s1-p.s0)*Math.pow(t,.7);const fade=Math.min(1,t/.08)*(1-t)*(1-t*.25);alpha[n]=p.a*fade;color[n*3]=p.color[0];color[n*3+1]=p.color[1];color[n*3+2]=p.color[2];n++;}
  geo.setDrawRange(0,n);geo.attributes.position.needsUpdate=true;geo.attributes.aSize.needsUpdate=true;geo.attributes.aAlpha.needsUpdate=true;geo.attributes.aColor.needsUpdate=true;
  return n;
 }
 update(0);
 return{points,addEmitter,update,emitters,get count(){return parts.length;}};
}
function hazeSprite(parent,x,y,z,w,h,opacity=.07,color=0xc0b7a4){
 if(!TEX.haze)return null;const m=new T.SpriteMaterial({map:TEX.haze,color,transparent:true,opacity,depthWrite:false,blending:T.NormalBlending});const s=new T.Sprite(m);s.position.set(x,y,z);s.scale.set(w,h,1);s.renderOrder=3;parent.add(s);return s;
}
return{T,root,scene,renderer,rnd,rng,pick,group,mesh,box,cyl,sphere,plane,beam,torus,ringY,mergeGeos,boxGeo,windowBatch,door,gableRoof,chimney,signPlaque,clockFace,treeField,hedge,person,smoke,hazeSprite,M,TEX,cached,menu:{}};
};
window.createHistoryEnvironment=function(T,renderer){
 if(typeof document==='undefined'||!renderer||!T.PMREMGenerator)return null;
 const size=160,faces=[],sun=new T.Vector3(-.5,.55,.42).normalize();
 for(let f=0;f<6;f++){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),img=x.createImageData(size,size);
  for(let py=0;py<size;py++)for(let px=0;px<size;px++){const u=(px+.5)/size*2-1,v=1-(py+.5)/size*2;let dx,dy,dz;
   if(f===0){dx=1;dy=v;dz=-u;}else if(f===1){dx=-1;dy=v;dz=u;}else if(f===2){dx=u;dy=1;dz=-v;}else if(f===3){dx=u;dy=-1;dz=v;}else if(f===4){dx=u;dy=v;dz=1;}else{dx=-u;dy=v;dz=-1;}
   const len=Math.hypot(dx,dy,dz)||1;dx/=len;dy/=len;dz/=len;
   const t=Math.max(0,dy);let r,g,b;
   r=.74+.20*Math.pow(t,.6);g=.76+.20*Math.pow(t,.6);b=.70+.24*Math.pow(t,.6);
   if(dy<0){const k=Math.min(1,-dy/.4);r=.42-.2*k;g=.40-.19*k;b=.30-.12*k;}
   const d=dx*sun.x+dy*sun.y+dz*sun.z;const glow=Math.pow(Math.max(0,d),10)*.3;
   r+=glow*1.0;g+=glow*.78;b+=glow*.5;
   const i=(py*size+px)*4;img.data[i]=Math.min(255,r*255);img.data[i+1]=Math.min(255,g*255);img.data[i+2]=Math.min(255,b*255);img.data[i+3]=255;}
  x.putImageData(img,0,0);faces.push(c);}
 const env=new T.CubeTexture(faces);env.needsUpdate=true;const pmrem=new T.PMREMGenerator(renderer);const target=pmrem.fromCubemap(env);pmrem.dispose();env.dispose();return target;
};
