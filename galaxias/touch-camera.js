// Only the 3D canvas owns these gestures. Text, menus and photo albums keep native scrolling.
export function bindTouchCamera(canvas,scene,zoom,rotate){
  let origin,last,mode='',handled=false;
  function sample(touches){
    const a=touches[0],b=touches[1]||a;
    return {count:touches.length,x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,
      span:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
  }
  function reset(touches){
    origin=last=touches.length?sample(touches):null;
    mode='';
  }
  canvas.addEventListener('touchstart',event=>{
    if(event.touches.length===1)handled=false;
    else handled=true;
    reset(event.touches);
  },{passive:true});
  canvas.addEventListener('touchmove',event=>{
    if(!origin||event.touches.length>2)return;
    const point=sample(event.touches);
    if(point.count!==origin.count){reset(event.touches);return;}
    const dx=point.x-origin.x,dy=point.y-origin.y,spread=point.span-origin.span;
    if(!mode){
      if(point.count===2){
        if(Math.abs(spread)>6&&Math.abs(spread)>Math.abs(dy)*1.1)mode='zoom';
        else if(Math.abs(dy)>6)mode='scroll';
      }else if(Math.max(Math.abs(dx),Math.abs(dy))>6)mode=Math.abs(dy)>=Math.abs(dx)?'scroll':'rotate';
    }
    if(!mode)return;
    event.preventDefault();
    handled=true;
    if(mode==='scroll')window.scrollBy({top:last.y-point.y,behavior:'instant'});
    else if(mode==='zoom')zoom(Math.log(Math.max(1,last.span)/Math.max(1,point.span)));
    else rotate(point.x-last.x,point.y-last.y);
    last=point;
  },{passive:false});
  for(const type of ['touchend','touchcancel'])canvas.addEventListener(type,event=>reset(event.touches),{passive:true});
  scene.addEventListener('pointerup',event=>{
    if(event.pointerType==='touch'&&handled&&event.target===canvas){
      event.stopImmediatePropagation();
      scene.dispatchEvent(new Event('pointercancel'));
    }
  },true);
}
