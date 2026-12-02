/* Cacheta VIP PWA — escopo limitado à pasta onde este arquivo está hospedado. */
const CACHE_PREFIX = 'cacheta-vip-mesa-vip-2026-';
const CACHE_NAME = CACHE_PREFIX + 'shell-v1';
const APP_SHELL = './';

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    try { await cache.add(new Request(APP_SHELL, { cache: 'reload' })); } catch (_) {}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  // Não intercepta APIs, Firebase, CDN, imagens externas ou outros domínios.
  if (request.method !== 'GET' || url.origin !== self.location.origin || request.mode !== 'navigate') return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const fresh = await fetch(request);
      if (fresh && fresh.ok) cache.put(APP_SHELL, fresh.clone());
      return fresh;
    } catch (_) {
      return (await cache.match(APP_SHELL)) || Response.error();
    }
  })());
});
