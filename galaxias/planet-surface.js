import * as THREE from './three.module.js';

// Spherical coordinates keep both the longitude seam and the poles continuous.
function hash(x,y,z){const n=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-Math.floor(n);}
function noise(x,y,z){const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);let fx=x-ix,fy=y-iy,fz=z-iz;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);fz=fz*fz*(3-2*fz);let n=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)n+=hash(ix+a,iy+b,iz+c)*(a?fx:1-fx)*(b?fy:1-fy)*(c?fz:1-fz);return n;}
function fbm(x,y,z){return noise(x,y,z)*.57+noise(x*2.03+11,y*2.03+7,z*2.03+3)*.28+noise(x*4.11+19,y*4.11+5,z*4.11+13)*.15;}

export function createPlanetSurface({palette,seed=1,uranus=false}){
  const width=uranus?1024:512,height=width/2;
  const colored=document.createElement('canvas'),mono=document.createElement('canvas');
  colored.width=mono.width=width;colored.height=mono.height=height;
  const ctx=colored.getContext('2d'),mc=mono.getContext('2d'),pixels=ctx.createImageData(width,height),gray=mc.createImageData(width,height);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const latitude=y/(height-1)*Math.PI,longitude=x/(width-1)*Math.PI*2;
    const px=Math.sin(latitude)*Math.cos(longitude),py=Math.cos(latitude),pz=Math.sin(latitude)*Math.sin(longitude);
    const broad=fbm(px*3+seed,py*3+3,pz*3+11);
    const fine=fbm(px*13+broad*2+seed,py*(uranus?22:13)+7,pz*13+5);
    const band=.5+.5*Math.sin(py*17+broad*3);
    const field=THREE.MathUtils.clamp((broad-.22)*1.35+(fine-.5)*.40+(band-.5)*(uranus?.055:.025),0,1);
    const segment=field<.5?0:1,t=THREE.MathUtils.smoothstep(field*2-segment,0,1);
    const a=palette[segment],b=palette[segment+1],i=(y*width+x)*4;
    // Fine pale filaments stay low-contrast, resembling haze rather than raised terrain.
    const veil=uranus?Math.pow(1-Math.abs(fine*2-1),10)*.10:0;
    // A sparse, fragmented white-cloud layer, separate from the broad blue haze.
    // Elongated cloudlets: gentle local bends, with broad gaps between a few thin wisps.
    const bend=(noise(px*5+41,py*5+7,pz*5+13)-.5)*.11;
    const ribbon=noise(px*7+41,(py+bend)*54+7,pz*7+13);
    const groups=noise(px*3+19,py*3+23,pz*3+3);
    const cloud=uranus?THREE.MathUtils.smoothstep(ribbon,.62,.77)
      *THREE.MathUtils.smoothstep(groups,.57,.71)*.78:0;
    let luminance=0;
    for(let k=0;k<3;k++){const base=THREE.MathUtils.lerp(THREE.MathUtils.lerp(a[k],b[k],t),[216,233,225][k],veil);const c=THREE.MathUtils.lerp(base,[242,246,243][k],cloud);pixels.data[i+k]=c;luminance+=c*[.2126,.7152,.0722][k];}
    pixels.data[i+3]=255;gray.data[i]=gray.data[i+1]=gray.data[i+2]=luminance;gray.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);mc.putImageData(gray,0,0);
  return [colored,mono].map(canvas=>{const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return map;});
}

export function createUranusSurface(){return createPlanetSurface({uranus:true,seed:17,palette:[[144,196,199],[168,213,213],[196,229,223]]});}

export function createExplorationSurface(){
  const canvas=document.createElement('canvas'),mono=document.createElement('canvas');canvas.width=mono.width=1024;canvas.height=mono.height=512;
  const ctx=canvas.getContext('2d'),mc=mono.getContext('2d'),pixels=ctx.createImageData(1024,512),gray=mc.createImageData(1024,512);
  for(let y=0;y<512;y++)for(let x=0;x<1024;x++){
    const latitude=y/511*Math.PI,longitude=x/1023*Math.PI*2;
    const px=Math.sin(latitude)*Math.cos(longitude),py=Math.cos(latitude),pz=Math.sin(latitude)*Math.sin(longitude);
    const broad=fbm(px*5+37,py*9+11,pz*5+3),fine=fbm(px*24+19,py*58+broad*2,pz*24+7);
    const longitudeDelta=Math.atan2(Math.sin(longitude-Math.PI/2),Math.cos(longitude-Math.PI/2));
    const sx=longitudeDelta/.46,sy=(py+.18)/.16;
    const stormRadius=Math.sqrt(sx*sx+sy*sy),stormAngle=Math.atan2(sy,sx);
    const stormInfluence=Math.exp(-stormRadius*stormRadius*.55);
    // Unequal band widths and turbulence blend ivory and golden yellow.
    const bands=Math.sin(py*13+Math.sin(py*4)*1.1+(broad-.5)*2.8+(fine-.5)*1.0+stormInfluence*.65*Math.sin(stormAngle));
    const mix=THREE.MathUtils.smoothstep(bands,-.26,.30),shade=.90+fine*.15,i=(y*1024+x)*4;
    const amber=THREE.MathUtils.smoothstep(broad,.52,.72)*.42;
    const grey=THREE.MathUtils.smoothstep(fine,.57,.72)*(1.-mix)*.40;
    // Nested curved filaments form an oval storm, with a softer darker eye at its center.
    const stormMask=1.-THREE.MathUtils.smoothstep(stormRadius,.82,1.35);
    const swirl=.5+.5*Math.sin(stormRadius*24-stormAngle*1.5+(fine-.5)*3);
    const eye=Math.exp(-stormRadius*stormRadius*20);
    let light=0;
    for(let k=0;k<3;k++){
      let c=THREE.MathUtils.lerp([237,233,218][k],[226,195,104][k],mix);
      c=THREE.MathUtils.lerp(c,[215,184,98][k],amber);
      c=THREE.MathUtils.lerp(c,[213,205,170][k],grey)*shade;
      let stormColor=THREE.MathUtils.lerp([171,138,58][k],[239,211,135][k],swirl*.65+.15);
      stormColor=THREE.MathUtils.lerp(stormColor,[150,118,51][k],eye*.45);
      c=THREE.MathUtils.lerp(c,stormColor,stormMask*.88);
      pixels.data[i+k]=c;light+=c*[.2126,.7152,.0722][k];
    }
    pixels.data[i+3]=255;gray.data[i]=gray.data[i+1]=gray.data[i+2]=light;gray.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);mc.putImageData(gray,0,0);
  return [canvas,mono].map(canvas=>{const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;return texture;});
}

export function createIcyMoonSurface(){
  const canvas=document.createElement('canvas'),mono=document.createElement('canvas');canvas.width=mono.width=1024;canvas.height=mono.height=512;
  const ctx=canvas.getContext('2d'),mc=mono.getContext('2d'),pixels=ctx.createImageData(1024,512),gray=mc.createImageData(1024,512);
  for(let y=0;y<512;y++)for(let x=0;x<1024;x++){
    const lat=y/511*Math.PI,lon=x/1023*Math.PI*2,px=Math.sin(lat)*Math.cos(lon),py=Math.cos(lat),pz=Math.sin(lat)*Math.sin(lon);
    const broad=fbm(px*4+41,py*4+13,pz*4+7),grain=fbm(px*32+19,py*32+3,pz*32+11);
    const rust=THREE.MathUtils.smoothstep(broad,.42,.67)*(.65+grain*.25);
    const warp=(broad-.5)*1.2;
    const ridgeA=Math.abs(noise(px*8+warp+17,py*8+3,pz*8+11)-.50);
    const ridgeB=Math.abs(noise(px*14+7,py*14+warp+19,pz*14+5)-.52);
    const cracks=(1.-THREE.MathUtils.smoothstep(ridgeA,.006,.020))*.62+(1.-THREE.MathUtils.smoothstep(ridgeB,.003,.010))*.24;
    const i=(y*1024+x)*4;let light=0;
    for(let k=0;k<3;k++){
      let c=THREE.MathUtils.lerp([211,215,193][k],[156,111,70][k],rust)*(.90+grain*.17);
      c=THREE.MathUtils.lerp(c,[114,77,49][k],Math.min(.75,cracks));
      pixels.data[i+k]=c;light+=c*[.2126,.7152,.0722][k];
    }
    pixels.data[i+3]=255;gray.data[i]=gray.data[i+1]=gray.data[i+2]=light;gray.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);mc.putImageData(gray,0,0);
  return [canvas,mono].map(canvas=>{const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;return map;});
}

export function createMoonSurface(){
  const craters=Array.from({length:28},(_,i)=>{const y=1-2*(i+.5)/28,a=i*2.399963,r=Math.sqrt(1-y*y);return{center:new THREE.Vector3(r*Math.cos(a),y,r*Math.sin(a)),radius:.105+hash(i+7,3,11)*.19};});
  function sample(x,y,z){
    const broad=fbm(x*3+19,y*3+7,z*3+41),grain=fbm(x*28+11,y*28+3,z*28+13);
    const mare=THREE.MathUtils.smoothstep(broad,.43,.65);let height=.50+(grain-.5)*.04,rim=0,basin=0;
    for(const crater of craters){const d=Math.sqrt(Math.max(0,2-2*(x*crater.center.x+y*crater.center.y+z*crater.center.z)))/crater.radius;if(d>1.6)continue;const floor=Math.exp(-Math.pow(d,4)*2.3),edge=Math.exp(-Math.pow((d-1)/.13,2));height-=floor*.15;height+=edge*.08;rim+=edge;basin+=floor;}
    const grey=THREE.MathUtils.clamp(169+grain*24-mare*47+rim*24-basin*13,45,230);
    return{height:THREE.MathUtils.clamp(height,0,1),grey};
  }
  const canvas=document.createElement('canvas'),bump=document.createElement('canvas');canvas.width=bump.width=1024;canvas.height=bump.height=512;
  const ctx=canvas.getContext('2d'),bc=bump.getContext('2d'),pixels=ctx.createImageData(1024,512),heights=bc.createImageData(1024,512);
  for(let y=0;y<512;y++)for(let x=0;x<1024;x++){const lat=y/511*Math.PI,lon=x/1023*Math.PI*2;const point=sample(Math.sin(lat)*Math.cos(lon),Math.cos(lat),Math.sin(lat)*Math.sin(lon)),i=(y*1024+x)*4;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=point.grey;pixels.data[i+3]=255;heights.data[i]=heights.data[i+1]=heights.data[i+2]=point.height*255;heights.data[i+3]=255;}
  ctx.putImageData(pixels,0,0);bc.putImageData(heights,0,0);const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;const bumpMap=new THREE.CanvasTexture(bump);
  return{map,bumpMap,apply(geometry){const positions=geometry.attributes.position,radius=geometry.parameters.radius;for(let i=0;i<positions.count;i++){const v=new THREE.Vector3().fromBufferAttribute(positions,i).normalize();const h=sample(-v.x,v.y,v.z).height;v.multiplyScalar(radius*(1+(h-.5)*.14));positions.setXYZ(i,v.x,v.y,v.z);}positions.needsUpdate=true;geometry.computeVertexNormals();geometry.computeBoundingSphere();}};
}

export function createEducationSurface(){
  const canvas=document.createElement('canvas'),mono=document.createElement('canvas');canvas.width=mono.width=512;canvas.height=mono.height=256;
  const ctx=canvas.getContext('2d'),mc=mono.getContext('2d'),pixels=ctx.createImageData(512,256),gray=mc.createImageData(512,256);
  for(let y=0;y<256;y++)for(let x=0;x<512;x++){
    const lat=y/255*Math.PI,lon=x/511*Math.PI*2,px=Math.sin(lat)*Math.cos(lon),py=Math.cos(lat),pz=Math.sin(lat)*Math.sin(lon);
    const broad=fbm(px*4+13,py*4+7,pz*4+41),fine=fbm(px*21+7,py*21+3,pz*21+11);
    const cloudField=fbm(px*8+(broad-.5)*3+19,py*10+(fine-.5)*1.3,pz*8+5);
    const cloud=THREE.MathUtils.smoothstep(cloudField,.46,.63)*.92;
    const filaments=Math.pow(1-Math.abs(fine*2-1),8)*cloud*.16;
    const i=(y*512+x)*4;let light=0;
    for(let k=0;k<3;k++){let c=THREE.MathUtils.lerp([15,64,36][k],[67,123,52][k],broad);c=THREE.MathUtils.lerp(c,[232,239,226][k],Math.min(1,cloud+filaments));pixels.data[i+k]=c;light+=c*[.2126,.7152,.0722][k];}
    pixels.data[i+3]=255;gray.data[i]=gray.data[i+1]=gray.data[i+2]=light;gray.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);mc.putImageData(gray,0,0);
  return [canvas,mono].map(canvas=>{const map=new THREE.CanvasTexture(canvas);map.colorSpace=THREE.SRGBColorSpace;return map;});
}
