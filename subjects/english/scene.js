/* 定语从句 · 句法铸造车间 / seven teaching views. */
window.buildScene=function(ctx){
'use strict';
const T=ctx.THREE,root=ctx.root,scene=ctx.scene,sun=ctx.sun,hemi=ctx.hemi,renderer=ctx.renderer;
const K=window.SyntaxKit.create(T,root,scene),M=K.M,G=window.RelativeGrammar;
const TAU=Math.PI*2;
const W=K.buildWorkshop(root);
sun.color.set(0xffe7c6);sun.intensity=2.7;sun.position.set(-14,20,13);sun.castShadow=true;
if(sun.shadow){sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-24;sun.shadow.camera.right=24;sun.shadow.camera.top=22;sun.shadow.camera.bottom=-22;sun.shadow.camera.near=1;sun.shadow.camera.far=90;sun.shadow.bias=-.00035;sun.shadow.normalBias=.025;}
sun.target.position.set(0,0,0);root.add(sun.target);
hemi.color.set(0x9fc4dc);hemi.groundColor.set(0x241a12);hemi.intensity=.85;
const rim=new T.DirectionalLight(0x8fc9ff,.5);rim.position.set(6,8,-14);root.add(rim);
const fill=new T.PointLight(0xffb070,34,38,2);fill.position.set(-8,4,8);root.add(fill);
const warm=new T.PointLight(0xffc070,26,22,2);warm.position.set(1,4,3);root.add(warm);
const screenLight=new T.PointLight(0xbfe9ff,4,12,2);screenLight.position.set(1.2,2.2,-4.4);root.add(screenLight);
W.screen.glass.visible=false;W.screen.group.position.y-=1.0;
const softboxes=scene&&scene.getObjectByName('softboxes');if(softboxes)softboxes.children[0].visible=false;
const gantry=scene&&scene.getObjectByName('gantry');if(gantry)gantry.traverse(o=>{if(o.parent===gantry&&o.position.x===-4.8&&o.position.y===7&&o.position.z===2.6)o.position.x=-1.0;});
W.error.position.set(4.9,-1.2,-4.8);W.output.position.set(6.4,-2.9,1.8);
for(const lx of [-9.2,1.0,4.6]){const lamp=K.group(root,lx,6.2,1.15);K.cyl(lamp,0,.3,0,.02,.02,3.9,M.steel,8);const shade=new T.Mesh(new T.ConeGeometry(.66,.42,28,1,true),M.copper);shade.position.y=-.92;lamp.add(shade);const bulb=K.sphere(lamp,0,-1.06,0,.15,M.bulbWarm);const halo=new T.Mesh(new T.SphereGeometry(.34,16,12),new T.MeshBasicMaterial({color:0xffc888,transparent:true,opacity:.1,blending:T.AdditiveBlending,depthWrite:false}));bulb.add(halo);const pl=new T.PointLight(0xffb775,26,16,2);pl.position.y=-1.1;lamp.add(pl);K.bolt(lamp,0,2.0,0,.7,0,0);}
const caseLight=new T.PointLight(0xffc58a,18,14,2);caseLight.position.set(-8.2,2.6,1.2);root.add(caseLight);
if(scene&&scene.fog){scene.fog.color.set(0x0b0e12);scene.fog.near=24;scene.fog.far=96;}

const labels={};
const L=(text,x,y,z,st,variant)=>ctx.label(text,x,y,z,st,variant===undefined?'detail':variant);
labels.ovAnte=L('先行词 antecedent',-4.6,.5,2.1,0,'');
labels.ovWheel=L('关系词轮',5.55,3.1,2.7,0,'');
labels.ovClause=L('从句滑轨',.35,-.9,4.7,0,'');
labels.ovScreen=L('句法输出',-1.0,4.4,-5.9,0,'');
labels.st1a=L('先行词：被修饰的名词',-4.6,.5,2.1,1);
labels.st1b=L('关系词在从句中补位',.35,-.9,4.7,1);
labels.st2a=L('关系词轮 · who / which / that',5.55,3.1,2.7,2);
labels.st2b=L('限制性从句',.35,-.9,4.7,2);
labels.st3a=L('whose + 名词',-4.6,.5,2.1,3);
labels.st3b=L('所属关系',.35,-.9,4.7,3);
labels.st4a=L('where / when / why',-6.2,-.2,3.3,4);
labels.st4b=L('从句缺状语',.35,-.9,4.7,4);
labels.st5a=L('逗号闸门',2.65,-1.1,4.9,5);
labels.st5b=L('补充信息 · 不用 that',.35,-.9,4.7,5);
labels.st6a=L('易错章',7.1,1.3,-5.6,6);
labels.st6b=L('成品句',7.5,-1.4,1.1,6);

const mainRig=K.group(root,1.25,-.72,.74);mainRig.name='main-rig';
K.box(mainRig,0,0,-.22,7.15,1.5,.16,M.woodDark);
K.box(mainRig,0,.76,.02,7.25,.06,.14,M.brass);K.box(mainRig,0,-.76,.02,7.25,.06,.14,M.brass);
for(const x of [-3.6,3.6])K.box(mainRig,x,0,.02,.06,1.5,.14,M.brass);
for(const x of [-2.5,2.5]){K.strut(mainRig,[x,-1.4,-.15],[x,-.7,-.1],.05,M.brass);K.bolt(mainRig,x,-.62,0,.6,0,0);}
const mainAnchor=K.group(mainRig,0,0,.08);

let A=G.analyze({antecedent:'person',pronoun:'who',clause:'restrictive'});
let lastKey='';
function paperCard(x,w,h,kicker,sub){
 x.fillStyle='#efe4cb';x.fillRect(0,0,w,h);
 for(let i=0;i<700;i++){x.fillStyle='rgba(120,95,60,.035)';x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1);}
 x.strokeStyle='rgba(90,65,35,.4)';x.lineWidth=3;x.strokeRect(8,8,w-16,h-16);
 x.fillStyle='#7a5a36';x.font='600 22px "Segoe UI",sans-serif';x.fillText(kicker,30,44);
 if(sub){x.fillStyle='rgba(90,65,35,.55)';x.font='18px "Microsoft YaHei",sans-serif';x.fillText(sub,30,72);}
 x.strokeStyle='rgba(165,120,60,.45)';x.lineWidth=1;x.beginPath();x.moveTo(30,86);x.lineTo(w-30,86);x.stroke();
}
function wrap(x,text,maxW){
 const words=text.split(' '),lines=[];let line='';
 for(const w of words){const t=line?line+' '+w:w;if(x.measureText(t).width>maxW&&line){lines.push(line);line=w;}else line=t;}
 if(line)lines.push(line);return lines;
}
function drawAnte(x,w,h){
 x.clearRect(0,0,w,h);paperCard(x,w,h,'ANTECEDENT  /  先行词','被修饰的名词 · 关系词的指代对象');
 x.fillStyle='#b97a1f';x.font='700 84px "Cambria",serif';x.textAlign='center';x.fillText(A.antecedentWord,w/2,168);
 x.strokeStyle='#e7b15c';x.lineWidth=5;x.beginPath();x.moveTo(w/2-190,200);x.lineTo(w/2+190,200);x.stroke();
 x.fillStyle='#5b4328';x.font='24px "Microsoft YaHei",sans-serif';x.fillText(A.antecedentLabel+' · '+(A.pronoun==='whose'?'所属':'指代'),w/2,236);x.textAlign='left';
}
function drawMain(x,w,h){
 x.clearRect(0,0,w,h);paperCard(x,w,h,'MAIN CLAUSE  /  主句','先读完整主句，再看从句补在哪个位置');
 const main=G.ANTECEDENTS[A.antecedent].main;const gap=main.indexOf('___');const before=main.slice(0,gap).trim(),after=main.slice(gap+3).trim();
 x.font='700 54px "Cambria",serif';x.fillStyle='#2a1c10';x.textAlign='left';
 const bw=x.measureText(before).width;const aw=x.measureText(after).width;const gapW=300;const total=bw+gapW+aw+40;let sx=Math.max(48,(w-total)/2);
 x.fillStyle='#b97a1f';x.fillText(before,sx,190);sx+=bw+20;
 x.strokeStyle='#c8892f';x.lineWidth=3;x.setLineDash([9,7]);x.strokeRect(sx,142,gapW-10,70);x.setLineDash([]);
 x.fillStyle='rgba(185,122,31,.75)';x.font='22px "Microsoft YaHei",sans-serif';x.fillText('关系词 → 从句',sx+40,185);
 sx+=gapW+10;x.fillStyle='#2a1c10';x.font='700 54px "Cambria",serif';x.fillText(after,sx,190);
 x.fillStyle='#6b4a2f';x.font='22px "Segoe UI",sans-serif';x.fillText('MAIN RAIL  ·  '+G.ANTECEDENTS[A.antecedent].word,48,300);
 x.fillStyle=A.valid?'#2f7d5b':'#a33a2e';x.font='700 24px "Microsoft YaHei",sans-serif';x.textAlign='right';x.fillText(A.valid?'主句 + 从句可连接':'主句 + 从句不匹配',w-48,300);x.textAlign='left';
}
function drawClause(x,w,h){
 x.clearRect(0,0,w,h);
 x.fillStyle='#dfeaf0';x.fillRect(0,0,w,h);for(let i=0;i<500;i++){x.fillStyle='rgba(40,80,95,.03)';x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1);}
 x.strokeStyle=A.valid?'rgba(30,110,125,.55)':'rgba(163,58,46,.5)';x.lineWidth=3;x.strokeRect(8,8,w-16,h-16);
 x.fillStyle='#1f5965';x.font='600 22px "Segoe UI",sans-serif';x.fillText('RELATIVE CLAUSE  /  从句',30,44);
 x.fillStyle='rgba(31,89,101,.55)';x.font='18px "Microsoft YaHei",sans-serif';x.fillText('关系词在从句中作 '+A.roleLabel,30,72);
 x.strokeStyle='rgba(31,89,101,.28)';x.beginPath();x.moveTo(30,86);x.lineTo(w-30,86);x.stroke();
 const clause=A.clause;const pronoun=A.pronoun;const rest=clause.slice(pronoun.length).trim();
 x.font='700 52px "Cambria",serif';x.fillStyle='#17444e';x.textAlign='center';
 const pw=x.measureText(pronoun).width,rw=x.measureText(rest).width;const total=(A.comma?70:0)+pw+rw+20;let sx=(w-total)/2;
 if(A.comma){x.fillStyle='#b23a78';x.fillText(',',sx,182);sx+=28;}
 x.fillStyle='#147a8c';x.fillText(pronoun,sx+pw/2,182);sx+=pw+20;
 x.fillStyle='#17444e';x.textAlign='left';x.fillText(rest,sx,182);
 if(A.comma){x.fillStyle='#b23a78';x.textAlign='center';x.fillText(',',w-48,182);}
 x.textAlign='left';x.fillStyle=A.valid?'#2f7d5b':'#a33a2e';x.font='700 23px "Microsoft YaHei",sans-serif';x.fillText(A.valid?'连接成立':'连接不成立',30,300);
 x.fillStyle='#4b6b74';x.font='19px "Segoe UI",sans-serif';x.fillText(A.comma?'NON-RESTRICTIVE · commas add information':'RESTRICTIVE · no comma, identifies the noun',w-30,300);

}
function drawScreen(x,w,h){
 x.clearRect(0,0,w,h);
 x.fillStyle='#08131c';x.fillRect(0,0,w,h);x.fillStyle='rgba(80,190,220,.05)';for(let i=0;i<h;i+=5)x.fillRect(0,i,w,1);
 x.strokeStyle='rgba(120,220,245,.32)';x.lineWidth=2;x.strokeRect(16,16,w-32,h-32);
 x.fillStyle='#7ce7ff';x.font='700 28px "Segoe UI",sans-serif';x.fillText('SYNTAX FOUNDRY  /  LIVE',170,66);
 x.fillStyle='#ffd27a';x.font='700 26px "Microsoft YaHei",sans-serif';x.fillText(A.valid?'连接成立':'连接不成立',w-90,66);x.textAlign='left';
 x.strokeStyle='rgba(120,220,245,.25)';x.beginPath();x.moveTo(170,92);x.lineTo(w-90,92);x.stroke();
 x.fillStyle='#f4ecd8';x.font='700 56px "Cambria",serif';const lines=wrap(x,A.sentence,w-260);lines.forEach((ln,i)=>x.fillText(ln,170,180+i*70));
 const fy=180+lines.length*70;
 x.fillStyle='#e7b15c';x.font='24px "Segoe UI",sans-serif';x.fillText('ANTECEDENT  '+A.antecedentWord,170,fy+44);
 x.fillStyle='#7ce7ff';x.fillText('RELATIVE  '+A.clause,170,fy+80);
 x.fillStyle='rgba(230,245,250,.82)';x.font='22px "Microsoft YaHei",sans-serif';x.fillText('先行词 '+A.antecedentLabel+' · 关系词 '+A.pronoun+' · 从句 '+A.roleLabel+' · '+(A.comma?'非限制性':'限制性'),170,fy+116);
 x.strokeStyle='rgba(120,220,245,.3)';x.beginPath();x.moveTo(170,fy+146);x.lineTo(w-90,fy+146);x.stroke();
 x.fillStyle='rgba(255,210,122,.9)';x.font='22px "Microsoft YaHei",sans-serif';x.fillText(A.rule,170,fy+184);
 x.fillStyle='rgba(150,190,210,.65)';x.font='19px "Segoe UI",sans-serif';x.fillText('MAIN RAIL  →  RELATIVE CLAUSE  →  OUTPUT',170,h-42);

}
function drawPronoun(x,w,h){
 x.clearRect(0,0,w,h);
 const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#d8ad6a');g.addColorStop(1,'#9a6c38');x.fillStyle=g;x.fillRect(0,0,w,h);
 x.strokeStyle='rgba(60,35,15,.6)';x.lineWidth=4;x.strokeRect(8,8,w-16,h-16);
 x.fillStyle='#20140a';x.font='700 92px "Cambria",serif';x.textAlign='center';x.fillText(A.pronoun,w/2,h/2+32);x.textAlign='left';
 x.fillStyle='rgba(50,30,10,.65)';x.font='18px "Segoe UI",sans-serif';x.fillText('RELATIVE PRONOUN',18,h-16);
}
function drawRole(x,w,h){
 x.clearRect(0,0,w,h);
 x.fillStyle='#0e1922';x.fillRect(0,0,w,h);x.strokeStyle='rgba(210,180,120,.55)';x.lineWidth=3;x.strokeRect(8,8,w-16,h-16);
 x.fillStyle='#f2dfb4';x.font='700 70px "Microsoft YaHei",sans-serif';x.textAlign='center';x.fillText(A.roleLabel,w/2,h/2+24);x.textAlign='left';
 x.fillStyle='rgba(160,200,220,.6)';x.font='18px "Segoe UI",sans-serif';x.fillText('CLAUSE ROLE',16,h-14);
}
const anteTex=K.dynamicTex(1024,256,drawAnte),mainTex=K.dynamicTex(2048,384,drawMain),clauseTex=K.dynamicTex(1536,320,drawClause),screenTex=K.dynamicTex(1536,768,drawScreen),pronounTex=K.dynamicTex(512,256,drawPronoun),roleTex=K.dynamicTex(512,256,drawRole);
function paperMat(d){return new T.MeshStandardMaterial({map:d&&d.tex,color:0xffffff,roughness:.86,metalness:0,side:T.DoubleSide});}
K.planeMesh(W.ante.anchor,2.55,.64,paperMat(anteTex),[0,0,0],[0,0,0]);
K.planeMesh(mainAnchor,6.9,1.29,paperMat(mainTex),[0,0,0],[0,0,0]);
K.planeMesh(W.clause.anchor,5.2,1.08,paperMat(clauseTex),[0,0,0],[0,0,0]);
K.planeMesh(W.screen.anchor,6.9,3.22,new T.MeshBasicMaterial({map:screenTex&&screenTex.tex,toneMapped:false}),[0,0,0],[0,0,0]);
K.planeMesh(W.wheel.selAnchor,1.3,.62,new T.MeshBasicMaterial({map:pronounTex&&pronounTex.tex,toneMapped:false}),[0,0,0],[0,0,0]);
K.planeMesh(W.turret.selAnchor,.95,.48,new T.MeshBasicMaterial({map:roleTex&&roleTex.tex,toneMapped:false}),[0,0,0],[0,0,0]);
const edgeMat=M.gold.clone();edgeMat.emissiveIntensity=2.4;W.ante.glow.material=edgeMat;W.ante.glow.name='antecedent-edge';W.wheel.wheel.name='pronoun-wheel-disc';W.gate.left.name='comma-gate-left';W.gate.right.name='comma-gate-right';W.turret.pointer.name='role-pointer';
const scan=new T.Mesh(new T.SphereGeometry(.1,16,12),M.cyan);scan.name='reading-head';scan.position.set(-7,-1.5,1.1);root.add(scan);
const scanGlow=new T.Mesh(new T.SphereGeometry(.26,16,12),new T.MeshBasicMaterial({color:0x7ce7ff,transparent:true,opacity:.16,blending:T.AdditiveBlending,depthWrite:false}));scan.add(scanGlow);
const connector=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(-4.66,-1.1,1.55),new T.Vector3(-3.4,-.8,1.4),new T.Vector3(-2.0,-.55,1.1),new T.Vector3(-1.6,-.5,1.0)]),new T.LineBasicMaterial({color:0xffc86a,transparent:true,opacity:.55}));root.add(connector);
const targets=[
 {target:[0,.6,0],distance:30,azimuth:-.58,polar:.99},
 {target:[-1.9,-.35,2.0],distance:15,azimuth:-.55,polar:1.02},
 {target:[4.45,1.15,2.6],distance:15,azimuth:-.36,polar:.98},
 {target:[-1.7,-.4,2.3],distance:14,azimuth:-.52,polar:1.01},
 {target:[-3.8,-.4,2.7],distance:15.5,azimuth:-.44,polar:1.0},
 {target:[1.6,-.25,3.6],distance:14.5,azimuth:-.5,polar:1.0},
 {target:[.4,1.6,-3.3],distance:19.5,azimuth:-.36,polar:1.0}
];
const wheelWords=['who','whom','whose','which','that','where','when','why'];
const roles=['subject','object','possessive','adverbial'];
let wheelTarget=0,gateTarget=0,roleTarget=0,clauseZ=4.08,wheelRot=0,gateRot=0,roleRot=0;
function apply(r,instant){
 const pIdx=Math.max(0,wheelWords.indexOf(r.pronoun));
 const roleIdx=Math.max(0,roles.indexOf(r.role));
 wheelTarget=-pIdx/8*TAU;
 gateTarget=r.comma?1:0;
 roleTarget=roleIdx/4*TAU;
 const cTarget=r.comma?4.85:4.08;
 W.ante.glow.material=r.valid?edgeMat:M.red;
 W.wheel.pointer.visible=true;
 if(instant){wheelRot=wheelTarget;gateRot=gateTarget;roleRot=roleTarget;W.wheel.wheel.rotation.z=wheelRot;W.gate.left.rotation.z=gateRot*.6;W.gate.right.rotation.z=-gateRot*.6;W.turret.pointer.rotation.z=roleRot;W.clause.group.position.z=cTarget;}
 anteTex.draw();mainTex.draw();clauseTex.draw();screenTex.draw();pronounTex.draw();roleTex.draw();
 labels.st1a.userData.element.textContent='先行词：'+r.antecedentLabel+' · '+r.antecedentWord;
 labels.st3a.userData.element.textContent='whose + 名词 · '+r.antecedentLabel;
 labels.st4a.userData.element.textContent='where / when / why · '+r.roleLabel;
 labels.st2a.userData.element.textContent='关系词轮 · '+r.pronoun;
 labels.st6a.userData.element.textContent='易错章 · '+(r.valid?'当前句成立':'当前句需修正');
}
function setStage(i){
 W.error.visible=i===6;
 W.output.visible=i===6;
 W.wheel.group.visible=[0,2,5].includes(i);
 W.turret.group.visible=[0,4].includes(i);
 W.gate.group.visible=[0,5].includes(i);
 W.screen.group.visible=[0,6].includes(i);
 if(renderer&&renderer.shadowMap)renderer.shadowMap.needsUpdate=true;
}
function update(time,dt,state){
 const v=state.values||{};const r=G.analyze(v);
 if(r.key!==lastKey){lastKey=r.key;A=r;apply(r,false);}
 const k=1-Math.exp(-Math.min(dt||.016,.05)*8);
 wheelRot+=(wheelTarget-wheelRot)*k;gateRot+=(gateTarget-gateRot)*k;roleRot+=(roleTarget-roleRot)*k;
 W.wheel.wheel.rotation.z=wheelRot;
 W.gate.left.rotation.z=gateRot*.6;W.gate.right.rotation.z=-gateRot*.6;
 W.gate.plate.material.opacity=.28+gateRot*.72;W.gate.plate.material.transparent=true;W.gate.glow.visible=gateRot>.2;
 W.turret.pointer.rotation.z=roleRot;
 const cz=W.clause.group.position.z+( (A.comma?4.85:4.08)-W.clause.group.position.z )*k;W.clause.group.position.z=cz;
 const pulse=1.8+.28*Math.sin(time*2.1);edgeMat.emissiveIntensity=pulse;M.cyan.emissiveIntensity=1.8+.35*Math.sin(time*2.7);
 if(state.playing){scan.position.x=-7.4+((time*1.7)%15.2);scan.position.y=-1.35;scan.visible=true;}else{scan.visible=false;}
 if(renderer&&renderer.shadowMap)renderer.shadowMap.needsUpdate=false;
}
setStage(0);apply(A,true);lastKey=A.key;
return {targets,update,setStage,kind:'syntax-foundry'};
};
