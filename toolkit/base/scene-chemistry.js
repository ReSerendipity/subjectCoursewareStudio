(function(){'use strict';
window.buildScene=function(ctx){
 const K=window.SceneKit.create(ctx),{T,root,M}=K,refinery=ctx.scenario==='refinery';
 const plant=K.group(),shells=[],cutShells=[],stages=[null],flows=[],targets=[[0,4,0]];
 const metal=K.material(0xd4dad7,{metalness:.68,roughness:.36}),bronze=K.material(0xb57b4f,{metalness:.7,roughness:.4});
 K.box(root,0,-.2,0,30,.4,20,0xb8b8a3);K.box(root,0,.025,0,28,.05,15.5,0x7c8684);
 K.road(root,0,8.7,30,1.8);K.road(root,13.3,0,1.5,15.5);
 K.grove(root,Array.from({length:18},(_,i)=>[-13+i*1.55,0,-9.2,.55+(i%3)*.08]));
 K.grove(root,Array.from({length:13},(_,i)=>[-12+i*2,0,7.4,.38]));
 const scenery=K.group();
 for(let i=0;i<4;i++){
  const b=K.building(scenery,-8+i*5,-7.2,3.8,2,1.4+i%2*.5,0xdedfd7,0x718b8d);
  K.box(b,-.8,2.1,0,.7,.25,.7,M.silver);K.cyl(b,.65,2,0,.25,.45,M.silver);
 }
 const rack=[];
 for(let x=-12;x<=12;x+=3){rack.push([[x,.1,5.9],[x,2,5.9]],[[x,.1,7],[x,2,7]],[[x,2,5.9],[x,2,7]],[[x,.2,5.9],[x,1.9,7]]);}
 K.beams(plant,rack,.055,M.silver);
 for(let j=0;j<4;j++)K.pipe(plant,[[-13,2.15,6+j*.25],[12.5,2.15,6+j*.25]],.045,[metal,bronze,0x6f9dab,0x72917a][j]);
 function support(g,r,y){
  const seg=[];for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){const x=Math.cos(a)*r,z=Math.sin(a)*r;seg.push([[x,0,z],[x,y,z]]);K.box(g,x,.12,z,.55,.22,.55,0xa4a59a);}
  K.beams(g,seg,.085,M.silver);
 }
 function tower(x,z,h,r,options={}){
  const g=K.group(plant,x,0,z),base=options.base||.7,bodyH=h-base-.55;
  K.cyl(g,0,.16,0,r+.3,.3,0xb9bab0);support(g,r*.8,base+.4);
  const outer=K.mesh(g,new T.CylinderGeometry(r,r,bodyH,36,1,true),options.mat||metal,[0,base+bodyH/2,0]);shells.push(outer);outer.visible=false;
  const cut=K.mesh(g,new T.CylinderGeometry(r,r,bodyH,36,1,true,Math.PI/4,Math.PI*1.5),options.mat||metal,[0,base+bodyH/2,0]);cut.material=K.material(options.mat||metal);cutShells.push(cut);
  const backing=K.mesh(g,new T.CylinderGeometry(r*.97,r*.97,bodyH,30,1,true,Math.PI/4,Math.PI*1.5),K.material(0x615d4d,{side:T.BackSide,metalness:.45}),[0,base+bodyH/2,0]);cutShells.push(backing);
  K.sphere(g,0,h-.55,0,r,options.mat||metal,[1,.4,1]);K.cyl(g,0,base,0,r,.16,M.silver);K.ring(g,0,h-.55,0,r,.065,M.silver);
  K.cyl(g,0,h-.12,0,r*.18,.4,M.silver);K.ring(g,0,h+.06,0,r*.26,.06,M.dark);
  const internals=K.group(g);cutShells.push(internals);
  const count=options.trays||Math.max(4,Math.floor(bodyH/.95));
  for(let j=0;j<count;j++){
   const yy=base+.4+j*(bodyH-.8)/count;
   K.cyl(internals,0,yy,0,r*.88,.055,j%2?0xd8be77:0xd0d3c5);
   K.ring(internals,0,yy+.055,0,r*.65,.022,bronze);
   if(j<count-1)K.cyl(internals,(j%2?1:-1)*r*.58,yy+.36,0,.09,.68,bronze);
  }
  if(options.coil){const pts=[];for(let i=0;i<=160;i++){const a=i/160*K.TAU*7;pts.push([r*.7*Math.cos(a),base+.4+i/160*(bodyH-.8),r*.7*Math.sin(a)]);}K.pipe(internals,pts,.055,bronze);}
  K.ladder(g,r+.25,.3,.12,h-.8,.43);
  for(const yy of [base+bodyH*.32,base+bodyH*.72]){
   K.platform(g,-r-.48,yy,0,.9,r*2.2,true);
   K.ring(g,0,yy,0,r+.035,.035,M.silver);
  }
  K.pipe(g,[[r,base+.6,0],[r+.7,base+.6,0],[r+.7,base+bodyH-.5,0],[r,base+bodyH-.5,0]],.075,bronze,false,false);
  return g;
 }
 function horizontal(x,z,len,r,y=1.6){
  const g=K.group(plant,x,y,z),body=K.cyl(g,0,0,0,r,len,metal);body.rotation.z=Math.PI/2;
  for(const xx of [-len/2,len/2]){K.sphere(g,xx,0,0,r,metal,[.45,1,1]);K.ring(g,xx,0,0,r,.055,M.dark,'x');}
  for(const xx of [-len*.3,len*.3])K.box(g,xx,-y/2,0,.35,y,r*1.6,M.silver);
  K.cyl(g,0,r+.16,0,.14,.3,M.silver);K.ring(g,0,r+.34,0,.25,.04,M.dark);
  K.pipe(g,[[-len*.4,0,r],[0,.2,r],[len*.4,0,r]],.055,bronze);
  return g;
 }
 function chimney(g,x,z,h){
  for(let j=0;j<5;j++)K.cyl(g,x,h*(j+.5)/5,z,.25,h/5,j%2?0xb25e4d:0xe6e5d9,.24);
  K.ladder(g,x+.28,.2,z,h-.2,.25);
 }
 function register(g,name,x,y,z,index){g.name=name;stages[index]=g;targets[index]=[x,y,z];ctx.label(name,x,y+1,z,index);return g;}
 function valve(p){const g=K.group(plant,...p);K.cyl(g,0,.12,0,.07,.4,bronze);K.wheel(g,0,.35,0,.22,0xb6473c,6).rotation.x=Math.PI/2;}
 function connect(points,color=0xabc6ce,rate=.045,count=12,r=.105){
  const c=K.path(points);K.pipe(plant,c,r,metal);const f=K.particles(plant,c,color,count,.105);flows.push({f,rate});
  const a=points[0],b=points[points.length-1];K.ring(plant,...a,.17,.035,bronze);K.ring(plant,...b,.17,.035,bronze);valve(points[Math.floor(points.length/2)]);return f;
 }
 let failureUnit,heater,compressor,hotFlow,recycleFlow,ratioFlow;
 if(!refinery){
  const reformer=register(tower(-10,-3.5,7.2,1.05,{mat:bronze,coil:true}), '① 转化炉',-10,5,-3.5,1);
  chimney(reformer,-1.4,-.6,9.7);K.box(reformer,0,.8,1.03,.7,.65,.1,0x4c3426);
  const flame=K.sphere(reformer,0,1,0,.5,K.material(0xffba47,{emissive:0xee7722,emissiveIntensity:.9}),[.6,1.5,.6]);
  register(tower(-11,3.25,4.3,1.05,{trays:4}),'② 空气分离器',-11,4.3,3.25,2);
  register(tower(-5.7,-2.8,6.5,1.05,{coil:true}),'③ 变换塔',-5.7,6,-2.8,3);
  register(tower(-5.4,3.2,5.3,1.1,{trays:6}),'④ 洗涤塔',-5.4,5,3.2,4);
  compressor=K.group(plant,-.7,.2,4);K.box(compressor,0,.2,0,3.7,.4,2.1,0x8b9a9d);
  const motor=K.cyl(compressor,-.7,1,0,.57,1.8,0x5d7e8b);motor.rotation.z=Math.PI/2;
  for(let i=0;i<10;i++)K.ring(compressor,-1.45+i*.15,1,0,.59,.025,M.silver,'x');
  failureUnit=K.cyl(compressor,1,1,0,.7,.9,0x9e6d51);failureUnit.rotation.z=Math.PI/2;K.ring(compressor,1.5,1,0,.7,.06,bronze,'x');
  K.beam(compressor,[-.2,1,0],[1.1,1,0],.16,M.silver);register(compressor,'⑤ 压缩机',-.7,2.2,4,5);
  register(tower(1.5,-3,11.7,1.42,{mat:bronze,trays:6,coil:true}),'⑥ 合成氨塔',1.5,10.5,-3,6);
  const ex=horizontal(5.3,2.1,4,.8,3.2);register(ex,'⑦ 热交换器',5.3,4.4,2.1,7);
  for(let j=0;j<5;j++)K.pipe(ex,[[-1.75,-.48+j*.23,.68],[1.75,-.48+j*.23,.68]],.045,bronze);
  register(tower(10,-2.2,6.8,1.32,{coil:true,trays:5}),'⑧ 冷凝器',10,6,-2.2,8);
  const recycle=K.group(plant);register(recycle,'⑨ N₂ / H₂ 循环',7,8,-4.5,9);
  for(const x of [9,11.4])horizontal(x,4.9,2,.75,1.25);
  connect([[-13,1,-3.5],[-11.6,1,-3.5],[-11.6,3,-3.5],[-10,3,-3.5]],0xf1ba6b);
  hotFlow=connect([[-10,6,-3.5],[-10,7.5,-2],[-7,7.5,-2],[-5.7,5.7,-2.8]],0xf1be62);
  connect([[-5.7,1.5,-2.8],[-4,1.5,-1],[-4,4,2],[-5.4,4.3,3.2]],0xdce5e6);
  ratioFlow=connect([[-5.4,1,3.2],[-4,1,4],[-2.1,1,4]],0xe5f1f4,.04,30);
  connect([[-11,3.6,3.25],[-9,4.8,4.5],[-3,4.8,4.5],[-.7,1.8,4]],0x718ee3,.04,6);
  connect([[.8,1.2,4],[2.8,1.2,3],[2.8,2,-3],[1.5,2,-3]],0xc6d5e7);
  connect([[1.5,10.8,-3],[4,10.8,-3],[4,4.2,2.1],[5.3,4,2.1]],0xf4d38c);
  connect([[7.3,3.2,2.1],[8.3,3.2,2.1],[8.3,5.8,-2.2],[10,5.8,-2.2]],0x74c0c5);
  connect([[10,1.2,-2.2],[11,1.2,1.7],[11,1.2,4.9]],0x75c5b2);
  recycleFlow=connect([[10,6,-2.2],[10,8,-5],[.5,8,-5],[-1.8,6,-2],[-1.8,2,4]],0x8cc5a7,.045,20);
  ctx.label('N₂ + 3H₂ ⇌ 2NH₃',2,13,-3,-1,'accent');ctx.label('蓝：N₂　浅色：H₂　绿：循环气',0,1,7,-1);
 }else{
  const harbor=K.water(root,-13.1,.02,-1,3.6,14,0x578c9c);
  const ship=K.group(root,-13.2,.15,-3);ship.rotation.y=Math.PI/2;
  const sh=new T.Shape();sh.moveTo(-2.7,0);sh.lineTo(-1.8,-.6);sh.lineTo(2,-.6);sh.lineTo(2.7,0);sh.lineTo(2,.6);sh.lineTo(-1.8,.6);sh.closePath();
  const hull=K.mesh(ship,new T.ExtrudeGeometry(sh,{depth:.6,bevelEnabled:true,bevelSegments:1,bevelSize:.06,bevelThickness:.08}),0x384d58,[0,.6,0]);hull.rotation.x=Math.PI/2;
  K.box(ship,1.3,1,0,.8,.9,1,0xe6e5da);K.box(ship,1.4,1.6,0,.5,.3,.7,0x759eae);K.cyl(ship,1.2,1.9,0,.12,.5,0xb8694c);
  for(let j=0;j<5;j++)K.box(ship,-1.5+j*.5,.8,0,.44,.5,.9,[0xad684a,0x6a949e,0xb6aa71][j%3]);
  const crane=K.group(root,-11.3,0,-6);K.beam(crane,[0,0,0],[0,5,0],.12,M.silver);K.beam(crane,[0,5,0],[-2.5,5,-1],.09,M.silver);K.beam(crane,[-2.5,5,-1],[-2.5,2,-1],.018,M.dark);
  register(tower(-10.4,3.1,3.6,1.4,{trays:2}),'① 原油储罐',-10.4,3.3,3.1,1);
  register(horizontal(-6.9,3.4,3.7,.75,1.7),'② 电脱盐罐',-6.9,3.1,3.4,2);
  heater=register(tower(-8,-2.4,6.8,1.1,{mat:bronze,coil:true}),'③ 常压加热炉',-8,6,-2.4,3);chimney(heater,-1.4,-.3,10.6);
  failureUnit=K.box(heater,0,.8,1.05,.7,.8,.15,0x553b2e);
  register(tower(-3.5,-1.5,11.8,1.35,{trays:10}),'④ 常压蒸馏塔',-3.5,10.8,-1.5,4);
  register(tower(1,-3.4,8.7,1.55,{trays:7}),'⑤ 减压蒸馏塔',1,8,-3.4,5);
  const riser=K.group(plant,5,0,-2.5);K.platform(riser,0,3,0,2.1,2.1,true);K.platform(riser,0,7.2,0,2.1,2.1,true);K.pipe(riser,[[0,.7,0],[0,8.5,0],[.4,9.1,0],[2.1,9.1,0],[2.6,7.3,0]],.32,bronze);K.ladder(riser,-.6,.1,.7,8.7,.45);register(riser,'⑥ 提升管反应器',5,9.3,-2.5,6);
  register(tower(8,-3,7.8,1.22,{mat:bronze,trays:4}),'⑦ 再生器',8,7,-3,7);chimney(plant,10.6,-5.3,12.8);
  register(tower(5.5,3.4,8.1,1.13,{trays:8}),'⑧ 产品分馏塔',5.5,7.6,3.4,8);
  const products=K.group(plant);register(products,'⑨ 产品罐区',10.5,3.8,4,9);
  [0x77a5b5,0xcdaf63,0x80a889,0xa17d66].forEach((color,i)=>{
   const x=9+(i%2)*2.2,z=2+Math.floor(i/2)*3,r=.85;K.cyl(products,x,1.4,z,r,2.5,metal);K.cyl(products,x,1.5,z,r+.012,.4,color);K.sphere(products,x,2.65,z,r,metal,[1,.3,1]);K.ring(products,x,.2,z,r+.14,.045,M.silver);K.ladder(products,x+.9,.1,z,2.5,.3);
   connect([[5.5,6.7-i*1.2,3.4],[7.5,6.7-i*1.2,3.4],[7.5,1.8,z],[x,1.8,z]],color,.045,8,.075);
  });
  connect([[-10.4,1,3.1],[-9,1,4.8],[-7,1,4.8],[-6.9,1.7,3.4]],0x8a7053);
  connect([[-5.1,1.7,3.4],[-5,2,1],[-8,2,1],[-8,2,-2.4]],0xb5965c);
  hotFlow=connect([[-8,5.8,-2.4],[-6,5.8,-2.4],[-6,3,-1.5],[-3.5,3,-1.5]],0xf2b960);
  connect([[-3.5,1.2,-1.5],[-1.5,1.2,-1.5],[-1.5,3,-3.4],[1,3,-3.4]],0xb39663);
  connect([[1,1,-3.4],[3,1,-3.4],[3,1,-2.5],[5,1,-2.5]],0xaf8b60);
  connect([[8,3,-3],[7,3,-1],[5,1.3,-2.5]],0xc4a274);
  connect([[5.5,8.5,-2.5],[6.8,8.5,0],[6.8,5,3.4],[5.5,5,3.4]],0xe9c480);
  connect([[-3.5,10.8,-1.5],[-1,11,-1.5],[-1,4.5,2],[2.5,4.5,2]],0x99c1cf);
  horizontal(.8,3.8,2.8,.65,2.2);
  ctx.label('分馏：物理变化　裂化：化学变化',0,13,0,-1,'accent');ctx.label('彩色颗粒表示物流，尺寸与速度为教学示意',0,1,7,-1);
 }
 const fault=K.group(plant);fault.name='failure-demonstration';fault.visible=false;
 const faultPosition=refinery?[-8,1.2,-2.4]:[.3,1.4,4];fault.position.set(...faultPosition);
 const smokeMat=K.material(0x5e615c,{transparent:true,opacity:.33,depthWrite:false,roughness:1}),smoke=[];
 for(let i=0;i<8;i++)smoke.push(K.sphere(fault,Math.sin(i*2)*.5,1+i*.4,Math.cos(i)*.4,.45+i*.07,smokeMat));
 const sparks=[];for(let i=0;i<16;i++){const a=i*2.4;const s=K.sphere(fault,Math.sin(a),.8+(i%4)*.35,Math.cos(a),.065,K.material(0xffbd4b,{emissive:0xff8b28,emissiveIntensity:2}));sparks.push(s);}
 const fire=K.sphere(fault,0,.8,0,.55,K.material(0xffa435,{emissive:0xff5c19,emissiveIntensity:1.5,transparent:true,opacity:.8}),[.7,1.8,.7]);
 const faultLabel=ctx.label('',refinery?-8:.3,refinery?8.7:4.4,refinery?-2.4:4,-1,'danger');
 const process=ctx.label('',0,.7,-6,-1);
 const highlight=K.highlight(stages);let cutaway=true;
 function setCutaway(open){cutaway=open;shells.forEach(o=>o.visible=!open);cutShells.forEach(o=>o.visible=open);}
 setCutaway(true);
 return {targets:K.targets(targets,20),setCutaway,setStage:highlight,update(time,dt,state){
  const values=state.values,temp=Number(values.temp??(refinery?365:450)),pressure=Number(values.pressure??(refinery?5:20));
  const damaged=refinery?temp>=420:pressure>30,warning=refinery?temp>400:pressure>=28;
  failureUnit.material.color.set(damaged?0xc34732:warning?0xbc6a43:refinery?0x553b2e:0x9e6d51);failureUnit.material.emissive.set(damaged?0x8a2316:0x000000);failureUnit.material.emissiveIntensity=damaged?.6:0;
  fault.visible=damaged;fire.scale.y=1.7+.25*Math.sin(time*5);
  smoke.forEach((s,i)=>{s.position.y=1+((time*.4+i*.45)%4);s.position.x=Math.sin(i*2+time*.25)*.55;s.scale.setScalar(.8+s.position.y*.18);});
  sparks.forEach((s,i)=>{const p=((time*.7+i/16)%1);s.position.set(Math.sin(i*2.4)*(p*2),.4+p*2,Math.cos(i*2.4)*(p*2));});
  flows.forEach(({f,rate})=>f.update(time,rate*(damaged?.15:1)*(refinery?.65+pressure/15:.6+pressure/35),damaged?.35:1));
  if(ratioFlow)ratioFlow.update(time,.04,Math.min(1,Number(values.ratio??3)/5));
  if(recycleFlow)recycleFlow.update(time,.045,Number(values.recycle??80)/100);
  if(hotFlow)hotFlow.mesh.material.emissiveIntensity=.2+Math.max(0,temp-300)/400;
  K.setText(faultLabel,damaged?(refinery?'过热损伤演示 · 炉体异常':'超压失效演示 · 请降压复位'):warning?(refinery?'温度超过 400°C：结焦增多':'压缩机高压预警 ≥ 28 MPa'):'');
  K.setText(process,refinery?`${temp}°C · ${pressure}（控制值） · 非等比例工艺示意`:`${temp}°C · ${pressure} MPa · H₂/N₂ = ${Number(values.ratio??3).toFixed(1)} · 循环 ${values.recycle??80}%`);
  if(state.cutaway!==undefined&&state.cutaway!==cutaway)setCutaway(state.cutaway);
 }};
};}());
