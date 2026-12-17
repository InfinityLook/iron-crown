const CACHE_NAME = 'iron-crown-v1.0.0';
const CORE_ASSETS = [
  './',
  './index.html',
  './privacy.html',
  './manifest.json',
  './src/styles/tokens.css',
  './src/styles/app.css',
  './src/main.js',
  './src/state/storage.js',
  './src/state/gameState.js',
  './src/engine/simulation.js',
  './src/engine/aiController.js',
  './src/engine/diplomacy.js',
  './src/engine/eventsEngine.js',
  './src/engine/tutorial.js',
  './src/monetization/entitlements.js',
  './src/monetization/adsManager.js',
  './src/monetization/billingBridge.js',
  './src/ui/mapView.js',
  './src/ui/hudTopBottom.js',
  './src/ui/bottomSheets.js',
  './src/ui/modals.js',
  './src/ui/audioHaptics.js',
  './src/ui/i18n.js',
  './data/core/balance.json',
  './data/core/buildings.json',
  './data/core/units.json',
  './data/core/factions.json',
  './data/core/regions.json',
  './data/core/decrees.json',
  './data/core/events.json',
  './data/packs/catalog.json',
  './data/i18n/en.json',
  './data/i18n/cs.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).then((resp) => {
        if (resp && resp.status === 200 && resp.type === 'basic') {
          const clone = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return resp;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
