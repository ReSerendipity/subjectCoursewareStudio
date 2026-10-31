/* River kit: procedural Song-dynasty river night — materials, rock, reeds, boat fittings, water/sky shaders, environment. */
window.RiverKit=(function(){
 'use strict';
 function create(T,root){
  const geo=new Map(),materials=new Map();let seed=90731;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  const cached=(key,fn)=>{if(!geo.has(key))geo.set(key,fn());return geo.get(key);};
  const mat=(key,make)=>{if(!materials.has(key))materials.set(key,make());return materials.get(key);};
  const hasCanvas=typeof document!=='undefined';
  function tex(size,draw,rep){
   if(!hasCanvas)return null;const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');draw(x,size);
   const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=8;t.colorSpace=T.SRGBColorSpace;return t;
  }
  function alphaTex(size,draw,rep){
   if(!hasCanvas)return null;const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');draw(x,size);
   const t=new T.CanvasTexture(c);if(rep)t.repeat.set(rep[0],rep[1]);t.anisotropy=4;return t;
  }
  const wood=tex(1024,(x,s)=>{
   x.fillStyle='#6b4b33';x.fillRect(0,0,s,s);
   for(let i=0;i<260;i++){const y=Math.random()*s,w=.5+Math.random()*2.6;x.strokeStyle='rgba('+(30+Math.random()*55|0)+','+(20+Math.random()*40|0)+','+(12+Math.random()*26|0)+','+(.08+Math.random()*.22)+')';x.lineWidth=w;x.beginPath();let px=0,py=y;x.moveTo(px,py);for(let j=0;j<10;j++){px+=s/10;py+=(Math.random()-.5)*6;x.lineTo(px,py);}x.stroke();}
   for(let i=0;i<26;i++){const cx=Math.random()*s,cy=Math.random()*s,r=3+Math.random()*9;const g=x.createRadialGradient(cx,cy,1,cx,cy,r);g.addColorStop(0,'rgba(28,18,10,.55)');g.addColorStop(.6,'rgba(45,30,18,.22)');g.addColorStop(1,'rgba(45,30,18,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();}
   x.fillStyle='rgba(255,235,205,.05)';for(let i=0;i<9;i++)x.fillRect(0,Math.random()*s,s,.6+Math.random()*1.4);
  },[3,1]);
  const bamboo=tex(512,(x,s)=>{
   x.fillStyle='#9c8757';x.fillRect(0,0,s,s);
   for(let i=0;i<s;i+=10){x.fillStyle='rgba(70,58,32,.16)';x.fillRect(i,0,2,s);x.fillStyle='rgba(255,246,214,.10)';x.fillRect(i+4,0,1,s);}
   for(let j=0;j<7;j++){const y=j*s/7+2;x.fillStyle='rgba(60,45,20,.30)';x.fillRect(0,y,s,3);x.fillStyle='rgba(250,240,210,.12)';x.fillRect(0,y+3,s,2);}
  },[2,2]);
  const weave=tex(512,(x,s)=>{
   x.fillStyle='#a88e5f';x.fillRect(0,0,s,s);
   for(let y=0;y<s;y+=8)for(let xx=0;xx<s;xx+=8){const v=((xx+y)/8)%2===0;x.fillStyle=v?'rgba(255,240,205,.16)':'rgba(60,45,24,.16)';x.fillRect(xx,y,8,8);}
   for(let i=0;i<40;i++){x.fillStyle='rgba(45,32,16,.18)';x.fillRect(Math.random()*s,Math.random()*s,2+Math.random()*30,2);}
  },[4,4]);
  const silk=tex(512,(x,s)=>{
   x.fillStyle='#e9e2cf';x.fillRect(0,0,s,s);
   for(let i=0;i<s;i+=7){const a=Math.sin(i*.06)*.5+.5;x.fillStyle='rgba(120,115,98,'+(.02+a*.05)+')';x.fillRect(i,0,3,s);}
   for(let i=0;i<90;i++){x.strokeStyle='rgba(120,118,104,'+(.03+Math.random()*.06)+')';x.beginPath();x.moveTo(Math.random()*s,0);x.lineTo(Math.random()*s,s);x.stroke();}
  },[2,2]);
  const rockTex=tex(512,(x,s)=>{
   x.fillStyle='#6e6a5e';x.fillRect(0,0,s,s);
   for(let i=0;i<900;i++){const r=2+Math.random()*22,x0=Math.random()*s,y0=Math.random()*s;const g=x.createRadialGradient(x0,y0,0,x0,y0,r);const d=Math.random()>.5;g.addColorStop(0,d?'rgba(40,38,33,.28)':'rgba(170,162,145,.18)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.beginPath();x.arc(x0,y0,r,0,7);x.fill();}
   for(let i=0;i<180;i++){x.strokeStyle='rgba(35,32,26,'+(.05+Math.random()*.15)+')';x.lineWidth=.6+Math.random()*1.6;x.beginPath();let px=Math.random()*s,py=Math.random()*s;x.moveTo(px,py);for(let j=0;j<5;j++){px+=(Math.random()-.5)*40;py+=(Math.random()-.5)*30;x.lineTo(px,py);}x.stroke();}
  },[2,2]);
  const paper=tex(256,(x,s)=>{
   x.fillStyle='#efe5cd';x.fillRect(0,0,s,s);
   for(let i=0;i<1400;i++){x.fillStyle='rgba(120,105,80,'+(.02+Math.random()*.07)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*8,1);}
  });
  const lanternTex=tex(256,(x,s)=>{
   x.fillStyle='#c03a22';x.fillRect(0,0,s,s);
   for(let i=0;i<s;i+=16){x.fillStyle='rgba(70,12,8,.28)';x.fillRect(i,0,2,s);}
   const g=x.createLinearGradient(0,0,s,0);g.addColorStop(0,'rgba(60,10,6,.32)');g.addColorStop(.5,'rgba(255,180,110,.20)');g.addColorStop(1,'rgba(60,10,6,.32)');x.fillStyle=g;x.fillRect(0,0,s,s);
   x.fillStyle='rgba(255,220,150,.5)';x.font='bold 74px KaiTi,serif';x.textAlign='center';x.fillText('月',s/2,s*.62);
  });
  const mistTex=alphaTex(256,(x,s)=>{
   x.clearRect(0,0,s,s);
   for(let i=0;i<26;i++){const cx=Math.random()*s,cy=s*.3+Math.random()*s*.4,r=18+Math.random()*62;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,'+(.05+Math.random()*.10)+')');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();}
   x.globalCompositeOperation='destination-in';
   const gh=x.createLinearGradient(0,0,s,0);gh.addColorStop(0,'rgba(0,0,0,0)');gh.addColorStop(.18,'rgba(0,0,0,1)');gh.addColorStop(.82,'rgba(0,0,0,1)');gh.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gh;x.fillRect(0,0,s,s);
   const gv=x.createLinearGradient(0,0,0,s);gv.addColorStop(0,'rgba(0,0,0,0)');gv.addColorStop(.22,'rgba(0,0,0,1)');gv.addColorStop(.72,'rgba(0,0,0,1)');gv.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gv;x.fillRect(0,0,s,s);
   x.globalCompositeOperation='source-over';
  },[2,1]);
  const cloudTex=alphaTex(256,(x,s)=>{
   x.clearRect(0,0,s,s);
   for(let i=0;i<16;i++){const cx=Math.random()*s,cy=s*.35+Math.random()*s*.3,r=20+Math.random()*54;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,'+(.10+Math.random()*.16)+')');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.ellipse(cx,cy,r*1.9,r*.55,0,0,7);x.fill();}
  },[3,1]);
  const starTex=alphaTex(64,(x,s)=>{
   const g=x.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(210,228,255,.8)');g.addColorStop(1,'rgba(160,190,230,0)');x.fillStyle=g;x.fillRect(0,0,s,s);
  });
  const moonTex=tex(512,(x,s)=>{x.fillStyle='#f1ebda';x.fillRect(0,0,s,s);for(let i=0;i<44;i++){const cx=Math.random()*s,cy=Math.random()*s,r=12+Math.random()*54;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(150,150,150,'+(.06+Math.random()*.12)+')');g.addColorStop(1,'rgba(150,150,150,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();}for(let i=0;i<20;i++){const cx=Math.random()*s,cy=Math.random()*s,r=2+Math.random()*9;x.fillStyle='rgba(120,120,120,.18)';x.beginPath();x.arc(cx,cy,r,0,7);x.fill();}});
  const glowTex=alphaTex(256,(x,s)=>{
   const g=x.createRadialGradient(s/2,s/2,0,s/2,s/2,s/2);g.addColorStop(0,'rgba(255,250,225,1)');g.addColorStop(.12,'rgba(255,240,200,.85)');g.addColorStop(.4,'rgba(255,225,170,.18)');g.addColorStop(1,'rgba(255,220,160,0)');x.fillStyle=g;x.fillRect(0,0,s,s);
  });
  const streakTex=alphaTex(64,(x,s)=>{
   const g=x.createLinearGradient(0,0,0,s);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,s,s);
  });
  const M={
   wood:mat('wood',()=>new T.MeshStandardMaterial({map:wood,color:0xb08a68,roughness:.72,metalness:.04,bumpMap:wood,bumpScale:.012,envMapIntensity:.6})),
   woodDark:mat('woodDark',()=>new T.MeshStandardMaterial({map:wood,color:0x6b4b36,roughness:.66,metalness:.05,bumpMap:wood,bumpScale:.012,envMapIntensity:.7})),
   deck:mat('deck',()=>new T.MeshStandardMaterial({map:wood,color:0xc09a72,roughness:.7,metalness:.03,bumpMap:wood,bumpScale:.01,envMapIntensity:.55})),
   lacquer:mat('lacquer',()=>new T.MeshPhysicalMaterial({color:0x7c2a1f,metalness:.18,roughness:.3,clearcoat:.72,clearcoatRoughness:.24,envMapIntensity:1.1})),
   bamboo:mat('bamboo',()=>new T.MeshStandardMaterial({map:bamboo,color:0xa98c5b,roughness:.62,bumpMap:bamboo,bumpScale:.008,envMapIntensity:.45})),
   mat:mat('mat',()=>new T.MeshStandardMaterial({map:weave,color:0xc6a97a,roughness:.9,metalness:0,side:T.DoubleSide,envMapIntensity:.3})),
   silkWhite:mat('silkWhite',()=>new T.MeshPhysicalMaterial({map:silk,color:0xd7cdb8,roughness:.85,metalness:0,sheen:.32,sheenColor:0xfff3da,sheenRoughness:.85,envMapIntensity:.32,bumpMap:silk,bumpScale:.006})),
   silkBlue:mat('silkBlue',()=>new T.MeshPhysicalMaterial({map:silk,color:0x4c6372,roughness:.84,metalness:0,sheen:.34,sheenColor:0xbcd2dd,sheenRoughness:.8,envMapIntensity:.32,bumpMap:silk,bumpScale:.006})),
   silkBrown:mat('silkBrown',()=>new T.MeshPhysicalMaterial({map:silk,color:0x755a3d,roughness:.86,metalness:0,sheen:.3,sheenColor:0xd7bf98,sheenRoughness:.85,envMapIntensity:.3,bumpMap:silk,bumpScale:.006})),
   skin:mat('skin',()=>new T.MeshStandardMaterial({color:0xc99b74,roughness:.66,metalness:0})),
   hair:mat('hair',()=>new T.MeshStandardMaterial({color:0x14110e,roughness:.5,metalness:.05})),
   stone:mat('stone',()=>new T.MeshStandardMaterial({map:rockTex,color:0x9a9484,roughness:.95,metalness:0,bumpMap:rockTex,bumpScale:.02,envMapIntensity:.35})),
   rock:mat('rock',()=>new T.MeshPhysicalMaterial({vertexColors:true,roughness:.95,metalness:0,specularIntensity:.08,bumpMap:rockTex,bumpScale:.09,envMapIntensity:.2,flatShading:true})),
   moss:mat('moss',()=>new T.MeshStandardMaterial({color:0x39502f,roughness:.95,metalness:0,envMapIntensity:.25})),
   leaf:mat('leaf',()=>new T.MeshStandardMaterial({color:0x27412f,roughness:.86,metalness:0,envMapIntensity:.3})),
   reed:mat('reed',()=>new T.MeshStandardMaterial({color:0x9b8a5f,roughness:.9,metalness:0,side:T.DoubleSide,envMapIntensity:.35})),
   brass:mat('brass',()=>new T.MeshStandardMaterial({color:0xc09a58,metalness:.92,roughness:.3,envMapIntensity:1.5})),
   bronze:mat('bronze',()=>new T.MeshStandardMaterial({color:0x6f5a3a,metalness:.8,roughness:.42,envMapIntensity:1.1})),
   ceramic:mat('ceramic',()=>new T.MeshPhysicalMaterial({color:0xd9d4c2,roughness:.22,metalness:0,clearcoat:.5,clearcoatRoughness:.3,envMapIntensity:1})),
   wine:mat('wine',()=>new T.MeshStandardMaterial({color:0x3d1218,roughness:.22,metalness:0,envMapIntensity:.6})),
   paper:mat('paper',()=>new T.MeshStandardMaterial({map:paper,color:0xefe6cf,roughness:.85,metalness:0,side:T.DoubleSide,envMapIntensity:.3})),
   ink:mat('ink',()=>new T.MeshStandardMaterial({color:0x1b1a16,roughness:.66,metalness:.05})),
   rope:mat('rope',()=>new T.MeshStandardMaterial({color:0xb29a6c,roughness:.92,metalness:0})),
   lantern:mat('lantern',()=>new T.MeshStandardMaterial({map:lanternTex,color:0xd06a45,emissive:0xff7a35,emissiveIntensity:1.5,roughness:.55,metalness:0,side:T.DoubleSide})),
   canopyInner:mat('canopyInner',()=>new T.MeshStandardMaterial({map:weave,color:0x8a704b,roughness:.94,metalness:0,side:T.DoubleSide,envMapIntensity:.2})),
   cushion:mat('cushion',()=>new T.MeshStandardMaterial({color:0x4b5862,roughness:.92,metalness:0,envMapIntensity:.3,map:weave}))
  };
  function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);(parent||root).add(g);return g;}
  function mesh(parent,geometry,material,pos,rot){const m=new T.Mesh(geometry,material);if(pos)m.position.set(pos[0],pos[1],pos[2]);if(rot)m.rotation.set(rot[0],rot[1],rot[2]);m.castShadow=true;m.receiveShadow=true;(parent||root).add(m);return m;}
  function box(parent,x,y,z,w,h,d,material,ry){const m=mesh(parent,cached('box',()=>new T.BoxGeometry(1,1,1)),material,[x,y,z]);m.scale.set(w,h,d);if(ry)m.rotation.y=ry;return m;}
  function cyl(parent,x,y,z,rt,rb,h,material,seg=18,open=false){const key='cyl|'+seg+'|'+(open?1:0)+'|'+rt+'|'+rb+'|'+h;const g=cached(key,()=>new T.CylinderGeometry(rt,rb,h,seg,1,open));return mesh(parent,g,material,[x,y,z]);}
  function sphere(parent,x,y,z,r,material,scale){const m=mesh(parent,cached('sph',()=>new T.SphereGeometry(1,24,18)),material,[x,y,z]);m.scale.set(r*(scale?scale[0]:1),r*(scale?scale[1]:1),r*(scale?scale[2]:1));return m;}
  function lathe(parent,profile,material,seg=28){const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(p[0],p[1])),seg);const m=mesh(parent,g,material);return m;}
  function tube(parent,points,r,material,seg=48){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));const m=mesh(parent,new T.TubeGeometry(curve,seg,r,8,false),material);m.userData.curve=curve;return m;}
  function line(parent,points,color,opacity=.5){const g=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(...p)));const m=new T.Line(g,new T.LineBasicMaterial({color,transparent:true,opacity}));parent.add(m);return m;}
  function rockMass(parent,x,y,z,sx,sy,sz,seedv=1,pal,detail=3){
   const g=new T.IcosahedronGeometry(1,detail),pos=g.attributes.position,col=[];
   const a=new T.Color(pal?pal[0]:0x6c6152),b=new T.Color(pal?pal[1]:0x8d7059),c=new T.Color(pal?pal[2]:0x4c4237);
   for(let i=0;i<pos.count;i++){
    const v=new T.Vector3().fromBufferAttribute(pos,i);
    const n=Math.sin(v.x*3.1+seedv)*Math.sin(v.y*2.7-seedv*.7)*Math.sin(v.z*3.6+seedv*1.3)+.45*Math.sin(v.x*7+seedv*2.1)*Math.sin(v.y*6.4+v.z*5);
    const rad=1+n*.22+.06*Math.sin(v.y*10+seedv);
    v.multiplyScalar(rad);
    if(v.y<-.7)v.y=-.7+(v.y+.7)*.18;
    pos.setXYZ(i,v.x,v.y,v.z);
    const strata=.5+.5*Math.sin((v.y+1.35)*8.6+seedv*.7);
    const cc=a.clone().lerp(b,strata*.75).lerp(c,Math.max(0,-v.y)*.55+.06);
    const shade=.74+.34*strata+.12*Math.abs(n);cc.multiplyScalar(shade);col.push(cc.r,cc.g,cc.b);
   }
   g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
   const m=mesh(parent,g,M.rock,[x,y,z]);m.scale.set(sx,sy,sz);m.receiveShadow=true;return m;
  }
  function cliffWall(parent,x,z,width,height,seedv=1,pal){
   const cols=104,rows=44,pos=[],uvs=[],idx=[],cols4=[];
   const n2=(a,b)=>Math.sin(a*1.7+seedv)*Math.sin(b*1.3-seedv)+.5*Math.sin(a*4.1+b*2.7+seedv*2);
   const fbm=(a,b)=>n2(a,b)*.6+n2(a*2.3+3,b*2.1-2)*.3+n2(a*5.7-1,b*4.3+4)*.15;
   const A=new T.Color(pal?pal[0]:0x6e5b4a),B=new T.Color(pal?pal[1]:0x93745a),C=new T.Color(pal?pal[2]:0x4a3c31),D=new T.Color(pal&&pal[3]?pal[3]:0x2a2723);
   const topAt=u=>height*(.76+.11*Math.sin(u*5.1+seedv*2.3)+.05*Math.sin(u*19.3+seedv)+.035*Math.sin(u*47+seedv*3));
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
    const u=i/cols,v=j/rows,xw=(u-.5)*width,top=Math.max(5,topAt(u)),y=v*top;
    const terrace=(Math.floor(y/2.3+seedv)%2)?.45:0;
    const crack=Math.pow(Math.abs(Math.sin(u*31+seedv*5)),10)*1.1+Math.pow(Math.abs(Math.sin(u*53+seedv*2)),16)*.7;
    const zz=1.2+fbm(u*9+seedv,y*.3)*3.4+Math.sin(y*.8+seedv)*.35+terrace-crack;
    pos.push(xw,y,zz);uvs.push(u*10,v*3.4);
    const band=Math.floor(y/2.3+seedv)%3;
    const c=A.clone().lerp(B,band/2).lerp(C,Math.min(1,y/height)*.35);
    if(y<2.6)c.lerp(D,(2.6-y)/2.6*.55);
    if(y>6&&y<15&&fbm(u*13+5,y*.4)>.55)c.lerp(new T.Color(0x35452f),.35);
    const dark=.7+.45*Math.max(0,fbm(u*11,y*.2));c.multiplyScalar(dark);
    cols4.push(c.r,c.g,c.b);
   }
   for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;idx.push(a,b,c,b,d,c);}
   const g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));g.setAttribute('color',new T.Float32BufferAttribute(cols4,3));g.computeVertexNormals();
   const rockM=M.rock.clone();rockM.flatShading=false;rockM.bumpScale=.16;rockM.side=T.DoubleSide;rockM.specularIntensity=0;rockM.envMapIntensity=.18;rockM.needsUpdate=true;
   const m=new T.Mesh(g,rockM);m.position.set(x,0,z);m.receiveShadow=true;parent.add(m);
   return m;
  }
  function pine(parent,x,y,z,s=1){
   const g=group(parent,x,y,z);const trunk=cyl(g,0,.5*s,0,.045*s,.09*s,1.05*s,M.woodDark,7);trunk.rotation.z=(rnd()-.5)*.12;
   for(let i=0;i<4;i++){
    const yy=(1.0+i*.38)*s,rr=(.72-i*.11)*s;
    const blob=mesh(g,cached('pineLeaf',()=>{const b=new T.IcosahedronGeometry(1,1),p=b.attributes.position;for(let j=0;j<p.count;j++){const v=new T.Vector3().fromBufferAttribute(p,j);v.multiplyScalar(.82+.3*Math.sin(v.x*4+j));p.setXYZ(j,v.x,v.y,v.z);}b.computeVertexNormals();return b;}),M.leaf);
    blob.scale.set(rr,rr*.42,rr);blob.position.set((rnd()-.5)*.3*s,yy,(rnd()-.5)*.3*s);blob.rotation.y=rnd()*3;
   }
   return g;
  }
  function reeds(parent,spots){
   const blade=new T.PlaneGeometry(.038,1.5,1,6);blade.translate(0,.75,0);
   const material=M.reed.clone();material.side=T.DoubleSide;
   material.onBeforeCompile=sh=>{material.userData.shader=sh;sh.uniforms.uTime={value:0};sh.uniforms.uWind={value:.6};sh.vertexShader='uniform float uTime;uniform float uWind;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\n vec3 ip=instanceMatrix[3].xyz;\n#else\n vec3 ip=vec3(0.0);\n#endif\n float sway=sin(uTime*(1.1+uWind*.5)+ip.x*.7+ip.z*.45)*(.04+uWind*.075);\n transformed.x+=sway*uv.y*uv.y;\n transformed.z+=sway*.6*uv.y*uv.y;');};
   const count=spots.length;const inst=new T.InstancedMesh(blade,material,count);inst.castShadow=false;inst.receiveShadow=true;
   const d=new T.Object3D();
   spots.forEach(([x,z,s,rot],i)=>{d.position.set(x,0,z);d.rotation.set(0,rot,0);d.scale.set(1,s,s*(.8+.4*rnd()));d.updateMatrix();inst.setMatrixAt(i,d.matrix);});
   inst.instanceMatrix.needsUpdate=true;parent.add(inst);inst.userData.material=material;return inst;
  }
  function lantern(parent,x,y,z,s=1){
   const g=group(parent,x,y,z);g.scale.setScalar(s);
   sphere(g,0,0,0,.17,M.lantern,[1,1.18,1]);
   cyl(g,0,.2,0,.1,.1,.05,M.brass,12);cyl(g,0,-.2,0,.1,.1,.05,M.brass,12);
   cyl(g,0,.26,0,.012,.012,.16,M.rope,6);cyl(g,0,-.28,0,.012,.012,.14,M.rope,6);
   const gold=cyl(g,0,-.36,0,.03,.055,.12,M.brass,8);gold.rotation.z=.2;
   const light=new T.PointLight(0xff9a58,2.8*s*s,5.8,2);light.position.set(0,-.05,0);g.add(light);
   const halo=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xff9a58,transparent:true,opacity:.32,blending:T.AdditiveBlending,depthWrite:false}));halo.scale.setScalar(.9*s);g.add(halo);
   const seedv=rnd()*10;g.userData={light,halo,seed:seedv,base:light.intensity,scale:s};
   return g;
  }
  function robeGeo(seated){
   const prof=seated?[[.02,0],[.38,0],[.36,.14],[.3,.36],[.245,.56],[.2,.64]]:[[.02,0],[.33,0],[.31,.22],[.27,.55],[.235,.86],[.2,1.02]];
   const g=new T.LatheGeometry(prof.map(p=>new T.Vector2(p[0],p[1])),36),pos=g.attributes.position;
   for(let i=0;i<pos.count;i++){const v=new T.Vector3().fromBufferAttribute(pos,i);const a=Math.atan2(v.z,v.x);const f=1+.055*Math.sin(a*8)+.022*Math.sin(a*15+1.2);v.x*=f;v.z*=f;pos.setXYZ(i,v.x,v.y,v.z);}
   g.computeVertexNormals();return g;
  }
  function figure(parent,opt={}){
   const seated=opt.seated!==false,g=group(parent,opt.x||0,opt.y||0,opt.z||0);
   if(opt.ry)g.rotation.y=opt.ry;g.scale.setScalar(opt.scale||1);
   const robeMat=opt.robe==='blue'?M.silkBlue:opt.robe==='brown'?M.silkBrown:M.silkWhite;
   const trimMat=opt.robe==='white'?M.ink:opt.robe==='blue'?M.silkWhite:M.lacquer;
   mesh(g,robeGeo(seated),robeMat);
   const torsoY=seated?.82:1.28,headY=seated?1.15:1.62;
   const torso=mesh(g,cached('torso',()=>new T.CapsuleGeometry(1,1,6,16)),robeMat,[0,torsoY,0]);torso.scale.set(.19,seated?.2:.24,.15);
   if(seated)for(const x of [-.12,.12])sphere(g,x,.5,.17,.11,robeMat,[1,.85,1]);
   const hem=new T.Mesh(new T.TorusGeometry(seated?.375:.325,.014,6,36),trimMat);hem.rotation.x=Math.PI/2;hem.position.y=seated?.055:.05;g.add(hem);
   const sash=cyl(g,0,seated?.62:.95,0,.25,.262,.1,opt.sashMat||trimMat,28);sash.scale.z=.92;
   box(g,0,seated?.62:.95,.245,.11,.14,.035,opt.sashMat||trimMat);
   for(const x of [-.05,.05]){const t=box(g,x,seated?.49:.78,.2,.035,.24,.025,trimMat);t.rotation.z=x>0?-.1:.1;}
   for(const sd of [-1,1]){const c=box(g,sd*.062,seated?.99:1.43,.15,.04,.34,.022,opt.collarMat||trimMat);c.rotation.z=sd*.38;}
   if(!seated){}else{const vest=cyl(g,0,.87,0,.205,.218,.2,opt.vestMat||trimMat,22);vest.scale.z=.82;}
   const head=group(g,0,headY,0);
   sphere(head,0,0,0,.12,M.skin,[1,1.06,1]);
   for(const sd of [-1,1])sphere(head,sd*.117,0,-.005,.026,M.skin,[.5,1,.6]);
   for(const sd of [-1,1]){sphere(head,sd*.042,.018,.112,.016,M.ink,[1,.55,.5]);box(head,sd*.042,.05,.112,.048,.011,.012,M.hair);}
   sphere(head,0,-.006,.12,.017,M.skin,[.8,1.1,.7]);
   box(head,0,-.043,.115,.024,.005,.008,M.hair);
   if(opt.beard){const b=new T.Mesh(new T.ConeGeometry(.032,.15,8),M.hair);b.position.set(0,-.135,.082);b.rotation.x=.14;head.add(b);for(const sd of [-1,1]){const m=new T.Mesh(new T.ConeGeometry(.008,.05,6),M.hair);m.position.set(sd*.028,-.062,.112);m.rotation.z=sd*.7;head.add(m);}}
   sphere(head,0,.045,-.035,.122,M.hair,[1.02,.78,1]);
   if(opt.hat==='boat'){cyl(head,0,.14,0,.03,.25,.1,M.bamboo,20);cyl(head,0,.075,0,.255,.255,.02,M.bamboo,20);}
   else if(opt.hat==='guest'){cyl(head,0,.135,0,.115,.13,.13,M.ink,16);box(head,0,.12,-.1,.24,.05,.14,M.ink);box(head,0,.1,-.17,.03,.03,.12,M.ink);}
   else {cyl(head,0,.14,0,.125,.14,.16,M.ink,18);box(head,0,.26,0,.2,.12,.15,M.ink);box(head,0,.25,.07,.15,.09,.024,M.lacquer);}
   const armL=group(g,-.21,seated?.95:1.4,.02),armR=group(g,.21,seated?.95:1.4,.02);
   for(const arm of [armL,armR]){
    cyl(arm,0,-.1,0,.045,.05,.2,robeMat,10);
    const sleeve=mesh(arm,cached('sleeve',()=>new T.CylinderGeometry(.74,1.04,1,14,1,false)),robeMat,[0,-.25,0]);sleeve.scale.set(.068,.3,.068);
    cyl(arm,0,-.375,0,.052,.06,.026,opt.cuffMat||trimMat,14);
    sphere(arm,0,-.43,.02,.046,M.skin);
   }
   armL.rotation.set(opt.armL??-.5,0,opt.armZ??-.18);armR.rotation.set(opt.armR??-.5,0,opt.armZ??.18);
   if(opt.armLZ!==undefined)armL.rotation.z=opt.armLZ;if(opt.armRZ!==undefined)armR.rotation.z=opt.armRZ;
   g.userData={head,torso,armL,armR,robe:torso};
   return g;
  }
  function sky(){
   const material=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{top:{value:new T.Color(0x0a1c2d)},mid:{value:new T.Color(0x1d3a4a)},bottom:{value:new T.Color(0x56707a)},moonDir:{value:new T.Vector3(-.35,.42,-.84).normalize()},moonColor:{value:new T.Color(0xfff0cc)},glow:{value:.5}},
    vertexShader:'varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:'varying vec3 vDir;uniform vec3 top,mid,bottom,moonDir,moonColor;uniform float glow;void main(){vec3 d=normalize(vDir);float h=clamp(d.y,0.0,1.0);vec3 c=mix(bottom,mid,smoothstep(0.0,0.3,h));c=mix(c,top,smoothstep(0.22,0.82,h));float m=max(dot(d,moonDir),0.0);c+=moonColor*(pow(m,700.0)*2.4+pow(m,22.0)*glow);gl_FragColor=vec4(c,1.0);}'});
   const meshSky=new T.Mesh(new T.SphereGeometry(360,48,28),material);meshSky.frustumCulled=false;root.add(meshSky);return{mesh:meshSky,uniforms:material.uniforms};
  }
  function stars(count=920){
   const positions=new Float32Array(count*3),sizes=[];
   for(let i=0;i<count;i++){const a=rnd()*Math.PI*2,e=Math.asin(.05+rnd()*.95);const r=340;positions[i*3]=Math.cos(a)*Math.cos(e)*r;positions[i*3+1]=Math.sin(e)*r;positions[i*3+2]=Math.sin(a)*Math.cos(e)*r;sizes.push(.8+rnd()*1.9);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions,3));g.setAttribute('aSize',new T.BufferAttribute(new Float32Array(sizes),1));
   const material=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,uniforms:{uTex:{value:starTex},uTime:{value:0},uOpacity:{value:1}},
    vertexShader:'attribute float aSize;uniform float uTime;varying float vTw;void main(){vTw=.62+.38*sin(uTime*1.3+position.x*.13+position.z*.17);vec4 mv=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*mv;gl_PointSize=aSize*5.4*(1.0+.3*vTw);}',
    fragmentShader:'uniform sampler2D uTex;uniform float uOpacity;varying float vTw;void main(){vec4 t=texture2D(uTex,gl_PointCoord);gl_FragColor=vec4(t.rgb,t.a*uOpacity*vTw);}'});
   const points=new T.Points(g,material);points.frustumCulled=false;root.add(points);return{points,material};
  }
  function moon(){
   const g=group(root,0,0,0);
   const sphereMesh=mesh(g,cached('moon',()=>new T.SphereGeometry(1,40,28)),new T.MeshBasicMaterial({map:moonTex,fog:false}),[0,0,0]);sphereMesh.material.color.setRGB(1.42,1.38,1.26);sphereMesh.scale.setScalar(3.8);sphereMesh.castShadow=false;
   const halo=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xf1f4ff,transparent:true,opacity:.42,blending:T.AdditiveBlending,depthWrite:false,fog:false}));halo.scale.setScalar(6);g.add(halo);
   const halo2=new T.Sprite(new T.SpriteMaterial({map:glowTex,color:0xdfe9ff,transparent:true,opacity:.03,blending:T.AdditiveBlending,depthWrite:false,fog:false}));halo2.scale.setScalar(14);g.add(halo2);
   return{group:g,sphere:sphereMesh,halo,halo2};
  }
  function water(width=240,depth=200){
   const uniforms={uTime:{value:0},uWind:{value:.5},uMoon:{value:new T.Vector3(-30,26,-90)},uMoonColor:{value:new T.Color(0xffedc2)},uDeep:{value:new T.Color(0x07131b)},uSky:{value:new T.Color(0x2c4654)},uFog:{value:new T.Color(0x0d1b24)},uFogNear:{value:20},uFogFar:{value:150},uBoat:{value:new T.Vector2(-2,2)}};
   const material=new T.ShaderMaterial({uniforms,transparent:false,fog:false,
    vertexShader:'varying vec3 vWorld;void main(){vec4 w=modelMatrix*vec4(position,1.0);vWorld=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader:`uniform float uTime,uWind,uFogNear,uFogFar;uniform vec3 uMoon,uMoonColor,uDeep,uSky,uFog;uniform vec2 uBoat;varying vec3 vWorld;
     float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}float wave(vec2 p){return noise(p*.5+vec2(uTime*.05,0.0))+.55*noise(p*1.25-vec2(uTime*.035,uTime*.02))+.3*noise(p*2.9+vec2(0.0,uTime*.06));}
     void main(){vec2 p=vWorld.xz;float e=.14;float hx=wave(p+vec2(e,0.0))-wave(p-vec2(e,0.0));float hz=wave(p+vec2(0.0,e))-wave(p-vec2(0.0,e));float amp=.07+uWind*.22;vec3 N=normalize(vec3(hx*amp,1.0,hz*amp));vec3 V=normalize(cameraPosition-vWorld);vec3 L=normalize(uMoon-vWorld);float fres=pow(1.0-max(dot(N,V),0.0),4.0);
      vec3 col=mix(uDeep,uSky*.7,fres*.8);float spec=pow(max(dot(N,normalize(L+V)),0.0),220.0)*(0.25+0.75*smoothstep(.35,.85,noise(p*7.0+uTime*.4)));float broad=pow(max(dot(normalize(N+V),L),0.0),14.0)*.09;float path=pow(max(dot(reflect(-V,N),L),0.0),26.0)*.10;col+=uMoonColor*(spec*.4+broad*.55+path*.7);
      float nearBoat=exp(-length(p-uBoat)*.8);col+=vec3(.14,.07,.035)*nearBoat*.35;
      float d=length(cameraPosition-vWorld);col=mix(col,uFog,smoothstep(uFogNear,uFogFar,d)*.94);gl_FragColor=vec4(col,1.0);}`});
   const m=new T.Mesh(new T.PlaneGeometry(width,depth,1,1),material);m.rotation.x=-Math.PI/2;m.position.y=0;m.receiveShadow=false;root.add(m);return{mesh:m,uniforms};
  }
  function mist(width=120,height=9,y=1.2,z=-10,opacity=.16){
   const material=new T.MeshBasicMaterial({map:mistTex,color:0xa9c2ce,transparent:true,opacity,depthWrite:false,fog:false});
   const m=new T.Mesh(new T.PlaneGeometry(width,height),material);m.position.set(0,y,z);root.add(m);return{mesh:m,material};
  }
  function cloud(width=150,height=26,y=42,z=-120,opacity=.18){
   const material=new T.MeshBasicMaterial({map:cloudTex,color:0x9fb4c2,transparent:true,opacity,depthWrite:false,fog:false,side:T.DoubleSide});
   const m=new T.Mesh(new T.PlaneGeometry(width,height),material);m.position.set(0,y,z);root.add(m);return{mesh:m,material};
  }
  function streak(color=0xffa25e,width=.5,length=7){
   const material=new T.MeshBasicMaterial({map:streakTex,color,transparent:true,opacity:.32,blending:T.AdditiveBlending,depthWrite:false,fog:false});
   const m=new T.Mesh(new T.PlaneGeometry(width,length),material);m.rotation.x=-Math.PI/2;root.add(m);return m;
  }
  function waterGlow(color=0xffa25e,w=8,l=4.6,opacity=.16){const material=new T.MeshBasicMaterial({map:glowTex,color,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,fog:false});const m=new T.Mesh(new T.PlaneGeometry(w,l),material);m.rotation.x=-Math.PI/2;root.add(m);return m;}
  function ripple(color=0xbcd7e6){
   const material=new T.MeshBasicMaterial({color,transparent:true,opacity:.14,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide});
   const m=new T.Mesh(new T.RingGeometry(1,1.08,64),material);m.rotation.x=-Math.PI/2;m.position.y=.03;root.add(m);return m;
  }
  function inscription(text='赤壁'){
   if(!hasCanvas)return null;
   const c=document.createElement('canvas');c.width=512;c.height=1024;const x=c.getContext('2d');x.clearRect(0,0,512,1024);
   x.font='bold 330px KaiTi,STKaiti,serif';x.textAlign='center';x.textBaseline='middle';
   x.strokeStyle='rgba(70,16,10,.55)';x.lineWidth=14;x.strokeText(text[0],256,300);x.strokeText(text[1],256,720);
   x.fillStyle='rgba(178,58,40,.92)';x.fillText(text[0],256,300);x.fillText(text[1],256,720);
   const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
   const material=new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,fog:false,opacity:.88});
   const m=new T.Mesh(new T.PlaneGeometry(3.4,6.8),material);root.add(m);return m;
  }
  function plantMist(width,height,y,z,opacity){return mist(width,height,y,z,opacity);}
  return{T,root,M,geo,materials,rnd,cached,mat,group,mesh,box,cyl,sphere,lathe,tube,line,rockMass,cliffWall,pine,reeds,lantern,figure,sky,stars,moon,water,mist,cloud,streak,waterGlow,ripple,inscription,plantMist,textures:{wood,bamboo,weave,silk,rockTex,paper,lanternTex,mistTex,cloudTex,starTex,glowTex,streakTex}};
 }
 window.createRiverEnvironment=function(T,renderer){
  if(typeof document==='undefined')return null;
  const size=256,faces=[],moon=new T.Vector3(-.36,.5,-.79).normalize();
  for(let f=0;f<6;f++){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),img=x.createImageData(size,size);
   const dir=(f,px,py)=>{const u=(px+.5)/size*2-1,v=-((py+.5)/size*2-1);let d;
    if(f===0)d=[1,-v,-u];else if(f===1)d=[-1,-v,u];else if(f===2)d=[u,1,v];else if(f===3)d=[u,-1,-v];else if(f===4)d=[u,-v,1];else d=[-u,-v,-1];
    const l=Math.hypot(...d);return[d[0]/l,d[1]/l,d[2]/l];};
   for(let py=0;py<size;py++)for(let px=0;px<size;px++){
    const d=dir(f,px,py),h=d[1];let r,g,b;
    if(h>=0){const t=Math.pow(Math.min(1,h),.7);r=8+t*46;g=15+t*62;b=24+t*78;}else{r=7;g=11;b=15;}
    const md=d[0]*moon.x+d[1]*moon.y+d[2]*moon.z;
    if(md>0){const disc=Math.pow(md,1200)*4,glow=Math.pow(md,26)*.5;r+=disc+glow;g+=disc*.94+glow*.9;b+=disc*.8+glow*.72;}
    if(h<.06&&h>-.02&&Math.abs(d[0])>.1){const ridge=.5+.5*Math.sin(Math.atan2(d[2],d[0])*9+f);r*=.28+ridge*.1;g*=.28+ridge*.1;b*=.28+ridge*.1;}
    const i=(py*size+px)*4;img.data[i]=Math.min(255,r);img.data[i+1]=Math.min(255,g);img.data[i+2]=Math.min(255,b);img.data[i+3]=255;}
   x.putImageData(img,0,0);faces.push(c);}
  const env=new T.CubeTexture(faces);env.needsUpdate=true;const pmrem=new T.PMREMGenerator(renderer);const target=pmrem.fromCubemap(env);pmrem.dispose();env.dispose();return target;
 };
 return{create};
})();
