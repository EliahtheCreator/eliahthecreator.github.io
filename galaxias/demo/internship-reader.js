import { createAtmosphere } from '../planet-atmosphere.js';
import { bindDetailExit, revealDetailPanel } from '../detail-interaction.js?v=2';
import * as THREE from '../three.module.js';
import { internshipExperiences } from './internship-experiences.js?v=3';

export function createInternshipReader({sceneEl,camera,planet,lifeSystem,satellites,topics,getReturnView,renderContent=null}){
  const ui=document.createElement('section');ui.className='internship-reader';ui.hidden=true;ui.setAttribute('aria-label','实习经历');ui.dataset.reader='internship';
  ui.innerHTML='<button class="internship-reader-close" aria-label="返回实习小星系">×</button><header class="internship-entry-heading"><h3></h3><p></p></header><div class="internship-language-head"><span lang="en">English</span><span>中文</span></div><div class="internship-entry-body"></div>';
  sceneEl.append(ui);
  const label=document.createElement('div');label.className='internship-selected-label';label.hidden=true;label.innerHTML='<strong></strong><small></small><p>拖动鼠标可改变视角<br>按住 Shift 并滚动滑轮可返回小星系</p>';sceneEl.append(label);
  let phase='closed',index=0,yaw=0,pitch=0,distance=1,start=0;
  const fromPosition=new THREE.Vector3(),fromQuaternion=new THREE.Quaternion(),endPosition=new THREE.Vector3(),endQuaternion=new THREE.Quaternion(),look=camera.clone();
  const visibility=new Map();
  // The reader shows one close-up at a time, so reuse one shell for its satellites.
  const limb=createAtmosphere(1);
  const rimColors={Artificial:0xa9a8a1,Methodology:0xc5ad89,Meridian:0xe3c141};
  const white=new THREE.Color(0xffffff);
  function destination(){
    const satellite=satellites[index],center=satellite.getWorldPosition(new THREE.Vector3());
    const direction=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));
    look.position.copy(center).add(direction);look.lookAt(center);
    const scale=distance*Math.tan(THREE.MathUtils.degToRad(camera.fov/2));
    const target=center.clone().addScaledVector(new THREE.Vector3(1,0,0).applyQuaternion(look.quaternion),scale*camera.aspect*.50).addScaledVector(new THREE.Vector3(0,1,0).applyQuaternion(look.quaternion),scale*.10);
    endPosition.copy(target).addScaledVector(direction,distance);look.position.copy(endPosition);look.lookAt(target);endQuaternion.copy(look.quaternion);
  }
  function transition(next){phase=next;start=performance.now();fromPosition.copy(camera.position);fromQuaternion.copy(camera.quaternion);}
  function close(){if(phase==='closed'||phase==='closing')return;limb.removeFromParent();ui.hidden=true;label.hidden=true;transition('closing');visibility.forEach((visible,o)=>o.visible=visible);}
  ui.querySelector('button').onclick=close;
  bindDetailExit(sceneEl,()=>phase==='opening'||phase==='open',close);
  return{
    get active(){return phase!=='closed';},close,
    open(i){
      if(phase!=='closed')return;index=i;
      if(renderContent)renderContent(topics[i],ui);
      else{
      const record=internshipExperiences[topics[i].name];
      ui.querySelector('h3').textContent=topics[i].name;
      ui.querySelector('.internship-entry-heading p').textContent=topics[i].hoverLabel;
      const body=ui.querySelector('.internship-entry-body');body.replaceChildren();
      record.en.forEach((en,j)=>{const row=document.createElement('div');row.className='internship-translation-row';const english=document.createElement('p'),chinese=document.createElement('p');english.lang='en';english.textContent=en;chinese.lang='zh-CN';chinese.textContent=record.zh[j];row.append(english,chinese);body.append(row);});
      }
      label.querySelector('strong').textContent=topics[i].name;label.querySelector('small').textContent=topics[i].note||'';
      visibility.clear();[planet,...lifeSystem.children].forEach(o=>visibility.set(o,o.visible));
      planet.visible=false;lifeSystem.children.forEach(o=>o.visible=o===satellites[i]);
      const moon=satellites[i],topic=topics[i];
      limb.scale.setScalar(moon.geometry.parameters.radius*1.038);
      limb.material.uniforms.tint.value.set(rimColors[topic.name]??topic.color??0xffffff).lerp(white,.27);
      moon.add(limb);
      const offset=camera.position.clone().sub(satellites[i].getWorldPosition(new THREE.Vector3())).normalize();yaw=Math.atan2(offset.x,offset.z);pitch=Math.asin(THREE.MathUtils.clamp(offset.y,-1,1));
      distance=satellites[i].geometry.parameters.radius/(Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*.30);
      ui.scrollTop=0;ui.hidden=false;label.hidden=false;sceneEl.classList.add('internship-reading');transition('opening');
      revealDetailPanel(ui);
    },
    rotate(dx,dy){if(phase==='closed'||phase==='closing')return;phase='open';yaw-=dx*.006;pitch=THREE.MathUtils.clamp(pitch+dy*.006,-1.4,1.4);},
    zoom(delta){if(phase==='closed'||phase==='closing')return;distance*=Math.exp(delta*.001);distance=THREE.MathUtils.clamp(distance,.18,satellites[index].geometry.parameters.radius/(Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*.15));},
    update(){
      if(phase==='closed')return;
      if(phase==='closing'){const target=getReturnView();endPosition.copy(target.position);endQuaternion.copy(target.quaternion);}else destination();
      if(phase==='opening'||phase==='closing'){
        const t=matchMedia('(prefers-reduced-motion:reduce)').matches?1:Math.min(1,(performance.now()-start)/1000),e=t*t*(3-2*t);
        camera.position.lerpVectors(fromPosition,endPosition,e);camera.quaternion.slerpQuaternions(fromQuaternion,endQuaternion,e);
        if(t===1){if(phase==='closing'){phase='closed';sceneEl.classList.remove('internship-reading');}else phase='open';}
      }else{camera.position.copy(endPosition);camera.quaternion.copy(endQuaternion);}
      camera.updateMatrixWorld();
      const point=satellites[index].getWorldPosition(new THREE.Vector3()),depth=-point.clone().applyMatrix4(camera.matrixWorldInverse).z;
      point.project(camera);const pad=Number(sceneEl.dataset.renderPad||0),r=satellites[index].geometry.parameters.radius;
      label.style.left=(point.x+1)*sceneEl.clientWidth/2+'px';label.style.top=((1-point.y)*(sceneEl.clientHeight+pad)/2-pad+r/(2*depth*Math.tan(THREE.MathUtils.degToRad(camera.fov/2)))*sceneEl.clientHeight+18)+'px';
    }
  };
}
