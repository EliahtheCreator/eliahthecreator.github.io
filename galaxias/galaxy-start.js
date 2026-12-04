const scene=document.querySelector('#scene');
const loader=scene.querySelector('.galaxy-loader');
let loading, ready=false, destination;
function queueDestination(event){
  if(ready)return;
  destination=event.detail;
  scene.scrollIntoView({block:'center',behavior:'smooth'});
  start();
}
window.addEventListener('open-planet',queueDestination);
async function load(){
  try {
    await import('./scene3d.js?v=142');
    ready=true;
    window.removeEventListener('open-planet',queueDestination);
    if(destination!==undefined)window.dispatchEvent(new CustomEvent('open-planet',{detail:destination}));
  }catch(error){
    loader.replaceChildren(document.createTextNode('星系未能加载，请刷新后重试。'));
    console.error(error);
  }
}
function start(){return loading??=load();}
scene.addEventListener('galaxy-first-frame',()=>loader.remove(),{once:true});
const near=new IntersectionObserver(entries=>{
  if(entries.some(entry=>entry.isIntersecting)){near.disconnect();start();}
},{rootMargin:'100px 0px'});
near.observe(scene);
if(!matchMedia('(pointer:coarse)').matches)start();
