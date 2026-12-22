// Rekenregels, zonder scherm of opslag. Alles hier is te testen met: npm test
import { BLOK, EXTRA_WEKEN, DELOAD_WEKEN, MIN_RIR, SPIER } from './gegevens.js';

// ---------- datums, als 'JJJJ-MM-DD' ----------
export const vandaag = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const utc = (d) => Date.parse(d + 'T00:00:00Z');
export const plusDagen = (d, n) => new Date(utc(d) + n * 864e5).toISOString().slice(0, 10);
export const dagenTussen = (a, b) => Math.round((utc(b) - utc(a)) / 864e5);
export const weekdag = (d) => (new Date(utc(d)).getUTCDay() + 6) % 7; // maandag is 0
export const maandag = (d) => plusDagen(d, -weekdag(d));
export const isDatum = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(utc(d)) && new Date(utc(d)).toISOString().slice(0, 10) === d;

const som = (a) => a.reduce((x, y) => x + y, 0);
const gem = (a) => (a.length ? som(a) / a.length : null);
export const rond = (kg, stap) => Math.max(0, Math.round((Math.round(kg / stap) * stap) * 100) / 100);
const plus = (a, b) => Math.round((a + b) * 100) / 100;

// ---------- blok ----------
export function blokWeek(start, datum) {
  const n = Math.floor(dagenTussen(maandag(start), datum) / 7) + 1;
  const w = BLOK[n - 1];
  if (!w) {
    return { n, in: false, van: 2, tot: 2, deload: false, extra: false,
      opdracht: n < 1 ? 'Je blok is nog niet begonnen.' : 'Je blok zit erop. Start een nieuw blok via de V.' };
  }
  const ma = plusDagen(maandag(start), (n - 1) * 7);
  return { n, in: true, van: w[0], tot: w[1], opdracht: w[2], deload: DELOAD_WEKEN.includes(n), extra: EXTRA_WEKEN.includes(n), ma, zo: plusDagen(ma, 6) };
}
// Doel per oefening: presses en pushdowns houden altijd minstens 2 reps over.
export function rirDoel(week, e) {
  const min = MIN_RIR.has(e) ? 2 : 0;
  return { van: Math.max(week.van, min), tot: Math.max(week.tot, min) };
}
export const rirTekst = ({ van, tot }) => (van === tot ? String(van) : van + ' tot ' + tot);
export function geplandeSets(item, week) {
  if (week.deload) return Math.ceil(item.n / 2);
  return item.n + (item.x && week.extra ? 1 : 0);
}

// ---------- sessies ----------
const opTijd = (a, b) => a.d.localeCompare(b.d) || String(a.t).localeCompare(String(b.t));
export const werksets = (sets) => sets.filter((s) => !s.w);

// Alle trainingen van een oefening, oudste eerst. Opwarmsets tellen niet mee.
export function sessies(sets, e, start) {
  const per = new Map();
  for (const s of werksets(sets).filter((x) => x.e === e).sort(opTijd)) {
    const k = s.d + '|' + (s.s || '');
    if (!per.has(k)) per.set(k, { d: s.d, s: s.s || '', sets: [], deload: blokWeek(start, s.d).deload });
    per.get(k).sets.push(s);
  }
  return [...per.values()];
}
// Vorige keer: het liefst op dezelfde trainingsdag, en nooit een deload.
export function vorigeKeer(lijst, split, datum) {
  const eerder = lijst.filter((x) => x.d < datum && !x.deload);
  const zelfde = eerder.filter((x) => x.s === split);
  return zelfde[zelfde.length - 1] || eerder[eerder.length - 1] || null;
}

// ---------- doel voor vandaag ----------
// Alle sets op het hoogste aantal reps met minstens 1 over: een stap zwaarder.
// Onder de ondergrens: een stap lichter. Anders hetzelfde gewicht met 1 rep erbij.
export function volgendGewicht(sets, item, stap) {
  const kg = Math.max(...sets.map((s) => s.kg));
  const op = sets.filter((s) => s.kg === kg);
  const vol = op.length === sets.length && sets.length >= Math.min(2, item.n) && op.every((s) => s.r >= item.hi);
  if (vol && op.every((s) => s.rir === null || s.rir >= 1)) return { kg: plus(kg, stap), soort: 'zwaarder', reps: op.map((s) => s.r) };
  if (Math.max(...op.map((s) => s.r)) < item.lo && kg > stap) return { kg: plus(kg, -stap), soort: 'lichter', reps: op.map((s) => s.r) };
  return { kg, soort: 'gelijk', reps: op.map((s) => s.r) };
}
export function doelVandaag(vorige, item, stap, week) {
  const sets = geplandeSets(item, week);
  if (!vorige) return { sets, kg: null, reps: Array(sets).fill(item.lo), soort: 'eerste' };
  const v = volgendGewicht(vorige.sets, item, stap);
  if (week.deload) return { sets, kg: rond(Math.max(...vorige.sets.map((s) => s.kg)) * 0.9, stap), reps: Array(sets).fill(item.lo), soort: 'deload' };
  const reps = Array.from({ length: sets }, (_, j) => (v.soort === 'gelijk'
    ? Math.max(item.lo, Math.min(item.hi, v.reps[Math.min(j, v.reps.length - 1)] + 1))
    : Math.min(item.hi, item.lo + 2 - Math.min(j, 1))));
  return { sets, kg: v.kg, reps, soort: v.soort };
}

// Advies na een set, op basis van hoeveel reps je overhield.
export function advies(set, doel, stap) {
  const min = Math.max(1, set.r - 2);
  if (set.rir === null) return { soort: 'geen' };
  if (set.rir === 0) return { soort: 'falen', r: min };
  if (set.rir <= doel.van - 2) return { soort: 'zwaar', r: min };
  if (set.rir >= 5 || set.rir >= doel.tot + 2) return { soort: 'licht', kg: plus(set.kg, stap) };
  return { soort: 'goed', kg: set.kg };
}

// ---------- records ----------
// Een record is je zwaarste gewicht ooit, of meer reps met een gewicht dat je al eens deed.
export function recordVan(set, eerder) {
  const w = werksets(eerder).filter((s) => s.e === set.e);
  if (set.w || !w.length) return null;
  const top = Math.max(...w.map((s) => s.kg));
  if (set.kg > top) return { soort: 'gewicht', was: top };
  const zelfde = w.filter((s) => s.kg === set.kg);
  if (!zelfde.length) return null;
  const was = Math.max(...zelfde.map((s) => s.r));
  if (set.r <= was || w.some((s) => s.kg > set.kg && s.r >= set.r)) return null;
  return { soort: 'reps', was };
}
// Alle records, nieuwste eerst. Per oefening, dag en gewicht telt alleen de beste.
export function records(sets) {
  const per = {}, uit = new Map();
  for (const s of werksets(sets).slice().sort(opTijd)) {
    const eerder = (per[s.e] = per[s.e] || []);
    const r = recordVan(s, eerder);
    if (r) {
      const k = [s.e, s.d, r.soort, r.soort === 'reps' ? s.kg : ''].join('|');
      uit.set(k, { ...s, soort: r.soort, was: uit.has(k) ? uit.get(k).was : r.was });
    }
    eerder.push(s);
  }
  return [...uit.values()].sort((a, b) => opTijd(b, a));
}

// ---------- stilstand ----------
// Pas alarm als gewicht, reps en RIR 3 trainingen op dezelfde dag niet beter zijn. Deloads tellen niet.
export function stilstand(lijst) {
  const echt = lijst.filter((x) => !x.deload);
  if (!echt.length) return { oordeel: 'weinig', n: 0 };
  const split = echt[echt.length - 1].s;
  const l = echt.filter((x) => x.s === split).slice(-3);
  if (l.length < 3) return { oordeel: 'weinig', n: l.length };
  const n = Math.min(...l.map((x) => x.sets.length));
  const p = l.map((x) => {
    const s = x.sets.slice(0, n), kg = Math.max(...s.map((y) => y.kg));
    return { kg, r: som(s.map((y) => y.r)), rir: s.every((y) => y.rir !== null) ? gem(s.map((y) => y.rir)) : null };
  });
  const beter = (a, b) => b.kg > a.kg || (b.kg === a.kg && (b.r > a.r || (b.r === a.r && a.rir !== null && b.rir !== null && b.rir > a.rir + 1e-9)));
  if (!beter(p[0], p[1]) && !beter(p[1], p[2]) && !beter(p[0], p[2])) return { oordeel: 'stil', sinds: l[0].d };
  if (p[0].kg === p[2].kg && p[2].r > p[0].r) return { oordeel: 'reps', reps: p[2].r - p[0].r };
  return { oordeel: 'goed' };
}

// ---------- spieren ----------
// Sets in de laatste 7 dagen: hele set voor de spier, halve voor hulpspieren. RIR 5 of meer telt niet.
export function setsPerSpier(sets, oefening, datum) {
  const uit = Object.fromEntries(Object.keys(SPIER).map((k) => [k, { heel: 0, half: 0, n: 0 }]));
  const vanaf = plusDagen(datum, -6);
  for (const s of werksets(sets)) {
    if (s.d < vanaf || s.d > datum || s.rir >= 5) continue;
    const o = oefening(s.e);
    if (uit[o.m]) uit[o.m].heel += 1;
    for (const h of o.h) if (uit[h]) uit[h].half += 1;
  }
  for (const u of Object.values(uit)) u.n = u.heel + u.half / 2;
  return uit;
}

// ---------- lichaamsgewicht ----------
export function weekGemiddelden(gewicht) {
  const per = {};
  for (const [d, x] of Object.entries(gewicht)) if (x && x.kg > 0) (per[maandag(d)] = per[maandag(d)] || []).push(x.kg);
  return Object.keys(per).sort().map((ma) => ({ ma, kg: Math.round(gem(per[ma]) * 100) / 100, n: per[ma].length }));
}
// Kilo per week over de laatste 4 weken met metingen. Pas een oordeel vanaf 3 weken.
export function tempo(weken) {
  const l = weken.slice(-4);
  if (l.length < 3) return null;
  const x = l.map((w) => dagenTussen(l[0].ma, w.ma) / 7), y = l.map((w) => w.kg), mx = gem(x), my = gem(y);
  return Math.round((som(x.map((v, i) => (v - mx) * (y[i] - my))) / som(x.map((v) => (v - mx) ** 2))) * 100) / 100;
}

// ---------- voeding ----------
export const MAX_ETEN = { kcal: 15000, eiwit: 1000 };
const MNDEN = { jan: 1, feb: 2, mrt: 3, mar: 3, maa: 3, apr: 4, mei: 5, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, oct: 10, nov: 11, dec: 12 };
const isoDatum = (j, m, d) => { const x = [j, String(m).padStart(2, '0'), String(d).padStart(2, '0')].join('-'); return isDatum(x) ? x : null; };
// Haalt de datum uit een regel. Geeft de datum en wat er van de regel overblijft.
function pakDatum(regel) {
  let m = /\b(\d{4})-(\d{1,2})-(\d{1,2})(T\S*)?/.exec(regel), d = m && isoDatum(m[1], m[2], m[3]);
  if (!m) { m = /\b(\d{1,2})[-/](\d{1,2})[-/](\d{4})\b/.exec(regel); d = m && isoDatum(m[3], m[2], m[1]); }
  if (!m) { m = /\b(\d{1,2})\s+([a-z]{3})[a-z]*\.?,?\s+(\d{4})\b/i.exec(regel); d = m && isoDatum(m[3], MNDEN[m[2].toLowerCase()] || 0, m[1]); }
  return d ? { d, rest: (regel.slice(0, m.index) + ' ' + regel.slice(m.index + m[0].length)).replace(/\b\d{1,2}:\d{2}(:\d{2})?\b/g, ' ') } : null;
}
// Een iPhone schrijft 512,5 of 512.5, afhankelijk van de regio. Wat in de hele tekst als komma wordt gebruikt, bepaalt hoe 2.845 gelezen wordt.
function kommaTeken(getallen) {
  for (const g of getallen) {
    const t = g.replace(/\d/g, '');
    if (new Set(t).size === 2) return t[t.length - 1];
    if (t.length === 1 && !/^[1-9]\d{0,2}[.,]\d{3}$/.test(g)) return t;
  }
  return ',';
}
const leesGetal = (g, komma) => Number(g.split(komma === ',' ? '.' : ',').join('').replace(',', '.'));

// Leest de tekst die de Opdracht op je iPhone kopieert, een regel per meting: "energie 2026-12-22 512,5 kcal".
// Regels van dezelfde dag worden opgeteld. Alleen de laatste 7 dagen tellen mee, want de oudste dag in de Opdracht kan half zijn.
export function leesVoeding(tekst, nu) {
  const vanaf = plusDagen(nu, -6), regels = [], dagen = {};
  for (const regel of String(tekst).slice(0, 200000).split(/\r?\n/)) {
    const eiwit = /eiwit|protein/i.test(regel), energie = /energie|energy|calorie|kcal|kj/i.test(regel), p = pakDatum(regel);
    if (!p || eiwit === energie) continue;
    const g = /\d[\d.,]*/.exec(p.rest);
    if (g) regels.push({ d: p.d, veld: eiwit ? 'eiwit' : 'kcal', g: g[0].replace(/[.,]+$/, ''), kj: /\bkj\b|\dkj\b/i.test(regel) });
  }
  const komma = kommaTeken(regels.map((r) => r.g));
  for (const r of regels) {
    const n = leesGetal(r.g, komma) / (r.kj ? 4.184 : 1);
    if (r.d < vanaf || r.d > nu || !Number.isFinite(n)) continue;
    const u = (dagen[r.d] = dagen[r.d] || { kcal: null, eiwit: null });
    u[r.veld] = (u[r.veld] || 0) + n;
  }
  for (const [d, u] of Object.entries(dagen)) {
    for (const k of ['kcal', 'eiwit']) if (u[k] !== null) u[k] = Math.round(u[k]);
    if (u.kcal > MAX_ETEN.kcal || u.eiwit > MAX_ETEN.eiwit) delete dagen[d];
  }
  return { dagen, regels: regels.length };
}
// Zet geplakte dagen in je logs. Een dag die je zelf hebt ingevuld blijft staan.
export function plakVoeding(voeding, dagen, m) {
  const uit = { ...voeding };
  let bij = 0, zelf = 0;
  for (const [d, x] of Object.entries(dagen)) {
    const had = voeding[d], leeg = !had || (had.kcal === null && had.eiwit === null);
    if (!leeg && had.zelf) { zelf += 1; continue; }
    uit[d] = { kcal: x.kcal ?? (leeg ? null : had.kcal), eiwit: x.eiwit ?? (leeg ? null : had.eiwit), m };
    bij += 1;
  }
  return { voeding: uit, bij, zelf };
}
// Gemiddelde over de 7 dagen voor vandaag. Vandaag telt niet mee, want die dag is nog niet klaar.
export function gemiddeldEten(voeding, nu) {
  const l = [1, 2, 3, 4, 5, 6, 7].map((i) => voeding[plusDagen(nu, -i)]).filter(Boolean);
  const g = (k) => { const x = l.map((v) => v[k]).filter((v) => v !== null); return { gem: x.length ? Math.round(gem(x)) : null, n: x.length }; };
  return { kcal: g('kcal'), eiwit: g('eiwit') };
}
