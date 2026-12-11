/* Oflayn ishlash: ilova fayllari keshlanadi. Versiyani o'zgartirsangiz eski kesh o'chadi. */
const V = 'tez-v17';
const FILES = ['./', 'index.html', 'css/app.css', 'manifest.webmanifest', 'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', '404.html', 'fonts/jetbrains-mono-cyrillic-ext.woff2', 'fonts/jetbrains-mono-cyrillic.woff2', 'fonts/jetbrains-mono-latin-ext.woff2', 'fonts/jetbrains-mono-latin.woff2', 'fonts/manrope-cyrillic-ext.woff2', 'fonts/manrope-cyrillic.woff2', 'fonts/manrope-latin-ext.woff2', 'fonts/manrope-latin.woff2', 'js/app.js', 'js/curriculum.js', 'js/engine.js', 'js/fx.js', 'js/scenes.js', 'js/pro.js', 'js/cloud.js', 'js/firebase-config.js', 'js/i18n.js', 'js/kbd.js', 'js/layouts.js', 'js/progress.js', 'js/rain.js', 'js/run.js', 'js/store.js', 'js/strings.js', 'js/words.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;       // boshqa domenlar tarmoqdan
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(V).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
