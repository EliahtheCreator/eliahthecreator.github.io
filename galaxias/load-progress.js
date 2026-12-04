// Percentages count completed loading stages, independent of transfer size.
export function stageProgress(loader,stages){
  return function report(completed){
    loader.querySelector('output').textContent=Math.round(100*completed/stages.length)+'%';
    loader.querySelector('.load-readout span').textContent=stages[Math.min(completed,stages.length-1)];
    if(completed===stages.length)requestAnimationFrame(()=>requestAnimationFrame(()=>loader.remove()));
  };
}
