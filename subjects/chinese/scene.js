/* 赤壁赋 · 江上清风 — night river stage, eight teaching views. */
window.buildScene=function(ctx){
 const T=ctx.THREE,root=ctx.root,scene=ctx.scene,sun=ctx.sun,hemi=ctx.hemi;
 const K=window.RiverKit.create(T,root),M=K.M,rnd=K.rnd;
 const sky=K.sky(),stars=K.stars(760),moon=K.moon(),water=K.water(280,240);
 moon.group.name='moon';water.mesh.name='water';sky.mesh.name='sky';stars.points.name='stars';
 water.mesh.position.z=-20;
 const boat=K.group(root,-1.2,0,3);boat.name='boat';
 const timeState={hour:21,wind:3,stage:0};
 const palette={
  dusk:{top:0x20384d,mid:0x6a6660,bottom:0xb08260,fog:0x2a3a3e,moon:0xffd9a6,deep:0x0b1a22},
  night:{top:0x0a1a29,mid:0x1c3949,bottom:0x4f6a73,fog:0x0a161e,moon:0xffedc6,deep:0x040d15}
 };
 const lerpC=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),t);
 // far bank
 const cliffPalette=[[0x7a5140,0x9c6a4d,0x4f382d,0x27201b],[0x724a3a,0x956049,0x4a342a,0x241d18],[0x815440,0xa26c4f,0x563c2f,0x2b221c]];
 K.cliffWall(root,-14,-58,88,27,3.1,cliffPalette[0]);
 K.cliffWall(root,20,-92,120,34,7.7,cliffPalette[2]);
 K.cliffWall(root,-74,-96,70,38,5.2,cliffPalette[1]);
 K.rockMass(root,-42,4,-46,11,10,8,2.1,cliffPalette[0],3);
 K.rockMass(root,22,3,-47,13,8,9,6.7,cliffPalette[1],3);
 K.rockMass(root,44,6,-66,18,13,12,9.2,cliffPalette[0],3);
 K.rockMass(root,3,.8,-48,26,2.6,7,14.4,[0x3f352c,0x54443a,0x2f2821],3);
 for(let i=0;i<22;i++){const x=-44+rnd()*88,z=-46+rnd()*7,s=.5+rnd()*1.7;K.rockMass(root,x,.15+rnd()*.35,z,s*.9,s*.55,s*.8,rnd()*20,[0x4a4036,0x5d4c40,0x38302a],2);}
 const mountain=(w,h,seed2,color,oz)=>{const sh=new T.Shape();sh.moveTo(-w/2,0);for(let i=0;i<=28;i++){const u=i/28,x=-w/2+w*u;const y=h*(.32+.68*Math.abs(Math.sin(u*Math.PI*(1.1+seed2*.2)+seed2)))*(.7+.3*Math.sin(u*17+seed2));sh.lineTo(x,Math.max(2,y));}sh.lineTo(w/2,0);sh.closePath();const m=new T.Mesh(new T.ShapeGeometry(sh),new T.MeshBasicMaterial({color,transparent:true,opacity:.92,fog:false}));m.position.set(0,0,oz);root.add(m);return m;};
 mountain(340,36,2.3,0x0e1c26,-170);mountain(300,26,5.7,0x172a36,-135);
 for(const [px,pz,ps] of [[-38,-60,1.4],[-30,-63,1.2],[-20,-61,1.5],[-11,-64,1.3],[13,-62,1.4],[21,-64,1.2]])K.pine(root,px,20.5+rnd()*2,pz,ps);
 for(const [ox,oy,oz,osx,osy,seed2] of [[-42,5,-53.8,5,7,41],[-30,12,-53.2,4,6,42],[18,6,-53.6,5.5,7,43],[30,13,-53.9,4,6,44]])K.rockMass(root,ox,oy,oz,osx,osy,1.8,seed2,cliffPalette[seed2%3],2);
 for(let i=0;i<9;i++){const x=-46+rnd()*84,t=3+rnd()*18;K.tube(root,[[x,t,-52.6],[x+.5,t+4,-52.2],[x-.3,t+8,-52.4]],.06,new T.Color(0x171310).getHex(),12);}
 K.rockMass(root,60,6,-86,26,17,16,17.7,[0x2f3a3c,0x46504b,0x232c2d],3);
 // 夜景的密度不靠调亮参数：暗面上的起伏过不了「相邻灰阶差>18」这道边阈，
 // 实测把雾、灯、水面浪幅都拉满，密度只从 9.5% 到 10.3%。能造边的只有真光源与轮廓，
 // 所以这里加的是江上渔舟（灯+水面反光）和第三道山脊。
 const farBoat=(x,z,s,rot)=>{
  const g=K.group(root,x,.25,z);g.rotation.y=rot;g.scale.setScalar(s);
  K.box(g,0,0,0,2.9,.2,.85,M.woodDark);
  K.box(g,-.35,.34,0,1.1,.5,.72,M.deck);
  K.cyl(g,1.05,.72,0,.035,.045,1.5,M.woodDark,8);
  K.lantern(g,1.05,1.05,0,.3);
  const glow=K.waterGlow(0xff9c58,3.6,2.1,.12);glow.position.set(x,.06,z);
  return g;
 };
 for(const [x,z,s,rot] of [[-24,-36,.8,.5],[-6,-30,.7,-.4],[18,-34,.75,.9],[30,-41,.65,.2]])farBoat(x,z,s,rot);
 // 左岸一块大暗岩占掉画面近三分之一且没有任何光，加一处岸火把它的面包出层次
 const bankFire=K.group(root,-26,1.4,-14);
 K.box(bankFire,0,0,0,.7,.5,.5,M.stone);
 K.lantern(bankFire,0,.62,0,.42);
 const bankGlow=K.waterGlow(0xff8c4a,5.2,3.0,.13);bankGlow.position.set(-24,.06,-13);
 mountain(210,17,8.3,0x14252f,-118);
 for(const [px,pz,ps] of [[-36,-55,1.7],[-24,-57,1.5],[-4,-55.5,1.6],[16,-56.5,1.5],[38,-55,1.6]])K.pine(root,px,20.2+rnd()*1.6,pz,ps);
 const insc=K.inscription('赤壁');
 if(insc){insc.position.set(-10,11.5,-52.2);insc.rotation.y=.02;insc.scale.setScalar(.62);}
 const inscGlow=new T.Sprite(new T.SpriteMaterial({map:K.textures.glowTex,color:0xff6a3c,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}));
 inscGlow.position.set(-10,11.5,-51.8);inscGlow.scale.setScalar(4.2);root.add(inscGlow);
 // near bank framing
 for(let i=0;i<14;i++){const s=.5+rnd()*1.7;K.rockMass(root,-26-rnd()*10,.15+rnd()*.3,17+rnd()*8,s,s*.5,s*.7,30+i,[0x413a31,0x54463b,0x2e2822]);K.rockMass(root,24+rnd()*10,.15+rnd()*.3,15+rnd()*9,s*.9,s*.45,s*.65,50+i,[0x413a31,0x54463b,0x2e2822]);}
 const reedSpots=[];
 for(let i=0;i<240;i++){const side=rnd()>.5?1:-1;const x=side*(15+rnd()*13);const z=12+rnd()*13;reedSpots.push([x,z,.65+rnd()*.7,rnd()*3.14]);}
 for(let i=0;i<70;i++){const side=rnd()>.5?1:-1;reedSpots.push([side*(9+rnd()*4),5+rnd()*5,.8+rnd()*.8,rnd()*3.14]);}
 const reeds=K.reeds(root,reedSpots);
 const bladeGeo=new T.PlaneGeometry(.032,1,1,3);bladeGeo.translate(0,.5,0);
 const reedGeoMat=M.reed.clone();reedGeoMat.color.setHex(0x6f6a4e);reedGeoMat.envMapIntensity=.3;
 function reedCluster(cx,cz,n,h){const rg=K.group(root,cx,0,cz);for(let i=0;i<n;i++){const b=K.mesh(rg,bladeGeo,reedGeoMat,[(rnd()-.5)*1.1,0,(rnd()-.5)*.8]);b.scale.set(1,h*(.75+rnd()*.5),1);b.rotation.set(0,rnd()*3.14,(rnd()-.5)*.22);b.castShadow=false;if(rnd()>.55){const head=K.mesh(rg,cachedHead(),reedGeoMat,[b.position.x+Math.sin(b.rotation.z)*-.0,h*b.scale.y,0]);} }return rg;}
 function cachedHead(){return new T.ConeGeometry(.035,.16,6);}
 for(const [rx,rz,rn,rh] of [[-2.9,5.2,18,1.75],[-2.15,6.1,11,1.35],[-6.8,1.0,12,1.5],[6.9,.2,10,1.4],[4.4,2.4,8,1.2]])reedCluster(rx,rz,rn,rh);
 const mistA=K.mist(170,9,1.0,-6,.16),mistB=K.mist(220,13,2.4,-20,.1),mistC=K.mist(200,9,3.2,-38,.06),mistD=K.mist(120,3.4,.6,8,.07),mistE=K.mist(150,6,2.2,-52,.1);
 const cloudA=K.cloud(230,44,46,-130,.2),cloudB=K.cloud(180,30,34,-105,.13);
 cloudB.mesh.position.x=55;
 const moonCloud=K.cloud(90,16,27,-34,.12);moonCloud.mesh.position.x=9;
 // boat hull
 const hullShape=new T.Shape();hullShape.moveTo(-2.9,0);hullShape.bezierCurveTo(-2.3,-.9,2.35,-.98,3.15,0);hullShape.bezierCurveTo(2.35,.98,-2.3,.9,-2.9,0);
 const hullGeo=new T.ExtrudeGeometry(hullShape,{depth:.55,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.14,bevelThickness:.14});
 const hull=K.mesh(boat,hullGeo,M.woodDark,[0,.6,0],[Math.PI/2,0,0]);hull.castShadow=true;
 const deck=K.mesh(boat,new T.ShapeGeometry(hullShape,32),M.deck,[0,.62,0],[-Math.PI/2,0,0]);deck.scale.set(.96,.96,.96);
 for(let x=-2.55;x<3;x+=.27)K.box(boat,x,.633,0,.018,.014,1.72,M.woodDark);
 for(const z of [-1,1])K.tube(boat,[[-2.8,.62,z*.05],[-1.6,.72,z*.72],[0,.76,z*.98],[1.8,.72,z*.88],[3,.6,z*.06]],.05,M.lacquer,32);
 // cabin
 const cab=K.group(boat,.35,.62,0);
 K.box(cab,.2,.035,0,2.85,.024,1.5,M.mat);
 for(const [x,z] of [[-1.15,-.82],[-1.15,.82],[1.55,-.82],[1.55,.82]])K.cyl(cab,x,.94,z,.065,.075,1.72,M.woodDark,10);
 for(const z of [-.82,.82]){
  K.box(cab,-.78,.86,z,.72,.34,.05,M.woodDark);K.box(cab,1.22,.86,z,.66,.34,.05,M.woodDark);
  K.box(cab,-.78,1.02,z,.74,.04,.09,M.lacquer);K.box(cab,1.22,1.02,z,.68,.04,.09,M.lacquer);
  for(const [cx,w] of [[-.78,.66],[1.22,.6]]){
   K.mesh(cab,new T.PlaneGeometry(w,.8),M.paper,[cx,1.36,z*.94]);
   for(let i=0;i<3;i++)K.box(cab,cx-w/2+w*(i+.5)/3,1.36,z,.028,.82,.028,M.ink);
   for(let j=0;j<3;j++)K.box(cab,cx,.99+j*.37,z,w,.028,.028,M.ink);
  }
  K.box(cab,.2,1.68,z,2.86,.09,.09,M.woodDark);K.box(cab,.2,1.74,z,2.86,.03,.11,M.lacquer);
 }
 function canopyGeo(width,depth,rise,segU=28,segV=12){const g=new T.BufferGeometry(),pos=[],uv=[],idx=[];for(let j=0;j<=segV;j++)for(let i=0;i<=segU;i++){const u=i/segU,v=j/segV;pos.push((u-.5)*width,rise*Math.sin(Math.PI*u),(v-.5)*depth);uv.push(u*1.7,v*3.2);}for(let j=0;j<segV;j++)for(let i=0;i<segU;i++){const a=j*(segU+1)+i,b=a+1,c=a+segU+1,d=c+1;idx.push(a,c,b,b,c,d);}g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g;}
 const canopy=K.mesh(cab,canopyGeo(3.1,2.06,.84),M.mat,[.2,1.68,0]);canopy.castShadow=true;
 const under=K.mesh(cab,canopyGeo(3.04,2.0,.815),M.canopyInner,[.2,1.67,0]);under.material.side=T.DoubleSide;
 for(const x of [-1.35,1.75])K.box(cab,x,1.68,0,.075,.13,2.06,M.lacquer);
 K.tube(cab,[[.2,2.53,-1.03],[.2,2.54,0],[.2,2.53,1.03]],.035,M.bamboo,24);
 for(const z of [-.72,-.24,.24,.72]){const pts=[];for(let j=0;j<=12;j++){const u=j/12;pts.push([.2-1.5+3.0*u,1.685+.835*Math.sin(u*Math.PI),z]);}K.tube(cab,pts,.01,M.woodDark,18);}
 for(const z of [-1.03,1.03]){const pts=[];for(let j=0;j<=10;j++){const u=j/10;pts.push([.2-1.52+3.04*u,1.675+.85*Math.sin(u*Math.PI),z]);}K.tube(cab,pts,.018,M.bamboo,16);}
 // interior
 
 K.box(cab,.95,.98,-.05,.9,.06,.55,M.woodDark);K.box(cab,.95,1.015,-.05,.86,.03,.5,M.deck);
 const pot=K.lathe(cab,[[0,1.04],[.1,1.04],[.12,1.1],[.1,1.22],[.045,1.28],[.04,1.34]],M.ceramic,18);pot.position.set(.8,0,-.15);
 for(const [x,z] of [[.65,.05],[.95,.08],[1.15,-.02],[1.02,-.2]]){K.cyl(cab,x,1.07,z,.05,.038,.05,M.ceramic,14);K.cyl(cab,x,1.105,z,.055,.055,.006,M.wine,14);}
 const scroll=K.mesh(cab,new T.PlaneGeometry(.6,.28),M.paper,[1.2,1.05,.1],[-Math.PI/2,0,.14]);
 K.lathe(cab,[[0,.7],[.28,.7],[.27,.78],[.22,.84]],M.cushion,18).position.set(.95,.04,0);
 K.lathe(cab,[[0,.7],[.26,.7],[.25,.77],[.2,.82]],M.cushion,18).position.set(-.55,.04,.2);
 // figures
 const scholar=K.figure(cab,{x:.32,y:0,z:-.15,ry:.06,robe:'white',hat:'scholar',beard:true,scale:1.12,vestMat:M.silkWhite,collarMat:M.silkWhite,sashMat:M.ink});
 const guest=K.figure(cab,{x:2.18,y:0,z:-.04,ry:-.55,robe:'blue',hat:'guest',scale:1.12,collarMat:M.silkBlue,cuffMat:M.silkBlue,sashMat:M.ink});
 const boatman=K.figure(boat,{x:-2.15,y:.62,z:.1,ry:Math.PI/2,robe:'brown',hat:'boat',seated:true,scale:1.12,armL:-1.0,armR:-.72,armLZ:-.15,armRZ:.3});
 scholar.name='scholar';guest.name='guest';boatman.name='boatman';
 const aimArm=(arm,tx,ty,tz)=>{const T=K.T,sh=arm.position,target=new T.Vector3(tx,ty,tz),v=target.clone().sub(sh),len=v.length();arm.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),v.normalize());arm.scale.y=Math.max(.42,Math.min(1.1,(len-.02)/.41));};
 scholar.userData.head.rotation.x=.03;
 aimArm(guest.userData.armL,-.15,1.115,.225);aimArm(guest.userData.armR,.15,1.115,.225);
 guest.userData.head.rotation.x=.08;guest.userData.head.rotation.z=-.04;
 const guestFlute={L:guest.userData.armL.quaternion.clone(),R:guest.userData.armR.quaternion.clone(),sL:guest.userData.armL.scale.y,sR:guest.userData.armR.scale.y};
 const guestRest={L:new T.Quaternion().setFromEuler(new T.Euler(-.32,0,-.12)),R:new T.Quaternion().setFromEuler(new T.Euler(-.32,0,.12)),sL:.95,sR:.95};
 const fluteGroup=new T.Group();fluteGroup.name='flute';guest.add(fluteGroup);
 const flute=K.cyl(fluteGroup,.02,1.1,.19,.017,.017,.62,M.bamboo,10);flute.rotation.z=Math.PI/2;flute.rotation.x=.05;for(let i=0;i<4;i++){const hole=K.cyl(fluteGroup,-.14+i*.09,1.1,.216,.008,.008,.004,M.ink,6);hole.rotation.z=Math.PI/2;}K.sphere(fluteGroup,.335,1.075,.19,.018,M.lacquer,[1,1.2,1]);
 // hull side details: red band, brass nails, rope
 const band=new T.Mesh(new T.ExtrudeGeometry(hullShape,{depth:.14,bevelEnabled:false}),M.lacquer);band.rotation.x=Math.PI/2;band.position.y=.34;band.scale.set(1.009,1.009,1);boat.add(band);
 for(let x=-2.5;x<3;x+=.28)for(const z of [-.9,.9])K.sphere(boat,x,.6,z,.016,M.brass,[1,1,1]);
 const coil=new T.Mesh(new T.TorusGeometry(.16,.02,6,24),M.rope);coil.rotation.x=Math.PI/2;coil.position.set(2.7,.7,.32);boat.add(coil);
 K.tube(boat,[[-2.4,.92,0],[-2.9,1.02,.18],[-3.35,1.12,.36]],.035,M.woodDark,12);
 // oar
 const oar=K.group(boat,-2.0,1.12,.3);
 const shaft=K.cyl(oar,0,0,0,.04,.05,2.5,M.woodDark,10);shaft.rotation.z=1.15;shaft.rotation.y=.2;
 K.box(oar,-1.13,-.5,.16,.12,.55,.5,M.woodDark).rotation.z=1.05;
 const lanterns=[
  K.lantern(cab,-.95,1.5,.98,.55),K.lantern(cab,1.35,1.44,-.98,.5),
  K.lantern(cab,1.12,1.13,.02,.3),K.lantern(cab,1.58,1.02,.24,.26)
 ];
 
 // lantern reflections
 const glows=[K.waterGlow(0xffb066,4.5,2.2,.07),K.waterGlow(0xffab6a,2.4,1.6,.06)];
 glows[0].position.set(-1.3,.025,3.2);glows[1].position.set(1.3,.025,3.5);
 
 // ripples
 const ripples=[K.ripple(),K.ripple(),K.ripple()];
 ripples.forEach((r,i)=>{r.userData.phase=i*.37;});
 // moonglow reflection glitter patch; water shader handles path, add subtle sprite on far water
 const focusLight=new T.PointLight(0xffd6a2,0,7,2);focusLight.position.set(0,1.7,3.4);root.add(focusLight);
 // flute notes
 const noteMats=[0,1,2,3].map(i=>new T.SpriteMaterial({map:K.textures.glowTex,color:0xbfe6ff,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,fog:false}));
 const notes=noteMats.map(m=>{const s=new T.Sprite(m);s.scale.setScalar(.22);root.add(s);return s;});
 // breeze particles
 const breezeCount=90,breezePos=new Float32Array(breezeCount*3),breezeSeed=[];
 for(let i=0;i<breezeCount;i++){breezePos[i*3]=-30+rnd()*60;breezePos[i*3+1]=.6+rnd()*5;breezePos[i*3+2]=-8+rnd()*22;breezeSeed.push(rnd());}
 const breezeGeo=new T.BufferGeometry();breezeGeo.setAttribute('position',new T.BufferAttribute(breezePos,3));
 const breezeMat=new T.PointsMaterial({color:0xcfe8e2,size:.09,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,map:K.textures.starTex});
 const breeze=new T.Points(breezeGeo,breezeMat);breeze.frustumCulled=false;root.add(breeze);
 // labels
 const labels={};
 let oarTime=0;
 labels.cliff=ctx.label('赤壁 · 壬戌之秋',-6,23.5,-55,5,'detail');
 labels.moon=ctx.label('月出于东山之上',0,0,0,2,'detail');
 labels.boat=ctx.label('泛舟江上',-1.2,2.6,3.9,1,'detail');
 labels.wind=ctx.label('清风徐来，水波不兴',-5.4,1.1,9.5,1,'detail');
 labels.mist=ctx.label('白露横江，水光接天',-8,4.4,-24,2,'detail');
 labels.song=ctx.label('扣舷而歌之',-1.5,2.2,3.9,3,'detail');
 labels.flute=ctx.label('客有吹洞箫者',1.4,2.5,4.2,4,'detail');
 labels.cliff2=ctx.label('山川相缪，郁乎苍苍',-24,16,-54,5,'detail');
 // 全景段原本一个标签都没有：11 个标签全是 detail 变体，而共享 app 在全景隐藏 detail。
 // 这四个是开场讲解的地理锚点（崖/江/舟/雾），stage=0 且非 detail，只在全景显示。
 labels.overview=[
  ctx.label('赤壁',-6,15,-52,0),
  ctx.label('长江',-1,.8,-12,0),
  ctx.label('客舟',-1,2.6,3.2,0),
  ctx.label('白露横江',-8,4.4,-24,0)
 ];
 labels.water=ctx.label('逝者如斯，而未尝往也',-2.5,1.5,-11,6,'detail');
 labels.water2=ctx.label('盈虚者如彼，而卒莫消长也',4.5,1.5,-17,6,'detail');
 labels.breeze=ctx.label('惟江上之清风，与山间之明月',4.4,3.9,2.4,7,'detail');
 // lights
 sun.color.set(0xcfe0ff);sun.intensity=1.7;sun.position.set(-36,44,-92);sun.castShadow=true;
 if(sun.shadow){sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-30;sun.shadow.camera.right=30;sun.shadow.camera.top=30;sun.shadow.camera.bottom=-30;sun.shadow.camera.near=10;sun.shadow.camera.far=220;sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;}
 sun.target.position.set(-2,1,0);root.add(sun.target);
 hemi.color.set(0x47657e);hemi.groundColor.set(0x0a1214);hemi.intensity=.85;
 const rim=new T.DirectionalLight(0x8fb6cf,1.5);rim.position.set(24,16,34);root.add(rim);
 const fill=new T.DirectionalLight(0xffc994,.32);fill.position.set(-2,5,20);root.add(fill);
 if(scene&&scene.fog){scene.fog.color.set(0x0a161e);scene.fog.near=26;scene.fog.far=170;}
 const targets=[{target:[-1,4.5,-8],distance:30,azimuth:.06,polar:1.52},{target:[-.9,1.5,3],distance:10,azimuth:.5,polar:1.43},{target:[0,8,-40],distance:75,azimuth:.1,polar:1.54},{target:[-.5,1.3,2.9],distance:8.4,azimuth:.02,polar:1.5},{target:[1.2,1.3,2.9],distance:8.0,azimuth:.5,polar:1.5},{target:[-8,13,-52],distance:70,azimuth:.14,polar:1.46},{target:[0,2,-22],distance:30,azimuth:.15,polar:1.54},{target:[-1,3,-2],distance:24,azimuth:.3,polar:1.42}];
 let moonLabelAnchor=labels.moon;
 function setStage(index){
  timeState.stage=index;
  labels.moon.visible=true;
  const focus=index===3?scholar:index===4?guest:null;
  focusLight.intensity=0;
  if(focus){focus.getWorldPosition(focusLight.position);focusLight.position.y+=1.1;focusLight.position.z+=.4;focusLight.intensity=1.35;}
 }
 function update(time,dt,state){
  const v=state.values||{},hour=Number(v.time??21),wind=Number(v.wind??3),stage=timeState.stage;
  const t=T.MathUtils.clamp((hour-18)/6,0,1),nightMix=T.MathUtils.smoothstep(hour,18,19.7),dusk=T.MathUtils.clamp((19.4-hour)/1.4,0,1);
  const top=lerpC(palette.dusk.top,palette.night.top,nightMix),mid=lerpC(palette.dusk.mid,palette.night.mid,nightMix),bottom=lerpC(palette.dusk.bottom,palette.night.bottom,nightMix),fog=lerpC(palette.dusk.fog,palette.night.fog,nightMix),moonCol=lerpC(palette.dusk.moon,palette.night.moon,nightMix),deep=lerpC(palette.dusk.deep,palette.night.deep,nightMix);
  sky.uniforms.top.value.copy(top);sky.uniforms.mid.value.copy(mid);sky.uniforms.bottom.value.copy(bottom);sky.uniforms.moonColor.value.copy(moonCol);sky.uniforms.glow.value=.14+dusk*.2;
  const angle=.18+t*.95;
  const mx=-12+t*30,my=7+Math.sin(Math.min(Math.PI*.92,angle))*11.5,mz=-38-Math.cos(angle)*4;
  moon.group.position.set(mx*3.2,my*3.2,mz*3.2);
  const dir=new T.Vector3(mx,my,mz).normalize();sky.uniforms.moonDir.value.copy(dir);
  sun.position.set(mx*1.1,Math.max(14,my*1.1),mz*1.1);sun.intensity=2.35+dusk*.5;sun.color.set(0xe4edff).lerp(new T.Color(0xffd2a0),dusk*.75);
  stars.material.uniforms.uTime.value=time;stars.material.uniforms.uOpacity.value=.25+nightMix*.65+(stage===2?.08:0);
  cloudA.mesh.position.x=((time*1.6+t*20)%150)-75;cloudB.mesh.position.x=55+((time*1.1+t*12)%170)-85;moonCloud.mesh.position.x=9+Math.sin(time*.05)*5;
  mistA.mesh.position.x=Math.sin(time*.02+1)*10;mistB.mesh.position.x=Math.sin(time*.015)*16;mistC.mesh.position.x=Math.sin(time*.01+2)*20;
  mistA.material.opacity=.12+wind*.006+dusk*.03;mistB.material.opacity=.075+wind*.005;mistC.material.opacity=.045+wind*.003;mistD.material.opacity=.04+wind*.002;
  water.uniforms.uTime.value=time;water.uniforms.uWind.value=.12+wind*.12;water.uniforms.uMoon.value.set(mx*3.2,my*3.2,mz*3.2);water.uniforms.uMoonColor.value.copy(moonCol);water.uniforms.uSky.value.copy(mid);water.uniforms.uFog.value.copy(fog);water.uniforms.uDeep.value.copy(deep);water.uniforms.uFogNear.value=26;water.uniforms.uFogFar.value=170;water.uniforms.uBoat.value.set(boat.position.x,boat.position.z);
  if(scene&&scene.fog)scene.fog.color.copy(fog);
  mistE.material.opacity=.09+wind*.004;
  const amp=.018+wind*.006,roll=.006+wind*.0016;
  boat.position.y=.01+Math.sin(time*.5)*amp;boat.rotation.z=Math.sin(time*.42)*roll;boat.rotation.y=Math.sin(time*.13)*.02;
  if(state.playing)boat.position.x=-1.2+Math.sin(time*.09)*.9;
  boatman.userData.armL.rotation.x=-.7+Math.sin(time*.9)*.14*(state.playing?1:.25);
  oar.rotation.z=state.playing?Math.sin(time*1.25)*.26:Math.sin(time*.4)*.04;
  scholar.userData.head.rotation.x=Math.sin(time*.32)*.05;
  guest.userData.head.rotation.z=stage===4?.12+Math.sin(time*.5)*.02:Math.sin(time*.28)*.03;
  const gk=1-Math.exp(-dt*3.5),gp=stage===4?guestFlute:guestRest;
  guest.userData.armL.quaternion.slerp(gp.L,gk);guest.userData.armR.quaternion.slerp(gp.R,gk);
  guest.userData.armL.scale.y+=(gp.sL-guest.userData.armL.scale.y)*gk;guest.userData.armR.scale.y+=(gp.sR-guest.userData.armR.scale.y)*gk;
  fluteGroup.visible=stage===4;
  for(const l of lanterns){const d=l.userData;const f=.86+.1*Math.sin(time*6.7+d.seed)+.06*Math.sin(time*11.3+d.seed*2);d.light.intensity=d.base*f;d.halo.material.opacity=(.3+.1*f)*Math.min(1,d.scale*1.2);}
 glows[0].material.opacity=.05+.03*Math.sin(time*1.4);glows[1].material.opacity=.04+.02*Math.sin(time*1.7+1);
  
  ripples.forEach((r,i)=>{const u=((time*.16+r.userData.phase)%1);r.visible=u<.9;r.scale.setScalar(.5+u*1.4);r.position.set(boat.position.x,0.02,boat.position.z);r.material.opacity=.03*(1-u);});
  if(insc)insc.material.opacity=stage===5?.8:.5;
  inscGlow.material.opacity=stage===5?.1:.02;
  const noteBase=stage===4?1:0;
  notes.forEach((s,i)=>{const u=(time*.22+i*.22)%1;s.position.set(2.1+u*.9,1.45+u*1.6,-.1+Math.sin(u*6+i)*.2);s.material.opacity=noteBase*(1-u)*.5;s.scale.setScalar(.15+u*.3);});
  breezeMat.opacity=stage===7?Math.min(.8,.25+wind*.04):Math.min(.35,wind*.02);
  if(stage===7){const pos=breeze.geometry.attributes.position;for(let i=0;i<breezeCount;i++){let x=pos.getX(i)+dt*(.7+wind*.18)*(.4+breezeSeed[i]);if(x>34)x=-34;pos.setX(i,x);pos.setY(i,pos.getY(i)+Math.sin(time*1.2+i)*dt*.1);}pos.needsUpdate=true;}
  const reedMat=reeds.userData.material;if(reedMat.userData.shader){reedMat.userData.shader.uniforms.uTime.value=time;reedMat.userData.shader.uniforms.uWind.value=.15+wind*.1;}
  reeds.visible=true;
  if(labels.moon&&moonLabelAnchor){moonLabelAnchor.position.copy(moon.group.position);moonLabelAnchor.position.x-=3;moonLabelAnchor.position.y-=4.5;}
  focusLight.intensity=stage===3||stage===4?1.3+Math.sin(time*2)*.12:0;
 }
 moon.group.position.set(-48,4,-96);
 return{targets,setStage,update,kind:'river'};
};
