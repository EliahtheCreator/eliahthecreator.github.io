import * as THREE from './three.module.js';
// A thin shell follows the true spherical limb, including off-axis close-ups.
const atmosphereGeometry=new THREE.SphereGeometry(1,64,48);
export function createAtmosphere(radius){
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
    uniforms:{tint:{value:new THREE.Color()},hoverStrength:{value:0}},
    vertexShader:`varying vec3 nView,eye,sunward;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        nView=normalMatrix*normal;
        eye=-p.xyz;
        sunward=(viewMatrix*vec4(0.,0.,0.,1.)).xyz-p.xyz;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`uniform vec3 tint;uniform float hoverStrength;
      varying vec3 nView,eye,sunward;
      void main(){
        vec3 n=normalize(nView);
        float facing=max(0.,dot(n,normalize(eye)));
        float lightSide=smoothstep(-.65,.82,dot(n,normalize(sunward)));
        float core=exp(-pow((facing-.27)/.092,2.));
        float haze=smoothstep(0.,.18,facing)*(1.-smoothstep(.22,.47,facing));
        vec3 color=mix(tint,vec3(1.),core*.94);
        float alpha=(core*.49+haze*.24)*mix(.18,1.,lightSide)*(1.+hoverStrength*.5);
        gl_FragColor=vec4(color,alpha);
      }`
  });
  const shell=new THREE.Mesh(atmosphereGeometry,material);
  shell.name='planet-atmosphere';
  shell.scale.setScalar(radius*1.038);
  return shell;
}
