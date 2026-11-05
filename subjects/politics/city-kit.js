/* City kit: procedural civic textures, crates, facades, street props for the reproduction city. */
window.CityKit=(function(){
'use strict';
function create(T,root,scene){
 const hasCanvas=typeof document!=='undefined'&&typeof document.createElement==='function';
 const geo=new Map(),matCache=new Map();let seed=20261031;
 const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

 function tex(size,draw,rx,ry){
  if(!hasCanvas)return null;
  const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d');draw(x,size,size);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
  if(rx){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry===undefined?rx:ry);}
  return t;
 }
 function rectTex(w,h,draw){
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
 function cached(key,fn){if(!geo.has(key))geo.set(key,fn());return geo.get(key);}
 function mat(key,fn){if(!matCache.has(key))matCache.set(key,fn());return matCache.get(key);}
 function std(key,map,color,rough,metal,extra){
  return mat(key,()=>new T.MeshStandardMaterial(Object.assign({map:map||null,color,roughness:rough===undefined?.8:rough,metalness:metal===undefined?.02:metal},extra||{})));
 }

 const TEX={};
 if(hasCanvas){
  TEX.asphalt=tex(512,(x,s)=>{
   x.fillStyle='#4d4b45';x.fillRect(0,0,s,s);
   for(let i=0;i<12000;i++){const v=45+Math.random()*70|0;x.fillStyle='rgba('+v+','+(v-2)+','+(v-5)+','+(.05+Math.random()*.12)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*2.5,1+Math.random()*2.5);}
   for(let i=0;i<18;i++){x.strokeStyle='rgba(22,21,18,'+(.04+Math.random()*.08)+')';x.lineWidth=.6+Math.random()*1.6;x.beginPath();let px=Math.random()*s,py=Math.random()*s;x.moveTo(px,py);for(let j=0;j<6;j++){px+=(Math.random()-.5)*70;py+=(Math.random()-.5)*18;x.lineTo(px,py);}x.stroke();}
   x.strokeStyle='rgba(210,205,190,.05)';x.lineWidth=1;for(let i=0;i<12;i++){x.beginPath();x.moveTo(0,Math.random()*s);x.lineTo(s,Math.random()*s);x.stroke();}
  },10,10);
  TEX.sidewalk=tex(512,(x,s)=>{
   x.fillStyle='#9c9280';x.fillRect(0,0,s,s);
   const n=4,step=s/n;
   for(let i=0;i<2400;i++){x.fillStyle='rgba('+(120+Math.random()*80|0)+','+(112+Math.random()*70|0)+','+(96+Math.random()*60|0)+','+(.02+Math.random()*.07)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*4,1+Math.random()*4);}
   x.strokeStyle='rgba(72,67,56,.35)';x.lineWidth=3;
   for(let i=0;i<=n;i++){x.beginPath();x.moveTo(i*step,0);x.lineTo(i*step,s);x.stroke();x.beginPath();x.moveTo(0,i*step);x.lineTo(s,i*step);x.stroke();}
   x.strokeStyle='rgba(255,248,228,.12)';x.lineWidth=1;
   for(let i=0;i<=n;i++){x.beginPath();x.moveTo(i*step+2,0);x.lineTo(i*step+2,s);x.stroke();}
  },7,7);
  TEX.plaza=tex(1024,(x,s)=>{
   x.fillStyle='#b39c7b';x.fillRect(0,0,s,s);
   const cx=s/2,cy=s/2;
   for(let ring=1;ring<=9;ring++){
    const r=ring*s*.052;
    x.strokeStyle=ring%3===0?'rgba(96,78,55,.55)':'rgba(96,78,55,.25)';x.lineWidth=ring%3===0?5:2;x.beginPath();x.arc(cx,cy,r,0,Math.PI*2);x.stroke();
   }
   for(let i=0;i<72;i++){const a=i/72*Math.PI*2;x.strokeStyle='rgba(96,78,55,.18)';x.lineWidth=1.4;x.beginPath();x.moveTo(cx+Math.cos(a)*s*.08,cy+Math.sin(a)*s*.08);x.lineTo(cx+Math.cos(a)*s*.47,cy+Math.sin(a)*s*.47);x.stroke();}
   for(let i=0;i<2600;i++){x.fillStyle='rgba('+(130+Math.random()*70|0)+','+(112+Math.random()*60|0)+','+(86+Math.random()*50|0)+','+(.02+Math.random()*.06)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*3,1+Math.random()*3);}
   x.strokeStyle='rgba(120,98,68,.4)';x.lineWidth=8;x.beginPath();x.arc(cx,cy,s*.47,0,Math.PI*2);x.stroke();
  });
  TEX.concrete=tex(512,(x,s)=>{
   x.fillStyle='#a9a293';x.fillRect(0,0,s,s);
   for(let i=0;i<5000;i++){const v=130+Math.random()*80|0;x.fillStyle='rgba('+v+','+(v-3)+','+(v-12)+','+(.02+Math.random()*.06)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*3,1+Math.random()*3);}
   for(let i=0;i<8;i++){x.strokeStyle='rgba(70,65,55,.12)';x.beginPath();x.moveTo(0,i*s/8);x.lineTo(s,i*s/8);x.stroke();}
   for(let i=0;i<30;i++){x.strokeStyle='rgba(60,55,48,'+(.03+Math.random()*.05)+')';x.beginPath();let px=Math.random()*s,py=Math.random()*s;x.moveTo(px,py);x.lineTo(px+(Math.random()-.5)*80,py+(Math.random()-.5)*40);x.stroke();}
  },4,4);
  TEX.brick=tex(512,(x,s)=>{
   x.fillStyle='#d4c2a7';x.fillRect(0,0,s,s);
   const bw=64,bh=26,gap=4;
   for(let row=0;row*bh<s+bh;row++){
    const off=row%2?bw/2:0;
    for(let col=-1;col*bw<s+bw;col++){
     const px=col*bw+off,py=row*bh;const v=Math.random();
     x.fillStyle='rgb('+(125+v*45|0)+','+(65+v*28|0)+','+(48+v*20|0)+')';x.fillRect(px+gap/2,py+gap/2,bw-gap,bh-gap);
     x.fillStyle='rgba(255,235,210,'+(.02+Math.random()*.06)+')';x.fillRect(px+gap/2,py+gap/2,bw-gap,3);
    }
   }
   for(let i=0;i<1200;i++){x.fillStyle='rgba(40,25,18,'+(.02+Math.random()*.05)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*3,1+Math.random()*3);}
  },3,2);
  TEX.corrugated=tex(512,(x,s)=>{
   x.fillStyle='#aeb8ae';x.fillRect(0,0,s,s);
   for(let px=0;px<s;px+=18){const g=x.createLinearGradient(px,0,px+18,0);g.addColorStop(0,'rgba(60,70,66,.28)');g.addColorStop(.45,'rgba(240,245,238,.24)');g.addColorStop(.7,'rgba(140,150,140,.1)');g.addColorStop(1,'rgba(50,60,56,.3)');x.fillStyle=g;x.fillRect(px,0,18,s);}
   for(let i=0;i<70;i++){x.strokeStyle='rgba(120,76,46,'+(.03+Math.random()*.12)+')';x.lineWidth=.6+Math.random()*2;x.beginPath();const px=Math.random()*s,py=Math.random()*s*.5;x.moveTo(px,py);x.lineTo(px+(Math.random()-.5)*8,py+30+Math.random()*160);x.stroke();}
  },3,2);
  TEX.creamPanel=tex(512,(x,s)=>{
   x.fillStyle='#d8c9aa';x.fillRect(0,0,s,s);
   for(let i=0;i<2400;i++){x.fillStyle='rgba('+(150+Math.random()*70|0)+','+(138+Math.random()*60|0)+','+(108+Math.random()*50|0)+','+(.02+Math.random()*.05)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*3,1+Math.random()*3);}
   x.strokeStyle='rgba(90,80,62,.2)';x.lineWidth=2;for(let i=1;i<5;i++){x.beginPath();x.moveTo(0,i*s/5);x.lineTo(s,i*s/5);x.stroke();}
   for(let i=0;i<40;i++){x.strokeStyle='rgba(70,60,45,'+(.02+Math.random()*.04)+')';x.beginPath();let px=Math.random()*s,py=Math.random()*s;x.moveTo(px,py);x.lineTo(px+Math.random()*40,py+Math.random()*6);x.stroke();}
  },3,2);
  TEX.tealPanel=tex(512,(x,s)=>{
   x.fillStyle='#5b7f7b';x.fillRect(0,0,s,s);
   for(let i=0;i<2200;i++){x.fillStyle='rgba('+(60+Math.random()*70|0)+','+(100+Math.random()*60|0)+','+(95+Math.random()*60|0)+','+(.02+Math.random()*.05)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*3,1+Math.random()*3);}
   x.strokeStyle='rgba(24,55,52,.28)';x.lineWidth=2;for(let i=1;i<6;i++){x.beginPath();x.moveTo(i*s/6,0);x.lineTo(i*s/6,s);x.stroke();}
   x.strokeStyle='rgba(220,235,225,.08)';for(let i=1;i<6;i++){x.beginPath();x.moveTo(i*s/6+2,0);x.lineTo(i*s/6+2,s);x.stroke();}
  },3,2);
  TEX.roof=tex(512,(x,s)=>{
   x.fillStyle='#737a73';x.fillRect(0,0,s,s);
   for(let px=0;px<s;px+=26){x.fillStyle='rgba(210,215,205,.16)';x.fillRect(px,0,3,s);x.fillStyle='rgba(30,34,32,.18)';x.fillRect(px+3,0,4,s);}
   for(let i=0;i<900;i++){x.fillStyle='rgba(30,34,32,'+(.02+Math.random()*.05)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*4,1+Math.random()*4);}
  },4,3);
  TEX.wood=tex(512,(x,s)=>{
   x.fillStyle='#8a6846';x.fillRect(0,0,s,s);
   for(let i=0;i<220;i++){const y=Math.random()*s;x.strokeStyle='rgba('+(55+Math.random()*40|0)+','+(36+Math.random()*30|0)+','+(20+Math.random()*18|0)+','+(.08+Math.random()*.2)+')';x.lineWidth=.6+Math.random()*2.2;x.beginPath();x.moveTo(0,y);x.lineTo(s,y+(Math.random()-.5)*4);x.stroke();}
   for(let i=0;i<12;i++){x.strokeStyle='rgba(45,30,18,.5)';x.lineWidth=3;x.beginPath();x.moveTo(0,i*s/12);x.lineTo(s,i*s/12);x.stroke();}
  },3,1);
  TEX.pallet=tex(512,(x,s)=>{
   x.fillStyle='#b09065';x.fillRect(0,0,s,s);
   for(let i=0;i<180;i++){const y=Math.random()*s;x.strokeStyle='rgba('+(80+Math.random()*50|0)+','+(58+Math.random()*35|0)+','+(35+Math.random()*25|0)+','+(.06+Math.random()*.16)+')';x.lineWidth=.6+Math.random()*1.6;x.beginPath();x.moveTo(0,y);x.lineTo(s,y+(Math.random()-.5)*3);x.stroke();}
   for(let i=0;i<5;i++){x.fillStyle='rgba(60,40,22,.35)';x.fillRect(0,i*s/5,s,4);x.fillStyle='rgba(255,235,200,.14)';x.fillRect(0,i*s/5+4,s,3);}
   x.fillStyle='rgba(40,28,16,.5)';for(let i=0;i<4;i++){x.beginPath();x.arc(80+i*115,120,6,0,7);x.fill();x.beginPath();x.arc(80+i*115,392,6,0,7);x.fill();}
  },2,1);
  const crateBase=(label,accent,code)=>tex(512,(x,s)=>{
   x.fillStyle='#c8a97b';x.fillRect(0,0,s,s);
   for(let i=0;i<2000;i++){x.fillStyle='rgba('+(150+Math.random()*60|0)+','+(120+Math.random()*45|0)+','+(80+Math.random()*35|0)+','+(.03+Math.random()*.08)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*3,1+Math.random()*3);}
   x.fillStyle='rgba(90,64,36,.28)';x.fillRect(0,0,s,18);x.fillRect(0,s-18,s,18);
   x.fillStyle='rgba(236,224,198,.9)';x.fillRect(74,74,s-148,s-148);
   x.strokeStyle='rgba(90,64,36,.55)';x.lineWidth=4;x.strokeRect(74,74,s-148,s-148);
   x.textAlign='center';
   x.fillStyle='#2f3b36';x.font='800 128px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';x.fillText(label,s/2,236);
   x.fillStyle=accent;x.font='700 40px "Microsoft YaHei",sans-serif';x.fillText('城西生产厂 · 出厂',s/2,300);
   x.fillStyle='#9a4a31';x.font='700 30px "Segoe UI",sans-serif';x.fillText(code,s/2,352);
   x.fillStyle='rgba(120,85,45,.55)';x.fillRect(s/2-140,380,280,10);
  },1,1);
  TEX.crateHome=crateBase('家电','#3f6e6a','J-01');
  TEX.crateGrain=crateBase('粮油','#a3652b','L-02');
  TEX.crateDaily=crateBase('日化','#3d6d8a','R-03');
  TEX.crateFresh=crateBase('鲜蔬','#4f7b43','S-04');
  TEX.awningRed=tex(512,(x,s)=>{
   for(let i=0;i<8;i++){x.fillStyle=i%2?'#b64933':'#f0dfbf';x.fillRect(0,i*s/8,s,s/8);x.fillStyle='rgba(60,30,20,'+(i%2?.06:.02)+')';x.fillRect(0,i*s/8,s,s/8);}
   for(let i=0;i<10;i++){x.strokeStyle='rgba(80,50,30,.06)';x.lineWidth=2;x.beginPath();x.moveTo(i*s/10,0);x.lineTo(i*s/10,s);x.stroke();}
  },2,1);
  TEX.awningTeal=tex(512,(x,s)=>{
   for(let i=0;i<8;i++){x.fillStyle=i%2?'#3f7d75':'#f1e5c8';x.fillRect(0,i*s/8,s,s/8);}
   for(let i=0;i<10;i++){x.strokeStyle='rgba(20,50,45,.06)';x.lineWidth=2;x.beginPath();x.moveTo(i*s/10,0);x.lineTo(i*s/10,s);x.stroke();}
  },2,1);
  TEX.awningGold=tex(512,(x,s)=>{
   for(let i=0;i<8;i++){x.fillStyle=i%2?'#c6913f':'#f2e6c9';x.fillRect(0,i*s/8,s,s/8);}
  },2,1);
  TEX.grass=tex(512,(x,s)=>{
   x.fillStyle='#5e7148';x.fillRect(0,0,s,s);
   for(let i=0;i<9000;i++){x.fillStyle='rgba('+(60+Math.random()*70|0)+','+(90+Math.random()*70|0)+','+(45+Math.random()*40|0)+','+(.08+Math.random()*.18)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*2,1+Math.random()*3);}
  },8,8);
  TEX.soil=tex(512,(x,s)=>{
   x.fillStyle='#74604a';x.fillRect(0,0,s,s);
   for(let i=0;i<5000;i++){x.fillStyle='rgba('+(80+Math.random()*60|0)+','+(62+Math.random()*45|0)+','+(44+Math.random()*30|0)+','+(.06+Math.random()*.12)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*4,1+Math.random()*4);}
  },6,6);
  TEX.bark=tex(256,(x,s)=>{
   x.fillStyle='#5a4331';x.fillRect(0,0,s,s);
   for(let i=0;i<80;i++){const px=Math.random()*s;x.strokeStyle='rgba('+(40+Math.random()*40|0)+','+(28+Math.random()*28|0)+','+(18+Math.random()*18|0)+','+(.2+Math.random()*.3)+')';x.lineWidth=1+Math.random()*3;x.beginPath();x.moveTo(px,0);x.lineTo(px+(Math.random()-.5)*10,s);x.stroke();}
  },1,2);
  TEX.foliage=tex(256,(x,s)=>{
   x.fillStyle='#4e6a3c';x.fillRect(0,0,s,s);
   for(let i=0;i<2600;i++){const g=Math.random();x.fillStyle='rgba('+(50+g*70|0)+','+(80+g*75|0)+','+(40+g*40|0)+','+(.2+Math.random()*.4)+')';const r=1+Math.random()*5;x.beginPath();x.arc(Math.random()*s,Math.random()*s,r,0,7);x.fill();}
  },2,2);
  TEX.foliageLight=tex(256,(x,s)=>{
   x.fillStyle='#617d45';x.fillRect(0,0,s,s);
   for(let i=0;i<2400;i++){const g=Math.random();x.fillStyle='rgba('+(80+g*80|0)+','+(105+g*70|0)+','+(50+g*40|0)+','+(.2+Math.random()*.4)+')';x.beginPath();x.arc(Math.random()*s,Math.random()*s,1+Math.random()*4,0,7);x.fill();}
   x.fillStyle='rgba(220,200,120,.08)';x.fillRect(0,0,s,s*.3);
  },2,2);
  TEX.glassSmudge=tex(512,(x,s)=>{
   x.fillStyle='#c8dde0';x.fillRect(0,0,s,s);
   for(let i=0;i<120;i++){const cx=Math.random()*s,cy=Math.random()*s,r=8+Math.random()*60;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,255,255,'+(.02+Math.random()*.07)+')');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();}
   for(let i=0;i<30;i++){x.strokeStyle='rgba(255,255,255,'+(.02+Math.random()*.04)+')';x.lineWidth=1+Math.random()*2;x.beginPath();x.moveTo(Math.random()*s,Math.random()*s);x.lineTo(Math.random()*s,Math.random()*s);x.stroke();}
  });
  TEX.water=tex(512,(x,s)=>{
   x.fillStyle='#698c86';x.fillRect(0,0,s,s);
   for(let i=0;i<70;i++){x.strokeStyle='rgba('+(180+Math.random()*60|0)+','+(210+Math.random()*40|0)+','+(200+Math.random()*40|0)+','+(.04+Math.random()*.12)+')';x.lineWidth=1+Math.random()*2;x.beginPath();x.ellipse(Math.random()*s,Math.random()*s,20+Math.random()*60,3+Math.random()*10,Math.random(),0,7);x.stroke();}
  },3,3);
  TEX.cloud=rectTex(512,256,(x,w,h)=>{
   x.clearRect(0,0,w,h);
   for(let i=0;i<34;i++){const cx=w*(.15+Math.random()*.7),cy=h*(.35+Math.random()*.3),r=20+Math.random()*55;const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,'rgba(255,246,228,'+(.10+Math.random()*.14)+')');g.addColorStop(.7,'rgba(255,240,218,'+(.04+Math.random()*.06)+')');g.addColorStop(1,'rgba(255,240,218,0)');x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,7);x.fill();}
  });
  TEX.sunGlow=rectTex(256,256,(x,w,h)=>{
   x.clearRect(0,0,w,h);const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
   g.addColorStop(0,'rgba(255,238,196,.95)');g.addColorStop(.18,'rgba(255,212,140,.62)');g.addColorStop(.5,'rgba(255,190,120,.15)');g.addColorStop(1,'rgba(255,180,110,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
  });
  TEX.smoke=rectTex(256,256,(x,w,h)=>{
   x.clearRect(0,0,w,h);const g=x.createRadialGradient(w/2,h/2,4,w/2,h/2,w/2);
   g.addColorStop(0,'rgba(214,208,194,.5)');g.addColorStop(.5,'rgba(200,194,180,.22)');g.addColorStop(1,'rgba(200,194,180,0)');x.fillStyle=g;x.fillRect(0,0,w,h);
  });
  TEX.dash=rectTex(256,64,(x,w,h)=>{
   x.clearRect(0,0,w,h);x.fillStyle='rgba(236,226,196,.9)';x.fillRect(0,0,w*.55,h);
  });
  TEX.yellowLine=rectTex(256,32,(x,w,h)=>{x.clearRect(0,0,w,h);x.fillStyle='rgba(214,178,86,.85)';x.fillRect(0,0,w,h*.45);});
  TEX.zebra=rectTex(512,256,(x,w,h)=>{
   x.clearRect(0,0,w,h);x.fillStyle='rgba(238,229,204,.92)';for(let i=0;i<8;i++)x.fillRect(i*w/8+w*.06,0,w*.055,h);
  });
  TEX.arrowRoad=rectTex(256,256,(x,w,h)=>{
   x.clearRect(0,0,w,h);x.fillStyle='rgba(238,228,202,.9)';x.beginPath();x.moveTo(w*.5,h*.12);x.lineTo(w*.82,h*.52);x.lineTo(w*.62,h*.52);x.lineTo(w*.62,h*.86);x.lineTo(w*.38,h*.86);x.lineTo(w*.38,h*.52);x.lineTo(w*.18,h*.52);x.closePath();x.fill();
  });
  TEX.queueStripe=rectTex(512,256,(x,w,h)=>{
   x.clearRect(0,0,w,h);x.strokeStyle='rgba(228,203,150,.85)';x.lineWidth=10;for(let i=0;i<5;i++){x.beginPath();x.moveTo(30,i*h/5+12);x.lineTo(w-30,i*h/5+12);x.stroke();}
  });
  TEX.lantern=tex(256,(x,s)=>{
   x.fillStyle='#a93828';x.fillRect(0,0,s,s);
   for(let i=0;i<700;i++){x.fillStyle='rgba('+(190+Math.random()*60|0)+','+(60+Math.random()*40|0)+','+(35+Math.random()*25|0)+','+(.05+Math.random()*.12)+')';x.fillRect(Math.random()*s,Math.random()*s,2+Math.random()*5,2+Math.random()*5);}
   x.fillStyle='rgba(255,196,96,.5)';x.fillRect(s*.3,0,s*.08,s);x.fillRect(s*.62,0,s*.08,s);
  });
  TEX.litWindow=tex(256,(x,s)=>{
   const g=x.createLinearGradient(0,0,0,s);g.addColorStop(0,'#ffdca4');g.addColorStop(1,'#e8a35d');x.fillStyle=g;x.fillRect(0,0,s,s);
   x.strokeStyle='rgba(90,60,30,.35)';x.lineWidth=10;x.strokeRect(5,5,s-10,s-10);x.beginPath();x.moveTo(s/2,0);x.lineTo(s/2,s);x.stroke();
  });
  TEX.darkWindow=tex(256,(x,s)=>{
   const g=x.createLinearGradient(0,0,s,s);g.addColorStop(0,'#4f6f7a');g.addColorStop(1,'#223a45');x.fillStyle=g;x.fillRect(0,0,s,s);
   x.strokeStyle='rgba(20,30,35,.5)';x.lineWidth=9;x.strokeRect(4,4,s-8,s-8);x.beginPath();x.moveTo(s/2,0);x.lineTo(s/2,s);x.stroke();
   x.fillStyle='rgba(255,235,200,.12)';x.beginPath();x.moveTo(0,0);x.lineTo(s*.6,0);x.lineTo(0,s*.5);x.fill();
  });
  // facade variants
  function facadeResidential(variant){
   return tex(1024,(x,s)=>{
    const base=variant===0?'#c8b99f':variant===1?'#bca98f':'#d0c0a6';
    x.fillStyle=base;x.fillRect(0,0,s,s);
    for(let i=0;i<3200;i++){x.fillStyle='rgba('+(120+Math.random()*80|0)+','+(105+Math.random()*70|0)+','+(82+Math.random()*55|0)+','+(.02+Math.random()*.06)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*4,1+Math.random()*4);}
    const cols=6,floors=8,mx=52,my=42,cw=(s-mx*2)/cols,fh=(s-my*2)/floors;
    for(let f=0;f<floors;f++)for(let c=0;c<cols;c++){
     const px=mx+c*cw+cw*.18,py=my+f*fh+fh*.16,ww=cw*.64,wh=fh*.52;
     const lit=Math.random()<(variant===1?.24:.17);
     x.fillStyle='rgba(60,52,42,.6)';x.fillRect(px-5,py-5,ww+10,wh+10);
     if(lit){const g=x.createLinearGradient(px,py,px,py+wh);g.addColorStop(0,'#ffd79a');g.addColorStop(1,'#d98b4e');x.fillStyle=g;}else{const g=x.createLinearGradient(px,py,px+ww,py+wh);g.addColorStop(0,'#6b838a');g.addColorStop(1,'#2d4651');x.fillStyle=g;}
     x.fillRect(px,py,ww,wh);
     x.strokeStyle='rgba(40,38,32,.62)';x.lineWidth=3;x.beginPath();x.moveTo(px+ww/2,py);x.lineTo(px+ww/2,py+wh);x.stroke();
     if(lit&&Math.random()<.6){x.fillStyle='rgba(90,40,25,.35)';x.fillRect(px+ww*.1,py+wh*.55,ww*.32,wh*.32);}
     if(f%2===0){x.fillStyle='rgba(240,228,203,.65)';x.fillRect(px-10,py+wh+3,ww+20,7);x.strokeStyle='rgba(150,130,100,.4)';x.lineWidth=2;x.strokeRect(px-10,py+wh+3,ww+20,7);}
     if(Math.random()<.35){x.fillStyle='rgba(214,212,200,.8)';x.fillRect(px+ww*.7,py+wh+8,ww*.24,wh*.2);x.strokeStyle='rgba(80,80,70,.4)';x.strokeRect(px+ww*.7,py+wh+8,ww*.24,wh*.2);}
    }
    for(let i=0;i<50;i++){x.strokeStyle='rgba(70,60,45,'+(.015+Math.random()*.04)+')';x.lineWidth=1+Math.random()*3;x.beginPath();const px=Math.random()*s;x.moveTo(px,0);x.lineTo(px+(Math.random()-.5)*20,s);x.stroke();}
    x.fillStyle='rgba(45,48,42,.5)';x.fillRect(0,s-26,s,26);
   },1,1);
  }
  TEX.facade0=facadeResidential(0);TEX.facade1=facadeResidential(1);TEX.facade2=facadeResidential(2);
  function facadeCommercial(variant){
   return tex(1024,(x,s)=>{
    const base=variant===0?'#ad9c82':variant===1?'#998a74':'#b3a489';
    x.fillStyle=base;x.fillRect(0,0,s,s);
    for(let i=0;i<2200;i++){x.fillStyle='rgba('+(90+Math.random()*80|0)+','+(80+Math.random()*70|0)+','+(60+Math.random()*50|0)+','+(.02+Math.random()*.05)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*4,1+Math.random()*4);}
    const floors=5,cols=5,mx=48,my=40,cw=(s-mx*2)/cols,fh=(s-my*2)/floors;
    for(let f=0;f<floors-1;f++)for(let c=0;c<cols;c++){
     const px=mx+c*cw+cw*.16,py=my+f*fh+fh*.18,ww=cw*.68,wh=fh*.5;
     x.fillStyle='rgba(55,48,38,.55)';x.fillRect(px-4,py-4,ww+8,wh+8);
     const g=x.createLinearGradient(px,py,px+ww,py+wh);g.addColorStop(0,'#6f878d');g.addColorStop(1,'#263f49');x.fillStyle=g;x.fillRect(px,py,ww,wh);
     x.strokeStyle='rgba(35,32,26,.6)';x.lineWidth=2;x.beginPath();x.moveTo(px+ww/2,py);x.lineTo(px+ww/2,py+wh);x.stroke();
    }
    const ground=s*.72;
    x.fillStyle='#5f5544';x.fillRect(0,ground,s,s-ground);
    const shops=['茶行','五金','药房','裁缝','粮油'];
    for(let i=0;i<5;i++){
     const px=i*s/5+16,pw=s/5-32;
     x.fillStyle=i%2?'#3f5d5a':'#8a4a34';x.fillRect(px,ground+s*.035,pw,s*.12);
     x.fillStyle='#f2e5c8';x.font='700 54px "Microsoft YaHei",sans-serif';x.textAlign='center';x.fillText(shops[(i+variant)%5],px+pw/2,ground+s*.13);
     x.fillStyle='rgba(30,40,42,.55)';x.fillRect(px+s*.03,ground+s*.18,pw-s*.06,s*.23);
     x.strokeStyle='rgba(220,210,180,.15)';x.strokeRect(px+s*.03,ground+s*.18,pw-s*.06,s*.23);
     for(let k=0;k<3;k++){x.fillStyle='rgba(240,232,208,.1)';x.fillRect(px+s*.06,ground+s*.2+k*s*.07,pw-s*.12,2);}
    }
    x.fillStyle='rgba(255,242,215,.18)';x.fillRect(0,ground,s,4);
   },1,1);
  }
  TEX.commercial0=facadeCommercial(0);TEX.commercial1=facadeCommercial(1);TEX.commercial2=facadeCommercial(2);
  function facadeDistant(variant){
   return tex(512,(x,s)=>{
    const base=variant===0?'#9c907f':variant===1?'#8e8272':'#a59986';
    x.fillStyle=base;x.fillRect(0,0,s,s);
    for(let i=0;i<900;i++){x.fillStyle='rgba('+(70+Math.random()*60|0)+','+(64+Math.random()*54|0)+','+(52+Math.random()*44|0)+','+(.02+Math.random()*.04)+')';x.fillRect(Math.random()*s,Math.random()*s,1+Math.random()*3,1+Math.random()*3);}
    const cols=8,rows=14,mx=16,my=14,cw=(s-mx*2)/cols,fh=(s-my*2)/rows;
    for(let f=0;f<rows;f++){
     x.fillStyle='rgba(52,46,38,.14)';x.fillRect(0,my+f*fh+fh*.92,s,3);
     for(let c=0;c<cols;c++){
      const px=mx+c*cw+cw*.2,py=my+f*fh+fh*.2,ww=cw*.56,wh=fh*.46;
      const lit=Math.random()<.11;
      x.fillStyle='rgba(40,40,34,.22)';x.fillRect(px-3,py-3,ww+6,wh+6);
      x.fillStyle=lit?'rgba(255,213,152,.72)':'rgba(48,61,66,.68)';x.fillRect(px,py,ww,wh);
      if(!lit&&Math.random()<.4){x.fillStyle='rgba(255,236,205,.10)';x.fillRect(px,py,ww*.45,wh*.35);}
     }
    }
    x.fillStyle='rgba(50,45,38,.18)';x.fillRect(0,0,s,10);x.fillRect(0,s-16,s,16);
   },1,1);
  }
  TEX.distant0=facadeDistant(0);TEX.distant1=facadeDistant(1);TEX.distant2=facadeDistant(2);
  TEX.tileRoof=tex(512,(x,s)=>{
   x.fillStyle='#8a6a4c';x.fillRect(0,0,s,s);
   for(let y=0;y<s;y+=32)for(let px=0;px<s;px+=42){x.strokeStyle='rgba(50,34,22,.35)';x.lineWidth=3;x.beginPath();x.arc(px+21,y+20,20,Math.PI,0);x.stroke();x.fillStyle='rgba(255,220,180,.06)';x.fillRect(px,y,42,3);}
  },4,4);
 }
 // materials
 const M={
  asphalt:std('asphalt',TEX.asphalt,0x9a968c,.92,.02),
  sidewalk:std('sidewalk',TEX.sidewalk,0xb2a894,.9,.02),
  plaza:std('plaza',TEX.plaza,0xc0ab8c,.88,.02),
  concrete:std('concrete',TEX.concrete,0xb0a898,.88,.02),
  brick:std('brick',TEX.brick,0xb06a4d,.9,.02),
  corrugated:std('corrugated',TEX.corrugated,0xa8b4aa,.55,.42,{envMapIntensity:.7}),
  cream:std('cream',TEX.creamPanel,0xd9cbb0,.78,.03),
  teal:std('teal',TEX.tealPanel,0x6e928c,.6,.22),
  roof:std('roof',TEX.roof,0x8e968c,.65,.28),
  tileRoof:std('tileRoof',TEX.tileRoof,0xa77e56,.9,.02),
  wood:std('wood',TEX.wood,0xa57e52,.82,.02),
  woodDark:std('woodDark',TEX.wood,0x6c4c2e,.84,.02),
  pallet:std('pallet',TEX.pallet,0xb19062,.86,.02),
  cardboard:std('cardboard',TEX.crateHome,0xc8a97b,.88,.01),
  crateHome:std('crateHome',TEX.crateHome,0xffffff,.86,.01),
  crateGrain:std('crateGrain',TEX.crateGrain,0xffffff,.86,.01),
  crateDaily:std('crateDaily',TEX.crateDaily,0xffffff,.86,.01),
  crateFresh:std('crateFresh',TEX.crateFresh,0xffffff,.86,.01),
  steel:std('steel',null,0x9aa3a2,.36,.82,{envMapIntensity:1.2}),
  darkSteel:std('darkSteel',null,0x3b4547,.42,.75,{envMapIntensity:.9}),
  pipe:std('pipe',null,0x7c8a86,.4,.68),
  brass:std('brass',null,0xb08a50,.3,.9,{envMapIntensity:1.3}),
  copper:std('copper',null,0x9a5b3c,.34,.9,{envMapIntensity:1.2}),
  redPaint:std('redPaint',null,0xa8442f,.58,.18),
  whitePaint:std('whitePaint',null,0xe4dcc8,.62,.08),
  black:std('black',null,0x1d2324,.55,.4),
  roadMark:mat('roadMark',()=>new T.MeshBasicMaterial({map:TEX.dash,transparent:true,depthWrite:false,toneMapped:false})),
  yellowMark:mat('yellowMark',()=>new T.MeshBasicMaterial({map:TEX.yellowLine,transparent:true,depthWrite:false,toneMapped:false})),
  zebra:mat('zebra',()=>new T.MeshBasicMaterial({map:TEX.zebra,transparent:true,depthWrite:false,toneMapped:false,opacity:.9})),
  arrowRoad:mat('arrowRoad',()=>new T.MeshBasicMaterial({map:TEX.arrowRoad,transparent:true,depthWrite:false,toneMapped:false,opacity:.85})),
  queueStripe:mat('queueStripe',()=>new T.MeshBasicMaterial({map:TEX.queueStripe,transparent:true,depthWrite:false,toneMapped:false,opacity:.45})),
  glass:mat('glass',()=>new T.MeshPhysicalMaterial({map:TEX.glassSmudge,color:0xcfe3e2,transparent:true,opacity:.34,roughness:.08,metalness:.12,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.6,side:T.DoubleSide,depthWrite:false})),
  glassDark:mat('glassDark',()=>new T.MeshPhysicalMaterial({map:TEX.glassSmudge,color:0x5f8388,transparent:true,opacity:.5,roughness:.12,metalness:.2,clearcoat:.8,envMapIntensity:1.2,side:T.DoubleSide,depthWrite:false})),
  windowLit:mat('windowLit',()=>new T.MeshBasicMaterial({map:TEX.litWindow,toneMapped:false})),
  windowDark:mat('windowDark',()=>new T.MeshBasicMaterial({map:TEX.darkWindow,toneMapped:false})),
  awningRed:std('awningRed',TEX.awningRed,0xd7b08c,.9,.01,{side:T.DoubleSide}),
  awningTeal:std('awningTeal',TEX.awningTeal,0xc6d6c4,.9,.01,{side:T.DoubleSide}),
  awningGold:std('awningGold',TEX.awningGold,0xe0c281,.9,.01,{side:T.DoubleSide}),
  grass:std('grass',TEX.grass,0x718359,.95,.01),
  soil:std('soil',TEX.soil,0x8a745a,.96,.01),
  bark:std('bark',TEX.bark,0x7a5b3e,.94,.01),
  foliage:std('foliage',TEX.foliage,0x6f8b50,.88,.01,{flatShading:true}),
  foliageLight:std('foliageLight',TEX.foliageLight,0x88a45e,.88,.01,{flatShading:true}),
  foliageDark:std('foliageDark',TEX.foliage,0x506b3d,.9,.01,{flatShading:true}),
  water:mat('water',()=>new T.MeshPhysicalMaterial({map:TEX.water,color:0x7a9d94,transparent:true,opacity:.85,roughness:.08,metalness:.15,clearcoat:1,envMapIntensity:1.4})),
  lantern:mat('lantern',()=>new T.MeshStandardMaterial({map:TEX.lantern,color:0xd05a3c,emissive:0xa22a18,emissiveIntensity:.8,roughness:.6})),
  smoke:mat('smoke',()=>new T.SpriteMaterial({map:TEX.smoke,color:0xded6c2,transparent:true,opacity:.34,depthWrite:false})),
  cloud:mat('cloud',()=>new T.SpriteMaterial({map:TEX.cloud,color:0xfff2dc,transparent:true,opacity:.7,depthWrite:false})),
  sunGlow:mat('sunGlow',()=>new T.SpriteMaterial({map:TEX.sunGlow,color:0xffd9a0,transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending})),
  signFrame:std('signFrame',null,0x2c3736,.5,.45),
  ledWarm:mat('ledWarm',()=>new T.MeshBasicMaterial({color:0xffd38a,toneMapped:false})),
  ledTeal:mat('ledTeal',()=>new T.MeshBasicMaterial({color:0x8ce1d2,toneMapped:false})),
  ledRed:mat('ledRed',()=>new T.MeshBasicMaterial({color:0xe0654a,toneMapped:false})),
  lampGlow:mat('lampGlow',()=>new T.MeshBasicMaterial({color:0xffe3ad,transparent:true,opacity:.18,blending:T.AdditiveBlending,depthWrite:false})),
  pool:mat('pool',()=>new T.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:.08,blending:T.AdditiveBlending,depthWrite:false})),
  queuePerson:std('queuePerson',null,0x8a6d54,.9,.02),
  facade0:std('facade0',TEX.facade0,0xffffff,.88,.01),
  facade1:std('facade1',TEX.facade1,0xffffff,.88,.01),
  facade2:std('facade2',TEX.facade2,0xffffff,.88,.01),
  commercial0:std('commercial0',TEX.commercial0,0xffffff,.86,.01),
  commercial1:std('commercial1',TEX.commercial1,0xffffff,.86,.01),
  commercial2:std('commercial2',TEX.commercial2,0xffffff,.86,.01),
  distant0:std('distant0',TEX.distant0,0xffffff,.9,.01),
  distant1:std('distant1',TEX.distant1,0xffffff,.9,.01),
  distant2:std('distant2',TEX.distant2,0xffffff,.9,.01),
  hazard:std('hazard',TEX.hazard,0xd7b84e,.75,.1),
  rust:std('rust',TEX.corrugated,0xb07a5a,.72,.22)
 };
 // cloth/paint colours
 const coatColors=[0x5d6b6a,0x8a4a34,0x3e5a6e,0x6f7354,0x9b7b4e,0x544a5e,0x7b5a46,0x456b61];
 coatColors.forEach((c,i)=>{M['coat'+i]=std('coat'+i,TEX.foliage,c,.85,.02,{flatShading:false});});
 const skinColors=[0xd9b38c,0xc79a72,0xb98260,0xe0bd98];
 skinColors.forEach((c,i)=>{M['skin'+i]=std('skin'+i,null,c,.82,.01);});
 const carColors=[0xd8d2c2,0x8f4a35,0x395b66,0xc59a4d,0x5d665d];
 carColors.forEach((c,i)=>{M['car'+i]=mat('car'+i,()=>new T.MeshPhysicalMaterial({color:c,roughness:.28,metalness:.55,clearcoat:1,clearcoatRoughness:.12,envMapIntensity:1.3}));});
 const goodsColors=[0xc4623f,0xd6a13f,0x7f9b56,0x5d8b9c,0xb2a46a,0xaa6b7f,0x8f6a4a,0xd9d0b8];
 goodsColors.forEach((c,i)=>{M['goods'+i]=std('goods'+i,null,c,.68,.08);});
 M.helmet=std('helmet',null,0xe3b54a,.42,.16);
 M.vest=std('vest',null,0xd8753d,.72,.03);
 M.skin=std('skin',null,0xd2a47c,.82,.01);
 M.hair=std('hair',null,0x2e2a26,.9,.01);
 M.basket=std('basket',null,0xb18a54,.85,.02);
 M.bagPaper=std('bagPaper',null,0xd9c9a4,.88,.01);
 M.bagCloth=std('bagCloth',null,0x8f5d4a,.9,.01);

 function group(parent,x,y,z){const g=new T.Group();if(x!==undefined)g.position.set(x,y||0,z||0);(parent||root).add(g);return g;}
 function mesh(parent,geometry,material,pos,rot){const m=new T.Mesh(geometry,material);if(pos)m.position.set(pos[0],pos[1],pos[2]);if(rot)m.rotation.set(rot[0],rot[1],rot[2]);m.castShadow=true;m.receiveShadow=true;(parent||root).add(m);return m;}
 function box(parent,x,y,z,w,h,d,material,ry){const m=mesh(parent,cached('box',()=>new T.BoxGeometry(1,1,1)),material,[x,y,z]);m.scale.set(w,h,d);if(ry)m.rotation.y=ry;return m;}
 function cyl(parent,x,y,z,rt,rb,h,material,seg,open){const s=seg||16;const g=cached('cyl|'+s+'|'+rt+'|'+rb+'|'+h+'|'+(open?1:0),()=>new T.CylinderGeometry(rt,rb,h,s,1,!!open));return mesh(parent,g,material,[x,y,z]);}
 function cone(parent,x,y,z,r,h,material,seg){const s=seg||16;return mesh(parent,cached('cone|'+s+'|'+r+'|'+h,()=>new T.ConeGeometry(r,h,s)),material,[x,y,z]);}
 function sphere(parent,x,y,z,r,material,scale){const s=Array.isArray(scale)?scale:[1,1,1];const m=mesh(parent,cached('sph',()=>new T.SphereGeometry(1,20,14)),material,[x,y,z]);m.scale.set(r*s[0],r*s[1],r*s[2]);return m;}
 function torus(parent,x,y,z,r,tube,material,rot){const m=mesh(parent,cached('torus|'+r+'|'+tube,()=>new T.TorusGeometry(r,tube,8,40)),material,[x,y,z]);if(rot)m.rotation.set(rot[0],rot[1],rot[2]);return m;}
 function plane(parent,w,h,material,pos,rot){const m=mesh(parent,new T.PlaneGeometry(w,h),material,pos,rot);m.castShadow=false;return m;}
 function sign(parent,w,h,texture,pos,rot,opacity){const m=plane(parent,w,h,new T.MeshBasicMaterial({map:texture,transparent:true,opacity:opacity===undefined?1:opacity,side:T.DoubleSide,toneMapped:false}),pos,rot);m.castShadow=false;return m;}
 function line(parent,points,color,opacity){const g=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(p[0],p[1],p[2])));const m=new T.Line(g,new T.LineBasicMaterial({color,transparent:true,opacity:opacity===undefined?.6:opacity}));(parent||root).add(m);return m;}
 function lineLoop(parent,points,color,opacity){const g=new T.BufferGeometry().setFromPoints(points.map(p=>new T.Vector3(p[0],p[1],p[2])));const m=new T.LineLoop(g,new T.LineBasicMaterial({color,transparent:true,opacity:opacity===undefined?.6:opacity}));(parent||root).add(m);return m;}
 function strut(parent,a,b,r,material){const A=new T.Vector3(a[0],a[1],a[2]),B=new T.Vector3(b[0],b[1],b[2]),v=B.clone().sub(A),len=v.length();const m=cyl(parent,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,r,len,material,8);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m;}
 function bolt(parent,x,y,z,s){const g=group(parent,x,y,z);g.scale.setScalar(s||1);cyl(g,0,0,0,.05,.05,.035,M.darkSteel,6).castShadow=false;return g;}
 function instanced(parent,geometry,material,count){const m=new T.InstancedMesh(geometry,material,count);m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.castShadow=false;m.receiveShadow=true;(parent||root).add(m);return m;}

 function wrapText(x,text,maxWidth){const lines=[];let line='';for(const ch of text){const t=line+ch;if(x.measureText(t).width>maxWidth&&line){lines.push(line);line=ch;}else line=t;}if(line)lines.push(line);return lines;}
 function signTex(text,sub,opts){
  opts=opts||{};
  const w=opts.w||1024,h=opts.h||512;
  return rectTex(w,h,(x)=>{
   const bg=opts.bg||'#183c3d',fg=opts.fg||'#f4ead2',accent=opts.accent||'#d9a45c';
   const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,bg);g.addColorStop(1,opts.bg2||bg);x.fillStyle=g;x.fillRect(0,0,w,h);
   for(let i=0;i<160;i++){x.fillStyle='rgba(255,245,220,'+(.01+Math.random()*.025)+')';x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*3);}
   x.strokeStyle=accent;x.lineWidth=opts.border===false?0:8;if(opts.border!==false)x.strokeRect(12,12,w-24,h-24);
   x.fillStyle=accent;x.fillRect(26,26,w-52,10);
   x.textAlign='center';x.textBaseline='middle';
   let fs=opts.size||Math.min(196,Math.floor(w*1.5/Math.max(2,text.length)));
   x.font='800 '+fs+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';
   while(x.measureText(text).width>w*.86&&fs>44){fs-=6;x.font='800 '+fs+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';}
   x.fillStyle=fg;x.fillText(text,w/2,sub?h*.46:h*.52);
   if(sub){let ss=opts.subSize||44;x.font='600 '+ss+'px "Microsoft YaHei",sans-serif';while(x.measureText(sub).width>w*.86&&ss>22){ss-=2;x.font='600 '+ss+'px "Microsoft YaHei",sans-serif';}x.fillStyle=opts.subColor||'rgba(245,235,214,.78)';x.fillText(sub,w/2,h*.74);}
   if(opts.tag){x.textAlign='left';x.font='700 26px "Segoe UI",sans-serif';x.fillStyle='rgba(255,240,215,.55)';x.fillText(opts.tag,34,h-30);}
   x.textAlign='right';x.font='700 24px "Microsoft YaHei",sans-serif';x.fillStyle='rgba(255,240,215,.45)';x.fillText(opts.corner||'社会再生产',w-34,h-30);
  });
 }
 function verticalSign(text,sub,opts){
  opts=opts||{};const w=opts.w||512,h=opts.h||1024;
  return rectTex(w,h,(x)=>{
   const bg=opts.bg||'#183c3d',fg=opts.fg||'#f4ead2',accent=opts.accent||'#d9a45c';
   x.fillStyle=bg;x.fillRect(0,0,w,h);x.strokeStyle=accent;x.lineWidth=8;x.strokeRect(12,12,w-24,h-24);
   x.fillStyle=accent;x.fillRect(w/2-70,28,140,8);
   x.textAlign='center';x.textBaseline='middle';
   const chars=[...text];const step=Math.min(220,(h-300)/chars.length);
   x.font='800 '+Math.min(210,step*.86)+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';x.fillStyle=fg;
   chars.forEach((ch,i)=>x.fillText(ch,w/2,150+i*step));
   if(sub){x.font='600 36px "Microsoft YaHei",sans-serif';x.fillStyle='rgba(245,235,214,.76)';const lines=wrapText(x,sub,w-70);lines.forEach((ln,i)=>x.fillText(ln,w/2,h-120+(i-lines.length/2)*42));}
   x.fillStyle=accent;x.fillRect(w/2-50,h-36,100,6);
  });
 }
 function boardTex(title,body,opts){
  opts=opts||{};const w=opts.w||1024,h=opts.h||512;
  return rectTex(w,h,(x)=>{
   const bg=opts.bg||'#efe4ca',fg=opts.fg||'#3c3b2e',accent=opts.accent||'#a8482f';
   x.fillStyle=bg;x.fillRect(0,0,w,h);
   for(let i=0;i<600;i++){x.fillStyle='rgba(120,95,60,.03)';x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*4,1);}
   x.strokeStyle='rgba(90,65,35,.4)';x.lineWidth=4;x.strokeRect(10,10,w-20,h-20);
   x.fillStyle=accent;x.fillRect(30,30,w-60,10);
   x.textAlign='left';x.textBaseline='middle';x.fillStyle=fg;
   let fs=opts.size||92;x.font='800 '+fs+'px "Microsoft YaHei","Noto Sans CJK SC",sans-serif';
   while(x.measureText(title).width>w-120&&fs>48){fs-=4;x.font='800 '+fs+'px "Microsoft YaHei",sans-serif';}
   x.fillText(title,48,150);
   if(body){x.font='600 42px "Microsoft YaHei",sans-serif';x.fillStyle=opts.bodyColor||'#5c5a45';const lines=wrapText(x,body,w-120);lines.slice(0,3).forEach((ln,i)=>x.fillText(ln,48,260+i*58));}
   x.strokeStyle='rgba(90,65,35,.25)';x.lineWidth=2;x.beginPath();x.moveTo(48,h-82);x.lineTo(w-48,h-82);x.stroke();
   x.font='600 26px "Microsoft YaHei",sans-serif';x.fillStyle='rgba(70,65,50,.6)';x.fillText(opts.footer||'社会再生产 · 课堂情境',48,h-46);
  });
 }

 // high level props
 function tree(parent,x,z,s,variant){
  const g=group(parent,x,0,z);g.scale.setScalar(s||1);
  cyl(g,0,1.1,0,.1,.16,2.4,M.bark,7);
  const colors=[M.foliage,M.foliageLight,M.foliageDark];const m=colors[(variant||0)%3];
  const blobs=[[0,2.9,0,1.15],[.72,2.55,.18,.85],[-.62,2.6,-.2,.8],[.1,3.55,.2,.72],[-.15,2.25,.62,.66]];
  for(const [bx,by,bz,r] of blobs){const b=sphere(g,bx,by,bz,r,m);b.scale.set(r*(1.05+Math.random()*.15),r*.9,r*(1.02+Math.random()*.12));}
  return g;
 }
 function person(parent,x,y,z,opts){
  opts=opts||{};const g=group(parent,x,y,z);g.rotation.y=opts.rot||0;
  const scale=opts.scale||1;g.scale.setScalar(scale);
  const coat=M['coat'+((opts.coat||0)%coatColors.length)],skin=M['skin'+((opts.skin||0)%skinColors.length)];
  const legMat=opts.legs||M.black;
  cyl(g,-.12,.34,0,.07,.08,.68,legMat,7);cyl(g,.12,.34,0,.07,.08,.68,legMat,7);
  cyl(g,0,1.03,0,.24,.27,.56,coat,8);
  cyl(g,0,1.34,0,.18,.2,.24,coat,8);
  const head=sphere(g,0,1.56,0,.15,skin);head.scale.set(.15,.17,.15);
  if(opts.helmet){sphere(g,0,1.65,0,.16,M.helmet).scale.set(.17,.1,.17);}
  else if(opts.hair!==false){const h=sphere(g,0,1.62,-.02,.14,M.hair);h.scale.set(.15,.07,.15);}
  if(opts.arms!==false){cyl(g,-.27,1.04,0,.045,.06,.48,coat,6);cyl(g,.27,1.04,0,.045,.06,.48,coat,6);}
  if(opts.vest){box(g,0,1.06,.02,.34,.42,.3,M.vest);}
  if(opts.bag){box(g,.33,.72,.02,.22,.3,.16,opts.bagCloth?M.bagCloth:M.bagPaper);}
  if(opts.basket){const b=box(g,.34,.78,.04,.3,.26,.2,M.basket);b.rotation.z=.08;}
  if(opts.clip){box(g,-.2,1.22,.12,.18,.22,.04,M.bagPaper);}
  return g;
 }
 function pallet(parent,x,y,z,s){
  const g=group(parent,x,y,z);g.scale.setScalar(s||1);
  for(let i=0;i<5;i++)box(g,0,.08,-.44+i*.22,.9,.05,.16,M.pallet);
  for(let i=0;i<3;i++)box(g,-.34+i*.34,.03,0,.1,.07,.92,M.pallet);
  return g;
 }
 function crate(parent,x,y,z,s,material,rot){
  const g=group(parent,x,y,z);g.scale.setScalar(s||1);g.rotation.y=rot||0;
  const b=box(g,0,0,0,.62,.48,.46,material||M.cardboard);
  return g;
 }
 function lamp(parent,x,z,rot){
  const g=group(parent,x,0,z);g.rotation.y=rot||0;
  cyl(g,0,2.7,0,.055,.09,5.4,M.darkSteel,8);
  strut(g,[0,5.35,0],[.92,5.7,0],.05,M.darkSteel);
  const head=box(g,1.0,5.66,0,.34,.1,.2,M.darkSteel);
  box(g,1.0,5.59,0,.26,.03,.15,M.ledWarm);
  const glow=plane(g,2.8,2.8,M.pool,[1,0.02,0],[-Math.PI/2,0,0]);glow.material=M.pool;
  return g;
 }
 function bench(parent,x,z,rot){
  const g=group(parent,x,0,z);g.rotation.y=rot||0;
  box(g,0,.45,0,1.7,.08,.5,M.wood);box(g,0,.82,-.22,1.7,.1,.1,M.wood);
  for(const px of [-.65,.65]){box(g,px,.22,0,.08,.44,.44,M.darkSteel);box(g,px,.62,-.22,.06,.4,.06,M.darkSteel);}
  return g;
 }
 function bin(parent,x,z){
  const g=group(parent,x,0,z);cyl(g,0,.4,0,.22,.24,.8,M.teal,10);cyl(g,0,.82,0,.24,.26,.06,M.darkSteel,10);return g;
 }
 function bollard(parent,x,z){return cyl(parent,x,.42,z,.08,.1,.84,M.darkSteel,8);}
 function car(parent,x,z,rot,colorIndex){
  const g=group(parent,x,0,z);g.rotation.y=rot||0;const paint=M['car'+((colorIndex||0)%carColors.length)];
  box(g,0,.38,0,1.8,.42,.86,paint);box(g,0,.72,-.08,1.05,.34,.74,M.glassDark);box(g,0,.9,-.08,.95,.06,.66,paint);
  for(const sx of [-.62,.62])for(const sz of [-.48,.48]){const w=cyl(g,sx,.26,sz,.22,.22,.16,M.black,10);w.rotation.x=Math.PI/2;}
  box(g,0,.4,.44,.7,.16,.05,M.darkSteel);box(g,0,.42,-.44,.7,.12,.05,M.darkSteel);
  return g;
 }
 function truck(parent,x,z,rot,label,colorIndex){
  const g=group(parent,x,0,z);g.rotation.y=rot||0;const paint=M['car'+((colorIndex||0)%carColors.length)];
  box(g,-1.05,.72,0,1.05,1.25,1.25,paint);box(g,-1.05,1.42,0,.9,.16,1.1,M.glassDark);
  box(g,.55,1.0,0,2.15,1.55,1.35,M.whitePaint || M.cream);
  box(g,.55,1.0,.69,1.8,1.15,.02,M.cream);
  if(label){const s=sign(g,1.6,.8,signTex(label,'分配到店',{bg:'#2e6460',fg:'#f6ecd4',accent:'#e0a75c',border:false,size:140}),[ .55,1.08,.705],[0,0,0]);}
  for(const sx of [-1.15,.55,1.5])for(const sz of [-.58,.58]){const w=cyl(g,sx,.3,sz,.26,.26,.18,M.black,10);w.rotation.x=Math.PI/2;}
  return g;
 }
 function bike(parent,x,z,rot){
  const g=group(parent,x,0,z);g.rotation.y=rot||0;
  for(const bx of [-.35,.35]){const w=torus(g,bx,.34,0,.3,.035,M.black,[0,0,0]);w.rotation.y=Math.PI/2;}
  strut(g,[-.35,.34,0],[0,.64,0],.025,M.darkSteel);strut(g,[0,.64,0],[.35,.34,0],.025,M.darkSteel);strut(g,[-.2,.62,0],[.28,.62,0],.025,M.redPaint);
  box(g,.16,.76,0,.22,.04,.08,M.black);strut(g,[.35,.34,0],[.2,.86,0],.02,M.darkSteel);box(g,.2,.86,0,.24,.04,.06,M.black);
  return g;
 }
 function acUnit(parent,x,y,z,rot){
  const g=group(parent,x,y,z);g.rotation.y=rot||0;box(g,0,0,0,.58,.4,.32,M.whitePaint);
  const f=cyl(g,0,0,.17,.16,.16,.02,M.darkSteel,12);f.rotation.x=Math.PI/2;
  return g;
 }
 function balcony(parent,x,y,z,w,rot){
  const g=group(parent,x,y,z);g.rotation.y=rot||0;
  box(g,0,.02,0,w,.08,1.0,M.cream);box(g,0,.48,-.48,w,.08,.06,M.cream);
  for(let i=0;i<7;i++)box(g,-w/2+.08+i*(w-.16)/6,.26,-.48,.035,.5,.035,M.darkSteel);
  return g;
 }

 /* 静态合并：把同一父级、同一材质、且探针证明不会动不会隐藏的网格，合成一个 BufferGeometry。
    合并前先跑 probe（切遍段落 + 推进时间），凡矩阵或可见性变过的都当动态件保留 —— 这比按名字猜安全，
    因为「谁会被动」写在 update() 里，改名或加动画时按名字的清单一定会漏。 */
 function mergeStatic(scene,root,probe,min){
  const cand=[];
  root.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||!o.visible)return;
   const m=o.material;
   /* 不能用 onBeforeCompile/onBeforeRender 判自定义：three.js 在原型上就给了空函数，所有材质都「有」，
       上一版这样写直接把 3885 个候选全过滤成 0（合并统计里候选=0 就是这么来的）。 */
   const g=o.geometry;
   if(!m||m.transparent)return;
   if(!g||!g.attributes||!g.attributes.position||!g.attributes.normal||!g.attributes.uv||!g.index)return;
   if(Array.isArray(m)){
    /* 多材质要能按 group 切开才收；切不开就整份保留原样，别塞进某一个材质的桶里少画几面墙 */
    if(!g.groups||g.groups.length<2||m.length!==g.groups.length||m.some(x=>!x||x.transparent))return;
   }
   /* group 只在材质是数组时才决定 draw call 数；BoxGeometry 自带 6 组、Cylinder 自带 3 组，
       上一版按 groups.length>1 过滤，把 3127 个单材质网格全挡在门外（候选只剩 518）。
       单材质就整份合并，合并后的几何不再带 group。 */
   cand.push(o);
  });
  scene.updateMatrixWorld(true);
  /* 沿父链算有效可见性与祖先 visible 指纹：任何一级翻过，这个网格就是「被数值控制的件」，不许合并 */
  const effVis=o=>{let q=o;while(q&&q!==scene){if(!q.visible)return false;q=q.parent;}return true;};
  const chain=o=>{let q=o,a='';while(q&&q!==scene){a+=(q.visible?'1':'0');q=q.parent;}return a;};
  const snap=new Map();
  for(const o of cand)snap.set(o,{m:o.matrixWorld.elements.join(','),v:effVis(o),c:chain(o),p:o.parent});
  const moved=new Set();
  /* 分组稳定度：分组自己的矩阵或 visible 在任一步骤里变过，它下面件就不许上提 */
  const plainGroups=[];
  root.traverse(o=>{if(!o.isMesh&&!o.isSprite&&!o.isPoints)plainGroups.push(o);});
  const gsnap=new Map(plainGroups.map(g0=>[g0,{m:g0.matrixWorld.elements.join(','),v:g0.visible}]));
  const unstable=new Set();
  /* 逐步骤比对：每个步骤把场景推到另一种配置（不同段落、不同时间、不同数值），
     跑完立刻比对，谁动过、谁被隐藏过就从此不参与合并。 */
  for(const step of probe){
   step();
   scene.updateMatrixWorld(true);
   for(const g0 of plainGroups){
     if(unstable.has(g0))continue;
     const s0=gsnap.get(g0);
     if(!s0||s0.v!==g0.visible||s0.m!==g0.matrixWorld.elements.join(','))unstable.add(g0);
    }
    for(const o of cand){
    if(moved.has(o))continue;
    const s0=snap.get(o);
    if(!o.parent||o.parent!==s0.p||effVis(o)!==s0.v||chain(o)!==s0.c||o.matrixWorld.elements.join(',')!==s0.m)moved.add(o);
   }
  }
  const buckets=new Map();
  const dyn=moved.size;
  /* 沿父链上溯，第一个不稳定分组就是锚点；一路稳定就到场景根。
     合并体挂在锚点之下，锚点被隐藏或移动时，合并内容自然一起走。 */
  const anchorOf=o=>{let node=o.parent;while(node&&node!==scene&&!unstable.has(node))node=node.parent;return node||o.parent;};
  for(const o of cand){
   if(moved.has(o))continue;
   const parts=Array.isArray(o.material)
    ?o.material.map((mm,gi)=>({mesh:o,material:mm,start:o.geometry.groups[gi].start,count:o.geometry.groups[gi].count}))
    :[{mesh:o,material:o.material,start:0,count:o.geometry.index.count}];
   for(const pt of parts){
    if(!pt.count)continue;
    const anc=anchorOf(o);
    const key=[anc.uuid,pt.material.uuid,o.castShadow?1:0,o.receiveShadow?1:0].join('|');
    let b=buckets.get(key);
    if(!b){b={parts:[],parent:anc,material:pt.material};buckets.set(key,b);}
    b.parts.push(pt);
   }
  }
  /* 保留索引的拼接：顶点按部件顺序拷贝，索引加顶点偏移。
     非索引几何不参与（混装会逼回去索引，又把顶点撑回去）。 */
  const concat=parts=>{
   let vn=0,in2=0;
   for(const g of parts){vn+=g.vmax-g.vmin+1;in2+=g.count;}
   const pos=new Float32Array(vn*3),nor=new Float32Array(vn*3),uv=new Float32Array(vn*2),idx=vn>65535?new Uint32Array(in2):new Uint16Array(in2);
   let vo=0,io=0;
   for(const g of parts){
    const gp=g.geo.attributes.position,gn=g.geo.attributes.normal,gu=g.geo.attributes.uv,gi=g.geo.index;
    for(let v=g.vmin;v<=g.vmax;v++){
     const k=v-g.vmin;
     pos[(vo+k)*3]=gp.getX(v);pos[(vo+k)*3+1]=gp.getY(v);pos[(vo+k)*3+2]=gp.getZ(v);
     nor[(vo+k)*3]=gn.getX(v);nor[(vo+k)*3+1]=gn.getY(v);nor[(vo+k)*3+2]=gn.getZ(v);
     if(gu){uv[(vo+k)*2]=gu.getX(v);uv[(vo+k)*2+1]=gu.getY(v);}
    }
    for(let i=0;i<g.count;i++)idx[io+i]=gi.getX(g.start+i)-g.vmin+vo;
    vo+=g.vmax-g.vmin+1;io+=g.count;
   }
   const out=new T.BufferGeometry();
   out.setAttribute('position',new T.BufferAttribute(pos,3));
   out.setAttribute('normal',new T.BufferAttribute(nor,3));
   out.setAttribute('uv',new T.BufferAttribute(uv,2));
   out.setIndex(new T.BufferAttribute(idx,1));
   out.computeBoundingSphere();out.computeBoundingBox();
   return out;
  };
  let groups=0,removed=0,verts=0;
  /* 先按「整栋建筑全组都被收走」筛一遍，迭代到稳定：
     摘除是按网格做的，一个网格进多个桶，任何一桶没合并就不能动它。 */
  const floor=min||3;
  const taken=new Set();
  const list=[...buckets.entries()];
  for(let pass=0;pass<4;pass++){
   const willMerge=new Set(list.filter(([k,b])=>b.parts.length>=floor).map(([k])=>k));
   const perMesh=new Map();
   for(const [k,b] of list)for(const pt of b.parts){const l=perMesh.get(pt.mesh)||[];l.push(k);perMesh.set(pt.mesh,l);}
   const keep=new Set();
   for(const [m,ks] of perMesh)if(ks.some(k=>!willMerge.has(k)))keep.add(m);
   if(!keep.size)break;
   for(const [,b] of list)if(b.parts.some(pt=>keep.has(pt.mesh)))b.parts=b.parts.filter(pt=>!keep.has(pt.mesh));
  }
  for(const b of buckets.values()){
   if(b.parts.length<floor)continue;
   const inv=new T.Matrix4().copy(b.parent.matrixWorld).invert();
   const parts=[];
   for(const pt of b.parts){
    const rel=new T.Matrix4().copy(inv).multiply(pt.mesh.matrixWorld);
    const geo=pt.mesh.geometry.clone();
    geo.applyMatrix4(rel);
    const gi=geo.index;
    let vmin=Infinity,vmax=-Infinity;
    for(let i=pt.start;i<pt.start+pt.count;i++){const x=gi.getX(i);if(x<vmin)vmin=x;if(x>vmax)vmax=x;}
    parts.push({geo,start:pt.start,count:pt.count,vmin,vmax});
   }
   const geo=concat(parts);
   verts+=geo.attributes.position.count;
   const owners=[...new Set(b.parts.map(p=>p.mesh))];
   const mesh=new T.Mesh(geo,b.material);
   mesh.castShadow=owners[0].castShadow;mesh.receiveShadow=owners[0].receiveShadow;
   mesh.name=(owners[0].name||'static')+'-merged';
   mesh.userData.mergedParts=b.parts.length;
   b.parent.add(mesh);
   for(const o of owners)if(!taken.has(o)){taken.add(o);if(o.parent)o.parent.remove(o);}
   groups++;removed+=owners.length;
  }
  return {候选:cand.length,动态:dyn,合并组:groups,移除网格:removed,合并顶点:verts};
 }

 return {T,root,scene,M,TEX,tex,rectTex,dynamicTex,group,mesh,box,mergeStatic,cyl,cone,sphere,torus,plane,sign,line,lineLoop,strut,bolt,instanced,wrapText,signTex,verticalSign,boardTex,tree,person,pallet,crate,lamp,bench,bin,bollard,car,truck,bike,acUnit,balcony,hasCanvas};
}
window.createCityEnvironment=function(T,renderer){
 if(typeof document==='undefined'||!renderer)return null;
 const size=256,faces=[],sun=new T.Vector3(-.55,.55,.62).normalize(),mix=(a,b,t)=>a+(b-a)*t;
 for(let f=0;f<6;f++){const c=document.createElement('canvas');c.width=c.height=size;const x=c.getContext('2d'),img=x.createImageData(size,size);
  for(let py=0;py<size;py++)for(let px=0;px<size;px++){const u=(px+.5)/size*2-1,v=1-(py+.5)/size*2;let dx,dy,dz;
   if(f===0){dx=1;dy=v;dz=-u;}else if(f===1){dx=-1;dy=v;dz=u;}else if(f===2){dx=u;dy=1;dz=-v;}else if(f===3){dx=u;dy=-1;dz=v;}else if(f===4){dx=u;dy=v;dz=1;}else{dx=-u;dy=v;dz=-1;}
   const len=Math.hypot(dx,dy,dz)||1;dx/=len;dy/=len;dz/=len;
   let r,g,b;
   if(dy>0){const t=Math.pow(dy,.55);r=mix(.96,.43,t);g=mix(.82,.56,t);b=mix(.64,.70,t);const haze=Math.exp(-dy*8)*.12;r+=haze;g+=haze;b+=haze*.8;}
   else{const t=Math.min(1,-dy/.35);r=mix(.68,.22,t);g=mix(.62,.20,t);b=mix(.52,.18,t);}
   const az=Math.atan2(dx,dz);
   if(dy<.15&&dy>-.02){const band=1-Math.abs(dy-.055)/.1;if(band>0){const bars=(Math.sin(az*17)*.5+.5)*(Math.sin(az*39+1.3)*.5+.5);const k=Math.max(0,band*(bars-.32))*.24;r*=1-k;g*=1-k;b*=1-k;}}
   const d=dx*sun.x+dy*sun.y+dz*sun.z;
   if(d>0){const disc=Math.pow(d,520)*3.4,glow=Math.pow(d,14)*.25;r+=disc+glow;g+=disc*.92+glow*.9;b+=disc*.75+glow*.72;}
   const i=(py*size+px)*4;img.data[i]=Math.min(255,r*255);img.data[i+1]=Math.min(255,g*255);img.data[i+2]=Math.min(255,b*255);img.data[i+3]=255;}
  x.putImageData(img,0,0);faces.push(c);}
 const env=new T.CubeTexture(faces);env.needsUpdate=true;const pmrem=new T.PMREMGenerator(renderer);const target=pmrem.fromCubemap(env);pmrem.dispose();env.dispose();return target;
};
return {create};
})();
