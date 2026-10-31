/* 工业革命 · 一条山谷的九十年 / bespoke procedural valley, eight teaching views. */
window.buildScene=function(ctx){
'use strict';
const T=ctx.THREE,root=ctx.root,scene=ctx.scene,sun=ctx.sun,hemi=ctx.hemi,renderer=ctx.renderer;
const K=window.HistoryKit(T,root,scene,renderer),M=K.M,TAU=Math.PI*2,rnd=K.rnd;
const V=(x,y,z)=>new T.Vector3(x,y,z);
const UP=V(0,1,0);

/* ---------- light, sky, fog ---------- */
sun.color.set(0xffe4c2);sun.intensity=4.2;sun.position.set(-52,60,24);
if(sun.shadow){sun.shadow.mapSize.set(4096,4096);sun.shadow.camera.left=-58;sun.shadow.camera.right=58;sun.shadow.camera.top=48;sun.shadow.camera.bottom=-48;sun.shadow.camera.near=1;sun.shadow.camera.far=190;sun.shadow.bias=-.00035;sun.shadow.normalBias=.035;}
sun.target.position.set(0,0,-4);root.add(sun.target);
hemi.color.set(0xcfe0ec);hemi.groundColor.set(0x766a54);hemi.intensity=1.02;
const amb=new T.AmbientLight(0xbfd2dc,.3);root.add(amb);
const rim=new T.DirectionalLight(0xaccbe0,.3);rim.position.set(36,22,-46);root.add(rim);
if(scene){scene.fog=new T.Fog(0xc7d5dd,62,300);scene.fog.color.setHex(0xc7d5dd);}
const skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{uTime:{value:0},uSun:{value:V(-.62,.70,.28).normalize()}},vertexShader:'varying vec3 vDir;void main(){vDir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:[
'varying vec3 vDir;uniform float uTime;uniform vec3 uSun;',
'float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
'float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}',
'float fbm(vec2 p){float v=0.0,a=.5;for(int i=0;i<5;i++){v+=a*noise(p);p=p*2.03+vec2(13.1,7.7);a*=.5;}return v;}',
'void main(){vec3 d=normalize(vDir);float h=clamp(d.y,0.0,1.0);',
'vec3 zen=vec3(.20,.40,.66);vec3 mid=vec3(.48,.65,.80);vec3 hor=vec3(.70,.78,.82);vec3 low=vec3(.56,.62,.66);',
'vec3 col=mix(hor,zen,pow(h,.55));col=mix(col,mid,.16*smoothstep(0.0,.5,h));col=mix(low,col,smoothstep(-.05,.12,d.y));',
'float s=max(dot(d,normalize(uSun)),0.0);col+=vec3(1.0,.70,.40)*pow(s,900.0)*3.4+vec3(1.0,.60,.30)*pow(s,10.0)*.16;',
'if(d.y>0.005){vec2 uv=vec2(atan(d.z,d.x)*2.5,d.y/(d.y+.22));float f=fbm(uv*3.0+vec2(uTime*.004,uTime*.0015));float band=smoothstep(.02,.14,d.y)*(1.0-smoothstep(.62,.95,d.y));float m=smoothstep(.50,.74,f)*band;float shade=fbm(uv*6.0+vec2(4.7,1.3));col=mix(col,mix(vec3(.68,.71,.72),vec3(.97,.94,.88),smoothstep(.34,.70,shade)),m*.55);float cir=smoothstep(.56,.9,fbm(uv*1.35+vec2(uTime*.002,3.1)))*smoothstep(.0,.10,d.y)*(1.0-smoothstep(.34,.6,d.y));col=mix(col,vec3(.90,.86,.80),cir*.18);}',
'gl_FragColor=vec4(col,1.0);}'
].join('\n')});
if(scene){const sky=new T.Mesh(new T.SphereGeometry(360,40,24),skyMat);sky.frustumCulled=false;scene.add(sky);}

/* ---------- terrain + river ---------- */
const riverPts=[[-96,10],[-72,16],[-54,19],[-36,18],[-22,15],[-8,12],[8,10],[24,11],[40,14],[56,17],[72,21],[96,26]].map(p=>new T.Vector2(p[0],p[1]));
function riverDist(x,z){let best=1e9;for(let i=0;i<riverPts.length-1;i++){const a=riverPts[i],b=riverPts[i+1];const dx=b.x-a.x,dz=b.y-a.y;const t=Math.max(0,Math.min(1,((x-a.x)*dx+(z-a.y)*dz)/(dx*dx+dz*dz)));const px=a.x+dx*t,pz=a.y+dz*t;const d=Math.hypot(x-px,z-pz);if(d<best)best=d;}return best;}
function groundY(x,z){
 let h=0;
 const tn=Math.max(0,(-z-34)/46);h+=Math.pow(tn,1.6)*19;
 const ts=Math.max(0,(z-60)/30);h+=Math.pow(ts,1.8)*8;
 const tw=Math.max(0,(Math.abs(x)-62)/34);h+=Math.pow(tw,1.7)*14;
 h+=Math.sin(x*.13)*.32*Math.exp(-Math.abs(z-4)*.04)+Math.sin(z*.21+x*.06)*.26;
 const d=riverDist(x,z);if(d<7.5){const ch=1-Math.min(1,d/7.5);h-=2.7*Math.pow(ch,1.6);}
 return h;
}
const terrainGeo=new T.PlaneGeometry(192,144,192,144);terrainGeo.rotateX(-Math.PI/2);
{const pos=terrainGeo.attributes.position,colors=new Float32Array(pos.count*3);const c=new T.Color();
 const grass=new T.Color(0xa2b07c).convertSRGBToLinear(),grassDark=new T.Color(0x7f8f62).convertSRGBToLinear(),bank=new T.Color(0x9c9274).convertSRGBToLinear(),rock=new T.Color(0x9c9686).convertSRGBToLinear(),bed=new T.Color(0x565141).convertSRGBToLinear();
 for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i),y=groundY(x,z);pos.setY(i,y);
  const d=riverDist(x,z);const vn=.5+.5*Math.sin(x*.21+z*.17)*Math.sin(x*.07-z*.13+1.7);let col=grass.clone().lerp(grassDark,.26+.34*vn);
  if(y>3)col.lerp(grassDark,Math.min(.5,y/30));
  if(d<8)col.lerp(bank,Math.max(0,1-d/8));
  if(d<3.4)col.lerp(bed,.7);
  if(y>14)col.lerp(rock,Math.min(.4,(y-14)/22));
  colors[i*3]=col.r;colors[i*3+1]=col.g;colors[i*3+2]=col.b;}
 terrainGeo.setAttribute('color',new T.BufferAttribute(colors,3));terrainGeo.computeVertexNormals();}
const terrainMap=M.grass.map?M.grass.map.clone():null;if(terrainMap){terrainMap.repeat.set(26,20);terrainMap.needsUpdate=true;}
const terrain=new T.Mesh(terrainGeo,new T.MeshStandardMaterial({map:terrainMap,vertexColors:true,roughness:1,metalness:0,envMapIntensity:.35}));terrain.receiveShadow=true;root.add(terrain);

const waterMat=new T.ShaderMaterial({fog:false,uniforms:{uTime:{value:0},uSun:{value:new T.Vector3(-.62,.62,.38).normalize()},uDeep:{value:new T.Color(0x0f2629)},uShallow:{value:new T.Color(0x284640)},uSky:{value:new T.Color(0x9db6bd)},uFog:{value:new T.Color(0xc7d5dd)},uFogNear:{value:62},uFogFar:{value:300}},vertexShader:`
varying vec3 vW;varying vec3 vN;varying float vD;
void main(){vec4 wp=modelMatrix*vec4(position,1.0);vW=wp.xyz;vN=normalize(mat3(modelMatrix)*normal);vec4 mv=viewMatrix*wp;vD=-mv.z;gl_Position=projectionMatrix*mv;}`,
fragmentShader:`
varying vec3 vW;varying vec3 vN;varying float vD;
uniform float uTime;uniform vec3 uSun;uniform vec3 uDeep;uniform vec3 uShallow;uniform vec3 uSky;uniform vec3 uFog;uniform float uFogNear;uniform float uFogFar;
void main(){
 vec3 V=normalize(cameraPosition-vW);vec2 p=vW.xz;float t=uTime;
 float w1=sin(p.x*.75+p.y*.42+t*1.15);float w2=sin(p.x*1.55-p.y*.66+t*1.7);float w3=sin((p.x+p.y)*2.1-t*2.2);
 vec3 N=normalize(vec3(-(w1*.045+w2*.028+w3*.014),1.0,-(w1*.03-w2*.038+w3*.018)));
 float fres=pow(1.0-max(dot(V,N),0.0),3.0);
 vec3 col=mix(uDeep,uShallow,.22+fres*.34);col=mix(col,uSky,.10+fres*.44);
 vec3 R=reflect(-normalize(uSun),N);float glint=pow(max(dot(R,V),0.0),140.0)*2.6;
 col+=vec3(1.0,.82,.52)*glint;col+=vec3(.02,.025,.02)*(w1*.5+.5);
 float f=smoothstep(uFogNear,uFogFar,vD);col=mix(col,uFog,f);
 gl_FragColor=vec4(col,1.0);
}`});
const water=new T.Mesh(new T.PlaneGeometry(196,64,1,1),waterMat);water.rotation.x=-Math.PI/2;water.position.set(0,-1.08,15);water.receiveShadow=false;root.add(water);

function ridge(z,base,H,color,seedOff,lighten){
 const seg=72,verts=[],idx=[],cols=[];const c0=new T.Color(color),c1=c0.clone().lerp(new T.Color(0xdfe7e3),lighten||.3);
 for(let i=0;i<=seg;i++){const x=-150+i/seg*300;const n=Math.sin(i*.7+seedOff)*.5+Math.sin(i*1.9+seedOff*2)*.28+Math.sin(i*.23)*.7;const top=base+H*(.55+.32*(n+.9)/2);verts.push(x,-8,z,x,top,z);cols.push(c0.r*.9,c0.g*.9,c0.b*.9,c1.r,c1.g,c1.b);if(i<seg)idx.push(i*2,i*2+1,i*2+3,i*2,i*2+3,i*2+2);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(idx);g.computeVertexNormals();
 const m=new T.MeshBasicMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,fog:true});const mesh=new T.Mesh(g,m);root.add(mesh);return mesh;
}
ridge(-104,4,34,0x8aa08f,1.7,.34);ridge(-148,12,46,0xa8b9b2,3.3,.46);ridge(-196,20,56,0xc4d1d0,5.1,.58);

/* mine hill */
{const g=new T.SphereGeometry(1,48,26,0,TAU,0,Math.PI/2);const pos=g.attributes.position;for(let i=0;i<pos.count;i++){const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);const n=1+Math.sin(x*7+z*5)*.06+Math.sin(x*17-z*11)*.03;pos.setXYZ(i,x*n*34,y*n*16,z*n*27);}g.computeVertexNormals();
 const hillMap=M.grass.map?M.grass.map.clone():null;if(hillMap){hillMap.repeat.set(16,9);hillMap.needsUpdate=true;}
 const hill=new T.Mesh(g,new T.MeshStandardMaterial({map:hillMap,color:0x89986f,roughness:1,flatShading:true}));hill.position.set(-44,-.4,-38);hill.castShadow=true;hill.receiveShadow=true;root.add(hill);}

/* ---------- roads, fields, vegetation ---------- */
function ribbon(pts,width,mat,yOff=.04,uvScale=1){
 const curve=new T.CatmullRomCurve3(pts.map(p=>V(p[0],0,p[1])));
 const N=Math.max(24,Math.round(curve.getLength()*2)),pos=[],uv=[],idx=[];
 for(let i=0;i<=N;i++){const u=i/N,p=curve.getPointAt(u),t=curve.getTangentAt(u),nx=-t.z,nz=t.x,w=width/2;
  const y1=groundY(p.x+nx*w,p.z+nz*w)+yOff,y2=groundY(p.x-nx*w,p.z-nz*w)+yOff;
  pos.push(p.x+nx*w,y1,p.z+nz*w,p.x-nx*w,y2,p.z-nz*w);uv.push(0,u*curve.getLength()*uvScale,1,u*curve.getLength()*uvScale);
  if(i<N){const a=i*2;idx.push(a,a+1,a+3,a,a+3,a+2);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=new T.Mesh(g,mat);m.receiveShadow=true;root.add(m);return m;
}
const roadPts=[[-40,-9],[-33,-8],[-26,-6],[-19,-3],[-10,-2],[0,-2.4],[8,-2.6],[12,-3.2],[15,-1.6],[16,1.8],[18,4.2]];
const roadMat=new T.MeshStandardMaterial({map:M.dirt.map,roughness:1,color:0xb6ab92});
ribbon(roadPts,3.1,roadMat,.05,.5);
ribbon([[16,1.8],[24,0],[32,-1],[40,-2]],2.5,new T.MeshStandardMaterial({map:M.cobble.map,roughness:.98,color:0xb5ac96}),.045,.6);
ribbon([[13,-1.5],[14,-4],[14.5,-8],[15,-12]],3,new T.MeshStandardMaterial({map:M.cobble.map,roughness:.98,color:0xa9a18e}),.045,.6);
ribbon([[22,-3.6],[22,-8],[22,-13],[22,-18],[22,-23]],2.6,new T.MeshStandardMaterial({map:M.cobble.map,roughness:.98,color:0xa9a18e}),.04,.6);
ribbon([[-31,-7],[-29,0],[-27,6],[-26,12]],2.2,roadMat,.05,.5);

function fieldPatch(cx,cz,w,d,color,mat){
 const nx=10,nz=5,pos=[],uv=[],idx=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=cx-w/2+w*i/nx,z=cz-d/2+d*j/nz;pos.push(x,groundY(x,z)+.07,z);uv.push(i/nx*(mat===2?w/12:w/5),j/nz*(mat===2?d/12:d/5));}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d2=c+1;idx.push(a,c,b,b,c,d2);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=new T.Mesh(g,new T.MeshStandardMaterial({map:mat===2?M.furrow.map:mat===1?M.dirt.map:M.grass.map,color,roughness:1}));m.receiveShadow=true;root.add(m);
}
fieldPatch(-24,31,22,10,0xb3b87a,0);fieldPatch(-45,29,18,9,0xb0a47a,2);fieldPatch(-4,33,20,10,0xa9b06c,0);fieldPatch(20,31,20,9,0xb3a77c,2);fieldPatch(42,30,18,9,0xaab06d,0);fieldPatch(52,17,12,8,0xa6b06f,1);
fieldPatch(-34,-34,20,10,0x7f9060,0);fieldPatch(-6,-37,18,9,0x87915c,0);fieldPatch(24,-36,22,10,0x7a8b59,0);
fieldPatch(-22,42,26,12,0xb5aa7e,2);fieldPatch(8,44,22,11,0xb2b476,0);fieldPatch(36,43,22,11,0xaea276,2);
const hedges=[];for(const [x,z,w]of [[-24,25.8,22],[20,26.2,20],[42,25.4,18],[-34,-28.8,20],[24,-30.8,22],[-2,37,17],[16,36,14],[-22,35.6,26],[8,38.2,22],[36,37.2,22],[-22,48.2,26],[8,49.6,22],[36,48.6,22]]){hedges.push({x,z,w,r:0,y:groundY(x,z)});}
K.hedge(root,hedges);

const townCamClear=(x,z)=>!nearSeg(x,z,44,12,26,-13,13)&&!nearSeg(x,z,27,28,22,-13,12);
const nearTrees=[{x:-48,z:-8,s:1.15},{x:-42,z:2,s:1.0},{x:54,z:4,s:1.1},{x:38,z:-4,s:.95},{x:-34,z:19,s:1.0},{x:30,z:22,s:1.05},{x:-14,z:-21,s:.9},{x:34,z:-25,s:1.0},{x:11,z:12,s:.95},{x:14.5,z:13,s:.8}].filter(p=>townCamClear(p.x,p.z));
for(const p of nearTrees){p.y=groundY(p.x,p.z);K.treeField(root,[p],{shadow:true,scale:1.1});}
function hillQ(x,z){return 1-Math.pow((x+44)/34,2)-Math.pow((z+38)/27,2);}
function hillY(x,z){const q=hillQ(x,z);return q>.02?-.4+16*Math.sqrt(q):groundY(x,z);}
const farPts=[];for(let i=0;i<80;i++){const x=-86+rnd()*172;const z=-28-rnd()*26;farPts.push({x,z,y:groundY(x,z),s:.7+rnd()*.8});}
for(let i=0;i<44;i++){const x=-88+rnd()*60;const z=20+rnd()*18;if(x>-38&&x<-2&&z>15)continue;farPts.push({x,z,y:groundY(x,z),s:.7+rnd()*.7});}
for(let i=0;i<24;i++){const x=48+rnd()*46;const z=-14+rnd()*34;if(nearSeg(x,z,44,12,26,-13,13)||nearSeg(x,z,27,28,22,-13,12))continue;farPts.push({x,z,y:groundY(x,z),s:.7+rnd()*.8});}
K.treeField(root,farPts,{scale:1.6,shadow:false});
const pines=[];for(let i=0;i<36;i++){const x=-74+rnd()*30,z=-34-rnd()*18;pines.push({x,z,y:hillY(x,z),s:.8+rnd()*.7});}
for(let i=0;i<70;i++){const x=-44+(rnd()*2-1)*27,z=-38+(rnd()*2-1)*21;if(hillQ(x,z)<.24)continue;const y=hillY(x,z);if(y>4.5&&y<15.2)pines.push({x,z,y:y-.2,s:.6+rnd()*.6});}
K.treeField(root,pines,{type:'pine',scale:1.5,shadow:false,colors:[0x3d4c35,0x44543a,0x35452f]});
const hillOaks=[];for(let i=0;i<44;i++){const x=-44+(rnd()*2-1)*29,z=-38+(rnd()*2-1)*23;if(hillQ(x,z)<.3)continue;const y=hillY(x,z);if(y>1.5&&y<8)hillOaks.push({x,z,y:y-.25,s:.7+rnd()*.8});}
K.treeField(root,hillOaks,{scale:1.25,shadow:false,colors:[0x55663c,0x4d5f38,0x607043]});
const rocks=[];for(let i=0;i<70;i++){const t=rnd();rocks.push({x:-90+rnd()*180,z:t<.5?8+rnd()*11:-24-rnd()*20,s:.3+rnd()*.9});}
{const g=new T.DodecahedronGeometry(1,0);const im=new T.InstancedMesh(g,M.stone,rocks.length);const d=new T.Object3D();rocks.forEach((r,i)=>{d.position.set(r.x,groundY(r.x,r.z)+.1,r.z);d.scale.set(r.s,r.s*.6,r.s);d.rotation.set(rnd()*3,rnd()*3,rnd()*3);d.updateMatrix();im.setMatrixAt(i,d.matrix);});im.castShadow=false;im.receiveShadow=true;root.add(im);}
{const g=new T.DodecahedronGeometry(1,0);const im=new T.InstancedMesh(g,M.brickDark,44);const d=new T.Object3D();let n=0;for(let i=0;i<200&&n<44;i++){const x=-44+(rnd()*2-1)*30,z=-38+(rnd()*2-1)*24;const q=hillQ(x,z);if(q<.42)continue;const y=hillY(x,z);const s=.5+rnd()*1.3;d.position.set(x,y-s*.62,z);d.scale.set(s,s*.62,s);d.rotation.set(rnd()*3,rnd()*3,rnd()*3);d.updateMatrix();im.setMatrixAt(n++,d.matrix);}im.count=n;im.castShadow=true;im.receiveShadow=true;root.add(im);}

function stoneBridge(x,z,span,width){
 const g=K.group(root,x,0,z);
 for(const sx of [-1,1])K.box(g,sx*span*.34,.55,0,span*.34,1.1,width,M.stone);
 const arch=new T.TorusGeometry(span*.36,span*.06,8,32,Math.PI);const a=new T.Mesh(arch,M.stone);a.position.set(0,.55,0);a.rotation.z=0;g.add(a);
 K.box(g,0,1.18,0,span,width,.22,M.stone);
 for(const sz of [-1,1]){K.box(g,0,1.55,sz*(width/2-.12),span,.5,.24,M.stone);for(let i=-2;i<=2;i++)K.box(g,i*span/5,1.42,sz*(width/2-.12),.24,.9,.5,M.stone);}
 K.box(g,0,1.3,0,span+.6,width-.6,.08,new T.MeshStandardMaterial({color:0x7d7768,roughness:1}));
 return g;
}
const br=stoneBridge(34.5,13.5,13,4.2);br.rotation.y=Math.PI/2;

/* ---------- riverbank reeds ---------- */
function nearSeg(x,z,ax,az,bx,bz,maxD){const dx=bx-ax,dz=bz-az;const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));return Math.hypot(x-(ax+dx*t),z-(az+dz*t))<maxD;}
const clearView=(x,z)=>!nearSeg(x,z,31,26,15,2,5.5)&&!nearSeg(x,z,-15,37,-21,14,8);
{const reeds=[],bushes=[];
 for(let i=0;i<110;i++){const t=i/109;const p=riverCurveSample(t);const tan=riverCurveSampleTangent(t);const nx=-tan.z,nz=tan.x;
  for(const side of [-1,1]){const off=3.2+rnd()*1.5;const rx=p.x+nx*side*off,rz=p.z+nz*side*off;if(Math.hypot(rx+20,rz-14.5)>9&&clearView(rx,rz))reeds.push({x:rx,z:rz,s:.7+rnd()*.8});if(rnd()<.5){const bx=p.x+nx*side*(4.2+rnd()*1.6),bz=p.z+nz*side*(4.2+rnd()*1.6);if(Math.hypot(bx+20,bz-14.5)>12&&clearView(bx,bz))bushes.push({x:bx,z:bz,s:.5+rnd()*.7});}}}
 const rg=new T.ConeGeometry(.09,1.6,4);const rim=new T.InstancedMesh(rg,new T.MeshStandardMaterial({color:0x6f7c49,roughness:1}),reeds.length);const dm=new T.Object3D();
 reeds.forEach((r,i)=>{const y=groundY(r.x,r.z);dm.position.set(r.x,y+.7,r.z);dm.scale.set(r.s,r.s*(.8+rnd()*.5),r.s);dm.rotation.set((rnd()-.5)*.25,rnd()*3,(rnd()-.5)*.25);dm.updateMatrix();rim.setMatrixAt(i,dm.matrix);});rim.castShadow=false;root.add(rim);
 const bg=new T.IcosahedronGeometry(1,1);const bim=new T.InstancedMesh(bg,new T.MeshStandardMaterial({color:0x4d5f38,roughness:1,flatShading:true}),bushes.length);
 bushes.forEach((b,i)=>{const y=groundY(b.x,b.z);dm.position.set(b.x,y+.3,b.z);dm.scale.set(b.s*1.1,b.s*.7,b.s);dm.rotation.set(0,rnd()*3,0);dm.updateMatrix();bim.setMatrixAt(i,dm.matrix);});bim.castShadow=false;root.add(bim);}
function riverCurveSample(u){const i=Math.floor((u%1)*(riverPts.length-1)),f=(u%1)*(riverPts.length-1)-i;const a=riverPts[Math.min(i,riverPts.length-1)],b=riverPts[Math.min(i+1,riverPts.length-1)];return V(a.x+(b.x-a.x)*f,0,a.y+(b.y-a.y)*f);}
function riverCurveSampleTangent(u){const e=.002,p1=riverCurveSample(Math.max(0,u-e)),p2=riverCurveSample(Math.min(1,u+e));return p2.sub(p1).normalize();}

/* ---------- smoke + haze ---------- */
const plume=K.smoke(1100);
K.hazeSprite(root,-2,15,2,62,16,.055,0xbdb3a0);K.hazeSprite(root,24,13,-12,52,14,.05,0xb8ae9c);K.hazeSprite(root,8,9.5,13,42,10,.04,0xb4ab99);

/* ---------- coal mine ---------- */
const mine=K.group(root,-31,0,-13);mine.name='coal-mine';
{
 const g=mine;
 const collar=K.box(g,0,.12,0,3.6,.24,3.6,M.stone);K.box(g,0,.3,0,1.6,.2,1.6,M.black);
 for(const sx of [-2.5,2.5])for(const sz of [-1.8,1.8])K.beam(g,[sx,.2,sz],[0,9.4,0],.14,M.wood);
 for(const y of [2.6,5,7.4]){K.beam(g,[-2.1,y,-1.55],[2.1,y+ .5,1.55],.06,M.wood);K.beam(g,[2.1,y,-1.55],[-2.1,y+.5,1.55],.06,M.wood);}
 const head=K.group(g,0,9.7,0);K.torus(head,0,0,0,2.1,.1,M.iron,'z');for(let i=0;i<10;i++){const a=i/10*TAU;K.beam(head,[0,0,0],[Math.cos(a)*1.95,Math.sin(a)*1.95,0],.055,M.iron);}K.cyl(head,0,0,.05,.34,.26,M.ironDark,.34,12,[Math.PI/2,0,0]);head.name='headframe-wheel';
 K.box(g,0,9.9,0,2.7,.35,.5,M.wood);
 const cage=K.group(g,0,1.2,0);K.box(cage,0,0,0,1.1,.7,1.1,M.iron);K.box(cage,0,.55,0,1.3,.12,1.3,M.iron);cage.name='mine-cage';
 const cable=K.cyl(g,0,1,0,.025,1,M.ironDark,.025,5);cable.name='mine-cable';
 const hut=K.group(g,-4.6,0,2.4);K.box(hut,0,1.8,0,4.6,3.6,3.8,M.brickDark);K.plane(hut,4.6,3.6,M.brickDark,[0,1.8,1.91]);K.gableRoof(hut,4.8,4.0,1.1,'x');K.door(hut,1,0,1.92,1.0,2.0);const hutWin=K.windowBatch(hut);hutWin.add({x:-1.2,y:2.3,z:1.93,w:.8,h:.9});hutWin.finish();
 for(let i=0;i<3;i++){const cp=K.group(g,-4.5+i*1.7,0,5.6);const cone=new T.Mesh(new T.ConeGeometry(1.35,1.25,12),M.coal);cone.position.y=.62;cone.castShadow=true;cone.receiveShadow=true;cp.add(cone);K.box(cp,0,.08,1.15,2.4,.14,.5,M.wood);}
 const heapG=K.group(g,-8.6,0,5.6);const heap=new T.Mesh(new T.ConeGeometry(4.6,3.4,18),M.coal);heap.position.y=1.7;heap.castShadow=true;heap.receiveShadow=true;heapG.add(heap);K.cyl(heapG,0,.2,0,4.8,.4,M.coal,4.8,18);
 for(let i=0;i<5;i++){const a=i/5*TAU;K.beam(heapG,[Math.cos(a)*4.2,.2,Math.sin(a)*4.2],[0,3.3,0],.07,M.wood);}
 const trestle=K.group(g,-5.2,0,4.0);for(let i=0;i<4;i++){K.beam(trestle,[-2+i*1.4,0,0],[-2+i*1.4,3.6,0],.09,M.wood);}K.beam(trestle,[-2.4,3.6,0],[2.4,4.4,0],.08,M.wood);K.box(trestle,0,4.4,0,5,.2,1.4,M.wood);
 for(let i=0;i<3;i++){const w=K.group(g,2.2+i*2.1,0,3.2+i*.4);K.box(w,0,.75,0,2.3,.25,1.5,M.wood);K.box(w,0,1.0,0,2.2,.5,1.4,M.wood);K.cyl(w,0,1.25,0,1.0,.3,M.coal,1.0,10);for(const sx of [-.8,.8])for(const sz of [-.55,.55])K.cyl(w,sx,.4,sz,.38,.16,M.ironDark,.38,10,[Math.PI/2,0,0]);}
 const tram=K.group(g,0,0,0);tram.name='mine-tram';
 for(let i=0;i<16;i++)K.box(tram,.9,.04,1.2+i*.42,1.3,.08,.18,M.wood);
 for(const sx of [-.35,.35])K.beam(tram,[sx,.12,.8],[sx,.12,7.6],.035,M.ironDark);
 const cart=K.group(g,.9,0,1.4);cart.name='mine-cart';K.box(cart,0,.65,0,1.7,.2,1.2,M.wood);K.box(cart,0,.95,0,1.6,.5,1.1,M.wood);K.cyl(cart,0,1.18,0,.8,.24,M.coal,.8,10);for(const sx of [-.55,.55])for(const sz of [-.4,.4])K.cyl(cart,sx,.38,sz,.32,.14,M.ironDark,.32,10,[Math.PI/2,0,0]);
 for(let i=0;i<3;i++){const cot=K.group(g,6.5+i*4.2,0,-2.6);K.box(cot,0,1.35,0,3.6,2.7,3.4,M.stone);K.plane(cot,3.6,2.7,M.stone,[0,1.35,1.71]);K.gableRoof(cot,3.9,3.6,.95,'x');K.door(cot,0,0,1.72,.9,1.9);K.windowBatch(cot).add({x:1.0,y:1.5,z:1.73,w:.7,h:.8});K.chimney(cot,1.2,1.7,.6,2.0,.22,M.brickDark,1);}
 K.person(g,2.6,2.2,{yaw:-.7,coat:M.coat});K.person(g,-2.2,1.0,{yaw:2.2,coat:M.coatBlue,apron:false});K.person(g,5.4,5.1,{yaw:.6,coat:M.coat});
 /* drift portal into the hill */
 const portal=K.group(root,-37,0,-17);portal.name='mine-portal';
 K.box(portal,0,1.9,-1.5,4.6,3.8,.6,M.stone);K.box(portal,0,1.8,-1.2,2.4,3.2,.4,M.black);
 K.torus(portal,0,3.4,-1.15,1.9,.28,M.stone,'z',Math.PI);
 for(const sx of [-1.5,1.5])K.beam(portal,[sx,.1,-1.1],[sx,3.2,-1.1],.14,M.wood);
 K.box(portal,0,3.6,-1.1,4.6,.4,.5,M.wood);K.box(portal,0,4.0,-1.1,5.2,.3,.9,M.wood);
 for(let i=0;i<10;i++)K.box(portal,-2.6+i*.55,.04,-.9,1.5,.1,.14,M.wood);
 for(const sx of [-.55,.55])K.beam(portal,[sx,.12,-.3],[sx,.12,6.8],.045,M.ironDark);
 const pcart=K.group(portal,.55,0,3.8);K.box(pcart,0,.65,0,1.7,.2,1.2,M.wood);K.box(pcart,0,.95,0,1.6,.5,1.1,M.wood);K.cyl(pcart,0,1.2,0,.8,.26,M.coal,.8,10);
 const newc=K.group(root,-24,0,-10.6);newc.name='newcomen-engine';
 K.box(newc,0,2.0,0,5.0,4.0,4.6,M.stone);K.gableRoof(newc,5.2,4.8,1.5,'x');K.box(newc,0,.2,2.35,3.2,2.8,.15,M.stone);K.box(newc,0,2.3,2.36,2.0,1.8,.12,M.black);K.door(newc,1.5,0,2.37,.9,1.9);
 K.chimney(newc,-1.9,4.2,-1.5,2.2,.36,M.brickDark,1);
 for(const sx of [-1.15,1.15]){K.beam(newc,[sx,5.1,-.7],[sx,6.5,0],.1,M.wood);K.beam(newc,[sx,5.1,.7],[sx,6.5,0],.1,M.wood);}
 const fb=K.group(newc,0,6.5,0);fb.name='newcomen-beam';K.box(fb,0,0,0,7.4,.34,.36,M.wood);K.cyl(fb,0,0,0,.32,.5,M.ironDark,.32,10,[Math.PI/2,0,0]);K.ringY(fb,1.8,0,0,.36,.05,M.iron);K.ringY(fb,-1.8,0,0,.36,.05,M.iron);
 K.beam(newc,[0,6.5,-.2],[0,6.5,.2],.06,M.iron);
 K.cyl(newc,-2.9,1.4,0,.55,2.2,M.iron,.55,14);K.cyl(newc,-2.9,2.62,0,.66,.18,M.ironDark,.66,14);K.cyl(newc,-2.9,.28,0,.7,.24,M.stone,.7,14);
 K.cyl(newc,0,4.5,0,.42,.16,M.iron,.42,12,[Math.PI/2,0,0]);
 plume.addEmitter({pos:V(-25.9,6.6,-12.1),rate:1.6,life:8,rise:1.2,spread:.4,size0:1.2,size1:4.4,alpha:.3,color:[.42,.4,.36]});
}

/* ---------- Watt beam engine ---------- */
const watt=K.group(root,-16,0,-8);watt.name='watt-engine';
let beamMesh,conRod,flywheel,pistonRod,crosshead,pistonDisc,linkRod,governor,ballL,ballR,governorArmL,governorArmR,cable2;
{
 const g=watt;
 const H=7.4,W=10,D=7;
 const wall=(x0,x1,y0,y1,z,mat=M.brickDark)=>K.plane(g,x1-x0,y1-y0,mat,[(x0+x1)/2,(y0+y1)/2,z]);
 wall(-5,-2.9,0,H,D/2);wall(1.5,5,0,H,D/2);wall(-2.9,1.5,6.1,H,D/2);
 wall(-5,5,0,H,-D/2);
 K.plane(g,D,H,M.brickDark,[-5,H/2,0],[0,-Math.PI/2,0]);
 for(const z of [-2.6,2.6]){K.plane(g,.5,H,M.brickDark,[5-.25,H/2,z],[0,Math.PI/2,0]);}
 K.box(g,0,H,D/2+ .02,10,.12,.1,M.stone);K.box(g,0,.15,D/2+.02,10.2,.3,.5,M.stone);
 K.box(g,-.7,6.12,D/2+.04,4.6,.34,.28,M.stone);K.box(g,-.7,6.5,D/2+.04,2.4,.44,.24,M.stone);
 K.gableRoof(g,W+.8,D+.8,2.2,'x');
 const winFront=K.windowBatch(g);
 for(const x of [-4.0,3.9])for(const y of [2.4,4.6])winFront.add({x,y,z:D/2+.02,w:.9,h:1.5});
 winFront.finish();
 const sideWin=K.windowBatch(g);for(const z of [-1.8,1.2])for(const y of [2.2,4.4,6.0])sideWin.add({x:-5.01,y,z,w:.8,h:1.3,yaw:-Math.PI/2});
 sideWin.finish();
 K.door(g,4.1,0,D/2+.01,1.0,2.1);
 /* floor and interior */
 K.plane(g,W-1,D-1,new T.MeshStandardMaterial({color:0x756b58,roughness:.95}),[0,.03,0],[-Math.PI/2,0,0]);
 for(const x of [-2.5,0,2.5])for(let z=-2.6;z<=2.6;z+=1.3)K.box(g,x,.012,z,.03,.02,1.1,M.ironDark);
 const warm=new T.PointLight(0xffb060,18,16,2);warm.position.set(-1,3.2,1);g.add(warm);
 K.box(g,0,.06,0,9.4,.12,6.4,M.stone);
 /* cylinder + condenser */
 K.cyl(g,-3.4,2.3,0,.72,2.9,M.iron,.72,20);K.cyl(g,-3.4,3.79,0,.86,.18,M.ironDark,.86,20);K.cyl(g,-3.4,.82,0,.9,.2,M.ironDark,.9,20);
 for(const y of [1.35,2.3,3.25])K.ringY(g,-3.4,y,0,.77,.06,M.brass);
 K.plane(g,.5,2.1,M.glass,[-3.4,2.35,.73]);
 pistonDisc=K.cyl(g,-3.4,2.3,.52,.6,.1,M.brass,.6,16,[Math.PI/2,0,0]);pistonDisc.name='piston-disc';
 K.cyl(g,-1.2,1.15,1.9,.52,1.7,M.ironDark,.52,14);K.cyl(g,-1.2,2.02,1.9,.62,.12,M.brass,.62,14);K.cyl(g,-2.17,2.0,1.32,.16,1.4,M.copper,.16,8,[0,0,Math.PI/2]);
 /* boiler house to the west */
 const bh=K.group(g,-8.3,0,-1.6);K.box(bh,0,1.5,0,5.4,3.0,4.2,M.brick);K.gableRoof(bh,5.6,4.4,1.2,'x');K.plane(bh,4.8,2.4,M.brick,[0,1.4,2.11]);K.cyl(bh,0,1.4,0,1.12,4.2,M.iron,.12,18,[0,0,Math.PI/2]);K.box(bh,0,.5,0,5,.9,3.4,M.stone);K.box(bh,0,.7,2.12,1.2,1.1,.2,M.ironDark);K.plane(bh,.8,.7,new T.MeshBasicMaterial({color:0xff8a32,toneMapped:false}),[0,.75,2.24]);
 K.chimney(bh,-1.4,3.0,-1.1,8.5,.7,M.brickDark,2);
 K.plane(g,5.4,3.0,M.brick,[-8.3,1.5,-3.71],[0,Math.PI,0]);
 /* flywheel in an open lean-to east */
 const pit=K.group(g,6.2,0,.6);
 K.cyl(pit,0,.45,0,2.5,.25,M.stone,2.5,24);K.cyl(pit,0,.26,0,2.05,.15,M.black,2.05,24);
 for(const sx of [-2.6,2.6])for(const sz of [-2.4,2.4])K.beam(pit,[sx,0,sz],[sx,4.3,sz],.1,M.wood);
 const pitRoof=K.group(pit,0,4.3,0);K.gableRoof(pitRoof,5.6,5.2,1.4,'x');
 flywheel=K.group(pit,0,2.0,0);flywheel.name='flywheel';
 K.torus(flywheel,0,0,0,2.0,.14,M.iron,'z');K.torus(flywheel,0,0,0,1.72,.055,M.ironDark,'z');
 for(let i=0;i<8;i++){const a=i/8*TAU;K.beam(flywheel,[Math.cos(a)*.22,Math.sin(a)*.22,0],[Math.cos(a)*1.95,Math.sin(a)*1.95,0],.07,M.ironDark);}
 K.cyl(flywheel,0,0,0,.36,.2,M.ironDark,.36,16,[Math.PI/2,0,0]);K.cyl(flywheel,.55,0,.13,.11,.16,M.brass,.11,10,[Math.PI/2,0,0]);
 K.box(pit,.55,0,0,.2,.2,.24,M.brass);
 const frame=K.group(g,0,0,0);
 K.box(frame,0,4.9,0,.5,.5,1.2,M.ironDark);
 beamMesh=K.group(g,.2,5.0,0);beamMesh.name='engine-beam';
 K.box(beamMesh,0,0,0,7.2,.5,.34,M.iron);K.box(beamMesh,-3.55,.02,0,.4,.66,.42,M.ironDark);K.box(beamMesh,3.55,.02,0,.4,.66,.42,M.ironDark);
 for(const x of [-2.4,-.9,.9,2.4])K.box(beamMesh,x,.02,0,.18,.62,.38,M.ironDark);
 K.cyl(beamMesh,0,0,0,.42,.6,M.brass,.42,14,[Math.PI/2,0,0]);
 conRod=K.cyl(g,0,0,0,.13,1,M.ironDark,.13,8);conRod.name='connecting-rod';
 crosshead=K.box(g,-3.4,4.6,0,.78,.5,.7,M.ironDark);crosshead.name='crosshead';
 for(const sx of [-.55,.55])K.beam(g,[-3.4+sx,3.9,-.4],[-3.4+sx,5.7,-.4],.045,M.iron);
 pistonRod=K.cyl(g,-3.4,3.4,0,.085,1,M.brass,.085,8);pistonRod.name='piston-rod';
 linkRod=K.cyl(g,0,0,0,.07,1,M.iron,.07,6);linkRod.name='parallel-link';
 const govBase=K.group(g,2.4,4.6,1.4);K.cyl(govBase,0,0,0,.16,.8,M.ironDark,.12,10,[Math.PI/2,0,0]);K.cyl(govBase,0,.6,0,.09,1.6,M.brass,.06,8);
 governor=K.group(g,2.4,5.35,1.4);governor.name='governor';
 K.cyl(governor,0,.1,0,.16,.18,M.brass,.16,10);K.cyl(governor,0,.55,0,.05,.9,M.brass,.035,8);
 governorArmL=K.group(governor,0,.95,0);governorArmR=K.group(governor,0,.95,0);
 K.beam(governorArmL,[0,0,0],[.6,-.42,0],.03,M.brass);ballL=K.sphere(governorArmL,.6,-.42,0,.14,M.brass);
 K.beam(governorArmR,[0,0,0],[-.6,-.42,0],.03,M.brass);ballR=K.sphere(governorArmR,-.6,-.42,0,.14,M.brass);
 K.cyl(governor,0,1.02,0,.07,.1,M.ironDark,.07,8);
 K.beam(g,[2.35,4.72,1.4],[6.2,2.2,1.3],.035,M.rope);
 K.beam(g,[2.45,4.72,1.4],[6.2,2.7,1.3],.035,M.rope);
 K.cyl(g,-3.4,4.0,0,.02,.1,M.ironDark,.02,5);
 /* bricks courses and dressings */
 for(const y of [3.8,6.5])K.box(g,0,y,D/2+.03,10.2,.12,.16,M.stone);
 for(const x of [-4.85,4.85])K.box(g,x,H/2,D/2+.03,.3,H,.18,M.stone);
 K.person(g,-4.4,1.4,{yaw:.3,coat:M.coatBlue,apron:false});
 plume.addEmitter({pos:V(-25.7,11.7,-9.7),rate:3.1,life:10,rise:1.5,spread:.6,size0:2.2,size1:8,alpha:.4,color:[.36,.35,.32]});
 plume.addEmitter({pos:V(-19.4,4.1,-7.6),rate:1.4,life:2.6,rise:1.6,spread:.35,size0:.7,size1:2.4,alpha:.34,color:[.88,.9,.9]});
}

/* ---------- textile mill ---------- */
const mill=K.group(root,0,0,-8);mill.name='textile-mill';
let waterWheel;
const looms=[];
{
 const g=mill;const W=18,D=9,H=13;
 const wall=(x0,x1,y0,y1,z,mat=M.brickDark)=>K.plane(g,x1-x0,y1-y0,mat,[(x0+x1)/2,(y0+y1)/2,z]);
 wall(-9,-5.1,0,H,D/2);wall(0.1,9,0,H,D/2);wall(-5.1,.1,3.8,H,D/2);
 wall(-9,9,0,H,-D/2);
 K.plane(g,D,H,M.brickDark,[-9,H/2,0],[0,-Math.PI/2,0]);K.plane(g,D,H,M.brickDark,[9,H/2,0],[0,Math.PI/2,0]);
 K.box(g,0,H+.05,D/2,18.4,.35,.5,M.stone);K.box(g,0,.18,D/2+.05,18.4,.36,.4,M.stone);
 for(const y of [3.15,6.35,9.55,12.0])K.box(g,0,y,D/2+.03,18.2,.16,.16,M.stone);
 for(let i=0;i<8;i++){const x=-7.6+i*2.17;if(x>-5.2&&x<.2)continue;for(let r=0;r<4;r++){const y=2.35+r*3.2+ .9;if(r===0&&x>-5.2&&x<.2)continue;}}
 const wins=K.windowBatch(g);
 for(let i=0;i<8;i++){const x=-7.6+i*2.17;for(let r=0;r<4;r++){const y=2.3+r*3.2;if(r===0&&x>-5.2&&x<.2)continue;wins.add({x,y,z:D/2+.02,w:1.12,h:1.95});}}
 wins.finish();
 for(let i=0;i<4;i++){const z=-3.1+i*2.1;for(const s of [-1,1]){const wb=K.windowBatch(g);for(let r=0;r<4;r++)wb.add({x:s*9.01,y:2.3+r*3.2,z,w:1.0,h:1.8,yaw:s>0?Math.PI/2:-Math.PI/2});wb.finish();}}
 for(let i=0;i<7;i++)K.box(g,-8.3+i*2.7,H/2,D/2+.1,.3,H,.2,M.brickDark);
 K.gableRoof(g,W+.6,D+.6,1.9,'x');
 const lantern=K.group(g,0,H+1.5,0);K.box(lantern,0,.6,0,2.6,1.2,2.6,M.brickDark);K.gableRoof(lantern,2.8,2.8,.6,'x');for(const sx of [-1.31,1.31])K.box(lantern,sx,.6,0,.08,1.0,2.4,M.ironDark);
 const cup=K.group(g,6.2,H+1.2,0);K.box(cup,0,.7,0,1.4,1.4,1.4,M.cream);K.gableRoof(cup,1.8,1.8,.45,'x');K.sphere(cup,0,1.5,0,.12,M.brass);K.cyl(cup,0,1.25,0,.06,.5,M.ironDark,.06,6);
 K.chimney(g,7.0,0,-9.5,27,1.5,M.brickDark,3);
 const bay=K.group(g,-2.5,0,D/2);
 K.box(bay,0,.14,0,5.4,.28,4.2,M.wood);K.plane(bay,5.2,3.8,M.whitewash,[0,1.9,-2.0]);
 K.box(bay,0,.5,-1.94,5.2,.9,.08,M.wood);
 for(const sx of [-2.3,-.8,.75,2.25])K.box(bay,sx,2.4,-1.93,.08,2.6,.05,M.wood);
 for(const sx of [-1.55,1.55]){K.box(bay,sx,2.52,-1.95,1.15,1.35,.07,M.wood);K.plane(bay,.95,1.15,M.glass,[sx,2.52,-1.9]);}
 K.box(bay,0,3.05,-1.88,1.9,.16,.5,M.wood);
 for(let i=0;i<5;i++)K.cyl(bay,-.72+i*.36,3.16,-1.84,.085,.18,M.cream,.085,8);
 K.box(bay,1.9,1.85,-1.9,.7,.9,.22,M.wood);
 const bayLight=new T.PointLight(0xffc37a,3.2,7,2);bayLight.position.set(0,2.7,-.4);bay.add(bayLight);
 for(const sx of [-2.6,2.6])K.box(bay,sx,1.9,-.2,.28,3.8,4.0,M.brickDark);
 for(const sx of [-2.2,2.2])K.cyl(bay,sx,1.6,-.9,.09,3.2,M.ironDark,.09,8);
 const shaft=K.cyl(bay,0,3.2,-1.35,.08,4.8,M.ironDark,.08,8,[0,0,Math.PI/2]);shaft.name='line-shaft';
 K.torus(bay,-2.28,3.2,-1.35,.46,.06,M.wood,'z');for(let i=0;i<6;i++){const a=i/6*TAU;K.beam(bay,[-2.28,3.2,-1.35],[-2.28+Math.cos(a)*.42,3.2+Math.sin(a)*.42,-1.35],.035,M.wood);}
 for(let i=0;i<3;i++){const x=-1.7+i*1.7;const lg=K.group(bay,x,0,-.5);lg.scale.setScalar(1.22);lg.name='power-loom-'+(i+1);
  for(const sx of [-.72,.72])for(const sz of [-.85,.85])K.beam(lg,[sx,.2,sz],[sx,1.7,sz],.05,M.wood);
  K.box(lg,0,1.72,0,1.6,.12,.24,M.wood);K.cyl(lg,.35,1.2,-.8,.09,1.3,M.wood,.09,8,[0,0,Math.PI/2]);K.cyl(lg,.35,.72,.78,.11,1.25,M.cream,.11,10,[0,0,Math.PI/2]);
  const hed1=K.box(lg,.35,1.15,.12,.72,.5,.06,M.wood),hed2=K.box(lg,.35,1.15,.28,.72,.5,.06,M.wood);
  const beater=K.box(lg,.35,1.16,.5,1.2,.08,.1,M.wood);
  const shuttle=K.box(lg,-.2,1.02,.44,.28,.12,.12,M.wood);
  const threads=new T.BufferGeometry();const tp=[];for(let t=0;t<14;t++){const y=1.0+t*.012;tp.push(-.3,y,-.75,.85,y,.6);}threads.setAttribute('position',new T.Float32BufferAttribute(tp,3));const line=new T.LineSegments(threads,new T.LineBasicMaterial({color:0xe4dcc4,transparent:true,opacity:.65}));lg.add(line);
  for(const sx of [-.72,.72])K.box(lg,sx,1.9,0,.1,.55,.1,M.ironDark);
  K.beam(bay,[x,3.12,-1.3],[x,2.22,-.4],.022,M.ironDark);
  looms.push({group:lg,hed1,hed2,beater,shuttle,phase:i*2.1});
  K.person(bay,x+.8,.42,{yaw:Math.PI-.35,coat:i===1?M.coatBlue:M.coat,apron:i!==2,scale:.92,y:.3});
 }
 K.windowBatch(bay).finish();
 K.box(bay,0,3.72,2.15,5.4,.22,.34,M.wood);
 {const sack=new T.Mesh(new T.SphereGeometry(1,12,10),M.canvas);sack.scale.set(.5,.62,.42);sack.position.set(-2.15,.95,-1.45);bay.add(sack);
  const sack2=new T.Mesh(new T.SphereGeometry(1,12,10),M.canvas);sack2.scale.set(.42,.52,.5);sack2.position.set(-1.6,.85,-1.7);bay.add(sack2);}
 K.person(g,1.6,.2,{yaw:-1.2,coat:M.coatBlue});
 K.person(g,-4.6,1.0,{yaw:.9,coat:M.coat});
 const yard=K.group(g,4.5,0,6.4);
 K.box(yard,0,.36,0,7.6,.6,4.2,M.stone);
 const pond=new T.Mesh(new T.PlaneGeometry(6.9,3.5,1,1),waterMat);pond.rotation.x=-Math.PI/2;pond.position.set(0,.44,0);yard.add(pond);
 for(const sz of [-1,1])K.box(yard,0,.55,sz*2.0,7.4,.5,.22,M.stone);
 for(const sx of [-3.7,3.7])K.box(yard,sx,.55,0,.22,.5,4.2,M.stone);
 K.cyl(yard,-3.6,.8,-2.5,.28,1.2,M.wood,.28,8);
 waterWheel=K.group(yard,0,2.2,.3);waterWheel.name='water-wheel';
 K.torus(waterWheel,0,0,0,2.15,.12,M.wood,'z');K.torus(waterWheel,0,0,0,1.85,.06,M.ironDark,'z');
 for(let i=0;i<12;i++){const a=i/12*TAU;K.beam(waterWheel,[Math.cos(a)*.3,Math.sin(a)*.3,0],[Math.cos(a)*2.1,Math.sin(a)*2.1,0],.055,M.wood);K.box(waterWheel,Math.cos(a)*2.2,Math.sin(a)*2.2,0,.5,.08,1.1,M.wood);}
 K.cyl(waterWheel,0,0,0,.28,.6,M.ironDark,.28,12,[Math.PI/2,0,0]);
 const wh=K.group(yard,0,0,0);for(const sx of [-2.7,2.7])for(const sz of [-1.7,1.7])K.beam(wh,[sx,0,sz],[sx,4.6,sz],.12,M.wood);const whRoof=K.group(wh,0,4.6,0);K.gableRoof(whRoof,6.2,4.4,1.1,'x');K.box(wh,0,4.45,0,6,.2,4,M.wood);
 K.box(yard,-3.6,.5,1.8,1.1,.3,1.2,M.stone);K.box(yard,-3.6,1.0,1.8,.5,.8,1.0,M.wood);
 for(let i=0;i<3;i++){const b=K.group(g,-7.5+i*1.6,0,5.6);K.cyl(b,0,.6,0,.55,1.1,M.cream,.55,12,[0,0,Math.PI/2]);K.box(b,0,1.3,0,1.15,.12,.7,M.wood);}
 const gate=K.group(g,-6.2,0,6.8);for(const sx of [-1.6,1.6])K.box(gate,sx,1.2,0,.34,2.4,.34,M.stone);K.box(gate,0,2.1,0,3.6,.5,.2,M.wood);
}
/* cotton mill sign */
K.signPlaque(mill,'COTTON  MILL',-2.5,4.16,4.86,2.2,.6,{size:42});
const millSmokeE=plume.addEmitter({pos:V(7,27.5,-17.5),rate:4.8,life:12,rise:1.7,spread:.7,size0:3,size1:11,alpha:.52,color:[.27,.26,.24]});

/* ---------- town ---------- */
const town1=K.group(root,0,0,0);town1.name='town-tier-1';
const town2=K.group(root,0,0,0);town2.name='town-tier-2';
const town3=K.group(root,0,0,0);town3.name='town-tier-3';
const town4=K.group(root,0,0,0);town4.name='town-tier-4';
const churchG=K.group(root,0,0,0);churchG.name='church';

function triGable(parent,x,y,z,w,rise,yaw,mat){ const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-w/2,0,0,w/2,0,0,0,rise,0],3));g.setAttribute('uv',new T.Float32BufferAttribute([0,0,w/2.4,0,w/4.8,rise/1.6],2));g.computeVertexNormals();
 const m=new T.Mesh(g,mat);m.position.set(x,y,z);m.rotation.y=yaw;m.receiveShadow=true;parent.add(m);return m;
}
function terrace(parent,opts){
 const {x0,z,count=6,w=4.1,d=6.4,H=5.3,mat=M.brick,roof=M.slate,back=false,chimneys=true,doorCols=[M.paintGreen,M.paintRed,M.wood]}=opts;
 const totalW=count*w,g=K.group(parent,x0+totalW/2,0,z);g.name='terrace';
 K.plane(g,totalW,H,mat,[0,H/2,d/2]);
 K.plane(g,totalW,H,mat,[0,H/2,-d/2],[0,Math.PI,0]);
 K.plane(g,d,H,mat,[-totalW/2,H/2,0],[0,-Math.PI/2,0]);K.plane(g,d,H,mat,[totalW/2,H/2,0],[0,Math.PI/2,0]);
 K.box(g,0,.18,d/2+.02,totalW+.1,.36,.24,M.stone);
 triGable(g,-totalW/2,H,0,d,1.55,-Math.PI/2,mat);triGable(g,totalW/2,H,0,d,1.55,Math.PI/2,mat);
 K.gableRoof(g,totalW,d,1.55,'x',roof);
 const wins=K.windowBatch(g);
 for(let i=0;i<count;i++){const cx=-totalW/2+w*(i+.5);
  for(const dx of [-.78,.78])wins.add({x:cx+dx,y:H*.68,z:d/2+.02,w:.82,h:1.25});
  wins.add({x:cx-.85,y:H*.28,z:d/2+.02,w:.78,h:1.12});
  K.door(g,cx+.8,0,d/2+.02,.92,1.95,0,doorCols[i%doorCols.length]);
  if(!back)K.box(g,cx+.8,-.13,d/2+.42,1.3,.09,.7,M.stone);
  if(chimneys&&i%2===0){K.chimney(g,cx,H+1.25,-d*.18,1.6,.33,mat,2);}
 }
 wins.finish();
 if(back){for(let i=1;i<count;i+=2)K.box(g,-totalW/2+w*i,H*.5,0,.05,H*.9,d*.8,new T.MeshStandardMaterial({color:0x2d2b27,roughness:1}));}
 return g;
}
function cottage(parent,x,z,yaw=0,mat=M.stone){
 const g=K.group(parent,x,0,z);g.rotation.y=yaw;K.box(g,0,1.5,0,4.6,3.0,4.2,mat);K.plane(g,4.6,3.0,mat,[0,1.5,2.11]);K.gableRoof(g,5,4.4,1.2,'x',M.slate);K.door(g,0,0,2.12,.9,1.9);const wb=K.windowBatch(g);wb.add({x:1.25,y:1.6,z:2.13,w:.75,h:.95});wb.finish();K.chimney(g,1.3,2.1,.4,1.8,.24,mat,1);return g;
}
/* pre-existing hamlet + church */
cottage(churchG,13,-6.8,0,M.stone);cottage(churchG,18.5,-5.6,-.2,M.brickDark);cottage(churchG,36,-8.5,.3,M.stone);
{const c=K.group(churchG,26,0,-25);const stone=M.stone;
 K.box(c,0,4.0,0,7.2,8.0,7.2,stone);K.plane(c,7.2,8.0,stone,[0,4.0,3.61]);K.box(c,0,8.15,0,7.6,.35,7.6,stone);
 K.cyl(c,0,12.5,0,2.4,8.6,stone,2.0,8);K.cyl(c,0,16.9,0,2.05,.35,stone,2.05,8);
 const spire=new T.Mesh(new T.ConeGeometry(2.0,7.5,8),M.slate);spire.position.y=20.8;spire.castShadow=true;c.add(spire);
 K.cyl(c,0,24.65,0,.14,.5,M.ironDark,.14,6);K.box(c,0,25.0,0,.7,.18,.18,M.ironDark);K.box(c,0,25.15,0,.18,.5,.18,M.ironDark);
 K.clockFace(c,0,12.0,2.46,1.35);
 const nave=K.group(c,0,0,-7.8);K.box(nave,0,3.2,0,13,6.4,7,M.stone);K.plane(nave,13,6.4,M.stone,[0,3.2,3.51]);K.gableRoof(nave,13.4,7.4,2.2,'x',M.slate);
 for(let i=-2;i<=2;i++){const w=K.group(nave,i*2.2,0,3.52);K.plane(w,.75,2.0,M.glass,[0,2.6,0]);K.box(w,0,3.65,0,1.0,.14,.18,M.stone);}
 for(const sx of [-3.1,3.1])K.box(nave,sx,1.8,3.55,.5,3.6,.5,M.stone);
 K.cyl(c,0,3.0,3.62,1.3,.16,M.wood,1.3,12);K.box(c,0,2.3,3.62,2.4,.2,.8,M.wood);
 for(let i=0;i<16;i++){const a=K.rng(-1,1),b=K.rng(-1,1);K.box(c,-5+ (a*.5+.5)*10,.4,-9+(b*.5+.5)*5,.35,.7,.12,M.stone,[0,0,K.rng(-.2,.2)]);}
 K.person(c,1.8,-20,{yaw:2.7,coat:M.coat});
}
K.treeField(churchG,[{x:31,z:-27,s:1.3},{x:20,z:-28,s:1.1},{x:38,z:-24,s:1.05}],{shadow:true});

/* tier 1 */
terrace(town1,{x0:11.4,z:-10.6,count:6,w:4.05,d:6.3,H:5.25,mat:M.brick,roof:M.slate});
terrace(town1,{x0:12.4,z:-16.2,count:5,w:4.05,d:6.1,H:5.1,mat:M.brickDark,roof:M.slate,back:true});
town1.add(cottage(town1,22.6,-5.6,0,M.brickDark));

/* tier 2 */
terrace(town2,{x0:22.4,z:-8.2,count:6,w:4.0,d:6.2,H:5.4,mat:M.brick,roof:M.slate});
terrace(town2,{x0:22.8,z:-13.8,count:6,w:4.0,d:6.0,H:5.2,mat:M.brickDark,roof:M.slate,back:true});
terrace(town2,{x0:22.2,z:-19.4,count:5,w:4.05,d:5.9,H:5.0,mat:M.brick,roof:M.slate});
/* tier 3 */
terrace(town3,{x0:11.8,z:-22.0,count:5,w:4.0,d:5.8,H:4.9,mat:M.brickDark,roof:M.slate,back:true});
terrace(town3,{x0:33.2,z:-9.4,count:4,w:4.0,d:6.2,H:5.3,mat:M.brick,roof:M.slate});
terrace(town3,{x0:33.4,z:-15.0,count:4,w:4.0,d:5.9,H:5.1,mat:M.brickDark,roof:M.slate,back:true});
{const villa=K.group(town3,37.5,0,-22);K.box(villa,0,3.0,0,10,6,8,M.brick);K.plane(villa,10,6,M.brick,[0,3,4.01]);K.gableRoof(villa,10.6,8.6,2.1,'x',M.slate);
 const wb=K.windowBatch(villa);for(const x of [-3.4,0,3.4]){wb.add({x,y:4.3,z:4.03,w:1.2,h:1.6});wb.add({x,y:1.8,z:4.03,w:1.2,h:1.6});}wb.finish();K.door(villa,0,0,4.04,1.2,2.3,0,M.paintGreen);K.chimney(villa,3.8,6.9,-1,2.2,.35,M.brickDark,3);
 for(const sx of [-5.5,5.5])K.box(villa,sx,1.1,4.5,.4,2.2,8.6,M.stone);K.box(villa,0,1.0,8.8,11.4,.35,.35,M.stone);K.box(villa,0,1.5,8.8,.4,1.4,2.6,M.ironDark);
 K.treeField(villa,[{x:-3,z:6,s:1.0},{x:3.5,z:5.5,s:1.15}],{shadow:true});K.person(villa,2.6,6.6,{yaw:.4,coat:M.coatBlue,apron:false});
}
/* tier 4: crowded back-to-back courts */
function pickPersonCoat(){return [M.coat,M.coatBlue,M.coat][Math.floor(K.rnd()*3)];}
terrace(town4,{x0:11.6,z:-27.0,count:6,w:3.7,d:5.2,H:4.3,mat:M.brickDark,roof:M.slate,back:true,chimneys:false});
terrace(town4,{x0:33.0,z:-26.0,count:5,w:3.7,d:5.2,H:4.2,mat:M.brickDark,roof:M.slate,back:true,chimneys:false});
terrace(town4,{x0:44.0,z:-13.0,count:4,w:3.9,d:5.6,H:4.8,mat:M.brickDark,roof:M.slate,back:true});
for(let i=0;i<6;i++){const ash=K.group(town4,14+i*2.1,0,-25.2);K.cyl(ash,0,.35,0,.7,.7,M.coal,.55,9);}
for(const [x,z]of [[15,-12],[20,-12.6],[25,-12.2],[29,-18.5],[35,-20],[13,-21],[40,-17]]){K.person(town4,x,z,{yaw:K.rnd()*TAU,coat:pickPersonCoat()});}

/* street furniture and market */
const market=K.group(root,26,0,-5.4);
K.box(market,0,.05,0,9,.1,7,new T.MeshStandardMaterial({map:M.cobble.map,color:0xb0a690,roughness:1}));
K.box(market,0,.8,0,.5,1.6,.5,M.stone);K.box(market,0,1.8,0,1.2,.25,.25,M.stone);K.box(market,0,2.1,0,.16,.6,.16,M.ironDark);
for(const sx of [-2.6,2.6]){const st=K.group(market,sx,0,1.6);for(const px of [-1,1])for(const pz of [-1,1])K.beam(st,[px,0,pz],[px,2.2,pz],.07,M.wood);const can=new T.Mesh(new T.PlaneGeometry(2.6,2.2),M.canvas);can.rotation.x=-Math.PI/2;can.position.y=2.15;can.castShadow=true;st.add(can);for(let i=0;i<9;i++)K.box(st,-1+i*.25,.7,0,.2,.3,.4,i%2?M.wood:M.cream);}
const well=K.group(root,20,0,-3.8);K.cyl(well,0,.5,0,1.0,.8,M.stone,1.0,16);K.cyl(well,0,.95,0,.82,.08,M.black,.82,16);K.beam(well,[-.9,1.9,0],[.9,1.9,0],.06,M.wood);for(const sx of [-.9,.9])K.beam(well,[sx,0,0],[sx,2.0,0],.08,M.wood);
const lamps=[];for(const [x,z]of [[12,-4.8],[17,-4.8],[23,-4.9],[29,-5.1],[35,-5.2],[14,-9.6],[28,-9.8]]){const lp=K.group(root,x,0,z);K.cyl(lp,0,1.55,0,.07,3.1,M.ironDark,.05,8);K.box(lp,0,3.1,0,.42,.55,.42,M.glassWarm);K.box(lp,0,3.44,0,.5,.1,.5,M.ironDark);lamps.push(lp);}

/* smoke emitters for town */
const townSmoke=[[13.5,6.6,-10.6],[19.0,6.4,-16.2],[24.5,6.5,-8.2],[31.0,6.2,-13.8],[37.0,6.4,-9.4],[38.0,7.5,-22],[13.5,5.3,-27]].map(p=>plume.addEmitter({pos:V(p[0],p[1],p[2]),rate:.9,life:9,rise:1.0,spread:.5,size0:1.1,size1:4.2,alpha:.26,color:[.44,.42,.38],enabled:false}));

/* ---------- railway ---------- */
const railway=K.group(root,0,0,0);railway.name='railway';railway.visible=false;
const railPts=[[-56,2.0],[-42,2.4],[-28,3.0],[-14,2.8],[0,2.5],[14,3.3],[28,4.9],[42,7.0],[58,9.2]].map(p=>V(p[0],0,p[1]));
const railCurve=new T.CatmullRomCurve3(railPts);
const railLen=railCurve.getLength();
function railTopY(x,z){return .48;}
{
 const N=170;const pos=[],uv=[],idx=[];
 for(let i=0;i<=N;i++){const u=i/N,p=railCurve.getPointAt(u),t=railCurve.getTangentAt(u);const nx=-t.z,nz=t.x;
  const w=2.5;for(const s of [-1,1]){pos.push(p.x+nx*w*s,.16,p.z+nz*w*s);uv.push(0,u*railLen*.3);}
  if(i<N){const a=i*2;idx.push(a,a+1,a+3,a,a+3,a+2);}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const ballast=new T.Mesh(g,new T.MeshStandardMaterial({map:M.cobble.map,color:0x9b9384,roughness:1}));ballast.receiveShadow=true;railway.add(ballast);
 const sleepers=new T.InstancedMesh(new T.BoxGeometry(.62,.18,.3),M.stone,Math.ceil(railLen/.82));
 const d=new T.Object3D();let si=0;for(let s=0;s<railLen;s+=.82){const u=s/railLen,p=railCurve.getPointAt(u),t=railCurve.getTangentAt(u);d.position.set(p.x,.29,p.z);d.rotation.y=Math.atan2(-t.z,t.x);d.updateMatrix();sleepers.setMatrixAt(si++,d.matrix);}sleepers.count=si;sleepers.castShadow=false;sleepers.receiveShadow=true;railway.add(sleepers);
 function railRibbon(offset){
  const P=[],I=[];const n=Math.round(railLen*2);
  for(let i=0;i<=n;i++){const u=i/n,p=railCurve.getPointAt(u),t=railCurve.getTangentAt(u),nx=-t.z,nz=t.x;const ox=nx*offset,oz=nz*offset;
   for(const [dx,dy]of [[-.045,.43],[.045,.43],[.045,.5],[-.045,.5]])P.push(p.x+ox+dx*t.x,dy,p.z+oz+dx*t.z);
   if(i<n){const a=i*4;for(let k=0;k<4;k++){const a1=a+k,a2=a+(k+1)%4,b1=a1+4,b2=a2+4;I.push(a1,b1,b2,a1,b2,a2);}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();const m=new T.Mesh(g,M.iron);m.castShadow=false;m.receiveShadow=true;railway.add(m);
 }
 railRibbon(.72);railRibbon(-.72);
 const fence=K.group(railway,0,0,0);for(let s=3;s<railLen;s+=5.2){const u=s/railLen,p=railCurve.getPointAt(u),t=railCurve.getTangentAt(u);const nx=-t.z,nz=t.x;const px=p.x+nx*3.4,pz=p.z+nz*3.4;K.beam(fence,[px,.1,pz],[px,.95,pz],.035,M.wood);}
}
/* station */
{const st=K.group(railway,16,0,2.4);
 K.box(st,0,.3,-.25,18,1.0,2.6,M.stone);K.box(st,0,.82,-.75,18,.1,.5,new T.MeshStandardMaterial({color:0x8a8578,roughness:1}));
 for(let i=-3;i<=3;i++)K.beam(st,[i*2.4,1.0,-.9],[i*2.4,5.5,-.9],.09,M.iron);
 K.box(st,0,5.75,-.9,17.4,.16,3.4,M.wood);const stRoof=K.group(st,0,5.8,0);K.gableRoof(stRoof,17.6,3.8,.7,'x',M.slate);
 K.box(st,-6.6,2.0,-3.0,4.6,4.0,3.4,M.brick);K.plane(st,4.6,4.0,M.brick,[-6.6,2.0,-1.29]);const stRoof2=K.group(st,-6.6,4.0,-3.0);K.gableRoof(stRoof2,4.9,3.7,1.0,'x');
 K.door(st,-6.6,0,-1.28,1.1,2.1);K.windowBatch(st).finish();
 K.signPlaque(st,'RAILWAY  1825',0,5.25,-.85,4.2,1.05,{size:52});
 for(const x of [-2.4,1.4])K.box(st,x,.95,-.2,1.4,.12,.36,M.wood);
 K.box(st,3.2,1.1,-1.2,1.2,.8,.7,M.wood);K.box(st,4.8,1.0,-1.3,1.0,1.2,.6,M.wood);
 K.person(st,-1.2,.9,-.5,{yaw:-.4,coat:M.coat});K.person(st,2.6,.9,-.4,{yaw:2.8,coat:M.coatBlue,apron:false});
 K.cyl(st,8.0,2.2,-2.0,.09,2.4,M.ironDark,.09,8);K.box(st,8.0,3.45,-2.0,.5,.35,.5,M.glassWarm);
}
/* train */
const train={vehicles:[]};
{
 const loco=K.group(railway,0,0,0);loco.name='locomotive';
 const locoGreen=new T.MeshStandardMaterial({color:0x33443a,metalness:.5,roughness:.42,envMapIntensity:1.2});
 K.box(loco,0,1.02,0,5.4,.4,2.0,M.ironDark);
 K.cyl(loco,.55,1.9,0,.6,3.1,locoGreen,.6,18,[0,0,Math.PI/2]);K.cyl(loco,2.12,1.9,0,.64,.18,M.ironDark,.64,18,[0,0,Math.PI/2]);
 K.cyl(loco,2.04,1.9,0,.5,.08,M.black,.5,18,[0,0,Math.PI/2]);K.cyl(loco,2.09,1.9,0,.12,.08,M.brass,.12,10,[0,0,Math.PI/2]);
 for(const x of [.0,.9,1.7])K.ringY(loco,x,1.9,0,.63,.05,M.brass,'x');
 K.box(loco,-1.55,1.9,0,1.35,1.3,1.55,locoGreen);K.box(loco,-1.55,2.63,0,1.62,.1,1.82,M.cream);
 K.plane(loco,1.05,.5,M.glass,[-1.55,2.28,.78]);
 K.cyl(loco,2.15,3.1,0,.26,2.4,M.black,.42,12);K.cyl(loco,2.15,4.32,0,.46,.22,M.ironDark,.46,12);
 K.cyl(loco,.85,2.55,0,.32,.34,M.brass,.32,12);K.cyl(loco,.85,2.75,0,.07,.4,M.ironDark,.05,8);
 K.sphere(loco,.1,2.42,0,.15,M.brass);
 K.box(loco,2.35,2.55,0,.3,.36,.34,M.ironDark);K.box(loco,2.52,2.55,0,.04,.22,.22,M.glassWarm);
 K.box(loco,2.78,.92,0,.2,.7,1.9,M.paintRed);
 for(const sx of [-1.0,1.0])K.cyl(loco,1.85,1.4,sx,.28,.8,M.ironDark,.28,12,[0,0,Math.PI/2]);
 const wheels=[];for(const x of [-1.5,1.45])for(const sz of [-1.0,1.0]){const wg=K.group(loco,x,.72,sz);K.cyl(wg,0,0,0,.64,.16,M.paintRed,.64,18,[Math.PI/2,0,0]);for(let i=0;i<8;i++){const a=i/8*TAU;K.box(wg,Math.cos(a)*.28,Math.sin(a)*.28,.09,.08,.5,.03,M.ironDark);}K.box(wg,.3,0,.1,.14,.14,.05,M.brass);wheels.push(wg);}
 K.beam(loco,[-1.5,.88,1.12],[1.45,.88,1.12],.035,M.iron);K.beam(loco,[-1.5,.88,-1.12],[1.45,.88,-1.12],.035,M.iron);
 K.beam(loco,[1.45,.88,1.12],[1.45,.88,1.0],.04,M.iron);
 K.beam(loco,[1.45,.88,-1.12],[1.45,.88,-1.0],.04,M.iron);
 K.box(loco,0,1.62,0,5.6,.25,1.9,M.ironDark);
 train.vehicles.push({g:loco,off:0,wheels,kind:'loco'});
 for(let i=0;i<4;i++){const wg=K.group(railway,0,0,0);wg.name='coal-wagon-'+(i+1);
  K.box(wg,0,1.0,0,3.3,.25,1.8,M.wood);K.box(wg,0,1.35,0,3.2,.85,1.7,M.wood);
  const heap=new T.Mesh(new T.ConeGeometry(1.35,1.0,10),M.coal);heap.scale.set(1.25,1,.72);heap.position.set(0,2.1,0);wg.add(heap);
  const ws=[];for(const x of [-1.0,1.0])for(const sz of [-.82,.82]){const w=K.group(wg,x,.55,sz);K.cyl(w,0,0,0,.5,.14,M.ironDark,.5,14,[Math.PI/2,0,0]);for(let k=0;k<6;k++){const a=k/6*TAU;K.box(w,Math.cos(a)*.24,Math.sin(a)*.24,.08,.07,.4,.03,M.ironDark);}ws.push(w);}
  train.vehicles.push({g:wg,off:3.7+i*3.65,wheels:ws,kind:'wagon'});
 }
 train.s=(function(){let best=0,dist=1e9;for(let s=0;s<railLen;s+=.4){const p=railCurve.getPointAt(s/railLen);const d=Math.abs(p.x-16);if(d<dist){dist=d;best=s;}}return best;})();train.speed=2.2;train.loc=0;
 for(const veh of train.vehicles){railway.add(veh.g);}
}
/* dynamic train emitter */
const trainSmoke=plume.addEmitter({pos:V(16,5,3),rate:12,life:7,rise:1.7,spread:.35,size0:1.6,size1:7,alpha:.46,color:[.23,.23,.22],enabled:false});
const trainSteam=plume.addEmitter({pos:V(16,2.2,3),rate:2.5,life:1.8,rise:1.0,spread:.4,size0:.55,size1:1.8,alpha:.22,color:[.9,.91,.9],enabled:false});

/* ---------- steamboat ---------- */
const boat=K.group(root,0,0,0);boat.name='steamboat';boat.visible=false;
let paddleL,paddleR;
{
 const hullShape=new T.Shape();
 hullShape.moveTo(-6.4,1.05);hullShape.lineTo(-6.8,0);hullShape.lineTo(-6.4,-1.05);hullShape.lineTo(-4.4,-1.35);hullShape.lineTo(2.0,-1.45);hullShape.lineTo(5.2,-.95);hullShape.lineTo(6.7,0);hullShape.lineTo(5.2,.95);hullShape.lineTo(2.0,1.45);hullShape.lineTo(-4.4,1.35);hullShape.closePath();
 const hullGeo=new T.ExtrudeGeometry(hullShape,{depth:1.7,bevelEnabled:false});hullGeo.rotateX(-Math.PI/2);hullGeo.translate(0,-1.35,0);
 const hull=new T.Mesh(hullGeo,M.wood);hull.castShadow=true;hull.receiveShadow=true;boat.add(hull);
 const deck=new T.Mesh(new T.BoxGeometry(12.4,.12,2.6),M.wood);deck.position.set(-.2,.46,0);boat.add(deck);
 for(const sz of [-1,1]){K.box(boat,0,.55,sz*1.33,12.2,.18,.08,M.cream);}
 K.box(boat,-3.3,1.45,0,4.0,1.7,2.2,M.cream);K.box(boat,-3.3,2.33,0,4.3,.16,2.36,M.wood);
 for(const sz of [-1.105,1.105]){for(const x of [-4.35,-3.3,-2.25])K.box(boat,x,1.62,sz,.52,.6,.05,M.glassWarm);K.box(boat,-3.3,1.62,sz,4.0,.06,.06,M.wood);}
 K.box(boat,-3.3,2.5,0,3.6,.2,1.9,M.cream);
 const stack=K.cyl(boat,3.5,2.7,0,.28,3.5,M.ironDark,.38,12);K.cyl(boat,3.5,4.4,0,.42,.24,M.ironDark,.42,12);K.ringY(boat,3.5,3.8,0,.3,.035,M.brass);
 const mast=K.cyl(boat,-1.3,4.6,0,.11,7.8,M.wood,.07,8);K.cyl(boat,-1.3,2.6,0,.2,.5,M.wood,.2,8);
 K.cyl(boat,-1.3,7.6,0,.1,.4,M.wood,.1,8);K.beam(boat,[-1.3,7.4,0],[-1.3,7.4,2.4],.05,M.wood);K.cyl(boat,-1.3,7.35,.6,.15,2.4,M.canvas,.15,8,[0,0,Math.PI/2]);
 const rig=new T.MeshStandardMaterial({color:0x3b3630,roughness:.9});
 K.beam(boat,[-1.3,8.3,0],[6.6,1.7,0],.018,rig);
 K.beam(boat,[-1.3,8.3,0],[-6.7,1.8,0],.014,rig);
 K.beam(boat,[3.5,4.5,0],[6.3,1.7,0],.012,rig);
 const p1=K.group(boat,.2,.45,1.78);const p2=K.group(boat,.2,.45,-1.78);
 for(const pg of [p1,p2]){K.torus(pg,0,0,0,1.62,.08,M.wood,'z');K.torus(pg,0,0,0,.56,.05,M.ironDark,'z');for(let i=0;i<12;i++){const a=i/12*TAU;K.beam(pg,[Math.cos(a)*.2,Math.sin(a)*.2,0],[Math.cos(a)*1.55,Math.sin(a)*1.55,0],.035,M.ironDark);K.box(pg,Math.cos(a)*1.55,Math.sin(a)*1.55,0,.55,.1,1.25,M.wood,[0,0,a]);}}
 K.box(boat,.2,1.45,-2.02,3.3,1.95,.16,M.cream);K.box(boat,.2,2.47,-2.02,3.5,.16,.3,M.wood);K.box(boat,.2,.62,-2.02,3.3,.4,.16,M.wood);
 for(const sz of [-1,1])for(const px of [-1.2,1.6])K.beam(boat,[px,.5,sz*2.35],[px,2.5,sz*2.35],.05,M.ironDark);
 paddleL=p1;paddleR=p2;
 K.box(boat,-5.8,.6,0,.5,.9,.7,M.wood);
 const flagGeo=new T.BufferGeometry();flagGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.95,-.16,0,0,-.42,0],3));flagGeo.computeVertexNormals();
 const flag=new T.Mesh(flagGeo,new T.MeshStandardMaterial({color:0x8a3126,side:T.DoubleSide,roughness:.85}));flag.position.set(-1.27,8.28,0);boat.add(flag);
 K.person(boat,-2.2,.5,1.0,{yaw:1.2,coat:M.coatBlue,apron:false,scale:.9});
 const wakeMat=new T.MeshBasicMaterial({color:0xdfe6e2,transparent:true,opacity:.26,depthWrite:false,side:T.DoubleSide});
 for(const sz of [-1,1]){const w=new T.Mesh(new T.PlaneGeometry(9,.5),wakeMat);w.rotation.x=-Math.PI/2;w.rotation.z=sz*.05;w.position.set(-8,-1.02,sz*.8);boat.add(w);}
 boat.userData.wake=wakeMat;
}
const boatSmoke=plume.addEmitter({pos:V(-20,4.2,14.5),rate:5,life:7,rise:1.3,spread:.45,size0:1.2,size1:5,alpha:.4,color:[.34,.33,.31],enabled:false});
const boatSplash=plume.addEmitter({pos:V(18,-.2,11),rate:3,life:1.4,rise:.6,spread:.5,size0:.6,size1:2,alpha:.28,color:[.9,.92,.9],enabled:false});

/* ---------- people walking ---------- */
const walkers=[];
{
 const a=K.person(root,-16,4.6,{yaw:1.5,coat:M.coatBlue,apron:false});walkers.push({p:a,a:[-19,4.6],b:[-9,4.6],speed:.5,phase:0});
 const b=K.person(root,19,1.5,{yaw:-1.4,coat:M.coat});walkers.push({p:b,a:[30,1.4],b:[18,1.6],speed:.38,phase:2.5});
 K.person(root,8.8,3.3,{yaw:.7,coat:M.coat});K.person(root,10.4,3.8,{yaw:-2.1,coat:M.coatBlue,apron:false});
 K.person(root,-33.5,-6.6,{yaw:1.8,coat:M.coat});
}

/* ---------- labels ---------- */
const labels={};
function L(text,x,y,z,stage=-1,variant=''){const a=ctx.label(text,x,y,z,stage,variant);a.userData.element.hidden=false;return a;}
labels.ovMine=L('矿口 · 煤与排水',-31,12.2,-13,0);
labels.ovWatt=L('瓦特改良蒸汽机 · 1776',-16,9.6,-8,0);
labels.ovMill=L('纺织厂 · 1771',0,15.2,-8,0);
labels.ovRail=L('铁路 · 1825',16,6.6,3.4,0);
labels.ovBoat=L('汽船 · 1807',-20,5.0,14.5,0);
labels.ovTown=L('工业城镇',24,10.6,-9,0);
labels.s1a=L('矿口 · 竖井与卷扬机',-31,12.2,-13,1,'detail');
labels.s1b=L('纽科门式排水机 · 1712 年起使用',-26.5,6.6,-8.6,1,'detail');
labels.s1c=L('煤与矿井排水',-35,5.6,-17,1,'detail');
labels.s2a=L('瓦特梁式蒸汽机 · 改良',-16,8.2,-8,2,'detail');
labels.s2b=L('分离冷凝器',-17.2,2.4,-6.1,2,'detail');
labels.s2c=L('离心调速器',-13.6,6.6,-6.6,2,'detail');
labels.s2d=L('飞轮与曲柄',-9.8,4.4,-7.4,2,'detail');
labels.s3b=L('动力织布机 · 集中劳动',-2.5,3.1,-4.2,3,'detail');
labels.s3c=L('水力轮 · 早期动力',4.5,4.4,-1.0,3,'detail');
labels.s4a=L('1825 斯托克顿—达灵顿铁路',16,6.6,3.4,4,'detail');
labels.s4b=L('机车与煤车',16,3.8,3.3,4,'detail');
labels.s5a=L('1807 克莱蒙特号式汽船',-20,5.0,14.5,5,'detail');labels.s5b=L('明轮与帆装并存',-20,2.6,14.5,5,'detail');
labels.s6a=L('工人住宅',15,6.6,-12,6,'detail');
labels.s6b=L('厂主住宅',37.5,7.6,-22,6,'detail');
labels.s6c=L('拥挤 · 卫生与环境',22,5.2,-20,6,'detail');
labels.s7a=L('生产力提高 · 工厂制度',12,8.6,-8,7,'impact-good');
labels.s7b=L('世界市场扩大',25,10.4,-10,7,'impact-good');
labels.s7c=L('童工与超长工时',14,5.8,-12,7,'impact-cost');
labels.s7d=L('贫富差距扩大',36,9.0,-18,7,'impact-cost');
labels.s7e=L('污染与卫生恶化',22,4.6,7,7,'impact-cost');
const gate={
 ovMine:()=>true,ovWatt:()=>true,ovMill:()=>true,ovRail:()=>true,ovBoat:()=>true,ovTown:()=>true,
 s1a:()=>true,s1b:()=>true,s1c:()=>true,
 s2a:()=>true,s2b:()=>true,s2c:()=>true,s2d:()=>true,
 s3b:()=>true,s3c:()=>true,
 s4a:()=>true,s4b:()=>true,
 s5a:()=>true,s5b:()=>true,
 s6a:()=>true,s6b:()=>true,s6c:()=>true,
 s7a:()=>true,s7b:()=>true,s7c:()=>true,s7d:()=>true,s7e:()=>true
};

/* ---------- helpers for animation ---------- */
const tmpA=V(),tmpB=V(),tmpC=V(),tmpD=V();
function setRod(mesh,a,b,radius){const d=tmpD.copy(b).sub(a);const len=d.length();mesh.position.copy(a).addScaledVector(d,.5);mesh.scale.set(radius,len,radius);mesh.quaternion.setFromUnitVectors(UP,d.normalize());}
const flyF=V(6.2,2.0,.6),beamP=V(.2,5.0,0),crankR=.55,conLen=4.5,beamLen=3.6;
let lastYear=-1,lastVisSig='',clock=7.2,prevYear=-1;
let stage=0;

/* ---------- stage targets ---------- */
const targets=[
 {target:[0,9.2,-2],distance:86,azimuth:.14,polar:1.40},
 {target:[-28.5,5.2,-13],distance:44,azimuth:.30,polar:1.30},
 {target:[-15.4,3.3,-6.0],distance:21,azimuth:.42,polar:1.42},
 {target:[-2.5,2.3,-2.5],distance:9.5,azimuth:.10,polar:1.41},
 {target:[16,2.2,3.0],distance:26,azimuth:.62,polar:1.34},
 {target:[-20,2.4,14.5],distance:22,azimuth:.18,polar:1.38},
 {target:[26,3.6,-13],distance:31,azimuth:.62,polar:1.46},
 {target:[22,4.2,-13],distance:42,azimuth:.12,polar:1.47}
];

/* ---------- year logic ---------- */
let yearListeners=[];
function applyYear(y,force){
 if(!force&&y===lastYear)return;
 lastYear=y;
 const showWatt=y>=1776,showMill=y>=1771,showBoat=y>=1807,showRail=y>=1825;
 const t1=y>=1778,t2=y>=1795,t3=y>=1815,t4=y>=1835;
 watt.visible=showWatt;mill.visible=showMill;boat.visible=showBoat;railway.visible=showRail;
 town1.visible=t1;town2.visible=t2;town3.visible=t3;town4.visible=t4;
 // gated labels
 if(labels.ovWatt)labels.ovWatt.userData.element.hidden=!showWatt;
 if(labels.s2a)labels.s2a.userData.element.hidden=!showWatt;
 if(labels.s2b)labels.s2b.userData.element.hidden=!showWatt;
 if(labels.s2c)labels.s2c.userData.element.hidden=!showWatt;
 if(labels.s2d)labels.s2d.userData.element.hidden=!showWatt;
 if(labels.ovMill)labels.ovMill.userData.element.hidden=!showMill;
 if(labels.s3b)labels.s3b.userData.element.hidden=!showMill;
 if(labels.s3c)labels.s3c.userData.element.hidden=!showMill;
 if(labels.ovRail)labels.ovRail.userData.element.hidden=!showRail;
 if(labels.s4a)labels.s4a.userData.element.hidden=!showRail;
 if(labels.s4b)labels.s4b.userData.element.hidden=!showRail;
 if(labels.ovBoat)labels.ovBoat.userData.element.hidden=!showBoat;
 if(labels.s5a)labels.s5a.userData.element.hidden=!showBoat;
 if(labels.s5b)labels.s5b.userData.element.hidden=!showBoat;
 if(labels.ovTown)labels.ovTown.userData.element.hidden=!t1;
 if(labels.s6a)labels.s6a.userData.element.hidden=!t1;
 if(labels.s6b)labels.s6b.userData.element.hidden=!t3;
 if(labels.s6c)labels.s6c.userData.element.hidden=!t4;
 trainSmoke.enabled=showRail;trainSteam.enabled=showRail;
 boatSmoke.enabled=showBoat;boatSplash.enabled=showBoat;
 millSmokeE.enabled=showMill;
 {const f=(x,y,z)=>plume.emitters.find(e=>Math.abs(e.pos.x-x)<.05&&Math.abs(e.pos.y-y)<.05&&Math.abs(e.pos.z-z)<.05);
  const a=f(-25.7,11.7,-9.7),b=f(-19.4,4.1,-7.6);if(a)a.enabled=showWatt;if(b)b.enabled=showWatt;}
 townSmoke.forEach((e,i)=>{e.enabled=(i<2?t1:i<5?t2:i<6?t3:t4);});
 const sig=[showWatt,showMill,showBoat,showRail,t1,t2,t3,t4].join('');
 if(sig!==lastVisSig&&renderer&&renderer.shadowMap)renderer.shadowMap.needsUpdate=true;
 if(sig!==lastVisSig)prewarmSmoke(70);
 lastVisSig=sig;
}
function prewarmSmoke(steps){for(let i=0;i<steps;i++)plume.update(.05);}

/* ---------- animation ---------- */
const flyAngle0=0;
function updateMechanics(dt){
 if(!watt.visible)return;
 const rate=.25+(lastSpeedValue/100)*1.55;
 const t=clock;
 const phi=t*1.9;
 flywheel.rotation.z=-phi;
 beamMesh.rotation.z=0;
 // solve beam against crank pin
 const C=tmpA.set(6.2+crankR*Math.cos(-phi),2.0+crankR*Math.sin(-phi),0);
 const P2=tmpB.set(.2,5.0,0);
 const dx=C.x-P2.x,dy=C.y-P2.y,d=Math.hypot(dx,dy)||1;
 const a=(beamLen*beamLen-conLen*conLen+d*d)/(2*d);const h=Math.sqrt(Math.max(0,beamLen*beamLen-a*a));
 const bx=P2.x+a*dx/d,by=P2.y+a*dy/d;
 const perpx=-dy/d,perpy=dx/d;
 let B=tmpC.set(bx+perpx*h,by+perpy*h,0);
 if(B.y<by) B.set(bx-perpx*h,by-perpy*h,0);
 const ang=Math.atan2(B.y-P2.y,B.x-P2.x);
 beamMesh.rotation.z=ang;
 // crank pin world-local
 const pin=tmpD.set(B.x,B.y,0);
 setRod(conRod,C,pin,.13);
 // opposite beam end (cylinder end)
 const E=V(2*P2.x-B.x,2*P2.y-B.y,0);
 const linkLen=.72;const guideX=-3.4;
 const dxE=Math.max(-.9,Math.min(.9,E.x-guideX));
 const TY=E.y-Math.sqrt(Math.max(.04,linkLen*linkLen-dxE*dxE));
 const T2=V(guideX,TY,0);
 setRod(linkRod,E,T2,.07);
 crosshead.position.set(guideX,TY,0);
 const pistonY=TY-1.55;
 pistonRod.position.set(guideX,(TY+pistonY)/2,0);pistonRod.scale.set(.085,Math.max(.2,TY-pistonY),.085);
 pistonDisc.position.set(guideX,Math.max(1.4,Math.min(3.1,pistonY)),.52);
 // governor: fixed engine speed, playback only changes phase
 governor.rotation.y=t*2.6;
 const govA=.28+.1*Math.sin(t*.7);
 governorArmL.rotation.z=govA;governorArmR.rotation.z=-govA;
 // newc beam
 const nb=root.getObjectByName('newcomen-beam');if(nb)nb.rotation.z=Math.sin(t*.55)*.1;
 const hw=root.getObjectByName('headframe-wheel');if(hw)hw.rotation.z=t*.5;
 const cage=root.getObjectByName('mine-cage');if(cage){const cy=1.2+1.6+Math.sin(t*.33)*1.5;cage.position.y=cy;const cable=root.getObjectByName('mine-cable');if(cable){setRod(cable,V(0,9.7,0),V(0,cy+.55,0),.025);}}
 const cart=root.getObjectByName('mine-cart');if(cart)cart.position.z=1.6+2.4+Math.sin(t*.42)*2.1;
 waterWheel.rotation.z=-t*.82;
 for(const l of looms){const ph=t*2.2+l.phase;const s=Math.sin(ph);l.hed1.position.y=1.15+s*.06;l.hed2.position.y=1.15-s*.06;l.beater.position.z=.5+Math.sin(ph*2)*.1;l.shuttle.position.x=-.25+((ph*.35)%1)*.55;l.shuttle.position.z=.44+Math.sin(ph)*.02;}
}
function updateTrain(dt){
 if(!railway.visible)return;
 const rate=.25+(lastSpeedValue/100)*1.55;
 if(statePlaying)train.s=(train.s+dt*rate*train.speed)%railLen;
 const locoV=train.vehicles[0];
 const p=railCurve.getPointAt(train.s/railLen),t=railCurve.getTangentAt(train.s/railLen);
 const yaw=Math.atan2(-t.z,t.x);
 for(const v of train.vehicles){
  let s=train.s-v.off;if(s<0)s+=railLen;
  const p2=railCurve.getPointAt(s/railLen),t2=railCurve.getTangentAt(s/railLen);
  v.g.position.set(p2.x,.42,p2.z);v.g.rotation.y=Math.atan2(-t2.z,t2.x);
  const wa=s/.64;for(const w of v.wheels)w.rotation.z=-wa;
 }
 locoV.g.updateMatrixWorld(true);
 const local=V(2.15,4.5,0);locoV.g.localToWorld(local);trainSmoke.pos.copy(local);
 const steam=V(1.9,1.8,1.05);locoV.g.localToWorld(steam);trainSteam.pos.copy(steam);
}
function updateBoat(dt){
 if(!boat.visible)return;
 const rate=.25+(lastSpeedValue/100)*1.55;
 const u=.375+Math.sin(clock*.035)*.04;
 const p=riverCurvePoint(u),t=riverCurveTangent(u);
 boat.position.set(p.x,-.02,p.z);
 boat.rotation.y=Math.atan2(-t.z,t.x);
 boat.rotation.z=Math.sin(clock*.7)*.012;
 boat.position.y=-.02+Math.sin(clock*.9)*.035;
 paddleL.rotation.z=-clock*2.2;paddleR.rotation.z=-clock*2.2;
 boat.updateMatrixWorld(true);
 const sm=V(3.5,4.55,0);boat.localToWorld(sm);boatSmoke.pos.copy(sm);
 const sp=V(.2,-.4,1.78);boat.localToWorld(sp);boatSplash.pos.copy(sp);
 if(boat.userData.wake)boat.userData.wake.opacity=.22+.06*Math.sin(clock*1.7);
}
function riverCurvePoint(u){
 const i=Math.floor(u*(riverPts.length-1)),f=u*(riverPts.length-1)-i;const a=riverPts[Math.min(i,riverPts.length-1)],b=riverPts[Math.min(i+1,riverPts.length-1)];
 return V(a.x+(b.x-a.x)*f,0,a.y+(b.y-a.y)*f);
}
function riverCurveTangent(u){
 const e=.002,p1=riverCurvePoint(Math.max(0,u-e)),p2=riverCurvePoint(Math.min(1,u+e));return p2.sub(p1).normalize();
}
let statePlaying=false,lastSpeedValue=50;
function updateWalkers(dt){
 for(const w of walkers){const u=(clock*w.speed*.06+w.phase*.15)%1;const x=w.a[0]+(w.b[0]-w.a[0])*u,z=w.a[1]+(w.b[1]-w.a[1])*u;
  w.p.g.position.set(x,0,z);w.p.g.rotation.y=Math.atan2((w.b[0]-w.a[0]),(w.b[1]-w.a[1]))+(u>.5?Math.PI:0);
  const s=Math.sin(clock*4+w.p.phase);w.p.legs[0].rotation.x=s*.5;w.p.legs[1].rotation.x=-s*.5;w.p.arms[0].rotation.x=-s*.35;w.p.arms[1].rotation.x=s*.35;}
}
const haze=[];root.traverse(o=>{if(o.isSprite)haze.push(o);});

function applyYearVisibilityOnly(y){applyYear(y);}
function setStage(i){stage=i;}
function update(time,dt,state){
 statePlaying=!!state.playing;
 lastSpeedValue=state.values&&typeof state.values.speed==='number'?state.values.speed:50;
 const rate=.25+(lastSpeedValue/100)*1.55;
 if(state.playing)clock+=(dt||0)*rate;
 const year=Math.round(state.values&&state.values.year!==undefined?state.values.year:1830);
 applyYear(year);
 updateMechanics(dt);
 updateTrain(dt);
 updateBoat(dt);
 updateWalkers(dt);
 if(state.playing){plume.update((dt||0)*rate);skyMat.uniforms.uTime.value=clock;waterMat.uniforms.uTime.value=clock;}
 else {plume.update(0);}
 haze.forEach((s,i)=>{if(state.playing)s.position.x+=Math.sin(clock*.05+i)*0.0008;});
}
/* initial state: default year 1830, build wheel pose, smoke prewarm */
applyYear(1830,true);prewarmSmoke(150);
updateMechanics(0);updateTrain(0);updateBoat(0);updateWalkers(0);
return {targets,setStage,update,kind:'industrial-valley',applyYear,getYear:()=>lastYear,
 groups:{mine,watt,mill,railway,boat,town1,town2,town3,town4,church:churchG},labels};
};
