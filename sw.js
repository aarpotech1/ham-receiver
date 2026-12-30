'use strict';

// Service worker for the receiver: caches the app shell so the receiver
// starts and runs the simulated band with no network connection.
//
// Cache-first for everything in the shell; a network fetch is only made to
// refresh the cache in the background. The live rtl_tcp WebSocket is not
// touched (WebSockets bypass service workers).

const CACHE = 'hamrx-shell-v1';
// The two icon files the app actually ships (favicon.png / apple-touch-icon.png)
const SHELL = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'worklet.js',
  'manifest.json',
  'favicon.png',
  'apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;   // leave cross-origin to the net

  event.respondWith(
    caches.open(CACHE).then((cache) => cache.match(req, { ignoreSearch: true }).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res && res.ok) cache.put(req, res.clone()).catch(() => {});
        return res;
      }).catch(() => cached);
      // serve from cache at once when we have it, refreshing in the background
      if (cached) {
        event.waitUntil(network.then(() => {}).catch(() => {}));
        return cached;
      }
      return network;
    }))
  );
});
