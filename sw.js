'use strict';

const CACHE_NAME = 'logos-v4.0.0-static';
const FONT_CACHE = 'logos-v4.0.0-fonts';
const ALLOWED_CACHES = new Set([CACHE_NAME, FONT_CACHE]);
const FONT_HOSTS = new Set(['fonts.googleapis.com', 'fonts.gstatic.com']);
const AI_BYPASS_HOSTS = new Set([
  'generativelanguage.googleapis.com',
  'api.openai.com',
  'openrouter.ai',
  'api.groq.com',
  'api.together.xyz',
  'api.deepseek.com',
  'api.mistral.ai',
  'api.x.ai'
]);
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './css/styles.css',
  './js/data/core.js',
  './js/data/lessons.js',
  './js/data/heritage.js',
  './js/data/logic-lab.js',
  './js/data/library-recall.js',
  './js/core/events.js',
  './js/core/store.js',
  './js/core/store-storage.js',
  './js/core/store-competency.js',
  './js/core/store-export-recall.js',
  './js/core/logic-engine.js',
  './js/core/ai-tutor.js',
  './js/ui/shell.js',
  './js/ui/shell-events.js',
  './js/ui/shell-modals.js',
  './js/ui/view-manifesto.js',
  './js/ui/views-learn.js',
  './js/ui/view-heritage.js',
  './js/ui/view-logic.js',
  './js/ui/view-logic-challenges.js',
  './js/ui/view-lab.js',
  './js/ui/view-lab-tools.js',
  './js/ui/view-lab-ai.js',
  './js/ui/view-library.js',
  './js/ui/views-review.js',
  './js/ui/view-backup-packs.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('logos-') && !ALLOWED_CACHES.has(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Never cache external or local AI API calls
  if (
    AI_BYPASS_HOSTS.has(url.hostname) ||
    url.pathname.includes('/v1/chat/completions') ||
    url.pathname.includes('/v1/models') ||
    url.pathname.includes(':generateContent') ||
    url.pathname.includes(':streamGenerateContent')
  ) return;

  // Google Fonts: Stale-While-Revalidate so offline typography stays intact
  if (FONT_HOSTS.has(url.hostname)) {
    let bgRevalidate = null;
    const swrPromise = caches.open(FONT_CACHE).then((cache) =>
      cache.match(req).then((cached) => {
        const networkFetch = fetch(req).then((res) => {
          if (res && (res.ok || res.type === 'opaque')) {
            return cache.put(req, res.clone()).then(() => res);
          }
          return res;
        }).catch(() => cached || new Response('', { status: 503, statusText: 'Offline' }));
        bgRevalidate = networkFetch;
        return cached || networkFetch;
      })
    );
    event.respondWith(swrPromise);
    event.waitUntil(swrPromise.then(() => bgRevalidate).catch(() => {}));
    return;
  }

  // Same-origin static assets within SW scope (root or GitHub Pages subpath): Network-first with scoped cache fallback
  if (url.origin === self.location.origin) {
    const scopePath = new URL(self.registration ? self.registration.scope : './', self.location.href).pathname;
    if (!url.pathname.startsWith(scopePath)) return;
    const isTestAsset = url.pathname.includes('/tests/') || url.pathname.endsWith('/sw.js');
    let cacheWrite = null;
    const netFirst = fetch(req).then((res) => {
      if (res && res.ok && !isTestAsset) {
        const copy = res.clone();
        cacheWrite = caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
      }
      return res;
    }).catch(() => caches.open(CACHE_NAME).then((cache) =>
      cache.match(req, { ignoreSearch: req.mode === 'navigate' }).then((cached) => {
        if (cached) return cached;
        const accept = (req.headers && typeof req.headers.get === 'function' ? req.headers.get('accept') : '') || '';
        if (req.mode === 'navigate' || accept.includes('text/html')) {
          return cache.match('./index.html', { ignoreSearch: true });
        }
        return new Response('Offline', { status: 503, statusText: 'Offline', headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      })
    ));
    event.respondWith(netFirst);
    event.waitUntil(netFirst.then(() => cacheWrite).catch(() => {}));
  }
});
