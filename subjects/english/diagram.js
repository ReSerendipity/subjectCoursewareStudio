function enEsc(s){return String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function drawEnglish(){
 const c=$('en-canvas');if(!c)return;
 const G=window.RelativeGrammar;const r=lastResult||(G&&G.analyze(state.values));if(!r)return;
 const status=$('en-status'),kind=$('en-kind');
 if(status){status.textContent=r.valid?'成立':'不成立';status.className=r.valid?'ok':'bad';}
 if(kind)kind.textContent=r.comma?'非限制性':'限制性';
 const sent=$('en-sentence');
 if(sent){
  let html=enEsc(r.sentence);const clause=enEsc(r.clause),ante=enEsc(r.antecedentWord);
  const ci=html.indexOf(clause);if(ci>=0)html=html.slice(0,ci)+'<span class="cl'+(r.valid?'':' bad')+'">'+clause+'</span>'+html.slice(ci+clause.length);
  const ai=html.indexOf(ante);if(ai>=0)html=html.slice(0,ai)+'<span class="ant">'+ante+'</span>'+html.slice(ai+ante.length);
  sent.innerHTML=html;sent.classList.toggle('bad',!r.valid);
 }
 const rule=$('en-rule');if(rule)rule.textContent=r.rule+(r.valid?'':'  ·  '+r.explanation);
 const host=$('en-matrix');
 if(host&&G){
  host.classList.add('en-matrix');
  if(!host.dataset.built){
   const rows=G.ANTECEDENT_OPTIONS.map(o=>o[0]);
   let h='<div class="hd"></div>'+G.ROLES.map(k=>'<div class="hd">'+enEsc(G.ROLE_LABELS[k])+'</div>').join('');
   for(const a of rows){h+='<div class="rowlab">'+enEsc(G.ANTECEDENTS[a].label)+'</div>';G.MATRIX[a].forEach((t,ci)=>{h+='<div class="cell'+(t==='—'?' dim':'')+'" data-row="'+a+'" data-col="'+G.ROLES[ci]+'">'+enEsc(t)+'</div>';});}
   host.innerHTML=h;host.dataset.built='1';
  }
  for(const cell of host.querySelectorAll('.cell')){const on=cell.dataset.row===r.matrixRow&&cell.dataset.col===r.matrixCol;cell.classList.toggle('on',on);cell.classList.toggle('bad',on&&!r.valid);}
 }
 const d=c.getContext('2d'),W=c.width,H=c.height;d.clearRect(0,0,W,H);
 const bg=d.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#0e1a24');bg.addColorStop(1,'#081018');d.fillStyle=bg;d.fillRect(0,0,W,H);
 d.strokeStyle='rgba(130,190,210,.08)';d.lineWidth=1;for(let x=16;x<W;x+=28){d.beginPath();d.moveTo(x,0);d.lineTo(x,H);d.stroke();}for(let y=16;y<H;y+=28){d.beginPath();d.moveTo(0,y);d.lineTo(W,y);d.stroke();}
 d.strokeStyle=r.valid?'rgba(90,200,150,.5)':'rgba(200,90,80,.6)';d.lineWidth=2;d.strokeRect(5,5,W-10,H-10);
 d.fillStyle='rgba(230,245,250,.55)';d.font='600 11px "Segoe UI",sans-serif';d.fillText('MAIN CLAUSE',184,32);d.fillText('RELATIVE CLAUSE',258,102);
 // antecedent chip
 d.fillStyle='rgba(231,177,92,.16)';d.strokeStyle='#e7b15c';d.lineWidth=1.6;d.beginPath();d.roundRect(18,50,152,48,9);d.fill();d.stroke();
 d.fillStyle='#ffd27a';d.font='600 15px "Cambria",serif';d.fillText(r.antecedentWord.length>15?r.antecedentWord.slice(0,14)+'…':r.antecedentWord,30,80);
 d.fillStyle='rgba(231,177,92,.8)';d.font='10px "Segoe UI",sans-serif';d.fillText('ANTECEDENT · '+r.antecedentLabel,30,92);
 // main rail
 d.strokeStyle='rgba(190,210,220,.4)';d.lineWidth=2;d.beginPath();d.moveTo(178,74);d.lineTo(536,74);d.stroke();
 for(let x=186;x<536;x+=26){d.strokeStyle='rgba(190,210,220,.16)';d.beginPath();d.moveTo(x,70);d.lineTo(x,78);d.stroke();}
 // gap
 d.setLineDash([5,4]);d.strokeStyle=r.valid?'#e7b15c':'#c85a4a';d.strokeRect(264,52,118,44);d.setLineDash([]);
 d.fillStyle='rgba(255,210,122,.7)';d.font='11px "Microsoft YaHei",sans-serif';d.fillText(r.pronoun+' → 从句',288,79);
 // clause card
 d.fillStyle='rgba(124,231,255,.07)';d.strokeStyle=r.valid?'#7ce7ff':'#c85a4a';d.beginPath();d.roundRect(248,112,280,48,9);d.fill();d.stroke();
 d.fillStyle='#7ce7ff';d.font='600 14px "Cambria",serif';const cw=d.measureText(r.pronoun).width;d.fillText(r.pronoun,262,142);
 d.fillStyle='#d9edf4';d.font='14px "Cambria",serif';d.fillText(r.clause.slice(r.pronoun.length).trim(),266+cw,142);
 if(r.comma){d.fillStyle='#e06aab';d.font='700 22px "Cambria",serif';d.fillText(',',244,142);d.fillText(',',W-34,142);}
 // connector
 d.strokeStyle=r.valid?'rgba(231,177,92,.7)':'rgba(200,90,80,.6)';d.lineWidth=1.6;d.beginPath();d.moveTo(168,74);d.bezierCurveTo(206,74,212,136,246,136);d.stroke();
 d.fillStyle='rgba(231,177,92,.8)';d.beginPath();d.arc(168,74,3.4,0,7);d.fill();
 // role + validity
 d.fillStyle='rgba(255,255,255,.08)';d.beginPath();d.roundRect(444,18,96,26,7);d.fill();
 d.fillStyle='#f2dfb4';d.font='600 12px "Microsoft YaHei",sans-serif';d.fillText(r.roleLabel,458,35);
 d.fillStyle=r.valid?'#7fe0b0':'#ff9a8a';d.font='700 13px "Microsoft YaHei",sans-serif';d.fillText(r.valid?'成立':'不成立',470,62);
}
