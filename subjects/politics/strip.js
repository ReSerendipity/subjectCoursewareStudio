function updateReproductionStrip(){
 const i=state.stage,map={1:'production',2:'distribution',3:'exchange',4:'consumption'};
 document.querySelectorAll('#reprod-strip .node').forEach(el=>{
  const node=el.dataset.node;
  el.classList.toggle('on',i===0||i===6||node===map[i]);
  el.classList.toggle('hot',i===5);
 });
 const back=document.querySelector('#reprod-strip .back');
 if(back)back.classList.toggle('on',i===5||i===6);
}
