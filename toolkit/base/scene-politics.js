(function(){'use strict';
window.buildScene=function(ctx){
 const K=window.SceneKit.create(ctx),{T,root,M}=K;
 K.box(root,0,-.18,0,30,.36,20,0xb3c2a1);K.box(root,0,.035,0,28.5,.07,18.5,0xe2dfcb);
 K.road(root,0,1.9,28,2);K.road(root,0,-7.6,27,1.4);K.road(root,12.7,-1.8,1.5,13);K.road(root,-12.7,-1.8,1.5,13);
 const production=K.group(root,-8.6,0,-3.4),distribution=K.group(root,0,0,-4.7),exchange=K.group(root,8.3,0,-2.8),consumption=K.group(root,6.3,0,6),feedback=K.group(),warehouse=K.group(root,-7.8,0,5.8);
 K.box(production,0,.18,0,6.8,.3,5.2,0xa9b8b3);K.box(production,0,2.2,-2.4,6.6,4.1,.2,0x87aaa6);
 K.box(production,-3.2,2.2,0,.2,4.1,5,0xc2d0bf);K.box(production,3.2,2.2,0,.2,4.1,5,0xc2d0bf);
 const factoryRoof=K.box(production,0,4.5,0,7,.2,5.4,0x609497),factoryFront=K.box(production,0,2.2,2.4,6.6,4.1,.12,0x91b5ad);
 for(let i=0;i<4;i++)K.box(production,-2.4+i*1.6,3.2,-2.26,1.1,.7,.05,0xc4e2dc);
 K.sign(production,'PRODUCTION',0,4.1,2.52,4.5,.6,'#609497','#ffffff');
 const conveyor=K.group(production,0,.9,.3);K.box(conveyor,0,.15,0,6,.3,1.15,0x48696d);
 for(let i=0;i<16;i++){const roller=K.cyl(conveyor,-2.8+i*.37,.37,0,.1,1.05,M.silver);roller.rotation.x=Math.PI/2;}
 for(const x of [-2.5,0,2.5])K.box(conveyor,x,-.3,0,.14,.7,.8,M.silver);
 const robot=K.group(production,-1.2,.4,-1.1);K.cyl(robot,0,.2,0,.48,.4,0xd6b06a);
 const arm=K.group(robot,0,.4,0);K.beam(arm,[0,0,0],[0,1.3,0],.18,0xd09b54);K.sphere(arm,0,1.3,0,.25,0x70898a);K.beam(arm,[0,1.3,0],[.8,1.7,.4],.15,0xd09b54);K.beam(arm,[.8,1.7,.4],[.8,1.05,.7],.1,0x789195);K.box(arm,.8,.99,.7,.35,.2,.3,M.dark);
 K.box(production,2,1,-1.3,1.3,1.8,.9,0xd7ddd0);K.box(production,2,1.45,-.82,.8,.5,.03,0x567d8a);K.sphere(production,2.35,1.04,-.78,.08,0xe4bb63);
 K.box(distribution,0,.18,0,4.5,.35,4,0xc8c3a7);K.box(distribution,0,1.7,-.7,4,3,1.8,0xe1cf9d);K.box(distribution,0,3.5,0,4.5,.3,4.1,0xc6b478);
 for(const x of [-1.6,-.55,.55,1.6]){K.cyl(distribution,x,1.8,1.45,.12,3,0xf1e8d1);K.cyl(distribution,x,.38,1.45,.2,.15,0xc1b28b);}
 K.sign(distribution,'DISTRIBUTION',0,3.45,2.12,4,.5,'#c6b478','#344c50');
 const wages=K.group(distribution);for(let i=0;i<3;i++){
  const x=-1.35+i*1.35;K.cyl(wages,x,.45,2.65,.45,.4,[0x81adb0,0xd7b76b,0xc59478][i]);
  for(let j=0;j<4;j++){const coin=K.cyl(wages,x,.72+j*.11,2.65,.24,.085,0xe7bf62);K.ring(wages,x,.76+j*.11,2.65,.18,.015,0xa98d4c);}
 }
 const stalls=[];
 for(let i=0;i<4;i++){
  const g=K.group(exchange,-1.7+(i%2)*3.2,0,-1.5+Math.floor(i/2)*3);stalls.push(g);
  K.box(g,0,.55,0,2,.95,1.3,0xc5b899);K.box(g,0,1.1,0,2.2,.15,1.5,M.white);
  for(const x of [-1,1])for(const z of [-.7,.7])K.beam(g,[x,0,z],[x,2.6,z],.045,0x8b9c97);
  const color=[0xd29272,0x80afb0,0xb3b66f,0xa397b9][i];
  for(let j=0;j<7;j++){const b=K.box(g,-.96+j*.32,2.58,0,.32,.15,1.9,j%2?0xeee7cf:color);b.rotation.x=.1;}
  for(let j=0;j<8;j++)K.sphere(g,-.75+(j%4)*.5,1.28,-.3+Math.floor(j/4)*.55,.16,[0xc98058,0x8fba70,0xe0b870,0x9d88af][i]);
 }
 const shoppers=[];for(let i=0;i<5;i++){const p=K.person(exchange,-2+i*1.2,.05,2.9,[0x779c9b,0xcaa376,0x9482a5][i%3]);p.scale.setScalar(.8);shoppers.push(p);K.box(p,.35,.45,.1,.3,.4,.2,0xd3b783);}
 for(let i=0;i<3;i++){
  const b=K.building(consumption,-2.7+i*2.65,0,2.2,2.5,2+i%2,0xe2d4b8,[0x84a7a1,0xb78e77,0x8c9fb6][i]);
  K.cyl(b,0,2.5+i%2,0,1.7,.7,[0x84a7a1,0xb78e77,0x8c9fb6][i],0,4).rotation.y=Math.PI/4;
  K.box(b,0,.1,1.65,1.7,.12,.55,0x9baf8b);K.person(consumption,-2.6+i*2.6,0,1.8,0x819a8c).scale.setScalar(.65);
 }
 K.grove(consumption,[[-4,0,0,.75],[4.2,0,.2,.8],[-3.5,0,2,.6],[3.7,0,2.2,.55]]);
 K.box(warehouse,0,.15,0,6.2,.25,3.6,0xb9b7a4);
 const warehouseRoof=K.box(warehouse,0,2.8,0,6.5,.18,3.8,0x7a9296);
 K.box(warehouse,0,1.4,-1.75,6.3,2.6,.12,0xd1ceb7);for(const x of [-3,3])K.beam(warehouse,[x,0,1.6],[x,2.75,1.6],.065,M.silver);
 K.sign(warehouse,'INVENTORY',0,2.58,1.8,3.5,.5,'#7a9296','#ffffff');
 const stockItems=[];for(let i=0;i<60;i++)stockItems.push({p:[-2.2+(i%6)*.83,.49+Math.floor(i/18)*.75,-1.05+Math.floor(i%18/6)*.82],s:[.7,.65,.7],c:i%3?0xcfaa76:0xb98f63});
 const inventory=K.batch(warehouse,new T.BoxGeometry(1,1,1),K.material(0xffffff),stockItems);
 const circular=K.path([[-8,1.4,-1],[-4.7,1.4,-5],[-.4,1.4,-2],[5,1.4,-3],[10.2,1.4,0],[8.5,1.4,3.5],[4,1.4,4.5],[-1,1.4,4.2],[-8,1.4,2.8]],true);
 K.pipe(root,circular,.06,0x94b6ad,true);const arrows=K.particles(root,circular,0x77a9a1,24,.12,true);
 const feedbackCurve=K.path([[5,1,8.4],[1,1,8.7],[-3,1,8.5],[-10,1,6],[-11,1,-1],[-8,1,-3]]);
 K.pipe(feedback,feedbackCurve,.055,0xb493b1);const feedbackFlow=K.particles(feedback,feedbackCurve,0xae86ac,18,.12,true);
 const incomeCurve=K.path([[0,1.5,-2],[1,2.6,.2],[4,2.6,1.5],[6,1.3,4.8]]);K.pipe(root,incomeCurve,.04,0xd4b46b);const incomeFlow=K.particles(root,incomeCurve,0xddbb64,15,.11);
 const savingCurve=K.path([[6,1.5,5],[3,3,2],[0,3.4,-1],[-.7,2,-3]]);K.pipe(root,savingCurve,.035,0x8b9eb9);const savingFlow=K.particles(root,savingCurve,0x93a8c4,12,.09,true);
 const trucks=[];
 for(let i=0;i<2;i++){
  const g=K.group(),body=K.box(g,-.25,.95,0,1.7,1.3,1.1,i?0xd4b275:0x7ca7ad);K.box(g,1,.65,0,.8,.9,1.05,0xc5d4c6);K.box(g,1.1,1,.55,.45,.38,.025,0x5c8392);
  for(const x of [-.8,.8])for(const z of [-.61,.61])K.wheel(g,x,.28,z,.24,M.dark,6);trucks.push(g);
 }
 const truckPath=K.path([[-11,0,1.9],[0,0,1.9],[12.7,0,1.9],[12.7,0,-7.6],[0,0,-7.6],[-12.7,0,-7.6],[-12.7,0,1.9]],true);
 const packageMesh=new T.InstancedMesh(new T.BoxGeometry(.52,.5,.52),K.material(0xc49e6d),14);production.add(packageMesh);const dummy=new T.Object3D();
 K.grove(root,[[-13.8,0,6,.75],[13.6,0,5.2,.8],[-3,0,-8.8,.65],[3,0,-8.8,.65],[5,0,-8.8,.65]]);
 ctx.label('生产 · 形成产品',-8.5,5.4,-3,1);ctx.label('分配 · 收入与份额',0,4.7,-4,2);ctx.label('交换 · 市场与流通',8.4,4,-2,3);ctx.label('消费 · 满足生活需要',6,4.5,6,4);ctx.label('需求信息反馈 → 生产',-1,2.4,8.5,5);ctx.label('生产—分配—交换—消费',0,6,1,6);
 const balance=ctx.label('供需平衡示意 · 非价格预测',-7,4.2,5.8,-1,'accent');
 const focus=K.highlight([null,production,distribution,exchange,consumption,feedback,warehouse]);
 function setCutaway(open){factoryRoof.visible=!open;factoryFront.visible=!open;warehouseRoof.visible=!open;}
 setCutaway(true);
 return {targets:K.targets([[0,3,0],[-8.5,2,-3],[0,2,-4],[8.5,2,-2],[6,2,6],[-2,2,6],[0,3,0]],19),setStage:focus,setCutaway,update(time,dt,state){
  const v=state.values,p=Number(v.production??80),d=Number(v.demand??80),income=Number(v.income??65),saving=Number(v.saving??20),capacity=income/100*(1-saving/100);
  const amount=Math.min(60,Math.round(Math.max(0,p-d)*.6));inventory.count=amount;
  const rate=p/100;arm.rotation.y=Math.sin(time*rate*1.5)*.55;
  packageMesh.count=Math.max(2,Math.round(p/120*14));for(let i=0;i<packageMesh.count;i++){dummy.position.set(-2.7+((time*rate*.8+i*.5)%5.4),1.55,.3);dummy.rotation.set(0,0,0);dummy.scale.setScalar(1);dummy.updateMatrix();packageMesh.setMatrixAt(i,dummy.matrix);}packageMesh.instanceMatrix.needsUpdate=true;
  arrows.update(time,.018+p/120*.04,Math.min(1,(p+d)/240));feedbackFlow.update(time,.022+d/120*.025,d/120);incomeFlow.update(time,.05,capacity);savingFlow.update(time,.04,saving/50);
  trucks.forEach((g,i)=>{const u=((time*.012*rate+i*.5)%1),pt=truckPath.getPointAt(u),tan=truckPath.getTangentAt(u);g.position.copy(pt);g.rotation.y=-Math.atan2(tan.z,tan.x);});
  shoppers.forEach((g,i)=>g.position.z=2.9+Math.sin(time*.5*capacity+i)*.16);
  K.setText(balance,p>d?`生产 > 需求：库存增加示意（差值 ${p-d}）`:p<d?`生产 < 需求：库存减少示意（差值 ${p-d}）`:'生产 = 需求：供需平衡示意');
 }};
};}());
