/* 一刀，切出圆锥曲线 — 光刃几何台 / seven teaching views. */
window.buildScene=function(ctx){
'use strict';
const T=ctx.THREE,root=ctx.root,scene=ctx.scene,sun=ctx.sun,hemi=ctx.hemi,renderer=ctx.renderer;
const K=window.LabKit.create(T,root,scene),M=K.M;
const TAU=Math.PI*2,S3=Math.sqrt(3),R=8/S3,N=760;
const lab=K.buildStatic();
const cone=K.heroCone(root);
const plane=K.planeAssembly(root);
const angleG=K.angleDial(root);
const heightG=K.heightGauge(root);
const eScale=K.eScale(root);
const screen=K.equationScreen(root);
const plaque=K.typePlaque(root);
const curveGroup=new T.Group();curveGroup.name='intersection';root.add(curveGroup);
const focusGroup=new T.Group();focusGroup.name='focus-overlay';root.add(focusGroup);
const directrixGroup=new T.Group();directrixGroup.name='directrix';root.add(directrixGroup);
const liftGroup=new T.Group();liftGroup.name='lift-rig';root.add(liftGroup);
const scan=new T.Mesh(new T.SphereGeometry(1,14,10),M.cyan);scan.name='scan-bead';scan.scale.setScalar(.085);scan.castShadow=false;root.add(scan);
let stage=0,lastKey='',upperPts=[];
sun.color.set(0xffe7c6);sun.intensity=2.35;
sun.position.set(-11,18,14);sun.castShadow=true;
if(sun.shadow){sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-22;sun.shadow.camera.right=22;sun.shadow.camera.top=22;sun.shadow.camera.bottom=-22;sun.shadow.camera.near=1;sun.shadow.camera.far=80;sun.shadow.bias=-.00035;sun.shadow.normalBias=.025;}
sun.target.position.set(0,2,0);root.add(sun.target);
hemi.color.set(0x9fc7dc);hemi.groundColor.set(0x0c141b);hemi.intensity=.55;
const rim=new T.DirectionalLight(0x7fd8ff,.8);rim.position.set(2,9,-12);root.add(rim);
const fill=new T.PointLight(0xffb877,26,30,2);fill.position.set(-8,5,9);root.add(fill);
const cyanFill=new T.PointLight(0x7fe9ff,12,14,2);cyanFill.position.set(-6,1.5,5);root.add(cyanFill);
if(scene&&scene.fog){scene.fog.color.set(0x0a1118);scene.fog.near=26;scene.fog.far=96;}
const labels={};
const L=(text,x,y,z,st,variant)=>ctx.label(text,x,y,z,st,variant===undefined?'detail':variant);
labels.ovCone=L('双圆锥 · 半顶角 30°',-3.8,6.8,0,0,'');
labels.ovBlade=L('光刃 / 截平面',4.3,5.0,3.4,0,'');
labels.cone=L('双圆锥 · 半顶角 30°',-3.8,6.8,0,1);
labels.gen=L('母线与水平面成 60°',3.1,6.4,0,1);
labels.blade=L('光刃 / 截平面',4.4,4.6,3.8,1);
labels.ellipse=L('椭圆 · 0°<α<60°',2.8,4.6,1.2,2);
labels.parabola=L('抛物线 · α=60°',2.4,4.8,1.0,3);
labels.hyperbola=L('双曲线 · 两支',-3.6,4.0,1.2,4);
labels.eScaleTop=L('离心率 e',-6.9,4.0,5.4,5);
labels.eScaleFormula=L('e = sin α / cos 30°',-6.9,3.4,5.4,5);
labels.screenTop=L('消去 y',-4.9,4.1,5.7,6);
labels.screenCoeff=L('A = 1 − m²/3',-4.9,3.3,5.7,6);
labels.screenNote=L('投影方程 ≠ 平面内标准方程',-4.9,.5,5.7,6);
const focusLabels={};
focusLabels.f1e=L('F₁',0,0,0,2);focusLabels.f2e=L('F₂',0,0,0,2);focusLabels.pe=L('P',0,0,0,2);focusLabels.sume=L('',0,0,0,2);
focusLabels.f3=L('焦点 F',0,0,0,3);focusLabels.l3=L('准线 l',0,0,0,3);focusLabels.p3=L('P',0,0,0,3);focusLabels.sum3=L('',0,0,0,3);
focusLabels.f1h=L('F₁',0,0,0,4);focusLabels.f2h=L('F₂',0,0,0,4);focusLabels.ph=L('P',0,0,0,4);focusLabels.sumh=L('',0,0,0,4);
function setText(a,t){if(a&&a.userData&&a.userData.element)a.userData.element.textContent=t;}
function place(a,p){if(a)a.position.set(p[0],p[1],p[2]);}
function hide(a,h){if(a&&a.userData&&a.userData.element)a.userData.element.hidden=!!h;}
function clearGroup(g){for(const o of g.children.slice()){if(o.geometry)o.geometry.dispose();g.remove(o);}}
function conicBranches(a,h){
 const m=Math.tan(a*Math.PI/180),q=m/S3,upper=[],lower=[];
 for(let i=0;i<N;i++){
  const phi=i/N*TAU,c=Math.cos(phi),s=Math.sin(phi);
  const d1=1-q*c;
  if(d1>1e-4){const y=h/d1;if(y<=7.94&&y>=.002){const r=y/S3;upper.push([r*c,y,r*s]);}}
  const d2=1+q*c;
  if(d2<-1e-4){const y=h/d2;if(y>=-7.94&&y<=-.002){const r=-y/S3;lower.push([r*c,y,r*s]);}}
 }
 return [upper,lower].filter(p=>p.length>2);
}
function splitRuns(branch){
 const runs=[];let run=[];
 for(const p of branch){
  if(run.length){const q=run[run.length-1];if(Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])>2.2){runs.push(run);run=[];}}
  run.push(p);
 }
 if(run.length)runs.push(run);
 return runs.filter(r=>r.length>2);
}
function planeSpec(a,h){
 const m=Math.tan(a*Math.PI/180),m2=m*m,inv=1/Math.sqrt(1+m2);
 const kind=a<.25?'圆':Math.abs(a-60)<.25?'抛物线':a<60?'椭圆':'双曲线';
 const e=Math.sin(a*Math.PI/180)/Math.cos(Math.PI/6);
 const e1=[inv,m*inv,0];
 const W=(u,v)=>[e1[0]*u,h+e1[1]*u,v];
 if(kind==='抛物线'){
  const uV=-h/S3,p=h/(4*S3),uF=uV+p,uD=uV-p,t=1.3;
  const uP=uV+p*t*t,vP=2*p*t;
  return {kind,e,m,e1,W,uV,p,uF,uD,uP,vP,F:W(uF,0),D:W(uD,0),P:W(uP,vP),foot:W(uD,vP)};
 }
 const den=3-m2,u0=h*m*Math.sqrt(1+m2)/den;
 const aU=h*Math.sqrt(3*(1+m2))/Math.abs(den),bV=h/Math.sqrt(Math.abs(den));
 const cU=kind==='双曲线'?Math.sqrt(aU*aU+bV*bV):Math.sqrt(Math.max(0,aU*aU-bV*bV));
 let uP,vP;
 if(kind==='双曲线'){const t=.72;uP=u0+aU*Math.cosh(t);vP=bV*Math.sinh(t);}
 else{const t=.92;uP=u0+aU*Math.cos(t);vP=bV*Math.sin(t);}
 return {kind,e,m,e1,W,u0,aU,bV,cU,uP,vP,F1:W(u0-cU,0),F2:W(u0+cU,0),P:W(uP,vP)};
}
function tubeBetween(parent,A,B,r,mat){
 return K.tube(parent,[A,B],r,mat,8,6);
}
function rebuildFocus(a,h){
 clearGroup(focusGroup);clearGroup(directrixGroup);
 const s=planeSpec(a,h),kind=s.kind;
 const ellipseLike=kind==='椭圆'||kind==='圆';
 const hyper=kind==='双曲线';
 const par=kind==='抛物线';
 let sumText='';
 if(par){
  const dPF=Math.hypot(s.P[0]-s.F[0],s.P[1]-s.F[1],s.P[2]-s.F[2]);
  const dD=Math.abs(s.uP-s.uD);
  sumText='|PF| = d = '+dPF.toFixed(3);
  K.sphere(focusGroup,s.F[0],s.F[1],s.F[2],.14,M.cyan);K.sphere(focusGroup,s.P[0],s.P[1],s.P[2],.12,M.gold);
  torusRing(s.F,.24,M.cyan,focusGroup);torusRing(s.P,.2,M.gold,focusGroup);
  tubeBetween(focusGroup,s.P,s.F,.022,M.cyan);
  tubeBetween(focusGroup,s.P,s.foot,.022,M.gold);
  for(let z=-3.4;z<=3.4;z+=.42){const q=s.W(s.uD,z);K.box(directrixGroup,q[0],q[1],q[2],.055,.045,.2,M.cyan);}
  place(focusLabels.f3,s.F);place(focusLabels.l3,s.D);place(focusLabels.p3,s.P);
  place(focusLabels.sum3,[s.P[0],s.P[1]+.9,s.P[2]]);setText(focusLabels.sum3,sumText);
  hide(focusLabels.f3,false);hide(focusLabels.l3,false);hide(focusLabels.p3,false);hide(focusLabels.sum3,false);
 }else{
  const d1=Math.hypot(s.P[0]-s.F1[0],s.P[1]-s.F1[1],s.P[2]-s.F1[2]);
  const d2=Math.hypot(s.P[0]-s.F2[0],s.P[1]-s.F2[1],s.P[2]-s.F2[2]);
  sumText=hyper?'||PF₁|−|PF₂|| = '+Math.abs(d1-d2).toFixed(3):'|PF₁|+|PF₂| = '+(d1+d2).toFixed(3);
  K.sphere(focusGroup,s.F1[0],s.F1[1],s.F1[2],.13,M.cyan);K.sphere(focusGroup,s.F2[0],s.F2[1],s.F2[2],.13,M.cyan);K.sphere(focusGroup,s.P[0],s.P[1],s.P[2],.11,M.gold);
  torusRing(s.F1,.22,M.cyan,focusGroup);torusRing(s.F2,.22,M.cyan,focusGroup);torusRing(s.P,.19,M.gold,focusGroup);
  tubeBetween(focusGroup,s.P,s.F1,.022,M.cyan);tubeBetween(focusGroup,s.P,s.F2,.022,M.cyan);
  if(ellipseLike){place(focusLabels.f1e,s.F1);place(focusLabels.f2e,s.F2);place(focusLabels.pe,s.P);place(focusLabels.sume,[s.P[0],s.P[1]+.9,s.P[2]]);setText(focusLabels.sume,sumText);}
  if(hyper){place(focusLabels.f1h,s.F1);place(focusLabels.f2h,s.F2);place(focusLabels.ph,s.P);place(focusLabels.sumh,[s.P[0],s.P[1]+.9,s.P[2]]);setText(focusLabels.sumh,sumText);}
 }
 const showE=ellipseLike,showH=hyper,showP=par;
 hide(focusLabels.f1e,!showE);hide(focusLabels.f2e,!showE);hide(focusLabels.pe,!showE);hide(focusLabels.sume,!showE);
 hide(focusLabels.f1h,!showH);hide(focusLabels.f2h,!showH);hide(focusLabels.ph,!showH);hide(focusLabels.sumh,!showH);
 hide(focusLabels.f3,!showP);hide(focusLabels.l3,!showP);hide(focusLabels.p3,!showP);hide(focusLabels.sum3,!showP);
 focusGroup.visible=stage>=2&&stage<=4;directrixGroup.visible=stage===3;
}
function torusRing(p,r,material,parent){
 const t=new T.Mesh(new T.TorusGeometry(r,.022,8,24),material);t.position.set(p[0],p[1],p[2]);t.rotation.x=Math.PI/2;parent.add(t);t.castShadow=false;return t;
}
function drawReadout(d,label,value){
 if(!d||!d.ctx||!d.tex)return;
 const x=d.ctx,w=d.canvas.width,h=d.canvas.height;
 x.fillStyle='#0b1a24';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,210,235,.5)';x.lineWidth=2;x.strokeRect(2,2,w-4,h-4);
 x.fillStyle='rgba(150,200,220,.7)';x.font='16px "Segoe UI",sans-serif';x.fillText(label,14,28);
 x.fillStyle='#ffd27a';x.font='700 34px "Segoe UI",sans-serif';x.textAlign='right';x.fillText(value,w-14,64);x.textAlign='left';
 d.tex.needsUpdate=true;
}
function drawPlaque(kind,e,a,h){
 const d=plaque.readout;if(!d||!d.ctx||!d.tex)return;
 const x=d.ctx,w=d.canvas.width,hh=d.canvas.height;
 x.fillStyle='#0b1a24';x.fillRect(0,0,w,hh);x.strokeStyle='rgba(190,150,80,.75)';x.lineWidth=5;x.strokeRect(9,9,w-18,hh-18);
 x.fillStyle='#ffd27a';x.font='700 62px "Microsoft YaHei",sans-serif';x.textAlign='center';x.fillText(kind,w/2,104);
 x.fillStyle='rgba(220,238,245,.88)';x.font='27px "Segoe UI",sans-serif';x.fillText('e = '+e.toFixed(3)+'   ·   α = '+a.toFixed(1)+'°   ·   h = '+h.toFixed(1),w/2,164);
 x.fillStyle='rgba(120,220,245,.65)';x.font='19px "Segoe UI",sans-serif';x.fillText('REAL-TIME  ANALYTIC  INTERSECTION',w/2,210);
 d.tex.needsUpdate=true;
}
function drawScreen(kind,e,a,h,m,A,D,E){
 const d=screen.readout;if(!d||!d.ctx||!d.tex)return;
 const x=d.ctx,w=d.canvas.width,hh=d.canvas.height;
 x.fillStyle='#06131c';x.fillRect(0,0,w,hh);
 x.fillStyle='rgba(80,190,220,.07)';for(let i=0;i<hh;i+=4)x.fillRect(0,i,w,1);
 x.strokeStyle='rgba(120,220,245,.32)';x.lineWidth=2;x.strokeRect(14,14,w-28,hh-28);
 x.fillStyle='#7ce7ff';x.font='700 27px "Segoe UI",sans-serif';x.fillText('CONIC  SCOPE  /  LIVE',54,60);
 x.fillStyle='#ffd27a';x.font='700 62px "Cambria","Microsoft YaHei",serif';x.fillText(kind,54,144);
 x.fillStyle='#d9edf4';x.font='27px "Segoe UI",sans-serif';x.fillText('α = '+a.toFixed(1)+'°    h = '+h.toFixed(1)+'    e = '+e.toFixed(3),54,198);
 const sgn=v=>v>=0?'+ ':'− ';
 x.fillStyle='#c8f6ff';x.font='31px "Cambria",serif';x.fillText('('+A.toFixed(3)+')x² + z² '+sgn(D)+Math.abs(D).toFixed(3)+'x '+sgn(E)+Math.abs(E).toFixed(3)+' = 0',54,266);
 x.fillStyle='rgba(230,248,255,.92)';x.font='22px "Segoe UI",sans-serif';x.fillText('A = 1 − m²/3 = '+A.toFixed(3)+'   ·   '+(A>.001?'A>0 → 椭圆':Math.abs(A)<=.001?'A=0 → 抛物线':'A<0 → 双曲线'),54,318);
 x.fillStyle='rgba(255,205,122,.9)';x.font='20px "Segoe UI",sans-serif';x.fillText('REAL CONIC  /  xz-PROJECTION  ≠  PLANE STANDARD FORM',54,374);
 x.strokeStyle='rgba(120,220,245,.38)';x.lineWidth=2;x.beginPath();x.moveTo(54,414);x.lineTo(w-54,414);x.stroke();
 x.fillStyle='rgba(120,220,245,.35)';for(let i=0;i<18;i++){const bh=18+ (i%5)*11;x.fillRect(60+i*46,500-bh,26,bh);}
 d.tex.needsUpdate=true;
}
function rebuild(a,h){
 const m=Math.tan(a*Math.PI/180),kind=a<.25?'圆':Math.abs(a-60)<.25?'抛物线':a<60?'椭圆':'双曲线',e=Math.sin(a*Math.PI/180)/Math.cos(Math.PI/6);
 const A=1-m*m/3,D=-2*m*h/3,E=-h*h/3;
 plane.group.position.y=h;plane.group.rotation.z=a*Math.PI/180;
 heightG.carriage.position.y=h;heightG.collar.position.y=h;heightG.pointer.position.y=h;
 angleG.needle.rotation.z=a*Math.PI/180;
 eScale.cursor.position.set(-3.1+Math.min(1,e/1.2)*6.2,0,.26);
 drawReadout(angleG.readout,'α',a.toFixed(1)+'°');
 drawReadout(heightG.readout,'h',h.toFixed(1));
 drawReadout(eScale.readout,'e',e.toFixed(3));
 drawPlaque(kind,e,a,h);
 drawScreen(kind,e,a,h,m,A,D,E);
 clearGroup(curveGroup);upperPts=[];
 const branches=conicBranches(a,h);
 for(const branch of branches){
  if(!upperPts.length&&branch[0]&&branch[0][1]>0)upperPts=branch;
  for(const run of splitRuns(branch)){
   const closed=a<59.5&&branch.length>N*.985;
   const pts=run.map(p=>new T.Vector3(p[0],p[1],p[2]));
   const curve=new T.CatmullRomCurve3(pts,closed,'centripetal');
   const tube=new T.TubeGeometry(curve,Math.min(480,Math.max(30,run.length)),.052,8,closed);
   const mesh=new T.Mesh(tube,M.gold);mesh.name='intersection-curve';mesh.renderOrder=8;curveGroup.add(mesh);
   if(!window.__MATH_MAT_FLAT){
    const glow=new T.Mesh(new T.TubeGeometry(curve,Math.min(260,Math.max(20,run.length)),.15,6,closed),M.goldGlow);glow.renderOrder=7;curveGroup.add(glow);
    const step=Math.max(1,Math.floor(run.length/26));
    for(let i=0;i<run.length;i+=step){const bead=new T.Mesh(new T.SphereGeometry(1,8,6),M.gold);bead.position.copy(pts[i]);bead.scale.setScalar(.045);bead.renderOrder=9;curveGroup.add(bead);}
   }
  }
 }
 rebuildFocus(a,h);
 // lift cable + handle from the highest curve point to the gantry trolley
 clearGroup(liftGroup);
 let top=null;for(const p of upperPts){if(!top||p[1]>top[1])top=p;}
 if(top){
  const ringPos=new T.Vector3(top[0],Math.min(top[1]+.45,8.8),top[2]);
  const ring=new T.Mesh(new T.TorusGeometry(.28,.035,8,24),M.brass);ring.position.copy(ringPos);ring.rotation.y=Math.PI/2;ring.castShadow=true;liftGroup.add(ring);
  const hook=new T.Mesh(new T.CylinderGeometry(.035,.035,.22,8),M.brass);hook.position.copy(ringPos).add(new T.Vector3(0,.2,0));liftGroup.add(hook);
  const anchor=new T.Vector3(0,9.15,0),dir=anchor.clone().sub(ringPos),len=dir.length();
  const cable=new T.Mesh(new T.CylinderGeometry(.016,.016,len,8),M.steel);cable.position.copy(ringPos).addScaledVector(dir,.5);cable.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());cable.castShadow=false;liftGroup.add(cable);
 }
 if(renderer&&renderer.shadowMap)renderer.shadowMap.needsUpdate=true;
}
const targets=[
 {target:[0,2.4,0],distance:31,azimuth:-.55,polar:.98},
 {target:[0,2.8,0],distance:26,azimuth:-.45,polar:1.0},
 {target:[.4,2.8,0],distance:15.5,azimuth:-.5,polar:1.02},
 {target:[.2,3.4,0],distance:12.5,azimuth:-.35,polar:.98},
 {target:[0,.6,0],distance:23,azimuth:-.5,polar:1.02},
 {target:[-5.2,1.5,5.2],distance:12,azimuth:.12,polar:1.2},
 {target:[-4.9,2.0,5.4],distance:9.5,azimuth:.12,polar:1.12}
];
function setStage(i){
 stage=i;
 focusGroup.visible=i>=2&&i<=4;
 directrixGroup.visible=i===3;
 eScale.group.visible=i===5;
 screen.group.visible=i===6;
 if(plane.chrome)plane.chrome.visible=i<=1;
 angleG.group.visible=i<=1;
 heightG.group.visible=i<=1;

 if(renderer&&renderer.shadowMap)renderer.shadowMap.needsUpdate=true;
}
function update(time,dt,state){
 const v=state.values||{};const a=Number(v.angle??30),h=Number(v.height??2),key=a+'/'+h;
 if(key!==lastKey){lastKey=key;rebuild(a,h);}
 const pulse=1.9+.3*Math.sin(time*2.2);M.gold.emissiveIntensity=pulse;
 const b=0.55+.22*Math.sin(time*3.0);M.bladeGlow.color.setRGB(1,.84+b*.25,.55+b);
 if(upperPts.length){const idx=Math.floor((time*26)%upperPts.length);const p=upperPts[idx];scan.visible=true;scan.position.set(p[0],p[1],p[2]);}
 else scan.visible=false;
}
setStage(0);rebuild(30,2);lastKey='30/2';
return {targets,update,setStage,setGlassMode:(mode)=>cone.setGlassMode(mode),kind:'conic-lab'};
};
