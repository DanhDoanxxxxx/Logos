'use strict';

const CACHE_NAME = 'logos-v3.6.0-static';
const FONT_CACHE = 'logos-v3.6.0-fonts';
const ALLOWED_CACHES = new Set([CACHE_NAME, FONT_CACHE]);
const FONT_HOSTS = new Set(['fonts.googleapis.com', 'fonts.gstatic.com']);
const AI_BYPASS_HOSTS = new Set(['generativelanguage.googleapis.com', 'api.openai.com']);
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
  './js/core/store.js',
  './js/core/logic-engine.js',
  './js/core/ai-tutor.js',
  './js/ui/shell.js',
  './js/ui/views-learn.js',
  './js/ui/view-heritage.js',
  './js/ui/view-logic.js',
  './js/ui/view-lab.js',
  './js/ui/views-review.js'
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
      .then((keys) => Promise.all(keys.filter((k) => !ALLOWED_CACHES.has(k)).map((k) => caches.delete(k))))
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
    url.pathname.includes(':generateContent') ||
    url.pathname.includes(':streamGenerateContent')
  ) return;

  // Google Fonts: Stale-While-Revalidate so offline typography stays intact
  if (FONT_HOSTS.has(url.hostname)) {
    event.respondWith(
      caches.open(FONT_CACHE).then((cache) =>
        cache.match(req).then((cached) => {
          const networkFetch = fetch(req).then((res) => {
            if (res && (res.ok || res.type === 'opaque')) {
              cache.put(req, res.clone());
            }
            return res;
          }).catch(() => cached || new Response('', { status: 503, statusText: 'Offline' }));
          if (cached) {
            event.waitUntil(networkFetch);
            return cached;
          }
          return networkFetch;
        })
      )
    );
    return;
  }

  // Same-origin static assets: Network-first (luôn nhận bản mới khi có mạng), dự phòng cache khi ngoại tuyến
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return res;
      }).catch(() => caches.match(req).then((cached) => {
        if (cached) return cached;
        const accept = (req.headers && typeof req.headers.get === 'function' ? req.headers.get('accept') : '') || '';
        if (req.mode === 'navigate' || accept.includes('text/html')) {
          return caches.match('./index.html');
        }
        return new Response('Offline', { status: 503, statusText: 'Offline', headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      }))
    );
  }
});
