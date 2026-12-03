// A short, local canvas transition: an orbit becomes a drawn frame.
// Nothing runs once the exhibition is visible or the dialog closes.
export function createDrawingEntrance(dialog, wall) {
  const canvas = document.createElement('canvas');
  canvas.className = 'drawing-entrance';
  canvas.setAttribute('aria-hidden', 'true');
  canvas.hidden = true;
  dialog.append(canvas);
  const context = canvas.getContext('2d');
  const artwork = new Image();
  artwork.src = 'assets/drawing/work-1.jpg';
  let frame = 0, width = 0, height = 0, started = 0;
  let seed = 71;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const stars = Array.from({length:190}, () => ({x:random(),y:random(),r:.3+random()*1.2,a:.15+random()*.65,phase:random()*6.28}));
  const clamp = value => Math.min(1, Math.max(0, value));
  function smooth(start, end, t) { const x = clamp((t-start)/(end-start)); return x*x*(3-2*x); }
  function resize() {
    width = dialog.clientWidth; height = dialog.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width*ratio);canvas.height = Math.round(height*ratio);
    context.setTransform(ratio,0,0,ratio,0,0);
  }
  function stop() {
    cancelAnimationFrame(frame);frame=0;
    canvas.hidden=true;canvas.style.opacity='';
    dialog.classList.remove('drawing-entering');wall.inert=false;
    window.removeEventListener('resize',resize);
  }
  function draw(now) {
    if (!dialog.open) { stop(); return; }
    const t = clamp((now-started)/3400);
    const dissolve = smooth(.76,1,t);
    canvas.style.opacity = String(1-dissolve);
    context.clearRect(0,0,width,height);
    context.fillStyle='#070809';context.fillRect(0,0,width,height);
    const cx=width/2,cy=height/2;
    const half=Math.min(width*.32,height*.25,210)*(1+smooth(.77,1,t)*.3);
    const starFade=1-smooth(.16,.7,t);
    for (const star of stars) {
      context.globalAlpha=star.a*starFade*(.8+.2*Math.sin(now*.001+star.phase));
      context.fillStyle='#e9edf4';context.beginPath();
      context.arc(star.x*width,star.y*height,star.r,0,Math.PI*2);context.fill();
    }
    // Dim neighboring orbits recede while one trace is pulled into a rectangle.
    context.save();context.translate(cx,cy);context.rotate(-.17);
    context.globalAlpha=.2*(1-smooth(.12,.48,t));context.strokeStyle='#c4c9d2';context.lineWidth=.7;
    for (let i=0;i<3;i++) {
      context.beginPath();context.ellipse(0,0,half*(1.15+i*.38),half*(.4+i*.16),0,0,Math.PI*2);context.stroke();
    }
    context.restore();
    const morph=smooth(.12,.56,t), trace=smooth(.01,.57,t);
    const points=[];
    for(let i=0;i<=400;i++) {
      const q=i/400,a=q*Math.PI*2-Math.PI/2+t*.8*(1-morph);
      const ox=Math.cos(a)*half*1.45,oy=Math.sin(a)*half*.58;
      const orbitX=ox*Math.cos(-.17)-oy*Math.sin(-.17);
      const orbitY=ox*Math.sin(-.17)+oy*Math.cos(-.17);
      const edge=q*4;
      let x,y;
      if(edge<1){x=-half+edge*half*2;y=-half;}
      else if(edge<2){x=half;y=-half+(edge-1)*half*2;}
      else if(edge<3){x=half-(edge-2)*half*2;y=half;}
      else{x=-half;y=half-(edge-3)*half*2;}
      points.push([cx+orbitX*(1-morph)+x*morph,cy+orbitY*(1-morph)+y*morph]);
    }
    context.globalAlpha=smooth(0,.1,t)*(1-smooth(.84,1,t));
    context.strokeStyle='#edf1f4';context.lineWidth=1.15;
    context.shadowColor='#d7e4ff';context.shadowBlur=9*(1-smooth(.5,.68,t));
    context.beginPath();
    const count=Math.max(1,Math.floor(trace*400));
    points.slice(0,count+1).forEach(([x,y],i)=>i?context.lineTo(x,y):context.moveTo(x,y));context.stroke();
    if(t<.6){
      context.fillStyle='#fff';context.beginPath();context.arc(...points[count],1.7,0,Math.PI*2);context.fill();
    }
    context.shadowBlur=0;
    const reveal=smooth(.53,.74,t);
    if(artwork.complete && artwork.naturalWidth){
      context.globalAlpha=reveal;
      context.drawImage(artwork,cx-half+9,cy-half+9,half*2-18,half*2-18);
      // A few fine graphite strokes remain around the image instead of a gold frame.
      context.strokeStyle='#bfc1c3';context.lineWidth=.45;
      context.strokeRect(cx-half+4,cy-half+4,half*2-8,half*2-8);
    }
    context.globalAlpha=1;
    if(t<1)frame=requestAnimationFrame(draw);else stop();
  }
  dialog.addEventListener('close',stop);
  return { play() {
    stop();
    if(matchMedia('(prefers-reduced-motion:reduce)').matches || !context)return;
    canvas.hidden=false;wall.inert=true;dialog.classList.add('drawing-entering');
    resize();window.addEventListener('resize',resize);started=performance.now();
    draw(started);
  } };
}
