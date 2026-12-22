// Opslag op dit apparaat, overname van de oude app, back-up en samenvoegen.
import { OEFENING, PROGRAMMA, WEEKSCHEMA, BLOKSTART, SPIER, SPLIT, TEKEN } from './gegevens.js';
import { isDatum, vandaag, MAX_ETEN } from './regels.js';

export const APP = 'fitness-tracker-vin';
const SLEUTEL = 'ft2';
const DELEN = ['programma', 'week', 'blok', 'thema']; // worden als geheel vervangen, de nieuwste wint
const OUDE_SPLIT = { 'Push': 'push', 'Pull': 'pull', 'Legs (Quad)': 'legs', 'Upper': 'upper', 'Lower (Glute/Hamstring)': 'lower' };

export const nieuwId = () => (globalThis.crypto && crypto.randomUUID ? crypto.randomUUID() : 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
const kopie = (x) => JSON.parse(JSON.stringify(x));
export const leeg = () => ({
  sets: [], weg: {}, gewicht: {}, voeding: {}, programma: kopie(PROGRAMMA), week: WEEKSCHEMA.slice(), blok: { start: BLOKSTART }, thema: 'donker',
  dag: {}, extra: {}, klaar: {}, inst: {}, eigen: {}, ts: {}, meta: {},
});

// ---------- schoonmaken ----------
// Alles wat van buiten komt (bestand, sheet, oude app) gaat hier doorheen. Wat niet klopt valt af.
const getal = (x, min, max) => typeof x === 'number' && Number.isFinite(x) && x >= min && x <= max;
const tekst = (x, n) => (typeof x === 'string' ? x.slice(0, n) : '');
const isId = (x) => typeof x === 'string' && /^[\w-]{1,80}$/.test(x);
const obj = (x) => (x && typeof x === 'object' && !Array.isArray(x) ? x : {});
const paren = (x, f) => Object.fromEntries(Object.entries(obj(x)).map(([k, v]) => [k, f(k, v)]).filter((p) => p[1] !== undefined));

function schoneSet(s) {
  if (!s || !isId(s.id) || !isDatum(s.d) || !isId(s.e) || !getal(s.kg, 0, 2000) || !getal(s.r, 1, 500)) return null;
  const u = { id: s.id, d: s.d, t: tekst(s.t, 40) || s.d, s: SPLIT[s.s] ? s.s : '', e: s.e, kg: s.kg, r: Math.round(s.r), rir: getal(s.rir, 0, 5) ? Math.round(s.rir) : null, m: getal(s.m, 0, 1e15) ? s.m : 0 };
  if (s.w) u.w = 1;
  if (s.n) u.n = tekst(s.n, 300);
  return u;
}
const schoonItem = (p) => (p && isId(p.e) && getal(p.n, 1, 20) && getal(p.lo, 1, 100) && getal(p.hi, 1, 100) && p.lo <= p.hi
  ? { e: p.e, n: Math.round(p.n), lo: Math.round(p.lo), hi: Math.round(p.hi), ...(p.x ? { x: 1 } : {}) } : null);
const schoonEigen = (o) => (o && isId(o.id) && tekst(o.n, 60).trim()
  ? { id: o.id, n: tekst(o.n, 60).trim(), m: SPIER[o.m] ? o.m : '', h: [], teken: TEKEN[o.teken] ? o.teken : 5, rust: getal(o.rust, 0, 900) ? o.rust : 75, stap: getal(o.stap, 0.25, 50) ? o.stap : 2.5, tag: SPIER[o.m] || 'Overig', lo: getal(o.lo, 1, 100) ? o.lo : 10, hi: getal(o.hi, 1, 100) ? o.hi : 15, m2: getal(o.m2, 0, 1e15) ? o.m2 : 0 } : undefined);

export function schoon(ruw) {
  const r = obj(ruw), n = leeg(), ids = new Set();
  n.weg = paren(r.weg, (k, v) => (isId(k) && getal(v, 0, 1e15) ? v : undefined));
  for (const s of Array.isArray(r.sets) ? r.sets : []) {
    const u = schoneSet(s);
    if (u && !ids.has(u.id)) { ids.add(u.id); n.sets.push(u); }
  }
  n.gewicht = paren(r.gewicht, (k, v) => (isDatum(k) && v && (v.kg === null || getal(v.kg, 20, 400)) ? { kg: v.kg, m: getal(v.m, 0, 1e15) ? v.m : 0 } : undefined));
  n.voeding = paren(r.voeding, (k, v) => {
    if (!isDatum(k) || !v) return undefined;
    const x = Object.fromEntries(['kcal', 'eiwit'].map((f) => [f, getal(v[f], 0, MAX_ETEN[f]) ? Math.round(v[f]) : null]));
    return { ...x, m: getal(v.m, 0, 1e15) ? v.m : 0, ...(v.zelf ? { zelf: 1 } : {}) };
  });
  if (r.programma) for (const k of Object.keys(SPLIT)) if (Array.isArray(r.programma[k])) n.programma[k] = r.programma[k].map(schoonItem).filter(Boolean);
  if (Array.isArray(r.week) && r.week.length === 7) n.week = r.week.map((x) => (SPLIT[x] ? x : null));
  if (r.blok && isDatum(r.blok.start)) n.blok = { start: r.blok.start };
  n.thema = r.thema === 'licht' ? 'licht' : 'donker';
  n.dag = paren(r.dag, (k, v) => (isDatum(k) && (v === null || SPLIT[v]) ? v : undefined));
  n.extra = paren(r.extra, (k, v) => (isDatum(k) && Array.isArray(v) ? v.filter(isId) : undefined));
  n.klaar = paren(r.klaar, (k, v) => (isDatum(k) ? tekst(v, 40) || k : undefined));
  n.inst = paren(r.inst, (k, v) => { if (!isId(k) || !v) return undefined; const u = { m: getal(v.m, 0, 1e15) ? v.m : 0 };
    if (getal(v.rust, 0, 900)) u.rust = v.rust; if (getal(v.stap, 0.25, 50)) u.stap = v.stap;
    for (const f of ['stand', 'greep']) if (v[f]) u[f] = tekst(v[f], 40); if (v.notitie) u.notitie = tekst(v.notitie, 300); return u; });
  n.eigen = paren(r.eigen, (k, v) => (v && v.id === k ? schoonEigen(v) : undefined));
  n.ts = paren(r.ts, (k, v) => (DELEN.includes(k) && getal(v, 0, 1e15) ? v : undefined));
  n.meta = obj(r.meta);
  return n;
}

// ---------- samenvoegen ----------
// Sets en metingen worden opgeteld, bij een verschil wint de laatste wijziging. Verwijderd blijft verwijderd.
export function voegSamen(a, b) {
  const uit = kopie(a), per = new Map(a.sets.map((s) => [s.id, s]));
  let erbij = 0;
  for (const s of b.sets) {
    const had = per.get(s.id);
    if (!had) { per.set(s.id, s); erbij += 1; } else if (s.m > had.m) per.set(s.id, s);
  }
  uit.weg = { ...a.weg };
  for (const [k, v] of Object.entries(b.weg)) uit.weg[k] = Math.max(v, uit.weg[k] || 0);
  uit.sets = [...per.values()].filter((s) => !(uit.weg[s.id] >= s.m)).map((s) => ({ ...s }));
  for (const veld of ['gewicht', 'voeding', 'inst']) for (const [k, v] of Object.entries(b[veld])) if (!uit[veld][k] || v.m > uit[veld][k].m) uit[veld][k] = kopie(v);
  for (const [k, v] of Object.entries(b.eigen)) if (!uit.eigen[k] || v.m2 > uit.eigen[k].m2) uit.eigen[k] = kopie(v);
  for (const veld of ['dag', 'extra', 'klaar']) uit[veld] = { ...kopie(b[veld]), ...uit[veld] };
  for (const d of DELEN) if ((b.ts[d] || 0) > (a.ts[d] || 0)) { uit[d] = kopie(b[d]); uit.ts[d] = b.ts[d]; }
  return { staat: uit, erbij };
}

// ---------- oude app ----------
// Zet sets en metingen van de oude app om. De verzonnen startgewichten gaan niet mee.
export function uitOudeApp(sets, gewicht) {
  const n = leeg();
  for (const s of Array.isArray(sets) ? sets : []) {
    if (!s || s.notes === 'Startgewicht') continue;
    n.sets.push({ id: s.id, d: s.date, t: s.createdAt, s: OUDE_SPLIT[s.day] || '', e: s.exerciseId, kg: s.weight, r: s.reps, rir: null, m: 0, ...(s.setType === 'warmup' ? { w: 1 } : {}), ...(s.notes ? { n: s.notes } : {}) });
  }
  for (const b of Array.isArray(gewicht) ? gewicht : []) if (b) n.gewicht[b.date] = { kg: b.kg, m: 0 };
  return schoon(n);
}

// ---------- bestand ----------
export const naarBestand = (staat) => {
  const { meta, ...rest } = staat;
  return JSON.stringify({ app: APP, versie: 2, gemaakt: new Date().toISOString(), staat: rest });
};
export function uitBestand(tekstje) {
  let d;
  try { d = JSON.parse(tekstje); } catch (e) { throw new Error('Dit bestand is geen back-up.'); }
  if (!d || d.app !== APP) throw new Error('Dit is geen back-up van deze app.');
  if (d.versie === 2) return schoon(d.staat);
  if (Array.isArray(d.sets)) return uitOudeApp(d.sets, d.bodyweight);
  throw new Error('Deze back-up is beschadigd.');
}

// ---------- lezen en schrijven op dit apparaat ----------
const lees = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
export function laad() {
  const ruw = lees(SLEUTEL);
  let staat = ruw ? schoon(ruw) : leeg();
  // De gegevens van de oude app blijven staan waar ze staan, er wordt alleen uit gelezen.
  if (!staat.meta.oud) {
    const oud = uitOudeApp(lees('ft_sets'), lees('ft_bodyweight'));
    const r = voegSamen(staat, oud);
    staat = r.staat;
    staat.meta.oud = { op: vandaag(), sets: oud.sets.length, gewicht: Object.keys(oud.gewicht).length };
    bewaar(staat);
  }
  return staat;
}
export function bewaar(staat) {
  try { localStorage.setItem(SLEUTEL, JSON.stringify(staat)); return true; } catch (e) { return false; }
}

// ---------- automatische back-up ----------
// Een tweede kopie in een aparte database op dit apparaat, de laatste 14 dagen met wijzigingen.
function db() {
  return new Promise((ja, nee) => {
    const o = indexedDB.open('ft2-backup', 1);
    o.onupgradeneeded = () => o.result.createObjectStore('b', { keyPath: 'd' });
    o.onsuccess = () => ja(o.result); o.onerror = () => nee(o.error);
  });
}
const klaar = (v) => new Promise((ja, nee) => { v.onsuccess = () => ja(v.result); v.onerror = () => nee(v.error); });
export async function maakKopie(staat, d = vandaag()) {
  if (!staat.sets.length && !Object.keys(staat.gewicht).length && !Object.keys(staat.voeding).length) return false;
  const b = await db();
  try {
    const st = b.transaction('b', 'readwrite').objectStore('b');
    await klaar(st.put({ d, op: new Date().toISOString(), sets: staat.sets.length, data: naarBestand(staat) }));
    const alle = await klaar(st.getAllKeys());
    for (const k of alle.sort().slice(0, -14)) await klaar(st.delete(k));
    return true;
  } finally { b.close(); }
}
export async function kopieen() {
  const b = await db();
  try { return (await klaar(b.transaction('b').objectStore('b').getAll())).sort((x, y) => y.d.localeCompare(x.d)); } finally { b.close(); }
}
