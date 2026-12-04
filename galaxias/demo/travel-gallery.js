const cities = [{id:'venice',name:'Venice',zh:'威尼斯',country:'Italy',photos:[1,2,3]}];
const countries = [{id:'italy',name:'Italy',zh:'意大利',cities:['venice']}];
const countryMaps = {italy:{src:'../assets/maps/italy-outline-glow.svg',width:1202,height:1309,markers:{venice:[49,23]}}};
const worldLocations = {italy:{x:53.5,y:35.4,labelX:65,labelY:27}};
const photos = cities.flatMap(city => city.photos.map(number => ({number,city})));
const photoCaptions = {1:'从钟楼俯瞰 · From the Campanile',2:'威尼斯港 · Venice Harbor',3:'小广场 · The Piazzetta'};
const videoSources = {};
const imagePath = (number,size) => 'assets/'+(size==='thumb'?'thumb':'venice')+'-'+number+'.webp';

export function createTravelGallery() {
  const dialog = document.createElement('dialog');
  dialog.className = 'travel-dialog';
  dialog.setAttribute('aria-labelledby', 'travel-title');
  dialog.innerHTML = `
    <button class="travel-close" aria-label="关闭旅行相册，返回Life小星系">×</button>
    <div class="travel-album">
      <header class="travel-header"><div><h2 id="travel-title">Travel <span>旅行</span></h2></div></header>
      <div class="travel-countries"><div class="travel-world-map"><div class="travel-world-stage"><img class="travel-world-art" src="../assets/maps/world-antique-hd.jpg" alt="古航海世界地图，标注旅行足迹与即将前往的国家" decoding="async"><svg class="travel-world-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${countries.map(country => {const p = worldLocations[country.id];return `<path d="M${p.x} ${p.y} L${p.labelX} ${p.labelY}"/><circle cx="${p.x}" cy="${p.y}" r=".35"/>`;}).join('')}</svg>${countries.map(country => {const p=worldLocations[country.id];return `<button class="travel-world-country" data-country="${country.id}" style="left:${p.labelX}%;top:${p.labelY}%" aria-label="打开${country.zh}地图">${country.name}${country.planned ? '<small>About to go</small>' : ''}</button>`;}).join('')}<div class="travel-world-cities"></div></div></div></div>
      <div class="travel-map-page" hidden><div class="travel-map-heading"><h3></h3><p>点亮的地方，是我留下足迹的城市。点击城市，打开相册。</p></div><div class="travel-country-map"></div><small class="travel-map-caption">旅行足迹 · 简化地图</small></div>
      <div class="travel-city-page" hidden><div class="travel-collection">${cities.map(city => `<section class="travel-city" data-group="${city.id}" hidden><h3>${city.name}<span>${city.zh} · ${city.country}</span><small>${String(city.photos.length).padStart(2, '0')}</small></h3><div class="travel-grid">${city.photos.map(number => `<figure class="travel-photo-item"><button class="travel-photo" data-photo="${number}" aria-label="放大${city.zh}照片 ${number}"><img src="${imagePath(number, 'thumb')}" alt="${city.zh}旅行照片 ${number}" loading="lazy" decoding="async">${photoCaptions[number] ? `<span>${photoCaptions[number]}</span>` : ''}${videoSources[number] ? '<b class="travel-video-badge" aria-hidden="true">▶</b>' : ''}</button></figure>`).join('')}</div></section>`).join('')}</div></div>
    </div>
    <div class="travel-viewer" hidden><figure><img class="travel-full-photo" alt=""><video class="travel-full-video" controls playsinline preload="metadata" hidden></video><figcaption aria-live="polite"></figcaption></figure><div class="travel-viewer-controls"><button class="travel-prev" aria-label="上一张照片">←</button><span></span><button class="travel-next" aria-label="下一张照片">→</button></div></div>`;
  const toolbar = document.createElement('div');
  toolbar.className = 'travel-toolbar';
  toolbar.append(dialog.querySelector('.travel-close'));
  dialog.prepend(toolbar);
  document.body.append(dialog);
  // A native modal can stop wheel chaining at its edge even without a body lock.
  dialog.addEventListener('wheel', event => {
    if (event.ctrlKey || !event.deltaY) return;
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? dialog.clientHeight : 1);
    let element = event.target instanceof Element ? event.target : dialog;
    while (element) {
      const overflow = getComputedStyle(element).overflowY;
      const scrollable = /auto|scroll/.test(overflow) && element.scrollHeight > element.clientHeight + 1;
      if (scrollable && (delta < 0 ? element.scrollTop > 0 : element.scrollTop < element.scrollHeight - element.clientHeight - 1)) return;
      if (element === dialog) break;
      element = element.parentElement;
    }
    event.preventDefault();
    window.scrollBy({ top: delta, behavior: 'instant' });
  }, { passive: false });
  const album = dialog.querySelector('.travel-album');
  const viewer = dialog.querySelector('.travel-viewer');
  const fullPhoto = dialog.querySelector('.travel-full-photo');
  const fullVideo = dialog.querySelector('.travel-full-video');
  function stopVideo() { fullVideo.pause(); fullVideo.removeAttribute('src'); fullVideo.load(); }
  const closeButton = dialog.querySelector('.travel-close');
  let selection = '';
  let selectedCountry;
  const countryCards = dialog.querySelector('.travel-countries');
  const mapPage = dialog.querySelector('.travel-map-page');
  const cityPage = dialog.querySelector('.travel-city-page');
  const countryMap = dialog.querySelector('.travel-country-map');
  const worldMap = dialog.querySelector('.travel-world-map');
  const worldStage = dialog.querySelector('.travel-world-stage');
  worldMap.append(mapPage);
  const preview = document.createElement('div');
  preview.className = 'travel-city-preview';
  preview.setAttribute('aria-hidden', 'true');
  preview.innerHTML = '';
  mapPage.append(preview);
  let previewTimer;
  function hidePreview() {
    clearTimeout(previewTimer);
    preview.classList.remove('visible', 'in-color');
  }
  function showCityPreview(button, city) {
    hidePreview();
    preview.innerHTML = city.photos.slice(0,3).map((number,index) => `<figure class="city-preview-card" style="--card:${index}"><img src="${imagePath(number, 'thumb')}" alt="${city.zh}旅行照片 ${index+1}" decoding="async"></figure>`).join('') + `<small class="city-preview-count">${city.photos.length} ITEMS</small>`;
    const parent = mapPage.getBoundingClientRect(), anchor = button.getBoundingClientRect();
    const width = Math.min(184, mapPage.clientWidth - 24);
    preview.style.width = width + 'px';
    preview.style.left = Math.max(12, Math.min(anchor.left - parent.left + 24, mapPage.clientWidth - width - 12)) + 'px';
    const top = anchor.top - parent.top - 145;
    preview.style.top = Math.max(10, top > 30 ? top : anchor.bottom - parent.top + 12) + mapPage.scrollTop + 'px';
    preview.classList.add('visible');
    previewTimer = setTimeout(() => preview.classList.add('in-color'), 500);
  }
  function fitCountryMap() {
    const map = selectedCountry && countryMaps[selectedCountry.id];
    if (map && !mapPage.hidden) {
      const availableHeight = Math.max(180, worldMap.clientHeight - 130);
      countryMap.style.width = Math.min(worldMap.clientWidth - 38, availableHeight * map.width / map.height, 820) + 'px';
    } else countryMap.style.width = '';
  }
  new ResizeObserver(fitCountryMap).observe(worldMap);
  let current = 0;
  let closeTimer;
  let lastPhotoButton;
  let scrollY = 0;
  const visiblePhotos = () => photos.filter(photo => selection === 'all' || photo.city.id === selection);
  function showPhoto(number) {
    const list = visiblePhotos();
    current = list.findIndex(photo => photo.number === number);
    const photo = list[current];
    stopVideo();
    const isVideo = Boolean(videoSources[photo.number]);
    fullPhoto.hidden = isVideo;
    fullVideo.hidden = !isVideo;
    if (isVideo) {
      fullVideo.src = videoSources[photo.number];
      fullVideo.poster = imagePath(photo.number, 'thumb');
    } else fullPhoto.src = imagePath(photo.number, 'full');
    fullPhoto.alt = photoCaptions[photo.number] || `${photo.city.zh}旅行照片 ${photo.number}`;
    dialog.querySelector('.travel-viewer figcaption').textContent = photoCaptions[photo.number] || '';
    dialog.querySelector('.travel-viewer-controls span').textContent = `${String(current + 1).padStart(2, '0')} / ${String(list.length).padStart(2, '0')}`;
    fullPhoto.getAnimations().forEach(animation => animation.cancel());
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) fullPhoto.animate([{ opacity: .25, transform: 'scale(.985)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
    const wasHidden = viewer.hidden;
    album.hidden = true;
    viewer.hidden = false;
    closeButton.setAttribute('aria-label', '返回城市相册');
    if (wasHidden) closeButton.focus({preventScroll:true});
  }
  function backToAlbum() {
    stopVideo();
    viewer.hidden = true;
    album.hidden = false;
    closeButton.setAttribute('aria-label', '返回国家地图');
    if (lastPhotoButton) lastPhotoButton.focus({ preventScroll: true });
    dialog.scrollTop = scrollY;
  }
  function close() {
    hidePreview();
    if (!dialog.open || dialog.classList.contains('closing')) return;
    dialog.classList.add('closing');
    closeTimer = setTimeout(() => dialog.close(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 220);
  }
  dialog.addEventListener('close', () => {
    stopVideo();
    clearTimeout(closeTimer);
    dialog.classList.remove('closing');
    fullPhoto.removeAttribute('src');
  });
  function back() {
    if (!viewer.hidden) backToAlbum();
    else if (!cityPage.hidden) showMap(selectedCountry);
    else if (!mapPage.hidden) showCountries();
    else close();
  }
  closeButton.onclick = back;
  function animatePage(element) {
    dialog.scrollTop = 0;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) element.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 350, easing: 'ease-out' });
  }
  function showCountries(focus = true) {
    hidePreview();
    countryCards.hidden = false; mapPage.hidden = true; cityPage.hidden = true;
    countryMap.innerHTML = '';
    closeButton.setAttribute('aria-label', '关闭旅行相册，返回Life小星系');
    worldStage.inert = false;
    worldMap.classList.remove('country-open');
    animatePage(countryCards);
    dialog.scrollTop = 0;
    if (focus && selectedCountry) dialog.querySelector(`[data-country="${selectedCountry.id}"]`).focus({preventScroll:true});
  }
  function showMap(country) {
    hidePreview();
    selectedCountry = country;
    closeButton.setAttribute('aria-label', '返回世界地图');
    countryCards.hidden = false; mapPage.hidden = false; cityPage.hidden = true;
    worldStage.inert = true;
    worldMap.classList.add('country-open');
    dialog.querySelector('.travel-map-heading h3').textContent = country.name + ' · ' + country.zh;
    dialog.querySelector('.travel-map-heading p').textContent = country.planned ? 'About to go' : country.cities.length ? '点击城市，打开相册。' : '';
    const map = countryMaps[country.id];
    countryMap.className = map ? 'travel-country-map outline-map' : 'travel-country-map travel-country-pending';
    countryMap.style.aspectRatio = map ? `${map.width} / ${map.height}` : 'auto';
    countryMap.style.maxWidth = map && map.width > map.height * 1.3 ? '820px' : '';
    countryMap.innerHTML = (map ? `<img class="travel-map-art" src="${map.src}" alt="${country.zh}透明白色发光线稿地图">` : '<p class="travel-map-pending">国家地图待补充</p>') + country.cities.map(id => {
      const city = cities.find(item => item.id === id), [x, y] = map?.markers[id] || [0, 0];
      return `<button class="${map ? 'travel-map-city' : 'travel-city-link'}" data-city="${id}" style="left:${x}%;top:${y}%" aria-label="打开${city.zh}相册，${city.photos.length}张照片"><i aria-hidden="true"></i><span>${city.name}<small>${city.zh}</small></span></button>`;
    }).join('');
    dialog.querySelector('.travel-map-caption').textContent = map ? '旅行足迹 · ' + country.zh : '';
    countryMap.querySelectorAll('[data-city]').forEach(button => {
      const city = cities.find(item => item.id === button.dataset.city);
      button.addEventListener('pointerenter', () => showCityPreview(button, city));
      button.addEventListener('pointerleave', hidePreview);
      button.addEventListener('focus', () => showCityPreview(button, city));
      button.addEventListener('blur', hidePreview);
      button.onclick = () => {
      hidePreview();
      selection = button.dataset.city;
      countryCards.hidden = true; mapPage.hidden = true; cityPage.hidden = false;
      dialog.querySelectorAll('[data-group]').forEach(group => { group.hidden = group.dataset.group !== selection; });
      animatePage(cityPage);
      closeButton.setAttribute('aria-label', '返回国家地图');
      closeButton.focus({preventScroll:true});
      };
    });
    fitCountryMap();
    animatePage(mapPage);
    dialog.scrollTop = 0;
    closeButton.focus({preventScroll:true});
  }
  dialog.querySelectorAll('[data-country]').forEach(button => button.onclick = () => showMap(countries.find(country => country.id === button.dataset.country)));
  dialog.querySelectorAll('[data-photo]').forEach(button => button.onclick = () => {
    lastPhotoButton = button;
    scrollY = dialog.scrollTop;
    showPhoto(Number(button.dataset.photo));
  });
  function step(direction) {
    const list = visiblePhotos();
    showPhoto(list[(current + direction + list.length) % list.length].number);
  }
  dialog.querySelector('.travel-prev').onclick = () => step(-1);
  dialog.querySelector('.travel-next').onclick = () => step(1);
  // Capture Escape before the scene's global handler can leave Life.
  window.addEventListener('keydown', event => {
    if (!dialog.open) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopImmediatePropagation();
      back();
    } else if (!viewer.hidden && ['ArrowLeft', 'ArrowRight'].includes(event.key)) {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }, true);
  dialog.addEventListener('cancel', event => { event.preventDefault(); back(); });
  return {
    open() {
      if (dialog.open) return;
      album.hidden = false;
      viewer.hidden = true;
      dialog.showModal();
      showCountries(false);
    },
    close
  };
}
