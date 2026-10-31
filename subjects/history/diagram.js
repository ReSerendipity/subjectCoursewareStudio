/* Signature timeline: year cards, causal rail, achievements/costs. Runs inside the app scope. */
let histBuilt=false,histLastStage=-1;
function histEsc(t){return String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function histBuild(){
 if(histBuilt)return;const sig=document.getElementById('hist-signature');if(!sig)return;
 const ribbon=document.getElementById('hist-cards');
 for(const ev of base.events){
  const card=document.createElement('article');card.className='hist-card';card.dataset.year=String(ev.year);
  const y=document.createElement('span');y.className='c-year';y.textContent=String(ev.year);
  const t=document.createElement('b');t.className='c-title';t.textContent=ev.title;
  const s=document.createElement('span');s.className='c-source';s.textContent='来源：'+ev.source;
  card.append(y,t,s);ribbon.append(card);
 }
 histBuilt=true;
}
function histEventOf(year){return base.events.find(e=>e.year===year)||base.events[0];}
function histDrawAxis(year,activeYear){
 const canvas=document.getElementById('hist-axis');if(!canvas)return;const ctx=canvas.getContext('2d');
 const dpr=Math.min(devicePixelRatio||1,2),w=canvas.clientWidth||460,h=canvas.clientHeight||92;
 canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 const padL=16,padR=14,mid=h*.55;
 const X=v=>padL+(v-1760)/90*(w-padL-padR);
 ctx.fillStyle='rgba(183,132,63,.10)';ctx.fillRect(X(1760),mid-15,Math.max(1,X(year)-X(1760)),30);
 ctx.strokeStyle='#9a8764';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(padL,mid);ctx.lineTo(w-padR,mid);ctx.stroke();
 const step=w<380?20:10;
 ctx.font=(w<380?'9px':'10px')+' "Segoe UI","Microsoft YaHei",sans-serif';ctx.textAlign='center';
 for(let v=1760;v<=1850;v+=step){const x=X(v);ctx.strokeStyle='#8d7c5f';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,mid-4);ctx.lineTo(x,mid+5);ctx.stroke();ctx.fillStyle='#6d5f45';ctx.fillText(String(v),x,mid+18);if(v>1760&&v<1850&&step>10){ctx.fillStyle='#a2916f';ctx.fillRect(x-1,mid-2,2,4);}}
 for(const ev of base.events){const x=X(ev.year),on=ev.year<=year,act=ev.year===activeYear;
  ctx.save();ctx.translate(x,mid);ctx.rotate(Math.PI/4);
  ctx.fillStyle=on?(act?'#a4622c':'#c08a4b'):'#cbbfa6';
  const s=act?5.6:3.8;ctx.fillRect(-s/2,-s/2,s,s);ctx.restore();
  if(act){ctx.strokeStyle='#8f3f21';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(x,mid,9,0,Math.PI*2);ctx.stroke();}
 }
 const xm=X(year);ctx.strokeStyle='#7f3a20';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(xm,mid-22);ctx.lineTo(xm,mid+10);ctx.stroke();
 ctx.fillStyle='#8f3f21';ctx.beginPath();ctx.arc(xm,mid,4,0,Math.PI*2);ctx.fill();
 ctx.fillStyle='#fbf5e7';ctx.strokeStyle='#8f3f21';ctx.lineWidth=1;ctx.beginPath();ctx.roundRect(Math.max(2,Math.min(w-46,xm-22)),2,44,17,8);ctx.fill();ctx.stroke();
 ctx.fillStyle='#7f3a20';ctx.font='700 11px Georgia,serif';ctx.textAlign='center';ctx.fillText(year+' 年',Math.max(24,Math.min(w-24,xm)),14);
}
function drawHistory(){
 histBuild();
 const sig=document.getElementById('hist-signature');if(!sig)return;
 const year=Math.round(Number(state.values.year)||1760),stage=state.stage,activeYear=base.stageEvent[stage];
 const ev=histEventOf(activeYear);
 document.getElementById('hist-year').textContent=String(year);
 const feature=document.getElementById('hist-feature');feature.dataset.year=String(ev.year);feature.classList.toggle('pending',year<ev.year);
 document.getElementById('hist-f-year').textContent=String(ev.year);
 document.getElementById('hist-f-title').textContent=ev.title;
 document.getElementById('hist-f-source').textContent='来源：'+ev.source;
 document.getElementById('hist-f-state').textContent=year<ev.year?'年份未到':'已出现';
 const cards=[...document.querySelectorAll('#hist-cards .hist-card')];
 for(const card of cards){const cy=Number(card.dataset.year);card.hidden=cy>year;card.classList.toggle('active',cy===activeYear);}
 if(stage!==histLastStage){histLastStage=stage;const active=cards.find(c=>Number(c.dataset.year)===activeYear);if(active&&!active.hidden){const ribbon=document.getElementById('hist-cards');ribbon.scrollLeft=Math.max(0,active.offsetLeft-ribbon.clientWidth/2+active.offsetWidth/2);}}
 histDrawAxis(year,activeYear);
 const c=base.stages[stage].cause||{tech:[],org:[],soc:[],note:''};
 for(const [id,list]of [['hist-tech',c.tech||[]],['hist-org',c.org||[]],['hist-soc',c.soc||[]]]){
  const box=document.getElementById(id);box.replaceChildren();for(const t of list){const n=document.createElement('div');n.className='hist-node';n.textContent=t;box.append(n);}
 }
 document.getElementById('hist-cause-note').textContent=c.note||'技术、生产组织与社会相互作用，不是单向决定。';
 const imp=base.stages[stage].impact;const impactBox=document.getElementById('hist-impact');
 if(impactBox)impactBox.hidden=!imp;
 if(imp){for(const [id,list]of [['hist-good',imp.good],['hist-cost',imp.cost]]){const box=document.getElementById(id);box.replaceChildren();for(const t of list){const n=document.createElement('span');n.className='hist-tag';n.textContent=t;box.append(n);}}}
}
window.addEventListener('resize',()=>{if(document.getElementById('hist-signature'))drawHistory();});
