const files = ["./", "./index.html", "./manifest.json", "./style.css", "./app.js","./personal.js","./device.js","./planning.js", "./core.js", "./exercises.js", "./assets/hero.webp", "./assets/icon-192.png", "./assets/icon-512.png", "./assets/move-bike.svg", "./assets/move-chestpress.svg", "./assets/move-curl.svg", "./assets/move-extension.svg", "./assets/move-legpress.svg", "./assets/move-mobility.svg", "./assets/move-press.svg", "./assets/move-pulldown.svg", "./assets/move-row.svg", "./assets/move-squat.svg", "./assets/move-walk.svg"];
const prefix = 'formline:' + self.registration.scope + ':';
const cacheName = prefix + '4';
self.addEventListener('install', event => event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(files))));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key.startsWith(prefix) && key !== cacheName) await caches.delete(key);
  await self.clients.claim();
})()));
self.addEventListener('message', event => {
  if (event.data === 'activate') self.skipWaiting();
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' || !event.request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    return (await cache.match(event.request)) || (await fetch(event.request).catch(err => {
      if (event.request.mode === 'navigate') return cache.match('./index.html');
      throw err;
    }));
  })());
});
