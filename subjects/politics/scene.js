/* 社会再生产 · 一座城的物资流 / seven teaching views. */
window.buildScene=function(ctx){
'use strict';
const T=ctx.THREE,root=ctx.root,scene=ctx.scene,sun=ctx.sun,hemi=ctx.hemi,renderer=ctx.renderer;
const K=window.CityKit.create(T,root,scene),M=K.M,TAU=Math.PI*2;
const L=(text,x,y,z,stage,variant)=>ctx.label(text,x,y,z,stage,variant===undefined?'detail':variant);
const V=(x,y,z)=>new T.Vector3(x,y,z);
const UP=V(0,1,0);
const ui={supply:80,demand:80,income:70,saving:20,inventory:0,unmet:0,capacity:56};

sun.color.set(0xffd1a0);sun.intensity=3.35;sun.position.set(-44,48,32);sun.castShadow=true;
if(sun.shadow){sun.shadow.mapSize.set(4096,4096);sun.shadow.camera.left=-58;sun.shadow.camera.right=58;sun.shadow.camera.top=58;sun.shadow.camera.bottom=-58;sun.shadow.camera.near=.5;sun.shadow.camera.far=160;sun.shadow.bias=-.00032;sun.shadow.normalBias=.032;}
sun.target.position.set(0,0,0);root.add(sun.target);
hemi.color.set(0xbdd7e6);hemi.groundColor.set(0x6e5941);hemi.intensity=.72;
const fill=new T.DirectionalLight(0xa7cde9,.42);fill.position.set(34,26,-28);root.add(fill);
const rim=new T.DirectionalLight(0xffb477,.5);rim.position.set(24,18,38);root.add(rim);
const plFactory=new T.PointLight(0xffbd78,32,30,2);plFactory.position.set(-21,7,4);root.add(plFactory);
const plMarket=new T.PointLight(0xffc27c,42,28,2);plMarket.position.set(20,5,3);root.add(plMarket);
const plRes=new T.PointLight(0xffc890,30,26,2);plRes.position.set(-2,4,16);root.add(plRes);
const plPlaza=new T.PointLight(0xffd3a0,22,24,2);plPlaza.position.set(0,3,0);root.add(plPlaza);
const plDist=new T.PointLight(0xa9dce6,22,26,2);plDist.position.set(0,5,-15);root.add(plDist);
if(scene){scene.background=new T.Color(0xe7c39a);scene.fog=new T.Fog(0xdfc09a,68,205);}

const skyMat=new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,fog:false,
 uniforms:{top:{value:new T.Color(0x4f7f9e)},mid:{value:new T.Color(0xf5cfa2)},low:{value:new T.Color(0xcba57d)},sunDir:{value:V(-.52,.46,.44).normalize()}},
 vertexShader:'varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'varying vec3 vDir;uniform vec3 top;uniform vec3 mid;uniform vec3 low;uniform vec3 sunDir;void main(){float h=clamp(vDir.y,0.0,1.0);vec3 col=mix(mid,top,pow(h,0.58));float b=clamp(-vDir.y*3.4,0.0,1.0);col=mix(col,low,b*.32);float d=max(dot(vDir,sunDir),0.0);col+=vec3(1.0,.72,.42)*pow(d,80.0)*.85;col+=vec3(1.0,.64,.34)*pow(d,7.0)*.10;gl_FragColor=vec4(col,1.0);}'
});
const sky=new T.Mesh(new T.SphereGeometry(210,32,20),skyMat);sky.position.y=-12;sky.frustumCulled=false;root.add(sky);
const sunSprite=new T.Sprite(M.sunGlow);sunSprite.scale.set(70,70,1);sunSprite.position.set(-96,86,82);root.add(sunSprite);
for(const [x,y,z,sx,op] of [[-58,55,-84,74,.55],[26,62,-96,86,.5],[78,48,-40,58,.45],[-92,44,18,64,.4],[42,58,72,70,.4],[-22,70,88,80,.35]]){
 const c=new T.Sprite(M.cloud.clone());c.material.opacity=op;c.scale.set(sx,sx*.3,1);c.position.set(x,y,z);root.add(c);
}

/* ground and roads */
K.box(root,0,-.8,0,130,1.6,120,M.soil);
K.plane(root,72,64,M.sidewalk,[0,.015,0],[-Math.PI/2,0,0]);
const ringRoad=K.mesh(root,new T.RingGeometry(25,31,96),M.asphalt,[0,.03,0],[-Math.PI/2,0,0]);ringRoad.receiveShadow=true;
K.mesh(root,new T.RingGeometry(31,33,96),M.sidewalk,[0,.026,0],[-Math.PI/2,0,0]);
K.mesh(root,new T.RingGeometry(10.2,12.1,80),M.sidewalk,[0,.03,0],[-Math.PI/2,0,0]);
K.mesh(root,new T.CircleGeometry(10,64),M.plaza,[0,.042,0],[-Math.PI/2,0,0]);
K.torus(root,0,.08,0,10.02,.1,M.brass,[Math.PI/2,0,0]);
K.box(root,0,.04,-19,23,.05,11,M.concrete);
K.box(root,0,.04,4,14,.05,10,M.concrete);
K.box(root,0,.04,-1.5,18,.05,14,M.concrete);
K.box(root,0,.04,20,32,.05,15,M.grass);
K.box(root,0,.04,5.1,13,.05,4.6,M.grass);

// simple patrol roads along the outer ring and station spurs
const spurWest=K.box(root,-39,.05,-1,16,.06,7,M.asphalt);
const spurEast=K.box(root,39,.05,2,16,.06,7,M.asphalt);
const spurNorth=K.box(root,0,.05,-37,8,.06,12,M.asphalt);
const spurSouth=K.box(root,0,.05,34,8,.06,12,M.asphalt);
for(const [x,z,w,d] of [[-39,-5.2,16,1.8],[-39,3.2,16,1.8],[39,-2,16,1.8],[39,6,16,1.8],[0,-43.5,8,1.8],[0,40,8,1.8]]){
 K.box(root,x,.06,z,w,.04,d,M.sidewalk);
}
for(const [x,z,w,d] of [[-39,-1,16,.35],[39,2,16,.35],[0,-37,.35,12],[0,34,.35,12]]){
 K.plane(root,w,d,M.yellowMark,[x,.085,z],[-Math.PI/2,0,0]);
}
for(let i=0;i<4;i++){
 const ang=[0,Math.PI*.5,Math.PI,Math.PI*1.5][i];
 const cx=Math.cos(ang)*27.8,cz=Math.sin(ang)*27.8;
 const zebra=K.plane(root,6,4,M.zebra,[cx,.09,cz],[-Math.PI/2,0,ang]);
}
for(let i=0;i<44;i++){
 const a=i/44*TAU,p=Math.cos(a)*28,q=Math.sin(a)*28;
 const dash=K.plane(root,2.2,.28,M.roadMark,[p,.085,q],[-Math.PI/2,0,-a+Math.PI/2]);
}
for(const [x,z,rot] of [[-37,-1,0],[37,2,0],[0,-36,Math.PI/2],[0,33,Math.PI/2]]){ const ar=K.plane(root,2.1,2.1,M.arrowRoad,[x,.09,z],[-Math.PI/2,0,rot]);
}
for(const [x,z] of [[-26,-5],[26,7],[8,-30],[-11,27],[18,-7],[-20,15]]){const m=K.cyl(root,x,.09,z,1.0,1.0,.035,M.darkSteel,18);m.castShadow=false;}

/* canal along the east edge */
K.box(root,48,.1,0,8.6,.2,84,M.water);
K.box(root,43.55,.52,0,.8,1.04,84,M.concrete);
K.box(root,52.45,.52,0,.8,1.04,84,M.concrete);
K.box(root,42.1,.24,0,2.0,.14,84,M.sidewalk);
K.box(root,54.0,.24,0,2.0,.14,84,M.sidewalk);
for(let i=0;i<22;i++){
 const z=-40+i*3.85;
 for(const x of [42.8,53.2])K.cyl(root,x,.55,z,.05,.06,1.05,M.darkSteel,6);
}
for(const x of [42.8,53.2]){
 K.line(root,[[x,.95,-41],[x,.95,41]],0x3c4a48,.65);
 K.line(root,[[x,.72,-41],[x,.72,41]],0x3c4a48,.45);
}
const bridge=K.group(root,48,0,-12);bridge.name='river-bridge';
K.box(bridge,0,1.05,0,12,.55,6.4,M.asphalt);
K.box(bridge,-6,.58,0,1.2,1.2,7.0,M.concrete);K.box(bridge,6,.58,0,1.2,1.2,7.0,M.concrete);
for(const z of [-2.9,2.9]){
 K.box(bridge,0,.5,z,12,.7,.3,M.concrete);
 K.line(bridge,[[-5.8,1.55,z],[5.8,1.55,z]],0x2f3b3b,.75);
 for(let i=0;i<11;i++)K.cyl(bridge,-5.5+i*1.1,1.35,z,.04,.05,.75,M.darkSteel,6);
}
for(const x of [-5.2,5.2]){const l=K.lamp(bridge,x,2.8,0);l.scale.setScalar(.72);}
const boats=[];
for(const [x,z,rot] of [[45.8,-4,.22],[49.6,10,-.18]]){
 const b=K.group(root,x,.35,z);b.rotation.y=rot;
 K.box(b,0,0,0,1.2,.45,3.2,M.woodDark);K.box(b,0,.35,0,1.0,.5,1.6,M.awningTeal);K.box(b,0,.62,0,1.1,.08,1.7,M.woodDark);
 K.cyl(b,-.4,-.35,1.3,.06,.06,.9,M.wood,6);K.sphere(b,0,.95,0,.12,M.lantern,8);
 boats.push(b);
}
K.sign(root,2.4,.7,K.signTex('城东河','水运 · 城市界面',{bg:'#17393a',fg:'#f6ecd5',accent:'#63b3d0',border:false,size:115}),[42.55,2.2,8],[0,-Math.PI/2,0]);

/* central plaza */
const fountain=K.group(root,0,0,0);
K.cyl(fountain,0,.38,0,2.6,2.8,.75,M.concrete,32);
K.cyl(fountain,0,.78,0,2.35,2.35,.1,M.water,32);
K.torus(fountain,0,.83,0,2.4,.13,M.brass,[Math.PI/2,0,0]);
for(let i=0;i<4;i++){const a=i/4*TAU+.4;K.cyl(fountain,Math.cos(a)*1.6,.95,Math.sin(a)*1.6,.04,.06,1.0,M.glass,8);}
const sculpt=K.group(fountain,0,1.05,0);
const scMats=[M.brass,M.teal,M.redPaint,M.leaf||M.foliage];
for(let i=0;i<4;i++){
 const a=i/4*TAU;
 const pts=[V(Math.cos(a)*.4,.1,Math.sin(a)*.4),V(Math.cos(a+.35)*1.1,1.4,Math.sin(a+.35)*1.1),V(Math.cos(a+.7)*.7,2.6,Math.sin(a+.7)*.7),V(Math.cos(a+.95)*.18,3.4,Math.sin(a+.95)*.18)];
 const curve=new T.CatmullRomCurve3(pts);const tube=new T.Mesh(new T.TubeGeometry(curve,24,.11,8,false),scMats[i]);tube.castShadow=true;sculpt.add(tube);
 const head=new T.Mesh(new T.ConeGeometry(.24,.62,10),scMats[i]);const tangent=curve.getTangentAt(.99);head.position.copy(curve.getPointAt(.99));head.quaternion.setFromUnitVectors(UP,tangent);sculpt.add(head);
}
K.cyl(sculpt,0,-.1,0,.55,.75,.5,M.brass,18);
for(let i=0;i<8;i++){const a=i/8*TAU;K.bench(root,Math.cos(a)*8.2,Math.sin(a)*8.2,a+Math.PI);}
for(let i=0;i<7;i++){const a=i/7*TAU+.26;K.tree(root,Math.cos(a)*8.5,Math.sin(a)*8.5,.82+((i*7)%5)*.06,i);}
for(let i=0;i<14;i++){const a=i/14*TAU;K.bollard(root,Math.cos(a)*10.8,Math.sin(a)*10.8);}
const mosaicTex=K.rectTex(1024,1024,(x,w,h)=>{
 x.clearRect(0,0,w,h);x.save();x.translate(w/2,h/2);
 const cols=['#b98d4c','#4c8a9a','#4f9182','#6a8d4f'];
 x.lineWidth=4;x.strokeStyle='rgba(236,222,188,.32)';
 for(const r of [382,352,250]){x.beginPath();x.arc(0,0,r,0,7);x.stroke();}
 for(let i=0;i<4;i++){
  const start=i*Math.PI/2+.14,end=(i+1)*Math.PI/2-.2;
  x.strokeStyle=cols[i];x.globalAlpha=.55;x.lineWidth=20;x.lineCap='round';
  x.beginPath();x.arc(0,0,316,start,end);x.stroke();
  const ax=Math.cos(end)*316,ay=Math.sin(end)*316;x.save();x.translate(ax,ay);x.rotate(end+Math.PI/2);x.fillStyle=cols[i];x.beginPath();x.moveTo(0,0);x.lineTo(-24,-40);x.lineTo(24,-40);x.closePath();x.fill();x.restore();
  x.globalAlpha=.7;x.fillStyle=cols[i];x.font='700 58px "Microsoft YaHei",sans-serif';x.textAlign='center';x.textBaseline='middle';
  const labels=['生产','分配','交换','消费'];x.fillText(labels[i],Math.cos(i*Math.PI/2+Math.PI/2)*272,Math.sin(i*Math.PI/2+Math.PI/2)*272);
  x.globalAlpha=1;
 }
 x.strokeStyle='rgba(236,222,188,.45)';x.lineWidth=3;x.beginPath();x.arc(0,0,232,0,7);x.stroke();
 for(let i=0;i<24;i++){const a=i/24*TAU;x.fillStyle='rgba(236,222,188,.35)';x.beginPath();x.arc(Math.cos(a)*200,Math.sin(a)*200,4,0,7);x.fill();}
 x.restore();
});
const mosaicMat=new T.MeshBasicMaterial({map:mosaicTex,transparent:true,opacity:.62,depthWrite:false,toneMapped:false});
const mosaic=K.plane(root,15,15,mosaicMat,[0,.095,0],[-Math.PI/2,0,0]);mosaic.renderOrder=1;
for(const [x,z,rot,c] of [[-5,5,.2,2],[-2.5,6.2,-.4,5],[4.8,4.6,1.2,3],[5.2,-4.2,-.6,7],[-4.6,-5.4,.8,1],[1.5,-6.5,2.1,6],[-7.5,.8,-1.2,4],[7.2,.6,1.4,0]])K.person(root,x,0,z,{coat:c,rot,bag:c%3===0});

/* street furniture, trees, vehicles, people */
const lampSpots=[[-13,-4],[-13,4],[13,-4],[13,4],[-10.5,12.5],[5,13],[-5,-13],[5,-13],[-24,-7],[-24,7],[24,-7],[24,8],[-27,16],[28,15]];
for(const [x,z] of lampSpots){K.lamp(root,x,z,Math.atan2(-x,-z));}
for(const [x,z,w,d,r] of [[-31,9,14,3,.2],[30,10,12,3,-.2],[-14,30,20,2.6,.1],[14,31,18,2.6,-.1]]){
 K.plane(root,w,d,M.grass,[x,.045,z],[-Math.PI/2,0,r]);
}
const treeSpots=[[-25,9],[-25,13],[-29,6],[25,-10],[25,-14],[30,-12],[-18,27],[-16,30],[-8,29],[-4,31],[8,30],[14,28],[18,25],[-24,18],[-30,22],[28,22],[-33,0],[33,-4],[12,-16],[-10,-20]];
for(let i=0;i<treeSpots.length;i++)K.tree(root,treeSpots[i][0],treeSpots[i][1],.75+((i*11)%7)*.07,i);
for(const [x,z,r] of [[-12,12,.5],[-8,12,.4],[12,-12,.45],[16,-10,.4],[-22,22,.45],[22,20,.5]]){
 const g=K.group(root,x,0,z);for(let i=0;i<4;i++){const b=K.sphere(g,(i%2)*.5-.25,.3,Math.floor(i/2)*.5-.25,.38,M.foliageDark);b.scale.y=.55;}K.cyl(g,0,.2,0,.04,.05,.4,M.bark,6);
}
const parked=[[-27.8,3.9,.02,0],[-27.8,5.2,0,1],[25.8,-8.4,1.57,2],[25.8,-6.7,1.57,3],[-7,26.5,0,4],[7.6,26.5,0,1],[-31.4,17,1.57,2]];
for(const [x,z,r,c] of parked)K.car(root,x,z,r,c);
K.truck(root,7,-17,0,'分配到店',2);K.truck(root,-15.5,-21,Math.PI/2,'物资周转',3);
const bus=K.group(root,-18,0,14);K.box(bus,0,1.4,0,6.6,2.2,2.1,M.cream);K.box(bus,0,1.75,0,6.2,.8,2.14,M.glassDark);for(const sx of [-2.2,1.8])for(const sz of [-.95,.95]){const w=K.cyl(bus,sx,.55,sz,.42,.42,.24,M.black,12);w.rotation.x=Math.PI/2;}K.sign(bus,2.2,.55,K.signTex('梧桐里 ↔ 城东',null,{bg:'#2f6460',fg:'#fff4d8',accent:'#e0a75c',border:false,size:100}),[.4,2.6,1.07],[0,0,0]);K.acUnit(bus,-1.8,2.6,0,0);K.cyl(bus,1.4,2.7,0,.28,.3,.2,M.darkSteel,8);
for(const [x,z,r] of [[-12,2.2,1.0],[-11.4,2.6,1.4],[11.8,6.8,-1.2],[-5,13.4,.2],[5.6,13.8,Math.PI],[-16,18,.6],[17,13,-.5]])K.bike(root,x,z,r);
for(const [x,z,rot,c] of [[-14,2,.4,0],[-10,4,-.5,1],[7,-6,.3,2],[-6,9,1.2,3],[10,5,-.8,4],[3,15,2.2,5],[-19,7,1.1,6],[-3,8,-.4,7],[19,-1,-1.2,8],[-8,-3,.2,9]]){
 K.person(root,x,0,z,{coat:c,rot,bag:c%3===0});
}

/* ring track and stations */
const ringGroup=K.group(root,0,0,0);ringGroup.name='city-ring';
const railMats=[
 new T.MeshStandardMaterial({color:0xe0a75c,emissive:0xc27628,emissiveIntensity:1.35,roughness:.32,metalness:.58}),
 new T.MeshStandardMaterial({color:0x63b3d0,emissive:0x2d7f9e,emissiveIntensity:1.2,roughness:.34,metalness:.5}),
 new T.MeshStandardMaterial({color:0x64bda9,emissive:0x2f8374,emissiveIntensity:1.15,roughness:.34,metalness:.5}),
 new T.MeshStandardMaterial({color:0x84bf74,emissive:0x4b7d37,emissiveIntensity:1.1,roughness:.36,metalness:.45})
];
const ringPoint=(t,lane)=>{
 const rx=15.5+(lane||0),rz=11.5+(lane||0);
 return V(Math.cos(t)*rx,2.52,Math.sin(t)*rz);
};
const NSEG=96;
for(let i=0;i<NSEG;i++){
 const t=i/NSEG*TAU,p=ringPoint(t),q=ringPoint(t+TAU/NSEG);
 const mid=p.clone().add(q).multiplyScalar(.5);const dir=q.clone().sub(p);const len=dir.length();
 const qi=Math.floor(i/(NSEG/4))%4;
 const base=K.box(ringGroup,mid.x,mid.y-.02,mid.z,len+.16,.2,.56,M.darkSteel);
 base.rotation.y=Math.atan2(-dir.z,dir.x);base.castShadow=false;
 const glow=K.box(ringGroup,mid.x,mid.y+.12,mid.z,len+.14,.065,.16,railMats[qi]);
 glow.rotation.y=Math.atan2(-dir.z,dir.x);glow.castShadow=false;
 const perp=V(-dir.z,0,dir.x).normalize();
 for(const side of [-1,1]){
  const rail=K.box(ringGroup,mid.x+perp.x*.3*side,mid.y+.05,mid.z+perp.z*.3*side,len+.12,.07,.035,M.darkSteel);
  rail.rotation.y=Math.atan2(-dir.z,dir.x);rail.castShadow=false;
 }
}
const edgeA=[];const edgeB=[];
for(let i=0;i<=NSEG;i++){const t=i/NSEG*TAU;edgeA.push(ringPoint(t).add(V(0,.15,0)));edgeB.push(ringPoint(t).add(V(0,-.15,0)));}
K.lineLoop(ringGroup,edgeA,0xf0d2a0,.55);K.lineLoop(ringGroup,edgeB,0xd8b178,.35);
for(let i=0;i<12;i++){
 const t=i/12*TAU+.12,p=ringPoint(t);const q=ringPoint(t+.02);const dir=q.sub(p).normalize();
 const arrow=new T.Mesh(new T.ConeGeometry(.2,.52,8),M.ledWarm);arrow.position.copy(ringPoint(t)).add(V(0,.22,0));arrow.quaternion.setFromUnitVectors(UP,dir);arrow.castShadow=false;ringGroup.add(arrow);
}
for(let i=0;i<16;i++){
 const t=i/16*TAU+.09;if(Math.abs(Math.cos(t))>.93||Math.abs(Math.sin(t))>.93)continue;
 const p=ringPoint(t);const h=2.3;
 K.cyl(ringGroup,p.x,1.15,p.z,.08,.13,h,M.darkSteel,8);
 K.cyl(ringGroup,p.x,.06,p.z,.34,.4,.12,M.concrete,10);
 K.strut(ringGroup,[p.x,1.7,p.z],[p.x*.94,2.45,p.z*.94],.045,M.darkSteel);
}
const stationDefs=[
 {key:'production',t:Math.PI,color:0xe0a75c,sign:'生产',sub:'创造产品',name:'城西生产厂'},
 {key:'distribution',t:Math.PI*1.5,color:0x63b3d0,sign:'分配',sub:'连接生产与消费',name:'物资分配中心'},
 {key:'exchange',t:0,color:0x64bda9,sign:'交换',sub:'市场买卖',name:'城东集市'},
 {key:'consumption',t:Math.PI*.5,color:0x84bf74,sign:'消费',sub:'实现使用价值',name:'梧桐里社区'}
];
const stations={};
for(const def of stationDefs){
 const p=ringPoint(def.t);const g=K.group(root,p.x,0,p.z);g.name='station-'+def.key;
 const disk=K.cyl(g,0,.1,0,3.0,3.2,.2,M.concrete,32);disk.receiveShadow=true;
 const trimMat=new T.MeshStandardMaterial({color:def.color,emissive:def.color,emissiveIntensity:.55,roughness:.42,metalness:.3});
 const trim=K.torus(g,0,.21,0,2.95,.055,trimMat,[Math.PI/2,0,0]);trim.castShadow=false;
 const outward=V(Math.cos(def.t),0,Math.sin(def.t));
 const tangent=V(-Math.sin(def.t)*15.5,0,Math.cos(def.t)*11.5).normalize();
 const base=V(tangent.x*3.65,0,tangent.z*3.65);
 K.cyl(g,base.x,.95,base.z,.09,.11,1.9,M.darkSteel,8);
 K.box(g,base.x,1.85,base.z,1.8,.1,.75,M.signFrame);
 const boardMat=new T.MeshBasicMaterial({map:K.signTex(def.sign,def.sub,{bg:'#17393a',fg:'#f6ecd6',accent:'#'+def.color.toString(16).padStart(6,'0'),border:false,size:155}),toneMapped:false,transparent:true});
 const board=K.plane(g,1.55,.78,boardMat,[base.x,1.58,base.z],[0,Math.atan2(-outward.x,-outward.z),0]);board.castShadow=false;
 const beacon=K.sphere(g,base.x,2.05,base.z,.07,new T.MeshBasicMaterial({color:def.color,toneMapped:false}));beacon.castShadow=false;
 stations[def.key]=g;
}
const stationLabels={production:[-15.5,5.8,0],distribution:[0,6.8,-11.5],exchange:[15.5,5.8,0],consumption:[0,5.8,11.5]};

/* moving crates on the ring */
const ringCrates=K.group(ringGroup,0,0,0);ringCrates.name='ring-crates';
const crateGeometry=new T.BoxGeometry(.55,.4,.42);
const crateInstanceA=K.instanced(ringCrates,crateGeometry,M.crateHome,10);
const crateInstanceB=K.instanced(ringCrates,crateGeometry,M.crateGrain,8);
crateInstanceA.frustumCulled=false;crateInstanceB.frustumCulled=false;
const crateDummy=new T.Object3D();
const crateStarts=[];
for(let i=0;i<10;i++)crateStarts.push({mesh:crateInstanceA,index:i,t:i/10*TAU+.08,lane:.34});
for(let i=0;i<8;i++)crateStarts.push({mesh:crateInstanceB,index:i,t:i/8*TAU+.42,lane:-.34});

/* feedback arrow from consumption back to production */
const feedbackGroup=K.group(root,0,0,0);feedbackGroup.name='feedback-arrow';
const fbCurve=new T.CatmullRomCurve3([
 V(.5,3.7,13.2),V(4.6,7.8,16.8),V(3.2,12.4,17.2),V(-2.8,15.8,14.4),V(-9.6,17.0,9.8),V(-15.2,13.8,5.8),V(-18.4,9.2,3.4),V(-17.0,5.2,1.4)
]);
const fbMat=new T.MeshStandardMaterial({color:0xe2835f,emissive:0xb63a24,emissiveIntensity:.8,roughness:.4,metalness:.3,transparent:true,opacity:.82});
const fbTube=new T.Mesh(new T.TubeGeometry(fbCurve,110,.09,8,false),fbMat);fbTube.castShadow=false;feedbackGroup.add(fbTube);
const fbGlow=new T.Mesh(new T.TubeGeometry(fbCurve,110,.24,8,false),new T.MeshBasicMaterial({color:0xff9a72,transparent:true,opacity:.13,depthWrite:false,blending:T.AdditiveBlending}));fbGlow.castShadow=false;feedbackGroup.add(fbGlow);
const fbHead=new T.Mesh(new T.ConeGeometry(.3,.74,12),fbMat);fbHead.position.copy(fbCurve.getPointAt(1));fbHead.quaternion.setFromUnitVectors(UP,fbCurve.getTangentAt(1));fbHead.castShadow=false;feedbackGroup.add(fbHead);
for(let i=1;i<13;i++){const u=i/13;const p=fbCurve.getPointAt(u),tan=fbCurve.getTangentAt(u);const ch=new T.Mesh(new T.ConeGeometry(.075,.22,7),fbMat);ch.position.copy(p);ch.quaternion.setFromUnitVectors(UP,tan);ch.castShadow=false;feedbackGroup.add(ch);}
const fbBeads=[];
for(let i=0;i<10;i++){const b=new T.Mesh(new T.SphereGeometry(.13,10,8),new T.MeshBasicMaterial({color:i%2?0xffd9a0:0xff7b4d,toneMapped:false,transparent:true,opacity:.9}));b.castShadow=false;feedbackGroup.add(b);fbBeads.push(b);}
const factory=K.group(root,0,0,0);factory.name='factory';
K.box(factory,-23,1.15,-2.5,12,2.3,9,M.brick);
K.box(factory,-23,3.55,-2.5,11.8,3.3,8.8,M.cream);
K.box(factory,-23,5.35,-2.5,12.2,.35,9.2,M.darkSteel);
for(let i=0;i<3;i++){
 const px=-27+i*4;
 const roof=K.box(factory,px,6.2,-2.5,3.95,.18,9.1,M.roof);roof.rotation.z=.17;
 K.box(factory,px+1.75,6.45,-2.5,.35,1.12,8.9,M.glassDark);
 K.box(factory,px-1.65,6.32,-2.5,.12,.65,8.7,M.cream);
}
for(const z of [-6.85,-2.5,1.85]){
 for(let i=0;i<3;i++){K.box(factory,-26.6+i*3.1,4.35,z+.02,1.8,1.0,.06,M.windowDark);K.box(factory,-26.6+i*3.1,4.35,z+.07,1.9,.07,.08,M.darkSteel);}
}
const glassLit=new T.MeshStandardMaterial({color:0xb9d8d2,emissive:0x5e8f88,emissiveIntensity:.32,roughness:.26,metalness:.14});
for(let i=0;i<3;i++){
 const px=-27+i*4;
 K.box(factory,px+1.75,6.52,-2.5,.32,.9,8.85,glassLit);
 K.cyl(factory,px-1.1,6.55,-5.2,.28,.32,1.05,M.darkSteel,8);K.cone(factory,px-1.1,7.12,-5.2,.36,.25,M.darkSteel,8);
 K.cyl(factory,px-1.1,6.55,0,.24,.28,.9,M.darkSteel,8);K.cone(factory,px-1.1,7.05,0,.32,.22,M.darkSteel,8);
}
for(const x of [-26.5,-23.5,-20.5]){K.acUnit(factory,x,6.55,1.2,.1);K.box(factory,x,6.72,1.2,.64,.12,.4,M.darkSteel);}
for(let i=0;i<9;i++){K.cyl(factory,-28.4+i*1.35,6.9,-2.1,.04,.05,1.0,M.darkSteel,6);}
K.line(factory,[[-28.4,7.55,-2.1],[-17.6,7.55,-2.1]],0x39423f,.7);
K.line(factory,[[-28.4,7.2,-2.1],[-17.6,7.2,-2.1]],0x39423f,.55);
K.cyl(factory,-17.4,8.7,-4.6,.28,.34,5.6,M.pipe,8);K.strut(factory,[-17.4,8.7,-4.6],[-17.4,6.8,-2.3],.28,M.pipe);
for(const x of [-27.6,-25.2,-22.8,-20.4,-18.0]){
 K.box(factory,x,2.55,2.04,.34,4.7,.16,M.cream);
 K.box(factory,x,4.62,2.11,.72,.12,.32,M.ledWarm).castShadow=false;
}
K.box(factory,-23,2.62,2.05,12,.16,.14,M.darkSteel);
for(const x of [-28.75,-17.25]){K.cyl(factory,x,2.4,2.06,.09,.1,4.8,M.darkSteel,8);K.cyl(factory,x,4.82,2.06,.12,.12,.24,M.darkSteel,8);}
K.box(factory,-20.6,4.4,5.2,7.2,.22,3.0,M.roof);
for(const x of [-23.6,-20.6,-17.6])K.cyl(factory,x,2.6,6.35,.09,.11,3.2,M.darkSteel,8);
for(const x of [-23.2,-20.6,-18.0])K.box(factory,x,4.22,5.9,.6,.08,.18,M.ledWarm).castShadow=false;
K.sign(factory,2.0,.55,K.signTex('装卸区','出厂货箱',{bg:'#17393c',fg:'#f5ead2',accent:'#e0a75c',border:false,size:125}),[-17.1,3.0,6.6],[0,Math.PI/2,0]);
for(const [x,z,mat] of [[-17.8,4.9,M.crateHome],[-18.8,4.9,M.crateGrain],[-17.8,4.05,M.crateDaily],[-19.1,4.05,M.crateFresh]]){const c=K.crate(factory,x,.65,z,.9,mat,.12);}
K.box(factory,-16.97,2.35,.5,.06,4.2,3.7,M.darkSteel);
K.box(factory,-16.92,2.25,.5,.1,3.7,3.15,M.corrugated);
K.box(factory,-16.86,2.3,.5,.08,3.6,3.1,M.rust?M.rust:M.corrugated);
for(let i=0;i<8;i++)K.box(factory,-16.8,1.0+i*.42,.5,.06,.12,3.2,M.hazard||M.cream);
K.sign(factory,5.6,1.35,K.signTex('城西生产厂','生产 · 创造产品',{bg:'#183b3b',fg:'#f6ecd5',accent:'#e0a75c'}),[-16.88,5.0,.5],[0,Math.PI/2,0]);
K.sign(factory,1.7,.6,K.signTex('第一车间','出厂货台',{bg:'#a6422c',fg:'#ffefd2',accent:'#f0c47a',border:false,size:150}),[-16.84,3.55,.5],[0,Math.PI/2,0]);
K.cyl(factory,-28.2,9.2,-6.2,1.05,1.25,18.4,M.brick,20);
for(const y of [2.8,7.0,11.2,15.4])K.cyl(factory,-28.2,y,-6.2,1.08,1.08,.38,M.cream,20);
K.cyl(factory,-28.2,18.55,-6.2,1.15,1.15,.28,M.darkSteel,20);
for(const [x,z] of [[-28.6,3.2],[-26.2,3.4]]){
 K.cyl(factory,x,3.7,z,1.75,1.75,7.4,M.corrugated,18);
 K.cone(factory,x,7.85,z,1.82,1.3,M.roof,18);
 for(let i=0;i<4;i++){const a=i/4*TAU;K.cyl(factory,x+Math.cos(a)*1.55,1.1,z+Math.sin(a)*1.55,.12,.14,2.2,M.darkSteel,6);}
}
const tank=K.cyl(factory,-29.5,2.7,1.0,1.45,1.45,4.8,M.cream,18);tank.rotation.z=Math.PI/2;tank.position.x=-29.5;tank.position.y=2.7;
K.box(factory,-29.5,1.0,.9,5.1,.5,1.2,M.darkSteel);
K.strut(factory,[-28.2,6.5,-6.2],[-26.2,7.8,-5.2],.13,M.pipe);K.strut(factory,[-26.2,7.8,-5.2],[-26.2,5.2,-2.5],.13,M.pipe);
for(const x of [-27,-23,-19]){K.cyl(factory,x,5.85,2.02,.13,.15,1.1,M.darkSteel,8);K.cyl(factory,x,6.45,2.02,.35,.22,.28,M.darkSteel,8);}
K.box(factory,-20.6,1.0,4.35,6.8,.85,1.8,M.concrete);
K.box(factory,-20.6,1.5,5.22,6.8,.15,1.0,M.darkSteel);
for(let i=0;i<4;i++)K.pallet(factory,-22.2+i*1.2,.48,5.35,.7);
for(const [x,z,y,mat,ry] of [[-18.9,5.45,.83,M.crateHome,0],[-18.1,5.45,.83,M.crateGrain,.1],[-19.6,5.45,.83,M.crateDaily,-.1]]){K.crate(factory,x,y,z,.75,mat,ry);}
const conveyor=K.group(factory,-16.25,1.25,.5);
K.box(conveyor,0,.02,0,3.4,.16,1.05,M.darkSteel);
for(let i=0;i<12;i++){const r=K.cyl(conveyor,-1.55+i*.28,.16,0,.07,.07,1.0,M.steel,8);r.rotation.x=Math.PI/2;}
K.box(conveyor,0,.32,.58,3.4,.08,.06,M.cyanLine||M.ledTeal);
K.box(conveyor,0,.32,-.58,3.4,.08,.06,M.ledTeal);
K.box(conveyor,0,.72,0,.18,1.2,.18,M.darkSteel);K.sign(conveyor,.9,.42,K.signTex('出厂',null,{bg:'#183b3b',fg:'#f6ecd5',accent:'#e0a75c',border:false,size:150}),[0,1.05,0],[0,Math.PI/2,0]);
const conveyorCrates=[];
for(let i=0;i<3;i++){const g=K.crate(factory,-17.4+i*1.15,1.75,.5,.72,[M.crateHome,M.crateGrain,M.crateDaily][i],.1);conveyorCrates.push(g);}
const productionBoardGroup=K.group(root,-16.84,0,-3.0);productionBoardGroup.rotation.y=Math.PI/2;
K.box(productionBoardGroup,0,3.25,.02,3.65,1.75,.14,M.signFrame);
const productionBoardDyn=K.dynamicTex(1024,512,drawProductionBoard);
const productionBoardMesh=K.plane(productionBoardGroup,3.3,1.55,new T.MeshBasicMaterial({map:productionBoardDyn.tex,toneMapped:false}),[0,3.25,.1],[0,0,0]);
productionBoardMesh.name='production-board';productionBoardMesh.castShadow=false;
K.group(factory,-24,0,4.6);
for(const x of [-27,-25,-23])K.truck(root,x,7.2,0,'出厂运输',1);
K.bench(factory,-25,4.3,0);K.bin(factory,-21,4.2);
for(const [x,z,r,c] of [[-19,3.8,.2,4],[-18,1.3,-.4,2],[-21,6.2,.7,6]])K.person(factory,x,0,z,{coat:c,helmet:true,vest:true,rot:r});
for(let i=0;i<6;i++)K.bollard(factory,-16.95+i*.9,3.9);
K.box(factory,-23.5,1.1,3.9,13,.14,.12,M.hazard||M.cream);

/* distribution centre */
const dist=K.group(root,0,0,0);dist.name='distribution-centre';
K.box(dist,0,1.05,-22,16,2.1,8,M.concrete);
K.box(dist,0,3.7,-22,15.8,3.2,7.8,M.teal);
K.box(dist,0,5.2,-22,16.2,.3,8.2,M.cream);
const dRoofL=K.box(dist,0,6.65,-24.0,16.2,.22,4.3,M.roof);dRoofL.rotation.x=-.2;
const dRoofR=K.box(dist,0,6.65,-20.0,16.2,.22,4.3,M.roof);dRoofR.rotation.x=.2;
for(let i=0;i<5;i++){K.box(dist,-6+i*3,5.6,-22.1,1.7,.5,.12,M.windowDark);}
for(let i=0;i<4;i++){const x=-6+i*4;
 const l=K.box(dist,x,7.0,-24.0,2.2,.08,1.3,glassLit);l.rotation.x=-.2;
 const r=K.box(dist,x,7.0,-20.0,2.2,.08,1.3,glassLit);r.rotation.x=.2;
}
for(const x of [-6,-2,2,6]){K.cyl(dist,x,8.35,-22,.22,.27,.9,M.darkSteel,8);K.cone(dist,x,8.84,-22,.3,.22,M.darkSteel,8);}
K.acUnit(dist,-6.5,8.2,-21,.2);K.acUnit(dist,5.4,8.2,-23.2,Math.PI);
for(let i=0;i<8;i++)K.cyl(dist,-7.5+i*2.15,8.45,-22,.04,.05,1.0,M.darkSteel,6);
K.line(dist,[[-8,8.95,-22],[8,8.95,-22]],0x39423f,.7);
for(const x of [-5.2,0,5.2]){
 K.box(dist,x,4.95,-17.9,3.2,.7,.1,glassLit);
 K.box(dist,x,4.95,-17.84,3.3,.08,.06,M.darkSteel);
}
for(const x of [-4,0,4])K.box(dist,x,4.44,-16.4,1.4,.07,.26,M.ledTeal).castShadow=false;
for(const x of [-5.2,0,5.2]){
 K.box(dist,x,1.9,-17.96,3.6,3.8,.08,M.darkSteel);
 K.box(dist,x,1.85,-17.9,3.25,3.45,.08,M.corrugated);
 for(let i=0;i<7;i++)K.box(dist,x,1.0+i*.32,-17.85,3.3,.08,.06,M.darkSteel);
 K.box(dist,x,.35,-17.8,3.6,.35,1.0,M.concrete);
}
K.sign(dist,8.0,1.45,K.signTex('物资分配中心','分配 · 工资与保障',{bg:'#17393c',fg:'#f5ead2',accent:'#63b3d0'}),[0,6.65,-17.95],[0,0,0]);
K.box(dist,0,6.65,-18.03,8.3,1.6,.12,M.signFrame);
for(const x of [-5.2,0,5.2])K.box(dist,x,3.95,-17.82,3.4,.16,.05,M.ledTeal);
const distCanopy=K.group(dist,0,0,-17.2);K.box(distCanopy,0,4.6,0,15.6,.16,2.6,M.roof);
for(const x of [-7.4,-3.7,0,3.7,7.4])K.cyl(distCanopy,x,2.3,1.1,.1,.12,4.6,M.darkSteel,8);
for(const x of [-5.2,0,5.2]){K.box(distCanopy,x,1.7,1.55,3.0,3.0,.8,M.cream);for(let i=0;i<3;i++)K.box(distCanopy,x-1.1+i*1.1,2.0,1.97,.8,1.1,.04,M.corrugated);}
K.truck(dist,-9,-18.7,Math.PI/2,'分配运输',2);
K.truck(dist,10,-19.2,-Math.PI/2,'城市配送',3);
const forklift=K.group(dist,-3.2,0,-16.1);
K.box(forklift,0,.65,0,1.3,.7,1.0,M.helmet);K.box(forklift,-.35,1.15,.1,.6,.8,.6,M.darkSteel);K.box(forklift,1.05,.45,0,.9,.12,.55,M.darkSteel);
for(const sx of [-.45,.45])for(const sz of [-.5,.5]){const w=K.cyl(forklift,sx,.22,sz,.2,.2,.14,M.black,10);w.rotation.x=Math.PI/2;}
const forklift2=K.group(dist,4.2,0,-16.6);K.box(forklift2,0,.55,0,1.1,.6,.9,M.cream);K.box(forklift2,.6,.4,0,.8,.1,.5,M.darkSteel);for(const sz of [-.4,.4]){const w=K.cyl(forklift2,0,.2,sz,.17,.17,.12,M.black,8);w.rotation.x=Math.PI/2;}
for(let i=0;i<8;i++){K.pallet(dist,-11.5+i*1.0,.15,-15.0,.7);K.crate(dist,-11.5+i*1.0,.52,-15.0,.63,[M.crateHome,M.crateDaily][i%2],i*.1);}
K.box(dist,-2.8,3.4,-14.4,6.0,.2,.2,M.signFrame);
K.cyl(dist,-2.8,1.85,-14.4,.09,.12,3.7,M.darkSteel,8);
const distDyn=K.dynamicTex(1024,512,drawDistributionBoard);
const distBoard=K.plane(dist,4.3,2.13,new T.MeshBasicMaterial({map:distDyn.tex,toneMapped:false}),[-2.8,3.78,-14.32],[0,0,0]);
distBoard.name='distribution-board';distBoard.castShadow=false;
K.box(dist,-2.8,3.78,-14.42,4.65,2.35,.1,M.signFrame);
K.box(dist,10.5,1.4,-23.5,5,2.8,3.2,M.cream);K.box(dist,10.5,2.9,-23.5,5.4,.2,3.6,M.roof);
K.sign(dist,3.0,.8,K.signTex('工资结算','社会保障',{bg:'#f0e5cc',fg:'#6a4a2d',accent:'#b94f36',border:false,size:120}),[10.5,2.25,-21.86],[0,0,0]);
K.box(dist,9.7,1.0,-21.85,1.0,1.0,.06,M.darkSteel);K.box(dist,11.3,1.0,-21.85,1.0,1.0,.06,M.darkSteel);
K.person(dist,10.1,0,-20.8,{coat:3,rot:0});K.person(dist,11.1,0,-20.9,{coat:5,rot:0,bag:true});
K.person(dist,-5.5,0,-15.5,{coat:2,helmet:true,vest:true,rot:1});
K.person(dist,2.6,0,-15.5,{coat:6,helmet:true,vest:true,rot:-.6});
K.person(dist,8.8,0,-15.8,{coat:4,clip:true,rot:2.2});
const sortBelt=K.group(dist,0,0,-14.6);sortBelt.name='sorting-belt';
K.box(sortBelt,0,1.12,0,1.15,.14,6.6,M.darkSteel);
for(let i=0;i<22;i++){const r=K.cyl(sortBelt,0,1.22,-3.1+i*.29,.065,.065,1.05,M.steel,8);r.rotation.z=Math.PI/2;}
K.box(sortBelt,.62,1.33,0,.07,.13,6.6,M.ledTeal);K.box(sortBelt,-.62,1.33,0,.07,.13,6.6,M.ledTeal);
for(const z of [-3.1,-1.5,0,1.5,3.1]){K.box(sortBelt,0,.6,z,1.3,.1,.1,M.darkSteel);K.strut(sortBelt,[-.55,.55,z],[-.55,1.1,z],.035,M.darkSteel);K.strut(sortBelt,[.55,.55,z],[.55,1.1,z],.035,M.darkSteel);}
K.sign(sortBelt,1.5,.45,K.signTex('分拣线',null,{bg:'#17393c',fg:'#f5ead2',accent:'#63b3d0',border:false,size:135}),[.8,1.8,0],[0,Math.PI/2,0]);
const sortCrates=[];
for(let i=0;i<3;i++){const c=K.crate(sortBelt,0,1.52,-2.2+i*2.0,.8,[M.crateHome,M.crateDaily,M.crateGrain][i],.06);sortCrates.push(c);}
K.person(dist,1.7,0,-14.4,{coat:1,helmet:true,vest:true,rot:-1.4});
for(let i=0;i<5;i++)K.bollard(dist,-8.5+i*1.4,3.3);

/* inventory yard */
const invGroup=K.group(root,0,0,0);invGroup.name='inventory-stack';
K.pallet(invGroup,-8,.15,-13.4,.9);
const invCrates=K.group(invGroup,0,0,0);invCrates.name='inventory-crates';
const invPositions=[];
for(let layer=0;layer<3;layer++)for(let row=0;row<3;row++)for(let col=0;col<4;col++)invPositions.push([-9.3+col*.64+layer*.05,.48+layer*.5,-13.95+row*.58+layer*.04]);
const invMats=[M.crateHome,M.crateGrain,M.crateDaily,M.crateFresh];
const invCrateMeshes=[];
for(let i=0;i<36;i++){
 const [x,y,z]=invPositions[i];const g=K.group(invCrates,x,y,z);g.rotation.y=(i%4)*.06-.09;
 const c=K.crate(g,0,0,0,.92,invMats[i%4],0);c.castShadow=false;g.visible=false;invCrateMeshes.push(g);
}
K.cyl(invGroup,-4.9,.55,-13.4,.08,.1,1.1,M.darkSteel,8);
const invDyn=K.dynamicTex(1024,512,drawInventoryBoard);
const invBoardGroup=K.group(root,-13.6,0,-12.6);invBoardGroup.rotation.y=.55;
K.cyl(invBoardGroup,0,1.5,0,.09,.12,3.0,M.darkSteel,8);K.cyl(invBoardGroup,2.8,1.5,0,.09,.12,3.0,M.darkSteel,8);
K.box(invBoardGroup,1.4,3.15,0,3.55,1.8,.14,M.signFrame);
const invBoard=K.plane(invBoardGroup,3.25,1.58,new T.MeshBasicMaterial({map:invDyn.tex,toneMapped:false}),[1.4,3.15,.1],[0,0,0]);invBoard.name='inventory-board';invBoard.castShadow=false;
K.sign(invGroup,2.6,.75,K.signTex('库存区','供给 − 需求',{bg:'#f1e5cb',fg:'#7d4b28',accent:'#b94f36',border:false,size:120}),[-8,3.3,-11.25],[0,0,0]).visible=false;

/* market */
const market=K.group(root,0,0,0);market.name='market';
K.box(market,22,.12,2,12.4,.24,10.4,M.concrete);
K.box(market,27.85,2.75,2,.32,5.5,9.9,M.cream);
K.box(market,26,2.6,-2.86,4,5.2,.3,M.cream);
K.box(market,26,2.6,6.86,4,5.2,.3,M.cream);
K.box(market,25.6,4.8,2,5.2,.28,10.1,M.woodDark);
for(let i=0;i<4;i++){const a=K.box(market,25.6,5.35,-2.0+i*2.8,5.3,.16,2.2,M.tileRoof);a.rotation.x=.12;}
for(const z of [-2.55,0,2,4.55,6.55])K.box(market,23.7,2.45,z,.22,4.7,.22,M.woodDark);
for(const z of [-2.55,0,2,4.55,6.55])K.box(market,16.25,2.45,z,.22,4.7,.22,M.woodDark);
K.box(market,16.4,4.55,2,.9,.6,4.2,M.darkSteel);
K.sign(market,2.9,.7,K.signTex(['鲜蔬果品','粮油副食','日用百货'][0],'诚信经营',{bg:'#f1e4c8',fg:'#7b3e27',accent:'#b94f36',border:false,size:105}),[16.0,2.65,-1.5],[0,-Math.PI/2,0]);
K.sign(market,2.9,.7,K.signTex('粮油副食','诚信经营',{bg:'#f1e4c8',fg:'#7b3e27',accent:'#e0a75c',border:false,size:105}),[16.0,2.65,2],[0,-Math.PI/2,0]);
K.sign(market,2.9,.7,K.signTex('日用百货','诚信经营',{bg:'#f1e4c8',fg:'#7b3e27',accent:'#64bda9',border:false,size:105}),[16.0,2.65,5.5],[0,-Math.PI/2,0]);
for(const z of [-1.5,2,5.5])K.cyl(market,16.1,3.55,z,.035,.045,.9,M.darkSteel,6);
K.sign(market,3.8,1.15,K.signTex('城东集市','交换 · 买卖',{bg:'#17393a',fg:'#f7ecd5',accent:'#64bda9'}),[15.94,4.85,2],[0,-Math.PI/2,0]);
// festoon lights over the open market street
for(let k=0;k<4;k++){
 const z=-2.1+k*2.6;const pts=[[16.2,4.3,z],[19.5,3.8,z+.3],[23.2,4.2,z],[27.2,4.0,z]];
 K.line(market,pts,0x8a6a42,.55);
 for(let b=0;b<6;b++){
  const u=(b+.5)/6;const x=16.2+u*11;const y=4.3-Math.sin(u*Math.PI)*.45;const bulb=K.sphere(market,x,y,z+Math.sin(u*Math.PI)*.18,.07,b%2?M.ledWarm:M.lantern,8);bulb.castShadow=false;
 }
}
const exchangeDyn=K.dynamicTex(1024,512,drawExchangeBoard);
const exchangeBoardGroup=K.group(root,15.6,0,4.3);exchangeBoardGroup.rotation.y=-Math.PI/2;
K.cyl(exchangeBoardGroup,-1.6,1.7,0,.075,.1,3.4,M.darkSteel,8);K.cyl(exchangeBoardGroup,1.6,1.7,0,.075,.1,3.4,M.darkSteel,8);
K.box(exchangeBoardGroup,0,3.35,0,3.7,1.95,.14,M.signFrame);
const exchangeBoard=K.plane(exchangeBoardGroup,3.45,1.72,new T.MeshBasicMaterial({map:exchangeDyn.tex,toneMapped:false}),[0,3.35,.1],[0,0,0]);exchangeBoard.name='exchange-board';exchangeBoard.castShadow=false;
// racks and stalls inside
for(const sx of [27.35,24.55]){
 const g=K.group(market,sx,0,2);
 for(const y of [.55,1.05,1.55,2.05])K.box(g,0,y,0,.55,.08,8.1,M.wood);
 for(const z of [-3.75,3.75])K.box(g,0,1.2,z,.12,2.45,.12,M.darkSteel);
 for(const z of [-2.6,-.8,1.0,2.8])K.box(g,0,1.22,z,.07,2.4,.07,M.darkSteel);
}
const stalls=[[-3.2,2.6,'#64bda9'],[.8,2.6,'#e0a75c'],[-3.2,5.8,'#b94f36'],[.8,5.8,'#63b3d0']];
for(const [sx,sz,color] of stalls){
 const g=K.group(market,22+sx,0,sz);
 K.box(g,0,.62,0,3.0,1.0,1.5,M.wood);
 const aw=K.box(g,0,2.4,0,3.3,.12,1.9,M.awningRed);aw.rotation.x=.08;
 for(const px of [-1.4,1.4])K.cyl(g,px,1.3,-.8,.06,.07,2.2,M.darkSteel,6);
 K.box(g,0,.98,.3,2.7,.08,.8,M.cream);
 K.sign(g,2.0,.52,K.signTex(['鲜蔬果品','粮油副食','日用百货','干货调料'][(Math.abs(sx*2+sz)|0)%4],'今日供应',{bg:'#f2e5c9',fg:'#6b4328',accent:color,border:false,size:95}),[0,2.9,.98],[0,0,0]);
}
const goodsGeometry=new T.BoxGeometry(.13,.17,.13);
const goodsMesh=K.instanced(market,goodsGeometry,new T.MeshStandardMaterial({color:0xffffff,roughness:.7,metalness:.03}),120);
goodsMesh.frustumCulled=false;const goodsDummy=new T.Object3D();
const goodsColors=[0xc4623f,0xd6a13f,0x7f9b56,0x5d8b9c,0xb2a46a,0xaa6b7f,0x8f6a4a,0xd9d0b8];
let goodsSeed=11;const gr=()=>{goodsSeed=(Math.imul(goodsSeed,1664525)+1013904223)>>>0;return goodsSeed/4294967296;};
for(let i=0;i<120;i++){
 const rack=i<72?27.22:24.42;
 const row=i%4,slot=Math.floor(i/4)%18;
 const z=-2.15+(slot%9)*1.03;const x=rack+(slot>8?.24:0);
 const y=.66+row*.5;
 goodsDummy.position.set(x,y,z);goodsDummy.rotation.set(0,gr()*TAU,0);goodsDummy.scale.set(1,1,1);goodsDummy.updateMatrix();goodsMesh.setMatrixAt(i,goodsDummy.matrix);goodsMesh.setColorAt(i,new T.Color(goodsColors[i%8]));
}
for(let i=0;i<18;i++){const g=K.group(market,17.1,0,-2.4+i*.46);g.rotation.y=gr()*.3-.15;K.sphere(g,0,1.16,0,.19,[M.goods2,M.goods1,M.goods0][i%3]);K.box(g,0,1.0,0,.55,.18,.42,M.crateFresh);}
for(let i=0;i<8;i++){const a=i/8*TAU;const l=K.sphere(market,16.6+Math.cos(a)*3.1,4.25+Math.sin(a)*.26,2+Math.sin(a)*3.1,.22,M.lantern,10);l.scale.y*=1.35;}
K.box(market,18.2,1.05,-3.8,2.5,.9,1.6,M.wood);
K.cyl(market,18.2,1.7,-3.8,.45,.45,.2,M.brass,14);
const scale=K.group(market,18.2,1.9,-3.8);K.box(scale,0,.2,0,.8,.12,.6,M.darkSteel);K.cyl(scale,0,.5,0,.05,.05,.5,M.brass,6);
const marketShoppers=[];
for(const [x,z,c] of [[19.8,1.2,0],[20.1,3.0,1],[18.2,4.8,2],[18.7,6.2,3],[19.5,-.4,4],[21.0,5.8,5]])marketShoppers.push(K.person(market,x,0,z,{coat:c,rot:-1.2,bag:c%2===0}));
K.person(market,18.9,0,1.5,{coat:2,rot:0,clip:true});
K.person(market,22.9,0,4.4,{coat:5,rot:Math.PI});
K.person(market,20.8,0,4.8,{coat:7,rot:.3});
const cart=K.group(market,15.4,0,8.6);cart.name='market-cart';
K.box(cart,0,.55,0,1.1,.16,1.8,M.wood);K.box(cart,0,.95,0,.9,.7,.9,M.awningGold);
for(const z of [-.7,.7]){const w=K.cyl(cart,-.6,.28,z,.3,.3,.08,M.darkSteel,10);w.rotation.z=Math.PI/2;}
for(const [x,z,m] of [[-.18,-.3,M.crateFresh],[.18,.2,M.crateGrain]])K.crate(cart,x,1.15,z,.62,m,.1);
K.crate(market,15.0,.35,-2.4,.8,M.crateFresh,.2);
K.crate(market,15.75,.35,-2.3,.72,M.crateGrain,-.15);
const stand=K.group(market,16.4,0,6.2);stand.rotation.y=-Math.PI/2;stand.name='produce-stand';
K.box(stand,0,.55,0,2.7,1.1,.95,M.wood);
K.box(stand,0,1.0,-.36,2.7,.12,.55,M.wood);K.box(stand,0,1.42,-.36,2.7,.12,.55,M.wood);
K.box(stand,0,1.85,-.36,2.7,.12,.55,M.wood);
for(const y of [1.12,1.54,1.96])for(let i=0;i<8;i++){const m=M['goods'+(i%8)];K.sphere(stand,-1.1+i*.31,y,-.36,.11,m,8);}
K.box(stand,0,2.45,0,2.9,.09,1.5,M.awningRed);K.box(stand,-1.42,1.6,0,.08,3.2,.08,M.darkSteel);K.box(stand,1.42,1.6,0,.08,3.2,.08,M.darkSteel);
K.sign(stand,1.9,.6,K.signTex('当季果蔬','明码标价 · 公平交易',{bg:'#f2e5c9',fg:'#7c3c27',accent:'#64bda9',border:false,size:105}),[0,2.1,.48],[0,0,0]);
K.person(market,16.4,0,7.2,{coat:3,rot:Math.PI});
K.person(market,15.2,0,6.6,{coat:6,rot:-2.0,bag:true});
K.box(market,27.6,2.2,2.0,1.2,.5,.06,M.signFrame);
K.sign(market,2.4,.7,K.signTex('公平交易','诚信经营',{bg:'#f2e5c9',fg:'#7c3c27',accent:'#64bda9',border:false,size:105}),[27.54,3.1,2.0],[0,-Math.PI/2,0]);

/* queue for unmet demand */
const queueGroup=K.group(root,0,0,0);queueGroup.name='unmet-queue';
for(let i=0;i<5;i++){K.cyl(queueGroup,13.1,.95,-3.0+i*1.5,.05,.07,1.8,M.darkSteel,6);K.sphere(queueGroup,13.1,1.9,-3.0+i*1.5,.06,M.brass,8);}
K.plane(queueGroup,1.7,7.8,M.queueStripe,[13.1,.075,1.0],[-Math.PI/2,0,0]);
const queuePeople=[];
for(let i=0;i<20;i++){
 const p=K.person(queueGroup,13.1,0,-3.0+i*.58,{coat:i%7,rot:Math.PI/2,basket:true,arms:false});p.visible=false;queuePeople.push(p);
}
const unmetDyn=K.dynamicTex(1024,512,drawUnmetBoard);
const unmetBoardGroup=K.group(root,12.4,0,7.4);unmetBoardGroup.rotation.y=.15;
K.cyl(unmetBoardGroup,0,1.4,0,.08,.1,2.8,M.darkSteel,8);K.cyl(unmetBoardGroup,3.2,1.4,0,.08,.1,2.8,M.darkSteel,8);
K.box(unmetBoardGroup,1.6,3.0,0,3.6,1.8,.14,M.signFrame);
const unmetBoard=K.plane(unmetBoardGroup,3.35,1.6,new T.MeshBasicMaterial({map:unmetDyn.tex,toneMapped:false}),[1.6,3.0,.1],[0,0,0]);unmetBoard.name='unmet-board';unmetBoard.castShadow=false;
K.sign(queueGroup,1.9,.6,K.signTex('需求队列','按序等待',{bg:'#f1e5cb',fg:'#7d3d2b',accent:'#b94f36',border:false,size:110}),[13.1,2.4,-4.1],[0,0,0]);

/* residential quarter */
const res=K.group(root,0,0,0);res.name='residential';
const solarMat=new T.MeshStandardMaterial({color:0x243b53,metalness:.55,roughness:.28});
function roofDetails(x,z,w,d,h,variant,kind){
 const g=K.group(root,x,0,z);
 K.plane(g,w*.94,d*.94,M.concrete,[0,h+.02,0],[-Math.PI/2,0,0]);
 K.box(g,0,h+.23,-d/2+.14,w,.46,.26,M.concrete);
 K.box(g,0,h+.23,d/2-.14,w,.46,.26,M.concrete);
 K.box(g,-w/2+.14,h+.23,0,.26,.46,d,M.concrete);
 K.box(g,w/2-.14,h+.23,0,.26,.46,d,M.concrete);
 K.box(g,w*.22,h+.62,d*.18,2.3,1.25,2.1,M.cream);K.box(g,w*.22,h+1.27,d*.18,2.5,.12,2.3,M.roof);
 for(const [px,pz] of [[-.5,-.45],[.5,-.45],[-.5,.45],[.5,.45]])K.cyl(g,-w*.24+px*.42,h+.35,d*.15+pz*.3,.035,.04,.75,M.darkSteel,6);
 K.cyl(g,-w*.24,h+.9,d*.15,.62,.72,1.25,M.teal,12);
 K.cyl(g,-w*.24,h+1.55,d*.15,.5,.42,.14,M.darkSteel,12);
 for(let i=0;i<2;i++){const p=K.box(g,-.8+i*2.1,h+.24,-d*.2,2.0,.06,1.15,solarMat);p.rotation.x=.28;}
 K.acUnit(g,w*.05,h+.35,-d*.3,0);K.acUnit(g,w*.16,h+.35,d*.26,Math.PI/2);
 K.cyl(g,-w*.04,h+.5,d*.02,.19,.23,.9,M.darkSteel,8);
 K.cone(g,-w*.04,h+1.02,d*.02,.25,.22,M.darkSteel,8);
 K.cyl(g,-w*.34,h+1.3,-d*.3,.028,.04,2.7,M.darkSteel,5);
 if(kind==='res'){
  K.plane(g,w*.4,.4,M.grass,[w*.28,h+.03,-d*.18],[-Math.PI/2,0,0]);
  for(const [bx,bz] of [[w*.2,-d*.2],[w*.32,-d*.28]])K.sphere(g,bx,h+.35,bz,.32,M.foliageDark,8);
 }
}
function apartment(x,z,w,d,h,variant){
 const mats=[M.facade0,M.facade1,M.facade2];
 const f=mats[variant%3].clone();f.color.setHex([0xffffff,0xe7d3ba,0xd9e0d2][variant%3]);
 const matArray=[f,f,M.roof,M.roof,f,f];
 K.box(res,x,h/2,z,w,h,d,matArray);
 K.box(res,x,h+.55,z,w*.4,1.1,d*.4,M.cream);
 K.cyl(res,x+w*.22,h+1.0,z-d*.18,.8,.9,1.5,M.teal,12);
 for(const px of [-w*.35,w*.3])K.acUnit(res,x+px,h+.3,z-d*.15,0);
 K.cyl(res,x-w*.3,h+1.9,z+d*.2,.06,.08,3.8,M.darkSteel,6);
 for(let fl=0;fl<Math.floor((h-3)/2.6);fl++){
  const y=3.2+fl*2.6;
  for(let c=0;c<3;c++){
   const px=x-w/2+1.7+c*(w-3.4)/2;
   const bal=K.balcony(res,px,y,z-d/2-.02,w*.22,0);
   if((fl+c+variant)%4===0){const cloth=K.plane(res,.7,.45,variant%2?M.awningTeal:M.awningGold,[px-.2,y+.35,z-d/2-.5],[0,0,.05]);cloth.castShadow=false;}
  }
  for(let c=0;c<2;c++){
   const pz=z-d/2+1.8+c*(d-3.6);
   const bal=K.balcony(res,x+w/2+.02,y,pz,w*.2,-Math.PI/2);
   if((fl+c+variant)%5===0){const cloth=K.plane(res,.62,.4,M.awningGold,[x+w/2+.55,y+.32,pz],[0,Math.PI/2,.04]);cloth.castShadow=false;}
  }
 }
 K.box(res,x-w*.2,1.2,z-d/2-.45,w*.5,.35,1.0,M.cream);
 K.box(res,x+w*.3,1.4,z-d/2-.35,w*.28,.18,.8,M.awningRed);
 const entrance=K.sign(res,2.1,.55,K.signTex('梧桐里 '+(variant+1)+' 号楼',null,{bg:'#f1e5cb',fg:'#5e432b',accent:'#84bf74',border:false,size:105}),[x-w*.2,2.4,z-d/2-.49],[0,Math.PI,0]);
 roofDetails(x,z,w,d,h,variant,'res');
 return {x,z,w,d,h};
}
const blocks=[apartment(-3,24,10,8,20,0),apartment(10,24,9,8,17,1),apartment(-14,25,8,9,15,2)];
K.box(res,-15.5,1.3,18.0,6,2.6,3.2,M.cream);K.box(res,-15.5,2.55,18,6.4,.2,3.6,M.awningTeal);
K.sign(res,3.0,.8,K.signTex('社区便民店','日用百货',{bg:'#f1e5cb',fg:'#6b4328',accent:'#64bda9',border:false,size:110}),[-15.5,2.05,16.38],[0,Math.PI,0]);
K.plane(res,.9,2.0,M.glassDark,[-15.5,1.2,16.37],[0,Math.PI,0]);
K.box(res,0,2.95,13.8,10.4,.45,.45,M.woodDark);
for(const x of [-4.6,4.6])K.box(res,x,1.65,13.8,.4,3.3,.4,M.woodDark);
K.sign(res,4.8,1.05,K.signTex('梧桐里社区','消费 · 生活',{bg:'#17393a',fg:'#f6ecd5',accent:'#84bf74'}),[0,3.72,13.56],[0,Math.PI,0]);
const playground=K.group(res,-7,0,17);
K.box(playground,0,.4,0,2.6,.8,.5,M.wood);K.box(playground,1.05,1.0,0,1.1,.18,.5,M.awningGold);K.strut(playground,[-1.1,.8,0],[-.1,1.9,0],.06,M.darkSteel);
for(const x of [-.3,.3])K.strut(playground,[x,.6,0],[x,1.9,0],.02,M.darkSteel);
K.cyl(playground,-3.2,.55,0,.06,.07,1.1,M.darkSteel,6);K.cyl(playground,-4.4,.55,0,.06,.07,1.1,M.darkSteel,6);K.box(playground,-3.8,.5,0,1.4,.08,.1,M.wood);
for(const [x,z,r] of [[-6.5,15.6,.6],[-11,17.5,.5],[2.5,16.2,.55],[7,18,.5]])K.bench(res,x,z,r);
for(const [x,z] of [[-11,20],[-5,17.7],[2,18.2],[7,20],[-17,19],[14,19]])K.tree(root,x,z,1.05,Math.abs(x|0)%3);
K.person(res,-4,0,15.6,{coat:1,rot:.4,bag:true});K.person(res,-1,0,14.9,{coat:4,rot:2.2,bag:true});K.person(res,2.2,0,15.5,{coat:6,rot:-.8,bag:true});
const residents=[];
for(let i=0;i<8;i++){const p=K.person(res,-3.6+i*.9,0,16.1,{coat:i%7,rot:1.2-i*.2,bag:i%2===0});residents.push(p);}
K.bike(res,7.7,14.6,-1);K.bike(res,8.3,14.6,-1.05);
// capacity gauge
const capGroup=K.group(root,-6,0,15.6);capGroup.name='capacity-gauge';capGroup.rotation.y=2.55;
K.cyl(capGroup,-2.2,1.0,0,.1,.13,2.0,M.darkSteel,8);K.cyl(capGroup,2.2,1.0,0,.1,.13,2.0,M.darkSteel,8);
K.box(capGroup,0,3.4,0,5.9,3.1,.2,M.signFrame);
const capDyn=K.dynamicTex(1024,512,drawCapacityBoard);
const capBoard=K.plane(capGroup,5.6,2.8,new T.MeshBasicMaterial({map:capDyn.tex,toneMapped:false}),[0,3.4,.11],[0,0,0]);capBoard.name='capacity-board';capBoard.castShadow=false;
K.box(capGroup,-2.49,3.335,.16,.62,1.65,.05,new T.MeshStandardMaterial({color:0x3b6e66,emissive:0x2b7d6d,emissiveIntensity:.5,roughness:.4})).name='capacity-track';
const capacityBar=K.box(capGroup,-2.49,2.53,.21,.44,1.0,.06,new T.MeshStandardMaterial({color:0x7fe0c3,emissive:0x2fa889,emissiveIntensity:1.1,roughness:.28,metalness:.1}));capacityBar.name='capacity-bar';capacityBar.castShadow=false;
K.box(capGroup,0,5.02,0,5.95,.12,.2,M.ledTeal).castShadow=false;
for(const y of [2.65,3.05,3.45,3.85])K.box(capGroup,-2.49,y,.18,.78,.035,.05,M.ledTeal).castShadow=false;

/* backdrop city */
function facadeFor(kind,variant){return (kind==='commercial'?[M.commercial0,M.commercial1,M.commercial2]:kind==='distant'?[M.distant0,M.distant1,M.distant2]:[M.facade0,M.facade1,M.facade2])[variant%3];}
function addBuilding(x,z,w,d,h,variant,kind,rot){
 const f=facadeFor(kind,variant).clone();f.color.setHex([0xffffff,0xe7d4be,0xd6e0d6,0xd8dde2][Math.abs((x*3+z*5)|0)%4]);
 const matArray=[f,f,M.roof,M.roof,f,f];
 K.box(root,x,h/2,z,w,h,d,matArray,rot||0);
 K.box(root,x,h+.35,z,w*.55,.7,d*.5,M.cream);
 K.box(root,x,1.15,z,w+.08,.2,d+.08,[M.teal,M.redPaint,M.awningGold][Math.abs((x+z)|0)%3]);
 roofDetails(x,z,w,d,h,variant,'mid');
 if((variant+ (x|0))%2===0)K.cyl(root,x+w*.25,h+.8,z-d*.2,.65,.7,1.3,M.teal,10);
 if((variant+(z|0))%3===0)K.cyl(root,x-w*.28,h+1.2,z+d*.1,.05,.07,2.4,M.darkSteel,6);
 for(const px of [-.25,.2])K.acUnit(root,x+w*px,h+.35,z-d*.28,.1);
 if(kind==='commercial'){
  const side=Math.abs(x)>Math.abs(z)?(x>0?'w':'e'):(z>0?'n':'s');
  const text=['长乐旅社','百味茶楼','为民药房','人民邮电','新华书店','永乐影院','城东小学','五金商行','四季布庄','青年理发','粮油店','社区诊所'][Math.abs(x*3+z*5|0)%12];
  const signX=side==='w'?x-w/2-.03:side==='e'?x+w/2+.03:x;
  const signZ=side==='n'?z-d/2-.03:side==='s'?z+d/2+.03:z;
  const rotSign=side==='e'?Math.PI/2:side==='w'?-Math.PI/2:side==='n'?Math.PI:0;
  const sx=side==='e'||side==='w'?signZ:signX;const sz=side==='n'||side==='s'?signX:signZ;
  const signPlane=K.sign(root,3.2,.85,K.signTex(text,'临街商户',{bg:'#f0e4cb',fg:'#6b4328',accent:'#c08a42',border:false,size:100}),[signX,h*.28,signZ],[0,rotSign,0]);signPlane.castShadow=false;
  const aw=K.box(root,signX,h*.19,signZ, w*.7,.18,1.1, M.awningRed);aw.rotation.y=rotSign;
 }
 return {x,z,w,d,h};
}
const mid=[
 [-36,8,10,12,17,0,'commercial'],[-38,-6,9,11,21,1,'commercial'],[-35,20,8,10,13,2,'commercial'],
 [-20,-42,12,10,16,0,'commercial'],[0,-44,11,9,18,1,'commercial'],[18,-43,11,10,13,2,'commercial'],
 [-24,50,11,9,16,1,'commercial'],[0,52,10,9,18,2,'commercial'],[24,50,10,9,14,0,'commercial'],
 [24,-25,8,9,14,2,'commercial'],[-26,-27,9,9,16,0,'commercial']
];
for(const b of mid)addBuilding(b[0],b[1],b[2],b[3],b[4],b[5],b[6]);
const distant=[];
for(let i=0;i<28;i++){
 const a=i/28*TAU+.08;const r=46+((i*13)%9)*2.4;
 distant.push([Math.cos(a)*r,Math.sin(a)*r,7+((i*7)%5),8+((i*5)%4),10+((i*17)%6)*4.2,i%3]);
}
for(let di=0;di<distant.length;di++){
 const b=distant[di];let bx=b[0];const bz=b[1],w=b[2],d=b[3],h=b[4],v=b[5];
 if(bx>41&&bx<55)bx=56+(di%6)*1.2;
 K.box(root,bx,h/2,bz,w,h,d,[facadeFor('distant',v),facadeFor('distant',v),M.roof,M.roof,facadeFor('distant',v),facadeFor('distant',v)]);
 if(di%3===0){K.cyl(root,bx,h+.8,bz,.06,.09,2.6,M.darkSteel,6);const light=K.sphere(root,bx,h+2.2,bz,.09,M.ledRed);light.castShadow=false;}
}
const towers=[[-34,-52,9,9,24,0],[-18,-54,8,8,20,1],[-2,-55,10,9,28,2],[15,-53,8,8,22,0],[30,-51,8,8,18,1],[43,-40,8,8,26,2],[56,-28,9,9,24,0],[58,-8,8,8,34,1],[57,10,9,9,28,2],[56,28,8,8,32,0],[44,37,8,8,26,1],[28,47,9,9,30,2],[10,48,8,8,24,0],[-8,48,10,9,32,1],[-26,46,8,8,26,2],[-42,34,9,9,30,0],[-46,10,8,8,34,1],[-45,-8,9,9,26,2],[-42,-28,8,8,30,0]];
const towerTints=[0xffffff,0xe7d4be,0xd6e0d6,0xd8dde2,0xefdfc6];
for(let i=0;i<towers.length;i++){
 const t=towers[i],tx=t[0],tz=t[1],tw=t[2],td=t[3],th=t[4];
 const f=facadeFor('distant',t[5]).clone();f.color.setHex(towerTints[i%towerTints.length]);
 K.box(root,tx,th/2,tz,tw,th,td,[f,f,M.roof,M.roof,f,f]);
 K.box(root,tx,th+.4,tz,tw*.6,.8,td*.6,M.concrete);
 K.cyl(root,tx+tw*.22,th+.8,tz-td*.2,.05,.08,3.4,M.darkSteel,6);
 if(i%2===0){const l=K.sphere(root,tx+tw*.22,th+2.6,tz-td*.2,.1,M.ledRed);l.castShadow=false;}
 K.box(root,tx,1.1,tz,tw+.06,.16,td+.06,[M.cream,M.teal,M.awningGold][i%3]);
}
// landmark tower and crane
const tower=K.group(root,37,0,-32);tower.name='city-tower';
K.cyl(tower,0,15,0,1.1,2.0,30,M.cream,16);
K.cyl(tower,0,30.5,0,2.5,2.2,.8,M.darkSteel,16);
K.cyl(tower,0,36,0,.16,.3,10,M.darkSteel,8);
K.sphere(tower,0,41.2,0,.18,M.ledRed,10);
K.torus(tower,0,21,0,2.1,.08,M.ledTeal,[Math.PI/2,0,0]);
const crane=K.group(root,-38,0,-25);
K.box(crane,0,12,0,1.3,24,1.3,M.helmet||M.steel);K.box(crane,8,23.5,0,18,.55,.7,M.helmet||M.steel);K.box(crane,-4,23.5,0,6,.4,.6,M.steel);
K.cyl(crane,-8,17.5,0,.3,.5,3.5,M.concrete,8);K.line(crane,[[8,23.3,0],[8,8,0]],0x2d3536,.7);K.box(crane,8,7.8,0,1.2,.5,1.2,M.darkSteel);

/* billboards */
const billboard=K.group(root,38,0,-16);billboard.rotation.y=-Math.PI/2;
K.cyl(billboard,-2.4,4.6,0,.12,.16,9.2,M.darkSteel,8);K.cyl(billboard,2.4,4.6,0,.12,.16,9.2,M.darkSteel,8);
K.box(billboard,0,8.2,0,5.0,2.0,.25,M.signFrame);
K.sign(billboard,4.7,1.78,K.signTex('畅通经济循环','生产 · 分配 · 交换 · 消费',{bg:'#17393a',fg:'#f6ecd5',accent:'#e0a75c'}),[0,8.2,.15],[0,0,0]);
const billboard2=K.group(root,-36,0,14);billboard2.rotation.y=Math.PI/2;
K.cyl(billboard2,-2.4,4.5,0,.1,.14,9,M.darkSteel,8);K.cyl(billboard2,2.4,4.5,0,.1,.14,9,M.darkSteel,8);
K.box(billboard2,0,8.1,0,6.6,2.7,.22,M.signFrame);
K.sign(billboard2,6.2,2.4,K.signTex('有效市场 · 有为政府','各环节相互衔接',{bg:'#f1e5cb',fg:'#6b4328',accent:'#64bda9'}),[0,8.1,.14],[0,0,0]);

/* stage teaching boards */
const stageGroups={};

/* dynamic boards update */
function drawProductionBoard(x,w,h){
 const bg='#203c39';x.fillStyle=bg;x.fillRect(0,0,w,h);x.fillStyle='#e0a75c';x.fillRect(0,0,w,16);
 x.strokeStyle='rgba(240,220,180,.4)';x.lineWidth=4;x.strokeRect(12,12,w-24,h-24);
 x.textAlign='left';x.fillStyle='#f4ead2';x.font='700 50px "Microsoft YaHei",sans-serif';x.fillText('出厂 · 生产数量',46,96);
 x.fillStyle='#ffcd82';x.font='800 190px "Microsoft YaHei",sans-serif';x.fillText(String(ui.supply),46,310);
 x.fillStyle='#f4ead2';x.font='700 62px "Microsoft YaHei",sans-serif';x.fillText('件',390,302);
 x.fillStyle='rgba(245,235,214,.75)';x.font='600 38px "Microsoft YaHei",sans-serif';x.fillText('生产决定消费的对象、方式、质量和水平',46,400);
 x.fillStyle='rgba(245,235,214,.5)';x.font='600 30px "Microsoft YaHei",sans-serif';x.fillText('供给数量 · 课堂情境',46,456);
}
function drawDistributionBoard(x,w,h){
 x.fillStyle='#17393c';x.fillRect(0,0,w,h);x.fillStyle='#63b3d0';x.fillRect(0,0,w,16);
 x.strokeStyle='rgba(200,230,230,.35)';x.lineWidth=4;x.strokeRect(12,12,w-24,h-24);
 x.fillStyle='#eaf8f1';x.font='700 46px "Microsoft YaHei",sans-serif';x.textAlign='left';x.fillText('分配调度 · 课堂情境',46,88);
 x.fillStyle='rgba(220,245,238,.7)';x.font='600 34px "Microsoft YaHei",sans-serif';x.fillText('居民收入指数',46,158);
 x.fillStyle='#9fe0d4';x.font='800 86px "Microsoft YaHei",sans-serif';x.fillText(String(ui.income),250,166);
 x.fillStyle='rgba(220,245,238,.7)';x.font='600 34px "Microsoft YaHei",sans-serif';x.fillText('储蓄比例',46,232);
 x.fillStyle='#9fe0d4';x.font='800 86px "Microsoft YaHei",sans-serif';x.fillText(ui.saving+'%',250,240);
 x.strokeStyle='rgba(200,230,230,.3)';x.beginPath();x.moveTo(46,272);x.lineTo(w-46,272);x.stroke();
 x.fillStyle='rgba(220,245,238,.8)';x.font='600 34px "Microsoft YaHei",sans-serif';x.fillText('消费能力指数',46,326);
 x.fillStyle='#ffd38d';x.font='800 100px "Microsoft YaHei",sans-serif';x.fillText(ui.capacity.toFixed(1),350,334);
 x.fillStyle='rgba(220,245,238,.62)';x.font='600 28px "Microsoft YaHei",sans-serif';x.fillText('= 收入 ×（1 − 储蓄）',46,402);
 x.fillStyle='rgba(220,245,238,.45)';x.font='600 26px "Microsoft YaHei",sans-serif';x.fillText('方向变化 · 非宏观经济计量模型',46,456);
}
function drawExchangeBoard(x,w,h){
 x.fillStyle='#163b39';x.fillRect(0,0,w,h);x.fillStyle='#64bda9';x.fillRect(0,0,w,16);
 x.strokeStyle='rgba(200,235,225,.35)';x.lineWidth=4;x.strokeRect(12,12,w-24,h-24);
 x.textAlign='center';x.fillStyle='#f2ecd9';x.font='700 44px "Microsoft YaHei",sans-serif';x.fillText('交换 · 今日供需（课堂情境）',w/2,82);
 const col=w/2;
 x.fillStyle='rgba(190,235,225,.72)';x.font='600 34px "Microsoft YaHei",sans-serif';x.fillText('供给数量',col*.5,156);x.fillText('意愿需求',col*1.5,156);
 x.fillStyle='#9fe0d4';x.font='800 108px "Microsoft YaHei",sans-serif';x.fillText(String(ui.supply),col*.5,270);x.fillText(String(ui.demand),col*1.5,270);
 x.fillStyle='rgba(230,245,238,.6)';x.font='600 30px "Microsoft YaHei",sans-serif';x.fillText('件',col*.5+140,262);x.fillText('件',col*1.5+140,262);
 x.strokeStyle='rgba(200,230,225,.28)';x.beginPath();x.moveTo(col,120);x.lineTo(col,300);x.stroke();
 x.fillStyle='#f5d58e';x.font='700 38px "Microsoft YaHei",sans-serif';x.fillText(ui.inventory>0?'出现库存':ui.unmet>0?'出现未满足需求':'供需数量相等',w/2,370);
 x.fillStyle='rgba(220,240,235,.55)';x.font='600 28px "Microsoft YaHei",sans-serif';x.fillText('不模拟实际价格 · 不作价格预测',w/2,432);
}
function drawCapacityBoard(x,w,h){
 x.fillStyle='#f2e7cf';x.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){x.fillStyle='rgba(130,105,70,.03)';x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1);}
 x.strokeStyle='rgba(95,80,50,.35)';x.lineWidth=4;x.strokeRect(10,10,w-20,h-20);
 x.fillStyle='#216d6b';x.font='700 44px "Microsoft YaHei",sans-serif';x.textAlign='left';x.fillText('居民消费能力指数 · 课堂情境',46,78);
 x.fillStyle='#b94f36';x.font='800 132px "Microsoft YaHei",sans-serif';x.fillText(ui.capacity.toFixed(1),418,246);
 x.fillStyle='#8a6a4c';x.font='700 38px "Microsoft YaHei",sans-serif';x.fillText('指数',760,240);
 x.fillStyle='#2c3930';x.font='700 46px "Microsoft YaHei",sans-serif';x.fillText('收入 ×（1 − 储蓄比例）',418,338);
 x.fillStyle='#6a5a41';x.font='600 32px "Microsoft YaHei",sans-serif';x.fillText('当前：收入 '+ui.income+' · 储蓄 '+ui.saving+'%',418,398);
 x.strokeStyle='rgba(95,80,50,.3)';x.lineWidth=3;x.beginPath();x.moveTo(46,442);x.lineTo(w-46,442);x.stroke();
 x.fillStyle='#7a6748';x.font='600 26px "Microsoft YaHei",sans-serif';x.fillText('消费能力随收入与储蓄安排变化，用于课堂比较',46,484);
 // gauge track (painted); the 3D bar sits in front of it
 x.strokeStyle='rgba(60,85,75,.5)';x.lineWidth=4;x.strokeRect(110,118,150,300);
 x.strokeStyle='rgba(60,85,75,.25)';for(let i=1;i<8;i++){x.beginPath();x.moveTo(110,118+i*37.5);x.lineTo(150,118+i*37.5);x.stroke();}
 x.fillStyle='#6a5a41';x.font='600 22px "Microsoft YaHei",sans-serif';x.fillText('100',272,132);x.fillText('0',272,420);
}
function drawInventoryBoard(x,w,h){
 x.fillStyle='#1e3a38';x.fillRect(0,0,w,h);x.fillStyle='#e0a75c';x.fillRect(0,0,w,16);
 x.strokeStyle='rgba(235,215,175,.4)';x.lineWidth=4;x.strokeRect(12,12,w-24,h-24);
 x.fillStyle='#f3e7cd';x.textAlign='left';x.font='700 50px "Microsoft YaHei",sans-serif';x.fillText('库存区',46,92);
 x.fillStyle='#ffcd82';x.font='800 220px "Microsoft YaHei",sans-serif';x.fillText(String(ui.inventory),46,330);
 x.fillStyle='#f3e7cd';x.font='700 70px "Microsoft YaHei",sans-serif';x.fillText('件',410,320);
 x.fillStyle='rgba(245,235,215,.75)';x.font='600 38px "Microsoft YaHei",sans-serif';x.fillText('库存 = 供给 − 意愿需求',46,410);
 x.fillStyle='rgba(245,235,215,.45)';x.font='600 28px "Microsoft YaHei",sans-serif';x.fillText('供给大于需求时，货箱堆起来',46,458);
}
function drawUnmetBoard(x,w,h){
 x.fillStyle='#3a2620';x.fillRect(0,0,w,h);x.fillStyle='#e0654a';x.fillRect(0,0,w,16);
 x.strokeStyle='rgba(240,215,180,.4)';x.lineWidth=4;x.strokeRect(12,12,w-24,h-24);
 x.fillStyle='#f7ead3';x.textAlign='left';x.font='700 48px "Microsoft YaHei",sans-serif';x.fillText('未满足需求',46,88);
 x.fillStyle='#ffb68f';x.font='800 220px "Microsoft YaHei",sans-serif';x.fillText(String(ui.unmet),46,326);
 x.fillStyle='#f7ead3';x.font='700 70px "Microsoft YaHei",sans-serif';x.fillText('件',410,316);
 x.fillStyle='rgba(250,230,210,.75)';x.font='600 38px "Microsoft YaHei",sans-serif';x.fillText('未满足需求 = 意愿需求 − 供给',46,408);
 x.fillStyle='rgba(250,230,210,.45)';x.font='600 28px "Microsoft YaHei",sans-serif';x.fillText('意愿需求不等于购买力',46,456);
}
function refreshBoards(){
 productionBoardDyn.draw();distDyn.draw();exchangeDyn.draw();invDyn.draw();unmetDyn.draw();capDyn.draw();
 productionBoardMesh.userData.value=ui.supply;
 distBoard.userData.value=+ui.capacity.toFixed(1);
 exchangeBoard.userData.value=ui.supply+'/'+ui.demand;
 invBoard.userData.value=ui.inventory;
 unmetBoard.userData.value=ui.unmet;
 capBoard.userData.value=+ui.capacity.toFixed(1);
}
function setBar(){
 const ratio=Math.max(0,Math.min(100,ui.capacity))/100;
 const height=.2+ratio*1.42;
 capacityBar.scale.y=height;capacityBar.position.y=2.53+height/2;
}
refreshBoards();setBar();

/* labels */
const over1=L('城西生产厂',-15.5,7.6,0,0,'');
const over2=L('物资分配中心',0,8.4,-11.5,0,'');
const over3=L('城东集市',15.5,7.6,0,0,'');
const over4=L('梧桐里社区',0,7.6,11.5,0,'');
const over5=L('环轨常亮 · 四环节相连',0,4.2,0,0,'');
L('生产车间 · 出厂货箱',-15.5,3.8,1.6,1);
L('分配调度 · 收入与储蓄',-3.4,5.95,-13.4,2);
L('集市与货架 · 交换',19.5,5.6,1.8,3);
L('未满足需求队列',11.2,3.0,.4,3);
L('消费能力仪表',-6.6,6.3,16.4,4);
L('消费是生产的目的',3,9.2,21.5,4);
L('库存区：供给 − 需求',-7.5,5.4,-13.2,5);
L('未满足需求：需求 − 供给',13.0,4.4,7.4,5);
L('反馈箭头 · 消费 → 生产',-8,11.2,8.8,5);
L('生产',-15.5,6.0,0,6);
L('分配',0,7.2,-11.5,6);
L('交换',15.5,6.0,0,6);
L('消费',0,6.0,11.5,6);
L('反馈：消费反作用于生产',-8,11.4,8.8,6);

/* moving elements */
const smokeSprites=[];
const movingTruck=K.truck(root,28,1.6,0,'配送',2);movingTruck.name='moving-truck';
for(let i=0;i<6;i++){const s=new T.Sprite(M.smoke.clone());s.material.opacity=.22+i*.025;s.scale.set(2.4+i*.5,2.4+i*.5,1);s.position.set(-28.2,18.6+i*1.4,-6.2);root.add(s);smokeSprites.push(s);}

const stageKey=['','production','distribution','exchange','consumption','feedback','loop'];
const targets=[
 {target:[0,3,0],distance:70,azimuth:.55,polar:.88},
 {target:[-21,4,0],distance:28,azimuth:.55,polar:1.25},
 {target:[-1.2,5.2,-18],distance:32,azimuth:.15,polar:1.3},
 {target:[17.2,3.7,3.4],distance:27,azimuth:-1.08,polar:1.31},
 {target:[0,7.5,20],distance:42,azimuth:2.5,polar:1.18},
 {target:[0,6,2],distance:52,azimuth:.78,polar:.9},
 {target:[0,4.4,1.8],distance:80,azimuth:1.02,polar:.68}
];
if(innerWidth<=700){
 const mobileScale=[1,.9,.72,.62,.85,1,1];
 targets.forEach((t,i)=>{t.polar=Math.max(.66,t.polar*.88);t.distance*=mobileScale[i];});
 targets[1].azimuth=1.2;targets[2].azimuth=-.42;targets[3].azimuth=-1.42;
}
function setStage(i){
 for(const key of Object.keys(stageGroups))stageGroups[key].visible=(key===stageKey[i]);
 feedbackGroup.visible=(i===0||i===5||i===6);
 fbMat.emissiveIntensity=(i===5||i===6)?2.2:1.1;
 fbMat.opacity=(i===5||i===6)?.97:.9;
 productionBoardGroup.visible=(i===0||i===1||i===6);
 invBoardGroup.visible=(i===0||i===5||i===6);
 unmetBoardGroup.visible=(i===0||i===3||i===5||i===6);
 exchangeBoardGroup.visible=(i===0||i===3||i===6);
 if(renderer&&renderer.shadowMap)renderer.shadowMap.needsUpdate=true;
}
let last={supply:-1,demand:-1,income:-1,saving:-1};
const dummy=new T.Object3D();
function update(time,dt,state){
 time=time||0;const values=(state&&state.values)||{};
 const supply=values.production===undefined?80:values.production;
 const demand=values.demand===undefined?80:values.demand;
 const income=values.income===undefined?70:values.income;
 const saving=values.saving===undefined?20:values.saving;
 if(supply!==last.supply||demand!==last.demand||income!==last.income||saving!==last.saving){
  ui.supply=supply;ui.demand=demand;ui.income=income;ui.saving=saving;
  ui.inventory=Math.max(0,supply-demand);ui.unmet=Math.max(0,demand-supply);
  ui.capacity=income*(1-saving/100);
  const invCount=Math.min(24,Math.ceil(ui.inventory/5));
  for(let i=0;i<invCrateMeshes.length;i++)invCrateMeshes[i].visible=i<invCount;
  const unmetCount=Math.min(12,Math.ceil(ui.unmet/5));
  for(let i=0;i<queuePeople.length;i++)queuePeople[i].visible=i<unmetCount;
  const demandShoppers=Math.min(8,Math.max(2,Math.ceil(demand/16)));
  for(let i=0;i<marketShoppers.length;i++)marketShoppers[i].visible=i<demandShoppers;
  const resCount=Math.min(8,Math.max(1,Math.round(ui.capacity/100*8)));
  for(let i=0;i<residents.length;i++)residents[i].visible=i<resCount;
  invCrates.userData.value=ui.inventory;queueGroup.userData.value=ui.unmet;
  refreshBoards();setBar();
  last={supply,demand,income,saving};
 }
 const speed=state&&state.playing?1:0;
 const now=time;
 for(let i=0;i<crateStarts.length;i++){
  const c=crateStarts[i];const t=now*.075+c.t;
  const p=ringPoint(t,c.lane);dummy.position.copy(p);dummy.position.y=2.9+Math.sin(now*1.7+i)*.025;
  const q=ringPoint(t+.01,c.lane);dummy.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),q.clone().sub(p).normalize());
  dummy.scale.set(1,1,1);dummy.updateMatrix();c.mesh.setMatrixAt(c.index,dummy.matrix);
 }
 crateInstanceA.instanceMatrix.needsUpdate=true;crateInstanceB.instanceMatrix.needsUpdate=true;
 for(let i=0;i<conveyorCrates.length;i++){const g=conveyorCrates[i];const x=-17.45+((now*.55+i*1.15)%3.45);g.position.x=x;g.position.y=1.68;}
 for(let i=0;i<sortCrates.length;i++){const g=sortCrates[i];g.position.z=-3.0+((now*.42+i*2.1)%6.2);g.position.y=1.52;}
 for(let i=0;i<boats.length;i++){boats[i].position.y=.35+Math.sin(now*.7+i*1.4)*.04;}
 for(let i=0;i<fbBeads.length;i++){const u=(now*.035+i/10)%1;fbBeads[i].position.copy(fbCurve.getPointAt(u));fbBeads[i].scale.setScalar(.8+Math.sin(now*3+i)*.2);}
 fbMat.emissiveIntensity=1.45+.45*Math.sin(now*2.2);
 for(let i=0;i<smokeSprites.length;i++){const s=smokeSprites[i];const phase=(now*.09+i*.16)%1;s.position.y=18.6+phase*7.5;s.position.x=-28.2+phase*2.4;s.position.z=-6.2-Math.sin(phase*3)*.8;s.material.opacity=(1-phase)*.28;}
 const ta=now*.035;const roadR=28;movingTruck.position.set(Math.cos(ta)*roadR,0,Math.sin(ta)*roadR);movingTruck.rotation.y=-ta+Math.PI/2;
 if(renderer&&renderer.shadowMap)renderer.shadowMap.needsUpdate=false;
}
setStage(0);update(0,0,{values:{production:80,demand:80,income:70,saving:20},playing:false});
const V0={production:80,demand:80,income:70,saving:20},V1={production:40,demand:92,income:35,saving:62},V2={production:100,demand:10,income:20,saving:80};
const steps=[];
for(let st=0;st<targets.length;st++){
 steps.push(()=>{setStage(st);update(st*2.7+0.9,0.016,{values:st%3===0?V1:st%3===1?V2:V0,playing:true});});
 steps.push(()=>{setStage(st);update(st*2.7+2.4,0.016,{values:st%3===0?V2:st%3===1?V0:V1,playing:true});});
}
const batch=K.mergeStatic(scene,root,steps,3);
setStage(0);update(0,0,{values:V0,playing:false});
console.log('静态合并：',JSON.stringify(batch));
 console.log('静态合并：',JSON.stringify(batch));
return {targets,update,setStage,kind:'reproduction-city'};
};
