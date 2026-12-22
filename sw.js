// Zorgt dat de app zonder internet werkt. Verhoog VERSIE bij elke wijziging aan een bestand hieronder.
const VERSIE = 'v2.2.0';
const BESTANDEN = ['./', 'index.html', 'manifest.json', 'css/app.css', 'fonts/archivo.woff2', 'js/app.js', 'js/schermen.js', 'js/regels.js', 'js/gegevens.js', 'js/opslag.js', 'js/sheet.js', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const NAAM = 'tracker-' + VERSIE;
// De 3D beelden staan apart, zodat een nieuwe versie van de app ze niet opnieuw hoeft op te halen. Verander je een beeld, maak hier dan beelden-2 van.
const BEELDEN = 'beelden-1';
const isBeeld = (url) => url.origin === location.origin && url.href.startsWith(self.registration.scope + 'beeld/');

self.addEventListener('install', (e) => {
  // 'reload' slaat de tussenopslag van de browser over, anders kun je oude en nieuwe bestanden door elkaar krijgen.
  e.waitUntil(caches.open(NAAM).then((c) => c.addAll(BESTANDEN.map((b) => new Request(b, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => (k.startsWith('tracker-') && k !== NAAM) || (k.startsWith('beelden-') && k !== BEELDEN)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
async function haalBeeld(c, url) {
  const r = await fetch(url);
  if (r.ok) await c.put(url, r.clone());
  return r;
}
async function vulBeelden(lijst) {
  const c = await caches.open(BEELDEN), er = new Set((await c.keys()).map((r) => r.url));
  const mist = lijst.map((b) => new URL(b, self.registration.scope)).filter((u) => isBeeld(u) && !er.has(u.href));
  // Vier tegelijk. Valt je internet weg, dan gaat hij de volgende keer verder met wat er nog mist.
  await Promise.all([0, 1, 2, 3].map(async () => { while (mist.length) await haalBeeld(c, mist.shift().href); })).catch(() => {});
}
self.addEventListener('message', (e) => {
  if (e.data === 'vernieuw') self.skipWaiting();
  else if (e.data && Array.isArray(e.data.beelden)) e.waitUntil(vulBeelden(e.data.beelden));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (isBeeld(url)) { e.respondWith(caches.open(BEELDEN).then((c) => c.match(url.href).then((r) => r || haalBeeld(c, url.href)))); return; }
  const vraag = e.request.mode === 'navigate' ? 'index.html' : e.request;
  e.respondWith(caches.open(NAAM).then((c) => c.match(vraag, { ignoreSearch: true })).then((r) => r || fetch(e.request)));
});
