(function(){
 'use strict';
 const $=id=>document.getElementById(id);
 function setBar(el,pct){if(el)el.style.width=Math.max(0,Math.min(100,pct))+'%';}
 window.updateBioValves=function(result,state){
  if(!result||!result.factors)return;
  const v=state.values,factors=result.factors;
  const rows=document.querySelectorAll('#bio-valves .bio-valve');
  rows.forEach(row=>{
   const key=row.dataset.valve,f=factors[key];
   const pct=Math.max(0,Math.min(100,Math.round((f||0)*100)));
   row.style.setProperty('--open',pct+'%');
   const fill=row.querySelector('.bv-fill');setBar(fill,pct);
   const out=row.querySelector('output');
   if(key==='temp')out.textContent=Math.round(v.temp)+' °C';
   else if(key==='light')out.textContent=v.light===0?'无光':pct+'%';
   else out.textContent=(key==='co2'?v.co2:v.water)===0?'断供':pct+'%';
   row.classList.toggle('limiting',result.limit===key);
  });
  const limit=$('bio-limit');
  if(limit){
   limit.textContent=result.limit==='none'?'无单一限制':'卡位：'+result.limitLabel;
   limit.classList.toggle('limited',result.limit!=='none');
  }
  const buffer=$('pool-carrier'),c3=$('pool-c3'),c5=$('pool-c5');
  if(buffer){setBar(buffer.querySelector('.bp-track i'),result.buffer*100);buffer.querySelector('output').textContent=Math.round(result.buffer*100)+'%';}
  if(c3){setBar(c3.querySelector('.bp-track i'),result.c3);c3.querySelector('output').textContent=Math.round(result.c3)+'%';}
  if(c5){setBar(c5.querySelector('.bp-track i'),result.c5);c5.querySelector('output').textContent=Math.round(result.c5)+'%';}
  const hint=$('bio-hint');
  if(hint){
   let text;
   if(v.light===0)text='<strong>无光：</strong>水的光解与 O₂ 停止；ATP/NADPH 耗尽后，碳反应也停止。';
   else if(v.water===0)text='<strong>缺水：</strong>水的光解受阻，光反应受限；O₂ 停止产生。';
   else if(v.co2===0)text='<strong>CO₂ = 0：</strong>碳反应与糖输出为 0；光反应仍在跑，缓冲池积累后降到约 30%，不是瞬间归零。';
   else if(v.temp>=42)text='<strong>高温：</strong>碳反应相关酶活性下降，速率回落——不是温度越高越好。';
   else if(result.limit!=='none')text='当前最小项是 <strong>'+result.limitLabel+'</strong>；继续提高其他因素不能替代它。';
   else text='四个因素均较充足；调低任一项，观察节流阀把哪一项卡住。';
   hint.innerHTML=text;
  }
 };
})();
