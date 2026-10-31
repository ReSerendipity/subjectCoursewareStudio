(function(){'use strict';
window.buildScene=function(ctx){
 const K=window.SceneKit.create(ctx),{T,root,M}=K;
 K.box(root,0,.14,0,29,.28,17,0xdde3df);K.box(root,0,.34,1,27,.12,11,0xf0ede2);
 const workshop=K.group();
 for(const x of [-12.5,12.5]){K.cyl(workshop,x,2,-5.5,.08,3.3,M.silver);K.sphere(workshop,x,3.7,-5.5,.27,0xf0ce88);}
 const track=K.path([[-13,1.25,2],[-6,1.25,2],[0,1.25,2],[8,1.25,2],[13,1.25,2]]);
 K.pipe(workshop,track,.15,M.silver);K.pipe(workshop,[[-13,1.25,2.7],[13,1.25,2.7]],.055,M.dark);
 for(let x=-12;x<14;x+=2){K.box(workshop,x,.8,2.35,.2,.9,1.6,M.silver);K.ring(workshop,x,1.28,2.35,.2,.045,M.dark,'x');}
 const island=K.group(root,0,0,-2.2);
 K.box(island,1,2.5,0,20,.24,4,0x8ccbc4);K.box(island,1,2.66,0,19.7,.08,3.7,0xd4e8dc);
 for(const x of [-8,9]){K.beam(island,[x,.4,0],[x,2.4,0],.13,M.silver);K.box(island,x,.5,0,1.2,.15,1.2,M.silver);}
 K.pipe(island,[[-9,2.85,1.9],[-9,2.85,-1.9],[11,2.85,-1.9],[11,2.85,1.9]],.07,0x599f99,false,false);
 const connector=K.group();const linkCurve=K.path([[-8,2.4,2],[-7,3,1],[-6,4,-1.7],[0,4,-2.2],[7,4,-2.2],[9,3,1],[10,2.4,2]]);
 K.pipe(connector,linkCurve,.07,0xd4a047);const links=K.particles(connector,linkCurve,0xe9b350,12,.12,true);
 K.sign(root,'MAIN CLAUSE',0,.46,4.4,5,.65).rotation.x=-Math.PI/2;
 K.sign(island,'RELATIVE CLAUSE',1,2.73,1.2,6,.6,'#d4e8dc','#236b64').rotation.x=-Math.PI/2;
 function tile(parent,text,x,y,z,color){
  const w=Math.max(1.35,text.length*.24+.55),h=.95,r=.15,s=new T.Shape();
  s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
  const g=K.group(parent,x,y,z);K.mesh(g,new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:true,bevelThickness:.05,bevelSize:.04,bevelSegments:2,curveSegments:5}),color);
  const face=K.sign(g,text,0,0,.365,w-.13,.77,color===0xe8b65d?'#edc477':color===0x70b9b0?'#b6ded1':'#f1eee2','#254954');
  K.box(g,0,-.65,.08,.17,.4,.2,M.silver);return {group:g,face,width:w};
 }
 const examples=[
  {start:['The','student'],clause:['who','studies','hard'],end:['will','succeed.'],relative:'who',role:'who 在从句中作主语'},
  {start:['The','book'],clause:['which','I','borrowed'],end:['is','useful.'],relative:'which',role:'which 在从句中作宾语'},
  {start:['This','is','the','school'],clause:['where','we','met'],end:[],relative:'where',role:'where = in which，作地点状语'},
  {start:['The','scientist'],clause:['whose','discovery','changed','medicine'],end:['won','a','prize.'],relative:'whose',role:'whose 修饰 discovery，表达所属'}
 ];
 const assemblies=[],relativeTiles=[],antecedents=[],clauseGroups=[];
 examples.forEach((ex,ei)=>{
  const g=K.group(),main=K.group(g),clause=K.group(g),object=K.group(g,-10,.4,-5.5);assemblies.push(g);clauseGroups.push(clause);
  const step=ei===2?2.15:3.3;
  ex.start.forEach((word,j)=>{const t=tile(main,word,-12+j*step,2.18,2,j===ex.start.length-1?0xe8b65d:0xeae6d7);if(j===ex.start.length-1)antecedents.push(t.group);});
  const total=ex.clause.reduce((a,w)=>a+Math.max(1.35,w.length*.24+.55)+.35,0);let pos=-total/2;
  ex.clause.forEach((word,j)=>{const w=Math.max(1.35,word.length*.24+.55),t=tile(clause,word,pos+w/2+1,3.55,-2.2,j===0?0x70b9b0:0xeae6d7);pos+=w+.35;if(j===0)relativeTiles.push(t);});
  ex.end.forEach((word,j)=>tile(main,word,7+j*2.6,2.18,2,0xeae6d7));
  K.cyl(object,0,.18,0,1.4,.36,M.white);
  if(ei===0||ei===3){K.person(object,0,.36,0,ei===3?0xeff2e7:0x6084a2);K.box(object,.3,1.12,.25,.45,.13,.3,0xc9a868);if(ei===3){K.sphere(object,.65,.6,0,.28,0x91c4d0);K.cyl(object,.65,.94,0,.11,.25,0xd1e9e8);}}
  if(ei===1){for(let i=0;i<4;i++){K.box(object,0,.45+i*.2,0,1.5,.18,1,[0x628faa,0xdab35f,0x92b39c,0xc77663][i]);K.box(object,.03,.45+i*.2,.02,1.35,.11,.96,M.white);}}
  if(ei===2){K.building(object,0,0,1.6,1,1.4,0xd5b684,0x759b9d);K.cyl(object,0,1.8,0,.85,.45,0x719795,0,4).rotation.y=Math.PI/4;}
  g.visible=ei===0;
 });
 const summary=ctx.label('The student who studies hard will succeed.',0,6.1,-3,-1,'sentence');
 const role=ctx.label('who 在从句中作主语',0,5,-2,-1,'accent');
 ctx.label('先行词 antecedent',-9,3.5,2,1);ctx.label('主语位置：who → studies',0,5,-2,2);ctx.label('宾语位置：I borrowed → which',0,5,-2,3);ctx.label('所属：whose + 名词',0,5,-2,4);ctx.label('关系副词：地点 / 时间',0,5,-2,5);ctx.label('限定范围 · 从句嵌入主句',0,5,-2,6);
 const status=ctx.label('结构示意：高度用于区分主句与修饰从句',0,1,6,-1);
 let active=0,lastRelative='',stage=0;
 function repaint(){assemblies.forEach((g,i)=>g.visible=i===active);antecedents.forEach((g,i)=>g.scale.setScalar(i===active&&stage===1?1.12:1));clauseGroups.forEach((g,i)=>g.position.y=i===active&&stage>=2?.18:0);}
 return {targets:K.targets([[0,3,0],[-9,2.7,2],[0,3.5,-2],[0,3.5,-2],[0,3.5,-2],[0,3.5,-2],[0,3,0]],22),setStage(i){stage=i;repaint();},setCutaway(open){island.children[0].visible=!open;},update(time,dt,state){
  const next=Math.max(0,Math.min(3,Math.round(Number(state.values.example??0))));
  const ex=examples[next],relative=String(state.values.relative||ex.relative);
  if(next!==active||relative!==lastRelative){active=next;lastRelative=relative;repaint();const face=relativeTiles[active].face;
   if(face.material.map)face.material.map.dispose();face.material.map=K.texture(relative,'#b6ded1','#254954');face.material.needsUpdate=true;
   const words=[...ex.start,relative,...ex.clause.slice(1),...ex.end].join(' ');K.setText(summary,words);K.setText(role,relative===ex.relative?ex.role:`替换为 ${relative}：检查先行词与从句成分是否匹配`);
   K.setText(status,relative===ex.relative?'结构示意：高度区分主句与定语从句':'替换实验不保证语法成立；不能仅凭中文意思选关系词');
  }
  links.update(time,.04,stage===0||stage===1||stage===6?1:.5);
 }};
};}());
