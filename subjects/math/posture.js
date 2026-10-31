function drawPosture(){
 const canvas=$('posture-canvas');if(!canvas)return;
 const a=Number(state.values.angle??30),h=Number(state.values.height??2);
 const rad=a*Math.PI/180,m=Math.tan(rad),e=Math.sin(rad)/Math.cos(Math.PI/6);
 const kind=a<0.25?'圆':Math.abs(a-60)<0.25?'抛物线':a<60?'椭圆':'双曲线';
 const box=$('posture');
 if(box){box.dataset.angle=String(a);box.dataset.height=String(h);box.dataset.e=e.toFixed(3);box.dataset.kind=kind;}
 const typeEl=$('posture-type'),angEl=$('posture-angle'),hEl=$('posture-height'),eEl=$('posture-e');
 if(typeEl)typeEl.textContent=kind;
 if(angEl)angEl.textContent=a.toFixed(1)+'°';
 if(hEl)hEl.textContent=h.toFixed(1);
 if(eEl)eEl.textContent=e.toFixed(3);
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height;
 ctx.clearRect(0,0,W,H);
 const bg=ctx.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0d1b26');bg.addColorStop(1,'#071017');ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
 ctx.strokeStyle='rgba(120,185,205,.09)';ctx.lineWidth=1;
 for(let x=20;x<W;x+=32){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
 for(let y=20;y<H;y+=32){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
 const cx=238,cy=118,ux=17,uy=8.6;
 const bx=4.618*ux,by=8*uy;
 ctx.save();
 const gl=ctx.createLinearGradient(0,cy-by,0,cy+by);gl.addColorStop(0,'rgba(159,208,228,.20)');gl.addColorStop(.5,'rgba(159,208,228,.05)');gl.addColorStop(1,'rgba(159,208,228,.18)');
 ctx.fillStyle=gl;ctx.strokeStyle='rgba(159,208,228,.55)';ctx.lineWidth=1.3;
 ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx-bx,cy-by);ctx.lineTo(cx+bx,cy-by);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx-bx,cy+by);ctx.lineTo(cx+bx,cy+by);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.strokeStyle='rgba(159,208,228,.17)';ctx.lineWidth=1;
 for(let i=-4;i<=4;i++){const x=cx+i*bx/4.6;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(x,cy-by);ctx.moveTo(cx,cy);ctx.lineTo(x,cy+by);ctx.stroke();}
 ctx.restore();
 ctx.strokeStyle='rgba(159,208,228,.35)';ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx,cy-by);ctx.moveTo(cx,cy);ctx.lineTo(cx,cy+by);ctx.stroke();ctx.setLineDash([]);
 const planeY=(xw)=>cy-(m*xw+h)*uy;
 ctx.save();ctx.beginPath();ctx.rect(0,0,W,H);ctx.clip();
 ctx.strokeStyle='#ffcf7a';ctx.shadowColor='#ffae42';ctx.shadowBlur=10;ctx.lineWidth=2.6;
 ctx.beginPath();ctx.moveTo(cx-10*ux,planeY(-10));ctx.lineTo(cx+10*ux,planeY(10));ctx.stroke();
 ctx.shadowBlur=0;ctx.strokeStyle='rgba(255,241,201,.92)';ctx.lineWidth=1;ctx.stroke();
 ctx.restore();
 ctx.strokeStyle='rgba(255,207,122,.35)';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(cx,planeY(0));ctx.lineTo(cx+58,planeY(0));ctx.stroke();
 ctx.strokeStyle='#7ce7ff';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(cx,planeY(0),45,0,-rad,true);ctx.stroke();
 ctx.fillStyle='#a9eef9';ctx.font='13px "Segoe UI",sans-serif';ctx.fillText('α',cx+50,planeY(0)-8-18*Math.sin(rad));
 ctx.setLineDash([4,4]);ctx.strokeStyle='rgba(159,208,228,.65)';ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx,planeY(0));ctx.stroke();ctx.setLineDash([]);
 ctx.fillStyle='#9fd0e4';ctx.font='12px "Segoe UI",sans-serif';ctx.fillText('h',cx+5,cy-(cy-planeY(0))*0.5);
 ctx.fillStyle='rgba(159,208,228,.8)';ctx.font='12px "Segoe UI",sans-serif';ctx.fillText('x',cx+bx+9,cy+by+4);ctx.fillText('y',cx-18,cy-by-8);
 const gx=445,gy=80;
 ctx.fillStyle='rgba(8,20,28,.72)';ctx.strokeStyle='rgba(159,208,228,.28)';ctx.lineWidth=1;
 ctx.beginPath();ctx.roundRect(gx-62,gy-56,124,112,10);ctx.fill();ctx.stroke();
 ctx.strokeStyle='#ffc86a';ctx.shadowColor='#ff9a3a';ctx.shadowBlur=10;ctx.lineWidth=2.2;ctx.beginPath();
 if(kind==='圆'){ctx.arc(gx,gy-4,25,0,7);}
 else if(kind==='椭圆'){ctx.ellipse(gx,gy-4,38,22,0,0,7);}
 else if(kind==='抛物线'){ctx.moveTo(gx-34,gy-38);ctx.quadraticCurveTo(gx,gy+40,gx+34,gy-38);}
 else{ctx.moveTo(gx-36,gy-38);ctx.quadraticCurveTo(gx-2,gy-4,gx-36,gy+30);ctx.moveTo(gx+36,gy-38);ctx.quadraticCurveTo(gx+2,gy-4,gx+36,gy+30);}
 ctx.stroke();ctx.shadowBlur=0;
 ctx.fillStyle='#f3dfb3';ctx.font='12px "Microsoft YaHei",sans-serif';ctx.textAlign='center';ctx.fillText(kind,gx,gy+46);ctx.textAlign='left';
 const ex0=52,ex1=508,ey=226,maxE=1.2;
 const eg=ctx.createLinearGradient(ex0,0,ex1,0);eg.addColorStop(0,'#6f9fd1');eg.addColorStop(.3,'#5fd6e7');eg.addColorStop(.58,'#e7b15c');eg.addColorStop(.83,'#ec7a4d');eg.addColorStop(1,'#c94b92');
 ctx.fillStyle=eg;ctx.beginPath();ctx.roundRect(ex0,ey-4,ex1-ex0,7,4);ctx.fill();
 ctx.fillStyle='rgba(230,245,250,.72)';ctx.font='10px "Segoe UI",sans-serif';
 const marks=[[0,'圆 0'],[.3,'0.36'],[1/maxE,'抛物线 1'],[1,'双曲线']];
 for(const [t,label] of marks){const px=ex0+t*(ex1-ex0);ctx.strokeStyle='rgba(240,250,255,.55)';ctx.beginPath();ctx.moveTo(px,ey-8);ctx.lineTo(px,ey+11);ctx.stroke();ctx.fillStyle='rgba(220,240,248,.75)';ctx.fillText(label,Math.min(px,ex1-52),ey+23);}
 const px=ex0+Math.min(1,e/maxE)*(ex1-ex0);
 ctx.strokeStyle='#ffffff';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,ey-12);ctx.lineTo(px,ey+13);ctx.stroke();
 ctx.fillStyle='#ffd27a';ctx.font='bold 11px "Segoe UI",sans-serif';ctx.fillText('e = '+e.toFixed(3),Math.min(px+7,ex1-70),ey-14);
}
function setupGlassToggle(){
 const btn=$('glass-toggle'),txt=$('glass-text');
 if(!btn||!model||!model.setGlassMode)return;
 if(btn.dataset.bound)return;
 btn.dataset.bound='1';
 const apply=()=>{
  const mode=state.glassMode==='A'?'A':'B';
  state.glassMode=mode;
  model.setGlassMode(mode);
  if(txt)txt.textContent='玻璃 '+mode;
  btn.dataset.mode=mode;
  btn.setAttribute('aria-pressed',mode==='A'?'true':'false');
  btn.setAttribute('aria-label','切换锥体玻璃：当前'+(mode==='A'?'平板 A':'调校 B'));
 };
 btn.addEventListener('click',()=>{state.glassMode=state.glassMode==='A'?'B':'A';apply();notify('锥体玻璃：'+(state.glassMode==='A'?'平板 A':'调校 B'));});
 $('reset').addEventListener('click',()=>{state.glassMode='B';setTimeout(apply,0);});
 apply();
}
