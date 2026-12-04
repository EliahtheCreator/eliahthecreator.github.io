import * as THREE from '../three.module.js';
import { createPlanetSurface } from '../planet-surface.js?v=5';



// Evaluate coherent noise on a sphere so sparse yellow patches have no longitude seam.
export function createMeridianSurface(){
  function hash(x,y,z){const v=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return v-Math.floor(v);}
  function noise(x,y,z){const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);let fx=x-ix,fy=y-iy,fz=z-iz;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);fz=fz*fz*(3-2*fz);let v=0;for(let a=0;a<2;a++)for(let b=0;b<2;b++)for(let c=0;c<2;c++)v+=hash(ix+a,iy+b,iz+c)*(a?fx:1-fx)*(b?fy:1-fy)*(c?fz:1-fz);return v;}
  const colored=document.createElement('canvas');colored.width=512;colored.height=256;
  const ctx=colored.getContext('2d'),pixels=ctx.createImageData(512,256);
  const mono=document.createElement('canvas');mono.width=512;mono.height=256;const mc=mono.getContext('2d'),mp=mc.createImageData(512,256);
  for(let y=0;y<256;y++)for(let x=0;x<512;x++){
    const latitude=y/255*Math.PI,longitude=x/511*Math.PI*2;
    const a=Math.sin(latitude)*Math.cos(longitude),b=Math.cos(latitude),c=Math.sin(latitude)*Math.sin(longitude);
    const n=noise(a*5+7,b*5+3,c*5+11)*.76+noise(a*13+17,b*13+5,c*13+1)*.24;
    const t=THREE.MathUtils.smoothstep(n,.63,.71),i=(y*512+x)*4;
    const shade=.83+n*.28;
    const rgb=[(18+237*t)*shade,(18+184*t)*shade,(20+18*t)*shade];
    for(let k=0;k<3;k++)pixels.data[i+k]=rgb[k];pixels.data[i+3]=255;
    const gray=rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
    mp.data[i]=mp.data[i+1]=mp.data[i+2]=gray;mp.data[i+3]=255;
  }
  ctx.putImageData(pixels,0,0);mc.putImageData(mp,0,0);
  return [colored,mono].map(canvas=>{const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;});
}

export function addInkstoneRing(satellite){
  const ring=new THREE.Mesh(new THREE.RingGeometry(.12,.175,96),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffffff,emissiveIntensity:.16,roughness:.65,side:THREE.DoubleSide,transparent:true,opacity:.87,depthWrite:false}));
  ring.name='Inkstone-white-ring';ring.rotation.set(.95,.30,-.35);satellite.add(ring);
}

export function createInternshipSurfaces(){
  return {
    Northlight:createPlanetSurface({seed:29,palette:[[173,69,111],[195,88,130],[215,119,149]]}),
    Meridian:createMeridianSurface(),
    Inkstone:createPlanetSurface({seed:41,palette:[[193,107,47],[216,137,69],[234,167,99]]}),
    'Tidepool':createPlanetSurface({seed:53,palette:[[158,57,48],[181,74,62],[198,100,83]]})
  };
}
