import * as THREE from '../three.module.js';
import {createSky} from '../sky.js?v=42';
const topics=[
  ['Life','旅行时我喜欢收集车站的声音。回家后，把它们剪成三分钟的声音明信片。','#f8cd82',21],
  ['Projects','《潮汐手记》是一组海岸观察插画。每张画都记录同一片礁石在不同潮位下的形状。','#86b9c6',25],
  ['Thinking','画同一个地方十遍，第十遍会看见什么？这是我最近带去散步的问题。','#b6a3d0',16],
  ['Education','我学习视觉传达，也在练习用交互设计讲故事。','#a1c29a',19]
];
const sky=document.querySelector('#sky'),orbits=document.querySelector('#orbits'),panel=document.querySelector('article');
const camera=new THREE.PerspectiveCamera(45,1,.1,20);
let background;
try{background=createSky(sky);}catch(error){console.warn('Sky rendering unavailable',error);}
const moons=topics.map(([name,copy,color,size],i)=>{
  const orbit=document.createElement('div'),button=document.createElement('button');
  orbit.className='orbit';button.className='moon';button.style.setProperty('--tint',color);button.style.setProperty('--size',size+'px');
  const label=document.createElement('span');label.textContent=name;
  button.append(document.createElement('i'),label);orbits.append(orbit,button);
  button.onclick=()=>{panel.querySelector('h2').textContent=name;panel.querySelector('p').textContent=copy;panel.hidden=false;panel.querySelector('button').focus();};
  return {orbit,button};
});
document.querySelector('#close').onclick=()=>{panel.hidden=true;};
document.addEventListener('keydown',e=>{if(e.key==='Escape')panel.hidden=true;});
const theme=document.querySelector('#theme');theme.onchange=()=>{document.documentElement.dataset.themeMode=theme.value;};
let yaw=0,pitch=.32,lastPointer,phase=0,prev=0,lastSky=-Infinity,stopped=matchMedia('(prefers-reduced-motion:reduce)').matches;
const pause=document.querySelector('#pause');function sync(){pause.textContent=stopped?'继续运转':'暂停运转';pause.setAttribute('aria-pressed',String(stopped));}sync();
pause.onclick=()=>{stopped=!stopped;sync();};
sky.onpointerdown=e=>{if(e.target.closest('button,select,label,article'))return;lastPointer=[e.clientX,e.clientY];sky.setPointerCapture(e.pointerId);};
sky.onpointermove=e=>{if(!lastPointer)return;yaw+=(e.clientX-lastPointer[0])*.008;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lastPointer[1])*.005,.10,1.15);lastPointer=[e.clientX,e.clientY];};
sky.onpointerup=sky.onpointercancel=()=>{lastPointer=null;};
function frame(now){
  requestAnimationFrame(frame);
  if(!stopped)phase+=Math.min(.08,(now-prev)/1000)*.18;
  prev=now;const w=orbits.clientWidth,h=orbits.clientHeight,tilt=-Math.PI/15;
  camera.rotation.set(-pitch,yaw,0,'YXZ');
  if(background&&now-lastSky>65){background(camera,sky.clientHeight,1,.8);lastSky=now;}
  moons.forEach(({orbit,button},i)=>{
    const a=Math.min(w*.47,h*1.25)*(.34+i*.21),b=a*Math.sin(pitch),t=phase*(1-i*.12)+i*2.37+yaw;
    orbit.style.width=2*a+'px';orbit.style.height=2*b+'px';
    const x=a*Math.cos(t),y=b*Math.sin(t);
    button.style.left=(w/2+x*Math.cos(tilt)-y*Math.sin(tilt))+'px';
    button.style.top=(h/2+x*Math.sin(tilt)+y*Math.cos(tilt))+'px';
  });
}
requestAnimationFrame(frame);
