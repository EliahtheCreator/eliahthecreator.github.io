import { keywordTopics, lifeTopics, explorationTopics, internshipTopics } from './satellite-topics.js?v=2';
const menuToggle = document.querySelector('.galaxy-menu-toggle');
const planetMenu = document.querySelector('#planet-menu');

function closePlanetMenu() {
  clearTimeout(menuCloseTimer);
  planetMenu.classList.remove('is-open');
  planetMenu.inert = true;
  planetMenu.setAttribute('aria-hidden', 'true');
  menuToggle.setAttribute('aria-expanded', 'false');
}
const galaxyMenu = document.querySelector('.galaxy-menu');
let menuCloseTimer;
function positionPlanetMenu(){
  planetMenu.style.setProperty('--mobile-menu-left',(8-galaxyMenu.getBoundingClientRect().left)+'px');
}
window.addEventListener('resize',positionPlanetMenu);
function openPlanetMenu() {
  positionPlanetMenu();
  clearTimeout(menuCloseTimer);
  planetMenu.classList.add('is-open');
  planetMenu.inert = false;
  planetMenu.setAttribute('aria-hidden', 'false');
  menuToggle.setAttribute('aria-expanded', 'true');
}
galaxyMenu.addEventListener('pointerenter', event => {
  if (event.pointerType === 'mouse') openPlanetMenu();
});
galaxyMenu.addEventListener('pointerleave', event => {
  if (event.pointerType === 'mouse') {
    menuCloseTimer = setTimeout(closePlanetMenu, 180);
  }
});
planetMenu.addEventListener('pointerenter', () => clearTimeout(menuCloseTimer));
galaxyMenu.addEventListener('focusin', event => {
  if (event.target.matches(':focus-visible')) openPlanetMenu();
});
galaxyMenu.addEventListener('focusout', event => {
  if (!galaxyMenu.contains(event.relatedTarget)) closePlanetMenu();
});
menuToggle.addEventListener('click', event => {
  document.querySelector('#universe').scrollIntoView({
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    block: 'start'
  });
  if (event.detail === 0 || matchMedia('(hover: hover)').matches) {
    openPlanetMenu();
  } else {
    if (!planetMenu.classList.contains('is-open')) openPlanetMenu();
    else closePlanetMenu();
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.galaxy-menu')) closePlanetMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && planetMenu.classList.contains('is-open')) {
    closePlanetMenu();
    menuToggle.focus();
  }
});
function navigateToPlanet(planet, satellite) {
  closePlanetMenu();
  document.querySelector('#scene').scrollIntoView({behavior:'smooth',block:'center'});
  window.dispatchEvent(new CustomEvent('open-planet',{detail:{planet,satellite}}));
}
{
  const topicsByPlanet=[lifeTopics,keywordTopics,explorationTopics,internshipTopics,null];
  planetMenu.querySelectorAll('[data-planet]').forEach(button => {
    const planet=Number(button.dataset.planet);
    const topics=topicsByPlanet[planet];
    if(!topics)return;
    const row=document.createElement('div');
    row.className='planet-nav-row';
    button.before(row);
    const list=document.createElement('div');
    list.className='satellite-menu';
    list.setAttribute('aria-label',button.textContent+'卫星');
    const toggle=document.createElement('button');
    toggle.className='satellite-toggle';
    toggle.textContent='›';
    toggle.setAttribute('aria-label','展开'+button.querySelector('span').textContent+'卫星');
    list.id='nav-satellites-'+planet;
    toggle.setAttribute('aria-controls',list.id);
    row.append(button,toggle,list);
    function expand(open){
      if(open)for(const other of planetMenu.querySelectorAll('.planet-nav-row.expanded')){
        if(other===row)continue;
        other.classList.remove('expanded');other.querySelector('.satellite-menu').inert=true;
        other.querySelector('.satellite-toggle').setAttribute('aria-expanded','false');
      }
      list.inert=!open;
      row.classList.toggle('expanded',open);
      toggle.setAttribute('aria-expanded',String(open));
    }
    expand(false);
    row.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')expand(true);});
    row.addEventListener('pointerleave',()=>expand(false));
    row.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))expand(true);});
    row.addEventListener('focusout',e=>{if(!row.contains(e.relatedTarget))expand(false);});
    toggle.onclick=()=>expand(list.inert||matchMedia('(hover:hover)').matches);
    topics.forEach((topic,index)=>{
      const link=document.createElement('button');
      const name=document.createElement('span'),subtitle=document.createElement('small');
      name.textContent=topic.name;
      subtitle.textContent=topic.name!==topic.title?topic.title+' · '+topic.subtitle:topic.subtitle||topic.hoverLabel.split('\n')[0];
      link.append(name,subtitle);
      link.onclick=()=>navigateToPlanet(planet,index);
      list.append(link);
    });
  });
}
planetMenu.querySelectorAll('[data-planet]').forEach(button=>{
  button.onclick=()=>navigateToPlanet(Number(button.dataset.planet));
});

const modeButtons = [...document.querySelectorAll('[data-mode]')];
function applyTheme(mode) {
  document.documentElement.classList.toggle('day-mode', mode === 'day');
  document.documentElement.dataset.themeMode = mode;
  modeButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  });
}
let savedMode = 'night';
try {
  const stored = localStorage.getItem('mira-demo-theme');
  if (['day', 'night', 'astra'].includes(stored)) savedMode = stored;
} catch {}
applyTheme(savedMode);
const astraGreeting = document.createElement('div');
astraGreeting.className = 'astra-greeting';
astraGreeting.setAttribute('role', 'status');
astraGreeting.hidden = true;
astraGreeting.innerHTML = '<span>Go explore Galaxias.</span><small>去探索Galaxias Mira吧。</small>';
document.body.append(astraGreeting);
let greetingAnimation;
function showAstraGreeting() {
  greetingAnimation?.cancel();
  astraGreeting.hidden = false;
  const animation = astraGreeting.animate([
    { opacity: 0, offset: 0 },
    { opacity: 1, offset: .2 },
    { opacity: 1, offset: .7 },
    { opacity: 0, offset: 1 }
  ], { duration: 3200, easing: 'ease-in-out', fill: 'both' });
  greetingAnimation = animation;
  animation.onfinish = () => { astraGreeting.hidden = true; };
}
let activeThemeTransition;
modeButtons.forEach(button => {
  button.addEventListener('click', () => {
    const mode = button.dataset.mode;
    if (document.documentElement.dataset.themeMode === mode) {
      if (mode === 'astra') showAstraGreeting();
      return;
    }
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    activeThemeTransition?.skipTransition();
    if (document.startViewTransition && !reducedMotion) {
      activeThemeTransition = document.startViewTransition(() => applyTheme(mode));
    } else {
      applyTheme(mode);
    }
    if (mode === 'astra') {
      if (activeThemeTransition && !reducedMotion) activeThemeTransition.ready.then(showAstraGreeting).catch(() => {});
      else showAstraGreeting();
    }
    try { localStorage.setItem('mira-demo-theme', mode); } catch {}
  });
});

const navigationHeader = document.querySelector('.site-header');
let navigationScrollPending = false;
function updateNavigationBackground() {
  const progress = Math.min(Math.max(window.scrollY / 140, 0), 1);
  navigationHeader.style.setProperty('--navigation-opacity', String(progress * .52));
  navigationHeader.style.setProperty('--navigation-blur', (progress * 12) + 'px');
  navigationScrollPending = false;
}
window.addEventListener('scroll', () => {
  if (!navigationScrollPending) {
    navigationScrollPending = true;
    requestAnimationFrame(updateNavigationBackground);
  }
}, { passive: true });
updateNavigationBackground();
