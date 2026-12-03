export function bindDetailExit(scene, active, close) {
  scene.addEventListener('wheel', e => {
    if (!active() || !e.shiftKey || !(e.deltaY || e.deltaX) || e.target.closest('.drawing-side-panel,.internship-reader')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    scene.dispatchEvent(new Event('detail-wheel-exit'));
    close();
  }, {passive:false});
}

export function revealDetailPanel(panel) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  return panel.animate([
    {'--art-reveal':'0%', opacity:0, transform:'translateX(22px)'},
    {'--art-reveal':'115%', opacity:1, transform:'translateX(0)'}
  ], {duration:900, easing:'ease-out'});
}
