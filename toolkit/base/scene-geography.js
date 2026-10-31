(function(){'use strict';
window.buildScene=function(ctx){
 const K=window.SceneKit.create(ctx),{T,root,M}=K;
 const surface=K.group(),section=K.group(),oceanGroup=K.group(),clouds=K.group(),town=K.group();
 function height(x,z){
  if(x<-7)return 1.8;
  const coast=2.15+Math.min(1.55,Math.max(0,x+7)*.2);
  return coast+6.9*Math.exp(-((x-5.8)**2/15+(z+4.2)**2/9))+2.9*Math.exp(-((x-10)**2/13+(z+5.8)**2/14))+.15*Math.sin(x*.8)*Math.cos(z*.6);
 }
 const land=K.terrain(surface,30,20,height,(x,y,z)=>x<-6.2?0xc5baa0:y>9.5?0xe5e9e2:y>7.1?0xa1a89a:y>5.6?0x8a9474:0x849f73,80,54);
 const soilLayers=[
  K.box(section,2,.5,0,26,1,20,K.material(0xa7a78b,{transparent:true,opacity:.35,depthWrite:false})),
  K.box(section,2,1.1,0,26,.22,20,K.material(0x879a86,{transparent:true,opacity:.35,depthWrite:false})),
  K.box(section,2,1.65,0,26,.85,20,K.material(0xb4a27d,{transparent:true,opacity:.35,depthWrite:false}))
 ];
 const cover=K.box(section,2,1.35,10.03,26,2.7,.05,0x948364);
 const aquifer=K.box(section,2,1.25,9.85,25,.7,.32,K.material(0x609ca8,{transparent:true,opacity:.68,depthWrite:false}));
 K.box(section,2,.75,9.9,25,.18,.3,0x6a827e);K.box(section,2,2.03,9.9,25,.28,.3,0xab9270);
 const strata=[];for(let i=0;i<5;i++){const pts=[];for(let x=-10;x<=14;x+=.7)pts.push([x,.2+i*.22+.03*Math.sin(x*.8+i),10.06]);strata.push(pts);K.line(section,pts,0x7f8671);}
 const sea=K.water(oceanGroup,-11,2.16,0,8,19.9,0x4e98a8);
 const shore=[];for(let z=-10;z<=10;z+=.4)shore.push([-6.9+.14*Math.sin(z*.8),2.24,z]);K.pipe(oceanGroup,shore,.04,0xd6dec9);
 const riverXZ=[[-6.8,0,4],[-4.3,0,3.3],[-2.1,0,1.6],[.8,0,2.1],[2.9,0,.2],[4.5,0,-1.8],[5.8,0,-4.1]].reverse();
 const flat=K.path(riverXZ),riverPoints=[];
 for(let i=0;i<=110;i++){const p=flat.getPointAt(i/110);riverPoints.push([p.x,height(p.x,p.z)+.05,p.z]);}
 const riverCurve=K.path(riverPoints),vertices=[],indices=[];
 for(let i=0;i<=110;i++){
  const p=riverPoints[i],prev=riverPoints[Math.max(0,i-1)],next=riverPoints[Math.min(110,i+1)],dx=next[0]-prev[0],dz=next[2]-prev[2],len=Math.hypot(dx,dz)||1,w=.16+i/110*.43;
  vertices.push(p[0]-dz/len*w,p[1],p[2]+dx/len*w,p[0]+dz/len*w,p[1],p[2]-dx/len*w);
  if(i<110){const a=i*2;indices.push(a,a+1,a+2,a+1,a+3,a+2);}
 }
 const riverGeometry=new T.BufferGeometry();riverGeometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));riverGeometry.setIndex(indices);riverGeometry.computeVertexNormals();
 const river=K.mesh(surface,riverGeometry,K.material(0x67b5bf,{roughness:.22,metalness:.3,side:T.DoubleSide}));
 const forest=[];for(let i=0;i<44;i++){const x=-3+(i%9)*1.75,z=-7+Math.floor(i/9)*2.5+.4*Math.sin(i*2);if(height(x,z)>7||Math.abs(z-2)<1&&x<3)continue;forest.push([x,height(x,z),z,.52+(i%3)*.16]);}K.grove(surface,forest);
 for(let i=0;i<5;i++){const x=8+(i%3)*1.6,z=4+Math.floor(i/3)*1.8,b=K.building(town,x,z,1.1,1,.8+i%2*.4,0xe1d9bd,0x799798);b.position.y=height(x,z);}
 const roadPoints=[];for(let i=0;i<20;i++){const x=5+i*.4,z=5.3+.5*Math.sin(i*.2);roadPoints.push([x,height(x,z)+.04,z]);}K.pipe(town,roadPoints,.17,0xc8bfa3);
 const cloudMat=K.material(0xf4f1e4,{transparent:true,opacity:.65,depthWrite:false,roughness:1});
 for(let i=0;i<14;i++)K.sphere(clouds,-3+(i%7)*1.35,11.4+Math.sin(i*1.7)*.3,-4.1+Math.floor(i/7)*1.45,.87+(i%3)*.14,cloudMat,[1.5,.66,1]);
 const sun=K.group(root,-12,12.8,-6),sunBall=K.sphere(sun,0,0,0,.72,K.material(0xf5d28a,{emissive:0xf4c771,emissiveIntensity:.6}));
 const rays=[];for(let i=0;i<12;i++){const a=i/12*K.TAU;rays.push([[1*Math.cos(a),1*Math.sin(a),0],[1.35*Math.cos(a),1.35*Math.sin(a),0]]);}K.beams(sun,rays,.035,0xe5c875);
 function flow(group,points,color,count=12,thickness=.025){const c=typeof points.getPoint==='function'?points:K.path(points);K.pipe(group,c,thickness,K.material(color,{transparent:true,opacity:.5,depthWrite:false}));return K.particles(group,c,color,count,.13,true);}
 const evaporation=K.group(),transport=K.group(),precipitation=K.group(),runoff=K.group(),infiltration=K.group(),groundwater=K.group();
 const evap=[];for(let i=0;i<3;i++)evap.push(flow(evaporation,[[-12+i*1.5,2.3,1],[-12+i*1.5,5.5,0],[-11+i*1.5,8.5,-2],[-10+i*1.5,11,-3]],0xe2bd66,10));
 const vapor=flow(transport,[[-10,11,-3],[-6,12,-3],[-2,12,-3],[3,11.8,-3]],0xa3c9d1,18);
 const rain=[];for(let i=0;i<6;i++){const x=-2+i*1.1,z=-3+(i%2);rain.push(flow(precipitation,[[x,11.3,z],[x-.1,9.8,z],[x-.2,height(x-.2,z)+.15,z]],0x609fce,8,.014));}
 const surfaceFlow=flow(runoff,riverCurve,0x9dd9d0,30,.025);
 const soak=[];for(let i=0;i<4;i++){const x=.5+i*2.3,z=9.5;soak.push(flow(infiltration,[[x,height(x,z)+.2,z],[x,2.8,z],[x,1.45,9.55]],0x9e91c1,9));}
 const underground=flow(groundwater,[[10,1.45,9.55],[5,1.3,9.55],[0,1.25,9.55],[-5,1.3,9.55],[-8,2.15,8.8]],0x4c95b5,28,.075);
 const recharge=flow(infiltration,[[4,3.9,3.8],[4,3,5.2],[4,1.4,9.3]],0x9e91c1,10);
 ctx.label('海洋',-11,2.7,6,0);ctx.label('蒸发 ↑',-12,7,1,1);ctx.label('水汽输送 → 陆地',-4,13,-3,2);ctx.label('降水 ↓',1,10,-2,3);ctx.label('沿地势下降的地表径流',0,5,2,4);ctx.label('下渗 ↓',6,5,6,5);ctx.label('地下水 → 海洋',0,2.2,9.8,6);ctx.label('积雪与高山汇水区',6,11,-5,7);
 const factors=ctx.label('金：蒸发　浅蓝：输送　蓝：降水　青：径流　紫：下渗',0,13.8,1,-1,'accent');
 const focus=K.highlight([null,evaporation,transport,precipitation,runoff,infiltration,groundwater,surface]);
 return {targets:K.targets([[0,5,0],[-11,6,0],[-4,11,-3],[2,8,-3],[0,5,2],[5,3,6],[0,2,8],[0,5,0]],24),setStage:focus,setCutaway(open){cover.visible=!open;aquifer.visible=open;groundwater.visible=open;soilLayers.forEach(o=>{o.material.opacity=open?.35:1;});},update(time,dt,state){
  const v=state.values,sunValue=Number(v.sun??70)/100,humidity=Number(v.humidity??70)/100,wind=Number(v.wind??5),perm=Number(v.permeability??55)/100;
  const rainfall=humidity*(.5+wind/20),infiltrated=rainfall*perm,surfaceRunoff=rainfall-infiltrated;
  evap.forEach(f=>f.update(time,sunValue*.06,sunValue));vapor.update(time,wind*.009,humidity);rain.forEach(f=>f.update(time,.12,rainfall));
  surfaceFlow.update(time,.075,surfaceRunoff);soak.forEach(f=>f.update(time,.07,infiltrated));recharge.update(time,.07,infiltrated);underground.update(time,.025,infiltrated);
  cloudMat.opacity=.25+humidity*.45;clouds.position.x=Math.sin(time*.05)*wind*.06;sunBall.material.emissiveIntensity=.15+sunValue*.9;sun.scale.setScalar(.75+sunValue*.25);sea.update(time,.018+wind*.003);
  K.setText(factors,`下渗分流 ${Math.round(perm*100)}%（概念模型） · 金↑蒸发 / 蓝↓降水 / 青→径流 / 紫↓下渗`);
 }};
};}());
