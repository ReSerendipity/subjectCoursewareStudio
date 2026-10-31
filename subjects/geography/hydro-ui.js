function hydroLive(){return window.HydroModel.sample(state.values);}
function updateHydroUI(){
  const live=hydroLive(),p=live.P,runoff=live.runoff,infiltration=live.infiltration;
  const share=p>.001?infiltration/p*100:Number(state.values.permeability);
  const ro=document.getElementById('split-runoff-bar'),inf=document.getElementById('split-infil-bar');
  if(ro)ro.style.width=Math.max(0,Math.min(100,100-share))+'%';
  if(inf)inf.style.width=Math.max(0,Math.min(100,share))+'%';
  const set=(id,text)=>{const el=document.getElementById(id);if(el)el.textContent=text;};
  set('split-runoff-pct',Math.round(100-share)+'%');
  set('split-infil-pct',Math.round(share)+'%');
  set('split-runoff-val',runoff.toFixed(1));
  set('split-infil-val',infiltration.toFixed(1));
  const isCycle=base.id==='geography'&&state.stage===7;
  const chips=document.getElementById('cycle-chips');
  if(chips){chips.hidden=!isCycle;const mode=state.cycle||'all';chips.querySelectorAll('[data-cycle]').forEach(b=>{const on=mode==='all'||mode===b.dataset.cycle;b.setAttribute('aria-pressed',String(on));b.classList.toggle('on',on);});}
}
function bindHydroUI(){
  const chips=document.getElementById('cycle-chips');
  if(!chips)return;
  chips.querySelectorAll('[data-cycle]').forEach(b=>b.addEventListener('click',()=>{
    state.cycle=state.cycle===b.dataset.cycle?'all':b.dataset.cycle;
    if(model&&model.update)model.update(state.elapsed,0,state);
    updateHydroUI();
    beep(620);
  }));
}
bindHydroUI();
updateHydroUI();
