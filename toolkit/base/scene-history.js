(function(){'use strict';
window.buildScene=function(ctx){
 const K=window.SceneKit.create(ctx),{T,root,M}=K;
 K.box(root,0,-.28,0,30,.5,20,0x7f866a);K.terrain(root,30,13,(x,z)=>.01+.12*Math.sin(x*.3)*Math.cos(z*.4),0x889174);
 const river=K.water(root,0,.02,7.2,30,4.9,0x617f84);
 K.box(root,0,.08,4.6,30,.18,.6,0x969581);K.box(root,0,.08,9.7,30,.18,.4,0x969581);
 const mine=K.group(root,-10,0,-3.5),engine=K.group(root,-4,0,-1.2),factory=K.group(root,3,0,-2.8),town=K.group(),rail=K.group(),ships=K.group();
 const hill=K.sphere(mine,0,.3,-1,3,0x686d59,[1.1,.75,1]);
 K.box(mine,0,.8,1.7,2.5,1.8,.3,0x343a35);K.beams(mine,[[[-1.35,0,1.9],[-1.35,2,1.9]],[[1.35,0,1.9],[1.35,2,1.9]],[[-1.35,2,1.9],[1.35,2,1.9]]],.17,M.wood);
 const headframe=[];for(const z of [-.4,1.3])headframe.push([[-1.6,0,z],[-.6,5.8,z]],[[1.6,0,z],[.6,5.8,z]],[[-1.4,1.1,z],[1,3.7,z]],[[1.4,1.1,z],[-1,3.7,z]]);headframe.push([[-.8,5.8,-.4],[.8,5.8,-.4]],[[-.8,5.8,1.3],[.8,5.8,1.3]]);K.beams(mine,headframe,.1,0x735740);
 const mineWheel=K.wheel(mine,0,5.5,.5,.65,M.dark,8);K.beam(mine,[0,5.9,.5],[0,.5,.5],.025,M.dark);K.ladder(mine,-1.25,0,1.4,5,.45);
 K.beams(root,[[[-12,.2,-1.7],[-5,.2,-1.7]],[[-12,.2,-.7],[-5,.2,-.7]]],.035,M.silver);
 const carts=[];for(let i=0;i<2;i++){
  const g=K.group(root,-10+i*2,0,-1.2);carts.push(g);K.box(g,0,.45,0,1.4,.15,1.1,M.dark);
  for(const z of [-.55,.55])K.box(g,0,.83,z,1.4,.65,.1,0x866c4e);for(const x of [-.65,.65])K.box(g,x,.83,0,.1,.65,1.1,0x866c4e);
  for(const x of [-.43,.43])for(const z of [-.61,.61])K.wheel(g,x,.3,z,.22,M.dark,5);
  for(let j=0;j<7;j++)K.sphere(g,(j%3)*.35-.35,.95+(j%2)*.15,Math.floor(j/3)*.28-.3,.25,0x303734);
 }
 K.box(engine,0,.2,0,5,.4,4,0xa6a08c);K.box(engine,-1.25,.8,-.7,1.7,1.3,1.5,0x995e47);
 const boiler=K.cyl(engine,-1.25,1.65,-.7,.75,2.8,0x76848a);boiler.rotation.z=Math.PI/2;
 for(const x of [-2.5,-.1])K.ring(engine,x,1.65,-.7,.76,.05,M.copper,'x');K.cyl(engine,-2.1,3.1,-.7,.18,2.7,0x58646a);
 K.pipe(engine,[[-1.2,2.35,-.7],[-1.2,3,-.7],[.2,3,-.7],[.2,2.3,0]],.095,M.copper);
 K.box(engine,.2,2.2,-.7,.45,4,.5,0x606d70);K.box(engine,.2,4.4,-.7,.9,.2,1,M.silver);
 const beam=K.group(engine,.2,4.5,-.7);K.box(beam,0,0,0,3.9,.27,.3,0x6c8b8a);K.sphere(beam,0,0,0,.22,M.copper);
 const pistonHousing=K.cyl(engine,-1.5,1.3,.5,.42,1.7,M.silver);K.ring(engine,-1.5,2.15,.5,.44,.05,M.copper);
 const piston=K.group(engine,-1.5,2,.5);K.cyl(piston,0,.65,0,.095,1.7,M.silver);K.beam(piston,[0,1.4,0],[0,1.8,-1.2],.065,M.silver);
 const flywheel=K.wheel(engine,1.6,1.65,.75,1.4,0x40595d,12);const crankpin=K.sphere(flywheel,.64,0,.15,.12,M.copper);
 const connecting=K.beam(engine,[1.6,1.65,.9],[1.7,4.5,-.7],.065,M.silver);
 K.pipe(engine,[[1.5,1.2,-.8],[2.8,1.2,-.8],[4.3,1.2,-.8]],.08,0x7b8c8b);
 const wall=K.box(factory,0,2,-2.9,10,4,.25,0xa46c50);K.box(factory,-5,2,0,.25,4,6,0xa46c50);K.box(factory,5,2,0,.25,4,6,0xa46c50);
 const front=K.group(factory);K.box(front,0,2,3,10,4,.2,0xa46c50);
 const brickItems=[];for(let row=0;row<16;row++)for(let col=0;col<22;col++)brickItems.push({p:[-4.85+col*.45+(row%2)*.2,.15+row*.24,3.13],s:[.41,.19,.03],c:row%3?0xad7255:0x925c46});
 K.batch(front,new T.BoxGeometry(1,1,1),K.material(0xffffff),brickItems);
 const windows=[];for(let x=-4;x<5;x+=1.8){windows.push({p:[x,2.5,3.17],s:[1,1.4,.04]});windows.push({p:[x,2.5,-2.75],s:[1,1.4,.04]});}K.batch(factory,new T.BoxGeometry(1,1,1),0x56777e,windows);
 K.box(factory,0,.13,0,10,.2,6,0xb6ad94);
 const roofs=K.group(factory);
 for(let i=0;i<4;i++){
  const s=new T.Shape();s.moveTo(0,0);s.lineTo(2.5,0);s.lineTo(2.5,1.25);s.closePath();
  K.mesh(roofs,new T.ExtrudeGeometry(s,{depth:6,bevelEnabled:false}),0x697c7d,[-5+i*2.5,4,-3]);
  K.box(roofs,-2.55+i*2.5,4.7,0,.08,.9,5.7,0x99bbc0);
 }
 K.cyl(factory,4,4.5,-2,.4,9,0x9b664e,.3);for(const y of [2,4,6,8])K.ring(factory,4,y,-2,.42,.05,0x6e5747);
 const looms=K.group(factory),spools=[];
 for(let i=0;i<6;i++){
  const g=K.group(looms,-3.5+(i%3)*3,0,-1.2+Math.floor(i/3)*2.7);
  K.box(g,0,.7,0,2,.14,1.5,0x8b7353);const frame=[];for(const x of [-.9,.9])for(const z of [-.65,.65])frame.push([[x,.1,z],[x,2,z]]);frame.push([[-.9,2,-.65],[.9,2,-.65]],[[-.9,2,.65],[.9,2,.65]]);K.beams(g,frame,.055,0x6c6753);
  for(const z of [-.6,.6]){const s=K.cyl(g,0,1.3,z,.18,1.8,0xe0cf9b);s.rotation.z=Math.PI/2;spools.push(s);}
  const threads=[];for(let j=0;j<16;j++)threads.push([[-.8+j*.105,1.35,-.65],[-.8+j*.105,.95,.65]]);K.beams(g,threads,.011,0xe4d9b5);
  K.box(g,0,1.17,0,1.85,.5,.05,0xaf9b6a);
 }
 K.pipe(factory,[[-5.8,2.7,0],[-2,2.7,0],[4.5,2.7,0]],.08,M.dark);
 for(const x of [-3,0,3])K.ring(factory,x,2.7,0,.3,.07,M.dark,'x');
 K.beams(rail,[[[-14,.25,2.8],[14,.25,2.8]],[[-14,.25,3.65],[14,.25,3.65]]],.04,M.silver);
 const sleepers=[];for(let x=-14;x<14;x+=.6)sleepers.push({p:[x,.16,3.225],s:[.18,.12,1.4]});K.batch(rail,new T.BoxGeometry(1,1,1),M.wood,sleepers);
 const locomotive=K.group(rail,-3,.33,3.23),trainWheels=[];K.box(locomotive,0,.38,0,4,.2,1.25,0x3b4948);
 const trainBoiler=K.cyl(locomotive,.25,1,0,.53,2.3,0x45595b);trainBoiler.rotation.z=Math.PI/2;K.cyl(locomotive,1,1.85,0,.18,1.1,M.dark,.25);
 K.box(locomotive,-1.2,1.2,0,.9,1.2,1.2,0x895746);K.box(locomotive,-1.2,1.9,0,1.15,.16,1.45,M.dark);K.box(locomotive,-1.2,1.45,.62,.5,.5,.035,0x9ab5b2);
 for(const x of [-1.3,-.25,.8])for(const z of [-.7,.7])trainWheels.push(K.wheel(locomotive,x,.42,z,.4,0x93654b,8));
 K.sphere(locomotive,1.45,1.1,0,.18,0xead099);
 const boat=K.group(ships,3,.18,7.2),paddles=[];
 const shape=new T.Shape();shape.moveTo(-3,0);shape.lineTo(-2,-.8);shape.lineTo(2.3,-.8);shape.quadraticCurveTo(3.3,0,2.3,.8);shape.lineTo(-2,.8);shape.closePath();
 const hull=K.mesh(boat,new T.ExtrudeGeometry(shape,{depth:.65,bevelEnabled:true,bevelSize:.1,bevelThickness:.12,bevelSegments:1}),0x4c5b54,[0,.65,0]);hull.rotation.x=Math.PI/2;
 K.box(boat,-.3,.95,0,3.7,.6,1.3,0xdfd0b1);K.box(boat,-.3,1.35,0,4,.15,1.6,0x805a43);K.cyl(boat,.5,2,0,.25,1.4,0xb39359);K.cyl(boat,.5,2.65,0,.29,.15,M.dark);
 for(const z of [-1,1]){const wheel=K.wheel(boat,0,.55,z,.78,0x8e634b,10);paddles.push(wheel);for(let j=0;j<10;j++){const a=j/10*K.TAU;const b=K.box(wheel,.74*Math.cos(a),.74*Math.sin(a),0,.3,.12,.45,0x9c7453);b.rotation.z=a;}}
 K.beam(boat,[-2,1.4,0],[-2,3.5,0],.045,M.wood);K.box(boat,-1.7,3.3,0,.65,.35,.035,0xd0b475);
 for(let i=0;i<5;i++){
  const x=7.8+(i%3)*2.15,z=-6.6+Math.floor(i/3)*2.6,b=K.building(town,x,z,1.8,1.8,2,0xac8064,0x686d65);
  const roof=K.cyl(b,0,2.15,0,1.45,.7,0x6d756e,0,4);roof.rotation.y=Math.PI/4;K.box(b,.4,2.6,-.4,.25,.8,.3,0x91684f);
 }
 for(let i=0;i<9;i++){const p=K.person(root,-7+i*2.2,.1,i%2?1.6:-.4,[0x7e8a80,0x8b7762,0x657e89][i%3]);p.scale.setScalar(.65);}
 K.grove(root,[[-13,0,-7,1.1],[-7,0,-7,1],[-6,0,-6,.8],[12,0,1,.8],[13,0,-3,.8]]);
 const smoke=[],smokeMat=K.material(0x92948a,{transparent:true,opacity:.24,depthWrite:false});
 [[factory,4,9,-2],[locomotive,1,2.5,0],[boat,.5,2.7,0]].forEach(([g,x,y,z])=>{for(let i=0;i<5;i++){const s=K.sphere(g,x,y+i*.4,z,.28+i*.07,smokeMat);smoke.push({s,x,y,z,i});}});
 const era=ctx.label('1760—1850 · 工业革命进程',0,11,-3,-1,'accent');
 ctx.label('煤炭开采',-10,6.5,-3,1);ctx.label('梁式蒸汽机',-4,5.7,-1,2);ctx.label('动力传动 → 纺织车间',3,6,-2,3);ctx.label('铁路（1825 年起显示）',0,3,3.2,4);ctx.label('蒸汽轮船（1807 年起显示）',2,4,7,5);ctx.label('工厂与工人聚居区',10,4,-5,6);ctx.label('生产方式、交通与社会结构的变化',0,7,0,7);
 const focus=K.highlight([null,mine,engine,looms,rail,ships,town,factory]);
 return {targets:K.targets([[0,3,0],[-10,2,-3],[-4,2.8,-1],[3,2.5,-2],[0,1.5,3],[2,1.5,7],[10,2,-5],[0,3,0]],19),setStage:focus,setCutaway(open){front.visible=!open;roofs.visible=!open;},update(time,dt,state){
  const year=Number(state.values.year??1840),speed=Number(state.values.speed??60)/100,t=time*speed;
  rail.visible=year>=1825;ships.visible=year>=1807;const a=t*2.3;
  flywheel.rotation.z=-a;beam.rotation.z=Math.sin(a)*.17;piston.position.y=2+Math.sin(a)*.32;mineWheel.rotation.z=t*.5;
  const A=engine.worldToLocal(crankpin.getWorldPosition(new T.Vector3())),B=engine.worldToLocal(beam.localToWorld(new T.Vector3(1.5,0,0))),d=B.clone().sub(A);connecting.position.copy(A.add(B).multiplyScalar(.5));connecting.scale.y=d.length()/connecting.geometry.parameters.height;connecting.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());
  carts.forEach((g,i)=>g.position.x=-11+((t*.45+i*2)%5));locomotive.position.x=-11+((t*1.2)%22);trainWheels.forEach(w=>w.rotation.z=-t*3);
  boat.position.x=10-((t*.7)%20);boat.position.y=.18+Math.sin(t)*.025;paddles.forEach(w=>w.rotation.z=-t*1.8);river.update(time,.018);
  spools.forEach(s=>s.rotation.y=t*2);smoke.forEach(({s,x,y,z,i})=>{const u=((t*.3+i/5)%1);s.position.set(x+u*.7,y+u*2,z+u*.3);s.scale.setScalar(.7+u);s.visible=speed>0;});
  K.setText(era,`${Math.round(year)} 年 · ${year<1807?'煤炭、蒸汽动力与纺织':year<1825?'蒸汽动力进入水上交通':'铁路、轮船与工业城市'}`);
 }};
};}());
