import { keywordTopics, internshipTopics, explorationTopics, lifeTopics } from './satellite-topics.js?v=2';
import { renderExplorationContent } from './exploration-reader.js?v=2';
import { createInternshipReader } from './internship-reader.js?v=7';
import { createUranusSurface, createExplorationSurface, createIcyMoonSurface, createMoonSurface } from '../planet-surface.js?v=7';
import { createInternshipSurfaces, addInkstoneRing } from './internship-satellites.js?v=8';
import { universeMotion } from '../universe-motion.js?v=2';
import * as THREE from '../three.module.js';
import { createDrawingGallery } from './drawing-gallery.js?v=25';
import { createTravelGallery } from './travel-gallery.js?v=29';

export function createLifeFocus({ sceneEl, camera, planet, system, kind='life' }) {
  const keywords=kind==='keywords',internship=kind==='internship',exploration=kind==='exploration',isLife=kind==='life';
  const detailedPrimary=internship||exploration;
  const defaultViewingDistance=keywords?2.15:internship?2.9:exploration?1.75:1.65;
  const primaryName=keywords?'Mira-2B':internship?'Mira-4D':exploration?'Mira-3C':'Mira-1A';
  const systemTitle=keywords?'Keywords · 我的关键词':internship?'Internship · 实习经历':exploration?'Exploration · 探索与积累':'Life · 我热爱的事';
  let phase = 'overview';
  let transitionStart = 0;
  let lastFrame = performance.now();
  let savedView;
  let startPosition = new THREE.Vector3();
  let startQuaternion = new THREE.Quaternion();
  let endPosition = new THREE.Vector3();
  let endQuaternion = new THREE.Quaternion();
  let viewingDistance = defaultViewingDistance;
  let orbitTime = 0;
  let previousOrbitalAngle = 0;
  const orbitalAxis = new THREE.Vector3(0,1,0);
  let dragging = false;
  let hoveringSatellite = false;
  const viewDirection = new THREE.Vector3();
  const lookCamera = camera.clone();
  const originalVisibility = new Map();
  const lightIntensities = new Map();
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const panel = document.createElement('div');
  panel.className = 'life-focus-ui';panel.dataset.system=kind;
  panel.hidden = true;
  panel.innerHTML = '<button class="life-back">← 返回星系</button><div class="life-heading"><h3>Life · 我热爱的事</h3><p>拖拽旋转小星系 · 点击卫星探索</p></div><div class="life-surface-notes"></div><div class="life-primary-note">Mira-1A</div><aside class="life-content" hidden><button class="life-content-close" aria-label="关闭卫星内容">×</button><small class="life-content-id"></small><h4></h4><p>这里将放置这颗卫星对应的具体内容，等待你的故事。</p></aside>';
  panel.querySelector('.life-heading h3').textContent=systemTitle;
  panel.querySelector('.life-primary-note').textContent=primaryName;
  sceneEl.append(panel);
  const lifeSystem = new THREE.Group();
  lifeSystem.name=kind+'-satellite-system';
  lifeSystem.visible = false;
  system.add(lifeSystem);
  const satelliteRadii = keywords?[.48,.68,.88,1.08]:internship?[.96,1.26,1.56,1.86]:exploration?[.50,.82]:[.46,.65,.85];
  let icyMoonSurfaces,satelliteSurfaces,primarySurfaces;
  function prepareSurfaces(){
    if(keywords||isLife){
      if(satellites[0].material.map)return;
      const loader=new THREE.TextureLoader();
      const surfaces=keywords?['ocean','ochre','ice','pearl']:['bragi','hermodr','huginn'];
      surfaces.forEach((name,index)=>{
        const moon=satellites[index],map=loader.load('../assets/'+(keywords?'keywords':'life')+'/'+name+'.webp');
        map.colorSpace=THREE.SRGBColorSpace;
        moon.material.map=map;
        moon.material.color.set(0xffffff);
        moon.material.roughness=1;
        moon.material.needsUpdate=true;
      });
      satellites[0].rotation.z=-.29;
      return;
    }
    if(primarySurfaces)return;
    if(internship){
      satelliteSurfaces=createInternshipSurfaces();
      primarySurfaces=createUranusSurface();
    }else{
      const moon=satellites[0],surface=createMoonSurface();
      moon.geometry.dispose();
      moon.geometry=new THREE.SphereGeometry(satelliteTopics[0].radius,96,64);
      surface.apply(moon.geometry);
      moon.material.map=surface.map;moon.material.bumpMap=surface.bumpMap;
      moon.material.bumpScale=satelliteTopics[0].radius*.075;
      icyMoonSurfaces=createIcyMoonSurface();
      primarySurfaces=createExplorationSurface();
    }
  }
  const detailedMaterial=detailedPrimary?planet.material.clone():null;
  const detailedGeometry=detailedPrimary?new THREE.SphereGeometry(planet.geometry.parameters.radius,96,64):null;
  function updateDetailedPrimary(){
    if(!detailedPrimary)return;
    const astra=document.documentElement.dataset.themeMode==='astra';
    const map=primarySurfaces[astra?0:1];
    if(detailedMaterial.map!==map){detailedMaterial.map=map;detailedMaterial.needsUpdate=true;}
    detailedMaterial.color.set(0xffffff);detailedMaterial.roughness=1.;detailedMaterial.metalness=0;
    detailedMaterial.emissive.set(0xffffff);detailedMaterial.emissiveMap=map;detailedMaterial.emissiveIntensity=exploration?.015:.045;
  }
  const satelliteTopics=keywords?keywordTopics:internship?internshipTopics:exploration?explorationTopics:lifeTopics;
  const satellites = satelliteRadii.map((radius,index)=>{
    const material = new THREE.MeshStandardMaterial({color:0xc9c2ad,roughness:.8});
    const satellite = new THREE.Mesh(new THREE.SphereGeometry(!isLife?satelliteTopics[index].radius:.027+index*.005,32,24),material);
    satellite.name=satelliteTopics[index].name;
    if(keywords&&index===3){
      const radius=satellite.geometry.parameters.radius;
      const belt=new THREE.Group();belt.rotation.set(.94,.18,-.32);
      for(const [inner,outer,color] of [[1.24,1.51,0xb4a797],[1.54,1.89,0xe0d2b9],[1.94,2.06,0xc8bbaa]]){
        belt.add(new THREE.Mesh(new THREE.RingGeometry(radius*inner,radius*outer,80),
          new THREE.MeshStandardMaterial({color,side:THREE.DoubleSide,roughness:1})));
      }
      satellite.add(belt);
    }
    if(internship&&satelliteTopics[index].ring)addInkstoneRing(satellite);
    lifeSystem.add(satellite);
    const points=[];
    for(let step=0;step<=180;step++){
      const angle=step/180*Math.PI*2;
      points.push(new THREE.Vector3(Math.cos(angle)*radius,Math.sin(angle)*radius*.50,Math.sin(angle)*radius*.25));
    }
    lifeSystem.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(points),
      new THREE.LineBasicMaterial({color:0xaaaaaa,transparent:true,opacity:.28})));
    return satellite;
  });
  let travelGallery;
  const returnCamera=camera.clone();
  function getReturnView(){returnCamera.position.copy(planet.position).addScaledVector(viewDirection,viewingDistance);returnCamera.lookAt(planet.position);return returnCamera;}
  const internshipReader=detailedPrimary?createInternshipReader({sceneEl,camera,planet,lifeSystem,satellites,topics:satelliteTopics,getReturnView,renderContent:exploration?renderExplorationContent:null}):null;
  const drawingGallery = !isLife?null:createDrawingGallery({sceneEl,camera,system,panel,getReturnView});
  const thinkingGallery = !isLife?null:createDrawingGallery({sceneEl,camera,system,panel,getReturnView,kind:'thinking'});
  const activeGallery=()=>drawingGallery?.active?drawingGallery:thinkingGallery?.active?thinkingGallery:null;
  const detail = panel.querySelector('.life-content');
  let pinnedKeyword=-1;
  function openSatellite(index,pointerType) {
    if(phase!=='focused')return;
    if(keywords){
      hoveredSatellite=index;
      lastSatelliteHover=performance.now();
      pinnedKeyword=(pointerType==='touch'||(!pointerType&&matchMedia('(pointer:coarse)').matches))?index:-1;
      return;
    }
    if(!isLife){detail.hidden=true;internshipReader.open(index);return;}
    if(isLife&&index===0){detail.hidden=true;drawingGallery.open();return;}
    if(isLife&&index===1){detail.hidden=true;(travelGallery??=createTravelGallery()).open();return;}
    if(isLife&&index===2){detail.hidden=true;thinkingGallery.open();return;}
    detail.hidden=false;
    detail.querySelector('.life-content-id').textContent=systemTitle+' · '+String(index+1).padStart(2,'0');
    detail.querySelector('h4').textContent=satelliteTopics[index].title+(satelliteTopics[index].subtitle?' · '+satelliteTopics[index].subtitle:'');
  }
  panel.querySelector('.life-content-close').onclick=()=>{detail.hidden=true;};
  const notes=satellites.map((satellite,index)=>{
    const element=document.createElement('button');
    element.className='life-surface-note life-satellite-note';
    element.innerHTML='<span>'+satelliteTopics[index].name+'</span>'+(satelliteTopics[index].note?'<small>'+satelliteTopics[index].note+'</small>':'');
    element.setAttribute('aria-label', satelliteTopics[index].name+' · '+satelliteTopics[index].subtitle);
    element.onclick=e=>openSatellite(index,e.pointerType);
    element.addEventListener('pointerenter',()=>{hoveringSatellite=true;});
    element.addEventListener('pointerleave',()=>{hoveringSatellite=false;});
    panel.querySelector('.life-surface-notes').append(element);
    const tooltip=document.createElement('button');
    tooltip.className='life-surface-note life-satellite-tooltip';
    if(internship){const [heading,date]=satelliteTopics[index].hoverLabel.split('\n');const text=document.createElement('span'),period=document.createElement('small');text.textContent=heading;period.textContent=date;tooltip.append(text,period);}
    else tooltip.innerHTML='<span>'+satelliteTopics[index].title+'</span><small>'+satelliteTopics[index].subtitle+'</small>';
    tooltip.onclick=e=>openSatellite(index,e.pointerType);
    for(const target of [element,tooltip]) {
      target.addEventListener('pointerenter',()=>{hoveringSatellite=true;hoveredSatellite=index;});
      target.addEventListener('pointerleave',()=>{hoveringSatellite=false;});
      target.addEventListener('focus',()=>{hoveredSatellite=index;});
    }
    panel.querySelector('.life-surface-notes').append(tooltip);
    return {satellite,element,tooltip};
  });
  const pickRay = new THREE.Raycaster();
  const pickPointer = new THREE.Vector2();
  const dragStart = new THREE.Vector2();
  let hoveredSatellite = -1;
  let lastSatelliteHover = 0;
  let pointerInside = false;
  sceneEl.addEventListener('pointerdown',event=>{
    dragging=true;
    dragStart.set(event.clientX,event.clientY);
  });
  sceneEl.addEventListener('pointerup',event=>{
    dragging=false;
    if(internshipReader?.active||activeGallery()||phase!=='focused'||event.target.closest('button,.internship-reader')||Math.hypot(event.clientX-dragStart.x,event.clientY-dragStart.y)>6)return;
    const bounds=sceneEl.querySelector('canvas').getBoundingClientRect();
    pickPointer.set((event.clientX-bounds.left)/bounds.width*2-1,-(event.clientY-bounds.top)/bounds.height*2+1);
    pickRay.setFromCamera(pickPointer,camera);
    const hits=pickRay.intersectObjects([planet,...satellites],false);
    if(hits.length && hits[0].object!==planet)openSatellite(satellites.indexOf(hits[0].object),event.pointerType);
    else if(keywords){pinnedKeyword=-1;hoveredSatellite=-1;}
  });
  sceneEl.addEventListener('pointercancel',()=>{dragging=false;});
  sceneEl.addEventListener('pointermove',event=>{
    const bounds=sceneEl.querySelector('canvas').getBoundingClientRect();
    pickPointer.set((event.clientX-bounds.left)/bounds.width*2-1,-(event.clientY-bounds.top)/bounds.height*2+1);
    pointerInside=true;
  });
  sceneEl.addEventListener('pointerleave',()=>{pointerInside=false;hoveredSatellite=-1;});
  function beginTransition(nextPhase) {
    phase = nextPhase;
    transitionStart = performance.now();
    startPosition.copy(camera.position);
    startQuaternion.copy(camera.quaternion);
  }
  function enter() {
    if(phase !== 'overview') return;
    pinnedKeyword=-1;hoveredSatellite=-1;
    prepareSurfaces();
    viewingDistance=defaultViewingDistance;
    if(detailedPrimary){
      planet.userData.originalSubsystemMaterial=planet.material;
      planet.userData.originalSubsystemGeometry=planet.geometry;
      planet.userData.detailedSubsystem=true;
      updateDetailedPrimary();planet.material=detailedMaterial;planet.geometry=detailedGeometry;
    }
    savedView = { position: camera.position.clone(), quaternion: camera.quaternion.clone(), rotation: planet.quaternion.clone() };
    originalVisibility.clear();
    lightIntensities.clear();
    system.children.filter(object=>object.isLight).forEach(light=>lightIntensities.set(light,light.intensity));
    system.children.forEach(object => originalVisibility.set(object,object.visible));
    viewDirection.copy(planet.position).negate().normalize().applyAxisAngle(new THREE.Vector3(0,1,0),.6);
    endPosition.copy(planet.position).addScaledVector(viewDirection,viewingDistance);
    lookCamera.position.copy(endPosition);
    lookCamera.lookAt(planet.position);
    endQuaternion.copy(lookCamera.quaternion);
    // Orient the floating content toward the incoming camera.
    const facing = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),viewDirection);
    planet.quaternion.copy(facing);
    if(exploration)planet.rotateZ(THREE.MathUtils.degToRad(32));
    lifeSystem.position.copy(planet.position);
    lifeSystem.quaternion.copy(facing);
    lifeSystem.visible=false;
    orbitTime=0;
    previousOrbitalAngle=Math.atan2(planet.position.z,planet.position.x);
    detail.hidden=true;

    panel.hidden = false;
    sceneEl.classList.add('life-focused');
    beginTransition('entering');
    sceneEl.scrollIntoView({behavior: reduceMotion.matches ? 'instant' : 'smooth',block:'center'});
  }
  function exit() {
    if(internshipReader?.active){internshipReader.close();return;}
    if(activeGallery()){activeGallery().exit();return;}
    if(phase==='overview'||phase==='leaving') return;
    endPosition.copy(savedView.position);
    endQuaternion.copy(savedView.quaternion);
    originalVisibility.forEach((visible,object) => { object.visible=visible; });
    detail.hidden=true;
    panel.classList.remove('ready');
    beginTransition('leaving');
  }
  panel.querySelector('.life-back').onclick=exit;
  window.addEventListener('keydown',event=>{if(event.key==='Escape')exit();});

  function update() {
    const now=performance.now(),delta=Math.min((now-lastFrame)/1000,.05);
    lastFrame=now;
    const motionDelta=universeMotion.paused ? 0 : delta;
    const gallery=activeGallery();
    if(phase==='overview') return;
    if(detailedPrimary)updateDetailedPrimary();
    lifeSystem.position.copy(planet.position);
    const orbitalAngle=Math.atan2(planet.position.z,planet.position.x);
    const orbitalDelta=Math.atan2(Math.sin(orbitalAngle-previousOrbitalAngle),Math.cos(orbitalAngle-previousOrbitalAngle));
    previousOrbitalAngle=orbitalAngle;
    if(phase!=='leaving') {
      viewDirection.applyAxisAngle(orbitalAxis,-orbitalDelta);
    }
    if(phase==='entering') {
      endPosition.copy(planet.position).addScaledVector(viewDirection,viewingDistance);
      lookCamera.position.copy(endPosition);
      lookCamera.lookAt(planet.position);
      endQuaternion.copy(lookCamera.quaternion);
    }
    if(!gallery){
    if(phase==='entering' ||phase==='leaving') {
      const progress=reduceMotion.matches ? 1 : Math.min((now-transitionStart)/2200,1);
      const eased=progress*progress*progress*(progress*(progress*6-15)+10);
      camera.position.lerpVectors(startPosition,endPosition,eased);
      camera.quaternion.slerpQuaternions(startQuaternion,endQuaternion,eased);
      const offset=phase==='entering' ? 1-eased : eased;
      lightIntensities.forEach((intensity,light)=>{
        light.intensity=THREE.MathUtils.lerp(intensity*.12,intensity,offset);
      });
      camera.setViewOffset(sceneEl.clientWidth,sceneEl.clientHeight,0,Math.min(30,sceneEl.clientHeight*.045)*offset-Number(sceneEl.dataset.renderPad||0),sceneEl.clientWidth,sceneEl.clientHeight+Number(sceneEl.dataset.renderPad||0));
      if(phase==='entering' && progress>.45) system.children.forEach(object=>{object.visible=object===planet||object===lifeSystem||object.isLight===true;});
      if(progress===1) {
        if(phase==='entering') { phase='focused'; panel.classList.add('ready'); }
        else {
          phase='overview';panel.hidden=true;
          sceneEl.classList.remove('life-focused');
          planet.quaternion.copy(savedView.rotation);
          if(detailedPrimary){
            planet.material=planet.userData.originalSubsystemMaterial;
            planet.geometry=planet.userData.originalSubsystemGeometry;
            planet.material.needsUpdate=true;
            planet.userData.detailedSubsystem=false;
          }

        }
      }
    } else {
      camera.position.copy(planet.position).addScaledVector(viewDirection,viewingDistance);
      camera.lookAt(planet.position);
      camera.setViewOffset(sceneEl.clientWidth,sceneEl.clientHeight,0,-Number(sceneEl.dataset.renderPad||0),sceneEl.clientWidth,sceneEl.clientHeight+Number(sceneEl.dataset.renderPad||0));
      planet.rotateY(motionDelta*.18);
    }
    }else if(phase==='focused'){planet.rotateY(motionDelta*.18);}
    if(phase==='focused'||phase==='entering'||phase==='leaving') {
      orbitTime+=motionDelta*.24;

    }
    satellites.forEach((satellite,index)=>{
      const angle=orbitTime*(1-index*.16)+index*Math.PI*2/satellites.length+.45;
      const radius=satelliteRadii[index];
      satellite.position.set(Math.cos(angle)*radius,Math.sin(angle)*radius*.50,Math.sin(angle)*radius*.25);
      satellite.rotateY(motionDelta*.25);
      const astra=document.documentElement.dataset.themeMode==='astra';
      if(internship){
        satellite.material.color.set(0xffffff);satellite.material.roughness=.94;
        const map=satelliteSurfaces[satelliteTopics[index].name][astra?0:1];
        if(satellite.material.map!==map){satellite.material.map=map;satellite.material.needsUpdate=true;}
      }else if(exploration){
        satellite.material.color.set(0xffffff);satellite.material.roughness=1.;
        if(index===1){const map=icyMoonSurfaces[astra?0:1];if(satellite.material.map!==map){satellite.material.map=map;satellite.material.needsUpdate=true;}}
      }

    });
    lifeSystem.updateMatrixWorld(true);
    if(internshipReader?.active){internshipReader.update();return;}
    if(gallery){gallery.update();return;}
    camera.updateMatrixWorld(true);
    planet.updateMatrixWorld(true);
    if(phase==='focused'&&pointerInside&&!dragging&&!hoveringSatellite){
      pickRay.setFromCamera(pickPointer,camera);
      const hits=pickRay.intersectObjects([planet,...satellites],false);
      const hitIndex=hits.length ? satellites.indexOf(hits[0].object) : -1;
      if(hitIndex>=0){hoveredSatellite=hitIndex;lastSatelliteHover=now;}
      else if(now-lastSatelliteHover>220)hoveredSatellite=-1;
    }
    const primaryNote = panel.querySelector('.life-primary-note');
    const primaryPosition = planet.getWorldPosition(new THREE.Vector3());
    const primaryDepth = -primaryPosition.clone().applyMatrix4(camera.matrixWorldInverse).z;
    const primaryPixel = primaryDepth*2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/sceneEl.clientHeight;
    primaryPosition.project(camera);
    primaryNote.style.left=((primaryPosition.x+1)*sceneEl.clientWidth/2)+'px';
    primaryNote.style.top=((1-primaryPosition.y)*(sceneEl.clientHeight+Number(sceneEl.dataset.renderPad||0))/2-Number(sceneEl.dataset.renderPad||0)+planet.geometry.parameters.radius/primaryPixel+14)+'px';
    primaryNote.style.opacity=phase==='focused'?'1':'0';
    notes.forEach(({satellite,element,tooltip},index)=>{
      const world=satellite.getWorldPosition(new THREE.Vector3());
      const distance=camera.position.distanceTo(world);
      pickRay.set(camera.position,world.clone().sub(camera.position).normalize());
      const occlusion=pickRay.intersectObject(planet,false);
      const position=world.project(camera);
      const visible=phase==='focused' && Math.abs(position.x)<.95 && Math.abs(position.y)<.94 &&
        !(occlusion.length && occlusion[0].distance<distance);
      element.style.opacity=visible?'1':'0';
      element.style.pointerEvents=visible?'auto':'none';
      element.tabIndex=visible ? 0 : -1;
      element.style.left=((position.x+1)*sceneEl.clientWidth/2)+'px';
      const depth=-satellite.getWorldPosition(new THREE.Vector3()).applyMatrix4(camera.matrixWorldInverse).z;
      const worldPerPixel=depth*2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))/sceneEl.clientHeight;
      element.style.transform=satelliteTopics[index].note?'translateX(-50%)':'';
      element.style.top=((1-position.y)*(sceneEl.clientHeight+Number(sceneEl.dataset.renderPad||0))/2-Number(sceneEl.dataset.renderPad||0)+satellite.geometry.parameters.radius/worldPerPixel+9)+'px';
      const showTooltip=visible && (pinnedKeyword>=0?pinnedKeyword:hoveredSatellite)===index;
      tooltip.style.opacity=showTooltip?'1':'0';
      tooltip.style.pointerEvents=showTooltip?'auto':'none';
      tooltip.tabIndex=showTooltip?0:-1;
      const tooltipX=(position.x+1)*sceneEl.clientWidth/2+30;
      tooltip.style.left=(!isLife?THREE.MathUtils.clamp(tooltipX,12,Math.max(12,sceneEl.clientWidth-tooltip.offsetWidth-12)):tooltipX)+'px';
      tooltip.style.top=((1-position.y)*(sceneEl.clientHeight+Number(sceneEl.dataset.renderPad||0))/2-Number(sceneEl.dataset.renderPad||0)-20)+'px';
    });
  }
  return {
    enter,exit,update,openSatellite,
    get topics(){return satelliteTopics;},
    get ready(){return phase==='focused'&&!internshipReader?.active&&!activeGallery();},
    leaveSatellite(){if(internshipReader?.active)internshipReader.close();else activeGallery()?.exit();},
    get active(){return phase!=='overview';},
    rotate(dx,dy) {
      if(internshipReader?.active){internshipReader.rotate(dx,dy);return;}
      if(activeGallery()){activeGallery().rotate(dx,dy);return;}
      if(phase!=='focused')return;
      const up=new THREE.Vector3(0,1,0).applyQuaternion(camera.quaternion);
      const right=new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion);
      viewDirection.applyAxisAngle(up,-dx*.006);
      viewDirection.applyAxisAngle(right,-dy*.006).normalize();
    },
    zoom(delta) {
      if(internshipReader?.active){internshipReader.zoom(delta);return;}
      if(activeGallery()){activeGallery().zoom(delta);return;}
      if(phase!=='focused')return;
      viewingDistance=THREE.MathUtils.clamp(viewingDistance*Math.exp(delta*.001),defaultViewingDistance*2/3,defaultViewingDistance*1.88);
      if(delta>0 && viewingDistance>=defaultViewingDistance*1.82)exit();
    },
    
  };
}
