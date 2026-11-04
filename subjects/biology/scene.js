window.buildScene=function(ctx){
 'use strict';
 const {THREE:T,root,label,scene}=ctx,K=window.BioKit(T,root),LM=window.LESSON;
 const {M,tex}=K,TAU=Math.PI*2,rnd=K.rnd;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
 const worldV=new T.Vector3();

 /* ---------- background cell / light / bokeh ---------- */
 const bgTexture=tex.cellscape||null;
 const bg=new T.Mesh(new T.SphereGeometry(78,48,28),new T.MeshBasicMaterial({map:bgTexture,color:bgTexture?0xffffff:0x0a241d,side:T.BackSide,depthWrite:false,fog:false}));
 bg.position.set(0,10,-6);bg.rotation.y=.5;root.add(bg);
 const far=K.group(root);
 for(const [x,y,z,sx,sy,sz,c,o] of [
  [-26,10,-20,10,4.2,6,0x2d7a5a,.09],[23,14,-24,11,4.6,6.5,0x2f7f5c,.07],[16,1,-22,8,3.4,5,0x286b50,.07],
  [-18,1,-26,9,3.8,5.5,0x2c7356,.06]
 ]){
  const m=new T.Mesh(new T.SphereGeometry(1,32,18),new T.MeshStandardMaterial({color:c,transparent:true,opacity:o,roughness:.9,metalness:0,emissive:c,emissiveIntensity:.08,side:T.DoubleSide,depthWrite:false}));
  m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.z=(rnd()-.5)*.3;far.add(m);
 }
 const vacuole=new T.Mesh(new T.SphereGeometry(17,32,20),new T.MeshStandardMaterial({color:0x1b5d4a,transparent:true,opacity:.035,roughness:1,depthWrite:false}));
 vacuole.position.set(9,17,-34);far.add(vacuole);
 const sun=K.sunSprite(root,-23,25,-14,17);sun.material.opacity=.9;
 K.glowSprite(root,-22.5,24.6,-13.6,7,0xffe3a2,.75,tex.sun);
 const beams=K.group(root);beams.name='light-shafts';
 for(const [i,pts] of [[0,[[-22,24,-12],[-12,15,1],[-6,9,2]]],[1,[[-18,24,-8],[-9,14,2],[-3,9,3]]],[2,[[-25,20,-6],[-14,12,3],[-8,8,4]]]]){
  const c=K.curve(pts);const tube=K.tube(beams,c,.8+i*.22,new T.MeshBasicMaterial({map:tex.godray||null,color:0xffe9b0,transparent:true,opacity:.05,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),false,28);
  tube.material.fog=false;
 }
 const bokehGeo=new T.BufferGeometry(),bn=96,bpos=new Float32Array(bn*3),bcol=new Float32Array(bn*3);
 for(let i=0;i<bn;i++){let x=rnd()*66-33,y=rnd()*30-2,z=-10-rnd()*34;if(rnd()<.14){z=6+rnd()*6;x=(rnd()-.5)*46;y=3+rnd()*16;}bpos[i*3]=x;bpos[i*3+1]=y;bpos[i*3+2]=z;const warm=rnd()>.6;bcol[i*3]=warm?1:.45;bcol[i*3+1]=warm?.8:1;bcol[i*3+2]=warm?.46:.72;}
 bokehGeo.setAttribute('position',new T.BufferAttribute(bpos,3));bokehGeo.setAttribute('color',new T.BufferAttribute(bcol,3));
 const bokehMat=new T.PointsMaterial({size:.7,map:tex.bokeh||null,vertexColors:true,transparent:true,opacity:.32,depthWrite:false,blending:T.AdditiveBlending,sizeAttenuation:true});
 const bokeh=new T.Points(bokehGeo,bokehMat);bokeh.frustumCulled=false;root.add(bokeh);
 const dustGeo=new T.BufferGeometry(),dn=150,dpos=new Float32Array(dn*3);
 for(let i=0;i<dn;i++){dpos[i*3]=(rnd()-.5)*36-4;dpos[i*3+1]=2+rnd()*16;dpos[i*3+2]=(rnd()-.5)*22+2;}
 dustGeo.setAttribute('position',new T.BufferAttribute(dpos,3));
 const dust=new T.Points(dustGeo,new T.PointsMaterial({size:.14,map:tex.glow||null,color:0xfff2c8,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending,sizeAttenuation:true}));
 dust.frustumCulled=false;root.add(dust);
 const warm=new T.PointLight(0xffd08a,1.65,55,2);warm.position.set(-15,17,8);root.add(warm);
 const cool=new T.PointLight(0x59e0c0,.62,45,2);cool.position.set(12,10,-8);root.add(cool);
 const lumenLight=new T.PointLight(0x55efc2,1.05,12,2);lumenLight.position.set(-6.4,7.9,2.6);root.add(lumenLight);
 const carbonLight=new T.PointLight(0xffd06a,1.0,12,2);carbonLight.position.set(7.4,6.8,2.0);root.add(carbonLight);
 const carrierLight=new T.PointLight(0xb79bf0,.7,10,2);carrierLight.position.set(-1.0,9.5,2.2);root.add(carrierLight);

 /* ---------- chloroplast envelope ---------- */
 const shell=K.group(root);
 const envOuter=new T.Mesh(new T.SphereGeometry(1,96,48,Math.PI,Math.PI),M.envelope);
 envOuter.position.set(0,6.4,0);envOuter.scale.set(14,6.3,9);shell.add(envOuter);
 const envInner=new T.Mesh(new T.SphereGeometry(1,80,40,Math.PI,Math.PI),M.envelopeInner);
 envInner.position.set(0,6.4,0);envInner.scale.set(13.5,6.0,8.65);shell.add(envInner);
 const lid=new T.Mesh(new T.SphereGeometry(1,96,48,0,Math.PI),M.envelope);
 lid.position.set(0,6.4,0);lid.scale.set(14,6.3,9);lid.visible=false;shell.add(lid);
 const lidInner=new T.Mesh(new T.SphereGeometry(1,80,40,0,Math.PI),M.envelopeInner);
 lidInner.position.set(0,6.4,0);lidInner.scale.set(13.5,6.0,8.65);lidInner.visible=false;shell.add(lidInner);
 function xyEllipse(rx,ry,seg=140){const pts=[];for(let i=0;i<=seg;i++){const a=i/seg*TAU;pts.push([Math.cos(a)*rx,6.4+Math.sin(a)*ry,0]);}return K.curve(pts,true);}
 const rimOuter=K.tube(shell,xyEllipse(14,6.3),.085,M.rimSolid,true,120);
 const rimInner=K.tube(shell,xyEllipse(13.5,6.0),.052,M.rimSolid,true,120);
 /* 换成不透明材质后 mesh() 的默认「不透明就投影」会生效，这里按原行为显式关掉，别多两圈投影者。 */
 rimOuter.castShadow=rimInner.castShadow=false;
 for(let i=0;i<90;i++){const a=i/90*TAU+.03;const x=Math.cos(a)*14,y=6.4+Math.sin(a)*6.3;K.sphere(shell,x,y,0,.055+rnd()*.045,M.proteinBase,[1,1,.6],8);}
 const stromaGel=new T.Mesh(new T.SphereGeometry(1,64,32,Math.PI,Math.PI),M.stroma);
 stromaGel.position.set(0,6.4,0);stromaGel.scale.set(13.2,5.8,8.4);stromaGel.renderOrder=-2;shell.add(stromaGel);
 /* 雾团 9→5 层并按比例补回 α（叠加混合对 α 线性可加，总光量不变，每帧少混合 4 个大面积发光面）。
    循环仍跑满 9 轮、每轮照旧取 5 次 rnd()：rnd 是全场景共享的定序流，
    少 4 轮就会把下游基粒/核糖体/蛋白的散布整体挪成另一套随机布局——那是画面改动，不是性能改动。 */
 for(let i=0;i<9;i++){
  const px=-9+rnd()*18, py=4+rnd()*6, pz=-5+rnd()*6, ps=3+rnd()*3, pa=(.035+Math.random()*.02)*1.8, ph=rnd();
  if(i<5){const s=K.glowSprite(shell,px,py,pz,ps,0x8fe8c0,pa);s.material.depthWrite=false;s.userData.hash=ph;}
 }
 const granuleGeo=new T.SphereGeometry(1,8,6),granuleMesh=new T.InstancedMesh(granuleGeo,M.stromaGranule,230);
 const d=new T.Object3D();
 function inside(rx,ry,rz){for(let k=0;k<20;k++){const u=rnd()*2-1,v=rnd()*2-1,w=rnd()*2-1;if(u*u+v*v+w*w<=1)return[u*rx,6.4+v*ry,w*rz];}return[0,6.4,0];}
 for(let i=0;i<230;i++){const [x,y,z]=inside(12.5,5.5,8.0);d.position.set(x,y,z);d.scale.setScalar(.05+rnd()*.13);d.updateMatrix();granuleMesh.setMatrixAt(i,d.matrix);}granuleMesh.castShadow=false;shell.add(granuleMesh);
 const riboMesh=new T.InstancedMesh(new T.SphereGeometry(1,7,5),M.ribosome,620);
 for(let i=0;i<620;i++){const [x,y,z]=inside(12.1,5.2,7.6);d.position.set(x,y,z);d.scale.setScalar(.022+rnd()*.038);d.updateMatrix();riboMesh.setMatrixAt(i,d.matrix);}riboMesh.castShadow=false;shell.add(riboMesh);
 for(const [x,y,z,sx,sy,sz,rot] of [[-2.4,4.4,-2.6,1.15,.62,.8,.4],[3.8,4.2,-3.1,.85,.5,.7,-.6],[9.2,9.4,-2.6,.7,.42,.6,.3]]){
  const s=K.sphere(shell,x,y,z,1,M.starch,[sx,sy,sz],28);s.rotation.y=rot;
 }
 for(const [x,y,z,r] of [[-10,5.0,1.8,.3],[-3.8,4.8,-1.2,.23],[4.8,4.2,2.2,.27],[10.4,7.4,-1.2,.2]]){
  K.sphere(shell,x,y,z,r,M.lipid,[1,.85,.9],18);
 }
 for(const [x,y,z,r,rot] of [[1.2,5.2,-4.2,1.5,.4],[8.2,4.4,-3.8,1.1,-.7]]){
  const pts=[];for(let i=0;i<=60;i++){const a=i/60*TAU;pts.push([x+Math.cos(a)*r+Math.sin(a*3)*.2,y+Math.sin(a)*.35,z+Math.sin(a)*r*.5]);}
  K.tube(shell,K.curve(pts,true),.022,M.rim,true,80);K.glowSprite(shell,x,y,z,r*.5,0x8affd6,.12);
 }
 // envelope surface bumps
 for(let i=0;i<26;i++){const a=rnd()*TAU,ph=Math.PI*.55+rnd()*Math.PI*.4;const x=Math.sin(ph)*Math.cos(a)*13.6,y=6.4+Math.cos(ph)*6.1,z=Math.sin(ph)*Math.sin(a)*8.6;if(z>-.4)continue;K.proteinCluster(shell,x,y,z,.5+rnd()*.35,i,a);}

 /* ---------- grana ---------- */
 const grana=K.group(root);grana.name='grana';
 function discGeometry(r,th,gap){
  const pts=[[.001,.002],[r*.2,.005],[r*.55,.012],[r*.84,.028],[r-.035,th*.4],[r,th*.55],[r-.04,th*.9],[r*.7,th+.004],[r*.3,th+.01],[.001,th+.012]].map(p=>new T.Vector2(p[0],p[1]));
  return new T.LatheGeometry(pts,76,gap/2,TAU-gap);
 }
 function makeGranum(o){
  const g=K.group(grana,o.x,o.y,o.z);g.rotation.set(o.rx||0,o.ry||0,o.rz||0);g.name=o.name||'granum';
  const ys=[];let cursor=0;
  for(let i=0;i<o.count;i++){if(o.heroGap===i&&o.extraGap)cursor+=o.extraGap;ys.push(cursor);cursor+=o.th+o.gap;}
  const topTh=o.hero?(o.topTh||.3):o.th;
  const geoFull=discGeometry(o.r,o.th,0);
  const geoTop=o.hero?discGeometry(o.r,topTh,o.wedge||1.2):null;
  for(let i=0;i<o.count;i++){
   const isTop=i===o.count-1;
   const thI=isTop&&o.hero?topTh:o.th;
   const wI=isTop&&o.hero?(o.wedge||1.2):0;
   const rf=isTop?1:1+(i%3===0?.028:i%3===1?-.018:.008);
   const disc=new T.Mesh(isTop&&o.hero?geoTop:geoFull,(isTop&&o.hero)?M.membrane:(o.hero?M.membraneSoft:M.membraneDeep));
   const dg=K.group(g,(rnd()-.5)*.035,ys[i],(rnd()-.5)*.035);dg.rotation.y=rnd()*.16;dg.scale.set(rf,1,rf);
   disc.position.y=0;disc.castShadow=false;disc.receiveShadow=true;dg.add(disc);
   const glow=new T.Mesh(new T.CircleGeometry(o.r*.86,72,wI?(-Math.PI/2-wI/2):0,wI?wI:TAU),M.lumen);
   glow.rotation.x=-Math.PI/2;glow.position.y=(isTop&&o.hero)?thI*.22:thI*.5;glow.renderOrder=3;dg.add(glow);
   if(isTop&&o.hero){const floor=new T.Mesh(new T.CircleGeometry(o.r*.9,72,-Math.PI/2-wI/2,wI),M.lumenFloor);floor.rotation.x=-Math.PI/2;floor.position.y=thI*.18;floor.renderOrder=4;dg.add(floor);}
   const rimPts=[];const a0=wI?wI/2:0,a1=wI?(TAU-wI):TAU;
   for(let k=0;k<=72;k++){const a=a0+(a1-a0)*k/72;rimPts.push([Math.sin(a)*(o.r+.006),thI*.55,Math.cos(a)*(o.r+.006)]);}
   K.tube(dg,K.curve(rimPts),isTop&&o.hero?.04:.016,M.rim,false,70);
   const rim2=rimPts.map(p=>[p[0]*.955,p[1],p[2]*.955]);K.tube(dg,K.curve(rim2),.008,isTop&&o.hero?M.rimSoft:M.rimSoft,false,60);
   if(wI)for(const a of [wI/2,TAU-wI/2]){
    const cap=new T.Mesh(new T.BoxGeometry(o.r*.98,thI,.016),M.membrane);
    cap.position.set(Math.sin(a)*o.r*.49,thI*.52,Math.cos(a)*o.r*.49);cap.rotation.y=a-Math.PI/2;cap.castShadow=false;dg.add(cap);
   }
   if(o.hero&&isTop){
    for(let k=0;k<6;k++){const a=wI/2+.5+(k/6)*(TAU-wI-1);const rr=o.r*(.62+rnd()*.24);const cl=K.proteinCluster(g,Math.sin(a)*rr,ys[i]+thI+.01,Math.cos(a)*rr,.38+rnd()*.16,k,a);cl.castShadow=false;}
    const antN=26,ant=new T.InstancedMesh(new T.CylinderGeometry(.035,.055,.13,6),M.proteinBase,antN),antGlow=new T.InstancedMesh(new T.SphereGeometry(.04,6,5),M.active,antN);
    for(let k=0;k<antN;k++){const a=wI/2+.16+(k/antN)*(TAU-wI-.32);const rr=o.r*(.4+((k*7)%13)/13*.52);d.position.set(Math.sin(a)*rr,ys[i]+thI+.05,Math.cos(a)*rr);d.rotation.set(0,a,0);d.scale.set(1,1,1);d.updateMatrix();ant.setMatrixAt(k,d.matrix);d.position.y=ys[i]+thI+.125;d.updateMatrix();antGlow.setMatrixAt(k,d.matrix);}
    ant.castShadow=false;antGlow.castShadow=false;g.add(ant);g.add(antGlow);
    const small=new T.InstancedMesh(new T.SphereGeometry(1,6,4),M.proteinCore,64);
    for(let k=0;k<64;k++){const a=rnd()*TAU,rr=Math.sqrt(rnd())*o.r*.9;d.position.set(Math.sin(a)*rr,ys[i]+thI+.01,Math.cos(a)*rr);d.scale.setScalar(.026+rnd()*.026);d.updateMatrix();small.setMatrixAt(k,d.matrix);}small.castShadow=false;g.add(small);
   }
  }
  if(o.hero){/* 五层同轴叠加（间距 .5、直径 4.2 → 近乎重合）合并成两层并求和 α：叠加混合线性可加，画面亮度剖面不变，少混合三层。 */
   K.glowSprite(g,0,ys[1]+1,0,o.r*2.1,0x5fefc4,.12).material.depthWrite=false;
   K.glowSprite(g,0,ys[1]+2,0,o.r*2.1,0x5fefc4,.13).material.depthWrite=false;
   K.glowSprite(g,0,ys[o.count-1]+topTh*.5,0,o.r*1.7,0x59f0c4,.18);}
  return{g,ys,topY:ys[o.count-1],topTh,r:o.r,th:o.th,count:o.count,hero:!!o.hero};
 }
 const hero=makeGranum({x:-6.4,y:5.35,z:1.5,r:2.0,th:.1,topTh:.5,gap:.18,count:9,hero:true,heroGap:8,extraGap:.8,wedge:1.9,rz:-.09,rx:.05,name:'hero-granum'});
 const backDefs=[
  {x:-10.6,y:5.0,z:-3.8,r:1.15,count:7,rz:.12,rx:.03},
  {x:-5.0,y:4.7,z:-5.0,r:1.05,count:8,rz:-.06,rx:-.04},
  {x:-1.0,y:5.2,z:-3.6,r:1.2,count:6,rz:.2,rx:.06},
  {x:-11.9,y:4.3,z:1.2,r:.85,count:5,rz:-.15,rx:.08},
  {x:1.4,y:7.7,z:-5.4,r:1.0,count:6,rz:.1,rx:-.05},
  {x:3.4,y:4.4,z:-4.6,r:1.0,count:7,rz:-.2,rx:.02}
 ];
 const backs=backDefs.map((o,i)=>makeGranum({...o,th:.13,gap:.09,wedge:0,hero:false,name:'granum-'+(i+1)}));
 for(let i=0;i<backs.length;i++){
  const a=backs[i],b=backs[(i+1)%backs.length];if(i===backs.length-1)continue;
  const from=[a.g.position.x+ (rnd()-.5),a.ys[a.count-1]+a.th+.2,a.g.position.z+(rnd()-.5)];
  const to=[b.g.position.x+(rnd()-.5),b.ys[b.count-1]+b.th+.15,b.g.position.z+(rnd()-.5)];
  const mid=[(from[0]+to[0])/2,(from[1]+to[1])/2+.4,(from[2]+to[2])/2];
  K.tube(grana,K.curve([from,mid,to]),.055,M.membraneSoft,false,48);
 }
 // stroma lamellae: slim ribbons between stacks, kept low so close-ups stay clean
 for(const [x,y,z,w,rot] of [[-8.6,6.5,-2.8,2.0,.35],[-3.6,6.1,-3.6,1.8,-.4],[2.2,6.6,-3.0,1.5,.55]]){
  const pts=[];for(let i=0;i<=24;i++){const t=i/24;pts.push([x+Math.cos(rot)*(t-.5)*w,y+Math.sin(t*Math.PI)*.16,z+Math.sin(rot)*(t-.5)*w]);}
  K.tube(grana,K.curve(pts),.05,M.membraneDeep,false,36);
 }

 /* hero feature world positions */
 hero.g.updateMatrixWorld(true);
 const hw=(x,y,z)=>hero.g.localToWorld(new T.Vector3(x,y,z));
 const topY=hero.topY,topTh=hero.topTh;
 const ang=(a,r)=>[Math.sin(a)*r,0,Math.cos(a)*r];
 const psiiLocal=[...ang(-.5,1.44)];psiiLocal[1]=topY+topTh+.12;
 const psiLocal=[...ang(.78,1.18)];psiLocal[1]=topY+topTh+.14;
 const oecLocal=[...ang(-.5,1.32)];oecLocal[1]=topY+topTh*.55;
 const atpLocal=[...ang(1.12,1.55)];atpLocal[1]=topY+topTh+.06;
 const psiiW=hw(...psiiLocal),psiW=hw(...psiLocal),oecW=hw(...oecLocal),atpW=hw(...atpLocal);
 const nadphW=hw(...(()=>{const p=ang(1.02,.92);p[1]=topY+topTh+.18;return p;})());
 const lightG=K.group(hero.g);lightG.name='light-reaction';
 function proteinTower(parent,p,material,scale=1,kind='psii'){
  const g=K.group(parent,p[0],p[1],p[2]);
  K.cylinder(g,0,-.16*scale,0,.2*scale,.3*scale,material,18);
  if(kind==='psii'){K.sphere(g,0,.04*scale,0,.27*scale,material,[1,1.25,1],18);K.cylinder(g,0,.28*scale,0,.1*scale,.26*scale,M.proteinCore,12);K.torus(g,0,.4*scale,0,.11*scale,.025,M.proteinCore,TAU,[Math.PI/2,0,0],24);for(let k=0;k<7;k++){const a=k/7*TAU+.2;K.cylinder(g,Math.cos(a)*.3*scale,.06,Math.sin(a)*.3*scale,.028*scale,.28*scale,M.proteinBase,8);K.sphere(g,Math.cos(a)*.38*scale,.2,Math.sin(a)*.38*scale,.045,M.active,undefined,8);}}
  else if(kind==='psi'){K.cylinder(g,0,.05*scale,0,.16*scale,.54*scale,material,16);K.sphere(g,0,.38*scale,0,.13*scale,M.proteinCore,[1,1.3,1],14);}
  else {K.torus(g,0,0,0,.26*scale,.075*scale,material,TAU,[Math.PI/2,0,0],24);}
  g.castShadow=false;return g;
 }
 const psii=proteinTower(hero.g,psiiLocal,M.psii,1.5,'psii');
 const psi=proteinTower(hero.g,psiLocal,M.psi,1.55,'psi');
 const cytLocal=[...ang(.16,1.42)];cytLocal[1]=topY+topTh+.09;
 const cyt=proteinTower(hero.g,cytLocal,M.cyt,1.2,'cyt');
 const oec=K.group(hero.g,oecLocal[0],oecLocal[1],oecLocal[2]);
 for(let i=0;i<4;i++){const a=i/4*TAU+.4;K.sphere(oec,Math.cos(a)*.2,.03,Math.sin(a)*.2,.18,M.oec,[1,1.25,1],16);}
 K.sphere(oec,0,0,0,.26,M.oec,[1,1.2,1],18);K.sphere(oec,0,.08,0,.125,M.active,undefined,14);
 K.torus(oec,0,.01,0,.62,.03,new T.MeshBasicMaterial({color:0x9dffe8,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}),TAU,[Math.PI/2,0,0],40);
 K.torus(oec,0,-.06,0,.5,.016,new T.MeshBasicMaterial({color:0x6fffd6,transparent:true,opacity:.55,blending:T.AdditiveBlending,depthWrite:false}),TAU,[Math.PI/2,0,0],36);
 K.glowSprite(oec,0,.02,0,2.2,0xffc46a,.7);K.glowSprite(oec,0,-.16,0,1.9,0x6fffd6,.34);
 for(let i=0;i<4;i++){const a=i/4*TAU+.15;K.sphere(oec,Math.cos(a)*.34,.2,Math.sin(a)*.34,.06,new T.MeshStandardMaterial({color:0xcbfff1,emissive:0x7dffdc,emissiveIntensity:1.4,roughness:.2}),undefined,8);}
 const oecGlow=K.glowSprite(root,oecW.x,oecW.y,oecW.z,1.4,0xffd28a,.4);
 const psiiGlow=K.glowSprite(root,psiiW.x,psiiW.y+.2,psiiW.z,1.6,0x9dffcf,.3);
 // electron path on top membrane
 const ePts=[];
 for(let k=0;k<=8;k++){const a=-.58+(.78+.58)*k/8;const rr=1.28+Math.sin(k*1.7)*.06;const p=ang(a,rr);ePts.push(hw(p[0],topY+topTh+.035+Math.sin(k/8*Math.PI)*.05,p[2]));}
 const eCurve=K.curve(ePts.map(p=>[p.x,p.y,p.z]));
 K.tube(root,eCurve,.018,new T.MeshStandardMaterial({color:0x7ff0d2,emissive:0x1fd9b0,emissiveIntensity:1.2,transparent:true,opacity:.8}),false,64);
 const etcNodes=[];
 for(const [a,r,kind,sc] of [[-.38,1.33,'pq',.85],[-.05,1.3,'cyt',1],[.3,1.28,'pc',.8],[.58,1.26,'fd',.9]]){
  const p=ang(a,r);const w=hw(p[0],topY+topTh+.12,p[2]);const g=K.group(root,w.x,w.y,w.z);
  if(kind==='cyt'){K.torus(g,0,0,0,.17*sc,.05,M.cyt,TAU,[0,0,0],20);K.sphere(g,0,.02,0,.1,M.proteinCore,undefined,10);}
  else if(kind==='pq'){K.cylinder(g,0,0,0,.07,.28,new T.MeshStandardMaterial({color:0xffb347,emissive:0xff7a1c,emissiveIntensity:.8,roughness:.3}),10);K.cylinder(g,0,.08,0,.1,.2,M.proteinBase,10);}
  else if(kind==='pc'){K.sphere(g,0,0,0,.12,M.psii,[1,1.5,1],12);K.sphere(g,0,.2,0,.06,M.active,undefined,8);}
  else {K.sphere(g,0,0,0,.14,M.psi,[1,1.1,1],12);K.sphere(g,0,.16,0,.055,M.active,undefined,8);}
  etcNodes.push(g);
 }
 const electronFlow=K.pointsFlow(root,{points:eCurve.points.map(p=>[p.x,p.y,p.z]),count:26,color:0x7ff0ff,size:.16,opacity:1,speed:.16,spread:.02});
 electronFlow.group.name='electron-flow';
 // atp synthase
 const atpBase=K.group(hero.g,atpLocal[0],atpLocal[1],atpLocal[2]);
 K.cylinder(atpBase,0,0,0,.2,.22,M.atpSynthase,20);K.cylinder(atpBase,0,.3,0,.07,.5,M.rim,12);
 const atpRotor=K.group(atpBase,0,.6,0);K.sphere(atpRotor,0,0,0,.28,M.atpSynthase,[1,.82,1],22);
 for(let i=0;i<6;i++){const a=i/6*TAU;K.sphere(atpRotor,Math.cos(a)*.22,0,Math.sin(a)*.22,.07,M.proteinCore,undefined,10);}
 K.torus(atpRotor,0,.05,0,.3,.035,M.rim,TAU,[Math.PI/2,0,0],30);
 const atpGlow=K.glowSprite(root,atpW.x,atpW.y+.6,atpW.z,1.1,0xffd56a,.35);
 // photons
 const photonFlows=[];
 for(let i=0;i<5;i++){
  const from=[-15-i*.4,16+i*.5,-1+i*1.2],to=[psiiW.x+(i%2?-.5:.2),psiiW.y+.6,psiiW.z+(i%3-1)*.4];
  const c=K.curve([from,[from[0]+4,from[1]-3,from[2]+1.4],[-10+i*.7,12-i*.2,1+i*.4],to]);
  const f=K.pointsFlow(root,{points:c.points.map(p=>[p.x,p.y,p.z]),count:26+i*4,color:0xffd979,size:.24,opacity:1,speed:.1+i*.008,phase:i*.12,spread:.07});
  f.group.name='photons-'+(i+1);photonFlows.push(f);
 }
 // water & O2
 const waterCurve=K.curve([[-9.5,7.0,3.4],[-8.9,7.5,3.15],[-8.2,8.05,2.95],[-7.5,8.4,2.75],[oecW.x-.1,oecW.y,oecW.z+.15]]);
 const waterFlow=K.moleculeFlow(root,{points:waterCurve.points.map(p=>[p.x,p.y,p.z]),count:18,atoms:[{c:0xff8b74,s:.095,o:[0,0,0]},{c:0xf4fbff,s:.062,o:[-.2,.11,0]},{c:0xf4fbff,s:.062,o:[.2,.11,0]}],bonds:[[0,1],[0,2]],speed:.04});
 waterFlow.group.name='water-photolysis';
 const o2Curve=K.curve([[oecW.x,oecW.y,oecW.z+ .1],[oecW.x-.5,oecW.y+1.0,oecW.z+1.0],[oecW.x-1.6,oecW.y+2.7,oecW.z+2.0],[-9.6,11.4,4.8],[-11.6,13.0,5.4]]);
 const o2Flow=K.moleculeFlow(root,{points:o2Curve.points.map(p=>[p.x,p.y,p.z]),count:24,atoms:[{c:0xff9a7c,s:.095,o:[-.15,0,0]},{c:0xff9a7c,s:.095,o:[.15,0,0]}],bonds:[[0,1]],speed:.05});
 o2Flow.group.name='o2-emission';
 // lumen protons
 const hLumen=K.pointsFlow(hero.g,{points:(()=>{const p=[];for(let i=0;i<=15;i++){const a=-.52+1.04*i/15;const r=1.35+Math.sin(i*2.1)*.14;p.push([Math.sin(a)*r,topY+topTh*.5+Math.sin(i*.8)*.035,Math.cos(a)*r]);}for(let i=0;i<=15;i++){const a=-.4+.8*i/15;const r=.72+Math.cos(i*1.7)*.12;p.push([Math.sin(a)*r,topY+topTh*.68+Math.sin(i*1.1)*.03,Math.cos(a)*r]);}for(let i=0;i<=13;i++){const a=-.6+1.2*i/13;const r=1.0+Math.sin(i*1.9)*.2;p.push([Math.sin(a)*r,topY+topTh*.3+Math.sin(i*.7)*.03,Math.cos(a)*r]);}return p;})(),count:64,color:0x9bffe8,size:.12,opacity:.9,speed:.09,spread:.05});
 hLumen.group.name='lumen-protons';
 const hSynth=K.pointsFlow(root,{points:[[atpW.x-.25,atpW.y-.4,atpW.z],[atpW.x-.1,atpW.y,atpW.z],[atpW.x+.1,atpW.y+.5,atpW.z],[atpW.x+.5,atpW.y+.9,atpW.z]],count:18,color:0x9bffe8,size:.1,opacity:.8,speed:.14,spread:.03});
 hSynth.group.name='proton-flow';

 /* ---------- carriers / buffer ---------- */
 const carrierG=K.group(root);carrierG.name='carrier-shuttles';
 const buffer=K.group(root,-1.0,9.5,1.4);buffer.name='buffer-pool';
 K.torus(buffer,0,0,0,.62,.035,M.rim,TAU,[Math.PI/2,0,0],40);
 K.cylinder(buffer,-.28,0,0,.23,1.7,M.glass,24);K.cylinder(buffer,.28,0,0,.23,1.7,M.glass,24);
 K.cylinder(buffer,-.28,-.9,0,.28,.08,M.brass,24);K.cylinder(buffer,.28,-.9,0,.28,.08,M.brass,24);
 K.cylinder(buffer,-.28,.9,0,.28,.08,M.brass,24);K.cylinder(buffer,.28,.9,0,.28,.08,M.brass,24);
 const atpFill=new T.Mesh(new T.CylinderGeometry(1,1,1,20),M.atp);atpFill.geometry=atpFill.geometry.clone();atpFill.geometry.translate(0,.5,0);atpFill.scale.set(.19,1,.19);atpFill.position.set(-.28,-.9,0);buffer.add(atpFill);
 const nadphFill=new T.Mesh(new T.CylinderGeometry(1,1,1,20),M.nadph);nadphFill.geometry=nadphFill.geometry.clone();nadphFill.geometry.translate(0,.5,0);nadphFill.scale.set(.19,1,.19);nadphFill.position.set(.28,-.9,0);buffer.add(nadphFill);
 K.glowSprite(buffer,-.28,0,0,1.6,0xffc94a,.22);K.glowSprite(buffer,.28,0,0,1.6,0xb79bf0,.22);
 K.sphere(buffer,0,1.05,0,.08,M.brass,undefined,10);
 const calvin=K.group(root,7.4,6.4,1.0);calvin.name='calvin-cycle';calvin.rotation.set(.18,-.05,-.04);
 const CR=2.3;
 K.torus(calvin,0,0,0,CR,.06,new T.MeshStandardMaterial({color:0x14594a,emissive:0x0b4335,emissiveIntensity:.4,roughness:.4,metalness:.1}),TAU,[Math.PI/2,0,0],96);
 K.torus(calvin,0,.03,0,CR,.02,new T.MeshBasicMaterial({color:0x8dffd9,transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false}),TAU,[Math.PI/2,0,0],96);
 const ringArrowMat=new T.MeshStandardMaterial({color:0x9dffe0,emissive:0x35e8b2,emissiveIntensity:1.3,roughness:.3});
 for(let i=0;i<8;i++){const a=i/8*TAU+.2;const c=new T.Mesh(new T.ConeGeometry(.1,.3,6),ringArrowMat);c.position.set(Math.cos(a)*CR,.19,Math.sin(a)*CR);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(-Math.sin(a),0,Math.cos(a)));calvin.add(c);}
 const calvinPts=K.ellipsePoints(0,0,0,CR,CR,0,0,TAU,84);
 const c3Flow=K.moleculeFlow(calvin,{points:calvinPts,closed:true,count:14,atoms:[{c:0x6ee9bd,s:.085,o:[0,0,0]},{c:0x6ee9bd,s:.085,o:[.2,0,0]},{c:0x6ee9bd,s:.085,o:[.4,0,0]}],bonds:[[0,1],[1,2]],speed:.045});
 c3Flow.group.name='c3-flow';
 const c5Flow=K.moleculeFlow(calvin,{points:calvinPts,closed:true,count:11,atoms:[{c:0x9bf0e2,s:.075,o:[.22,0,0]},{c:0x9bf0e2,s:.075,o:[.13,0,.18]},{c:0x9bf0e2,s:.075,o:[-.07,0,.22]},{c:0x9bf0e2,s:.075,o:[-.22,0,.04]},{c:0x9bf0e2,s:.075,o:[-.06,0,-.17]}],bonds:[[0,1],[1,2],[2,3],[3,4],[4,0]],speed:.035});
 c5Flow.group.name='c5-flow';
 const fixLocal=[Math.cos(.55)*CR,.18,Math.sin(.55)*CR],redLocal=[Math.cos(2.55)*CR,.18,Math.sin(2.55)*CR],regLocal=[Math.cos(4.15)*CR,.18,Math.sin(4.15)*CR];
 const rubiscoMat=new T.MeshStandardMaterial({map:tex.enzyme,color:0xe9d4a4,emissive:0x4d3712,emissiveIntensity:.35,roughness:.5});
 const rubiscoDeep=new T.MeshStandardMaterial({map:tex.enzyme,color:0xc6ad78,emissive:0x3a290e,emissiveIntensity:.3,roughness:.55});
 function nodePad(G,r,col){K.cylinder(G,0,-.07,0,r,.14,M.valveDark,30);K.torus(G,0,.005,0,r*.86,.022,new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:1.0,roughness:.35}),TAU,[Math.PI/2,0,0],36);}
 const ruF=K.group(calvin,fixLocal[0],fixLocal[1],fixLocal[2]);ruF.name='rubisco';
 nodePad(ruF,.72,0xffc46a);
 K.sphere(ruF,-.48,0,0,.6,rubiscoMat,[1,.82,1],26);K.sphere(ruF,.48,0,0,.6,rubiscoMat,[1,.82,1],26);
 K.sphere(ruF,0,.34,-.1,.32,rubiscoDeep,[1,.7,1],20);K.sphere(ruF,0,-.25,.16,.28,rubiscoMat,[1,.8,1],18);
 K.sphere(ruF,0,.02,.6,.16,M.active,undefined,18);K.glowSprite(ruF,0,.02,.7,2.0,0xffd56a,.62);
 K.torus(ruF,0,.02,.54,.24,.03,M.active,TAU,[0,0,0],30);
 const redG=K.group(calvin,redLocal[0],redLocal[1],redLocal[2]);
 nodePad(redG,.62,0xffc85a);
 K.sphere(redG,0,.2,0,.5,M.enzyme,[1,.8,1],22);K.torus(redG,0,.2,.38,.44,.04,M.atp,TAU,[0,0,0],34);
 for(let i=0;i<6;i++){const a=i/6*TAU;K.sphere(redG,Math.cos(a)*.44,.2+Math.sin(a*.7)*.14,Math.sin(a)*.44+.02,.07,i%2?M.atp:M.nadph,undefined,10);}
 K.glowSprite(redG,0,.32,.46,2.1,0xffd166,.48);
 const regG=K.group(calvin,regLocal[0],regLocal[1],regLocal[2]);
 nodePad(regG,.6,0x7fe6ff);
 K.torus(regG,0,.24,.15,.5,.04,M.c5,TAU,[0,0,0],34);
 for(let i=0;i<5;i++){const a=i/5*TAU;K.sphere(regG,Math.cos(a)*.5,.24,Math.sin(a)*.5+.15,.08,M.c5,undefined,10);}
 K.sphere(regG,0,.2,-.2,.34,M.enzymeDeep,[1,1.1,1],18);K.glowSprite(regG,0,.3,.4,1.7,0x9fffd8,.4);
 // shuttle curves (world)
 const atpOutCurve=K.curve([[atpW.x,atpW.y+.7,atpW.z],[-3.6,10.35,2.0],[-1.2,10.1,1.7],[1.2,9.4,1.4],[4.6,8.2,1.9],[6.0,7.4,2.3],[7.1,7.0,2.6]]);
 const nadphOutCurve=K.curve([[nadphW.x,nadphW.y,nadphW.z],[-3.9,10.0,1.1],[-1.5,9.8,.7],[1.6,9.0,.8],[4.8,8.0,1.1],[6.6,7.3,1.5],[8.0,7.0,1.6]]);
 const atpBackCurve=K.curve([[6.8,6.4,.9],[4.2,6.8,.5],[1.4,7.7,.6],[-1.2,8.4,.9],[-3.3,7.6,1.1],[-4.6,8.0,1.5]]);
 const nadphBackCurve=K.curve([[8.0,6.2,.4],[5.0,6.6,.1],[1.8,7.2,.2],[-1.3,8.0,.4],[-3.5,7.2,.7],[-5.0,7.8,1.2]]);
 function shuttleCurve(c,material,opacity=.35){const t=K.tube(carrierG,c,.022,new T.MeshStandardMaterial({color:material,emissive:material,emissiveIntensity:.35,transparent:true,opacity,roughness:.4}),false,90);return t;}
 shuttleCurve(atpOutCurve,0xffc85a);shuttleCurve(nadphOutCurve,0xb79bf0);shuttleCurve(atpBackCurve,0x8f7a4a,.22);shuttleCurve(nadphBackCurve,0x6a6088,.22);
 const atpOut=K.moleculeFlow(carrierG,{points:atpOutCurve.points.map(p=>[p.x,p.y,p.z]),count:10,atoms:[{c:0xffd15e,s:.085,o:[0,0,0]},{c:0xffe7a0,s:.065,o:[.18,0,0]},{c:0xffd15e,s:.065,o:[-.16,.1,0]}],bonds:[[0,1],[0,2]],speed:.055});
 atpOut.group.name='atp-out';
 const atpBack=K.moleculeFlow(carrierG,{points:atpBackCurve.points.map(p=>[p.x,p.y,p.z]),count:9,atoms:[{c:0x8f7a4a,s:.09,o:[0,0,0]}],bonds:[],speed:.05});
 atpBack.group.name='atp-back';
 const nadphOut=K.moleculeFlow(carrierG,{points:nadphOutCurve.points.map(p=>[p.x,p.y,p.z]),count:10,atoms:[{c:0xc2a6ff,s:.085,o:[0,0,0]},{c:0xa78ce8,s:.065,o:[.18,0,0]},{c:0xd8c6ff,s:.065,o:[-.16,.1,0]}],bonds:[[0,1],[0,2]],speed:.05});
 nadphOut.group.name='nadph-out';
 const nadphBack=K.moleculeFlow(carrierG,{points:nadphBackCurve.points.map(p=>[p.x,p.y,p.z]),count:8,atoms:[{c:0x6a6088,s:.085,o:[0,0,0]}],bonds:[],speed:.045});
 nadphBack.group.name='nadph-back';

 /* ---------- CO2 / sugar ---------- */
 const carbonG=K.group(root);carbonG.name='carbon-reaction';
 const co2Curve=K.curve([[8.98,7.2,2.3],[9.15,6.98,2.35],[9.3,6.8,2.38],[calvin.position.x+fixLocal[0],calvin.position.y+fixLocal[1]+.2,calvin.position.z+fixLocal[2]]]);
 const co2Tube=K.tube(carbonG,co2Curve,.14,new T.MeshPhysicalMaterial({color:0x9fe8d0,transparent:true,opacity:.18,roughness:.15,clearcoat:1,side:T.DoubleSide,depthWrite:false}),false,100);
 const co2Flow=K.moleculeFlow(carbonG,{points:co2Curve.points.map(p=>[p.x,p.y,p.z]),count:5,atoms:[{c:0x39494e,s:.13,o:[0,0,0]},{c:0xff6a52,s:.1,o:[-.34,0,0]},{c:0xff6a52,s:.1,o:[.34,0,0]}],bonds:[[0,1],[0,2]],speed:.04});
 co2Flow.group.name='co2-inlet';
 const sugarCurve=K.curve([[5.5,6.5,2.4],[5.2,5.6,3.5],[7.2,4.6,4.2],[8.9,4.1,4.5],[10.2,3.9,4.6]]);
 const sugarFlow=K.moleculeFlow(carbonG,{points:sugarCurve.points.map(p=>[p.x,p.y,p.z]),count:6,atoms:[{c:0xffe6a1,s:.08,o:[.3,0,0]},{c:0xffe6a1,s:.08,o:[.15,0,.26]},{c:0xffe6a1,s:.08,o:[-.15,0,.26]},{c:0xffe6a1,s:.08,o:[-.3,0,0]},{c:0xffe6a1,s:.08,o:[-.15,0,-.26]},{c:0xffe6a1,s:.08,o:[.15,0,-.26]}],bonds:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0]],speed:.045});
 sugarFlow.group.name='sugar-output';
 const sugarVesicle=K.group(carbonG,10.3,3.8,4.7);
 K.sphere(sugarVesicle,0,0,0,.6,M.glass,[1,1,1],22);const sugarCrystal=K.mesh(sugarVesicle,new T.IcosahedronGeometry(.38,1),M.sugar);sugarCrystal.rotation.set(.4,.6,.2);K.glowSprite(sugarVesicle,0,0,0,1.8,0xffc24d,.3);
 for(let i=0;i<5;i++){const a=i/5*TAU;K.sphere(sugarVesicle,Math.cos(a)*.3,.08,Math.sin(a)*.3,.06,M.sugar,undefined,8);}

 /* ---------- valves ---------- */
 const valveRig=K.group(root);valveRig.name='valve-rig';
 const lightValve=K.group(valveRig,-9.4,12.5,4.8);lightValve.rotation.y=-.24;lightValve.name='valve-light';lightValve.scale.setScalar(1.2);
 K.cylinder(lightValve,0,0,-.18,1.8,.12,M.valveDark,48).rotation.x=Math.PI/2;
 K.torus(lightValve,0,0,-.1,1.64,.09,M.valveMetal,TAU,[0,0,0],48);
 K.torus(lightValve,0,0,0,1.5,.1,M.brass,TAU,[0,0,0],48);K.torus(lightValve,0,0,.06,1.28,.035,M.rim,TAU,[0,0,0],48);
 for(let i=0;i<12;i++){const a=i/12*TAU;const tk=K.box(lightValve,Math.cos(a)*1.72,Math.sin(a)*1.72,0,.11,.24,.06,M.brass);tk.rotation.z=a;}
 const irisBlades=[];
 for(let i=0;i<10;i++){const a=i/10*TAU;const b=K.box(lightValve,Math.cos(a)*.85,Math.sin(a)*.85,.02,1.35,.15,.04,new T.MeshStandardMaterial({color:0xc9b06b,metalness:.75,roughness:.34,emissive:0x6b3d0c,emissiveIntensity:.25}));b.rotation.z=a;irisBlades.push({m:b,a});}
 const irisCore=K.glowSprite(lightValve,0,0,.1,3.4,0xffd77a,.55);
 const irisWarn=K.torus(lightValve,0,0,.02,1.72,.045,M.warn,TAU,[0,0,0],40);irisWarn.visible=false;
 const lightBeam=K.tube(root,K.curve([[-9.3,12.4,4.7],[-8.7,11.2,3.6],[-8.2,9.7,2.4]]),.8,new T.MeshBasicMaterial({color:0xffe2a1,transparent:true,opacity:.075,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide}),false,28);
 const co2Valve=K.group(valveRig,11.0,9.0,4.6);co2Valve.name='valve-co2';co2Valve.scale.setScalar(1.5);
 K.cylinder(co2Valve,0,-.72,0,.9,.2,M.valveDark,28);K.cylinder(co2Valve,0,-.5,0,.52,.26,M.valveMetal,24);
 K.sphere(co2Valve,0,-.02,0,.54,M.valveMetal,[1,.92,1],22);
 K.torus(co2Valve,0,-.26,0,.64,.05,M.brass,TAU,[Math.PI/2,0,0],36);
 K.box(co2Valve,0,.02,.46,.82,.52,.08,new T.MeshStandardMaterial({color:0x0e3430,roughness:.4,metalness:.5}));
 const co2GateA=K.box(co2Valve,.18,.02,.53,.36,.44,.05,M.valveGlow);const co2GateB=K.box(co2Valve,-.18,.02,.53,.36,.44,.05,M.valveGlow);
 K.cylinder(co2Valve,0,.46,0,.08,.42,M.brass,14);
 const co2Wheel=K.group(co2Valve,0,.72,0);co2Wheel.rotation.x=-.5;
 K.torus(co2Wheel,0,0,0,.66,.055,M.brass,TAU,[0,0,0],40);
 for(let i=0;i<4;i++){const s=K.box(co2Wheel,0,0,0,1.26,.045,.045,M.brass);s.rotation.z=i/4*Math.PI;}
 K.sphere(co2Wheel,0,0,.03,.11,M.valveMetal,undefined,12);
 K.sphere(co2Valve,0,-.28,.52,.1,new T.MeshStandardMaterial({color:0xd8fff4,emissive:0x58e8c8,emissiveIntensity:1.4,roughness:.25}),undefined,10);
 K.glowSprite(co2Valve,0,-.28,.58,1.3,0x7dffe0,.5);
 K.tube(co2Valve,K.curve([[.15,-.1,0],[-.6,-.6,-.8],[-1.35,-1.2,-1.6]]),.11,M.valveMetal,false,26);
 const co2Warn=K.torus(co2Valve,0,-.02,0,.88,.04,M.warn,TAU,[Math.PI/2,0,0],40);co2Warn.visible=false;
 const waterValve=K.group(valveRig,-11.5,5.2,5.7);waterValve.name='valve-water';waterValve.scale.setScalar(1.5);
 K.cylinder(waterValve,0,-.72,0,.9,.2,M.valveDark,28);K.cylinder(waterValve,0,-.5,0,.52,.26,M.valveMetal,24);
 K.sphere(waterValve,0,-.02,0,.54,M.valveMetal,[1,.92,1],22);
 K.torus(waterValve,0,-.26,0,.64,.05,M.brass,TAU,[Math.PI/2,0,0],36);
 K.box(waterValve,0,.02,.46,.82,.52,.08,new T.MeshStandardMaterial({color:0x0e2f34,roughness:.4,metalness:.5}));
 const waterGateA=K.box(waterValve,.18,.02,.53,.36,.44,.05,new T.MeshStandardMaterial({color:0x8fd8ff,emissive:0x3aa6d8,emissiveIntensity:1.0,roughness:.3}));
 const waterGateB=K.box(waterValve,-.18,.02,.53,.36,.44,.05,new T.MeshStandardMaterial({color:0x8fd8ff,emissive:0x3aa6d8,emissiveIntensity:1.0,roughness:.3}));
 K.cylinder(waterValve,0,.46,0,.08,.42,M.brass,14);
 const waterWheel=K.group(waterValve,0,.72,0);waterWheel.rotation.x=-.5;
 K.torus(waterWheel,0,0,0,.66,.055,M.brass,TAU,[0,0,0],40);
 for(let i=0;i<4;i++){const s=K.box(waterWheel,0,0,0,1.26,.045,.045,M.brass);s.rotation.z=i/4*Math.PI;}
 K.sphere(waterWheel,0,0,.03,.11,M.valveMetal,undefined,12);
 K.sphere(waterValve,0,-.28,.52,.1,new T.MeshStandardMaterial({color:0xcaf2ff,emissive:0x36a6e0,emissiveIntensity:1.4,roughness:.25}),undefined,10);
 K.glowSprite(waterValve,0,-.28,.58,1.3,0x6fdcff,.5);
 K.tube(waterValve,K.curve([[.15,-.1,0],[.6,.6,-.8],[1.35,1.2,-1.6]]),.11,M.valveMetal,false,26);
 const waterWarn=K.torus(waterValve,0,-.02,0,.88,.04,M.warn,TAU,[Math.PI/2,0,0],40);waterWarn.visible=false;
 const tempGauge=K.group(valveRig,13.0,15.0,2.2);tempGauge.name='valve-temp';tempGauge.scale.setScalar(1.35);
 K.cylinder(tempGauge,0,-2.35,0,.9,.2,M.valveDark,28);
 K.cylinder(tempGauge,0,-1.6,0,.55,.28,M.valveMetal,24);K.cylinder(tempGauge,0,-1.25,0,.74,.14,M.brass,26);
 K.box(tempGauge,0,.3,-.22,1.05,4.2,.12,M.valveDark);
 K.box(tempGauge,0,2.4,-.1,1.2,.22,.2,M.brass);K.box(tempGauge,0,-1.75,-.1,.95,.14,.2,M.brass);
 K.cylinder(tempGauge,0,.25,0,.17,3.7,new T.MeshPhysicalMaterial({color:0xe8fff6,transparent:true,opacity:.12,roughness:.05,clearcoat:1,envMapIntensity:.8,side:T.DoubleSide,depthWrite:false}),20);
 const tempFill=new T.Mesh(new T.CylinderGeometry(1,1,1,18),new T.MeshStandardMaterial({color:0xff7a52,emissive:0xff4a26,emissiveIntensity:1.1,roughness:.3}));tempFill.geometry=tempFill.geometry.clone();tempFill.geometry.translate(0,.5,0);tempFill.scale.set(.095,1,.095);tempFill.position.set(0,-1.55,0);tempGauge.add(tempFill);
 K.sphere(tempGauge,0,-1.6,0,.24,new T.MeshStandardMaterial({color:0xff6a48,emissive:0xb52a0e,emissiveIntensity:.9,roughness:.3}),undefined,16);
 for(let i=0;i<7;i++){K.box(tempGauge,.36,-1.25+i*.42,.02,.2,.028,.05,M.brass);}
 const tempDial=K.group(tempGauge,0,2.5,-.04);K.torus(tempDial,0,0,0,.52,.055,M.brass,TAU,[0,0,0],32);K.sphere(tempDial,0,0,.04,.08,M.brass,undefined,10);
 const tempNeedle=K.box(tempDial,0,.22,.04,.045,.46,.03,M.warn);
 const tempWarn=K.torus(tempGauge,0,.2,0,.8,.04,M.warn,TAU,[Math.PI/2,0,0],40);tempWarn.visible=false;
 const tempGlow=K.glowSprite(tempGauge,0,.4,0,2.4,0xff7a5a,.16);
 const valves=[{g:lightValve,warn:irisWarn,key:'light'},{g:co2Valve,warn:co2Warn,key:'co2'},{g:waterValve,warn:waterWarn,key:'water'},{g:tempGauge,warn:tempWarn,key:'temp'}];

 /* ---------- labels ---------- */
 const L={};
 label('类囊体薄膜 · 光反应',-7.6,11.4,3.2,0);
 label('叶绿体基质 · 碳反应',7.0,10.3,2.4,0);
 label('ATP / NADPH 穿梭',0.4,11.4,2.6,0);
 label('叶绿体双层膜',-11.4,10.6,1.0,1);
 label('基粒：类囊体堆叠',-6.6,10.2,3.8,1);
 label('叶绿体基质',4.6,9.4,-.6,1);
 label('H₂O',-9.4,6.5,4.0,2);
 L.o2=label('O₂ 来自水的光解',-8.6,11.1,4.6,2);
 L.lightStatus=label('光反应 · 100%',psiiW.x-1.1,psiiW.y+1.6,psiiW.z+.3,-1,'accent');
 label('水的光解位点',oecW.x-.1,oecW.y+.82,oecW.z+.8,2,'detail');
 label('光子',-10.6,13.4,2.0,2,'detail');
 label('光系统Ⅱ',psiiW.x-.4,psiiW.y+.5,psiiW.z+.3,3,'detail');
 label('电子传递链',-5.9,8.9,3.0,3,'detail');
 label('ATP 合酶',atpW.x+.4,atpW.y+1.1,atpW.z+.2,3,'detail');
 label('类囊体腔 H⁺',-7.4,7.35,2.9,3,'detail');
 label('ATP、NADPH → 碳反应',1.4,11.2,1.2,4);
 label('← ADP、Pi、NADP⁺ 回光反应',1.0,7.3,.6,4);
 label('ATP / NADPH 缓冲池',-1.0,11.0,1.4,4,'detail');
 label('CO₂ 进入基质',10.9,8.5,3.9,5);
 label('RuBisCO · CO₂ 固定',9.2,7.7,3.4,5);
 label('C₃ 还原',calvin.position.x+redLocal[0]-.4,7.6,calvin.position.z+redLocal[2]+.4,6);
 label('C₅ 再生',calvin.position.x+regLocal[0],7.8,calvin.position.z+regLocal[2]+.3,6);
 label('糖类输出',10.6,4.8,5.0,6);
 L.limit=label('限制因素节流阀',0.4,15.4,2.0,7,'accent');
 label('光照阀',-9.4,14.0,5.2,7,'detail');
 label('CO₂ 阀',11.0,10.9,5.0,7,'detail');
 label('水分阀',-11.5,6.9,5.9,7,'detail');
 label('温度表',12.6,18.4,2.2,7,'detail');
 // sugar funnel label for overview
 label('糖类',10.7,4.4,5.1,-1);

 /* ---------- camera targets ---------- */
 const targets=[
  K.target([0.3,8.3,0.2],45,.34,1.05),
  K.target([-1.0,7.2,0.1],31,.28,1.09),
  K.target([-6.5,8.3,2.1],13,-.5,1.1),
  K.target([-5.9,8.62,2.0],10.5,-.22,1.0),
  K.target([-1.0,9.3,1.8],15,.35,1.1),
  K.target([7.6,6.6,1.8],15.5,.28,1.12),
  K.target([7.3,6.4,1.3],13,.08,1.0),
  K.target([0.4,9.2,0.2],47,.18,1.03)
 ];
 if(innerWidth<=700&&innerHeight>innerWidth){targets.forEach(t=>{t.polar=Math.max(.74,t.polar*.84);});}
 let stage=0;
 function setStage(i){stage=i;valveRig.visible=i===0||i===7;beams.visible=!(i>=2&&i<=6);bg.visible=!(i>=2&&i<=6);envOuter.visible=envInner.visible=!(i>=2&&i<=6);lightBeam.visible=!(i>=2&&i<=6);}
 setStage(0);

 /* ---------- animation ---------- */
 let B=.4,lastT=0,tLight=0,tWater=0,tO2=0,tCarbon=0,tOut=0,tBack=0,tCO2=0,tSugar=0;
 function update(time,dt,state){
  const v=state.values;
  if(time<lastT-.001){B=.4;tLight=tWater=tO2=tCarbon=tOut=tBack=tCO2=tSugar=0;}
  lastT=time;
  if(state.playing&&dt>0){
   const m0=LM.bioModel(v,B);
   const target=m0.D<.5?1:(m0.P>=m0.D?0.4+0.6*(1-m0.D/Math.max(m0.P,.001)):0.05+0.35*(m0.P/Math.max(m0.D,.001)));
   const tau=target>B?1.8:.9;
   B+=(target-B)*(1-Math.exp(-dt/tau));B=clamp(B,.02,1);
  }
  const m=LM.bioModel(v,B);
  const lr=m.lightRate,cr=m.carbon,lightOn=v.light>0,waterOn=v.water>0,co2On=v.co2>0;
  if(state.playing&&dt>0){
   tLight+=dt*Math.max(.1,lr/100);tWater+=dt*(waterOn&&lightOn?Math.max(.15,v.water/100):0);tO2+=dt*(waterOn&&lightOn?Math.max(.15,lr/100):0);
   tCarbon+=dt*Math.max(0,cr/100);tOut+=dt*Math.max(.05,lr/100);tBack+=dt*Math.max(0,cr/100);tCO2+=dt*(co2On?Math.max(.08,cr/100):0);tSugar+=dt*Math.max(0,cr/100);
  }
  photonFlows.forEach(f=>f.update(tLight,1,lightOn,.25+.75*m.factors.light));
  waterFlow.update(tWater,1,waterOn&&lightOn,.3+.7*m.factors.water);
  o2Flow.update(tO2,1,waterOn&&lightOn,.3+.7*lr/100);
  hLumen.update(tLight,1,lightOn&&waterOn&&lr>.5,.25+.75*lr/100);
  hSynth.update(tLight,1,lightOn&&waterOn&&lr>.5,.25+.75*lr/100);
  electronFlow.update(tLight,1,lr>1.5,clamp(lr/100,.15,1));
  atpOut.update(tOut,1,lr>1,clamp(.2+.8*lr/100,0,1));
  nadphOut.update(tOut,1,lr>1,clamp(.2+.8*lr/100,0,1));
  atpBack.update(tBack,1,cr>.5,clamp(cr/100,.05,1));
  nadphBack.update(tBack,1,cr>.5,clamp(cr/100,.05,1));
  co2Flow.update(tCO2,1,co2On,clamp(v.co2/100,.05,1));
  sugarFlow.update(tSugar,1,cr>.5,clamp(cr/100,.05,1));
  c3Flow.update(tCarbon,1,cr>.5,clamp(.2+.8*m.D/100,0,1));
  c5Flow.update(tCarbon,1,cr>.5,clamp(.2+.8*(.15+.65*B)/.8,0,1));
  // buffer fill
  const fh=clamp(B,.02,1)*1.55;
  atpFill.scale.y=fh;atpFill.position.y=-.9;
  nadphFill.scale.y=fh;nadphFill.position.y=-.9;
  atpFill.material.emissiveIntensity=.4+.8*B;nadphFill.material.emissiveIntensity=.4+.8*B;
  // rotating enzyme / rotor
  atpRotor.rotation.y+=dt*(state.playing?lr*.025:0);
  ruF.rotation.y=Math.sin(time*.35)*(0.03+0.02*Math.sin(time*.9));
  const hot=smooth(38,50,v.temp);
  ruF.rotation.z=Math.sin(time*18)*.02*hot;
  oecGlow.material.opacity=.25+.45*(lr/100)+.1*Math.sin(time*4);psiiGlow.material.opacity=.06+.3*(lr/100)*(.55+.45*Math.sin(time*5.2));const ps=1.4+.2*Math.sin(time*5.2);psiiGlow.scale.set(ps,ps,1);
  const oecS=1.2+.25*Math.sin(time*3);oecGlow.scale.set(oecS,oecS,1);
  atpGlow.material.opacity=.12+.3*(lr/100);
  // valves
  const limit=m.limit;
  const lightOpen=v.light===0?0:m.factors.light,co2Open=v.co2===0?0:m.factors.co2,waterOpen=v.water===0?0:m.factors.water;
  irisBlades.forEach(({m:b,a})=>{const open=lightOpen;b.rotation.z=a+(1-open)*.62;b.scale.x=clamp(.16+open*.84,.16,1);b.position.set(Math.cos(a)*.85*(.6+open*.4),Math.sin(a)*.85*(.6+open*.4),.02+(1-open)*.2);});
  irisCore.material.opacity=.1+.55*lightOpen;if(lightOn)irisCore.material.opacity*=.7+.3*Math.sin(time*2.2);
  lightBeam.material.opacity=.015+.07*lightOpen;
  co2GateA.position.x=.14+.16*co2Open;co2GateB.position.x=-.14-.16*co2Open;
  co2Wheel.rotation.z=time*.7*(.15+co2Open);
  waterGateA.position.x=.14+.16*waterOpen;waterGateB.position.x=-.14-.16*waterOpen;
  waterWheel.rotation.z=time*.6*(.12+waterOpen);
  tempFill.scale.y=.12+2.5*clamp(v.temp/50,0,1);tempFill.position.y=-1.55;
  tempFill.material.emissiveIntensity=.5+hot*1.6;
  tempNeedle.rotation.z=-1.1+ (1-m.calvinT)*2.2;
  tempGlow.material.opacity=.05+hot*.3;
  valves.forEach(o=>{const isLimit=limit===o.key;o.warn.visible=isLimit;if(isLimit){o.warn.material.emissiveIntensity=1+.5*Math.sin(time*6);o.warn.rotation.z=Math.sin(time*8)*.05;}});
  valveRig.visible=state.stage===0||state.stage===7;
  const labels={light:'光照',co2:'CO₂',water:'水分',temp:'温度'};
  K.setText(L.lightStatus,v.light===0?'无光 · 光反应停止':(lr<25?'光反应 · 受缓冲池限制 '+Math.round(lr)+'%':'光反应 · '+Math.round(lr)+'%'));
  if(stage===7)K.setText(L.limit,'限制因素节流阀 · 当前卡位：'+(limit==='none'?'无单一限制':labels[limit]+' '+(limit==='temp'?Math.round(m.factors.temp*100)+'%':Math.round(m.factors[limit]*100)+'%')));
  else K.setText(L.limit,'限制因素节流阀 · 阅读面板');
  // background drift
  bokeh.position.x=Math.sin(time*.03)*.35;dust.position.y=Math.sin(time*.05)*.25;dust.position.x=Math.cos(time*.04)*.3;
  if(state.cutaway===false){lid.visible=true;lidInner.visible=true;}else{lid.visible=false;lidInner.visible=false;}
 }
 update(0,0,{values:{light:65,co2:65,temp:25,water:80},stage:0,playing:false,cutaway:true});
 return {targets,setStage,setCutaway(open){lid.visible=!open;lidInner.visible=!open;},update};
};
