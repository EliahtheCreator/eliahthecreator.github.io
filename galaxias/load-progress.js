// Release on an aligned orbit boundary after the resources are ready.
export function stageProgress(loader,stages){
  let ready=false,finishing=false;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const observer=new IntersectionObserver(([entry])=>{
    loader.classList.toggle('loader-visible',entry.isIntersecting);
  });
  observer.observe(loader);
  function finish(){
    if(!ready||finishing)return;
    finishing=true;
    observer.disconnect();
    reduced.removeEventListener('change',motionPreference);
    if(!loader.closest('#scene') || reduced.matches){loader.remove();return;}
    loader.classList.add('revealing-scene');
    const reveal=loader.animate([{opacity:1,offset:0},{opacity:1,offset:.5},{opacity:0}],
      {duration:1200,easing:'ease-in-out',fill:'forwards'});
    reveal.finished.then(()=>loader.remove(),()=>loader.remove());
  }
  function motionPreference(){if(reduced.matches)finish();}
  reduced.addEventListener('change',motionPreference);
  loader.querySelector('.ring-3').addEventListener('animationiteration',event=>{
    if(event.animationName==='outer-flip')finish();
  });
  return function report(completed){
    if(finishing||ready)return;
    loader.querySelector('output').textContent=Math.round(100*completed/stages.length)+'%';
    loader.querySelector('.load-readout span').textContent=stages[Math.min(completed,stages.length-1)];
    ready=completed===stages.length;
    motionPreference();
  };
}
