// Coordinates follow the two faces in the original 416 × 208 engraving.
const faces = {
  day: {
    left: 0, seam: 104,
    patch: 'M72 103 Q76 98 83 99 Q94 98 99 106 Q95 111 84 110 Q77 111 72 106Z M110 106 Q115 98 125 99 Q132 98 138 103 L137 107 Q132 111 123 110 Q114 112 110 106Z',
    lid: 'M75 102 Q84 110 97 105 M112 105 Q123 110 134 102',
    lashes: 'M79 105l-2 1 M83 106.5l-1.4 1.4 M129 105.5l1.4 1.1 M132 104l1.8.6'
  },
  night: {
    left: 208, seam: 94,
    patch: 'M345.5 89 Q351 87.5 358 90.5 L367 91 L366 95 Q359 94.5 354 97 Q350 99 347 98Z',
    lid: 'M346.5 92 Q352 97 359 93.5 Q362 92.5 365.5 92',
    lashes: 'M358 94l1 .9 M362 93l1.4.7'
  }
};
for (const [mode,face] of Object.entries(faces)) {
  const button=document.querySelector('[data-mode="'+mode+'"]');
  const icon=button.querySelector('.mode-icon');
  const clip='eye-patch-'+mode;
  icon.innerHTML=`<svg width="100%" height="100%" viewBox="${face.left} 0 208 208" aria-hidden="true">
    <defs><clipPath id="${clip}"><path d="${face.patch}"/></clipPath></defs>
    <path d="${face.patch}" fill="#fff"/>
    <g fill="none" stroke="#343434" stroke-linecap="round"><path d="${face.lid}" stroke-width="1.35"/><path d="${face.lashes}" stroke-width=".65"/></g>
    <g class="moving-eye" style="transform-origin:0 ${face.seam}px" clip-path="url(#${clip})">
      <image href="assets/sol-luna.webp" width="416" height="208"/>
    </g>
  </svg>`;
  const eye=icon.querySelector('.moving-eye');
  const resting=mode==='day'?0:1;
  const pose=value=>'scaleY('+value+')';
  eye.style.transform=pose(resting);
  let motion,timer;
  function reset(){
    clearTimeout(timer);
    motion?.cancel();
    button.classList.remove('show-eye-motion');
  }
  button.addEventListener('click',()=>{
    reset();
    button.classList.add('show-eye-motion');
    motion=eye.animate([{transform:pose(resting)},{transform:pose(1-resting)}],{
      duration:matchMedia('(prefers-reduced-motion:reduce)').matches?0:650,
      easing:'cubic-bezier(.35,.05,.2,1)',fill:'forwards'
    });
    timer=setTimeout(()=>{
      button.classList.remove('show-eye-motion');
      if(!button.matches(':hover,:focus-visible'))reset();
    },1300);
  });
  button.addEventListener('pointerleave',()=>{if(!button.classList.contains('show-eye-motion'))reset()});
  button.addEventListener('blur',reset);
}
