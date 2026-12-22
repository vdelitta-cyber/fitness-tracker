import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../js/regels.js';
import { OEFENING, PROGRAMMA, BLOKSTART } from '../js/gegevens.js';

const S = BLOKSTART, e = 'back_lat_pulldown', item = { e, n: 3, lo: 8, hi: 12 };
let nr = 0;
const set = (d, kg, r, rir = 2, x = {}) => ({ id: 's' + ++nr, d, t: d + 'T10:' + String(nr % 60).padStart(2, '0'), s: 'pull', e, kg, r, rir, ...x });
const wk = (n) => R.blokWeek(S, R.plusDagen(S, (n - 1) * 7));

test('datums over jaar en zomertijd', () => {
  assert.equal(R.plusDagen('2026-12-31', 1), '2027-01-01');
  assert.equal(R.maandag('2026-12-27'), '2026-12-21');
  assert.equal(R.dagenTussen('2027-03-27', '2027-03-29'), 2);
  assert.equal(R.weekdag('2026-12-22'), 1);
  assert.equal(R.isDatum('2026-02-30'), false);
  assert.equal(R.isDatum('2026-12-22'), true);
});

test('blokweken volgen het plan', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => R.rirTekst(wk(n))), ['3', '2', '2', '1 tot 2', '1 tot 2', '4', '2', '2', '1 tot 2', '1 tot 2', '1 tot 2', '4']);
  assert.equal(R.blokWeek(S, '2026-12-27').n, 1);
  assert.equal(R.blokWeek(S, '2026-12-28').n, 2);
  assert.equal(R.blokWeek(S, '2027-03-14').n, 12);
  assert.equal(R.blokWeek(S, '2027-03-15').in, false);
  assert.equal(R.blokWeek(S, '2026-12-20').in, false);
});

test('presses houden minstens 2 reps over', () => {
  assert.equal(R.rirTekst(R.rirDoel(wk(4), 'chest_machine_chest_press')), '2');
  assert.equal(R.rirTekst(R.rirDoel(wk(4), e)), '1 tot 2');
  assert.equal(R.rirTekst(R.rirDoel(wk(1), 'triceps_pushdowns')), '3');
});

test('geplande sets: extra set en deload', () => {
  assert.equal(R.geplandeSets({ n: 3, x: 1 }, wk(4)), 4);
  assert.equal(R.geplandeSets({ n: 3 }, wk(4)), 3);
  assert.equal(R.geplandeSets({ n: 3, x: 1 }, wk(6)), 2);
  assert.equal(R.geplandeSets({ n: 2 }, wk(12)), 1);
});

test('dubbele progressie', () => {
  const v = (...l) => ({ sets: l.map(([kg, r, rir]) => set('2026-12-22', kg, r, rir)) });
  assert.deepEqual(R.doelVandaag(null, item, 2.5, wk(1)), { sets: 3, kg: null, reps: [8, 8, 8], soort: 'eerste' });
  assert.deepEqual(R.doelVandaag(v([75, 12, 2], [75, 12, 1], [75, 12, 1]), item, 2.5, wk(2)), { sets: 3, kg: 77.5, reps: [10, 9, 9], soort: 'zwaarder' });
  assert.equal(R.doelVandaag(v([75, 12, 2], [75, 12, 1], [75, 12, 0]), item, 2.5, wk(2)).kg, 75, 'met een set tot falen niet omhoog');
  assert.deepEqual(R.doelVandaag(v([75, 11, 2], [75, 10, 2], [75, 10, 2]), item, 2.5, wk(2)), { sets: 3, kg: 75, reps: [12, 11, 11], soort: 'gelijk' });
  assert.equal(R.doelVandaag(v([75, 12, 2]), item, 2.5, wk(2)).kg, 75, 'een enkele set is te weinig');
  assert.equal(R.doelVandaag(v([75, 12, 2], [72.5, 12, 2], [72.5, 12, 2]), item, 2.5, wk(2)).kg, 75, 'lichtere sets tellen niet als vol');
  assert.equal(R.doelVandaag(v([75, 7, 1], [75, 6, 1], [75, 6, 1]), item, 2.5, wk(2)).kg, 72.5, 'onder de ondergrens lichter');
  assert.deepEqual(R.doelVandaag(v([75, 12, 2], [75, 12, 2], [75, 12, 2]), item, 2.5, wk(6)), { sets: 2, kg: 67.5, reps: [8, 8], soort: 'deload' });
  assert.equal(R.doelVandaag(v([75, 12, null], [75, 12, null], [75, 12, null]), item, 2.5, wk(1)).kg, 77.5, 'oude logs zonder RIR');
});

test('vorige keer: zelfde trainingsdag, geen deload, niet vandaag', () => {
  const l = R.sessies([
    set('2026-12-22', 75, 11), set('2026-12-25', 70, 12, 2, { s: 'upper' }), set('2026-12-29', 77.5, 9), set('2027-01-26', 67.5, 8), set('2027-02-02', 80, 8),
    set('2026-12-29', 40, 10, null, { w: 1 }),
  ], e, S);
  assert.equal(l.length, 5);
  assert.equal(R.vorigeKeer(l, 'pull', '2026-12-29').sets[0].kg, 75);
  assert.equal(R.vorigeKeer(l, 'upper', '2027-01-01').sets[0].kg, 70);
  assert.equal(R.vorigeKeer(l, 'legs', '2026-12-28').d, '2026-12-25');
  assert.equal(R.vorigeKeer(l, 'pull', '2027-02-02').d, '2026-12-29', 'deload wordt overgeslagen');
  assert.equal(R.vorigeKeer(l, 'pull', '2026-12-22'), null);
});

test('advies na een set', () => {
  const a = (rir, d, r = 10) => R.advies({ kg: 75, r, rir }, d, 2.5);
  assert.deepEqual(a(3, { van: 3, tot: 3 }), { soort: 'goed', kg: 75 });
  assert.deepEqual(a(1, { van: 3, tot: 3 }), { soort: 'zwaar', r: 8 });
  assert.deepEqual(a(4, { van: 2, tot: 2 }), { soort: 'licht', kg: 77.5 });
  assert.deepEqual(a(0, { van: 1, tot: 2 }), { soort: 'falen', r: 8 });
  assert.equal(a(null, { van: 1, tot: 2 }).soort, 'geen');
  assert.equal(R.advies({ kg: 7.5, r: 1, rir: 0 }, { van: 2, tot: 2 }, 1.25).r, 1);
});

test('records: zwaarder of meer reps, nooit bij de eerste keer', () => {
  const h = [set('2026-12-15', 75, 11), set('2026-12-15', 70, 12), set('2026-12-15', 40, 20, null, { w: 1 })];
  const r = (kg, n) => R.recordVan(set('2026-12-22', kg, n), h);
  assert.deepEqual(r(75, 12), { soort: 'reps', was: 11 });
  assert.equal(r(75, 11), null);
  assert.deepEqual(r(77.5, 3), { soort: 'gewicht', was: 75 });
  assert.equal(r(72.5, 15), null, 'nieuw tussengewicht is geen record');
  assert.equal(R.recordVan(set('2026-12-22', 70, 11), h), null);
  assert.equal(R.recordVan(set('2026-12-22', 80, 8), []), null);
  assert.equal(R.recordVan(set('2026-12-22', 70, 13), [...h, set('2026-12-16', 75, 14)]), null, 'zwaarder met meer reps ging al');
  assert.deepEqual(R.recordVan(set('2026-12-29', 0, 12), [set('2026-12-22', 0, 10)]), { soort: 'reps', was: 10 }, 'zonder gewicht tellen reps');
  const l = R.records([...h, set('2026-12-22', 75, 12), set('2026-12-22', 75, 13), set('2026-12-29', 80, 6)]);
  assert.deepEqual(l.map((x) => [x.kg, x.r, x.soort, x.was]), [[80, 6, 'gewicht', 75], [75, 13, 'reps', 11]]);
});

test('stilstand is eerlijk', () => {
  const ses = (...l) => R.sessies(l.flatMap(([d, kg, reps, rir = 2, s = 'pull']) => reps.map((r) => set(d, kg, r, rir, { s }))), e, S);
  assert.equal(R.stilstand([]).oordeel, 'weinig');
  assert.equal(R.stilstand(ses(['2026-12-22', 75, [10, 10]], ['2026-12-29', 75, [10, 10]])).oordeel, 'weinig');
  assert.equal(R.stilstand(ses(['2026-12-22', 75, [10, 10]], ['2026-12-29', 75, [10, 10]], ['2027-01-05', 75, [10, 10]])).oordeel, 'stil');
  assert.deepEqual(R.stilstand(ses(['2026-12-22', 75, [10, 10]], ['2026-12-29', 75, [11, 10]], ['2027-01-05', 75, [11, 11]])), { oordeel: 'reps', reps: 2 });
  assert.equal(R.stilstand(ses(['2026-12-22', 75, [10, 10], 1], ['2026-12-29', 75, [10, 10], 2], ['2027-01-05', 75, [10, 10], 2])).oordeel, 'goed', 'meer reps over is ook beter');
  assert.equal(R.stilstand(ses(['2026-12-22', 75, [10, 10]], ['2026-12-29', 77.5, [8, 8]], ['2027-01-05', 77.5, [8, 8]])).oordeel, 'goed');
  assert.equal(R.stilstand(ses(['2026-12-29', 75, [10, 10, 10]], ['2027-01-05', 75, [10, 10, 10]], ['2027-01-12', 75, [10, 10, 10, 8]])).oordeel, 'stil', 'een extra set is geen vooruitgang');
  assert.equal(R.stilstand(ses(['2027-01-12', 75, [10, 10]], ['2027-01-19', 77.5, [9, 9]], ['2027-01-26', 67.5, [8]], ['2027-02-02', 77.5, [10, 9]])).oordeel, 'goed', 'deload telt niet');
  assert.equal(R.stilstand(ses(['2026-12-22', 75, [10, 10]], ['2026-12-25', 70, [10, 10], 2, 'upper'], ['2026-12-29', 75, [10, 11]], ['2027-01-05', 75, [11, 11]])).oordeel, 'reps', 'upper en pull niet door elkaar');
});

test('sets per spier: hulpspier telt half', () => {
  const D = '2026-12-27', l = Object.entries(PROGRAMMA).flatMap(([s, p]) => p.flatMap((x) => Array.from({ length: x.n }, () => ({ e: x.e, s, d: '2026-12-22', r: 10, kg: 10, rir: 2 }))));
  const t = R.setsPerSpier(l, (id) => OEFENING[id], D);
  assert.deepEqual([t.borst.n, t.zij.n, t.bovenrug.n, t.lats.n, t.buik.n], [13, 6, 11.5, 11, 0]);
  const x = R.setsPerSpier([set(D, 75, 10, 5), set(D, 75, 10, 2), set('2026-12-20', 75, 10), set(D, 40, 10, null, { w: 1 }), set(D, 75, 10, null)], (id) => OEFENING[id], D);
  assert.equal(x.lats.n, 2);
  assert.equal(x.biceps.n, 1);
});

test('gewicht: weekgemiddelde en tempo', () => {
  const w = R.weekGemiddelden({ '2026-12-21': { kg: 71 }, '2026-12-23': { kg: 72 }, '2026-12-28': { kg: 71.6 }, '2027-01-05': { kg: 71.8 }, '2027-01-06': { kg: null } });
  assert.deepEqual(w.map((x) => [x.ma, x.kg, x.n]), [['2026-12-21', 71.5, 2], ['2026-12-28', 71.6, 1], ['2027-01-04', 71.8, 1]]);
  assert.equal(R.tempo(w), 0.15);
  assert.equal(R.tempo(w.slice(1)), null);
});
