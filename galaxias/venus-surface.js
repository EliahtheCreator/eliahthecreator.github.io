import * as THREE from './three.module.js';

// Continuous spherical noise avoids a visible texture seam at the longitude wrap.
function hash(x,y,z) {
  let value=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647);
  value=Math.imul(value^(value>>>13),1274126177);
  return ((value^(value>>>16))>>>0)/4294967295;
}
function noise(x,y,z) {
  const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);
  const smooth=v=>v*v*(3-2*v);
  const fx=smooth(x-ix),fy=smooth(y-iy),fz=smooth(z-iz);
  const lerp=(a,b,t)=>a+(b-a)*t;
  const plane=dz=>lerp(lerp(hash(ix,iy,iz+dz),hash(ix+1,iy,iz+dz),fx),
    lerp(hash(ix,iy+1,iz+dz),hash(ix+1,iy+1,iz+dz),fx),fy);
  return lerp(plane(0),plane(1),fz);
}
function cloud(x,y,z) {
  let value=0,weight=.5;
  for(let octave=0;octave<5;octave++){
    value+=noise(x,y,z)*weight;
    x=x*2.07+13;y=y*2.07+7;z=z*2.07-9;
    weight*=.5;
  }
  return value;
}
export function createVenusSurfaces() {
  const width=1024,height=512;
  const colored=document.createElement('canvas');
  colored.width=width;colored.height=height;
  const monochrome=colored.cloneNode();
  const context=colored.getContext('2d');
  const grayContext=monochrome.getContext('2d');
  const image=context.createImageData(width,height);
  const gray=grayContext.createImageData(width,height);
  for(let y=0;y<height;y++) for(let x=0;x<width;x++){
    const longitude=x/width*Math.PI*2,latitude=y/height*Math.PI;
    const px=Math.cos(longitude)*Math.sin(latitude),py=Math.cos(latitude),pz=Math.sin(longitude)*Math.sin(latitude);
    const warp=cloud(px*3+2,py*3,pz*3-4);
    const turbulence=cloud(px*13+warp*2,py*7+warp*1.8,pz*13+warp*2);
    const strands=cloud(px*36+warp*8,py*11+warp*4,pz*36+warp*8);
    const gold=THREE.MathUtils.smoothstep(turbulence,.38,.70)*.65;
    const detail=(strands-.48)*25;
    const index=(y*width+x)*4;
    const rgb=[242+detail-gold*12,240+detail-gold*43,233+detail-gold*78];
    for(let channel=0;channel<3;channel++)image.data[index+channel]=rgb[channel];
    const luminance=rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;
    for(let channel=0;channel<3;channel++)gray.data[index+channel]=luminance;
    image.data[index+3]=gray.data[index+3]=255;
  }
  context.putImageData(image,0,0);grayContext.putImageData(gray,0,0);
  const makeTexture=canvas=>{
    const texture=new THREE.CanvasTexture(canvas);
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.anisotropy=4;
    return texture;
  };
  return { colored:makeTexture(colored), monochrome:makeTexture(monochrome) };
}
