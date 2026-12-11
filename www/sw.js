const CACHE_NAME = 'shadow-survivors-v2.8.3';
const ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './version.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './fonts/fonts.css',
  './fonts/cinzel-latin-600-normal.woff2',
  './fonts/cinzel-latin-700-normal.woff2',
  './fonts/cinzel-latin-900-normal.woff2',
  './fonts/cinzel-latin-ext-600-normal.woff2',
  './fonts/cinzel-latin-ext-700-normal.woff2',
  './fonts/cinzel-latin-ext-900-normal.woff2',
  './fonts/inter-latin-400-normal.woff2',
  './fonts/inter-latin-500-normal.woff2',
  './fonts/inter-latin-600-normal.woff2',
  './fonts/inter-latin-700-normal.woff2',
  './fonts/inter-latin-800-normal.woff2',
  './fonts/inter-latin-ext-400-normal.woff2',
  './fonts/inter-latin-ext-500-normal.woff2',
  './fonts/inter-latin-ext-600-normal.woff2',
  './fonts/inter-latin-ext-700-normal.woff2',
  './fonts/inter-latin-ext-800-normal.woff2',
  './assets/heroes/dwarf.jpg',
  './assets/heroes/knight.jpg',
  './assets/heroes/monk.jpg',
  './assets/heroes/necro.jpg',
  './assets/heroes/paladin.jpg',
  './assets/heroes/pyro.jpg',
  './assets/heroes/ranger.jpg',
  './assets/heroes/shadow.jpg',
  './assets/heroes/vampire.jpg',
  './assets/sprites/boss_darklord.png',
  './assets/sprites/boss_forest.png',
  './assets/sprites/boss_temple.png',
  './assets/sprites/boss_ruins.png',
  './assets/sprites/boss_graveyard.png',
  './assets/sprites/boss_volcano.png',
  './assets/sprites/enemy_eye.png',
  './assets/sprites/enemy_shaman.png',
  './assets/sprites/enemy_slime.png',
  './assets/sprites/enemy_wraith.png',
  './assets/sprites/hero_dwarf.png',
  './assets/sprites/hero_knight.png',
  './assets/sprites/hero_necro.png',
  './assets/sprites/hero_pyro.png',
  './assets/sprites/hero_shadow.png',
  './assets/sprites/hero_vampire.png',
  './assets/sprites/hero_monk.png',
  './assets/sprites/hero_ranger.png',
  './assets/sprites/hero_paladin.png',
  './assets/sprites/merchant.png',
  './assets/sprites/shrine.png',
  './assets/tiles/forest.jpg',
  './assets/tiles/graveyard.jpg',
  './assets/tiles/ruins.jpg',
  './assets/tiles/temple.jpg',
  './assets/tiles/volcano.jpg',
  './assets/audio/ambient.mp3'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS)));
});

self.addEventListener('message', (e) => {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  // version.json her zaman agdan kontrol edilir (guncelleme bildirimi icin)
  if (url.pathname.endsWith('/version.json')) {
    e.respondWith(fetch(e.request, { cache: 'no-store' }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(
    caches.match(e.request).then((cached) => cached || fetch(e.request).then((res) => {
      if (res && res.status === 200 && res.type === 'basic') {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
      }
      return res;
    }).catch(() => caches.match('./index.html')))
  );
});
