// One shared clock switch for the overview and all planetary subsystems.
export const universeMotion = { paused: false };
const controls = new Set();
function updateControls() {
  for (const button of controls) {
    button.setAttribute('aria-pressed', String(universeMotion.paused));
    button.setAttribute('aria-label', universeMotion.paused ? '继续所有星球的运动' : '暂停所有星球的运动');
    button.innerHTML = `<span aria-hidden="true">${universeMotion.paused ? '▶' : 'Ⅱ'}</span><span>${universeMotion.paused ? '继续运转' : '暂停运转'}</span>`;
  }
}
export function createMotionControl(className = 'universe-pause') {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  controls.add(button);
  button.addEventListener('click', () => {
    universeMotion.paused = !universeMotion.paused;
    updateControls();
  });
  updateControls();
  return button;
}
