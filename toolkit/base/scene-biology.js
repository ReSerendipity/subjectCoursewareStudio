(function(){'use strict';
window.buildScene=function(ctx){
 const K=window.SceneKit.create(ctx),{T,root,M}=K;
 const cell=K.group(root,0,4.8,0),membrane=K.group(cell),grana=K.group(),energy=K.group(),calvin=K.group(root,6.5,4.9,0),waterGroup=K.group(),co2Group=K.group();
 const skin=K.material(0x6aab78,{transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false,roughness:.6});
 K.mesh(membrane,new T.SphereGeometry(1,64,24,0,K.TAU,Math.PI/2,Math.PI/2),skin,[0,0,0],[12,4.4,6.4]);
 K.mesh(membrane,new T.SphereGeometry(1,64,20,0,K.TAU,Math.PI/2,Math.PI/2),K.material(0x8bb885,{transparent:true,opacity:.18,side:T.DoubleSide,depthWrite:false}),[0,.05,0],[11.6,4.2,6.1]);
 const lid=K.mesh(membrane,new T.SphereGeometry(1,64,24,0,K.TAU,0,Math.PI/2),skin,[0,0,0],[12,4.4,6.4]);lid.visible=false;
 const back=K.mesh(membrane,new T.SphereGeometry(1,48,14,Math.PI/2,Math.PI,0,Math.PI/2),skin,[0,0,0],[12,4.4,6.4]);
 for(const [rx,rz] of [[12,6.4],[11.65,6.12]]){const p=[];for(let i=0;i<=80;i++){const a=i/80*K.TAU;p.push([rx*Math.cos(a),0,rz*Math.sin(a)]);}K.pipe(membrane,p,.055,0x73a475,true);}
 const bed=K.sphere(cell,0,-1.1,0,1,K.material(0xbad49d,{transparent:true,opacity:.32,depthWrite:false}),[10.8,2.8,5.4]);
 const stackMat=K.material(0x3f906d,{roughness:.43,metalness:.08}),discMat=K.material(0x80b66b,{roughness:.55});
 const centers=[[-7,0,-1.8],[-3.5,0,-2.2],[0,0,-1.6],[-7,0,2],[-3.5,0,2.5],[0,0,2.2]],stacks=[];
 centers.forEach(([x,y,z],n)=>{
  const g=K.group(grana,x,2.8,z);stacks.push(g);
  for(let i=0;i<6;i++){
   K.cyl(g,0,i*.36,0,1.16,.25,stackMat);K.cyl(g,0,i*.36+.13,0,1.04,.04,discMat);K.ring(g,0,i*.36+.01,0,1.14,.055,0x96bd71);
  }
  for(let j=0;j<7;j++){const a=j/7*K.TAU;K.sphere(g,.93*Math.cos(a),2,.93*Math.sin(a),.075,0xe5c877);}
 });
 const lamellae=K.group(grana);
 for(let i=0;i<centers.length;i++){
  const a=centers[i],b=centers[(i+1)%centers.length];if(i===2)continue;
  K.pipe(lamellae,[[a[0],3.55,a[2]],[a[0]+1.5,3.3,a[2]],[b[0],3.55,b[2]]],.13,0x75ad82);
 }
 K.pipe(lamellae,[[-3.5,3.2,-2.2],[-2.5,3.2,0],[-3.5,3.2,2.5]],.14,0x75ad82);
 const photonPaths=[];
 for(let i=0;i<5;i++){
  const c=K.path([[-9+i*2,12,-3],[-8+i*2,8,-2],[-7+i*1.6,4.9,-1.8]]);photonPaths.push(K.particles(energy,c,0xf6cf62,6,.16,true));
 }
 const sun=K.sphere(energy,-9,12,-3,.6,K.material(0xffdc75,{emissive:0xffbd41,emissiveIntensity:.9}));
 const atp=K.path([[0,5.4,2.2],[1.6,6.6,3.2],[4.2,6.3,2.5],[5,5.1,1.5]]),nadph=K.path([[0,5,-1.6],[1.7,6.2,-3],[4.3,6.3,-2.6],[5.3,5,-1.5]]);
 K.pipe(energy,atp,.05,0xd1a744);K.pipe(energy,nadph,.05,0x9674b6);
 const atpFlow=K.particles(energy,atp,0xf2cb66,14,.13,true),nadphFlow=K.particles(energy,nadph,0xb18bc9,14,.13,true);
 const backTrack=K.path([[5,4.8,1.2],[2,3.3,4],[0,3.5,2.2]]);K.pipe(energy,backTrack,.035,0x879da2);const spent=K.particles(energy,backTrack,0xa4bbc0,8,.08,true);
 const calvinPoints=[];for(let i=0;i<=80;i++){const a=i/80*K.TAU;calvinPoints.push([Math.cos(a)*2.7,.15,Math.sin(a)*2.7]);}
 const cycleCurve=K.path(calvinPoints,true);K.pipe(calvin,cycleCurve,.12,0x739dad,true);const cycle=K.particles(calvin,cycleCurve,0x5e9fb8,18,.15,true);
 const phases=[];for(let i=0;i<3;i++){
  const a=i/3*K.TAU+.25,g=K.group(calvin,2.7*Math.cos(a),.15,2.7*Math.sin(a));phases.push(g);
  K.cyl(g,0,0,0,.66,.23,[0xc5b776,0x92b5d0,0xa59dbd][i]);
  for(let j=0;j<(i===0?5:3);j++)K.sphere(g,-.4+j*.2,.27,0,.11,0x63796a);
 }
 function molecule(g,x,y,z,type){const m=K.group(g,x,y,z);
  if(type==='water'){K.sphere(m,0,0,0,.2,0xc97365);K.sphere(m,-.24,.12,0,.13,M.white);K.sphere(m,.24,.12,0,.13,M.white);K.beams(m,[[[0,0,0],[-.24,.12,0]],[[0,0,0],[.24,.12,0]]],.04,M.white);}
  if(type==='oxygen'){K.sphere(m,-.16,0,0,.21,0xc97365);K.sphere(m,.16,0,0,.21,0xc97365);}
  if(type==='carbon'){K.sphere(m,0,0,0,.18,0x555f64);K.sphere(m,-.34,0,0,.21,0xc97365);K.sphere(m,.34,0,0,.21,0xc97365);}
  return m;
 }
 const waters=[],oxygens=[],carbons=[];
 for(let i=0;i<5;i++){waters.push(molecule(waterGroup,-11,6+i*.4,3+(i%2)*.5,'water'));oxygens.push(molecule(waterGroup,-6,7+i*.5,-3,'oxygen'));carbons.push(molecule(co2Group,11,7+i*.6,-1,'carbon'));}
 const sugar=K.group(root,11,3.8,3.8);const atoms=[];for(let i=0;i<6;i++){const a=i/6*K.TAU;atoms.push([.55*Math.cos(a),.55*Math.sin(a),0]);K.sphere(sugar,...atoms[i],.13,0x7f9e71);}K.pipe(sugar,atoms,.045,0xb7c47e,true,false);
 const sugarFlow=K.particles(root,K.path([[8,5,2],[9.5,4.5,3],[11,3.8,3.8]]),0xd5bb69,7,.13);
 ctx.label('叶绿体双层膜',-9,7,4.5,1);ctx.label('基粒 = 类囊体堆叠',-5,6.3,2,3);ctx.label('光子',-9,13,-3,2);
 ctx.label('H₂O → O₂',-10,8,3,2);ctx.label('ATP',2.4,7.4,3,4);ctx.label('NADPH',2.4,7.2,-3,4);
 ctx.label('CO₂ 固定',9,6,1,5);ctx.label('还原',4.5,6,2,6);ctx.label('RuBP 再生',6,6,-3,6);ctx.label('糖类输出',11,5.4,3.8,6);ctx.label('卡尔文循环 · 基质中',6.5,7,0,0);
 const rateLabel=ctx.label('教学示意：粒子速度表示限制因素',0,10,0,-1,'accent');
 const focus=K.highlight([null,membrane,waterGroup,grana,energy,co2Group,calvin,grana]);
 return {targets:K.targets([[0,5,0],[0,5,0],[-7,7,0],[-4,4.2,0],[2,6,0],[8,5,0],[7,5,1],[0,5,0]],23),setStage:focus,setCutaway(open){lid.visible=!open;back.visible=open;},update(time,dt,state){
  const v=state.values,light=Number(v.light??70),co2=Number(v.co2??70),water=Number(v.water??80),temp=Number(v.temp??25);
  const tf=Math.max(0,1-Math.pow((temp-25)/25,2)),rate=Math.max(0,Math.min(light/60,co2/60,water/60,1))*tf;
  photonPaths.forEach(f=>f.update(time,.03+rate*.09,light/100));atpFlow.update(time,rate*.11,rate);nadphFlow.update(time,rate*.1,rate);spent.update(time,rate*.08,rate);cycle.update(time,rate*.065,rate);sugarFlow.update(time,rate*.07,rate);
  waters.forEach((m,i)=>{const u=((time*rate*.12+i/5)%1);m.position.set(-11+u*4,7-u*2.4,3-u);m.visible=water>0&&light>0;});
  oxygens.forEach((m,i)=>{const u=((time*rate*.1+i/5)%1);m.position.set(-6-u*.7,5.5+u*4,-2-u*2);m.visible=rate>0;});
  carbons.forEach((m,i)=>{const u=((time*rate*.1+i/5)%1);m.position.set(12-u*3,8-u*3.1,-1+u);m.visible=co2>0;});
  sun.scale.setScalar(.7+light*.006);K.setText(rateLabel,light===0?'无光：光反应停止，能量载体供给停止':`限制因素模型 · 相对速率 ${(rate*100).toFixed(0)}% · 温度因子 ${tf.toFixed(2)}`);
 }};
};}());
