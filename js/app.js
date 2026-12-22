// Bediening: vangt tikken en invoer op, wijzigt de gegevens en tekent het scherm opnieuw.
import { OEFENING, SPIER, SPLIT } from './gegevens.js';
import * as R from './regels.js';
import * as O from './opslag.js';
import * as G from './sheet.js';
import * as V from './schermen.js';

const VERSIE = '2.2.0';
const $ = (id) => document.getElementById(id);
const TABS = [['vandaag', 'Vandaag'], ['training', 'Training'], ['lichaam', 'Lichaam'], ['progressie', 'Progressie']];
const thuis = () => navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

let S = O.laad();
let dagNu = R.vandaag();
const U = {
  tab: 'vandaag', scherm: '', datum: dagNu, ex: '', draft: null, kies: '', seg: { lichaam: 'Gewicht', progressie: 'Oefening' },
  spier: 'zij', kaart: 'gedaan', split: 'push', doel: 'vandaag', zoekt: '', nieuw: null, zet: '', bezig: false, kopieen: null,
};

// ---------- bewaren ----------
let kopieT;
function bewaar() {
  const ok = O.bewaar(S);
  if (!ok) meld('Opslaan lukt niet, de opslag van je toestel is vol. Bewaar nu een bestand via de V.');
  clearTimeout(kopieT);
  kopieT = setTimeout(kopie, 1500);
  return ok;
}
const kopie = () => O.maakKopie(S).catch(() => false);
const stempel = (deel) => { S.ts[deel] = Date.now(); };

// ---------- tekenen ----------
let vorigScherm = '';
function teken() {
  const P = { thuis: thuis(), ios, google: G.verbonden(), sheet: G.sheetUrl(), versie: VERSIE };
  if (['oefening', 'instel'].includes(U.scherm) && !U.ex) U.scherm = '';
  if (U.scherm === 'zet' && !S.sets.some((s) => s.id === U.zet)) U.scherm = '';
  const scherm = { oefening: V.oefeningS, instel: V.instelS, zet: V.zetS, zoek: V.zoekS, nieuw: V.nieuwS, klaar: V.klaarS, programma: V.programmaS, basis: V.basisS }[U.scherm]
    || { vandaag: V.vandaagS, training: V.trainingS, lichaam: V.lichaamS, progressie: V.progressieS }[U.tab];
  const el = $('scherm'), f = document.activeElement, sleutel = f && el.contains(f) ? (f.dataset.i ? `[data-i="${f.dataset.i}"]` : f.dataset.a ? `[data-a="${f.dataset.a}"][data-v="${CSS.escape(f.dataset.v || '')}"]` : '') : '';
  const plek = [U.tab, U.scherm, U.scherm ? U.ex : U.seg[U.tab] || ''].join('|');
  document.documentElement.dataset.thema = S.thema;
  // Beelden die al geladen zijn hergebruiken, anders knipperen ze bij elke tik.
  const oud = new Map([...el.querySelectorAll('img.f')].filter((n) => n.complete && n.naturalWidth).map((n) => [n.getAttribute('src'), n]));
  el.innerHTML = scherm(S, U, P);
  el.querySelectorAll('img.f').forEach((n) => { const o = oud.get(n.getAttribute('src')); if (o) { oud.delete(n.getAttribute('src')); n.replaceWith(o); } });
  if (plek !== vorigScherm) { el.scrollTop = 0; vorigScherm = plek; } else if (sleutel) { const n = el.querySelector(sleutel); if (n) n.focus({ preventScroll: true }); }
  $('tabs').innerHTML = TABS.map(([k, t]) => `<button data-a="tab" data-v="${k}" ${k === U.tab ? 'aria-current="page"' : ''}>${t}</button>`).join('');
  // iOS sluit apps op de achtergrond af. Zo kom je midden in je training weer op dezelfde plek.
  try { localStorage.setItem('ft2_plek', JSON.stringify({ tab: U.tab, scherm: U.scherm === 'oefening' ? 'oefening' : '', ex: U.ex, d: dagNu, t: Date.now() })); } catch (e) { /* niet belangrijk */ }
}
// Een beeld dat niet geladen kan worden, wordt de lijntekening.
document.addEventListener('error', (e) => { const n = e.target; if (n.matches && n.matches('img.f')) n.outerHTML = V.teken(+n.dataset.t, n.clientHeight || 88); }, true);
let meldT;
function meld(tekst, knop, doe) {
  clearTimeout(meldT);
  const el = $('melding');
  el.innerHTML = `<span>${V.h(tekst)}</span>${knop ? `<button>${V.h(knop)}</button>` : ''}`;
  el.hidden = false;
  if (knop) el.querySelector('button').onclick = () => { el.hidden = true; doe(); };
  meldT = setTimeout(() => { el.hidden = true; }, knop ? 7000 : 2800);
}

// ---------- rusttimer ----------
// Rekent met de eindtijd, dus hij klopt ook nadat je scherm uit is geweest.
let rust = null, audio = null, wakker = null;
try { rust = JSON.parse(localStorage.getItem('ft2_rust')); } catch (e) { rust = null; }
if (!rust || !(rust.tot > Date.now()) || !(rust.van > 0)) rust = null;
function zetRust(sec) {
  rust = sec > 0 ? { tot: Date.now() + sec * 1000, van: sec } : null;
  if (rust) localStorage.setItem('ft2_rust', JSON.stringify(rust)); else localStorage.removeItem('ft2_rust');
  houWakker(!!rust);
  tekenRust();
}
async function houWakker(aan) {
  try {
    if (aan && !wakker && 'wakeLock' in navigator) { wakker = await navigator.wakeLock.request('screen'); wakker.addEventListener('release', () => { wakker = null; }); if (!rust) houWakker(false); } else if (!aan && wakker) { const w = wakker; wakker = null; await w.release(); }
  } catch (e) { wakker = null; }
}
function piep() {
  if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  if (!audio || audio.state !== 'running') return;
  [0, 0.25, 0.5].forEach((t) => {
    const o = audio.createOscillator(), g = audio.createGain(), s = audio.currentTime + t;
    o.frequency.value = 880; g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.4, s + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.18);
    o.connect(g).connect(audio.destination); o.start(s); o.stop(s + 0.2);
  });
}
function tekenRust() {
  const el = $('rust');
  if (!rust) { el.hidden = true; el.innerHTML = ''; return; }
  const over = Math.ceil((rust.tot - Date.now()) / 1000);
  if (over <= 0) {
    if (over > -3) piep();
    zetRust(0); meld('Rust voorbij, volgende set');
    return;
  }
  if (el.hidden || !el.firstChild) { el.innerHTML = '<i></i><div><b></b><button data-a="rust" data-v="30">+30 sec</button><button data-a="rust" data-v="0">Stop</button></div>'; el.hidden = false; }
  el.querySelector('i').style.width = Math.min(100, (over / rust.van) * 100) + '%';
  el.querySelector('b').textContent = 'Rust ' + V.klok(over);
}
setInterval(tekenRust, 250);

// ---------- invoer lezen ----------
const getal = (t) => { const n = parseFloat(String(t).replace(',', '.').trim()); return Number.isFinite(n) ? n : null; };
const grens = (n, a, b) => Math.min(b, Math.max(a, n));
const c2 = (n) => Math.round(n * 100) / 100;
function waarde(id) {
  if (id === 'kcal' || id === 'eiwit') return U.eet[id];
  if (id === 'weeg') return U.weegKg ?? getal(document.querySelector('[data-i=weeg]').value);
  if (id === 'nlo') return U.nieuw.lo;
  if (id === 'nhi') return U.nieuw.hi;
  return (U.scherm === 'zet' ? { ...S.sets.find((s) => s.id === U.zet), ...(U.draft || {}) } : V.concept(S, U))[id];
}
function zetWaarde(id, n) {
  if (id === 'kcal' || id === 'eiwit') U.eet[id] = n;
  else if (id === 'weeg') U.weegKg = n;
  else if (id === 'nlo') U.nieuw.lo = n;
  else if (id === 'nhi') U.nieuw.hi = n;
  else U.draft = { ...(U.draft || {}), [id]: n };
}
const telDagen = (n) => n + (n === 1 ? ' dag' : ' dagen');
const eetDicht = { eet: null, plakveld: false };
// Verwerkt de tekst van de Opdracht en zet de dagen in je logs.
function verwerkPlak(tekst) {
  const { dagen, regels } = R.leesVoeding(tekst, dagNu), n = Object.keys(dagen).length;
  if (!n) { meld(regels ? 'Geen eten van de laatste 7 dagen gevonden. Start je Opdracht opnieuw.' : 'Dit is geen tekst uit BEVEL. Start eerst je Opdracht.'); return; }
  const oud = S.voeding, r = R.plakVoeding(oud, dagen, Date.now());
  Object.assign(U, eetDicht);
  if (r.bij) { S.voeding = r.voeding; bewaar(); }
  const zelf = r.zelf ? ' ' + telDagen(r.zelf) + ' die je zelf invulde ' + (r.zelf === 1 ? 'bleef' : 'bleven') + ' staan.' : '';
  if (!r.bij) meld('Niks gewijzigd.' + zelf);
  else meld(telDagen(r.bij) + ' bijgewerkt.' + zelf, 'Draai terug', () => { const m = Date.now(); for (const d of Object.keys(dagen)) if (S.voeding[d] !== oud[d]) S.voeding[d] = { ...(oud[d] || { kcal: null, eiwit: null }), m }; bewaar(); teken(); });
}
const telSets = (n) => n + (n === 1 ? ' set' : ' sets');
const naar = (scherm, x) => Object.assign(U, { scherm, draft: null }, x);
const inst = (o) => { S.inst[U.ex] = { ...(S.inst[U.ex] || {}), ...o, m: Date.now() }; };
const item = (e) => S.programma[U.split].find((x) => x.e === e);
const wijzigItem = (v, veld, a, b) => { const [e, d] = v.split('|'), p = item(e); p[veld] = grens(p[veld] + +d, a(p), b(p)); stempel('programma'); bewaar(); };

let laatsteLog = 0;
const A = {
  tab: (v) => { naar('', { tab: v, kies: '', andere: false, weeg: false, weegKg: undefined, ...eetDicht, meer: false, dagOpen: U.dagOpen }); },
  open: (v) => { naar(v, { van: U.scherm }); if (v === 'basis') haalKopieen(); if (v === 'programma') U.split = V.splitVan(S, dagNu) || 'push'; if (v === 'nieuw') U.nieuw = { n: U.zoekt || '', m: 'buik', lo: 10, hi: 15, stap: 2.5 }; },
  dicht: () => naar(''),
  terugOef: () => naar('oefening'),
  vandaag: () => { Object.assign(U, eetDicht); U.datum = dagNu; U.kies = ''; U.weegKg = undefined; naar(''); },
  gezien: (v) => { S.meta[v] = 1; bewaar(); },
  dag: (v) => { Object.assign(U, eetDicht); U.kies = v; U.andere = false; U.weeg = false; U.weegKg = undefined; if (v <= dagNu) U.datum = v; },
  andere: () => { U.andere = !U.andere; },
  kiesSplit: (v) => { S.dag[U.datum] = v || null; U.andere = false; bewaar(); },
  ruil: (v) => { const a = V.splitVan(S, dagNu), b = V.splitVan(S, v); S.dag[dagNu] = b; S.dag[v] = a; U.kies = ''; U.datum = dagNu; bewaar(); meld('Vandaag: ' + SPLIT[b].toLowerCase()); },

  weeg: () => { U.weeg = true; U.weegKg = undefined; },
  weegOk: () => {
    const n = waarde('weeg');
    if (n === null || n < 20 || n > 400) { meld('Vul een gewicht in kg in'); return; }
    S.gewicht[U.datum] = { kg: Math.round(n * 10) / 10, m: Date.now() }; U.weeg = false; U.weegKg = undefined; bewaar();
  },
  gewichtWeg: (v) => { const oud = S.gewicht[v]; S.gewicht[v] = { kg: null, m: Date.now() }; bewaar(); meld('Meting gewist', 'Zet terug', () => { S.gewicht[v] = { ...oud, m: Date.now() }; bewaar(); teken(); }); },

  eet: () => { const x = V.etenVan(S, U.datum); U.eet = { kcal: x ? x.kcal : null, eiwit: x ? x.eiwit : null }; },
  eetDicht: () => { Object.assign(U, eetDicht); },
  eetOk: () => {
    const { kcal, eiwit } = U.eet;
    if (kcal === null && eiwit === null) { meld('Vul je kcal of je eiwit in'); return; }
    S.voeding[U.datum] = { kcal, eiwit, m: Date.now(), zelf: 1 }; Object.assign(U, eetDicht); bewaar();
  },
  eetWeg: () => {
    const d = U.datum, oud = S.voeding[d];
    S.voeding[d] = { kcal: null, eiwit: null, m: Date.now() }; Object.assign(U, eetDicht); bewaar();
    meld('Eten gewist', 'Zet terug', () => { S.voeding[d] = { ...oud, m: Date.now() }; bewaar(); teken(); });
  },
  // Een iPhone toont bij het lezen zelf nog een knop Plak. Weigert hij, dan komt er een vak om in te plakken.
  plak: async () => {
    let tekst;
    try { tekst = await navigator.clipboard.readText(); } catch (e) { U.plakveld = true; teken(); return; }
    verwerkPlak(tekst); teken();
  },

  oef: (v) => naar('oefening', { ex: v, tab: 'training' }),
  stap: (v) => {
    const [id, r] = v.split('|'), nu = waarde(id);
    if (id === 'kcal' || id === 'eiwit') { zetWaarde(id, grens((nu ?? 0) + +r * (id === 'kcal' ? 50 : 5), 0, R.MAX_ETEN[id])); return; }
    const st = id === 'kg' ? V.oef(S, U.scherm === 'zet' ? S.sets.find((s) => s.id === U.zet).e : U.ex).stap : id === 'weeg' ? 0.1 : 1;
    const n = c2((nu ?? (id === 'weeg' ? 80 : 0)) + +r * st);
    zetWaarde(id, id === 'kg' ? grens(n, 0, 2000) : id === 'weeg' ? grens(n, 20, 400) : grens(Math.round(n), 1, 500));
  },
  warm: (v) => { U.draft = { ...(U.draft || {}), w: !!v }; },
  rir: (v) => { U.draft = { ...(U.draft || {}), rir: +v }; },
  neem: (v) => { const [k, n] = v.split('|'); U.draft = { ...(U.draft || {}), [k]: +n }; },
  log: () => {
    if (Date.now() - laatsteLog < 500) return; // dubbele tik
    const c = V.concept(S, U);
    if (c.kg === null || c.kg === undefined || !(c.r >= 1)) { meld(c.kg === null || c.kg === undefined ? 'Vul eerst je gewicht in' : 'Vul je reps in'); return; }
    laatsteLog = Date.now();
    const nu = new Date(), s = { id: O.nieuwId(), d: U.datum, t: nu.toISOString(), s: V.splitVan(S, U.datum) || '', e: U.ex, kg: c.kg, r: Math.round(c.r), rir: c.w ? null : c.rir, m: +nu, ...(c.w ? { w: 1 } : {}) };
    const rec = R.recordVan(s, S.sets);
    S.sets.push(s); U.draft = null;
    if (!bewaar()) return;
    if (U.datum === dagNu) {
      try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch (e) { audio = null; }
      zetRust(c.w ? Math.min(60, V.oef(S, U.ex).rust) : V.oef(S, U.ex).rust);
    }
    if (rec) meld(rec.soort === 'reps' ? `Repsrecord: ${s.kg > 0 ? V.nl(s.kg) + ' kg × ' + s.r : s.r + ' reps'}, was ${rec.was}` : `Zwaarste ooit: ${V.nl(s.kg)} kg × ${s.r}`);
  },
  zet: (v) => naar('zet', { zet: v, van: U.scherm }),
  zetTerug: () => naar(U.van === 'oefening' ? 'oefening' : ''),
  zetOk: () => {
    const s = S.sets.find((x) => x.id === U.zet), n = { ...s, ...(U.draft || {}) };
    if (n.kg === null || !(n.r >= 1)) { meld('Vul gewicht en reps in'); return; }
    s.kg = n.kg; s.r = Math.round(n.r); s.rir = n.w ? null : n.rir; s.m = Date.now(); if (n.w) s.w = 1; else delete s.w;
    bewaar(); A.zetTerug();
  },
  zetWeg: () => {
    const s = S.sets.find((x) => x.id === U.zet);
    S.sets = S.sets.filter((x) => x !== s); S.weg[s.id] = Date.now(); bewaar(); A.zetTerug();
    meld('Set verwijderd', 'Zet terug', () => { delete S.weg[s.id]; S.sets.push({ ...s, m: Date.now() }); bewaar(); teken(); });
  },
  inst: (v) => { const [k, d] = v.split('|'); inst({ [k]: grens(V.oef(S, U.ex)[k] + +d, 0, 900) }); bewaar(); },
  instStap: (v) => { inst({ stap: +v }); bewaar(); },
  greep: (v) => { inst({ greep: V.oef(S, U.ex).greep === v ? '' : v }); bewaar(); },

  zoek: (v) => naar('zoek', { doel: v, zoekt: '' }),
  zoekTerug: () => naar(U.doel === 'programma' ? 'programma' : ''),
  nieuwTerug: () => naar('zoek'),
  kiesOef: (v) => {
    if (U.doel === 'programma') { const o = V.itemVan(S, null, v); S.programma[U.split].push(o); stempel('programma'); naar('programma', { pOpen: v }); } else { S.extra[U.datum] = [...(S.extra[U.datum] || []), v]; naar('oefening', { ex: v }); }
    bewaar();
  },
  nspier: (v) => { U.nieuw.m = v; },
  nstap: (v) => { U.nieuw.stap = +v; },
  nieuwOk: () => {
    const n = U.nieuw, naam = n.n.trim();
    if (!naam) { meld('Geef je oefening een naam'); return; }
    if (n.lo > n.hi) { meld('Reps vanaf moet lager zijn dan reps tot'); return; }
    const id = 'eigen_' + O.nieuwId();
    S.eigen[id] = { id, n: naam, m: n.m, h: [], teken: 5, rust: 75, stap: n.stap, tag: SPIER[n.m], lo: n.lo, hi: n.hi, m2: Date.now() };
    A.kiesOef(id);
  },
  afronden: () => { S.klaar[U.datum] = new Date().toISOString(); zetRust(0); bewaar(); kopie(); naar('klaar', { tab: 'training' }); },

  seg: (v) => { U.seg[U.tab] = v; U.meer = false; },
  spier: (v) => { U.spier = v; },
  kaart: (v) => { U.kaart = v; },
  pEx: (v) => { U.pEx = v; U.pPt = undefined; $('scherm').scrollTop = 0; },
  punt: (v) => { U.pPt = +v; },
  meer: () => { U.meer = true; },
  dagOpen: (v) => { U.dagOpen = U.dagOpen === v ? '' : v; },

  split: (v) => { U.split = v; U.pOpen = ''; },
  pOpen: (v) => { U.pOpen = U.pOpen === v ? '' : v; },
  pSets: (v) => wijzigItem(v, 'n', () => 1, () => 10),
  pLo: (v) => wijzigItem(v, 'lo', () => 1, (p) => p.hi),
  pHi: (v) => wijzigItem(v, 'hi', (p) => p.lo, () => 100),
  pSchuif: (v) => { const [e, d] = v.split('|'), l = S.programma[U.split], i = l.findIndex((x) => x.e === e), j = i + +d; if (j < 0 || j >= l.length) return; [l[i], l[j]] = [l[j], l[i]]; stempel('programma'); bewaar(); },
  pWeg: (v) => { const k = U.split, oud = S.programma[k]; S.programma[k] = oud.filter((x) => x.e !== v); stempel('programma'); bewaar(); meld('Uit je programma gehaald', 'Zet terug', () => { S.programma[k] = oud; stempel('programma'); bewaar(); teken(); }); },

  thema: (v) => { S.thema = v; stempel('thema'); bewaar(); },
  rust: (v) => { if (+v && rust) { const over = (rust.tot - Date.now()) / 1000 + +v; zetRust(over); } else zetRust(0); },
  bestand: async () => {
    const naam = 'fitness-backup-' + dagNu + '.json', f = new File([O.naarBestand(S)], naam, { type: 'application/json' });
    try {
      if (navigator.canShare && navigator.canShare({ files: [f] }) && navigator.maxTouchPoints) await navigator.share({ files: [f] });
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = naam; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); }
      S.meta.bestand = dagNu; bewaar(); teken(); meld('Back-up bewaard');
    } catch (e) { if (e.name !== 'AbortError') meld('Bewaren lukte niet. Probeer het nog eens.'); }
  },
  herstel: async (v) => {
    try {
      const k = (await O.kopieen()).find((x) => x.d === v), oud = S;
      const n = O.uitBestand(k.data); n.meta = { ...S.meta };
      S = n; bewaar(); teken();
      meld('Hersteld naar ' + V.kort(v), 'Draai terug', () => { S = oud; bewaar(); teken(); });
    } catch (e) { meld('Deze kopie is niet leesbaar.'); }
  },
  sheet: () => { if (!G.verbonden()) { bewaar(); G.verbind(); return; } sync(true); },
  verbreek: async () => { await G.verbreek(); teken(); meld('Verbinding met Google verbroken'); },
};
async function haalKopieen() { try { await kopie(); U.kopieen = await O.kopieen(); } catch (e) { U.kopieen = []; } if (U.scherm === 'basis') teken(); }

async function sync(laatZien) {
  if (U.bezig) return;
  U.bezig = true; if (laatZien) teken();
  try {
    const rijen = (s) => [['Datum', 'Dag', 'Oefening', 'Gewicht', 'Reps', 'RIR', 'RPE', 'Soort', 'Notitie'], ...s.sets.slice().sort((a, b) => a.d.localeCompare(b.d) || String(a.t).localeCompare(String(b.t))).map((x) => [x.d, SPLIT[x.s] || '', V.oef(s, x.e).n, x.kg, x.r, x.rir ?? '', x.rir === null ? '' : 10 - x.rir, x.w ? 'Opwarmset' : 'Werkset', x.n || ''])];
    const r = await G.synchroniseer(JSON.parse(JSON.stringify(S)), rijen);
    const meta = S.meta;
    S = O.voegSamen(S, r.staat).staat; // wat je tijdens het bijwerken logde blijft staan
    S.meta = { ...meta, sheet: dagNu };
    bewaar();
    if (laatZien) meld(r.erbij ? 'Bijgewerkt, ' + telSets(r.erbij) + ' opgehaald' : 'Je Google Sheet is bij');
  } catch (e) { if (laatZien) meld(navigator.onLine === false ? 'Je bent offline. Probeer het straks nog eens.' : e.message || 'Bijwerken lukte niet.'); }
  U.bezig = false;
  if (laatZien || !U.scherm) teken();
}

// ---------- gebeurtenissen ----------
document.addEventListener('click', async (ev) => {
  const el = ev.target.closest('[data-a]');
  if (!el || el.disabled) return;
  const doe = A[el.dataset.a];
  if (!doe) return;
  const r = doe(el.dataset.v || '');
  if (!['bestand', 'herstel', 'verbreek', 'plak'].includes(el.dataset.a)) teken(); else await r;
});
document.addEventListener('input', (ev) => {
  const id = ev.target.dataset.i, t = ev.target.value;
  if (['kg', 'r', 'weeg', 'nlo', 'nhi'].includes(id)) { const n = getal(t); zetWaarde(id, n === null || n < 0 ? null : id === 'kg' || id === 'weeg' ? c2(grens(n, 0, 2000)) : grens(Math.round(n), 0, 500)); }
  if (id === 'kcal' || id === 'eiwit') { const n = getal(t.replace(/\.(?=\d{3}(\D|$))/g, '')); zetWaarde(id, n === null || n < 0 ? null : grens(Math.round(n), 0, R.MAX_ETEN[id])); }
  if (id === 'plaktekst' && t.trim()) { verwerkPlak(t); teken(); }
  if (id === 'nnaam') U.nieuw.n = t;
  if (id === 'zoekt') { U.zoekt = t; $('gevonden').innerHTML = V.zoekLijst(S, U); }
});
document.addEventListener('change', async (ev) => {
  const el = ev.target, id = el.dataset.i;
  if (!id) return;
  if (id === 'stand' || id === 'notitie') { inst({ [id]: el.value.trim() }); bewaar(); }
  if (/^week\d$/.test(id)) { S.week[+id[4]] = el.value || null; stempel('week'); bewaar(); }
  if (id === 'blok' && R.isDatum(el.value)) { S.blok.start = R.maandag(el.value); stempel('blok'); bewaar(); teken(); }
  if (id === 'terug' && el.files[0]) {
    try {
      const n = O.uitBestand(await el.files[0].text()), leeg = !S.sets.length;
      await kopie();
      const r = O.voegSamen(S, n);
      if (leeg) for (const d of ['programma', 'week', 'blok', 'thema']) if (n.ts[d]) r.staat[d] = n[d];
      S = r.staat; bewaar(); naar('', { tab: 'vandaag' }); teken(); meld(r.erbij ? telSets(r.erbij) + ' teruggezet' : 'Alles stond er al in');
    } catch (e) { el.value = ''; meld(e.message); }
  }
});
// De rand om een gekozen knop is er voor het toetsenbord, niet voor een tik of muisklik.
document.addEventListener('pointerdown', () => { delete document.documentElement.dataset.toets; }, true);
document.addEventListener('keydown', () => { document.documentElement.dataset.toets = '1'; }, true);
document.addEventListener('focusin', (ev) => { if (ev.target.matches('.stap input')) setTimeout(() => ev.target.select && ev.target.select(), 0); });
document.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.matches('input')) ev.target.blur(); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') { clearTimeout(kopieT); kopie(); return; }
  const n = R.vandaag();
  if (n !== dagNu) { if (U.datum === dagNu) { U.datum = n; Object.assign(U, eetDicht); } dagNu = n; U.kies = ''; if (!rust) teken(); }
  if (rust) houWakker(true);
  tekenRust();
});
// Staat de app twee keer open, dan neemt deze de wijzigingen van de andere over.
window.addEventListener('storage', (ev) => { if (ev.key === 'ft2' && ev.newValue) { S = O.voegSamen(O.laad(), S).staat; teken(); } });

// ---------- start ----------
const google = G.vangAntwoord();
try {
  const p = JSON.parse(localStorage.getItem('ft2_plek'));
  if (p && p.d === dagNu && Date.now() - p.t < 2 * 36e5 && TABS.some((t) => t[0] === p.tab)) { U.tab = p.tab; if (p.scherm === 'oefening' && V.lijstVan(S, dagNu).includes(p.ex)) { U.scherm = p.scherm; U.ex = p.ex; } }
} catch (e) { /* begin gewoon op Vandaag */ }
teken(); tekenRust(); kopie();
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if (google === 'ok') { U.scherm = 'basis'; haalKopieen(); sync(true); } else if (google) meld(google); else if (G.verbonden()) sync(false);

if ('serviceWorker' in navigator) {
  const hadEr = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadEr) location.reload(); });
  navigator.serviceWorker.register('sw.js').then((reg) => {
    const klaar = (w) => { if (w && navigator.serviceWorker.controller) meld('Er is een nieuwe versie', 'Vernieuw', () => w.postMessage('vernieuw')); };
    klaar(reg.waiting);
    // De beelden komen op de achtergrond binnen, daarna werken ze ook zonder internet.
    navigator.serviceWorker.ready.then((r) => r.active.postMessage({ beelden: Object.keys(OEFENING).map((id) => 'beeld/' + id + '.webp') }));
    reg.addEventListener('updatefound', () => { const w = reg.installing; w.addEventListener('statechange', () => { if (w.state === 'installed') klaar(w); }); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
}
