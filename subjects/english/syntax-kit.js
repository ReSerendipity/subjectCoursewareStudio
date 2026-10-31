/* Syntax foundry kit: letterpress workshop, clause rails, pronoun wheel, comma gate. */
window.SyntaxKit=(function(){
'use strict';
const TAU=Math.PI*2;
function create(T,root,scene){
 const geo=new Map(),materials=new Map();let seed=90731;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const cached=(key,fn)=>{if(!geo.has(key))geo.set(key,fn());return geo.get(key);};
 const mat=(key,make)=>{if(!materials.has(key))materials.set(key,make());return materials.get(key);};
 const hasCanvas=typeof document!=='undefined';
 function tex(size,draw,rx,ry){
  if(!hasCanvas)return null;
  const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');draw(x,size);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  if(rx){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry===undefined?rx:ry);}
  return t;
 }
 function texRect(w,h,draw){
  if(!hasCanvas)return null;
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t;
 }
 function dynamicTex(w,h,draw){
  if(!hasCanvas)return {canvas:null,ctx:null,tex:null,draw(){}};
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  const api={canvas:c,ctx:x,tex:t,draw(){x.clearRect(0,0,w,h);draw(x,w,h);t.needsUpdate=true;}};api.draw();return api;
 }
 function signTex(text,sub,fg,bg){
  return tex(512,(x,s)=>{
   x.fillStyle=bg||'#0d1a24';x.fillRect(0,0,s,s);
   x.strokeStyle='rgba(160,200,220,.28)';x.lineWidth=4;x.strokeRect(14,14,s-28,s-28);
   x.fillStyle=fg||'#f2dfb4';x.textAlign='center';x.font='700 54px "Microsoft YaHei",sans-serif';x.fillText(text,s/2,sub?s*.42:s*.54);
   if(sub){x.fillStyle='rgba(210,230,240,.72)';x.font='26px "Segoe UI",sans-serif';x.fillText(sub,s/2,s*.58);}
  });
 }
 const TEX={};
 if(hasCanvas){
  TEX.steel=tex(512,(x,s)=>{x.fillStyle='#7c8893';x.fillRect(0,0,s,s);for(let i=0;i<900;i++){const y=Math.random()*s;x.strokeStyle='rgba('+(205+Math.random()*35|0)+','+(215+Math.random()*30|0)+','+(225+Math.random()*25|0)+','+(.03+Math.random()*.1)+')';x.lineWidth=.4+Math.random()*1.1;x.beginPath();x.moveTo(0,y);x.lineTo(s,y+(Math.random()-.5)*2);x.stroke();}for(let i=0;i<70;i++){x.strokeStyle='rgba(30,38,44,'+(.03+Math.random()*.09)+')';x.lineWidth=.6;x.beginPath();let px=Math.random()*s,py=Math.random()*s;x.moveTo(px,py);for(let j=0;j<4;j++){px+=(Math.random()-.5)*40;py+=(Math.random()-.5)*8;x.lineTo(px,py);}x.stroke();}} ,4,2);
  TEX.steelV=tex(512,(x,s)=>{x.fillStyle='#7c8893';x.fillRect(0,0,s,s);for(let i=0;i<900;i++){const px=Math.random()*s;x.strokeStyle='rgba('+(205+Math.random()*35|0)+','+(215+Math.random()*30|0)+','+(225+Math.random()*25|0)+','+(.03+Math.random()*.1)+')';x.lineWidth=.4+Math.random()*1.1;x.beginPath();x.moveTo(px,0);x.lineTo(px+(Math.random()-.5)*2,s);x.stroke();}},2,4);
  TEX.darkMetal=tex(512,(x,s)=>{x.fillStyle='#2d353c';x.fillRect(0,0,s,s);for(let i=0;i<1400;i++){x.fillStyle='rgba('+(120+Math.random()*90|0)+','+(135+Math.random()*90|0)+','+(150+Math.random()*90|0)+','+(.02+Math.random()*.05)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*3,1);}for(let i=0;i<60;i++){x.strokeStyle='rgba(190,210,225,'+(.02+Math.random()*.07)+')';x.lineWidth=.5;x.beginPath();let px=Math.random()*s,py=Math.random()*s;x.moveTo(px,py);x.lineTo(px+(Math.random()-.5)*120,py+(Math.random()-.5)*8);x.stroke();}},3,3);
  TEX.brass=tex(512,(x,s)=>{x.fillStyle='#b08a50';x.fillRect(0,0,s,s);for(let i=0;i<700;i++){const y=Math.random()*s;x.strokeStyle='rgba('+(240+Math.random()*15|0)+','+(205+Math.random()*25|0)+','+(140+Math.random()*35|0)+','+(.04+Math.random()*.12)+')';x.lineWidth=.5+Math.random()*1.2;x.beginPath();x.moveTo(0,y);x.lineTo(s,y+(Math.random()-.5)*2);x.stroke();}for(let i=0;i<44;i++){x.fillStyle='rgba(70,48,20,'+(.03+Math.random()*.06)+')';x.fillRect(Math.random()*s,Math.random()*s,2+Math.random()*30,1);}},3,1);
  TEX.copper=tex(512,(x,s)=>{x.fillStyle='#9a5b3c';x.fillRect(0,0,s,s);for(let i=0;i<600;i++){const y=Math.random()*s;x.strokeStyle='rgba('+(240+Math.random()*15|0)+','+(170+Math.random()*40|0)+','+(125+Math.random()*35|0)+','+(.04+Math.random()*.1)+')';x.lineWidth=.6;x.beginPath();x.moveTo(0,y);x.lineTo(s,y+(Math.random()-.5)*2);x.stroke();}},3,1);
  TEX.epoxy=tex(512,(x,s)=>{x.fillStyle='#1b252d';x.fillRect(0,0,s,s);for(let i=0;i<2200;i++){x.fillStyle='rgba('+(120+Math.random()*80|0)+','+(150+Math.random()*80|0)+','+(170+Math.random()*70|0)+','+(.015+Math.random()*.05)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*2,1+Math.random()*2);}for(let i=0;i<40;i++){x.strokeStyle='rgba(0,0,0,.14)';x.lineWidth=1;x.beginPath();const y=Math.random()*s;x.moveTo(0,y);x.lineTo(s,y);x.stroke();}},14,14);
  TEX.concrete=tex(512,(x,s)=>{x.fillStyle='#59636b';x.fillRect(0,0,s,s);for(let i=0;i<1500;i++){x.fillStyle='rgba('+(150+Math.random()*80|0)+','+(150+Math.random()*80|0)+','+(150+Math.random()*80|0)+','+(.02+Math.random()*.07)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*4,1+Math.random()*4);}},6,6);
  TEX.wood=tex(512,(x,s)=>{x.fillStyle='#6b4a30';x.fillRect(0,0,s,s);for(let i=0;i<240;i++){const y=Math.random()*s,w=.5+Math.random()*2.6;x.strokeStyle='rgba('+(30+Math.random()*55|0)+','+(20+Math.random()*40|0)+','+(12+Math.random()*26|0)+','+(.08+Math.random()*.22)+')';x.lineWidth=w;x.beginPath();let px=0,py=y;x.moveTo(px,py);for(let j=0;j<10;j++){px+=s/10;py+=(Math.random()-.5)*6;x.lineTo(px,py);}x.stroke();}for(let i=0;i<26;i++){const cx=Math.random()*s,cy=Math.random()*s,r=3+Math.random()*9;const g=x.createRadialGradient(cx,cy,1,cx,cy,r);g.addColorStop(0,'rgba(28,18,10,.55)');g.addColorStop(1,'rgba(45,30,18,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();}},3,1);
  TEX.ply=tex(512,(x,s)=>{x.fillStyle='#a9875e';x.fillRect(0,0,s,s);for(let i=0;i<170;i++){const y=Math.random()*s;x.strokeStyle='rgba(80,55,30,'+(.05+Math.random()*.16)+')';x.lineWidth=.6+Math.random()*1.8;x.beginPath();x.moveTo(0,y);x.lineTo(s,y+(Math.random()-.5)*3);x.stroke();}for(let i=0;i<8;i++){x.fillStyle='rgba(60,40,22,.22)';x.fillRect(0,i*s/8,s,2);}},3,3);
  TEX.paper=tex(512,(x,s)=>{x.fillStyle='#efe6d2';x.fillRect(0,0,s,s);for(let i=0;i<1400;i++){x.fillStyle='rgba(120,100,72,'+(.02+Math.random()*.06)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*8,1);}for(let i=0;i<12;i++){x.strokeStyle='rgba(120,100,72,.08)';x.beginPath();x.moveTo(0,Math.random()*s);x.lineTo(s,Math.random()*s);x.stroke();}});
  TEX.blueprint=tex(1024,(x,s)=>{x.fillStyle='#0d2a46';x.fillRect(0,0,s,s);x.strokeStyle='rgba(130,195,230,.22)';x.lineWidth=1;for(let i=0;i<=s;i+=42){x.beginPath();x.moveTo(i,0);x.lineTo(i,s);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(s,i);x.stroke();}x.strokeStyle='rgba(180,225,255,.85)';x.lineWidth=2;x.beginPath();x.moveTo(510,150);x.lineTo(380,660);x.moveTo(510,150);x.lineTo(640,660);x.stroke();x.strokeStyle='rgba(255,205,120,.95)';x.beginPath();x.ellipse(510,470,96,34,-.33,0,7);x.stroke();x.strokeStyle='rgba(160,235,250,.9)';x.beginPath();x.moveTo(510,470);x.lineTo(510,260);x.stroke();x.fillStyle='rgba(190,225,245,.9)';x.font='30px Georgia,serif';x.fillText('CONIC SECTION / PLATE 03',70,95);x.font='20px Georgia,serif';x.fillText('x² + z² = y²/3',70,140);x.strokeStyle='rgba(190,225,245,.5)';x.lineWidth=1;x.strokeRect(660,760,300,190);x.font='18px Georgia,serif';x.fillText('α = 30°',690,805);x.fillText('h = 2.0',690,840);x.fillText('e = 0.577',690,875);});
  TEX.chalk=tex(1024,(x,s)=>{x.fillStyle='#14211f';x.fillRect(0,0,s,s);for(let i=0;i<800;i++){x.fillStyle='rgba(220,235,235,'+(.02+Math.random()*.05)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*2,1);}x.strokeStyle='rgba(230,240,235,.75)';x.lineWidth=2;x.font='34px "Cambria",serif';x.fillText('x² + z² = y² / 3',90,140);x.fillText('y = m x + h',90,195);x.fillStyle='rgba(255,210,130,.9)';x.fillText('e = sin α / cos 30°',90,280);x.strokeStyle='rgba(230,240,235,.4)';x.beginPath();x.moveTo(560,90);x.lineTo(560,330);x.moveTo(620,90);x.lineTo(620,330);x.stroke();});
  TEX.gauge=tex(512,(x,s)=>{x.fillStyle='#e8e1cf';x.fillRect(0,0,s,s);x.strokeStyle='#26323a';x.lineWidth=3;x.beginPath();x.arc(256,256,220,0,7);x.stroke();for(let i=0;i<=18;i++){const a=Math.PI*(1-i/18);const r1=i%3===0?180:196;x.lineWidth=i%3===0?4:2;x.beginPath();x.moveTo(256+Math.cos(a)*r1,256-Math.sin(a)*r1);x.lineTo(256+Math.cos(a)*212,256-Math.sin(a)*212);x.stroke();if(i%3===0){x.fillStyle='#26323a';x.font='24px "Segoe UI",sans-serif';x.textAlign='center';x.fillText(String(i*5),256+Math.cos(a)*150,256-Math.sin(a)*150+8);}}x.fillStyle='#26323a';x.textAlign='center';x.font='700 26px "Segoe UI",sans-serif';x.fillText('α',256,220);x.font='18px "Segoe UI",sans-serif';x.fillText('CUT ANGLE',256,250);});
  TEX.heightScale=tex(256,(x,s)=>{x.fillStyle='#d8d2c0';x.fillRect(0,0,s,s);x.fillStyle='#26323a';x.textAlign='right';for(let i=0;i<=16;i++){const y=18+i*(s-36)/16;x.fillRect(0,y, i%2===0?72:44, 3);if(i%2===0){x.font='17px "Segoe UI",sans-serif';x.fillText(String(i*0.5),96,y+6);}}x.fillStyle='#26323a';x.font='700 18px "Segoe UI",sans-serif';x.textAlign='left';x.fillText('h · 模型单位',8,16);});
  TEX.eScale=tex(512,(x,s)=>{x.fillStyle='#0d1a24';x.fillRect(0,0,s,s);const bands=[['#6f9fd1',0,.22],['#5fd6e7',.22,.62],['#e7b15c',.62,.86],['#c94b92',.86,1]];for(const [c,a,b] of bands){x.fillStyle=c;x.fillRect(0,44+a*(s-120),(s-70)*(b-a),26);}x.fillStyle='rgba(230,245,250,.9)';x.font='22px "Segoe UI",sans-serif';x.fillText('0',s-56,70);x.fillText('0.5',s-56,70+(s-120)*.42);x.fillText('1.0',s-56,70+(s-120)*.833);x.fillText('1.2',s-56,70+(s-120)*1.0);x.save();x.translate(34,s/2);x.rotate(-Math.PI/2);x.fillStyle='#ffd27a';x.font='700 28px "Segoe UI",sans-serif';x.fillText('ECCENTRICITY  e',-150,0);x.restore();x.fillStyle='rgba(220,240,250,.7)';x.font='18px "Segoe UI",sans-serif';x.fillText('圆',10,s-38);x.fillText('椭圆',10,44+(s-120)*.42);x.fillText('抛物线',10,44+(s-120)*.74);x.fillText('双曲线',10,44+(s-120)*.9);});
  TEX.planeGrid=tex(1024,(x,s)=>{x.clearRect(0,0,s,s);x.strokeStyle='rgba(255,214,150,.24)';x.lineWidth=2;for(let i=0;i<=s;i+=64){x.beginPath();x.moveTo(i,0);x.lineTo(i,s);x.stroke();x.beginPath();x.moveTo(0,i);x.lineTo(s,i);x.stroke();}x.strokeStyle='rgba(255,231,190,.6)';x.lineWidth=4;x.strokeRect(2,2,s-4,s-4);x.fillStyle='rgba(255,235,200,.55)';x.font='28px Georgia,serif';x.fillText('CUT PLANE  /  α',40,70);});
  TEX.smudge=tex(512,(x,s)=>{x.fillStyle='#cfeaf2';x.fillRect(0,0,s,s);for(let i=0;i<160;i++){const cx=Math.random()*s,cy=Math.random()*s,r=10+Math.random()*60;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);const dark=Math.random()>.5;g.addColorStop(0,dark?'rgba(90,125,140,.08)':'rgba(255,255,255,.14)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();}});
  TEX.rubber=tex(512,(x,s)=>{x.fillStyle='#171b1f';x.fillRect(0,0,s,s);for(let i=0;i<3200;i++){x.fillStyle='rgba('+(220+Math.random()*30|0)+','+(225+Math.random()*30|0)+','+(230+Math.random()*25|0)+','+(.015+Math.random()*.05)+')';x.fillRect(Math.random()*s,Math.random()*s,1,1);}},3,3);
  TEX.carbon=tex(512,(x,s)=>{x.fillStyle='#11161b';x.fillRect(0,0,s,s);for(let y=0;y<s;y+=8)for(let xx=0;xx<s;xx+=8){const v=((xx+y)/8)%2===0;x.fillStyle=v?'rgba(90,110,125,.16)':'rgba(0,0,0,.18)';x.fillRect(xx,y,8,8);}},3,3);
  TEX.mesh=tex(512,(x,s)=>{x.fillStyle='#4f5b64';x.fillRect(0,0,s,s);x.fillStyle='#111820';for(let y=8;y<s;y+=24)for(let xx=8;xx<s;xx+=24){x.beginPath();x.arc(xx,y,6,0,7);x.fill();}},4,4);
  TEX.hazard=tex(512,(x,s)=>{x.fillStyle='#c7a23a';x.fillRect(0,0,s,s);x.fillStyle='#1a1d20';for(let i=-s;i<s*2;i+=64){x.save();x.translate(i,0);x.rotate(.5);x.fillRect(0,-s,26,s*3);x.restore();}},6,1);
  TEX.fabric=tex(512,(x,s)=>{x.fillStyle='#39434b';x.fillRect(0,0,s,s);for(let y=0;y<s;y+=6){x.strokeStyle='rgba(220,230,238,.08)';x.beginPath();x.moveTo(0,y);x.lineTo(s,y);x.stroke();}for(let xx=0;xx<s;xx+=6){x.strokeStyle='rgba(0,0,0,.12)';x.beginPath();x.moveTo(xx,0);x.lineTo(xx,s);x.stroke();}},4,4);
  TEX.leather=tex(512,(x,s)=>{x.fillStyle='#3b2a1e';x.fillRect(0,0,s,s);for(let i=0;i<900;i++){x.fillStyle='rgba('+(90+Math.random()*40|0)+','+(60+Math.random()*30|0)+','+(38+Math.random()*20|0)+','+(.04+Math.random()*.08)+')';x.fillRect(Math.random()*s,Math.random()*s,2+Math.random()*6,1+Math.random()*3);}},3,3);
  TEX.white=tex(512,(x,s)=>{x.fillStyle='#dbe2e6';x.fillRect(0,0,s,s);for(let i=0;i<700;i++){x.fillStyle='rgba(110,125,135,'+(.015+Math.random()*.04)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*3,1);}},3,3);
  TEX.eScaleH=texRect(1024,256,(x,w,h)=>{
   x.fillStyle='#0b1620';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,200,225,.35)';x.lineWidth=2;x.strokeRect(12,12,w-24,h-24);
   x.fillStyle='#8fe8f7';x.font='700 26px "Segoe UI",sans-serif';x.fillText('ECCENTRICITY  SPECTRUM',42,55);
   x.fillStyle='rgba(170,215,235,.78)';x.font='19px "Segoe UI",sans-serif';x.fillText('e = sin α / cos 30°   ·   α 决定类型，h 只改变大小与位置',42,86);
   const x0=70,x1=954,y=112,bh=48;
   const g=x.createLinearGradient(x0,0,x1,0);g.addColorStop(0,'#6f9fd1');g.addColorStop(.22,'#5fd6e7');g.addColorStop(.62,'#e7b15c');g.addColorStop(.83,'#ec7a4d');g.addColorStop(1,'#c94b92');x.fillStyle=g;x.fillRect(x0,y,x1-x0,bh);
   const px=e=>x0+(e/1.2)*(x1-x0);
   x.strokeStyle='rgba(240,250,255,.65)';x.lineWidth=1.5;
   for(const e of [0,.25,.5,.75,1,1.2]){const p=px(e);x.beginPath();x.moveTo(p,y-5);x.lineTo(p,y+bh+5);x.stroke();x.fillStyle='rgba(220,240,248,.82)';x.font='14px "Segoe UI",sans-serif';x.fillText(String(e),p-8,y+bh+24);}
   x.fillStyle='#f3f8fb';x.font='15px "Microsoft YaHei",sans-serif';x.fillText('圆 e=0',x0,y+bh+46);x.fillText('椭圆 0<e<1',px(.35),y+bh+46);x.fillText('抛物线 e=1',px(1)-34,y-12);x.fillText('双曲线 e>1',px(1.1)-8,y-12);
   x.strokeStyle='rgba(255,210,122,.5)';x.lineWidth=1;x.beginPath();x.moveTo(x0,y-28);x.lineTo(x1,y-28);x.stroke();
  });
  TEX.label=signTex('SYNTAX FOUNDRY','RELATIVE CLAUSES / BAY 02','#f2dfb4','#1a120c');
  TEX.safety=signTex('INK AHEAD','WET PROOF','#ffd8a0','#24120c');
 }
 const M={
  steel:mat('steel',()=>new T.MeshStandardMaterial({map:TEX.steel,color:0x9aa6b2,metalness:.82,roughness:.34,envMapIntensity:1.15})),
  steelV:mat('steelV',()=>new T.MeshStandardMaterial({map:TEX.steelV,color:0x8d99a5,metalness:.8,roughness:.38,envMapIntensity:1.05})),
  darkSteel:mat('darkSteel',()=>new T.MeshStandardMaterial({map:TEX.darkMetal,color:0x59646e,metalness:.78,roughness:.44,envMapIntensity:.9})),
  black:mat('black',()=>new T.MeshStandardMaterial({map:TEX.carbon,color:0x1a2026,metalness:.55,roughness:.5,envMapIntensity:.7})),
  brass:mat('brass',()=>new T.MeshStandardMaterial({map:TEX.brass,color:0xc79d5d,metalness:.94,roughness:.26,envMapIntensity:1.45})),
  copper:mat('copper',()=>new T.MeshStandardMaterial({map:TEX.copper,color:0xb46a46,metalness:.9,roughness:.3,envMapIntensity:1.2})),
  floor:mat('floor',()=>new T.MeshStandardMaterial({map:TEX.epoxy,color:0x5b6a74,metalness:.35,roughness:.48,envMapIntensity:.7})),
  concrete:mat('concrete',()=>new T.MeshStandardMaterial({map:TEX.concrete,color:0x59646d,roughness:.9,metalness:.02})),
  wall:mat('wall',()=>new T.MeshStandardMaterial({map:TEX.darkMetal,color:0x2b343c,metalness:.55,roughness:.55,envMapIntensity:.55})),
  wood:mat('wood',()=>new T.MeshStandardMaterial({map:TEX.wood,color:0xa57a52,roughness:.72,metalness:.03})),
  woodDark:mat('woodDark',()=>new T.MeshStandardMaterial({map:TEX.wood,color:0x6b4a32,roughness:.7,metalness:.04})),
  ply:mat('ply',()=>new T.MeshStandardMaterial({map:TEX.ply,color:0xb58e63,roughness:.78,metalness:.02})),
  paper:mat('paper',()=>new T.MeshStandardMaterial({map:TEX.paper,color:0xefe6d2,roughness:.9,metalness:0,side:T.DoubleSide})),
  blueprint:mat('blueprint',()=>new T.MeshStandardMaterial({map:TEX.blueprint,color:0xb9d9ee,roughness:.85,metalness:0,side:T.DoubleSide,emissive:0x0a2740,emissiveIntensity:.18})),
  chalk:mat('chalk',()=>new T.MeshStandardMaterial({map:TEX.chalk,color:0xb9cbc4,roughness:.92,metalness:0})),
  rubber:mat('rubber',()=>new T.MeshStandardMaterial({map:TEX.rubber,color:0x2a3036,roughness:.88,metalness:.02})),
  carbon:mat('carbon',()=>new T.MeshStandardMaterial({map:TEX.carbon,color:0x2a323a,roughness:.5,metalness:.4})),
  mesh:mat('mesh',()=>new T.MeshStandardMaterial({map:TEX.mesh,color:0x7b8892,roughness:.6,metalness:.5,side:T.DoubleSide})),
  hazard:mat('hazard',()=>new T.MeshStandardMaterial({map:TEX.hazard,color:0xd7b84e,roughness:.75,metalness:.1})),
  fabric:mat('fabric',()=>new T.MeshStandardMaterial({map:TEX.fabric,color:0x4a555d,roughness:.95,metalness:0})),
  leather:mat('leather',()=>new T.MeshStandardMaterial({map:TEX.leather,color:0x4b3526,roughness:.82,metalness:.02})),
  white:mat('white',()=>new T.MeshStandardMaterial({map:TEX.white,color:0xdde5e9,roughness:.58,metalness:.08})),
  glass:mat('glass',()=>new T.MeshPhysicalMaterial({map:TEX.smudge,color:0xd7f2f7,transparent:true,opacity:.2,roughness:.045,metalness:0,clearcoat:1,clearcoatRoughness:.035,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.7,emissive:0x0a2630,emissiveIntensity:.28})),
  glassFlat:mat('glassFlat',()=>new T.MeshStandardMaterial({color:0xa9dce8,transparent:true,opacity:.12,roughness:.3,metalness:.05,side:T.DoubleSide,depthWrite:false})),
  glassEdge:mat('glassEdge',()=>new T.MeshBasicMaterial({color:0xaeeaf4,transparent:true,opacity:.55})),
  planeGlass:mat('planeGlass',()=>new T.MeshPhysicalMaterial({map:TEX.planeGrid,color:0xffe2b0,transparent:true,opacity:.16,roughness:.05,metalness:.25,clearcoat:1,clearcoatRoughness:.04,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.2})),
  gold:mat('gold',()=>new T.MeshStandardMaterial({color:0xffc86a,emissive:0xff8a2a,emissiveIntensity:2.1,metalness:.7,roughness:.2})),
  goldGlow:mat('goldGlow',()=>new T.MeshBasicMaterial({color:0xffa64a,transparent:true,opacity:.18,blending:T.AdditiveBlending,depthWrite:false})),
  cyan:mat('cyan',()=>new T.MeshStandardMaterial({color:0x9ff6ff,emissive:0x2fd6ff,emissiveIntensity:2.2,metalness:.4,roughness:.25})),
  cyanLine:mat('cyanLine',()=>new T.MeshBasicMaterial({color:0x7ce7ff,transparent:true,opacity:.9})),
  bladeDark:mat('bladeDark',()=>new T.MeshStandardMaterial({map:TEX.steel,color:0x4e5962,metalness:.92,roughness:.22,envMapIntensity:1.4})),
  bladeGlow:mat('bladeGlow',()=>new T.MeshBasicMaterial({color:0xffe2a0})),
  lightPanel:mat('lightPanel',()=>new T.MeshBasicMaterial({color:0xfff2d6})),
  warmPanel:mat('warmPanel',()=>new T.MeshBasicMaterial({color:0xffc987})),
  ledCyan:mat('ledCyan',()=>new T.MeshBasicMaterial({color:0x7fe9ff})),
  red:mat('red',()=>new T.MeshStandardMaterial({color:0xa53b2d,roughness:.42,metalness:.3})),
  screenFrame:mat('screenFrame',()=>new T.MeshStandardMaterial({map:TEX.darkMetal,color:0x1d262e,metalness:.7,roughness:.4})),
  label:mat('label',()=>new T.MeshBasicMaterial({map:TEX.label,transparent:true})),
  safety:mat('safety',()=>new T.MeshBasicMaterial({map:TEX.safety,transparent:true})),
  scaleFace:mat('scaleFace',()=>new T.MeshBasicMaterial({map:TEX.gauge})),
  heightFace:mat('heightFace',()=>new T.MeshBasicMaterial({map:TEX.heightScale,transparent:true})),
  eFace:mat('eFace',()=>new T.MeshBasicMaterial({map:TEX.eScaleH,toneMapped:false})),
  eGlass:mat('eGlass',()=>new T.MeshPhysicalMaterial({color:0xbfe8f0,transparent:true,opacity:.055,roughness:.03,metalness:0,clearcoat:1,side:T.DoubleSide,depthWrite:false,envMapIntensity:1})),
  hazardRing:mat('hazardRing',()=>new T.MeshStandardMaterial({map:TEX.hazard,color:0xd7b84e,roughness:.75,metalness:.1,side:T.DoubleSide})),
  blueprintPaper:mat('blueprintPaper',()=>new T.MeshStandardMaterial({map:TEX.blueprint,color:0xa8c9dd,roughness:.9,metalness:0,side:T.DoubleSide,emissive:0x0a2740,emissiveIntensity:.15}))
 };
 function group(parent,x,y,z){const g=new T.Group();if(x!==undefined)g.position.set(x,y||0,z||0);(parent||root).add(g);return g;}
 function mesh(parent,geometry,material,pos,rot){
  const m=new T.Mesh(geometry,material);if(pos)m.position.set(pos[0],pos[1],pos[2]);if(rot)m.rotation.set(rot[0],rot[1],rot[2]);
  m.castShadow=true;m.receiveShadow=true;(parent||root).add(m);return m;
 }
 function box(parent,x,y,z,w,h,d,material,ry){
  const m=mesh(parent,cached('box',()=>new T.BoxGeometry(1,1,1)),material,[x,y,z]);m.scale.set(w,h,d);if(ry)m.rotation.y=ry;return m;
 }
 function cyl(parent,x,y,z,rt,rb,h,material,seg,open){
  const s=seg||20,o=!!open;const g=cached('cyl|'+s+'|'+o+'|'+rt+'|'+rb+'|'+h,()=>new T.CylinderGeometry(rt,rb,h,s,1,o));
  return mesh(parent,g,material,[x,y,z]);
 }
 function sphere(parent,x,y,z,r,material,scale){
  const m=mesh(parent,cached('sph',()=>new T.SphereGeometry(1,24,18)),material,[x,y,z]);
  m.scale.set(r*(scale?scale[0]:1),r*(scale?scale[1]:1),r*(scale?scale[2]:1));return m;
 }
 function torus(parent,x,y,z,r,tube,material,rot){
  const m=mesh(parent,cached('torus|'+r+'|'+tube,()=>new T.TorusGeometry(r,tube,10,48)),material,[x,y,z]);if(rot)m.rotation.set(rot[0],rot[1],rot[2]);return m;
 }
 function lathe(parent,profile,material,seg){
  const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(p[0],p[1])),seg||64);return mesh(parent,g,material);
 }
 function tube(parent,points,r,material,seg,radial){
  if(!points||points.length<2)return null;
  const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(p[0],p[1],p[2])));
  const g=new T.TubeGeometry(curve,seg||48,r,radial||8,false);return mesh(parent,g,material);
 }
 function line(parent,points,color,opacity){
  const g=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(p[0],p[1],p[2])));
  const m=new T.Line(g,new T.LineBasicMaterial({color,transparent:true,opacity:opacity===undefined?.6:opacity}));(parent||root).add(m);return m;
 }
 function lineLoop(parent,points,color,opacity){
  const g=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(p[0],p[1],p[2])));
  const m=new T.LineLoop(g,new T.LineBasicMaterial({color,transparent:true,opacity:opacity===undefined?.6:opacity}));(parent||root).add(m);return m;
 }
 function planeMesh(parent,w,h,material,pos,rot){
  const m=mesh(parent,new T.PlaneGeometry(w,h),material,pos,rot);m.castShadow=false;return m;
 }
 function sign(parent,w,h,texture,pos,rot,opacity){
  const m=planeMesh(parent,w,h,new T.MeshBasicMaterial({map:texture,transparent:true,opacity:opacity===undefined?1:opacity,side:T.DoubleSide,toneMapped:false}),pos,rot);return m;
 }
 function strut(parent,a,b,r,material){
  const A=new T.Vector3(a[0],a[1],a[2]),B=new T.Vector3(b[0],b[1],b[2]),v=B.clone().sub(A),len=v.length();
  const m=cyl(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,r,len,material,10);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;
 }
 function bolt(parent,x,y,z,s,rx,rz){
  const g=group(parent,x,y,z);g.rotation.set(rx||0,0,rz||0);g.scale.setScalar(s||1);
  cyl(g,0,0,0,.05,.05,.032,M.darkSteel,6,false).castShadow=false;
  cyl(g,0,.028,0,.085,.085,.03,M.steel,6,false).castShadow=false;
  return g;
 }
 function gantry(parent){
  const g=group(parent,0,0,0);g.name='gantry';
  for(const x of [-7.2,7.2])for(const z of [-2.8,2.8]){
   cyl(g,x,-.2,z,.17,.2,18.2,M.steelV,16);
   cyl(g,x,-8.9,z,.55,.65,.18,M.darkSteel,16);
   for(let i=0;i<4;i++){const a=i/4*TAU;bolt(g,x+Math.cos(a)*.38,-8.78,z+Math.sin(a)*.38,.9,0,0);}
  }
  for(const z of [-2.8,2.8]){const b=box(g,0,9.1,z,15.2,.26,.3,M.steelV);for(let i=0;i<7;i++)bolt(g,-6.3+i*2.1,9.26,z,.8,0,0);}
  for(const x of [-7.2,7.2]){box(g,x,9.1,0,.3,.26,5.9,M.steelV);}
  box(g,0,9.1,0,15.2,.18,.18,M.steel);
  for(const x of [-7.2,7.2])for(const z of [-2.8,2.8]){strut(g,[x,-7.4,z],[x,-1.0,z],.055,M.darkSteel);}
  for(const x of [-5.5,5.5])strut(g,[x,9.1,-2.8],[x,3.4,-.4],.045,M.darkSteel);
  const trolley=group(g,0,9.3,0);
  box(trolley,0,0,0,1.0,.24,.6,M.darkSteel);
  for(const x of [-.35,.35])for(const z of [-.2,.2])torus(trolley,x,.13,z,.1,.035,M.brass,[0,Math.PI/2,0]);
  cyl(trolley,0,-.16,0,.12,.12,.12,M.brass,16);
  const cable=tube(g,[[0,9.2,0],[0,8.7,0],[0,8.0,.1],[0,7.2,.2]],.028,M.steel,20,6);cable.castShadow=false;
  for(const [x,z,sz] of [[-4.8,2.6,1],[4.8,2.6,1],[-4.8,-2.6,1.15]]){const p=group(g,x,7.0,z);box(p,0,0,0,.55,.8,.4,M.darkSteel);cyl(p,0,-.52,0,.16,.16,.32,M.black,16);bolt(p,0,.46,0,.8,0,0);}
  const pendant=group(g,6.1,3.2,1.2);box(pendant,0,0,0,.5,.8,.25,M.black);for(let i=0;i<3;i++)cyl(pendant,-.14+i*.14,.18,.14,.05,.05,.04,i===0?M.ledCyan:i===1?M.gold:M.red,12);const pc=tube(g,[[6.1,3.6,1.2],[6.3,6.0,1.2],[6.7,9.0,1.2]],.025,M.rubber,18,6);pc.castShadow=false;
  return g;
 }
 function room(parent){
  const g=group(parent,0,0,0);g.name='room';
  const floor=planeMesh(g,44,44,M.floor,[0,-8.56,0],[-Math.PI/2,0,0]);floor.receiveShadow=true;
  const back=planeMesh(g,44,25,M.wall,[0,3.0,-15.2],[0,0,0]);back.receiveShadow=true;
  const left=planeMesh(g,34,25,M.wall,[-15.5,3.0,-2.0],[0,Math.PI/2,0]);left.receiveShadow=true;
  const right=planeMesh(g,34,25,M.wall,[15.5,3.0,-2.0],[0,-Math.PI/2,0]);right.receiveShadow=true;
  for(let i=-6;i<=6;i++){box(g,i*3.4,3.0,-14.96,.12,24,.14,M.darkSteel);box(g,-15.26,3.0,i*2.6,.14,24,.1,M.darkSteel);}
  box(g,0,-8.38,-14.7,44,.3,.25,M.darkSteel);
  box(g,0,10.9,-15.0,44,.25,.35,M.darkSteel);
  const truss=group(g,0,11.1,-3.2);
  for(const z of [-1.6,1.6]){cyl(truss,0,0,z,.09,.09,28,M.steelV,10).rotation.z=Math.PI/2;cyl(truss,0,.9,z,.06,.06,28,M.steelV,8).rotation.z=Math.PI/2;for(let i=0;i<12;i++){strut(truss,[-13+i*2.3,0,z],[-12.3+i*2.3,.9,z],.035,M.darkSteel);}}
  for(const x of [-7.2,0,7.2]){const p=group(truss,x,-1.0,0);cyl(p,0,0,0,.16,.2,.42,M.darkSteel,18);const lens=cyl(p,0,-.24,0,.14,.14,.04,M.lightPanel,18);lens.castShadow=false;box(p,0,.28,0,.42,.14,.42,M.black);}
  const spot=group(g,7.6,9.0,-5.6);cyl(spot,0,0,0,.22,.26,.7,M.darkSteel,20);cyl(spot,0,-.38,0,.18,.18,.05,M.warmPanel,20);box(spot,0,.42,0,.5,.12,.5,M.black);strut(spot,[0,.42,0],[0,1.6,0],.05,M.darkSteel);box(spot,0,0,0,.7,.06,.12,M.black);
  for(let i=0;i<10;i++){const x=-11+i*2.3;const c=tube(g,[[x,10.9,-2.5],[x,9.6,-2.2],[x,7.0,-1.8]],.022,M.rubber,18,6);c.castShadow=false;}
  const clock=group(g,5.4,7.3,-14.85);cyl(clock,0,0,0,.55,.55,.08,M.darkSteel,32).rotation.x=Math.PI/2;planeMesh(clock,.85,.85,M.scaleFace,[0,0,.06],[0,0,0]);
  for(let i=0;i<12;i++){const a=i/12*TAU;box(clock,Math.cos(a)*.46,Math.sin(a)*.46,.08,.025,.09,.01,M.brass).rotation.z=-a;}
  box(clock,0,.14,.1,.025,.34,.014,M.black);box(clock,.12,0,.1,.22,.018,.014,M.black);
  const ext=group(g,-10.8,-5.8,-13.8);cyl(ext,0,0,0,.22,.22,1.8,M.red,20);cyl(ext,0,1.0,0,.1,.14,.18,M.black,16);tube(ext,[[0,1.1,0],[.35,1.25,.2],[.55,1.7,.35]],.035,M.black,12,6);
  sign(g,1.4,.5,TEX.safety,[-10.8,-4.4,-13.7],[0,0,0],.9);
  sign(g,9.2,1.5,TEX.label,[-1.0,7.8,-14.8],[0,0,0],.95);
  for(let i=0;i<9;i++){const x=-10+i*2.5;const p=planeMesh(g,1.4,.9,M.paper,[x,-4.6,-14.7],[0,0,(i%3-1)*.06]);p.castShadow=false;}
  return {group:g,floor,truss};
 }
 function softboxes(parent){
  const g=group(parent,0,0,0);g.name='softboxes';
  const a=group(g,-9.5,9.0,3.0);a.rotation.y=.5;
  box(a,0,0,0,4.2,.12,3.0,M.darkSteel);planeMesh(a,3.9,.14,M.lightPanel,[0,.08,1.45],[0,0,0]);planeMesh(a,3.9,2.7,M.lightPanel,[0,-1.3,.02],[0,0,0]);
  for(const x of [-2.0,2.0])for(const z of [-1.4,1.4])strut(a,[x,0,z],[x*1.3,-3.4,z*1.2],.05,M.darkSteel);
  const b=group(g,8.2,7.4,-5.0);b.rotation.y=-.6;box(b,0,0,0,3.2,.1,2.4,M.darkSteel);planeMesh(b,3.0,2.1,M.warmPanel,[0,-1.05,0],[0,0,0]);for(const x of [-1.6,1.6])strut(b,[x,0,0],[x*1.4,-3.0,0],.045,M.darkSteel);
  return g;
 }
 function dust(parent){
  const n=260,pos=new Float32Array(n*3);
  for(let i=0;i<n;i++){pos[i*3]=-14+Math.random()*28;pos[i*3+1]=-6+Math.random()*15;pos[i*3+2]=-10+Math.random()*20;}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));
  const t=tex(64,(x,s)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,250,230,1)');g.addColorStop(1,'rgba(255,250,230,0)');x.fillStyle=g;x.fillRect(0,0,s,s);});
  const m=new T.PointsMaterial({size:.055,map:t,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,color:0xffe9c4});
  const p=new T.Points(g,m);p.frustumCulled=false;parent.add(p);return p;
 }

/* ---- English foundry props (appended inside SyntaxKit.create) ---- */
Object.assign(M,{
 ink:mat('ink',()=>new T.MeshStandardMaterial({map:TEX.darkMetal,color:0x101a24,metalness:.35,roughness:.5,envMapIntensity:.6})),
 inkBlack:mat('inkBlack',()=>new T.MeshStandardMaterial({color:0x080b10,metalness:.12,roughness:.28})),
 inkRed:mat('inkRed',()=>new T.MeshStandardMaterial({color:0x7d1f22,metalness:.08,roughness:.36})),
 typeMetal:mat('typeMetal',()=>new T.MeshStandardMaterial({map:TEX.steelV,color:0x747c85,metalness:.88,roughness:.36,envMapIntensity:1.05})),
 paperWarm:mat('paperWarm',()=>new T.MeshStandardMaterial({map:TEX.paper,color:0xf0e4c8,roughness:.86,metalness:0,side:T.DoubleSide})),
 comma:mat('comma',()=>new T.MeshStandardMaterial({color:0xc94b92,emissive:0x7a1f4e,emissiveIntensity:.65,roughness:.42,metalness:.12})),
 ok:mat('ok',()=>new T.MeshStandardMaterial({color:0x7fe0b0,emissive:0x2f9b6a,emissiveIntensity:.7,roughness:.42})),
 bulbWarm:mat('bulbWarm',()=>new T.MeshBasicMaterial({color:0xffd9a0,toneMapped:false}))
});
function cachedTex(key,make){if(!TEX[key])TEX[key]=make();return TEX[key];}
function paperLabel(text,sub,fg,bg){
 return cachedTex('lbl_'+text,()=>texRect(512,192,(x,w,h)=>{
  x.fillStyle=bg||'#eadfc8';x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(70,48,26,.35)';x.lineWidth=4;x.strokeRect(8,8,w-16,h-16);
  x.fillStyle=fg||'#2a1c10';x.font='700 54px "Cambria","Microsoft YaHei",serif';x.textAlign='center';x.fillText(text,w/2,sub?82:112);
  if(sub){x.fillStyle='rgba(70,48,26,.72)';x.font='22px "Segoe UI",sans-serif';x.fillText(sub,w/2,132);}
 }));
}
function inkLabel(text,sub,fg,bg){
 return cachedTex('ink_'+text,()=>texRect(512,192,(x,w,h)=>{
  x.fillStyle=bg||'#0d1720';x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(210,180,120,.35)';x.lineWidth=3;x.strokeRect(8,8,w-16,h-16);
  x.fillStyle=fg||'#f2dfb4';x.font='700 48px "Cambria","Microsoft YaHei",serif';x.textAlign='center';x.fillText(text,w/2,sub?80:112);
  if(sub){x.fillStyle='rgba(180,210,225,.72)';x.font='21px "Segoe UI",sans-serif';x.fillText(sub,w/2,130);}
 }));
}
function wheelTile(word){
 return cachedTex('tile_'+word,()=>texRect(256,128,(x,w,h)=>{
  x.fillStyle='#b98d50';x.fillRect(0,0,w,h);
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,235,190,.35)');g.addColorStop(1,'rgba(70,40,15,.25)');x.fillStyle=g;x.fillRect(0,0,w,h);
  x.strokeStyle='rgba(60,35,15,.55)';x.lineWidth=3;x.strokeRect(5,5,w-10,h-10);
  x.fillStyle='#1b120a';x.font='700 50px "Cambria",serif';x.textAlign='center';x.fillText(word,w/2,h/2+18);
 }));
}
function roleTile(label){
 return cachedTex('role_'+label,()=>texRect(256,128,(x,w,h)=>{
  x.fillStyle='#0e1922';x.fillRect(0,0,w,h);x.strokeStyle='rgba(210,180,120,.5)';x.lineWidth=3;x.strokeRect(5,5,w-10,h-10);
  x.fillStyle='#f2dfb4';x.font='700 46px "Microsoft YaHei",sans-serif';x.textAlign='center';x.fillText(label,w/2,h/2+16);
 }));
}
function drawerLabel(text){return cachedTex('drawer_'+text,()=>texRect(256,72,(x,w,h)=>{x.fillStyle='#d9c7a4';x.fillRect(0,0,w,h);x.strokeStyle='rgba(70,48,26,.4)';x.strokeRect(3,3,w-6,h-6);x.fillStyle='#2a1c10';x.font='700 30px "Segoe UI",sans-serif';x.textAlign='center';x.fillText(text,w/2,46);}));}
function matrixTex(){return cachedTex('matrix',()=>texRect(1024,640,(x,w,h)=>{
 x.fillStyle='#0b1a24';x.fillRect(0,0,w,h);x.strokeStyle='rgba(160,210,230,.42)';x.lineWidth=3;x.strokeRect(16,16,w-32,h-32);
 x.fillStyle='#8fe8f7';x.font='700 34px "Segoe UI",sans-serif';x.fillText('RELATIVE PRONOUNS  /  SELECTION MATRIX',44,62);
 x.fillStyle='rgba(220,238,245,.82)';x.font='22px "Segoe UI",sans-serif';x.fillText('先行词 × 从句成分 → 关系词',44,100);
 const x0=210,y0=140,cw=185,ch=74;const heads=['主语','宾语','定语','状语'];const rows=['人','物','地点','时间','原因'];const cells=[['who / that','whom / that','whose','—'],['which / that','which / that','whose','—'],['which / that','which / that','whose','where'],['which / that','which / that','whose','when'],['which / that','which / that','whose','why']];
 x.font='700 22px "Microsoft YaHei",sans-serif';x.fillStyle='#7ce7ff';for(let c=0;c<4;c++)x.fillText(heads[c],x0+c*cw+cw/2-24,y0-14);
 x.font='700 24px "Microsoft YaHei",sans-serif';for(let r=0;r<5;r++){x.fillStyle='#ffd27a';x.fillText(rows[r],64,y0+r*ch+46);}
 x.font='19px "Segoe UI",sans-serif';for(let r=0;r<5;r++)for(let c=0;c<4;c++){const cx=x0+c*cw,cy=y0+r*ch;x.strokeStyle='rgba(150,200,220,.22)';x.lineWidth=1;x.strokeRect(cx,cy,cw,ch);x.fillStyle=cells[r][c]==='—'?'rgba(150,170,185,.35)':'rgba(235,246,252,.88)';x.fillText(cells[r][c],cx+14,cy+46);}
 x.fillStyle='rgba(255,210,122,.7)';x.font='19px "Segoe UI",sans-serif';x.fillText('先看先行词，再看从句缺什么；地点/时间/原因缺状语时才用 where/when/why。',44,592);
}));}
function errorTex(){return cachedTex('errors',()=>texRect(1024,640,(x,w,h)=>{
 x.fillStyle='#10232a';x.fillRect(0,0,w,h);x.strokeStyle='rgba(200,220,225,.35)';x.lineWidth=3;x.strokeRect(14,14,w-28,h-28);
 x.fillStyle='#ffd27a';x.font='700 38px "Cambria","Microsoft YaHei",serif';x.fillText('COMMON  ERRORS  /  易错章',48,72);
 x.fillStyle='rgba(235,245,248,.86)';x.font='25px "Segoe UI",sans-serif';
 const lines=['01  Non-restrictive + that  →  use who / which','02  Preposition + that  →  use which / whom','03  Repeat the object  →  the book which I bought it','04  Agreement  →  the students who studies','05  whose without a noun  →  whose is torn'];
 lines.forEach((t,i)=>x.fillText(t,48,146+i*70));
 x.strokeStyle='rgba(201,75,146,.7)';x.lineWidth=4;x.beginPath();x.moveTo(48,528);x.lineTo(w-48,528);x.stroke();
 x.fillStyle='rgba(255,180,190,.8)';x.font='22px "Segoe UI",sans-serif';x.fillText('CHECK  antecedent · clause role · comma / that',48,572);
}));}
function printedTex(){return cachedTex('printed',()=>texRect(512,640,(x,w,h)=>{
 x.fillStyle='#efe4cb';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){x.fillStyle='rgba(120,95,60,.035)';x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1);}
 x.strokeStyle='rgba(90,65,35,.28)';x.lineWidth=2;x.strokeRect(18,18,w-36,h-36);
 x.fillStyle='#2a1c10';x.font='700 30px "Cambria",serif';x.fillText('THE SYNTAX FOUNDRY',34,70);
 x.fillStyle='rgba(70,50,28,.55)';x.font='17px "Segoe UI",sans-serif';x.fillText('PROOF SHEET / RELATIVE CLAUSES',34,98);
 x.fillStyle='#1e2a33';x.font='26px "Cambria",serif';
 const lines=['The scientist who','discovered radium','won a prize.','','The book which I','borrowed is useful.','','The school where','we met is old.'];
 lines.forEach((t,i)=>x.fillText(t,38,164+i*44));
 x.strokeStyle='rgba(201,75,146,.55)';x.lineWidth=2;x.beginPath();x.moveTo(38,286);x.lineTo(w-38,286);x.stroke();
}));}
function commaTex(){return cachedTex('commaGlyph',()=>{
 if(!hasCanvas)return null;const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
 x.clearRect(0,0,256,256);x.fillStyle='#e06aab';x.shadowColor='#c94b92';x.shadowBlur=22;x.font='700 230px Georgia,"Times New Roman",serif';x.textAlign='center';x.fillText(',',128,214);x.textAlign='left';
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;
});}

function rails(parent){
 const g=group(parent,0,0,0);g.name='syntax-rails';
 function one(z,y,len){
  for(const dz of [-.38,.38]){const r=cyl(g,0,y,z+dz,.085,.085,len,M.steel,12);r.rotation.z=Math.PI/2;r.castShadow=true;}
  for(let x=-len/2+.8;x<=len/2-.8;x+=1.7){box(g,x,y-.18,z,1.15,.14,.95,M.woodDark);bolt(g,x,y-.05,z-.34,.55,0,0);bolt(g,x,y-.05,z+.34,.55,0,0);}
  for(const x of [-len/2+1.2,-len/4,0,len/4,len/2-1.2]){
   const t=group(g,x,y-.28,z);box(t,0,.18,0,1.1,.16,1.5,M.darkSteel);
   for(const dx of [-.42,.42])for(const dz of [-.5,.5]){strut(t,[dx,.1,dz],[dx*.9,-6.0,dz*.9],.055,M.steelV);box(t,dx*.9,-6.08,dz*.9,.32,.08,.32,M.darkSteel);}
   strut(t,[-.42,.1,-.5],[.42,.1,.5],.035,M.darkSteel);strut(t,[.42,.1,-.5],[-.42,.1,.5],.035,M.darkSteel);
   box(t,0,.3,0,.22,.08,1.0,M.brass);
  }
  for(const x of [-len/2+.45,len/2-.45]){box(g,x,y+.08,z,.28,.3,1.5,M.hazard);bolt(g,x,y+.26,z,.7,0,0);}
  return g;
 }
 const main=one(.8,-2.35,17.2);
 const clause=one(4.0,-3.35,14.2);
 const bridge=group(g,2.6,0,2.4);box(bridge,0,-2.5,0,1.6,.18,2.9,M.darkSteel);for(const z of [-1.1,1.1])for(const x of [-.6,.6])bolt(bridge,x,-2.38,z,.55,0,0);
 // junction tower with a brass eye
 const jt=group(g,-1.2,-2.0,2.1);cyl(jt,0,0,0,.09,.12,1.5,M.brass,12);torus(jt,0,.8,0,.22,.035,M.brass,[Math.PI/2,0,0]);
 return {group:g,main,clause,bridge};
}
function antecedentRig(parent){
 const g=group(parent,-4.66,-2.05,1.42);g.name='antecedent-rig';
 box(g,0,-.22,0,3.4,.28,1.5,M.darkSteel);
 for(const x of [-1.3,1.3])for(const z of [-.55,.55])bolt(g,x,-.04,z,.7,0,0);
 const card=group(g,0,1.0,.12);
 box(card,0,0,-.06,2.92,.92,.1,M.woodDark);
 box(card,0,.47,.02,2.98,.05,.1,M.gold);box(card,0,-.47,.02,2.98,.05,.1,M.gold);
 for(const x of [-1.47,1.47])box(card,x,0,.02,.05,.92,.1,M.brass);
 const anchor=group(card,0,0,.06);
 sign(g,2.5,.36,paperLabel('ANTECEDENT','被修饰的名词'),[0,1.62,.08],[0,0,0],.95);
 strut(g,[0,-.1,0],[0,.55,0],.06,M.brass);
 const glow=box(g,0,1.52,.1,2.4,.035,.04,M.gold);glow.castShadow=false;
 return {group:g,card,anchor,glow};
}
function clauseRig(parent){
 const g=group(parent,.35,-3.28,4.08);g.name='clause-rig';
 box(g,0,-.02,0,5.9,.26,1.25,M.darkSteel);
 for(const x of [-1.9,1.9])for(const z of [-.44,.44]){const w=cyl(g,x,-.28,z,.19,.19,.12,M.rubber,14);w.rotation.x=Math.PI/2;torus(g,x,-.28,z,.2,.035,M.brass,[0,0,0]);}
 box(g,0,.75,-.42,5.5,.18,.16,M.brass);
 for(const x of [-2.5,2.5])strut(g,[x,.1,-.4],[x,1.1,-.1],.05,M.brass);
 const card=group(g,0,1.12,.02);
 box(card,0,0,-.08,5.6,1.28,.12,M.woodDark);
 for(const x of [-2.84,2.84])box(card,x,0,.04,.06,1.28,.12,M.brass);
 box(card,0,.65,.04,5.7,.06,.12,M.brass);box(card,0,-.65,.04,5.7,.06,.12,M.brass);
 const anchor=group(card,0,0,.08);
 sign(g,2.0,.32,paperLabel('RELATIVE CLAUSE','从句滑轨'),[0,1.95,.06],[0,0,0],.95);
 for(const x of [-1.2,1.2])cyl(g,x,.2,.5,.06,.06,.18,M.brass,10).rotation.x=Math.PI/2;
 return {group:g,card,anchor};
}
function pronounWheel(parent){
 const g=group(parent,5.55,1.0,2.55);g.rotation.y=-.18;g.name='pronoun-wheel';
 cyl(g,0,-4.7,-.3,.2,.26,9.2,M.steelV,14);
 box(g,0,-9.35,-.3,1.5,.2,1.5,M.darkSteel);
 for(const x of [-.5,.5])for(const z of [-.9,.4])bolt(g,x,-9.2,z,.8,0,0);
 box(g,0,-1.6,.1,1.6,.18,.5,M.darkSteel);
 strut(g,[0,-1.55,.1],[0,-.4,.1],.07,M.brass);
 const wheel=group(g,0,.25,0);
 fineTorus(wheel,0,0,0,1.5,.075,M.brass,24,260);fineTorus(wheel,0,0,.02,1.32,.028,M.steel,16,200);fineTorus(wheel,0,0,.04,1.62,.022,M.brass,12,200);
 for(let i=0;i<48;i++){const a=i/48*Math.PI*2;const tooth=box(wheel,Math.cos(a)*1.7,Math.sin(a)*1.7,.04,.12,.16,.08,M.brass);tooth.rotation.z=a;}
 cyl(wheel,0,0,0,.18,.18,.18,M.brass,20).rotation.x=Math.PI/2;
 const words=['who','whom','whose','which','that','where','when','why'];
 const tiles=[];
 for(let i=0;i<8;i++){
  const a=Math.PI/2+i/8*Math.PI*2;const t=group(wheel,Math.cos(a)*1.12,Math.sin(a)*1.12,0);t.rotation.z=a-Math.PI/2;
  box(t,0,0,0,.56,.5,.1,M.brass);
  const m=new T.MeshBasicMaterial({map:wheelTile(words[i]),toneMapped:false});planeMesh(t,.5,.28,m,[0,0,.06],[0,0,0]);
  tiles.push(t);
 }
 const spoke=group(wheel,0,0,0);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;const b=box(spoke,Math.cos(a)*.66,Math.sin(a)*.66,0,1.1,.035,.035,M.brass);b.rotation.z=a;}
 const ptr=group(g,0,2.0,.12);const tri=new T.Mesh(new T.ConeGeometry(.14,.38,4),M.cyan);tri.rotation.x=Math.PI;tri.position.y=-.1;ptr.add(tri);box(ptr,0,.18,0,.08,.3,.08,M.brass);
 const sel=group(g,0,-.15,.55);
 box(sel,0,0,-.06,1.5,.82,.1,M.woodDark);
 for(const x of [-.78,.78])box(sel,x,0,.0,.05,.82,.1,M.brass);
 box(sel,0,.44,.0,1.6,.05,.1,M.brass);box(sel,0,-.44,.0,1.6,.05,.1,M.brass);
 const selAnchor=group(sel,0,0,.06);
 sign(g,1.9,.3,inkLabel('RELATIVE PRONOUN','关系词轮'),[0,2.55,.05],[0,0,0],.9);
 return {group:g,wheel,sel,selAnchor,tiles,pointer:ptr};
}
function commaGate(parent){
 const g=group(parent,2.65,-2.75,3.25);g.name='comma-gate';
 box(g,0,-.1,0,2.6,.24,1.5,M.darkSteel);
 for(const x of [-1.05,1.05]){box(g,x,.35,0,.22,1.2,.22,M.brass);cyl(g,x,.98,0,.16,.16,.16,M.gold,14);bolt(g,x,-.0,0,.65,0,0);}
 const left=group(g,-1.0,.45,0);box(left,.5,0,0,1.0,.12,.12,M.brass);box(left,.95,0,0,.16,.3,.16,M.comma);
 const right=group(g,1.0,.45,0);box(right,-.5,0,0,1.0,.12,.12,M.brass);box(right,-.95,0,0,.16,.3,.16,M.comma);
 box(g,0,.55,-.02,.78,.78,.05,M.woodDark);const plate=planeMesh(g,.56,.56,new T.MeshBasicMaterial({map:commaTex(),transparent:true,toneMapped:false}),[0,.55,.02],[0,0,0]);
 const glow=box(g,0,1.25,.02,1.5,.04,.04,M.comma);glow.castShadow=false;
 sign(g,1.8,.3,inkLabel('COMMA GATE','限制 / 非限制'),[0,1.62,.02],[0,0,0],.9);
 return {group:g,left,right,plate,glow};
}
function roleTurret(parent){
 const g=group(parent,-6.2,-2.3,3.05);g.name='role-turret';
 cyl(g,0,-4.8,-.2,.2,.26,8.8,M.steelV,14);box(g,0,-9.3,-.2,1.5,.18,1.5,M.darkSteel);
 box(g,0,-.35,0,1.7,.22,1.1,M.darkSteel);
 const dial=group(g,0,.75,0);cyl(dial,0,0,0,1.15,1.15,.16,M.darkSteel,40).rotation.x=Math.PI/2;torus(dial,0,0,.08,1.02,.05,M.brass);
 const roles=['主语','宾语','定语','状语'];for(let i=0;i<4;i++){const a=Math.PI/2+i/4*Math.PI*2;const t=group(dial,Math.cos(a)*.78,Math.sin(a)*.78,.1);t.rotation.z=a-Math.PI/2;planeMesh(t,.62,.3,new T.MeshBasicMaterial({map:roleTile(roles[i]),toneMapped:false}),[0,0,0],[0,0,0]);}
 const pointer=group(dial,0,0,.2);box(pointer,0,.85,.02,.05,.72,.03,M.gold);const tip=new T.Mesh(new T.ConeGeometry(.09,.2,4),M.gold);tip.position.y=1.28;pointer.add(tip);cyl(pointer,0,0,0,.09,.09,.06,M.brass,14).rotation.x=Math.PI/2;
 const sel=group(g,0,-1.5,.35);box(sel,0,0,-.04,1.1,.6,.08,M.woodDark);const selAnchor=group(sel,0,0,.05);
 sign(g,1.5,.28,inkLabel('CLAUSE ROLE','从句成分'),[0,1.98,.02],[0,0,0],.9);
 return {group:g,dial,pointer,sel,selAnchor};
}
function sentenceBoard(parent){
 const g=group(parent,-1.0,2.75,-6.1);g.name='sentence-board';
 for(const x of [-2.9,2.9]){cyl(g,x,-3.85,-.15,.11,.14,7.8,M.steelV,12);box(g,x,-7.9,-.15,.65,.14,.75,M.darkSteel);}
 box(g,0,.05,-.25,7.8,4.1,.22,M.screenFrame);
 box(g,0,2.12,.02,8.0,.14,.32,M.brass);box(g,0,-2.02,.02,8.0,.14,.32,M.brass);
 for(const x of [-3.95,3.95])box(g,x,0,.02,.12,4.1,.3,M.brass);
 const anchor=group(g,0,.02,.18);
 const glass=planeMesh(g,7.0,3.35,new T.MeshPhysicalMaterial({color:0xbfe8f0,transparent:true,opacity:.05,roughness:.03,metalness:0,clearcoat:1,side:T.DoubleSide,depthWrite:false,envMapIntensity:.6}),[0,.02,.26],[0,0,0]);
 const hood=group(g,0,2.45,.35);box(hood,0,0,0,4.2,.18,.5,M.darkSteel);for(let i=0;i<4;i++)cyl(hood,-1.4+i*.93,-.16,.1,.07,.07,.06,M.lightPanel,10).rotation.x=Math.PI/2;
 sign(g,2.4,.32,inkLabel('SENTENCE OUTPUT','实时句子'),[0,2.72,.28],[0,0,0],.92);
 return {group:g,anchor,glass,hood};
}
function fineTorus(parent,x,y,z,r,tube,material,radial,tubular){
 const m=new T.Mesh(new T.TorusGeometry(r,tube,radial||20,tubular||240),material);m.position.set(x,y,z);parent.add(m);return m;
}
function typeSortGeom(){
 if(geo.has('typeSort'))return geo.get('typeSort');
 const w=.06,h=.075,rr=.012,sh=new T.Shape();
 sh.moveTo(-w+rr,-h);sh.lineTo(w-rr,-h);sh.quadraticCurveTo(w,-h,w,-h+rr);sh.lineTo(w,h-rr);sh.quadraticCurveTo(w,h,w-rr,h);sh.lineTo(-w+rr,h);sh.quadraticCurveTo(-w,h,-w,h-rr);sh.lineTo(-w,-h+rr);sh.quadraticCurveTo(-w,-h,-w+rr,-h);
 const g=new T.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:1,curveSegments:2});g.center();geo.set('typeSort',g);return g;
}
function typeCase(parent,x,z,ry){
 const g=group(parent,x,-8.42,z);g.rotation.y=ry||0;g.name='type-case';
 box(g,0,2.1,0,4.6,4.2,1.55,M.woodDark);
 box(g,0,4.28,0,4.85,.18,1.75,M.wood);
 for(const x of [-2.28,2.28])box(g,x,2.1,0,.12,4.2,1.65,M.wood);
 for(let r=0;r<3;r++)for(let c=0;c<3;c++){
  const dx=-1.45+c*1.45,dy=.6+r*1.2;
  box(g,dx,dy,.82,1.28,.92,.08,M.wood);
  box(g,dx,dy+.08,1.0,.32,.07,.07,M.brass);
  const lbl=['A–F','G–M','N–S','T–Z','REL.','WHO'][(r*3+c)%6];
  planeMesh(g,.62,.18,new T.MeshBasicMaterial({map:drawerLabel(lbl),toneMapped:false}),[dx,dy-.24,.87],[0,0,0]);
 }
 const sorts=[];const dummy=new T.Object3D();
 for(const [dx,dy] of [[-1.45,.6],[0,1.8],[1.45,3.0],[-1.45,3.0]]){
  box(g,dx,dy,1.35,1.25,.12,1.0,M.wood);box(g,dx,dy+.2,1.5,.3,.06,.06,M.brass);
  for(let r=0;r<6;r++)for(let c=0;c<8;c++){dummy.position.set(dx-.55+c*.155,dy+.08,1.28+r*.19);dummy.rotation.set(0,(c%3-1)*.05,0);dummy.updateMatrix();sorts.push(dummy.matrix.clone());}
 }
 const inst=new T.InstancedMesh(typeSortGeom(),M.typeMetal,sorts.length);inst.name='type-sorts';for(let i=0;i<sorts.length;i++)inst.setMatrixAt(i,sorts[i]);inst.instanceMatrix.needsUpdate=true;inst.castShadow=false;inst.receiveShadow=true;inst.computeBoundingSphere();g.add(inst);
 const tSign=new T.MeshBasicMaterial({map:paperLabel('TYPE CASE','活字字盘'),toneMapped:false});planeMesh(g,1.7,.32,tSign,[0,4.55,.9],[0,0,0]);
 for(const x of [-1.9,1.9])for(const z of [-.45,.45])bolt(g,x,4.4,z,.7,0,0);
 return g;
}
function composingTable(parent){
 const g=group(parent,-7.25,-4.45,4.6);g.name='composing-table';
 box(g,0,0,0,5.4,.24,3.2,M.wood);
 for(const x of [-2.3,2.3])for(const z of [-1.3,1.3]){const l=cyl(g,x,-2.1,z,.08,.1,4.2,M.steelV,10);}
 box(g,0,-2.4,0,4.6,.14,2.5,M.woodDark);
 box(g,-1.7,.25,.3,1.7,.12,1.2,M.paperWarm);
 box(g,1.2,.25,-.7,1.2,.18,1.6,M.paper);
 box(g,.2,.3,.9,2.2,.07,.28,M.brass);
 const stick=group(g,-.3,.36,.1);box(stick,0,0,0,1.7,.05,.25,M.brass);box(stick,.8,0,.1,.06,.05,.5,M.brass);
 const roller=group(g,1.4,.65,.7);cyl(roller,0,0,0,.19,.19,.9,M.rubber,16).rotation.z=Math.PI/2;box(roller,0,.25,0,.08,.5,.08,M.steel);box(roller,0,.5,0,.5,.08,.08,M.wood);
 box(g,-1.9,.18,-1.0,1.1,.08,1.1,M.inkBlack);box(g,-1.9,.23,-1.0,.6,.02,.5,M.inkRed);
 box(g,2.0,.16,1.0,.5,.05,.3,M.typeMetal);
 const lamp=group(g,2.4,2.7,-.6);cyl(lamp,0,0,0,.18,.22,.42,M.darkSteel,16);cyl(lamp,0,-.25,0,.14,.14,.04,M.bulbWarm,16);strut(lamp,[0,.2,0],[0,1.1,0],.04,M.darkSteel);
 return g;
}
function dryingLine(parent){
 const g=group(parent,0,0,0);g.name='drying-line';
 tube(g,[[-10,4.9,-9.4],[-4,4.65,-9.5],[2,4.75,-9.4],[7,5.0,-9.5]],.025,M.steel,24,6);
 for(let i=0;i<9;i++){
  const x=-9.2+i*1.7;const y=4.2+(i%3)*.06;
  const p=planeMesh(g,.92,1.22,M.paperWarm,[x,y,-9.42],[0,0,(i%2?1:-1)*.03]);
  if(i%2===0){const m=new T.MeshBasicMaterial({map:printedTex(),toneMapped:false});p.material=m;}
  box(g,x,y+.66,-9.4,.14,.06,.08,M.brass);
 }
 return g;
}
function shelves(parent){
 const g=group(parent,-11.2,0,-10.8);g.name='shelves';
 for(const x of [-3.4,3.4])for(const z of [-.6,.6])strut(g,[x,-4.2,z],[x,5.6,z],.09,M.steelV);
 for(const y of [-2.8,-.3,2.2,4.7]){box(g,0,y,0,7.4,.16,1.6,M.woodDark);}
 for(let i=0;i<9;i++){const x=-3.1+i*.75;box(g,x,-.1,0,.55,.5,.9,M.paper);box(g,x,-2.55,.1,.6,.42,1.0,M.paperWarm);}
 for(let i=0;i<5;i++){const j=cyl(g,-2.8+i*.7,2.45,.1,.1,.13,.42,M.glass,14);torus(g,-2.8+i*.7,2.2,.1,.11,.02,M.brass,[Math.PI/2,0,0]);}
 for(let i=0;i<7;i++){const b=box(g,-2.5+i*.62,4.95,0,.5,.7,.85,i%2?M.leather:M.woodDark);b.rotation.z=(i%3-1)*.03;}
 return g;
}
function ruleBoard(parent){
 const g=group(parent,-8.0,1.35,-8.2);g.name='rule-board';
 for(const x of [-2.3,2.3]){cyl(g,x,-4.1,-.2,.08,.1,5.8,M.steelV,10);box(g,x,-7.0,-.2,.6,.12,.6,M.darkSteel);}
 box(g,0,0,0,5.2,3.3,.18,M.woodDark);box(g,0,1.72,.02,5.4,.1,.24,M.brass);box(g,0,-1.72,.02,5.4,.1,.24,M.brass);
 const m=new T.MeshBasicMaterial({map:matrixTex(),toneMapped:false});planeMesh(g,4.9,2.98,m,[0,0,.12],[0,0,0]);
 const lamp=group(g,0,2.4,.4);box(lamp,0,0,0,3.0,.12,.3,M.darkSteel);cyl(lamp,0,-.13,.05,.09,.09,.05,M.bulbWarm,12).rotation.x=Math.PI/2;
 return g;
}
function errorStation(parent){
 const g=group(parent,7.1,-1.2,-5.7);g.name='error-station';
 for(const x of [-1.6,1.6]){cyl(g,x,-3.6,-.2,.08,.1,5.2,M.steelV,10);box(g,x,-6.3,-.2,.55,.12,.55,M.darkSteel);}
 box(g,0,0,0,3.9,2.9,.18,M.screenFrame);box(g,0,1.0,.03,4.0,.08,.22,M.brass);
 const m=new T.MeshBasicMaterial({map:errorTex(),toneMapped:false});planeMesh(g,3.62,2.62,m,[0,0,.12],[0,0,0]);
 const desk=group(g,0,-1.9,.6);box(desk,0,0,0,2.8,.16,1.0,M.wood);box(desk,.55,.35,0,.5,.7,.5,M.woodDark);
 const stamp=group(desk,.55,.85,0);box(stamp,0,0,0,.18,.5,.18,M.brass);box(stamp,0,-.28,0,.4,.08,.4,M.inkRed);
 box(desk,-.4,.12,.05,.8,.06,.55,M.paperWarm);box(desk,-.4,.16,.05,.35,.02,.25,M.inkRed);
 const lamp=group(g,0,1.75,.4);box(lamp,-.8,0,0,1.6,.1,.24,M.darkSteel);cyl(lamp,-1.2,-.07,.02,.08,.08,.04,M.inkRed,12).rotation.x=Math.PI/2;
 sign(g,1.9,.3,inkLabel('ERROR STAMP','易错章'),[0,1.9,.22],[0,0,0],.9);
 return g;
}
function outputTray(parent){
 const g=group(parent,7.5,-2.9,1.1);g.name='output-tray';
 box(g,0,0,0,2.6,.16,1.6,M.darkSteel);box(g,0,.15,0,2.2,.1,1.3,M.woodDark);
 for(let i=0;i<7;i++){const p=planeMesh(g,1.5,1.9,i===6?new T.MeshBasicMaterial({map:printedTex(),toneMapped:false}):M.paperWarm,[0,.22+i*.045,0],[-Math.PI/2,0,(i%3-1)*.04]);}
 box(g,0,.55,0,.9,.08,.12,M.brass);
 sign(g,1.5,.3,paperLabel('OUTPUT','成品句'),[0,1.05,.5],[0,0,0],.9);
 return g;
}
function floorEnglish(parent){
 const g=group(parent,0,0,0);g.name='floor-details-en';
 for(let i=0;i<14;i++){const b=box(g,0,-8.49,-6.2+i*1.45,27,.07,1.32,i%2?M.wood:M.woodDark);b.receiveShadow=true;}
 for(const z of [.8,4.0]){const l=box(g,0,-8.43,z,17,.02,.06,M.brass);l.castShadow=false;}
 for(let i=0;i<10;i++){const p=planeMesh(g,.55,.36,M.paperWarm,[-8+Math.random()*16,-8.43,-4+Math.random()*9],[-Math.PI/2,0,Math.random()*3]);p.castShadow=false;}
 for(let i=0;i<6;i++){const p=planeMesh(g,.7,.4,M.inkBlack,[-6+Math.random()*13,-8.44,-2+Math.random()*7],[-Math.PI/2,0,Math.random()*3]);p.castShadow=false;}
 const signMat=new T.MeshBasicMaterial({map:paperLabel('SYNTAX FOUNDRY','活字排版 · 句法装配'),toneMapped:false});planeMesh(g,3.6,.7,signMat,[-6.2,-8.42,6.0],[-Math.PI/2,0,.1]);
 for(const [x,z] of [[-9.5,-4.5],[9.8,5.0]]){const p=group(g,x,-8.2,z);box(p,0,.2,0,1.6,1.6,1.4,M.woodDark);box(p,0,.7,0,1.4,.5,1.2,M.wood);for(const dx of [-.6,.6])box(p,dx,.45,0,.08,.8,1.2,M.brass);}
 return g;
}
function buildWorkshop(parent){
 const lab=group(parent,0,0,0);lab.name='syntax-foundry';
 room(lab);gantry(lab);softboxes(lab);floorEnglish(lab);dust(lab);
 typeCase(lab,-8.4,-1.4,.14);typeCase(lab,10.4,-2.7,-.18);typeCase(lab,-8.4,-5.6,.14);
 composingTable(lab);dryingLine(lab);shelves(lab);ruleBoard(lab);
 const err=errorStation(lab),out=outputTray(lab);
 const rail=rails(lab),ante=antecedentRig(lab),clause=clauseRig(lab);
 const wheel=pronounWheel(lab),gate=commaGate(lab),turret=roleTurret(lab),screen=sentenceBoard(lab);
 return {lab,rail,ante,clause,wheel,gate,turret,screen,error:err,output:out};
}
 return {T,root,scene,M,TEX,geo,materials,rnd,cached,mat,tex,dynamicTex,signTex,group,mesh,box,cyl,sphere,torus,lathe,tube,line,lineLoop,planeMesh,sign,strut,bolt,buildWorkshop,rails,typeCase,composingTable,dryingLine,shelves,errorStation,outputTray,antecedentRig,clauseRig,pronounWheel,commaGate,roleTurret,sentenceBoard,floorEnglish};
}
window.createSyntaxEnvironment=function(T,renderer){
 if(typeof document==='undefined')return null;
 const size=128,faces=[];
 for(let f=0;f<6;f++){
  const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');const img=x.createImageData(size,size);
  for(let py=0;py<size;py++)for(let px=0;px<size;px++){
   const u=(px+.5)/size*2-1,v=-((py+.5)/size*2-1);let r,g,b;
   if(py<size*.55){const t=1-py/(size*.55);r=12+t*26;g=16+t*20;b=22+t*18;}else{const t=(py-size*.55)/(size*.45);r=7+t*10;g=9+t*10;b=12+t*12;}
   if(f===4&&px>size*.5&&px<size*.8&&py>size*.25&&py<size*.55){r=240;g=200;b=150;}
   if(f===0&&px>size*.08&&px<size*.3&&py>size*.25&&py<size*.6){r+=40;g+=60;b+=90;}
   if(f===2&&px>size*.55&&px<size*.8&&py>size*.1&&py<size*.3){r+=50;g+=30;b+=10;}
   const i=(py*size+px)*4;img.data[i]=Math.min(255,r);img.data[i+1]=Math.min(255,g);img.data[i+2]=Math.min(255,b);img.data[i+3]=255;
  }
  x.putImageData(img,0,0);faces.push(c);
 }
 const env=new T.CubeTexture(faces);env.needsUpdate=true;const pm=new T.PMREMGenerator(renderer);const target=pm.fromCubemap(env);pm.dispose();env.dispose();return target;
};
return {create};
})();
