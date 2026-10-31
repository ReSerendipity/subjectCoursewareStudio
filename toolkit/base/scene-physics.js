(function(){'use strict';
window.buildScene=function(ctx){
 const K=window.SceneKit.create(ctx),{T,root,M}=K;
 K.box(root,0,.85,0,27,.4,17,0x9b8060);K.box(root,0,1.08,0,26.8,.06,16.8,0xd7ddda);
 for(const x of [-11,11])for(const z of [-6.5,6.5])K.box(root,x,.35,z,.5,.7,.5,M.dark);
 const magnet=K.group(root,-2,1.2,-1),field=K.group(magnet),coil=K.group(magnet,0,3.7,0),rings=K.group(magnet),circuit=K.group(),energy=K.group();
 K.box(magnet,0,.5,0,12,1,5.8,0x3f5057);
 for(const x of [-4.7,4.7]){K.box(magnet,x,2.8,0,2.6,4.6,5,0x65717b);K.box(magnet,x<0?-3.35:3.35,3.7,0,.25,3.5,4.4,x<0?0xca5b4c:0x4b83b4);K.box(magnet,x,5.16,0,2.7,.15,5.1,M.silver);}
 K.sign(magnet,'N',-3.48,3.7,2.26,.7,1,'#cb5b4c','#ffffff');K.sign(magnet,'S',3.48,3.7,2.26,.7,1,'#4b83b4','#ffffff');
 const fieldFlows=[];
 for(let y=2.2;y<=5.2;y+=1)for(const z of [-1.7,0,1.7]){const c=K.path([[-3.2,y,z],[0,y,z],[3.2,y,z]]);K.line(field,[[-3.2,y,z],[3.2,y,z]],0x9ebec8);fieldFlows.push(K.particles(field,c,0x6da9bd,5,.09,true));}
 for(const z of [-3,3])K.pipe(field,[[-4.5,4,z*.5],[-6.5,6,z],[0,7,z],[6.5,6,z],[4.5,4,z*.5]],.018,0x84aab7);
 K.beam(magnet,[0,3.7,-4.2],[0,3.7,5.8],.12,M.silver);
 for(const z of [-3.5,5.4]){K.box(magnet,0,.65,z,2,.3,1.25,M.silver);K.box(magnet,0,2.15,z,.6,2.8,.6,M.silver);K.ring(magnet,0,3.7,z,.3,.13,M.dark,'z');}
 const wireMat=K.material(0xc1773b,{metalness:.8,roughness:.26});
 const winding=[[0,-2,-1.5]];
 for(let n=0;n<9;n++){const s=n*.025;winding.push([s,2,-1.5],[s,2,1.5],[s,-2,1.5],[(n+1)*.025,-2,-1.5]);}
 K.pipe(coil,winding,.038,wireMat,false,false);
 for(const z of [-1.5,1.5]){K.beam(coil,[0,-1.9,z],[0,1.9,z],.055,0x2d4e59);K.box(coil,.05,0,z,.2,.5,.24,0xd7d2bc);}
 const flux=K.box(coil,0,0,0,.018,3.8,2.8,K.material(0x7ec9c5,{transparent:true,opacity:.17,depthWrite:false,side:T.DoubleSide}));
 K.beam(coil,[0,0,0],[1.2,0,0],.03,0xe8bc5c);const normal=K.cyl(coil,1.3,0,0,.12,.35,0xe8bc5c,0,10);normal.rotation.z=-Math.PI/2;
 for(const z of [3.4,4.2]){K.ring(rings,0,3.7,z,.41,.13,wireMat,'z');K.box(rings,.53,3.7,z,.32,.3,.32,0x394347);K.box(rings,.85,3.7,z,.45,.16,.18,M.silver);}
 K.pipe(coil,[[0,-2,-1.5],[-.3,-2,-1.5],[-.3,-2,2.5],[.28,-.28,3.4],[.4,0,3.4]],.045,wireMat);
 K.pipe(coil,[[.225,-2,-1.5],[.55,-2,-1.5],[.55,-2,2.8],[.2,.28,4.2],[.4,0,4.2]],.045,wireMat);
 const crank=K.group(magnet,0,3.7,-4.3);K.beam(crank,[0,0,0],[1,0,0],.13,M.silver);K.beam(crank,[1,0,0],[1,0,-.6],.17,M.dark);
 const cablePoints=[[-.9,4.9,2.4],[1,4.5,4],[3,1.6,5.5],[6,1.6,5.5],[8.7,1.6,3.7],[8.7,1.6,.2],[5,1.6,0],[2,1.7,2],[-.9,4.9,3.2]];
 const cable=K.path(cablePoints);K.pipe(circuit,cable,.085,0x313d49);const currents=K.particles(circuit,cable,0xf1c452,20,.12,true);
 const meter=K.group(circuit,5.5,1.15,5.6);K.box(meter,0,.9,0,3.1,1.8,1.5,0x536c77);K.box(meter,0,1,.77,2.7,1.3,.1,M.white);
 const dial=K.group(meter,0,.75,.85);K.ring(dial,0,0,0,.95,.025,M.dark,'z');
 const ticks=[];for(let a=.18;a<Math.PI;a+=Math.PI/12)ticks.push([[.76*Math.cos(a),.76*Math.sin(a),0],[.9*Math.cos(a),.9*Math.sin(a),0]]);K.beams(dial,ticks,.015,M.dark);
 const needle=K.beam(dial,[0,0,.04],[0,.78,.04],.023,0xcc5948);K.sphere(dial,0,0,.05,.07,M.dark);K.sign(meter,'−     0     +',0,1.27,.84,2,.36);
 K.sign(meter,'AC / A',0,.3,.85,1.3,.32);
 const bulb=K.group(energy,8.7,1.15,1.4);K.cyl(bulb,0,.15,0,1,.3,0x637681);K.cyl(bulb,0,.45,0,.36,.4,M.silver);
 for(let i=0;i<5;i++)K.ring(bulb,0,.35+i*.08,0,.36,.027,M.dark);
 const bulbMat=K.material(0xffe8a5,{emissive:0xffb936,emissiveIntensity:0,transparent:true,opacity:.6,roughness:.22,depthWrite:false});
 K.sphere(bulb,0,1.22,0,.75,bulbMat,[1,1.25,1]);K.pipe(bulb,[[-.14,.55,0],[-.14,1.3,0],[.14,1.3,0],[.14,.55,0]],.024,0xfbb64e,false,false);
 const bulbLight=new T.PointLight(0xffbf65,0,6,2);bulbLight.position.set(0,1.3,0);bulb.add(bulbLight);
 K.box(root,9,1.27,-4.2,3,.25,2,M.silver);for(let i=0;i<4;i++)K.cyl(root,8+i*.55,1.65,-4.2,.15,.55,0x7b8c94);
 const reading=ctx.label('交流发电机',0,8.5,-1,-1,'accent'),rotationLabel=ctx.label('独立滑环 · 连续接触电刷',-1,6.2,3,5);
 ctx.label('N → S：磁场方向',-2,7,-2,1);ctx.label('闭合铜线圈 · 多匝示意',-2,7,0,2);ctx.label('Φ = BA cos θ',-2,7,0,3);ctx.label('感应电流每半周反向',5,4.8,5.6,4);ctx.label('机械能 → 电能 → 光与热',9,4.3,1.5,6);ctx.label('教学示意：线圈有效面积取 0.12 m²',0,1.7,7,-1);
 const focus=K.highlight([null,magnet,coil,coil,circuit,rings,energy]);
 return {targets:K.targets([[0,4,0],[-2,4,-1],[-2,4.9,-1],[-2,4.9,-1],[4,3.2,4],[-2,4.9,3],[8.7,3,1.4]],19),setStage(i){focus(i);flux.visible=i===0||i===3;},setCutaway(open){flux.visible=open;},update(time,dt,state){
  const rpm=Number(state.values.rpm??60),B=Number(state.values.field??1),N=Number(state.values.turns??100),R=Number(state.values.resistance??40),omega=rpm*K.TAU/60,theta=omega*time;
  coil.rotation.z=theta;crank.rotation.z=theta;
  const emf=N*.12*B*omega*Math.sin(theta),current=Math.abs(emf)/R;
  const direction=Math.sign(emf),displacement=N*.12*B/R*(1-Math.cos(theta))*.035;
  currents.update(displacement,1,rpm===0||B===0?0:Math.min(1,current+.1),direction);
  fieldFlows.forEach(f=>f.update(time,.15,Math.min(1,B/2)));
  bulbMat.emissiveIntensity=Math.min(4,current*.8);bulbLight.intensity=Math.min(18,current*3);needle.rotation.z=-direction*Math.min(1.2,current*.3);
  K.setText(reading,`N = ${N} 匝 · |ε| = ${Math.abs(emf).toFixed(1)} V · |I| = ${current.toFixed(2)} A`);
  K.setText(rotationLabel,`${rpm<0?'反转 ↺':rpm>0?'正转 ↻':'停止'} · 两个独立滑环（非换向器）`);
 }};
};}());
