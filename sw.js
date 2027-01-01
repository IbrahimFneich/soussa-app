/* Keeps a copy of the app on the phone, so it opens without internet.

   Pages, code and the catalogue: the network first, the kept copy when there is no network,
   so a new version is picked up the next time the app opens online.
   Pictures and fonts: the kept copy first. They do not change under the same name; if a
   picture is replaced under its old name, raise the number in CACHE to drop the old copies. */
const CACHE = 'soussa-v3';
const SHELL = ['./', 'index.html', 'app.css', 'desk.css', 'app.js', 'config.js', 'data.js', 'live.js', 'manifest.webmanifest',
  'img/brand/logo-instagram.jpg', 'img/brand/icon-192.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') { return; }
  const url = new URL(request.url);
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  // Pictures the market uploaded in the admin panel are kept like the built-in ones.
  // The catalogue itself is never kept here: live.js keeps its own copy and asks for the newest.
  const uploaded = url.pathname.indexOf('/storage/v1/object/public/pictures/') === 0;
  if (url.origin !== self.location.origin && !fonts && !uploaded) { return; }

  const keep = (response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then((cache) => cache.put(request, copy));
    }
    return response;
  };

  if (fonts || uploaded || url.pathname.includes('/img/')) {
    event.respondWith(caches.match(request).then((hit) => hit || fetch(request).then(keep)));
    return;
  }
  event.respondWith(fetch(request).then(keep).catch(() => caches.match(request, { ignoreSearch: true })
    .then((hit) => hit || (request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
