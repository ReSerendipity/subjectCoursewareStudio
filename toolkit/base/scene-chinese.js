(function(){'use strict';
window.buildScene=function(ctx){
 const K=window.SceneKit.create(ctx),{T,root,M}=K;
 const land=K.group(),cliffs=K.group(),boat=K.group(root,1,.45,3),moonGroup=K.group();
 K.terrain(land,30,20,(x,z)=>-.5+Math.max(0,(-z-3)*.23)+Math.max(0,Math.abs(x)-10)*.24,0x677c64);
 const water=K.water(root,0,.05,1,29,17,0x427582);
 const cliffTrees=[];
 for(let i=0;i<12;i++){
  const x=-13+i*2.35,z=-6.5-.8*Math.sin(i*1.6),layers=3+(i%3),radius=1.45+.35*Math.sin(i);
  let y=.3;
  for(let j=0;j<layers;j++){
   const h=1.18+.3*Math.sin(i*3+j);const c=K.cyl(cliffs,x+.15*Math.sin(j+i),y+h/2,z,radius*(1-j*.055),h,[0xa76c56,0xc38a6b,0x985e4b,0xb37b62][j%4],radius*(.94-j*.055),7);
   c.rotation.y=i*.7+j*.15;y+=h;
   if(j<layers-1)K.cyl(cliffs,x,y+.025,z,radius*(.98-j*.05),.06,0xd09c7a,radius*(.98-j*.05),7);
  }
  cliffTrees.push([x,y,z,.7+(i%3)*.12]);
 }
 K.grove(cliffs,cliffTrees);
 K.grove(land,[[-13,.7,3,1.4],[-12,.5,5,1.1],[13,.6,2,1.5],[12,.4,6,1.2],[11,.4,7,.8],[-10,.2,-2,1.1]]);
 for(let i=0;i<12;i++)K.sphere(land,-13+(i%4)*.9,.2+(i%3)*.1,5+Math.floor(i/4)*.7,.55,0x8a8d7d,[1.2,.5,.7]);
 const shape=new T.Shape();shape.moveTo(-3.6,0);shape.bezierCurveTo(-3.1,-1.2,2.6,-1.2,3.8,0);shape.bezierCurveTo(2.6,1.2,-3.1,1.2,-3.6,0);
 const hull=K.mesh(boat,new T.ExtrudeGeometry(shape,{depth:.48,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.15,bevelThickness:.16}),M.wood,[0,.65,0]);hull.rotation.x=Math.PI/2;
 const deck=K.mesh(boat,new T.ShapeGeometry(shape,28),K.material(0xb59462),[0,.69,0],[.93,.93,.93]);deck.rotation.x=-Math.PI/2;
 const planks=[];for(let x=-2.7;x<2.9;x+=.33)planks.push([[x,.72,-.72],[x,.72,.72]]);K.beams(boat,planks,.018,0x684c32);
 for(const z of [-.86,.86]){
  K.pipe(boat,[[-3.3,.8,0],[-2.6,1,z],[0,1.05,z],[2.5,.95,z],[3.5,.78,0]],.055,0x523e2f);
  K.beams(boat,[-2,-.8,.4,1.6,2.5].map(x=>[[x,.7,z],[x,1,z]]),.028,0x6e5135);
 }
 const roofGeom=new T.PlaneGeometry(2.5,2.1,12,16),ra=roofGeom.attributes.position;
 for(let i=0;i<ra.count;i++){const x=ra.getX(i),z=ra.getY(i);ra.setXYZ(i,x-.7,2+.6*Math.cos(z/1.05*Math.PI/2),z);}
 roofGeom.computeVertexNormals();K.mesh(boat,roofGeom,K.material(0x9f9164,{side:T.DoubleSide,roughness:.95}));
 for(const x of [-1.95,.55]){
  K.pipe(boat,[[x,.7,-1],[x,1.9,-1],[x,2.5,-.5],[x,2.65,0],[x,2.5,.5],[x,1.9,1],[x,.7,1]],.045,0x5d5839);
 }
 for(let x=-1.8;x<.6;x+=.25)K.pipe(boat,[[x,2.01,-1.02],[x,2.45,-.5],[x,2.6,0],[x,2.45,.5],[x,2.01,1.02]],.015,0xc0ae7c);
 K.box(boat,1.6,.97,0,1.05,.13,.65,0x62452e);
 for(const xx of [1.23,1.97])K.box(boat,xx,.8,0,.07,.35,.45,0x62452e);
 K.cyl(boat,1.72,1.15,.08,.11,.24,0xd3be8d,.15,16);K.cyl(boat,1.72,1.279,.08,.11,.015,0x663127);
 K.sphere(boat,1.2,1.17,-.18,.15,0x9f7654,[.9,1.3,.9]);K.cyl(boat,1.2,1.35,-.18,.07,.16,0x9f7654);
 const scholar=K.person(boat,2.2,.75,.36,0xe1d5b8,true);scholar.rotation.y=-.9;
 const guest=K.person(boat,.7,.75,-.42,0x536879,true);guest.rotation.y=1.7;
 const flute=K.beam(boat,[.65,1.36,-.1],[1.7,1.18,-.18],.035,0x53432b);
 const rower=K.person(boat,-2.6,.74,0,0x797253,true);rower.rotation.y=-Math.PI/2;
 const oar=K.beam(boat,[-2.7,1.25,0],[-4.4,.05,2.3],.055,0x604b31);K.box(boat,-4.4,.03,2.3,.24,.05,.8,0x7c6040).rotation.y=-.5;
 const moon=K.sphere(moonGroup,3,11,-8,1.08,K.material(0xfff2c5,{emissive:0xffdc90,emissiveIntensity:.8,roughness:1}));
 const moonLight=new T.PointLight(0xffe6b4,25,35,2);moonGroup.add(moonLight);
 const reflection=K.group(root,3,.12,0);const reflections=[];
 for(let i=0;i<26;i++){const rr=K.box(reflection,.3*Math.sin(i*9),0,i*.27,1.3-i*.025,.012,.06+i*.006,K.material(0xe4d5a6,{transparent:true,opacity:.35,depthWrite:false,emissive:0xc4aa77,emissiveIntensity:.25}));reflections.push(rr);}
 const windCurve=K.path([[-12,5,4],[-6,4,2],[0,4.5,1],[6,5,3],[13,4.8,0]]);
 const breeze=K.particles(root,windCurve,0xd6ede4,18,.06,true);
 for(let i=0;i<12;i++){
  const pts=[];for(let j=0;j<32;j++)pts.push([-12+j*.8,.11,-1+i*.54+.05*Math.sin(j*.8+i)]);
  K.line(root,pts,0x82a9a8);
 }
 const poem=ctx.label('清风徐来，水波不兴',-5,2.3,4,7);
 ctx.label('赤壁 · 壬戌之秋',-5,8,-6,0);ctx.label('泛舟江上',2,3.5,3,1);ctx.label('月出于东山之上',3,13,-8,2);
 ctx.label('扣舷而歌之',3.7,2.7,3.5,3);ctx.label('客有吹洞箫者',1.2,3.2,2.2,4);
 ctx.label('山川相缪 · 郁乎苍苍',8,6.5,-6,5);ctx.label('逝者如斯，而未尝往也',-3,2,0,6);
 const setStage=K.highlight([null,boat,moonGroup,boat,boat,cliffs,reflection,land]);
 const targets=K.targets([[0,4,0],[1,1.7,3],[3,9,-6],[2,1.4,3],[1,1.5,3],[4,4,-5],[-1,2,0],[-2,3,2]],17);
 targets[2].distance=24;targets[5].distance=26;
 return {targets,setStage,setCutaway(){},update(time,dt,state){
  const hour=Number(state.values.time??21),wind=Number(state.values.wind??4),phase=(hour-18)/6;
  boat.position.y=.45+Math.sin(time*.48)*.04*(1+wind/8);boat.rotation.z=Math.sin(time*.35)*.012*(wind/5);boat.rotation.y=.12+Math.sin(time*.12)*.025;
  water.update(time,.012+wind*.005);moon.position.set(8-phase*10,7+Math.sin(phase*Math.PI*.8)*5,-8);moonLight.position.copy(moon.position);moonLight.intensity=15+phase*15;
  reflection.position.x=moon.position.x;reflections.forEach((r,i)=>r.scale.x=.8+.2*Math.sin(time*.6+i));
  breeze.update(time,.012+wind*.004,wind/10);K.setText(poem,wind>6?'清风徐来 · 风速已增强':'清风徐来，水波不兴');
 }};
};}());
