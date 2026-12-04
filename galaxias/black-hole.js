import * as THREE from './three.module.js';

export const BLACK_HOLE_DIRECTION=new THREE.Vector3(-.82,-.12,.57).normalize();

// Animate the filaments in the original texture while keeping its silhouette and bloom anchored.
export function createBlackHole(scene) {
  const texture=new THREE.TextureLoader().load(new URL('./assets/space/black-hole-restored-v1.png',import.meta.url).href,loaded=>{material.uniforms.texel.value.set(1/loaded.image.width,1/loaded.image.height);});
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=8;
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,
    uniforms:{image:{value:texture},astra:{value:0},flowTime:{value:0},texel:{value:new THREE.Vector2(1/1549,1/1015)}},
    vertexShader:`varying vec2 imageUV;
      void main(){imageUV=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D image;uniform float astra;uniform float flowTime;uniform vec2 texel;varying vec2 imageUV;
      float holeLuma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
      vec3 holeSample(vec2 p){
        if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)return vec3(0.);
        return texture2D(image,p).rgb;
      }
      void main(){
        // Expand the drawing margin, keeping the reference itself at its existing world size.
        vec2 uv=(imageUV-.5)*1.35+.5;
        vec3 original=holeSample(uv);
        float originalLight=holeLuma(original);
        float across=(uv.y-.5)-.55*(uv.x-.5);

        // Measure angles in image pixels, with left/right relative to the tilted disc.
        vec2 metric=vec2(texel.y/texel.x,1.);
        vec2 origin=vec2(.487,.519);
        vec2 p=(uv-origin)*metric;
        vec2 axis=normalize(vec2(1.,.47));
        float side=dot(p,axis);
        float height=dot(p,vec2(-axis.y,axis.x));
        // Shift the deformation footprints into the bright band at its two crossings.
        // The compact windows leave the other filaments and their travel unchanged.
        float junction=(1.-smoothstep(.020,.085,abs(abs(side)-.25)))
                      *(1.-smoothstep(.025,.095,abs(height)));
        float maskHeight=height+.022*junction;
        float maskAcross=across-.022*junction;
        float textureMask=exp(-maskAcross*maskAcross*180.)*smoothstep(.025,.30,originalLight);
        float radius=length(p);
        float ring=smoothstep(.16,.22,radius)*(1.-smoothstep(.31,.39,radius))
                  *smoothstep(.023,.080,abs(maskHeight))*smoothstep(.009,.14,originalLight);
        // Start at the midpoint of each arc; the outer filaments follow a little later.
        float arcDistance=atan(abs(side),max(abs(height),.0001));
        float swing=sin(max(0.,flowTime*.84-arcDistance*.55));
        // Inverse texture lookup: positive sampling angle gives clockwise visual motion.
        float angle=.085*swing*(2.*smoothstep(-.023,.023,side)-1.)*ring;
        float c=cos(angle),s=sin(angle);
        vec2 rotated=vec2(c*p.x-s*p.y,s*p.x+c*p.y);
        float drift=mix(.007,.017,smoothstep(-.02,.21,side))*sin(flowTime*.65)*textureMask;
        vec2 detailUV=uv+(rotated-p)/metric+vec2(.90,.44)*drift;
        vec3 source=holeSample(detailUV);
        // Sharpen only native image detail; the separately sampled bloom stays soft.
        vec3 average=(holeSample(detailUV+vec2(texel.x,0.))
                     +holeSample(detailUV-vec2(texel.x,0.))
                     +holeSample(detailUV+vec2(0.,texel.y))
                     +holeSample(detailUV-vec2(0.,texel.y)))*.25;
        source=max(vec3(0.),source+(source-average)*.65);
        // At the two disc/arc crossings carry filament contrast through the flow,
        // while the broad contour stays registered to the reference image.
        float crossing=(1.-smoothstep(.075,.17,abs(abs(side)-.265)))
                      *(1.-smoothstep(.060,.135,abs(height+.024)));
        if(crossing>0.){
          float baseHere=holeLuma(textureLod(image,uv,4.).rgb);
          float baseThere=holeLuma(textureLod(image,detailUV,4.).rgb);
          float fineHere=(originalLight+.035)/(baseHere+.035);
          float fineThere=(holeLuma(source)+.035)/(baseThere+.035);
          vec3 anchored=original*clamp(fineThere/fineHere,.74,1.35);
          source=mix(source,anchored,crossing);
        }
        float light=dot(source,vec3(.2126,.7152,.0722));
        vec3 hue=mix(vec3(light),mix(source,vec3(light),.24),astra);
        // A gentle highlight shoulder preserves fine filaments rather than clipping to white.
        // A low-contrast light pattern travels along the diagonal disc, without moving UVs.
        float along=(uv.x-.5)*.90+(uv.y-.5)*.44;
        float phase=along*42.+across*12.;
        float discWeight=exp(-across*across*110.)*smoothstep(.02,.35,light);
        float shimmer=1.+.09*(sin(phase-flowTime*.48)-sin(phase))*discWeight;
        vec3 animatedHue=hue*shimmer;
        vec3 color=animatedHue*1.95/(vec3(1.)+animatedHue*.95);
        float edge=smoothstep(0.,.10,uv.x)*smoothstep(0.,.10,1.-uv.x)
                  *smoothstep(0.,.12,uv.y)*smoothstep(0.,.12,1.-uv.y);
        // Preserve the reference's dark center without drawing a replacement black disc.
        float center=1.-smoothstep(.23,.30,length((uv-.5)*vec2(1.526,1.)));
        float alpha=max(smoothstep(.0015,.055,originalLight),center)*edge;
        // Two scales of bloom follow the actual luminous filaments in the reference.
        // Sampling only the bloom leaves the original image sharp.
        float closeGlow=0.,wideGlow=0.;
        for(int i=0;i<8;i++){
          float a=float(i)*.785398;
          vec2 direction=vec2(cos(a)/1.526,sin(a));
          float nearLight=holeLuma(holeSample(uv+direction*.035));
          closeGlow+=pow(max(nearLight-.018,0.),.75)/8.;
        }
        // Spread the same outer glow over a larger disc, without increasing its gain.
        for(int i=0;i<16;i++){
          float a=float(i)*2.399963;
          float r=.30*sqrt((float(i)+.5)/16.);
          vec2 offset=vec2(cos(a)/1.526,sin(a))*r;
          float farLight=holeLuma(holeSample(uv+offset));
          wideGlow+=pow(max(farLight-.018,0.),.75)/16.;
        }
        float haloEdge=smoothstep(0.,.12,imageUV.x)*smoothstep(0.,.12,1.-imageUV.x)
                      *smoothstep(0.,.12,imageUV.y)*smoothstep(0.,.12,1.-imageUV.y);
        float darkCenter=center*(1.-smoothstep(.025,.12,light));
        float breathing=1.+.06*sin(flowTime*.32);
        float glow=(closeGlow*.95*edge+wideGlow*.95*haloEdge)*(1.-darkCenter*.85)*breathing;
        vec3 glowColor=mix(vec3(1.),vec3(1.,.93,.82),astra);
        vec3 energy=color*alpha+glowColor*glow*(vec3(1.)-color*alpha);
        float combinedAlpha=min(1.,alpha+glow);
        gl_FragColor=vec4(energy/max(combinedAlpha,.0001),combinedAlpha);
      }`
  });
  const hole=new THREE.Mesh(new THREE.PlaneGeometry(14.175,9.2896875),material);
  hole.name='distant-black-hole';
  hole.position.copy(BLACK_HOLE_DIRECTION.clone().multiplyScalar(8.6));
  hole.lookAt(0,0,0);
  hole.renderOrder=10;
  scene.add(hole);
  return material;
}
