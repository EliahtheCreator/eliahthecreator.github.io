import * as THREE from './three.module.js';
import { createBlackHole } from './black-hole.js?v=14';

// Flow the shared cloud texture inside both the band and the separate cloud silhouettes.
export function createSky(section) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.domElement.className = 'sky-background';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  section.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, .1, 20);
  const clouds = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { flowTime: { value: 0 }, astra: { value: 0 } },
    vertexShader: `varying vec3 direction;
      void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 direction;
      uniform float flowTime;
      uniform float astra;
      float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
      float noise3(vec3 p){
        vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
        return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),
                       mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
                       mix(hash(i+vec3(0,1,1)),hash(i+vec3(1)),f.x),f.y),f.z);}
      float dust(vec3 p){float sum=0.,weight=.5;for(int i=0;i<5;i++){sum+=weight*noise3(p);p=p*2.08+3.4;weight*=.5;}return sum;}
      float cloudPatch(vec3 direction, vec3 center, float angle, vec2 size) {
        vec3 normal = normalize(center);
        vec3 horizontal = normalize(cross(vec3(0.,1.,0.), normal));
        vec3 vertical = cross(normal,horizontal);
        vec3 majorAxis = cos(angle)*horizontal+sin(angle)*vertical;
        vec3 minorAxis = -sin(angle)*horizontal+cos(angle)*vertical;
        vec3 offset = direction-normal;
        vec2 plane = vec2(dot(offset,majorAxis),dot(offset,minorAxis))/(size*vec2(1.3,1.));
        // Distort the whole cloud before adding smaller turbulent edges.
        // Broad distortions form lobes and hollows without cutting the interior apart.
        vec3 field = vec3(plane*.85, dot(normal,vec3(3.,7.,11.)));
        vec2 flow = vec2(dust(field+vec3(11.,4.,8.)),dust(field+vec3(-3.,19.,2.)))-.48;
        vec2 bent = plane+flow*1.5;
        bent.y += .23*sin(bent.x*3.1+field.z);
        float lobes = (dust(vec3(bent*1.7,field.z+9.))-.48)*1.2;
        float filaments = (dust(vec3(bent*4.5,field.z+21.))-.48)*.22;
        float outline = length(bent)+lobes+filaments;
        float cloud = 1.-smoothstep(.48,1.12,outline);
        return cloud*smoothstep(.5,.85,dot(direction,normal));
      }
      void main(){vec3 d=normalize(direction);float warp=dust(d*4.+9.);
        float latitude=dot(d,normalize(vec3(-.36,1.,-.28)))+(warp-.5)*.65;
        float movingLatitude = latitude + .035*(sin(flowTime*.38 + d.x*9. + d.z*5.)-sin(d.x*9. + d.z*5.));
        float band=exp(-movingLatitude*movingLatitude*38.);
        // Seven separate, elongated clouds placed away from the central band.
        float patchA = cloudPatch(d,vec3(-.44,.40,.80),-.35,vec2(.28,.17));
        float patchB = cloudPatch(d,vec3(.48,-.12,.88),.45,vec2(.30,.18));
        float patchC = cloudPatch(d,vec3(.90,.34,.22),-.55,vec2(.34,.18));
        float patchD = cloudPatch(d,vec3(.22,.58,-.85),.70,vec2(.32,.19));
        float patchE = cloudPatch(d,vec3(-.72,.18,-.70),-.25,vec2(.31,.17));
        float patchF = cloudPatch(d,vec3(-.86,-.48,.12),.35,vec2(.33,.18));
        float patchG = cloudPatch(d,vec3(.12,-.90,-.42),-.65,vec2(.30,.18));
        float bluePatches = max(max(patchA,patchF),max(patchC,patchG));
        float patchMask = max(bluePatches,max(patchB,max(patchD,patchE)));
        // Both shapes share the same emission field; overlap stays at one cloud's brightness.
        float coverage = max(band,patchMask);
        vec3 drift = vec3(flowTime*.24,flowTime*.075,-flowTime*.15);
        float movingGrain = dust(d*24.+warp*4.+drift);
        float movingRegion = dust(d*5.2+vec3(warp*1.2,12.,-4.)+drift*.36);
        float flowingEmission = .085+.30*smoothstep(.28,.70,movingRegion)+.12*smoothstep(.22,.74,movingGrain);
        // One drifting emission field keeps every cloud flowing with equal brightness,
        // while the existing masks preserve their outlines and prevent overlap glare.
        float light = .016+coverage*flowingEmission;
        vec3 blue = vec3(.10,.34,.90);
        vec3 gold = vec3(.90,.54,.12);
        vec3 green = vec3(.12,.64,.34);
        vec3 magenta = vec3(.85,.14,.49);
        float tintWeight = band+bluePatches+patchD+patchE+patchB;
        vec3 tint = (blue*(band+bluePatches)+gold*patchD+green*patchE+magenta*patchB)/max(tintWeight,.001);
        vec3 coloredCloud = vec3(.016)+(light-.016)*tint;
        gl_FragColor=vec4(mix(vec3(light),coloredCloud,astra),1.);}`
  });
  scene.add(new THREE.Mesh(new THREE.SphereGeometry(10,48,32),clouds));
  let seed = 7831;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Small distant stars dominate, with only a few larger luminous points.
  const starLayers = [
    { count: 20000, size: 1.6, minimum: .25, range: .65 },
    { count: 1000, size: 2.8, minimum: .45, range: .55 },
    { count: 125, size: 4.8, minimum: .65, range: .35 }
  ];
  const starMaterials = [];
  for (const layer of starLayers) {
    const positions = [], brightness = [], colors = [];
    for (let i = 0; i < layer.count; i++) {
      const y = random()*2-1;
      const angle = random()*Math.PI*2;
      const radius = Math.sqrt(1-y*y);
      positions.push(9*radius*Math.cos(angle), 9*y, 9*radius*Math.sin(angle));
      brightness.push(layer.minimum + layer.range*random()**2);
      const choice = random();
      const tint = choice < .82 ? [1,1,1] :
        choice < .88 ? [.77,.52,1] : choice < .94 ? [1,.77,.38] : [.48,.79,1];
      colors.push(...tint);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('brightness',new THREE.Float32BufferAttribute(brightness,1));
    geometry.setAttribute('starTint',new THREE.Float32BufferAttribute(colors,3));
    const material = new THREE.ShaderMaterial({
      uniforms: { pointSize: { value: layer.size }, astra: { value: 0 } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        attribute float brightness;
        attribute vec3 starTint;
        varying vec3 tint;
        uniform float pointSize;
        varying float light;
        void main() {
          light = brightness;
          tint = starTint;
          gl_PointSize = pointSize;
          gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader: `
        varying float light;
        varying vec3 tint;
        uniform float astra;
        void main() {
          float radius = length(gl_PointCoord-.5)*2.;
          float falloff = exp(-radius*radius*2.5)*(1.-smoothstep(.6,1.,radius));
          gl_FragColor = vec4(light*mix(vec3(1.),tint,astra),falloff);
        }`
    });
    starMaterials.push(material);
    scene.add(new THREE.Points(geometry, material));
  }
  // A few bright stars with white cores, soft bloom and slender diffraction spikes.
  const flareDirections = [
    [-.36,.16,-.92], [.36,-.15,-.91], [.78,.42,.46],
    [-.74,-.45,.51], [.15,.76,.63], [-.48,.66,-.58],
    [.48,-.72,.50], [-.15,-.70,-.72],
    [.12,.42,-.90], [-.60,-.22,-.77],
    [.63,.25,.73], [-.52,.58,.63]
  ];
  const flarePositions = [];
  const flareSizes = [];
  const flareTints = [];
  const flarePalette = [[.55,.82,1.],[1.,.78,.43],[.78,.62,1.]];
  flareDirections.forEach((direction,index) => {
    const position = new THREE.Vector3(...direction).normalize().multiplyScalar(9);
    flarePositions.push(position.x,position.y,position.z);
    flareSizes.push(index===0 ? 215 : index>=8 ? 175+index%2*30 : 100+index%3*25);
    flareTints.push(...flarePalette[index%3]);
  });
  const flareGeometry = new THREE.BufferGeometry();
  flareGeometry.setAttribute('position',new THREE.Float32BufferAttribute(flarePositions,3));
  flareGeometry.setAttribute('flareSize',new THREE.Float32BufferAttribute(flareSizes,1));
  flareGeometry.setAttribute('flareTint',new THREE.Float32BufferAttribute(flareTints,3));
  const flareMaterial = new THREE.ShaderMaterial({
    uniforms: { astra: { value: 0 } },
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute float flareSize;
      attribute vec3 flareTint;
      varying vec3 tint;
      void main() {
        tint = flareTint;
        gl_PointSize = flareSize;
        gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      uniform float astra;
      varying vec3 tint;
      void main() {
        vec2 p = (gl_PointCoord-.5)*2.;
        p = mat2(.966,-.259,.259,.966)*p;
        float radius = length(p);
        float halo = exp(-radius*9.)*.30;
        float core = exp(-radius*radius*2000.);
        float vertical = exp(-abs(p.x)*220.)*exp(-abs(p.y)*3.8);
        float horizontal = exp(-abs(p.y)*170.)*exp(-abs(p.x)*7.);
        float light = halo+core+vertical*.85+horizontal*.55;
        float fade = 1.-smoothstep(.65,1.,radius);
        vec3 color = mix(mix(vec3(1.),tint,astra),vec3(1.),exp(-radius*30.));
        gl_FragColor = vec4(color,clamp(light*fade,0.,1.));
      }`
  });
  starMaterials.push(flareMaterial);
  scene.add(new THREE.Points(flareGeometry,flareMaterial));
  // Large distant light sources: a broad bloom surrounding an overexposed core.
  // Billboard planes avoid the hardware size limit of WebGL point sprites.
  const largeBeacons = [
    { direction: [.30,-.14,-.95], size: 1.9, tint: [1.,.86,.72] },
    { direction: [-.65,-.35,.65], size: 1.65, tint: [.64,.80,1.] },
    { direction: [.55,.55,.62], size: 1.8, tint: [.84,.70,1.] }
  ];
  for (const beacon of largeBeacons) {
    const material = new THREE.ShaderMaterial({
      uniforms: { astra: { value: 0 }, tint: { value: new THREE.Vector3(...beacon.tint) } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec2 uvPosition;
        void main() {
          uvPosition=uv;
          vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
          center.xy+=position.xy;
          gl_Position=projectionMatrix*center;
        }`,
      fragmentShader: `
        uniform float astra;
        uniform vec3 tint;
        varying vec2 uvPosition;
        void main() {
          vec2 p=(uvPosition-.5)*2.;
          p=mat2(.819,-.574,.574,.819)*p;
          float r=length(p);
          float core=exp(-r*r*95.);
          float angle=atan(p.y,p.x);
          float softRadius=r*(1.+.045*sin(angle*3.)+.025*cos(angle*5.));
          float bloom=.56*exp(-softRadius*softRadius*12.)+.18*exp(-softRadius*softRadius*3.8);
          float rays=.62*exp(-abs(p.x)*180.)*exp(-abs(p.y)*2.7)
                    +.38*exp(-abs(p.y)*150.)*exp(-abs(p.x)*3.8);
          float fade=1.-smoothstep(.72,1.,r);
          vec3 hue=mix(vec3(1.),tint,astra);
          vec3 color=mix(hue,vec3(1.),exp(-r*12.));
          float energy=core*3.5+bloom+rays*.70;
          float opacity=1.-exp(-energy);
          gl_FragColor=vec4(color,opacity*fade);
        }`
    });
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(beacon.size*2.4,beacon.size*2.4),material);
    mesh.position.copy(new THREE.Vector3(...beacon.direction).normalize().multiplyScalar(8.9));
    starMaterials.push(material);
    scene.add(mesh);
  }
  starMaterials.push(createBlackHole(scene));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let elapsed = 0;
  let previousTime = performance.now();
  return function renderSky(viewCamera,sceneHeight,skyZoom,resolutionScale=1){
    const now = performance.now();
    if (!reducedMotion.matches) elapsed += Math.min((now-previousTime)/1000,.1);
    previousTime = now;
    clouds.uniforms.flowTime.value = elapsed;
    const astraMode = document.documentElement.dataset.themeMode === 'astra' ? 1 : 0;
    clouds.uniforms.astra.value = astraMode;
    starMaterials.forEach(material => { material.uniforms.astra.value = astraMode; if(material.uniforms.flowTime) material.uniforms.flowTime.value=elapsed; });
    const w=section.clientWidth,h=section.clientHeight;
    const renderWidth=Math.max(1,Math.round(w*resolutionScale)),renderHeight=Math.max(1,Math.round(h*resolutionScale));
    if(renderer.domElement.width!==renderWidth || renderer.domElement.height!==renderHeight)renderer.setSize(renderWidth,renderHeight,false);
    camera.aspect=w/h;
    camera.fov=THREE.MathUtils.radToDeg(2*Math.atan(h/(sceneHeight*skyZoom)*Math.tan(THREE.MathUtils.degToRad(viewCamera.fov/2))));
    camera.updateProjectionMatrix();
    camera.quaternion.copy(viewCamera.quaternion);
    renderer.render(scene,camera);
  };
}
