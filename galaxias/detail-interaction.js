let primaryDown = false;
let usedWheel = false;
window.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button === 0) {
    primaryDown = true;
    usedWheel = false;
  }
}, true);
function releaseMouse() { primaryDown = false; }
window.addEventListener('pointerup', releaseMouse, true);
window.addEventListener('pointercancel', releaseMouse, true);
window.addEventListener('blur', releaseMouse);

export function wheelUsedDuringPress() { return usedWheel; }

export function bindDetailExit(scene, active, close) {
  scene.addEventListener('wheel', e => {
    if (!active() || e.shiftKey || !(primaryDown || (e.buttons & 1)) ||
        !e.deltaY || e.target.closest('.drawing-side-panel,.internship-reader')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    usedWheel = true;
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
