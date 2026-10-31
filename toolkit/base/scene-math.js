(function(){'use strict';
window.buildScene=function(ctx){
 const K=window.SceneKit.create(ctx),{T,root,M}=K;
 K.box(root,0,.24,0,21,.48,16,0xd5dadd);K.box(root,0,.53,0,20,.1,15,M.white);
 for(const x of [-8.5,8.5])for(const z of [-6,6]){K.cyl(root,x,.95,z,.15,1.6,M.silver);K.sphere(root,x,.22,z,.28,M.dark,[1,.4,1]);}
 const lab=K.group(root,0,7,0);lab.scale.setScalar(.78);
 const cones=K.group(lab),coordinate=K.group(lab),cutting=K.group(lab),intersection=K.group(lab);intersection.name='conic-intersection';
 const coneMat=K.material(0x62b7ca,{transparent:true,opacity:.17,side:T.DoubleSide,depthWrite:false,metalness:.28,roughness:.22});
 K.cyl(cones,0,4,0,0,8,coneMat,8/Math.sqrt(3),64);
 K.cyl(cones,0,-4,0,8/Math.sqrt(3),8,coneMat,0,64);
 K.ring(cones,0,8,0,8/Math.sqrt(3),.032,0x5a9dac);K.ring(cones,0,-8,0,8/Math.sqrt(3),.032,0x5a9dac);
 for(let i=0;i<16;i++){const a=i/16*K.TAU;K.line(cones,[[-8/Math.sqrt(3)*Math.cos(a),-8,-8/Math.sqrt(3)*Math.sin(a)],[0,0,0],[8/Math.sqrt(3)*Math.cos(a),8,8/Math.sqrt(3)*Math.sin(a)]],0x86bdc5);}
 K.sphere(coordinate,0,0,0,.1,0x334c63);
 const axisColors=[0xd26859,0x548c66,0x547bc1];
 [[[ -7,0,0],[7,0,0]],[[0,-8.5,0],[0,8.5,0]],[[0,0,-7],[0,0,7]]].forEach(([a,b],i)=>{
  K.beam(coordinate,a,b,.026,axisColors[i]);const arrow=K.cyl(coordinate,...b,.12,.4,axisColors[i],0,10);arrow.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),K.v(b).normalize());
 });
 const ticks=[];for(let i=-8;i<=8;i++){if(!i)continue;ticks.push([[-.13,i,0],[.13,i,0]]);if(Math.abs(i)<=6){ticks.push([[i,-.13,0],[i,.13,0]]);ticks.push([[0,-.13,i],[0,.13,i]]);}}
 K.beams(coordinate,ticks,.014,0x58747c);
 const grid=[];for(let i=-6;i<=6;i++){grid.push([[-6,-8.35,i],[6,-8.35,i]]);grid.push([[i,-8.35,-6],[i,-8.35,6]]);}K.beams(lab,grid,.008,0xaab9bd);
 ctx.label('x',5.9,7,0);ctx.label('y',0,14,0);ctx.label('z',0,7,5.8);ctx.label('O',-.25,7.3,0,5);
 for(const i of [-6,-3,3,6])ctx.label(String(i),-.35,7+i*.78,0,5,'tick');
 const planeGeo=new T.PlaneGeometry(14,13);planeGeo.rotateX(-Math.PI/2);
 const plane=K.mesh(cutting,planeGeo,K.material(0xf4c06b,{transparent:true,opacity:.26,side:T.DoubleSide,depthWrite:false,roughness:.6}));
 const planeOutline=K.line(cutting,[[-7,0,-6.5],[7,0,-6.5],[7,0,6.5],[-7,0,6.5]],0xc28b35,true);
 K.beam(root,[-7.4,.6,-5.8],[-7.4,12.5,-5.8],.08,M.silver);K.beam(root,[7.4,.6,-5.8],[7.4,12.5,-5.8],.08,M.silver);K.beam(root,[-7.4,12.5,-5.8],[7.4,12.5,-5.8],.08,M.silver);
 for(const x of [-7.4,7.4]){K.box(root,x,.68,-5.8,1,.18,1,M.dark);K.ring(root,x,9,-5.8,.21,.045,M.copper);}
 const dial=K.group(root,7.7,1.1,3.5);K.cyl(dial,0,0,0,1.35,.22,M.silver);K.ring(dial,0,.15,0,1.15,.035,M.dark);
 const marks=[];for(let a=0;a<K.TAU;a+=K.TAU/36)marks.push([[Math.cos(a),.15,Math.sin(a)],[1.14*Math.cos(a),.15,1.14*Math.sin(a)]]);K.beams(dial,marks,.015,M.dark);
 const needle=K.beam(dial,[0,.2,0],[1,.2,0],.035,0xdd773f);
 K.sign(root,'CONIC SECTION',0,.65,7,5,.5).rotation.x=-Math.PI/2;
 const kindLabel=ctx.label('椭圆',0,12.9,1,-1,'accent');
 const equation=ctx.label('x² + z² = y² / 3',-7,3,2,5);
 const angleLabel=ctx.label('截平面与水平面夹角',7.6,2.2,3.5,-1);
 ctx.label('双圆锥 · 半顶角 30°',-4,11,-2,0);ctx.label('圆：α = 0°',-6,9,0,1);ctx.label('椭圆：0° < α < 60°',-6,9,0,2);ctx.label('抛物线：α = 60°',-6,9,0,3);ctx.label('双曲线：60° < α < 90°',-6,9,0,4);
 const curveMat=K.material(0xe27a31,{emissive:0xcc641c,emissiveIntensity:.45,roughness:.3});
 const curveLineMat=new T.LineBasicMaterial({color:0xffd17c});
 let previous='';
 function update(time,dt,state){
  const angle=Number(state.values.angle??35),height=Number(state.values.height??2),key=angle+'/'+height;if(key===previous)return;previous=key;
  cutting.position.y=height;cutting.rotation.z=angle*Math.PI/180;needle.rotation.y=-angle*Math.PI/180;
  K.disposeGroup(intersection);
  const sections=window.SceneKit.conic(angle,height,8,2000);
  const local=sections.flat().map(p=>[p[0]/Math.cos(angle*Math.PI/180),p[2]]),xs=local.map(p=>p[0]),zs=local.map(p=>p[1]);
  const xmin=Math.min(...xs)-1,xmax=Math.max(...xs)+1,zmin=Math.min(...zs)-1,zmax=Math.max(...zs)+1;
  plane.geometry.dispose();plane.geometry=new T.PlaneGeometry(xmax-xmin,zmax-zmin);plane.geometry.rotateX(-Math.PI/2);plane.position.set((xmin+xmax)/2,0,(zmin+zmax)/2);
  planeOutline.geometry.dispose();planeOutline.geometry=new T.BufferGeometry().setFromPoints([[xmin,0,zmin],[xmax,0,zmin],[xmax,0,zmax],[xmin,0,zmax],[xmin,0,zmin]].map(p=>new T.Vector3(...p)));
  sections.forEach(points=>{
   const path=K.path(points,false,false);
   K.mesh(intersection,new T.TubeGeometry(path,Math.min(900,points.length),.052,6,false),curveMat);
   K.line(intersection,points,curveLineMat);
  });
  const name=angle===0?'圆':Math.abs(angle-60)<1e-7?'抛物线':angle<60?'椭圆':'双曲线';
  K.setText(kindLabel,name+' · 实时真实交线');K.setText(angleLabel,`α = ${angle.toFixed(1)}° · h = ${height.toFixed(2)}`);
  K.setText(equation,`x² + z² = y²/3； y = ${Math.tan(angle*Math.PI/180).toFixed(3)}x + ${height.toFixed(2)}`);
 }
 update(0,0,{values:{angle:35,height:2}});
 const targets=K.targets([[0,6,0],[0,8,0],[0,8,0],[0,7,0],[0,6,0],[0,7,0]],25);targets[0].distance=32;
 const focus=K.highlight([null,dial,dial,dial,dial,coordinate]);
 return {targets,update,setStage(i){focus(i);plane.material.opacity=i===5?.12:.26;},setCutaway(open){coneMat.opacity=open?.13:.31;}};
};}());
