import { createThinkingReader } from './thinking-reader.js?v=2';
import { careerReflection } from './career-reflection.js?v=3';
import { bindDetailExit, revealDetailPanel } from './detail-interaction.js?v=2';
import * as THREE from './three.module.js';
const drawingWorks=[{title:'no title',zh:'',src:'assets/drawing/work-1.jpg'},{title:'Tears of Steel',zh:'钢铁之泪',src:'assets/drawing/work-2.jpg'},{title:'Embrace my heart',zh:'天空拥抱我破碎的心灵',src:'assets/drawing/work-3.jpg'},
 {title:'Untitled IV',zh:'',src:'assets/drawing/work-4.jpg'},
 {title:'Untitled V',zh:'',src:'assets/drawing/work-5.jpg'},
 {title:'Untitled VI',zh:'',src:'assets/drawing/work-6.jpg'},
 {title:'Untitled VII',zh:'',src:'assets/drawing/work-7.jpg'}];
export function createDrawingGallery({sceneEl,camera,system,panel,getReturnView,kind='drawing'}){
 const thinking=kind==='thinking';
 const works=thinking?[{title:'Mjölnir',zh:'职业的思考'},{title:'Yggdrasil',zh:'生命的思考'},{title:'On My Way',zh:'我一直在路上'}]:drawingWorks;
 const title=thinking?'Constellation Huginn':'Constellation Bragi',lookUpDuration=1800,skyPauseDuration=thinking?3000:1000,lookDownDuration=1800;
 const travelDuration=lookUpDuration+skyPauseDuration+lookDownDuration;
 const scene=system.parent,group=new THREE.Group();scene.add(group);group.position.set(...(thinking?[-40,12,-36]:[36,10,-32]));group.visible=false;
 const positions=(thinking?[[-1.7,1.5,-.6],[.1,-.85,.8],[2.15,.6,-.4]]:[[-3.5,-.5,-.65],[-2.6,1,.65],[-1,.15,-.7],[.35,1.65,.9],[1.1,.65,.15],[2.8,1.25,-.8],[4,.4,.7]]).map(([x,y,z])=>new THREE.Vector3(thinking?x:-x,y,z));
 // Soft stellar bloom with short, individually oriented diffraction rays.
 const starMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{brightness:{value:1},angle:{value:0},tint:{value:new THREE.Color(0xffffff)}},vertexShader:`varying vec2 uvPosition;void main(){uvPosition=uv;vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);center.xy+=position.xy;gl_Position=projectionMatrix*center;}`,fragmentShader:`uniform vec3 tint;uniform float brightness,angle;varying vec2 uvPosition;void main(){vec2 p=(uvPosition-.5)*2.;float r=length(p);float c=cos(angle),s=sin(angle);vec2 q=mat2(c,-s,s,c)*p;float core=exp(-r*r*1700.);float bloom=.30*exp(-r*r*50.)+.075*exp(-r*r*12.);float rays=.28*exp(-abs(q.x)*150.)*exp(-abs(q.y)*13.)+.19*exp(-abs(q.y)*170.)*exp(-abs(q.x)*17.);float alpha=(core+bloom+rays)*(1.-smoothstep(.5,1.,r));vec3 color=mix(tint,vec3(1.),exp(-r*r*900.));gl_FragColor=vec4(color*brightness,clamp(alpha,0.,1.));}`});
 const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)');
 let twinkle;
 const starGeometry=new THREE.PlaneGeometry(3,3);
 positions.forEach((position,i)=>{const material=starMaterial.clone();material.uniforms.angle.value=[.18,.64,-.3,.96,.39,-.75,1.2][i];material.uniforms.tint.value.set(thinking?[0x213968,0xaee4b8,0xffffff][i]:i===0?0x99d4ff:i===3?0xefb2dc:i===5?0xffdf9f:0xffffff);if(thinking&&i===2)twinkle=material.uniforms.brightness;const star=new THREE.Mesh(starGeometry,material);star.position.copy(position);group.add(star);});
 const targets=positions.map((p,i)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.2,12,8),new THREE.MeshBasicMaterial({visible:false}));m.position.copy(p);m.userData.index=i;group.add(m);return m;});
 const connections=new Map();let drawing=[];
 function connect(a,b){const key=[a,b].sort().join('-');if(!connections.has(key)){const line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([positions[a],positions[b]]),new THREE.LineDashedMaterial({color:0xffffff,transparent:true,opacity:.38,dashSize:.035,gapSize:.025}));line.computeLineDistances();group.add(line);connections.set(key,{line});}return connections.get(key);}
 (thinking?[[0,1],[1,2]]:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6]]).forEach(([a,b])=>connect(a,b));
 function releaseTraces(){const now=performance.now();drawing.forEach(d=>{if(d.release===null)d.release=now;});}
 function traceSegment(a,b,start){const c=connect(a,b);const geometry=new THREE.BufferGeometry().setFromPoints([positions[a],positions[a]]);const line=new THREE.Line(geometry,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,opacity:0}));group.add(line);const label=document.createElement('span');label.className='constellation-distance';label.textContent=(positions[a].distanceTo(positions[b])*1.7).toFixed(1)+' 光年';ui.append(label);drawing.push({line,label,c,a,b,start,release:null});}
 // Follow the existing polyline, including skipped artworks; never add crossing chords.
 function trace(a,b){const direction=Math.sign(b-a),now=performance.now();let step=0;for(let i=a;i!==b;i+=direction)traceSegment(i,i+direction,now+step++*650);}
 const ui=document.createElement('div');ui.className='drawing-focus-ui';ui.dataset.constellation=kind;ui.hidden=true;ui.innerHTML='<button class="drawing-return" aria-label="返回Life小星系">← 返回星系</button><h3>'+title+'</h3><div class="drawing-hover" hidden></div>';sceneEl.append(ui);const names=works.map((work,i)=>{const label=document.createElement('span');label.className='drawing-star-name';label.textContent=work.title;ui.append(label);return label;});const preview=ui.querySelector('.drawing-hover');
 const greeting=document.createElement('div');greeting.className='thinking-transit';greeting.hidden=true;greeting.innerHTML='<span>This is an ever-thinking satellite.</span><small>这是一颗持续思考的卫星。</small>';ui.append(greeting);
 const essayReader=thinking?createThinkingReader():null;
 const careerReader=thinking?createThinkingReader([careerReflection],'职业的思考'):null;
 const viewer=document.createElement('div');viewer.className='drawing-side-panel';viewer.hidden=true;viewer.setAttribute('role','region');viewer.dataset.constellation=kind;viewer.setAttribute('aria-label',thinking?'思考内容':'绘画作品');viewer.innerHTML='<button class="drawing-close" aria-label="返回绘画星座">×</button><section class="drawing-viewer"><img alt=""><div><span></span><small></small><p class="thinking-placeholder" hidden>内容待补充</p><p class="drawing-drag-hint">拖动鼠标可改变视角，按住 Shift 并滚动滑轮可返回星座</p></div></section>';ui.append(viewer);
 if(essayReader) {
  viewer.append(essayReader,careerReader);
  viewer.querySelector('.drawing-close').setAttribute('aria-label','返回思考星座');
 }
 viewer.querySelector('img').draggable=false;
 viewer.addEventListener('dragstart',e=>e.preventDefault());
 function centerGreeting(){if(!greeting.hidden)greeting.style.top=(innerHeight/2-sceneEl.getBoundingClientRect().top)+'px';}
 window.addEventListener('resize',centerGreeting);window.addEventListener('scroll',centerGreeting,{passive:true});
 let detailReveal;
 function closeViewer(){detailReveal?.cancel();viewer.hidden=true;}
 function revealDetail(){
  detailReveal?.cancel();
  viewer.hidden=false;
  detailReveal=revealDetailPanel(viewer);
 }
 viewer.querySelector('button').onclick=closeViewer;viewer.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeViewer();}});viewer.addEventListener('cancel',e=>{e.preventDefault();closeViewer();});
 let phase='closed',saved,startTime,hovered=-1,down,dragged=false,yaw=0,pitch=.1,distance=8,fromPosition=new THREE.Vector3(),fromQuaternion=new THREE.Quaternion(),endPosition=new THREE.Vector3(),endQuaternion=new THREE.Quaternion();const look=camera.clone();
 let focusIndex=-1,reframe=null,overviewDistance=8,skyQuaternion=new THREE.Quaternion();
 const lift=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),1.05);
 const arrivalSky=new THREE.Quaternion();
 const overviewCenter=new THREE.Vector3();
 function framedDistance(){return THREE.MathUtils.clamp(3/(2*Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.aspect*.70),3,6.5);}
 function viewBasis(){const direction=new THREE.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch));look.position.copy(direction);look.lookAt(new THREE.Vector3());return{direction,right:new THREE.Vector3(1,0,0).applyQuaternion(look.quaternion),up:new THREE.Vector3(0,1,0).applyQuaternion(look.quaternion)};}
 function fitOverview(){const {direction,right,up}=viewBasis(),bounds=new THREE.Box3().setFromPoints(positions);bounds.getCenter(overviewCenter);const tan=Math.tan(THREE.MathUtils.degToRad(camera.fov/2));overviewDistance=0;positions.forEach(p=>{const v=p.clone().sub(overviewCenter),z=v.dot(direction);overviewDistance=Math.max(overviewDistance,(Math.abs(v.dot(right))+.3)/(tan*camera.aspect*.94)+z,(Math.abs(v.dot(up))+.45)/(tan*.82)+z);});return overviewDistance;}
 function destination(){const {direction,right,up}=viewBasis();const scale=distance*Math.tan(THREE.MathUtils.degToRad(camera.fov/2));const target=focusIndex<0?overviewCenter.clone().add(group.position):positions[focusIndex].clone().add(group.position).addScaledVector(right,scale*camera.aspect*.5).addScaledVector(up,scale*.1);endPosition.copy(direction).multiplyScalar(distance).add(target);look.position.copy(endPosition);look.lookAt(target);endQuaternion.copy(look.quaternion);}
 function returnOverview(){closeViewer();select(-1);focusIndex=-1;yaw=0;pitch=.1;distance=fitOverview();destination();reframe={position:camera.position.clone(),quaternion:camera.quaternion.clone(),start:performance.now()};}

 function exit(){if(phase==='closed'||phase==='leaving')return;if(!viewer.hidden){closeViewer();return;}releaseTraces();closeViewer();greeting.hidden=true;reframe=null;phase='leaving';startTime=performance.now();fromPosition.copy(camera.position);fromQuaternion.copy(camera.quaternion);endPosition.copy(saved.position);endQuaternion.copy(saved.quaternion);skyQuaternion.copy(fromQuaternion).multiply(lift);preview.hidden=true;greeting.hidden=!thinking;greeting.style.opacity='0';centerGreeting();ui.classList.add('in-transit');}
 ui.querySelector('button').onclick=exit;
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
 function hit(e){const rect=sceneEl.querySelector('canvas').getBoundingClientRect();pointer.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);ray.setFromCamera(pointer,camera);return ray.intersectObjects(targets)[0]?.object.userData.index??-1;}
 function select(index){if(index===hovered)return;releaseTraces();hovered=index;preview.hidden=index<0;if(index<0)return;const source=thinking?0:6;if(index!==source)trace(source,index);if(index<works.length){const w=works[index];preview.innerHTML=`${w.src?`<img src="${w.src}" alt="">`:""}<span>${w.title}</span><small>${w.zh}</small>`;}else preview.innerHTML='<small>作品待添加</small>';}
 sceneEl.addEventListener('pointerdown',e=>{if(phase!=='focused'||e.target.closest('button,.drawing-side-panel'))return;down=[e.clientX,e.clientY];dragged=false;});
 sceneEl.addEventListener('pointermove',e=>{if(phase!=='focused')return;if(e.target.closest('.drawing-side-panel')){select(-1);return;}if(down&&Math.hypot(e.clientX-down[0],e.clientY-down[1])>4)dragged=true;if(!dragged)select(hit(e));else{select(-1);}});
 sceneEl.addEventListener('pointerup',e=>{if(phase!=='focused'||e.target.closest('.drawing-side-panel,button')||!down)return;if(!dragged){const i=hit(e);if(i>=0&&i<works.length){select(i);const w=works[i];
 const reader=thinking?(w.title==='Yggdrasil'?essayReader:w.title==='Mjölnir'?careerReader:null):null;
 const reading=Boolean(reader);
 viewer.classList.toggle('reading-essays',reading);
 viewer.querySelector('.drawing-viewer').hidden=reading;
 if(thinking){essayReader.hidden=reader!==essayReader;careerReader.hidden=reader!==careerReader;}
 viewer.querySelector('img').hidden=!w.src;if(w.src)viewer.querySelector('img').src=w.src;else viewer.querySelector('img').removeAttribute('src');viewer.querySelector('.thinking-placeholder').hidden=!!w.src;viewer.querySelector('img').alt=w.title;viewer.querySelector('span').textContent=w.title;viewer.querySelector('small').textContent=w.zh;focusIndex=i;distance=framedDistance();destination();reframe={position:camera.position.clone(),quaternion:camera.quaternion.clone(),start:performance.now()};revealDetail();if(reading)viewer.querySelector('.drawing-close').focus({preventScroll:true});select(-1);}}down=null;dragged=false;});
 bindDetailExit(sceneEl,()=>phase==='focused'&&!viewer.hidden,()=>{down=null;returnOverview();});
 sceneEl.addEventListener('pointercancel',()=>{down=null;dragged=false;});sceneEl.addEventListener('pointerleave',()=>{select(-1);});
 return{get active(){return phase!=='closed';},exit,
 open(){if(phase!=='closed')return;saved={position:camera.position.clone(),quaternion:camera.quaternion.clone(),systemVisible:system.visible};phase='entering';startTime=performance.now();fromPosition.copy(camera.position);fromQuaternion.copy(camera.quaternion);focusIndex=-1;reframe=null;closeViewer();yaw=0;pitch=.1;distance=fitOverview();hovered=-1;greeting.hidden=!thinking;greeting.style.opacity='0';centerGreeting();ui.classList.add('in-transit');drawing.forEach(d=>{d.label.remove();group.remove(d.line);d.line.geometry.dispose();d.line.material.dispose();d.c.line.material.opacity=.38;});drawing=[];destination();skyQuaternion.copy(fromQuaternion).multiply(lift);panel.hidden=true;ui.hidden=false;group.visible=false;sceneEl.classList.add('drawing-focused');},
 rotate(dx,dy){if(phase!=='focused')return;reframe=null;yaw-=dx*.006;pitch=THREE.MathUtils.clamp(pitch+dy*.006,-1.4,1.4);destination();},
 zoom(delta){if(phase!=='focused')return;reframe=null;const next=distance*Math.exp(delta*.001);if(viewer.hidden&&delta>0&&focusIndex>=0&&next>=Math.max(framedDistance()*1.4,overviewDistance*.85)){returnOverview();return;}distance=THREE.MathUtils.clamp(next,2,Math.max(22,overviewDistance*2));if(delta>0&&focusIndex<0&&distance>=Math.max(20,overviewDistance*1.8)){exit();return;}destination();},
 update(){const now=performance.now();
 if(twinkle)twinkle.value=reducedMotion.matches?1:.94+.075*Math.sin(now*.0024)+.035*Math.sin(now*.0053);
 if(phase==='entering'||phase==='leaving'){const t=matchMedia('(prefers-reduced-motion:reduce)').matches?1:Math.min((now-startTime)/travelDuration,1);if(thinking){const fade=Math.min(1,t*travelDuration/lookUpDuration,(1-t)*travelDuration/lookDownDuration);greeting.style.opacity=String(fade*fade*(3-2*fade));}
 const entering=phase==='entering';
 if(!entering&&getReturnView){const view=getReturnView();endPosition.copy(view.position);endQuaternion.copy(view.quaternion);}
 arrivalSky.copy(endQuaternion).multiply(lift);
 const elapsed=t*travelDuration;
 if(elapsed<lookUpDuration){const u=elapsed/lookUpDuration,e=u*u*(3-2*u);camera.position.copy(fromPosition);camera.quaternion.slerpQuaternions(fromQuaternion,skyQuaternion,e);system.visible=entering&&saved.systemVisible&&u<.8;group.visible=!entering&&u<.8;ui.dataset.transition='looking-up';}
 else if(elapsed<lookUpDuration+skyPauseDuration){const u=(elapsed-lookUpDuration)/skyPauseDuration,e=u*u*(3-2*u);camera.position.lerpVectors(fromPosition,endPosition,e);camera.quaternion.slerpQuaternions(skyQuaternion,arrivalSky,e);system.visible=false;group.visible=false;ui.dataset.transition='sky';}
 else{const u=Math.min(1,(elapsed-lookUpDuration-skyPauseDuration)/lookDownDuration),e=u*u*(3-2*u);camera.position.copy(endPosition);camera.quaternion.slerpQuaternions(arrivalSky,endQuaternion,e);system.visible=!entering&&saved.systemVisible;group.visible=entering;ui.dataset.transition='looking-down';}

 if(t===1){if(phase==='entering'){phase='focused';delete ui.dataset.transition;greeting.hidden=true;ui.classList.remove('in-transit');}else{phase='closed';delete ui.dataset.transition;greeting.hidden=true;ui.classList.remove('in-transit');system.visible=saved.systemVisible;group.visible=false;panel.hidden=false;ui.hidden=true;sceneEl.classList.remove('drawing-focused');}}}else if(phase==='focused'){if(reframe){const t=matchMedia('(prefers-reduced-motion:reduce)').matches?1:Math.min((now-reframe.start)/1000,1),e=t*t*(3-2*t);camera.position.lerpVectors(reframe.position,endPosition,e);camera.quaternion.slerpQuaternions(reframe.quaternion,endQuaternion,e);if(t===1)reframe=null;}else{camera.position.copy(endPosition);camera.quaternion.copy(endQuaternion);}}
 camera.updateMatrixWorld();group.updateMatrixWorld(true);
 drawing=drawing.filter(d=>{const t=THREE.MathUtils.clamp((now-d.start)/650,0,1),v=positions[d.a].clone().lerp(positions[d.b],t*t*(3-2*t));const attr=d.line.geometry.attributes.position;attr.setXYZ(1,v.x,v.y,v.z);attr.needsUpdate=true;d.line.geometry.computeBoundingSphere();const fade=d.release===null?1:Math.max(0,1-(now-d.release)/320);d.line.material.opacity=(now>=d.start?.9:0)*fade;d.c.line.material.opacity=.38*(1-t*fade);const midpoint=positions[d.a].clone().lerp(positions[d.b],.5);group.localToWorld(midpoint);const depth=midpoint.clone().applyMatrix4(camera.matrixWorldInverse).z;midpoint.project(camera);const pad=Number(sceneEl.dataset.renderPad||0);d.label.hidden=now<d.start||depth>=0||Math.abs(midpoint.x)>1||Math.abs(midpoint.y)>1;d.label.style.opacity=String(fade*Math.min(1,t*3));d.label.style.left=((midpoint.x+1)*sceneEl.clientWidth/2)+'px';d.label.style.top=((1-midpoint.y)*(sceneEl.clientHeight+pad)/2-pad-10)+'px';if(fade===0){d.label.remove();group.remove(d.line);d.line.geometry.dispose();d.line.material.dispose();d.c.line.material.opacity=.38;return false;}return true;});
 names.forEach((label,i)=>{const point=group.localToWorld(positions[i].clone());const depth=point.clone().applyMatrix4(camera.matrixWorldInverse).z;point.project(camera);const pad=Number(sceneEl.dataset.renderPad||0);label.hidden=depth>=0||Math.abs(point.x)>1||Math.abs(point.y)>1;label.style.left=(point.x+1)*sceneEl.clientWidth/2+'px';label.style.top=((1-point.y)*(sceneEl.clientHeight+pad)/2-pad+38)+'px';});
 if(hovered>=0&&!preview.hidden){const p=group.localToWorld(positions[hovered].clone()).project(camera),pad=Number(sceneEl.dataset.renderPad||0);preview.style.left=THREE.MathUtils.clamp((p.x+1)*sceneEl.clientWidth/2,90,sceneEl.clientWidth-90)+'px';preview.style.top=Math.max(170,(1-p.y)*(sceneEl.clientHeight+pad)/2-pad-24)+'px';}
 }
 };
}
