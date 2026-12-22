// Bediening: vangt tikken en invoer op, wijzigt de gegevens en tekent het scherm opnieuw.
import { SPIER, SPLIT } from './gegevens.js';
import * as R from './regels.js';
import * as O from './opslag.js';
import * as G from './sheet.js';
import * as V from './schermen.js';

const VERSIE = '2.0.1';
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
  el.innerHTML = scherm(S, U, P);
  if (plek !== vorigScherm) { el.scrollTop = 0; vorigScherm = plek; } else if (sleutel) { const n = el.querySelector(sleutel); if (n) n.focus({ preventScroll: true }); }
  $('tabs').innerHTML = TABS.map(([k, t]) => `<button data-a="tab" data-v="${k}" ${k === U.tab ? 'aria-current="page"' : ''}>${t}</button>`).join('');
  // iOS sluit apps op de achtergrond af. Zo kom je midden in je training weer op dezelfde plek.
  try { localStorage.setItem('ft2_plek', JSON.stringify({ tab: U.tab, scherm: U.scherm === 'oefening' ? 'oefening' : '', ex: U.ex, d: dagNu, t: Date.now() })); } catch (e) { /* niet belangrijk */ }
}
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
const NA = 180; // zo lang blijft "Rust voorbij" staan, in seconden
let rust = null, wakker = null;
try { rust = JSON.parse(localStorage.getItem('ft2_rust')); } catch (e) { rust = null; }
if (!rust || !(rust.tot > Date.now() - NA * 1000) || !(rust.van > 0)) rust = null;
function zetRust(sec, test) {
  rust = sec > 0 ? { tot: Date.now() + sec * 1000, van: sec, ...(test ? { test: 1 } : {}) } : null;
  geluidOud = true; // de volgende tik maakt het geluid opnieuw wakker
  if (rust) localStorage.setItem('ft2_rust', JSON.stringify(rust)); else localStorage.removeItem('ft2_rust');
  houWakker(!!rust);
  tekenRust();
}
async function houWakker(aan) {
  try {
    if (aan && !wakker && 'wakeLock' in navigator) { wakker = await navigator.wakeLock.request('screen'); wakker.addEventListener('release', () => { wakker = null; }); if (!rust) houWakker(false); } else if (!aan && wakker) { const w = wakker; wakker = null; await w.release(); }
  } catch (e) { wakker = null; }
}

// ---------- piep ----------
// iOS staat geluid pas toe na een tik en onderbreekt het zodra je van app wisselt of je scherm op slot gaat.
// Daarna kan het 'running' melden terwijl er niks klinkt. Daarom krijgt elke rust bij je tik nieuw geluid,
// en controleert de app vlak voor de piep of de klok van het geluid echt loopt.
let audio = null, geluidOud = true;
const wacht = (ms) => new Promise((ja) => setTimeout(ja, ms));
function wekGeluid() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC || (audio && !geluidOud && audio.state === 'running')) return;
  try {
    if (audio && audio.state !== 'closed') Promise.resolve(audio.close()).catch(() => {});
    audio = new AC(); geluidOud = false;
    Promise.resolve(audio.resume()).catch(() => {});
    const b = audio.createBufferSource(); b.buffer = audio.createBuffer(1, 1, 22050); b.connect(audio.destination); b.start(0);
  } catch (e) { audio = null; }
}
async function klinkt() {
  if (!audio) return false;
  if (audio.state !== 'running') await Promise.race([Promise.resolve(audio.resume()).catch(() => {}), wacht(400)]);
  const t = audio.currentTime;
  await wacht(120);
  return audio.state === 'running' && audio.currentTime > t;
}
async function piep() {
  if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 400]);
  if (!(await klinkt())) { geluidOud = true; wekGeluid(); if (!(await klinkt())) return false; }
  // Twee keer drie korte, felle tonen: die hoor je beter boven sportschoolgeluid uit dan een zachte toon.
  [0, 0.2, 0.4, 1, 1.2, 1.4].forEach((t) => {
    const o = audio.createOscillator(), g = audio.createGain(), s = audio.currentTime + 0.03 + t;
    o.type = 'square'; o.frequency.value = 1400;
    g.gain.setValueAtTime(0.0001, s); g.gain.exponentialRampToValueAtTime(0.6, s + 0.01); g.gain.setValueAtTime(0.6, s + 0.11); g.gain.exponentialRampToValueAtTime(0.0001, s + 0.14);
    o.connect(g).connect(audio.destination); o.start(s); o.stop(s + 0.15);
  });
  return true;
}
function rustOm(over) {
  const test = rust.test;
  rust.klaar = true;
  localStorage.setItem('ft2_rust', JSON.stringify(rust));
  houWakker(false);
  if (over <= -3) return; // je was weg toen je rust om was, dan staat het alleen in beeld
  piep().then((ok) => {
    if (test) meld(ok ? 'De piep is afgespeeld. Niks gehoord? Zet je volume hoger terwijl hij piept.' : 'Je toestel blokkeert het geluid' + (audio ? ' (' + audio.state + ')' : '') + '. Sluit de app helemaal af en probeer het opnieuw.', 'Oké', () => {});
  });
}
function tekenRust() {
  const el = $('rust');
  const over = rust ? Math.ceil((rust.tot - Date.now()) / 1000) : 0;
  if (rust && (over < -NA || (rust.test && over < -6))) { zetRust(0); return; }
  if (!rust) { el.hidden = true; el.innerHTML = ''; return; }
  if (over <= 0 && !rust.klaar) rustOm(over);
  const soort = rust.klaar ? 'klaar' : 'loopt';
  if (el.hidden || el.dataset.soort !== soort) {
    el.dataset.soort = soort; el.hidden = false;
    el.innerHTML = '<i></i><div><b></b>' + (rust.klaar ? '' : '<button data-a="rust" data-v="30">+30 sec</button>') + `<button data-a="rust" data-v="0">${rust.klaar ? 'Oké' : 'Stop'}</button></div>`;
  }
  el.querySelector('i').style.width = rust.klaar ? '100%' : Math.min(100, (over / rust.van) * 100) + '%';
  el.querySelector('b').textContent = rust.klaar ? 'Rust voorbij ' + V.klok(Math.max(0, -over)) : 'Rust ' + V.klok(over);
}
setInterval(tekenRust, 250);

// ---------- invoer lezen ----------
const getal = (t) => { const n = parseFloat(String(t).replace(',', '.').trim()); return Number.isFinite(n) ? n : null; };
const grens = (n, a, b) => Math.min(b, Math.max(a, n));
const c2 = (n) => Math.round(n * 100) / 100;
function waarde(id) {
  if (id === 'weeg') return U.weegKg ?? getal(document.querySelector('[data-i=weeg]').value);
  if (id === 'nlo') return U.nieuw.lo;
  if (id === 'nhi') return U.nieuw.hi;
  return (U.scherm === 'zet' ? { ...S.sets.find((s) => s.id === U.zet), ...(U.draft || {}) } : V.concept(S, U))[id];
}
function zetWaarde(id, n) {
  if (id === 'weeg') U.weegKg = n;
  else if (id === 'nlo') U.nieuw.lo = n;
  else if (id === 'nhi') U.nieuw.hi = n;
  else U.draft = { ...(U.draft || {}), [id]: n };
}
const telSets = (n) => n + (n === 1 ? ' set' : ' sets');
const naar = (scherm, x) => Object.assign(U, { scherm, draft: null }, x);
const inst = (o) => { S.inst[U.ex] = { ...(S.inst[U.ex] || {}), ...o, m: Date.now() }; };
const item = (e) => S.programma[U.split].find((x) => x.e === e);
const wijzigItem = (v, veld, a, b) => { const [e, d] = v.split('|'), p = item(e); p[veld] = grens(p[veld] + +d, a(p), b(p)); stempel('programma'); bewaar(); };

let laatsteLog = 0;
const A = {
  tab: (v) => { naar('', { tab: v, kies: '', andere: false, weeg: false, weegKg: undefined, meer: false, dagOpen: U.dagOpen }); },
  open: (v) => { naar(v, { van: U.scherm }); if (v === 'basis') haalKopieen(); if (v === 'programma') U.split = V.splitVan(S, dagNu) || 'push'; if (v === 'nieuw') U.nieuw = { n: U.zoekt || '', m: 'buik', lo: 10, hi: 15, stap: 2.5 }; },
  dicht: () => naar(''),
  terugOef: () => naar('oefening'),
  vandaag: () => { U.datum = dagNu; U.kies = ''; U.weegKg = undefined; naar(''); },
  gezien: (v) => { S.meta[v] = 1; bewaar(); },
  dag: (v) => { U.kies = v; U.andere = false; U.weeg = false; U.weegKg = undefined; if (v <= dagNu) U.datum = v; },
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

  oef: (v) => naar('oefening', { ex: v, tab: 'training' }),
  stap: (v) => {
    const [id, r] = v.split('|'), nu = waarde(id), st = id === 'kg' ? V.oef(S, U.scherm === 'zet' ? S.sets.find((s) => s.id === U.zet).e : U.ex).stap : id === 'weeg' ? 0.1 : 1;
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
    if (U.datum === dagNu) zetRust(c.w ? Math.min(60, V.oef(S, U.ex).rust) : V.oef(S, U.ex).rust);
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
  testPiep: () => { zetRust(5, true); },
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
  if (!['bestand', 'herstel', 'verbreek'].includes(el.dataset.a)) teken(); else await r;
});
// Elke tik tijdens je rust houdt het geluid klaar. Dit moet in de tik zelf gebeuren, anders weigert iOS het.
document.addEventListener('click', () => { if (rust && !rust.klaar) wekGeluid(); });
document.addEventListener('input', (ev) => {
  const id = ev.target.dataset.i, t = ev.target.value;
  if (['kg', 'r', 'weeg', 'nlo', 'nhi'].includes(id)) { const n = getal(t); zetWaarde(id, n === null || n < 0 ? null : id === 'kg' || id === 'weeg' ? c2(grens(n, 0, 2000)) : grens(Math.round(n), 0, 500)); }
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
document.addEventListener('focusin', (ev) => { if (ev.target.matches('.stap input')) setTimeout(() => ev.target.select && ev.target.select(), 0); });
document.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' && ev.target.matches('input')) ev.target.blur(); });
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') { clearTimeout(kopieT); kopie(); return; }
  const n = R.vandaag();
  if (n !== dagNu) { if (U.datum === dagNu) U.datum = n; dagNu = n; U.kies = ''; if (!rust) teken(); }
  if (rust && !rust.klaar) { geluidOud = true; houWakker(true); }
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
    reg.addEventListener('updatefound', () => { const w = reg.installing; w.addEventListener('statechange', () => { if (w.state === 'installed') klaar(w); }); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
  }).catch(() => {});
}
