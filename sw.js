// Zorgt dat de app zonder internet werkt. Verhoog VERSIE bij elke wijziging aan een bestand hieronder.
const VERSIE = 'v2.0.0';
const BESTANDEN = ['./', 'index.html', 'manifest.json', 'css/app.css', 'fonts/archivo.woff2', 'js/app.js', 'js/schermen.js', 'js/regels.js', 'js/gegevens.js', 'js/opslag.js', 'js/sheet.js', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const NAAM = 'tracker-' + VERSIE;

self.addEventListener('install', (e) => {
  // 'reload' slaat de tussenopslag van de browser over, anders kun je oude en nieuwe bestanden door elkaar krijgen.
  e.waitUntil(caches.open(NAAM).then((c) => c.addAll(BESTANDEN.map((b) => new Request(b, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('tracker-') && k !== NAAM).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'vernieuw') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  const vraag = e.request.mode === 'navigate' ? 'index.html' : e.request;
  e.respondWith(caches.open(NAAM).then((c) => c.match(vraag, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
