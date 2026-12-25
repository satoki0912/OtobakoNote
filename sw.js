// おとばこノート オフライン用。中身を変えて上げ直すときは、VERSION と core.js の VERSION を同じ値に上げる
const VERSION = '1.0.0', CACHE = 'obn-' + VERSION;
const FILES = ['./', './index.html', './style.css', './link.js', './core.js', './cal.js', './rec.js', './song.js', './club.js', './set.js', './tune.js', './club.html', './desk.js', './qr.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './font-regular.woff2', './font-bold.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting())));
// 同じ住所にある「おとばこ」たちの保存分には、さわらない(obn- で始まる古いものだけ消す)
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('obn-') && x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = () => c.match(r, {ignoreSearch: true}).then(x => x || (r.mode === 'navigate' ? c.match('./index.html') : undefined)); if (/\.woff2$/.test(new URL(r.url).pathname)) { const x = await hit(); if (x) return x; }
    try { const net = fetch(r.url, {cache: 'no-cache'}).then(x => { if (x.ok) c.put(r, x.clone()).catch(() => {}); return x; }); const x = await Promise.race([net, new Promise(q => setTimeout(() => q(null), 3000))]); return x || (await hit()) || await net; } catch { return (await hit()) || Response.error(); }
  })());
});
