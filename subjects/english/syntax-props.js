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
 x.clearRect(0,0,256,256);x.fillStyle='#e06aab';x.shadowColor='#c94b92';x.shadowBlur=22;x.beginPath();x.ellipse(128,92,44,58,0,0,Math.PI*2);x.fill();x.beginPath();x.moveTo(116,132);x.quadraticCurveTo(160,170,132,218);x.quadraticCurveTo(172,178,154,124);x.closePath();x.fill();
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
 torus(wheel,0,0,0,1.5,.075,M.brass);torus(wheel,0,0,.02,1.32,.028,M.steel);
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
 const plate=planeMesh(g,1.05,1.05,new T.MeshBasicMaterial({map:commaTex(),transparent:true,toneMapped:false}),[0,.55,.02],[0,0,0]);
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
 for(const [dx,dy] of [[-1.0,2.6],[1.1,1.55]]){
  box(g,dx,dy,1.35,1.25,.12,1.0,M.wood);box(g,dx,dy+.2,1.5,.3,.06,.06,M.brass);
  for(let r=0;r<3;r++)for(let c=0;c<7;c++){
   const t=box(g,dx-.5+c*.17,dy+.1,1.35+r*.2,.12,.14,.12,c%5===0?M.brass:M.typeMetal);
   t.rotation.y=(c%3-1)*.06;
  }
 }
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
 typeCase(lab,-8.4,-1.4,.14);typeCase(lab,10.4,-2.7,-.18);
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
