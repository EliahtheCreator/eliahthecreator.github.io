// Photo order and locations follow Eliah's confirmed attachment numbering.
const cities = [
  { id: 'hangzhou', name: 'Hangzhou', zh: '杭州', country: 'China*', photos: [91, 92, 93, 94] },
  { id: 'fuzhou', name: 'Fuzhou', zh: '福州', country: 'China*', photos: [88, 89, 90] },
  { id: 'luoyang', name: 'Luoyang', zh: '洛阳', country: 'China*', photos: [79, 80] },
  { id: 'xiamen', name: 'Xiamen', zh: '厦门', country: 'China*', photos: [81, 82, 83] },
  { id: 'tibet', name: 'Xizang', zh: '西藏', country: 'China*', photos: [75, 76, 77, 71, 72, 73, 74, 78] },
  { id: 'ulanqab', name: 'Ulanqab', zh: '乌兰察布', country: 'China*', photos: [66, 67, 68, 69, 70] },
  { id: 'beijing', name: 'Beijing', zh: '北京', country: 'China*', photos: [62, 64, 65, 63, 85, 86, 87] },
  { id: 'sanya', name: 'Sanya', zh: '三亚', country: 'China*', photos: [58, 59, 60, 61] },
  { id: 'florence', name: 'Florence', zh: '佛罗伦萨', country: 'Italy', photos: [1, 6] },
  { id: 'venice', name: 'Venezia', zh: '威尼斯', country: 'Italy', photos: [33, 34, 35, 36, 37] },
  { id: 'rome', name: 'Rome', zh: '罗马', country: 'Italy', photos: [3, 5, 7] },
  { id: 'lucerne', name: 'Lucerne', zh: '琉森', country: 'Switzerland', photos: [2, 4, 12, 11, 8, 13] },
  { id: 'interlaken', name: 'Interlaken', zh: '因特拉肯', country: 'Switzerland', photos: [18, 19, 20, 21, 22, 84] },
  { id: 'berne', name: 'Berne', zh: '伯尔尼', country: 'Switzerland', photos: [23, 24, 25, 26, 38] },
  { id: 'obwalden', name: 'Obwalden', zh: '瓦尔登', country: 'Switzerland', photos: [14, 15, 16, 17] },
  { id: 'paris', name: 'Paris', zh: '巴黎', country: 'France', photos: [46, 50, 42, 47, 41, 45, 51, 44, 40, 48, 49, 43] },
  { id: 'colmar', name: 'Colmar', zh: '科尔马', country: 'France', photos: [52, 53, 54, 55, 56, 57] },
  { id: 'vaduz', name: 'Vaduz', zh: '瓦杜兹', country: 'Liechtenstein', photos: [39] },
  { id: 'bayern', name: 'Bayern', zh: '巴伐利亚', country: 'Germany', photos: [27, 28, 29, 30, 31, 32] },
  { id: 'innsbruck', name: 'Innsbruck', zh: '因斯布鲁克', country: 'Austria', photos: [9, 10] }
];
// Locations on the antique maps are approximate; only visited countries are labeled.
const countries = [
  { id: 'italy', name: 'Italy', zh: '意大利', cities: ['florence', 'rome', 'venice'], markers: { florence: [53.1, 34.9], rome: [53.5, 36.2] } },
  { id: 'switzerland', name: 'Switzerland', zh: '瑞士', cities: ['lucerne', 'obwalden', 'interlaken', 'berne'], markers: { lucerne: [52.2, 32.7] } },
  { id: 'austria', name: 'Austria', zh: '奥地利', cities: ['innsbruck'], markers: { innsbruck: [53.1, 32.6] } },
  { id: 'france', name: 'France', zh: '法国', cities: ['paris', 'colmar'] },
  { id: 'germany', name: 'Germany', zh: '德国', cities: ['bayern'] },
  { id: 'liechtenstein', name: 'Liechtenstein', zh: '列支敦士登', cities: ['vaduz'] },
  { id: 'china', name: 'China*', zh: '中国', cities: ['sanya', 'beijing', 'ulanqab', 'tibet', 'luoyang', 'xiamen', 'fuzhou', 'hangzhou'] },
  { id: 'georgia', name: 'Georgia', zh: '格鲁吉亚', cities: [], planned: true },
  { id: 'armenia', name: 'Armenia', zh: '亚美尼亚', cities: [], planned: true },
  { id: 'azerbaijan', name: 'Azerbaijan', zh: '阿塞拜疆', cities: [], planned: true }
];
const countryMaps = {
  china: { src: 'assets/maps/china-outline-glow.svg', width: 1536, height: 1024, markers: { sanya: [51.5, 94.5], beijing: [66.3, 37.8], ulanqab: [60.5, 35.3], tibet: [28, 64], luoyang: [59, 53], xiamen: [66, 77], fuzhou: [68.5, 72], hangzhou: [71, 62] } },
  liechtenstein: { src: 'assets/maps/liechtenstein-outline-glow.svg', width: 1064, height: 1479, markers: { vaduz: [37, 55] } },
  switzerland: { src: 'assets/maps/switzerland-outline-glow.svg', width: 1479, height: 1064, markers: { lucerne: [50.5, 41.5], obwalden: [50, 51], interlaken: [40.5, 54], berne: [33, 42] } },
  georgia: { src: 'assets/maps/georgia-outline-glow.svg', width: 1709, height: 920, markers: {} },
  armenia: { src: 'assets/maps/armenia-outline-glow.svg', width: 1262, height: 1246, markers: {} },
  azerbaijan: { src: 'assets/maps/azerbaijan-outline-glow.svg', width: 1672, height: 941, markers: {} },
  italy: { src: 'assets/maps/italy-outline-glow.svg', width: 1202, height: 1309, markers: { florence: [40, 36], rome: [50, 50], venice: [49, 23] } },
  france: { src: 'assets/maps/france-outline-glow.svg', width: 1254, height: 1254, markers: { paris: [51, 30], colmar: [81, 39] } },
  germany: { src: 'assets/maps/germany-outline-glow.svg', width: 1215, height: 1295, markers: { bayern: [64, 79] } },
  austria: { src: 'assets/maps/austria-outline-glow.svg', width: 1672, height: 941, markers: { innsbruck: [25, 66] } }
};
const worldLocations = {
  italy: { x: 53.5, y: 35.4, labelX: 65, labelY: 27 },
  switzerland: { x: 52.2, y: 32.7, labelX: 31, labelY: 42 },
  austria: { x: 54.1, y: 32.4, labelX: 65, labelY: 13 },
  france: { x: 50.4, y: 33.1, labelX: 31, labelY: 18 },
  germany: { x: 53.3, y: 29.7, labelX: 31, labelY: 30 },
  liechtenstein: { x: 52.8, y: 32.8, labelX: 31, labelY: 54 },
  china: { x: 79, y: 40, labelX: 85, labelY: 44 },
  georgia: { x: 61, y: 35.1, labelX: 73, labelY: 35 },
  armenia: { x: 61.6, y: 36.6, labelX: 73, labelY: 48 },
  azerbaijan: { x: 63, y: 36.2, labelX: 73, labelY: 62 }
};
const photos = cities.flatMap(city => city.photos.map(number => ({ number, city })));
const photoCaptions = {
  91: '西湖', 92: '青山湖', 93: '青山湖', 94: '青山湖',
  88: '平潭', 89: '平潭', 90: '平潭',
  84: '因特拉肯 · Interlaken', 85: '圆明园',
  86: 'Kling AI', 87: 'Kling AI',
  71: '纳木错之行 · 雪山', 72: '纳木错之行 · 经幡',
  73: '纳木错之行 · 沿途', 74: '布达拉宫 · Potala Palace',
  75: '纳木错 · Namtso', 76: '纳木错 · Namtso',
  77: '纳木错 · Namtso', 78: '布达拉宫 · Potala Palace',
  2: '琉森湖 · Lake Lucerne', 4: '琉森湖 · Lake Lucerne', 12: '琉森湖 · Lake Lucerne',
  11: '琉森夜景', 8: '豪夫教堂 · Hofkirche St. Leodegar', 13: '哭泣的狮子 · Löwendenkmal',
  14: '铁力士雪山 · Mount Titlis', 15: '铁力士雪山 · Mount Titlis',
  16: '铁力士雪山 · Mount Titlis', 17: '铁力士雪山 · Mount Titlis',
  23: '城市', 24: '城市', 25: '远郊', 26: '远郊',
  27: '天鹅堡 · Schloss Neuschwanstein', 28: '天鹅堡 · Schloss Neuschwanstein',
  29: '维斯教堂 · Wieskirche', 30: '福森城内 · Füssen',
  31: '天鹅堡 · Schloss Neuschwanstein', 32: '天鹅堡 · Schloss Neuschwanstein',
  33: '安康圣母圣殿 · Basilica di Santa Maria della Salute',
  34: '狂欢节', 35: '总督宫 · Palazzo Ducale',
  38: '也无风雨也无晴', 39: '瓦杜兹城堡 · Schloss Vaduz',
  40: '塞纳河畔 · Au bord de la Seine', 41: '蒙娜丽莎 · La Joconde',
  42: '巴黎圣母院 · Notre-Dame de Paris', 44: '塞纳河畔 · Au bord de la Seine',
  45: '万众瞩目', 46: '埃菲尔铁塔 · Tour Eiffel',
  47: '卢浮宫 · Musée du Louvre', 48: '凯旋门 · Arc de Triomphe',
  49: 'Galeries Lafayette', 50: '埃菲尔铁塔 · Tour Eiffel',
  51: '凡尔赛宫 · Château de Versailles',
  52: '圣马丁教堂 · Collégiale Saint-Martin',
  53: '圣马丁教堂 · Collégiale Saint-Martin',
  54: '圣马丁教堂 · Collégiale Saint-Martin',
  57: 'Silent Hill',
  62: '圆明园', 63: '国贸中心', 64: '圆明园', 65: '圆明园'
};
const videoSources = { 17: 'assets/travel/17-video.mp4', 40: 'assets/travel/40-video.mp4', 91: 'assets/travel/91-video.mp4' };
const imagePath = (number, size) => `assets/travel/${String(number).padStart(2, '0')}-${size}.jpg`;

export function createTravelGallery() {
  const dialog = document.createElement('dialog');
  dialog.className = 'travel-dialog';
  dialog.setAttribute('aria-labelledby', 'travel-title');
  dialog.innerHTML = `
    <button class="travel-close" aria-label="关闭旅行相册，返回Life小星系">×</button>
    <div class="travel-album">
      <header class="travel-header"><div><h2 id="travel-title">Travel <span>旅行</span></h2></div></header>
      <div class="travel-countries"><div class="travel-world-map"><div class="travel-world-stage"><img class="travel-world-art" src="assets/maps/world-antique-hd.jpg" alt="古航海世界地图，标注旅行足迹与即将前往的国家" decoding="async"><svg class="travel-world-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${countries.map(country => {const p = worldLocations[country.id];return `<path d="M${p.x} ${p.y} L${p.labelX} ${p.labelY}"/><circle cx="${p.x}" cy="${p.y}" r=".35"/>`;}).join('')}</svg>${countries.map(country => {const p=worldLocations[country.id];return `<button class="travel-world-country" data-country="${country.id}" style="left:${p.labelX}%;top:${p.labelY}%" aria-label="打开${country.zh}地图">${country.name}${country.planned ? '<small>About to go</small>' : ''}</button>`;}).join('')}<div class="travel-world-cities"></div></div></div></div>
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
