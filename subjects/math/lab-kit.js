/* Precision optics lab kit: procedural textures, materials, instruments and room props. */
window.LabKit=(function(){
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
  TEX.label=signTex('CONIC BAY 01','OPTICS / CALIBRATION','#e8f2f6','#10202c');
  TEX.safety=signTex('CAUTION','LASER CLASS 2','#ffd8a0','#27140b');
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
  glass:mat('glass',()=>window.__MATH_MAT_FLAT?new T.MeshStandardMaterial({color:0xa9dce8,transparent:true,opacity:.12,roughness:.3,metalness:.05,side:T.DoubleSide,depthWrite:false}):new T.MeshPhysicalMaterial({map:TEX.smudge,color:0xd7f2f7,transparent:true,opacity:.2,roughness:.045,metalness:0,clearcoat:1,clearcoatRoughness:.035,side:T.DoubleSide,depthWrite:false,envMapIntensity:1.7,emissive:0x0a2630,emissiveIntensity:.28})),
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
 function heroCone(parent){
  const g=group(parent,0,0,0);g.name='glass-cone';
  const R=8/Math.sqrt(3);const prof=[];
  for(let i=0;i<=18;i++){const t=i/18,y=t*8,r=Math.max(.0015,t*R);prof.push([r,y]);}
  const fresnel=[];
  const upper=lathe(g,prof,M.glass,320);upper.material.side=T.DoubleSide;upper.castShadow=false;upper.receiveShadow=false;upper.renderOrder=3;upper.name='cone-upper';
  const lowProf=prof.map(p=>[p[0],-p[1]]);const lower=lathe(g,lowProf,M.glass,320);lower.material.side=T.DoubleSide;lower.castShadow=false;lower.receiveShadow=false;lower.renderOrder=3;lower.name='cone-lower';
  if(!window.__MATH_MAT_FLAT){
   const fres=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{uColor:{value:new T.Color(0xbfe8ff)},uPower:{value:2.3},uStrength:{value:.62}},vertexShader:'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.0);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',fragmentShader:'uniform vec3 uColor;uniform float uPower;uniform float uStrength;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.0-abs(dot(vN,vV)),uPower);gl_FragColor=vec4(uColor,f*uStrength);}'});
   const fs=[];
   for(let i=0;i<=18;i++){const t=i/18;fs.push([Math.max(.0015,t*R*1.004),t*8.02]);}
   const fu=lathe(g,fs,fres,160);fu.castShadow=false;fu.receiveShadow=false;fu.renderOrder=5;fu.name='cone-fresnel-upper';
   const fl=lathe(g,fs.map(p=>[p[0],-p[1]]),fres,160);fl.castShadow=false;fl.receiveShadow=false;fl.renderOrder=5;fl.name='cone-fresnel-lower';
   fresnel.push(fu,fl);
  }
  for(const yy of [8,-8]){
   const pts=[];for(let i=0;i<=160;i++){const a=i/160*TAU;pts.push([Math.cos(a)*R,yy,Math.sin(a)*R]);}
   lineLoop(g,pts,0xaeeaf4,.75);
  }
  const gen=[];for(let i=0;i<48;i++){const a=i/48*TAU,x=Math.cos(a)*R,z=Math.sin(a)*R;gen.push([0,0,0],[x,8,z],[0,0,0],[x,-8,z]);}
  const gl=new T.LineSegments(new T.BufferGeometry().setFromPoints(gen.map(p=>new T.Vector3(p[0],p[1],p[2]))),new T.LineBasicMaterial({color:0xaeeaf4,transparent:true,opacity:.28,depthWrite:false}));gl.renderOrder=4;g.add(gl);
  const axis=line(g,[[0,-8.4,0],[0,8.4,0]],0x7ce7ff,.35);
  const baseRing=torus(g,0,-7.94,0,4.68,.06,M.brass,[Math.PI/2,0,0]);baseRing.castShadow=true;
  const topRing=torus(g,0,7.96,0,4.68,.035,M.glassEdge,[Math.PI/2,0,0]);topRing.castShadow=false;
  function setGlassMode(mode){
   const flat=mode==='A';const target=flat?M.glassFlat:M.glass;
   upper.material=target;lower.material=target;
   for(const m of fresnel)m.visible=!flat;
  }
  return {group:g,upper,lower,setGlassMode};
 }
 function turntable(parent){
  const g=group(parent,0,-8.18,0);g.name='turntable';
  cyl(g,0,0,0,6.55,6.75,.32,M.darkSteel,96);
  cyl(g,0,.2,0,6.25,6.25,.055,M.steel,96);
  torus(g,0,.235,0,6.26,.055,M.brass,[Math.PI/2,0,0]);
  for(let i=0;i<72;i++){const a=i/72*TAU;const t=box(g,Math.cos(a)*5.92,.245,Math.sin(a)*5.92,.055,.018,i%6===0?.3:.18,i%6===0?M.brass:M.steel);t.rotation.y=-a;t.castShadow=false;}
  for(let i=0;i<16;i++){const a=i/16*TAU;bolt(g,Math.cos(a)*6.0,.25,Math.sin(a)*6.0,.9,Math.PI/2,0);}
  for(let i=0;i<8;i++){const a=i/8*TAU;const b=box(g,Math.cos(a)*3.9,.252,Math.sin(a)*3.9,3.2,.012,.05,M.black);b.rotation.y=-a;b.castShadow=false;}
  cyl(g,0,.26,0,4.75,4.75,.08,M.brass,96);
  for(let i=0;i<4;i++){const a=i/4*TAU+Math.PI/4;const c=box(g,Math.cos(a)*4.45,.34,Math.sin(a)*4.45,.55,.2,.34,M.darkSteel);c.rotation.y=-a;const cl=box(g,Math.cos(a)*4.45,.46,Math.sin(a)*4.45,1.05,.18,.22,M.black);cl.rotation.y=-a;bolt(g,Math.cos(a)*4.45,.6,Math.sin(a)*4.45,.8,0,0);}
  const motor=cyl(g,4.2,.02,5.2,.28,.32,.5,M.darkSteel,24);motor.rotation.z=Math.PI/2;
  torus(g,4.55,.02,5.2,.34,.06,M.brass,[0,Math.PI/2,0]);
  const cable=tube(g,[[4.25,-.1,5.2],[3.7,-.55,5.5],[2.3,-.75,6.0],[.5,-.78,6.4]],.035,M.rubber,24,6);cable.castShadow=false;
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
 function toolboard(parent){
  const g=group(parent,0,0,0);g.name='toolboard';
  const x0=6.0,y0=2.2,z0=-14.55;
  box(g,x0,y0,z0,7.2,7.4,.16,M.ply);
  for(const [dx,dy,w,h] of [[0,3.75,7.5,.12],[0,-3.75,7.5,.12],[-3.75,0,.12,7.4],[3.75,0,.12,7.4]])box(g,x0+dx,y0+dy,z0+.1,w,h,.12,M.brass);
  planeMesh(g,6.8,7.0,M.mesh,[x0,y0,z0+.1],[0,0,0]);
  const types=['caliper','ruler','wrench','cutter','tweezers','scissors','square','micrometer','pen','brush','driver','pliers','tape','file','clamp','level','dial','knife','gauge','holder'];
  for(let i=0;i<20;i++){
   const col=i%5,row=Math.floor(i/5);const x=x0-2.7+col*1.35,y=y0+2.65-row*1.32,z=z0+.24;
   const p=group(g,x,y,z);
   const ty=types[i];
   if(ty==='caliper'){box(p,0,.25,0,.12,.9,.07,M.steel);box(p,0,.68,0,.55,.1,.07,M.steel);box(p,0,-.15,0,.35,.08,.07,M.steel);cyl(p,0,.08,.05,.09,.09,.04,M.brass,12);}
   else if(ty==='ruler'){box(p,0,0,0,.3,1.0,.035,M.steel);for(let j=0;j<6;j++)box(p,0,-.35+j*.14,.025,.18,.012,.01,M.black);}
   else if(ty==='wrench'){box(p,0,0,0,.14,.8,.045,M.steel);torus(p,0,.48,0,.13,.045,M.steel,[0,0,0]);}
   else if(ty==='cutter'){cyl(p,0,.1,0,.06,.08,.6,M.brass,12);cyl(p,0,.48,0,.025,.025,.09,M.steel,12);}
   else if(ty==='tweezers'){box(p,-.04,.1,0,.03,.7,.02,M.steel);box(p,.04,.1,0,.03,.7,.02,M.steel);}
   else if(ty==='scissors'){box(p,-.06,.2,0,.03,.55,.02,M.steel);box(p,.06,.2,0,.03,.55,.02,M.steel);torus(p,-.1,-.2,0,.1,.025,M.black,[0,0,0]);torus(p,.1,-.2,0,.1,.025,M.black,[0,0,0]);}
   else if(ty==='square'){box(p,0,.2,0,.08,.8,.04,M.steel);box(p,.22,-.16,0,.55,.08,.04,M.steel);}
   else if(ty==='micrometer'){box(p,0,0,0,.12,.7,.08,M.steel);torus(p,0,.35,0,.14,.04,M.brass,[0,0,0]);cyl(p,0,-.35,0,.1,.1,.05,M.brass,16);}
   else if(ty==='pen'||ty==='brush'||ty==='driver'){cyl(p,0,.1,0,.025,.04,.65,ty==='brush'?M.wood:M.black,10);cyl(p,0,.5,0,.02,.03,.08,ty==='brush'?M.gold:M.steel,8);}
   else if(ty==='pliers'){box(p,-.06,.1,0,.04,.65,.03,M.steel);box(p,.06,.1,0,.04,.65,.03,M.steel);box(p,0,-.25,0,.2,.2,.06,M.red);}
   else if(ty==='tape'){cyl(p,0,.1,0,.18,.18,.12,M.hazard,16).rotation.x=Math.PI/2;torus(p,0,.1,0,.12,.02,M.brass,[0,0,0]);}
   else if(ty==='file'){box(p,0,.1,0,.07,.7,.05,M.steel);box(p,0,-.32,0,.12,.25,.07,M.woodDark);}
   else if(ty==='clamp'){box(p,0,0,0,.08,.6,.08,M.steel);box(p,.2,.25,0,.4,.08,.08,M.steel);box(p,.2,-.25,0,.4,.08,.08,M.steel);}
   else if(ty==='level'){box(p,0,.1,0,.16,.8,.1,M.gold);cyl(p,0,.1,.06,.05,.05,.3,M.glass,10).rotation.x=Math.PI/2;}
   else if(ty==='dial'){cyl(p,0,0,0,.22,.22,.08,M.darkSteel,20).rotation.x=Math.PI/2;planeMesh(p,.34,.34,M.scaleFace,[0,0,.06],[0,0,0]);}
   else if(ty==='knife'){box(p,0,.1,0,.1,.6,.04,M.steel);box(p,0,-.3,0,.13,.25,.07,M.black);}
   else if(ty==='gauge'){cyl(p,0,0,0,.16,.16,.3,M.steel,16);cyl(p,0,.18,0,.13,.13,.05,M.brass,16);}
   else{box(p,0,0,0,.4,.1,.05,M.steel);cyl(p,0,-.1,0,.03,.03,.25,M.darkSteel,8);}
   // peg hook + tiny label
   cyl(p,0,.62,-.03,.018,.018,.12,M.brass,8).rotation.x=Math.PI/2;
   box(p,0,-.62,.06,.55,.12,.02,M.white);
  }
  return g;
 }
 function blueprintBoard(parent){
  const g=group(parent,0,0,0);g.name='blueprint-board';
  const x=-2.6,y=3.4,z=-14.45;
  box(g,x,y,z,6.6,4.7,.16,M.ply);box(g,x,y-.2,z+.12,6.2,4.0,.04,M.blueprintPaper);
  for(const [dx,dy,w,h] of [[0,2.42,6.8,.12],[0,-2.42,6.8,.12],[-3.35,0,.12,4.9],[3.35,0,.12,4.9]])box(g,x+dx,y+dy,z+.1,w,h,.14,M.brass);
  const lamp=group(g,x,6.0,z+1.0);strut(lamp,[0,0,0],[0,.6,0],.06,M.darkSteel);box(lamp,0,.7,.3,1.6,.12,.28,M.darkSteel);planeMesh(lamp,1.3,.35,M.lightPanel,[0,.61,.32],[-Math.PI/2,0,0]);
  const paper=planeMesh(g,3.8,2.4,M.paper,[x-1.5,y-1.6,z+.15],[0,0,.08]);paper.castShadow=false;
  for(let i=0;i<5;i++){const p=planeMesh(g,.8,.55,M.paper,[x+1.8+Math.cos(i*2.1)*.9,y-1.9+Math.sin(i*1.7)*.6,z+.2],[0,0,(i-2)*.15]);p.castShadow=false;}
  for(let i=0;i<4;i++){const a=i*.9;const t=tube(g,[[x+2.5,-8.48,z+1.0],[x+2.5+Math.cos(a)*.8,-8.49,z+1.8],[x+2.5+Math.cos(a)*1.8,-8.48,z+2.2]],.02,M.black,12,6);t.castShadow=false;}
  return g;
 }
 function chalkboard(parent){
  const g=group(parent,0,0,0);g.name='chalkboard';
  const x=2.4,y=4.0,z=-14.48;
  box(g,x,y,z,6.2,3.7,.12,M.darkSteel);planeMesh(g,5.9,3.4,M.chalk,[x,y,z+.08],[0,0,0]);
  box(g,x,y-1.82,z+.22,5.9,.08,.18,M.brass);
  for(let i=0;i<5;i++)cyl(g,x-2.2+i*.55,y-1.72,z+.24,.03,.03,.22,M.white,8).rotation.z=Math.PI/2;
  return g;
 }
 function specimenCabinet(parent){
  const g=group(parent,0,0,0);g.name='specimen-cabinet';
  const cx=-9.4,cz=-7.6;
  for(const x of [-3,3])for(const z of [-1.5,1.5])box(g,cx+x,-1.2,cz+z,.14,13.4,.14,M.darkSteel);
  for(let i=0;i<4;i++){const y=-6.8+i*3.4;box(g,cx,y,cz,6.2,.14,3.2,M.steel);box(g,cx,y+.02,cz+1.58,5.9,.03,3.0,M.glassEdge);}
  box(g,cx,6.1,cz,6.4,.16,3.4,M.darkSteel);
  for(const z of [-1.56,1.56])planeMesh(g,6.0,12.4,M.glass,[cx,0.0,cz+z],[0,0,0]);
  for(let i=0;i<4;i++){const y=-5.9+i*3.4;planeMesh(g,5.8,2.6,M.ledCyan,[cx,y+.8,cz-1.35],[0,0,0],.2);}
  const types=[['圆','35',0],['椭圆','35',35],['抛物线','60',60],['双曲线','73',73]];
  for(let i=0;i<4;i++){
   const y=-5.9+i*3.4;const sg=group(g,cx-1.6+(i%2)*3.2,y,cz);
   const base=cyl(sg,0,.12,0,.48,.55,.24,M.brass,32);base.castShadow=true;
   const R=1.45/Math.sqrt(3);
   const uc=cyl(sg,0,.55,0,.001,R,1.45,M.glass,48,true);uc.castShadow=false;
   const lc=cyl(sg,0,-.35,0,R,.001,1.45,M.glass,48,true);lc.castShadow=false;
   const pr=group(sg,0,.55,0);pr.rotation.z=types[i][2]*Math.PI/180;
   const pf=box(pr,0,0,0,2.1,.03,1.7,M.planeGlass);pf.castShadow=false;
   const label=sign(sg,.9,.28,signTex(types[i][0],'e '+['0','0.577','1','1.104'][i],'#f5e6c4','#10202c'),[0,.34,.62],[0,0,0],.95);
   label.castShadow=false;
  }
  sign(g,3.6,.6,signTex('SPECIMEN  CABINET','CIRCLE / ELLIPSE / PARABOLA / HYPERBOLA','#e8f2f6','#10202c'),[cx,6.55,cz+1.75],[0,0,0],.95);
  return g;
 }
 function cart(parent){
  const g=group(parent,0,0,0);g.name='cart';
  const x=-10.4,z=5.8;
  for(const dx of [-1.2,1.2])for(const dz of [-.75,.75]){cyl(g,x+dx,-7.0,z+dz,.08,.08,2.9,M.darkSteel,10);torus(g,x+dx,-8.45,z+dz,.2,.07,M.black,[0,Math.PI/2,0]);}
  for(let i=0;i<3;i++)box(g,x,-6.0-i*1.0,z,2.9,.1,1.9,M.steel);
  box(g,x,-7.0,z,2.9,1.9,.08,M.darkSteel);
  for(let i=0;i<5;i++){const b=box(g,x-1.1+i*.52,-5.35,z,.4,.6,.5,i%2?M.black:M.steel);b.castShadow=true;}
  for(let i=0;i<4;i++){const b=cyl(g,x-1.0+i*.6,-7.0,z-.4,.16,.2,.55,M.glass,20);b.castShadow=false;}
  const scope=group(g,x+.4,-4.9,z);box(scope,0,0,0,1.4,.9,.8,M.black);planeMesh(scope,.8,.5,M.scaleFace,[0,.05,.42],[0,0,0]);cyl(scope,0,-.28,.2,.05,.05,.25,M.steel,8);
  return g;
 }
 function softboxes(parent){
  const g=group(parent,0,0,0);g.name='softboxes';
  const a=group(g,-9.5,9.0,3.0);a.rotation.y=.5;
  box(a,0,0,0,4.2,.12,3.0,M.darkSteel);planeMesh(a,3.9,.14,M.lightPanel,[0,.08,1.45],[0,0,0]);planeMesh(a,3.9,2.7,M.lightPanel,[0,-1.3,.02],[0,0,0]);
  for(const x of [-2.0,2.0])for(const z of [-1.4,1.4])strut(a,[x,0,z],[x*1.3,-3.4,z*1.2],.05,M.darkSteel);
  const b=group(g,8.2,7.4,-5.0);b.rotation.y=-.6;box(b,0,0,0,3.2,.1,2.4,M.darkSteel);planeMesh(b,3.0,2.1,M.warmPanel,[0,-1.05,0],[0,0,0]);for(const x of [-1.6,1.6])strut(b,[x,0,0],[x*1.4,-3.0,0],.045,M.darkSteel);
  return g;
 }
 function glassware(parent){
  const g=group(parent,0,0,0);g.name='glassware';
  const x=-8.6,y=-5.95,z=-7.0;
  for(let i=0;i<6;i++){const l=sphere(g,x+i*.55,y,z,.22,M.glass,[1,.28,1]);l.castShadow=false;torus(g,x+i*.55,y-.08,z,.2,.025,M.brass,[Math.PI/2,0,0]);}
  for(let i=0;i<3;i++){const b=lathe(g,[[0,0],[.22,0],[.24,.5],[.18,.6],[.17,.62]],M.glass,24);b.position.set(x-1.2+i*.7,y,z+.5);b.castShadow=false;}
  for(let i=0;i<3;i++){const p=box(g,x+1.8+i*.5,y+.25,z-.3,.35,.35,.35,M.glass);p.rotation.set(.3*i,.5,.2);p.castShadow=false;}
  return g;
 }
 function floorDetails(parent){
  const g=group(parent,0,0,0);g.name='floor-details';
  const ring=new T.Mesh(new T.RingGeometry(7.6,8.2,96),M.hazardRing);ring.rotation.x=-Math.PI/2;ring.position.y=-8.54;ring.receiveShadow=true;g.add(ring);
  for(let i=0;i<12;i++){const a=i/12*TAU;const b=box(g,Math.cos(a)*9.3,-8.53,Math.sin(a)*9.3,.7,.02,.16,M.white);b.rotation.y=-a;b.castShadow=false;}
  sign(g,2.2,.55,TEX.label,[0,-8.52,9.0],[ -Math.PI/2,0,0],.9);
  for(let i=0;i<3;i++){box(g,-4+i*4,-8.47,7.4,2.6,.1,.5,M.hazard);}
  for(let i=0;i<7;i++){const c=tube(g,[[-3+i*1.8,-8.46,6.2],[-2+i*1.8,-8.45,7.2],[-1+i*1.8,-8.46,8.0]],.04,M.rubber,18,6);c.castShadow=false;}
  const drain=box(g,5.8,-8.5,7.2,1.4,.04,.8,M.mesh);drain.receiveShadow=true;
  for(let i=0;i<24;i++){const a=i/24*TAU;bolt(g,Math.cos(a)*8.4,-8.55,Math.sin(a)*8.4,.7,Math.PI/2,0);}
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
 function angleDial(parent){
  const g=group(parent,-5.4,-2.6,3.4);g.name='angle-dial';
  const body=cyl(g,0,0,0,1.15,1.25,.18,M.darkSteel,48);body.rotation.x=Math.PI/2;
  const bezel=torus(g,0,0,.11,1.18,.05,M.brass);bezel.castShadow=true;
  const face=planeMesh(g,2.2,2.2,M.scaleFace,[0,0,.12],[0,0,0]);
  const cap=planeMesh(g,2.15,2.15,M.glass,[0,0,.16],[0,0,0]);cap.castShadow=false;
  const piv=group(g,0,0,.18);piv.name='angle-needle';const needle=box(piv,0,0,0,1.8,.045,.025,M.red);needle.position.x=.85;needle.castShadow=false;const hub=cyl(piv,0,0,0,.075,.075,.04,M.brass,20);
  const stand=group(g,0,-1.2,0);strut(stand,[0,0,0],[0,-5.5,0],.055,M.darkSteel);box(stand,0,-5.6,0,.65,.1,.65,M.darkSteel);
  const readout=dynamicTex(256,96,(x,w,h)=>{x.fillStyle='#0b1a24';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,210,235,.5)';x.strokeRect(2,2,w-4,h-4);x.fillStyle='#ffd27a';x.font='700 44px "Segoe UI",sans-serif';x.textAlign='center';x.fillText('30.0°',w/2,h/2+16);});
  const read=planeMesh(g,.8,.3,new T.MeshBasicMaterial({map:readout.tex,toneMapped:false}),[0,1.05,.18],[0,0,0]);
  return {group:g,needle:piv,readout,read};
 }
 function heightGauge(parent){
  const g=group(parent,0,0,0);g.name='height-rig';
  const x=-6.35,z=.9;
  cyl(g,x,-.3,z,.09,.11,17,M.steelV,14);
  const face=planeMesh(g,1.0,6.8,M.heightFace,[x+.55,-2.8,z+.12],[0,0,0]);
  const boxBody=box(g,x+.3,-2.8,z+.08,.9,7.0,.12,M.darkSteel);
  const collar=torus(g,x,2,z,.16,.045,M.brass,[Math.PI/2,0,0]);
  const pointer=box(g,x+.9,2,z,.95,.05,.05,M.gold);pointer.castShadow=false;
  const stand=group(g,x,-8.4,z);box(stand,0,0,0,1.1,.14,1.1,M.darkSteel);
  const rails=group(g,0,0,0);for(const xx of [-6.75,6.75]){cyl(rails,xx,-.2,-2.2,.075,.09,18,M.steelV,12);}
  box(rails,0,9.0,-2.2,13.7,.22,.22,M.steelV);
  const screw=cyl(rails,6.2,-.2,-2.2,.055,.055,18,M.brass,10);
  const carriage=group(rails,0,2,-2.2);carriage.name='height-carriage';box(carriage,0,0,0,13.0,.14,.18,M.darkSteel);cyl(carriage,6.2,0,0,.15,.15,.22,M.brass,16);torus(carriage,0,0,.03,.18,.04,M.steel,[0,0,0]);
  for(const xx of [-5.4,5.4]){box(carriage,xx,0,.1,.28,.18,.28,M.brass);cyl(carriage,xx,0,.28,.06,.06,.3,M.steel,8).rotation.x=Math.PI/2;}
  const readout=dynamicTex(256,96,(x,w,h)=>{x.fillStyle='#0b1a24';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,210,235,.5)';x.strokeRect(2,2,w-4,h-4);x.fillStyle='#ffd27a';x.font='700 42px "Segoe UI",sans-serif';x.textAlign='center';x.fillText('h = 2.0',w/2,h/2+15);});
  const read=planeMesh(g,.95,.36,new T.MeshBasicMaterial({map:readout.tex,toneMapped:false}),[x,4.7,z+.2],[0,0,0]);
  return {group:g,collar,pointer,carriage,readout,read,screw};
 }
 function eScale(parent){
 const g=group(parent,-5.2,1.5,5.2);g.name='e-scale';
 const body=box(g,0,0,0,7.6,2.4,.24,M.darkSteel);
 const face=planeMesh(g,7.2,1.8,M.eFace,[0,0,.15],[0,0,0]);
 const topBar=box(g,0,1.28,.05,7.7,.1,.12,M.brass);const botBar=box(g,0,-1.28,.05,7.7,.1,.12,M.brass);
 const cursor=group(g,0,0,.26);cursor.name='e-cursor';const line=box(cursor,0,0,0,.055,2.15,.055,M.brass);const tip=cyl(cursor,0,1.1,0,.09,.09,.1,M.cyan,10);tip.rotation.z=Math.PI/2;
 const stand=group(g,0,0,0);for(const x of [-3.2,3.2]){cyl(stand,x,-5.6,0,.09,.12,9.0,M.steelV,12);box(stand,x,-9.95,0,.55,.14,.75,M.darkSteel);}
 const num=dynamicTex(256,96,(x,w,h)=>{x.fillStyle='#0b1a24';x.fillRect(0,0,w,h);x.strokeStyle='rgba(120,210,235,.5)';x.strokeRect(2,2,w-4,h-4);x.fillStyle='#7ce7ff';x.font='700 38px "Segoe UI",sans-serif';x.textAlign='center';x.fillText('e = 0.577',w/2,h/2+13);});
 const read=planeMesh(g,1.45,.52,new T.MeshBasicMaterial({map:num.tex,toneMapped:false}),[0,1.95,.25],[0,0,0]);
 return {group:g,cursor,readout:num,read};
}
function equationScreen(parent){
  const g=group(parent,-4.9,0,5.4);g.name='equation-screen';
  const stand=group(g,0,0,0);cyl(stand,0,-8.45,0,.55,.7,.18,M.darkSteel,32);cyl(stand,0,-3.95,0,.1,.13,9.0,M.steelV,12);box(stand,0,.5,0,.34,.16,.34,M.darkSteel);
  const frame=group(g,0,2.0,.2);box(frame,0,0,0,4.8,2.9,.22,M.screenFrame);box(frame,0,1.5,.02,4.9,.12,.3,M.brass);box(frame,0,-1.5,.02,4.9,.12,.3,M.brass);
  const dyn=dynamicTex(1024,560,(x,w,h)=>{x.fillStyle='#06131c';x.fillRect(0,0,w,h);x.fillStyle='rgba(80,190,220,.08)';for(let i=0;i<h;i+=4)x.fillRect(0,i,w,1);x.strokeStyle='rgba(120,220,245,.35)';x.strokeRect(14,14,w-28,h-28);x.fillStyle='#7ce7ff';x.font='700 30px "Segoe UI",sans-serif';x.fillText('CONIC  SCOPE  /  LIVE',54,66);x.fillStyle='#ffd27a';x.font='700 64px "Cambria",serif';x.fillText('椭圆',54,150);x.fillStyle='#d9edf4';x.font='30px "Segoe UI",sans-serif';x.fillText('α = 30.0°    h = 2.0    e = 0.577',54,205);x.fillStyle='#9fe8f7';x.font='34px "Cambria",serif';x.fillText('(0.889)x² + z² − 0.770x − 1.333 = 0',54,275);x.fillStyle='rgba(220,240,248,.7)';x.font='24px "Segoe UI",sans-serif';x.fillText('A>0 → 椭圆；A=0 → 抛物线；A<0 → 双曲线',54,340);x.fillStyle='rgba(255,205,122,.9)';x.font='22px "Segoe UI",sans-serif';x.fillText('REAL CONIC  /  FINITE MODEL BOUNDARY',54,430);x.fillStyle='rgba(120,220,245,.25)';for(let i=0;i<20;i++){const bh=20+Math.random()*40;x.fillRect(54+i*40,480-bh,26,bh);}});
  const screen=planeMesh(frame,4.45,2.55,new T.MeshBasicMaterial({map:dyn.tex,toneMapped:false}),[0,0,.125],[0,0,0]);
  const cable=tube(g,[[0,-6.2,0],[.6,-8.0,0],[1.4,-8.4,.2],[2.4,-8.45,.4]],.035,M.rubber,20,6);cable.castShadow=false;
  return {group:g,screen,readout:dyn};
 }
 function typePlaque(parent){
  const g=group(parent,2.5,-7.6,5.6);g.name='type-plaque';
  const base=box(g,0,-.35,0,2.7,.16,1.5,M.darkSteel);base.castShadow=true;
  const stand=strut(g,[0,-.28,0],[0,.05,0],.07,M.brass);
  const dyn=dynamicTex(512,256,(x,w,h)=>{x.fillStyle='#0b1a24';x.fillRect(0,0,w,h);x.strokeStyle='rgba(190,150,80,.7)';x.lineWidth=4;x.strokeRect(8,8,w-16,h-16);x.fillStyle='#ffd27a';x.font='700 62px "Microsoft YaHei",sans-serif';x.textAlign='center';x.fillText('椭圆',w/2,105);x.fillStyle='rgba(220,238,245,.85)';x.font='28px "Segoe UI",sans-serif';x.fillText('e = 0.577   ·   α = 30.0°   ·   h = 2.0',w/2,165);x.fillStyle='rgba(120,220,245,.7)';x.font='20px "Segoe UI",sans-serif';x.fillText('REAL-TIME  ANALYTIC  INTERSECTION',w/2,210);});
  const plate=box(g,0,.1,0,2.4,.06,1.25,M.darkSteel);
  const face=planeMesh(g,2.25,1.1,new T.MeshBasicMaterial({map:dyn.tex,toneMapped:false}),[0,.145,.02],[0,0,0]);
  return {group:g,readout:dyn,face};
 }
 function planeAssembly(parent){
 const g=group(parent,0,2,0);g.name='cutting-plane';
 const sheetGeo=new T.PlaneGeometry(11,9,24,20);sheetGeo.rotateX(-Math.PI/2);
 const sheet=new T.Mesh(sheetGeo,M.planeGlass);sheet.name='cutting-plane-sheet';sheet.renderOrder=4;sheet.castShadow=false;sheet.receiveShadow=false;g.add(sheet);
 const chrome=group(g);chrome.name='cutting-plane-chrome';
 const frameMat=M.brass;
 for(const z of [-4.5,4.5])box(chrome,0,.025,z,11.15,.09,.1,frameMat);
 for(const x of [-5.5,5.5])box(chrome,x,.025,0,.1,.09,9.1,frameMat);
 for(const [x,z] of [[-5.5,-4.5],[5.5,-4.5],[-5.5,4.5],[5.5,4.5]]){box(chrome,x,.1,z,.4,.16,.4,M.darkSteel);bolt(chrome,x,.22,z,.8,0,0);}
 const blade=box(chrome,0,.075,4.53,11.05,.05,.09,M.bladeDark);blade.castShadow=true;
 const edge=box(chrome,0,.115,4.575,11.05,.018,.026,M.bladeGlow);edge.castShadow=false;
 const edge2=box(chrome,0,.075,4.62,11.05,.03,.015,M.cyanLine);edge2.castShadow=false;
 const emitter=group(chrome,-5.62,.09,4.53);cyl(emitter,0,0,0,.1,.12,.32,M.brass,16).rotation.z=Math.PI/2;cyl(emitter,.18,0,0,.075,.075,.04,M.cyan,16).rotation.z=Math.PI/2;const el=new T.PointLight(0x7fe9ff,.7,4,2);el.position.set(-5.3,.1,4.53);chrome.add(el);
 return {group:g,chrome,sheet,blade,edge,edge2};
}
function buildStatic(){
  const lab=group(root,0,0,0);lab.name='lab-environment';
  room(lab);turntable(lab);gantry(lab);softboxes(lab);toolboard(lab);blueprintBoard(lab);chalkboard(lab);specimenCabinet(lab);cart(lab);glassware(lab);floorDetails(lab);dust(lab);
  return {lab};
 }
 return {T,root,scene,M,TEX,geo,materials,rnd,cached,mat,tex,dynamicTex,signTex,group,mesh,box,cyl,sphere,torus,lathe,tube,line,lineLoop,planeMesh,sign,strut,bolt,heroCone,turntable,gantry,room,toolboard,blueprintBoard,chalkboard,specimenCabinet,cart,softboxes,glassware,floorDetails,dust,angleDial,heightGauge,eScale,equationScreen,typePlaque,planeAssembly,buildStatic};
}
window.createLabEnvironment=function(T,renderer){
 if(typeof document==='undefined')return null;
 const size=128,faces=[];
 for(let f=0;f<6;f++){
  const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');const img=x.createImageData(size,size);
  for(let py=0;py<size;py++)for(let px=0;px<size;px++){
   const u=(px+.5)/size*2-1,v=-((py+.5)/size*2-1);let r,g,b;
   if(py<size*.55){const t=1-py/(size*.55);r=10+t*20;g=15+t*26;b=20+t*32;}else{const t=(py-size*.55)/(size*.45);r=6+t*10;g=8+t*12;b=10+t*14;}
   if(f===4&&px>size*.55&&px<size*.85&&py>size*.2&&py<size*.5){r=220;g=196;b=150;}
   if(f===0&&px>size*.1&&px<size*.35&&py>size*.3&&py<size*.6){r+=70;g+=110;b+=140;}
   const i=(py*size+px)*4;img.data[i]=Math.min(255,r);img.data[i+1]=Math.min(255,g);img.data[i+2]=Math.min(255,b);img.data[i+3]=255;
  }
  x.putImageData(img,0,0);faces.push(c);
 }
 const env=new T.CubeTexture(faces);env.needsUpdate=true;const pm=new T.PMREMGenerator(renderer);const target=pm.fromCubemap(env);pm.dispose();env.dispose();return target;
};
return{create};
})();
