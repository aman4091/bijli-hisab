// ऑफ़लाइन के लिए: पहले इंटरनेट से नया लो, न मिले (या 3 सेकंड लगें) तो फ़ोन में रखी कॉपी दिखाओ
const CACHE = 'bijli-hisab-v1';
const FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png', './icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cached = await caches.match(req, {ignoreSearch: true});
    const net = fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
      return res;
    });
    if (!cached) return net.catch(() => caches.match('./index.html'));
    const slow = new Promise(ok => setTimeout(() => ok(cached), 3000));
    return Promise.race([net.catch(() => cached), slow]);
  })());
});
