import { createAtmosphere } from '../planet-atmosphere.js';
import { bindTouchCamera } from '../touch-camera.js?v=2';
import { createEducationSurface } from '../planet-surface.js?v=8';
import { universeMotion, createMotionControl } from '../universe-motion.js?v=2';
import { createVenusSurfaces } from '../venus-surface.js';
import { createLifeFocus } from './life-focus.js?v=80';
import { createSky } from '../sky.js?v=43';
import * as THREE from '../three.module.js';
const sceneEl=document.querySelector('#scene'), canvas=document.querySelector('#galaxy'), labels=document.querySelector('#labels');
const items=[['我热爱的事','LIFE'],['我的关键词','KEYWORDS'],['探索与积累','EXPLORATION'],['实习经历','INTERNSHIP'],['教育背景','EDUCATION']];
const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(40,1,.1,100), renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true});
const mobile=matchMedia('(pointer:coarse)').matches;
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.5:2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;
const system=new THREE.Group();scene.add(system);const light=new THREE.PointLight(0xffffff,100,35,2);system.add(light);scene.add(new THREE.AmbientLight(0xffffff,.08));
// A luminous photosphere with limb darkening and band-limited granulation.
const photosphere = new THREE.ShaderMaterial({
  uniforms: { astra: { value: 0 } },
  vertexShader: `
    varying vec3 surface, normalView, viewDirection;
    void main() {
      vec4 view = modelViewMatrix * vec4(position, 1.);
      surface = normal;
      normalView = normalMatrix * normal;
      viewDirection = -view.xyz;
      gl_Position = projectionMatrix * view;
    }`,
  fragmentShader: `
    varying vec3 surface, normalView, viewDirection;
    uniform float astra;
    float hash(vec3 p) {
      p = fract(p * .1031);
      p += dot(p, p.yzx + 33.33);
      return fract((p.x + p.y) * p.z);
    }
    float grain(vec3 p) {
      vec3 i = floor(p), f = fract(p);
      f = f*f*(3.-2.*f);
      vec4 corners = mix(vec4(hash(i), hash(i+vec3(0,1,0)), hash(i+vec3(0,0,1)), hash(i+vec3(0,1,1))),
                         vec4(hash(i+vec3(1,0,0)), hash(i+vec3(1,1,0)), hash(i+vec3(1,0,1)), hash(i+vec3(1))), f.x);
      return mix(mix(corners.x,corners.y,f.y),mix(corners.z,corners.w,f.y),f.z);
    }
    void main() {
      float mu = clamp(dot(normalize(normalView), normalize(viewDirection)), 0., 1.);
      vec3 p = normalize(surface);
      float flow = grain(p*3.4);
      vec3 samplePoint = p*6.5 + vec3(flow*3.,flow,0.);
      // Feather the gaps in surface space so they stay soft at every zoom.
      const float radius = .36;
      float patches = .4*grain(samplePoint);
      for(int axis=0; axis<3; axis++) {
        vec3 stepVector = vec3(0.);
        stepVector[axis] = radius;
        patches += .1*(grain(samplePoint+stepVector)+grain(samplePoint-stepVector));
      }
      float hot = smoothstep(.14,.385,patches);
      float intensity = .88;
      float rim = pow(1.-mu,3.5);
      vec3 warmSurface = mix(vec3(1.),vec3(1.,.66,.16),rim*.82);
      gl_FragColor = vec4(mix(vec3(intensity),warmSurface,astra),1.);
      #include <colorspace_fragment>
    }`
});
const sun = new THREE.Mesh(new THREE.SphereGeometry(.48,64,48), photosphere);
system.add(sun);

// A camera-facing corona shares the star's world scale and depth.
const corona = new THREE.Mesh(new THREE.PlaneGeometry(4.8,4.8), new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { astra: { value: 0 } },
  vertexShader: `
    varying vec2 offset;
    void main() {
      offset = position.xy / .48;
      vec4 center = modelViewMatrix * vec4(0.,0.,0.,1.);
      center.xy += position.xy;
      gl_Position = projectionMatrix * center;
    }`,
  fragmentShader: `
    varying vec2 offset;
    uniform float astra;
    void main() {
      float edge = max(length(offset)-1.,0.);
      float angle = atan(offset.y,offset.x);
      float variation = 1.+.09*sin(3.*angle+.6)+.05*cos(5.*angle);
      float glow = .57*exp(-edge*5.)+.25*exp(-edge*1.45/variation);
      glow *= 1.-smoothstep(3.,4.,edge);
      float rim=exp(-pow((edge-.015)/.035,2.));
      vec3 color=mix(vec3(1.),mix(vec3(1.,.68,.18),vec3(1.,.96,.83),rim),astra);
      gl_FragColor=vec4(color,min(1.,glow+rim*.26));
    }`
}));
system.add(corona);
// Shared radii keep each planet centered on its visibly wider orbit.
const orbitRadius = index => 1.95 + index * .78;
for(let j=0;j<items.length;j++){let r=orbitRadius(j),pts=[];for(let i=0;i<=256;i++){let a=i*Math.PI*2/256;pts.push(new THREE.Vector3(Math.cos(a)*r,0,Math.sin(a)*r))}let orbit=new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x666666,transparent:true,opacity:.55}));system.add(orbit)}
// Life, Keywords, Exploration, Internship, Education.
const planetRadii = [.185, .215, .125, .26, .155];
const planets=items.map((_,i)=>{let m=new THREE.Mesh(new THREE.SphereGeometry(planetRadii[i],32,24),new THREE.MeshStandardMaterial({color:0x888888,roughness:.8,emissive:0xffffff,emissiveIntensity:0}));system.add(m);const atmosphere=createAtmosphere(planetRadii[i]);m.add(atmosphere);m.userData.atmosphere=atmosphere;return m});
// Saturn-like rings around the Internship planet.
const internshipPlanet = planets[3];
const internshipRadius = planetRadii[3];
const saturnRing = new THREE.Mesh(
  new THREE.RingGeometry(internshipRadius*1.35, internshipRadius*2.15, 160, 12),
  new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: {
      astra: { value: 0 },
      innerRadius: { value: internshipRadius*1.35 },
      outerRadius: { value: internshipRadius*2.15 },
      planetCenter: { value: new THREE.Vector3() }
    },
    vertexShader: `
      varying vec2 ringPosition;
      varying vec3 worldPosition;
      void main() {
        ringPosition = position.xy;
        worldPosition = (modelMatrix*vec4(position,1.)).xyz;
        gl_Position = projectionMatrix*viewMatrix*vec4(worldPosition,1.);
      }`,
    fragmentShader: `
      uniform float innerRadius, outerRadius, astra;
      uniform vec3 planetCenter;
      varying vec2 ringPosition;
      varying vec3 worldPosition;
      void main() {
        float distanceFromCenter = length(ringPosition);
        float radius = (distanceFromCenter-innerRadius)/(outerRadius-innerRadius);
        float detail = 1.-smoothstep(.02,.09,fwidth(radius));
        float bands = .70+detail*(.12*sin(radius*100.)+.06*sin(radius*210.));
        float gap = 1.-.88*exp(-pow((radius-.64)/.035,2.));
        float edges = smoothstep(0.,.06,radius)*(1.-smoothstep(.92,1.,radius));
        // The planet casts a shadow away from the central star.
        vec3 center = planetCenter;
        vec3 toLight = normalize(-worldPosition);
        vec3 offset = center-worldPosition;
        float alongRay = dot(offset,toLight);
        float rayDistance = length(offset-toLight*alongRay);
        float shadow = alongRay>0. ? smoothstep(.25,.28,rayDistance) : 1.;
        float light = mix(.13,.76,shadow)*bands;
        gl_FragColor = vec4(vec3(light*mix(1.,1.25,astra)),edges*gap*.75);
      }`
  })
);
saturnRing.rotation.set(.75,.3,-.5);
internshipPlanet.add(saturnRing);

// Procedural red-and-white latitude bands for Exploration.
const explorationCanvas = document.createElement('canvas');
explorationCanvas.width = 512;
explorationCanvas.height = 256;
const explorationContext = explorationCanvas.getContext('2d');
const explorationPixels = explorationContext.createImageData(512,256);
for (let y=0; y<256; y++) {
  for (let x=0; x<512; x++) {
    const longitude = x/512*Math.PI*2;
    const bands = Math.sin(y*.115+Math.sin(longitude*3)*.38+Math.sin(longitude*7)*.12);
    const blend = THREE.MathUtils.smoothstep(bands,-.28,.28);
    const offset = (y*512+x)*4;
    explorationPixels.data[offset] = 242-35*blend;
    explorationPixels.data[offset+1] = 239-55*blend;
    explorationPixels.data[offset+2] = 223-125*blend;
    explorationPixels.data[offset+3] = 255;
  }
}
explorationContext.putImageData(explorationPixels,0,0);
const explorationTexture = new THREE.CanvasTexture(explorationCanvas);
explorationTexture.colorSpace = THREE.SRGBColorSpace;
// Tilt the striped planet's axis so its latitude bands appear diagonal.
planets[2].rotation.z = THREE.MathUtils.degToRad(32);
const venusSurfaces = createVenusSurfaces();
const educationSurfaces=createEducationSurface();
const astraPlanetColors = [0xf1dda0,0xbb6042,0xffffff,0x67cddd,0x145838];
let previousAstraMode;
function updatePlanetMode() {
  const astraMode = document.documentElement.dataset.themeMode === 'astra';
  if (astraMode === previousAstraMode) return;
  previousAstraMode = astraMode;
  photosphere.uniforms.astra.value = Number(astraMode);
  corona.material.uniforms.astra.value = Number(astraMode);
  saturnRing.material.uniforms.astra.value = Number(astraMode);
  planets.forEach((planet,index) => {
    const material=planet.userData.detailedSubsystem?planet.userData.originalSubsystemMaterial:planet.material;
    material.color.set(astraMode ? astraPlanetColors[index] : 0x888888);
    material.map = index===0 ? (astraMode ? venusSurfaces.colored : venusSurfaces.monochrome) :
      index===4 ? educationSurfaces[astraMode?0:1] : astraMode && index===2 ? explorationTexture : null;
    if(index===4)material.color.set(0xffffff);
    if(index===0)material.color.set(astraMode ? 0xfff6e8 : 0xeeeeee);
    material.needsUpdate = true;
    const limbTint=index===2?0xf5cd80:astraPlanetColors[index];
    planet.userData.atmosphere.material.uniforms.tint.value.set(astraMode?limbTint:0xffffff).lerp(new THREE.Color(0xffffff),.27);
  });
}
const captionTitles = ['Life', 'Keywords', 'Exploration', 'Internship', 'Education'];
const captionObjects = [sun, ...planets];
const captionSprites = captionObjects.map((object, index) => {
  const labelCanvas = document.createElement('canvas');
  labelCanvas.width = 512;
  labelCanvas.height = 160;
  const context = labelCanvas.getContext('2d');
  context.textAlign = 'center';
  context.textBaseline = 'top';
  context.shadowColor = 'rgba(0,0,0,.85)';
  context.shadowBlur = 12;
  context.shadowOffsetY = 3;
  context.fillStyle = '#e5e5e5';
  context.font = '48px -apple-system, BlinkMacSystemFont, sans-serif';
  const ring = index;
  const identifier = index === 0 ? 'Mira' : 'Mira-' + ring + String.fromCharCode(64 + ring);
  context.fillText(identifier, 256, 12);
  if (index > 0) {
    context.fillStyle = '#bbbbbb';
    context.font = '40px -apple-system, BlinkMacSystemFont, sans-serif';
    context.fillText(captionTitles[index - 1], 256, 80);
  }
  const labelTexture = new THREE.CanvasTexture(labelCanvas);
  labelTexture.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Sprite(new THREE.SpriteMaterial({
    map: labelTexture,
    transparent: true,
    depthTest: true,
    depthWrite: false,
    toneMapped: false
  }));
  label.center.set(.5, 1);
  scene.add(label);
  return label;
});
const captionPosition = new THREE.Vector3();
const captionView = new THREE.Vector3();
const cameraDown = new THREE.Vector3();
function updateCaptions() {
  cameraDown.set(0,-1,0).applyQuaternion(camera.quaternion);
  captionObjects.forEach((object, index) => {
    object.getWorldPosition(captionPosition);
    captionView.copy(captionPosition).applyMatrix4(camera.matrixWorldInverse);
    const label = captionSprites[index];
    label.visible = !activeFocus() && captionView.z < -camera.near;
    if (!label.visible) return;
    const worldPerPixel = -captionView.z * 2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) / sceneEl.clientHeight;
    const radius = index === 0 ? .48 : planetRadii[index - 1];
    const captionScale = index === 0 ? 1.25 : 1;
    const gap = index === 0 ? 14 : 8;
    label.position.copy(captionPosition).addScaledVector(cameraDown, radius + gap*worldPerPixel);
    label.scale.set(128*captionScale*worldPerPixel, 40*captionScale*worldPerPixel, 1);
  });
}
const skySection = sceneEl.closest('.universe');
const renderSky=createSky(skySection);
let skyDirty=true;
let lastSkyRender=0,lastSkyMotion=0;
const previousSkyQuaternion=new THREE.Quaternion();
sceneEl.append(createMotionControl());
const educationHTML='<div class="education-copy"><p lang="zh-CN"><span>海岸艺术学院 本科</span><span>视觉传达 2023-2027</span></p><p lang="en"><span>Coast School of Art · B.A.</span><span>Visual Communication 2023-2027</span></p></div>';
const defaultDistance = 7.2;
const lifeFocus = createLifeFocus({sceneEl, camera, planet: planets[0], system});
const internshipFocus=createLifeFocus({sceneEl,camera,planet:planets[3],system,kind:'internship'});
const explorationFocus=createLifeFocus({sceneEl,camera,planet:planets[2],system,kind:'exploration'});
const keywordFocus=createLifeFocus({sceneEl,camera,planet:planets[1],system,kind:"keywords"});
const activeFocus=()=>keywordFocus.active?keywordFocus:lifeFocus.active?lifeFocus:internshipFocus.active?internshipFocus:explorationFocus.active?explorationFocus:null;
const focusByPlanet=[lifeFocus,keywordFocus,explorationFocus,internshipFocus,null];

let pendingPlanet=null, pendingSatellite=null;
let wheelBalance=0,lastZoomFrame=performance.now(),lastExitWheel=-Infinity;
sceneEl.addEventListener('detail-wheel-exit',()=>{
  wheelBalance=0;
  lastExitWheel=performance.now();
});
function advanceWheelZoom(){
  const now=performance.now(),dt=Math.min(64,now-lastZoomFrame);
  lastZoomFrame=now;
  if(!wheelBalance)return;
  const step=Math.abs(wheelBalance)<.001?wheelBalance:wheelBalance*(1-Math.exp(-dt/80));
  wheelBalance-=step;
  zoomBy(step);
}
function navigatePending(){
  if(pendingPlanet===null)return;
  const target=focusByPlanet[pendingPlanet],current=activeFocus();
  if(current&&target===current&&pendingSatellite!==null){
    if(!current.ready){current.leaveSatellite();return;}
    current.openSatellite(pendingSatellite);
    pendingPlanet=pendingSatellite=null;
  }else if(current){current.exit();}
  else{
    const planet=pendingPlanet;
    if(pendingSatellite===null)pendingPlanet=null;
    openDetail(planet);
  }
}
const zoomSlider=document.querySelector('#galaxy-zoom');
const zoomValue=document.querySelector('.zoom-value');
const nearest=.9,farthest=25,zoomSpan=Math.log(farthest/nearest);
function syncZoomSlider(){
  zoomSlider.value=String(Math.round(1000*Math.log(farthest/distance)/zoomSpan));
  const ratio=(defaultDistance/distance).toFixed(2);
  zoomSlider.setAttribute('aria-valuetext',ratio+' 倍');
  zoomSlider.parentElement.style.setProperty('--zoom-position',Number(zoomSlider.value)/10+'%');
  zoomValue.textContent=ratio+'×';
}
function zoomBy(delta) {
  if(activeFocus()){activeFocus().zoom(delta*100);return;}
  const nextDistance = THREE.MathUtils.clamp(distance * Math.exp(delta / 12), nearest, farthest);
  if (nextDistance === distance) return;
  distance = nextDistance;
  syncZoomSlider();
  skyDirty = true;
}
let educationPinned=false;
let yaw=0,pitch=.29,distance=defaultDistance,drag=false,moved=false,lastX=0,lastY=0,hover=-1,displayed=-1,t=0;const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
function resize(){let w=sceneEl.clientWidth,h=sceneEl.clientHeight,pad=200;sceneEl.dataset.renderPad=pad;renderer.setSize(w,h+pad,false);canvas.style.position='absolute';canvas.style.top=-pad+'px';canvas.style.height=h+pad+'px';camera.aspect=w/h;camera.setViewOffset(w,h,0,Math.min(30,h*.045)-pad,w,h+pad);camera.updateProjectionMatrix();skyDirty=true}new ResizeObserver(resize).observe(sceneEl);resize();
let inView=false,frame=0,lastDraw=0,firstFrame=true,albumOpen=false;
function schedule(){
  cancelAnimationFrame(frame);
  if(inView&&!document.hidden&&!albumOpen){lastDraw=0;frame=requestAnimationFrame(animate);}
}
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;schedule();}).observe(sceneEl);
document.addEventListener('visibilitychange',schedule);
document.addEventListener('toggle',event=>{
  if(event.target.matches?.('dialog.travel-dialog')){albumOpen=event.target.open;schedule();}
},true);
function animate(now){
  frame=requestAnimationFrame(animate);
  const elapsed=lastDraw?now-lastDraw:16.67;
  if(mobile&&lastDraw&&elapsed<32)return;
  lastDraw=now;
  advanceWheelZoom();updatePlanetMode();
  if(!universeMotion.paused&&(!drag||activeFocus()))t+=.00006*Math.min(elapsed,80);
planets.forEach((planet,index)=>{
  const angle=t+index*Math.PI*2/planets.length+1;
  const radius=orbitRadius(index);
  planet.position.set(Math.cos(angle)*radius,0,Math.sin(angle)*radius);
});
if(!activeFocus()){camera.position.set(distance*Math.sin(yaw)*Math.cos(pitch),distance*Math.sin(pitch),distance*Math.cos(yaw)*Math.cos(pitch));camera.lookAt(0,0,0);camera.rotateZ(-THREE.MathUtils.degToRad(9));}keywordFocus.update();lifeFocus.update();internshipFocus.update();explorationFocus.update();navigatePending();const skyNow=performance.now(),skyCameraMoved=previousSkyQuaternion.angleTo(camera.quaternion)>.00001;if(skyCameraMoved)lastSkyMotion=skyNow;const skyMoving=skyNow-lastSkyMotion<180;if(skyDirty||skyMoving||skyNow-lastSkyRender>66){lastSkyRender=skyNow;renderSky(camera,sceneEl.clientHeight,(defaultDistance / distance) ** .10,skyMoving?.72:(mobile?.9:1));previousSkyQuaternion.copy(camera.quaternion);skyDirty=false;}planets.forEach((p,i)=>{p.material.emissiveIntensity+=((hover===i?.12:0)-p.material.emissiveIntensity)*.045;const glow=p.userData.atmosphere.material.uniforms.hoverStrength;glow.value+=((hover===i?1:0)-glow.value)*.045});internshipPlanet.getWorldPosition(saturnRing.material.uniforms.planetCenter.value);updateCaptions();renderer.render(scene,camera);if(firstFrame){firstFrame=false;sceneEl.dispatchEvent(new Event("galaxy-first-frame"));}const target=activeFocus()?-1:hover>=0?hover:educationPinned?4:-1;if(target!==displayed){displayed=target;labels.innerHTML=target<0?'':target===planets.length?'<div class="planet-label solar-question"><strong>快速了解我正在做什么？</strong><small lang="en">What I am doing.</small></div>':target===4?'<div class="planet-label education-label">'+educationHTML+'</div>':`<div class="planet-label"><strong>${items[target][0]}</strong><small>${items[target][1]}</small><p>点击查看，探索更多关于我的故事。</p></div>`;if(target>=0)requestAnimationFrame(()=>labels.firstElementChild?.classList.add('visible'))}if(target>=0&&labels.firstElementChild){let pos=pickTargets[target].getWorldPosition(new THREE.Vector3()).project(camera),w=sceneEl.clientWidth,h=sceneEl.clientHeight;labels.firstElementChild.style.left=Math.min((pos.x+1)*w/2,w-labels.firstElementChild.offsetWidth-24)+'px';labels.firstElementChild.style.top=((1-pos.y)*(h+Number(sceneEl.dataset.renderPad||0))/2-Number(sceneEl.dataset.renderPad||0))+'px'}}
const pickTargets=[...planets,sun];
function hit(e){if(activeFocus())return -1;let r=canvas.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);let hits=ray.intersectObjects(pickTargets,false);return hits.length?pickTargets.indexOf(hits[0].object):-1}
function rotateView(dx,dy){
  if(activeFocus())activeFocus().rotate(dx,dy);
  else{yaw-=dx*.008;pitch=Math.max(-1.5,Math.min(1.5,pitch+dy*.008));}
  skyDirty=true;
}
bindTouchCamera(canvas,sceneEl,ratio=>zoomBy(ratio*(activeFocus()?10:12)),rotateView);
sceneEl.addEventListener('pointercancel',()=>{drag=false;moved=true;});
sceneEl.addEventListener('pointerdown',e=>{if(e.target.closest('button,.internship-reader'))return;if(e.target.closest('.drawing-side-panel'))e.preventDefault();drag=true;moved=false;lastX=e.clientX;lastY=e.clientY;if(e.pointerType!=='touch')sceneEl.setPointerCapture(e.pointerId)});sceneEl.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;if(drag){let dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)>1)moved=true;rotateView(dx,dy);lastX=e.clientX;lastY=e.clientY}else hover=hit(e)});sceneEl.addEventListener('pointerup',e=>{if(drag&&!moved){let i=hit(e);if(i>=0)openDetail(i,e.pointerType);else educationPinned=false;}drag=false});sceneEl.addEventListener('pointerleave',()=>hover=-1);sceneEl.addEventListener('wheel',e=>{if(!e.shiftKey||e.target.closest('.internship-reader,.thinking-reader'))return;
e.preventDefault();
const now=performance.now();
if(now-lastExitWheel<180){lastExitWheel=now;return;}
const unit=e.deltaMode===1?16:e.deltaMode===2?sceneEl.clientHeight:1;
const amount=THREE.MathUtils.clamp((e.deltaY||e.deltaX)*unit*.01,-6,6);
if(Math.sign(amount)!==Math.sign(wheelBalance))wheelBalance=0;
wheelBalance=THREE.MathUtils.clamp(wheelBalance+amount,-18,18)},{passive:false});
syncZoomSlider();
zoomSlider.disabled=false;
zoomSlider.addEventListener('input',()=>{
  wheelBalance=0;
  distance=farthest*Math.exp(-Number(zoomSlider.value)*zoomSpan/1000);
  syncZoomSlider();
  skyDirty=true;
});
for(const type of ['pointerdown','pointermove','pointerup']){
  zoomSlider.addEventListener(type,event=>event.stopPropagation());
}

function openDetail(i,pointerType){
  educationPinned=false;
  if(i===planets.length){
    hover=-1;
    document.querySelector('#detail').hidden=true;
    pendingPlanet=3;
    pendingSatellite=internshipFocus.topics.findIndex(topic=>topic.name==='Northlight');
    return;
  }
  const current=activeFocus();
  if(current){pendingPlanet=i;current.exit();return;}
  hover=-1;document.querySelector('#detail').hidden=true;
  const detail=document.querySelector('#detail');detail.classList.toggle('education-detail',i===4);
  const copy=detail.querySelector('.detail-body');copy.replaceChildren();
  if(i===4){educationPinned=pointerType==="touch"||(!pointerType&&mobile);hover=4;return;}
  copy.innerHTML='<p>这里将展示你的相关内容，期待你的故事。</p>';
  if(i===1){keywordFocus.enter();return;}
  if(i===0){lifeFocus.enter();return;}
  if(i===3){internshipFocus.enter();return;}
  if(i===2){explorationFocus.enter();return;}
  document.querySelector('#detail-title').textContent=items[i][0];
  document.querySelector('#detail-en').textContent=items[i][1];
  document.querySelector('#detail').hidden=false;
}document.querySelector('#close').onclick=()=>document.querySelector('#detail').hidden=true;document.querySelectorAll('[data-index]').forEach(b=>b.onclick=()=>openDetail(+b.dataset.index));
// Keep the cursor above native satellite dialogs as well as the main page.
const cursorLayer=document.createElement('div');
cursorLayer.className='cursor-layer';
cursorLayer.setAttribute('popover','manual');
cursorLayer.setAttribute('aria-hidden','true');
const dot=document.querySelector('.cursor-dot'),ring=document.querySelector('.cursor-ring');
cursorLayer.append(dot,ring);
document.body.append(cursorLayer);
function raiseCursor(){
  if(!cursorLayer.showPopover)return;
  if(cursorLayer.matches(':popover-open'))cursorLayer.hidePopover();
  cursorLayer.showPopover();
}
raiseCursor();
document.addEventListener('toggle',event=>{
  if(event.target instanceof HTMLDialogElement && event.newState==='open')raiseCursor();
},true);
let mx=-100,my=-100,rx=-100,ry=-100;window.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY;dot.style.left=mx+'px';dot.style.top=my+'px';ring.classList.toggle('active',!!e.target.closest('a,button,input')||hover>=0)}, {capture:true});function cursorTick(){rx+=(mx-rx)*.16;ry+=(my-ry)*.16;ring.style.left=rx+'px';ring.style.top=ry+'px';requestAnimationFrame(cursorTick)}if(!mobile)cursorTick();

window.addEventListener('open-planet', event => {
  const index = event.detail?.planet ?? event.detail;
  if (!Number.isInteger(index) || index<0 || index>=items.length) return;
  const satellite=event.detail?.satellite;
  pendingSatellite=Number.isInteger(satellite)&&focusByPlanet[index]?.topics[satellite]?satellite:null;
  pendingPlanet=index;
  wheelBalance=0;
});
