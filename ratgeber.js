document.querySelectorAll('[data-calc]').forEach(box=>{
 const site=box.dataset.calc==='site';
 const factors=site?[1,1,2]:[1,3,3];
 const out=box.querySelector('output');
 const fields=box.querySelectorAll('input');
 function update(){
  const total=Array.from(fields).reduce((sum,input,i)=>sum+input.valueAsNumber*factors[i],0);
  out.textContent=Array.from(fields).every(input=>input.validity.valid)&&Number.isFinite(total)?(site?'Drei Jahre':'Drei Monate')+' · CHF '+total.toLocaleString('de-CH',{maximumFractionDigits:2}):'Bitte gib gültige Beträge ab CHF 0 ein.';
 }
 box.addEventListener('input',update);update();
});