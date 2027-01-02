// JurisKeep Service Worker v7 (Ancient Demon Lord Barracks Canvas + Preserves v5 Full-Size Art Cache)
const SHELL_CACHE = 'juriskeep-v7-shell';
const ART_CACHE = 'juriskeep-v5-art';

const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './barracks-arena.js',
  './manifest.webmanifest',
  './icons/icon-512.png',
  './data/economy_config.json',
  './data/subjects.json',
  './data/questions.json',
  './data/raid_words.json',
  './data/flashcards.json',
  './data/word_of_the_day.json',
  './data/sample_digest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== SHELL_CACHE && key !== ART_CACHE)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Cache-first runtime caching for full-resolution sprites and app crest
  if (
    url.pathname.includes('/sprites/') ||
    url.pathname.includes('/icon/') ||
    url.pathname.includes('/icons/')
  ) {
    event.respondWith(
      caches.open(ART_CACHE).then(async (cache) => {
        const cached = await cache.match(event.request);
        if (cached) return cached;

        try {
          const response = await fetch(event.request);
          if (response && response.status === 200 && response.type === 'basic') {
            cache.put(event.request, response.clone());
          }
          return response;
        } catch {
          return new Response('', { status: 503, statusText: 'Offline' });
        }
      })
    );
    return;
  }

  // Network-first for HTML, CSS, JS, and JSON data files
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const copy = response.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => cached || caches.match('./index.html'))
      )
  );
});
