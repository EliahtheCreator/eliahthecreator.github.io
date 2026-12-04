import { stageProgress } from '../load-progress.js?v=2';
const coverSlides = [...document.querySelectorAll('.cover-slide')];
const coverDots = [...document.querySelectorAll('[data-slide]')];
const coverLocations = ['Campanile, Venice', 'Harbor, Venice', 'Piazzetta, Venice'];
let selectedCover = 0;
let coverRequest = 0;

const coverLoader=document.querySelector('.hero .galaxy-loader');
const coverProgress=stageProgress(coverLoader,['读取封面','显示照片']);
const firstCover=coverSlides[0];
if(firstCover.complete)coverProgress(1);
else firstCover.addEventListener('load',()=>coverProgress(1),{once:true});
firstCover.decode().then(()=>coverProgress(2),()=>coverLoader.remove());

async function selectCover(index) {
  selectedCover = (index + coverSlides.length) % coverSlides.length;
  const selectedIndex = selectedCover;
  const request = ++coverRequest;
  const image=coverSlides[selectedIndex];
  if(image.dataset.src && !image.hasAttribute('src')){
    for(const source of image.parentElement.querySelectorAll('source'))source.srcset=source.dataset.srcset;
    image.src=image.dataset.src;
  }
  try {
    await coverSlides[selectedIndex].decode();
  } catch {
    return;
  }
  if (request !== coverRequest) return;
  coverSlides.forEach((slide, i) => slide.classList.toggle('active', i === selectedIndex));
  coverDots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === selectedIndex)));
  document.querySelector('.cover-location').textContent = coverLocations[selectedIndex];
}

document.querySelector('.cover-previous').addEventListener('click', () => selectCover(selectedCover - 1));
document.querySelector('.cover-next').addEventListener('click', () => selectCover(selectedCover + 1));
coverDots.forEach(dot => dot.addEventListener('click', () => selectCover(Number(dot.dataset.slide))));

// Move the location and navigation together, aligned by the navigation's center.
const coverHero = document.querySelector('.hero');
const coverEntry = document.querySelector('.discover');
const coverControls = document.querySelector('.cover-gallery-controls');
const coverNavigation = document.querySelector('.cover-gallery-navigation');

function alignCoverControls() {
  if (window.innerWidth <= 700) {
    coverControls.style.removeProperty('top');
    coverControls.style.removeProperty('bottom');
    return;
  }
  const heroBounds = coverHero.getBoundingClientRect();
  const entryBounds = coverEntry.getBoundingClientRect();
  const navigationOffset = coverNavigation.offsetTop + coverNavigation.offsetHeight / 2;
  coverControls.style.bottom = 'auto';
  coverControls.style.top = (entryBounds.top - heroBounds.top + entryBounds.height / 2 - navigationOffset) + 'px';
}
const coverLayoutObserver = new ResizeObserver(alignCoverControls);
coverLayoutObserver.observe(coverHero);
coverLayoutObserver.observe(document.querySelector('.hero-content'));
coverLayoutObserver.observe(coverControls);
window.addEventListener('resize', alignCoverControls);
document.fonts.ready.then(alignCoverControls);
alignCoverControls();
