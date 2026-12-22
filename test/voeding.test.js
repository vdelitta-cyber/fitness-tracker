import test from 'node:test';
import assert from 'node:assert/strict';
import * as R from '../js/regels.js';
import * as V from '../js/schermen.js';
import * as O from '../js/opslag.js';

const NU = '2026-12-22';
const lees = (t) => R.leesVoeding(t, NU).dagen;

test('tekst van de Opdracht: maaltijden van een dag worden opgeteld', () => {
  assert.deepEqual(lees('energie 2026-12-22 512,5 kcal\neiwit 2026-12-22 41,2 g\nenergie 2026-12-22 700 kcal\neiwit 2026-12-22 30,1 g\nenergie 2026-12-21 2845 kcal'),
    { '2026-12-22': { kcal: 1213, eiwit: 71 }, '2026-12-21': { kcal: 2845, eiwit: null } });
});

test('komma of punt, kJ en andere datums', () => {
  assert.equal(lees('energie 2026-12-22 2.845 kcal')[NU].kcal, 2845);
  assert.equal(lees('energie 2026-12-22 2,845.5 kcal')[NU].kcal, 2846);
  assert.deepEqual(lees('energie 2026-12-22 1,234 kcal\neiwit 2026-12-22 31.5 g')[NU], { kcal: 1234, eiwit: 32 });
  assert.deepEqual(lees('energie 2026-12-22 512.345678 kcal\neiwit 2026-12-22 2.845 g')[NU], { kcal: 512, eiwit: 3 });
  assert.equal(lees('energie 2026-12-22 0,125 kcal\nenergie 2026-12-22 100 kcal')[NU].kcal, 100);
  assert.equal(lees('energie 2026-12-22 4184 kJ')[NU].kcal, 1000);
  for (const d of ['22-12-2026', '22 dec 2026 om 12:30', '22 december 2026', '2026-12-22T12:30:00+01:00']) assert.equal(lees('energie ' + d + ' 512 kcal')[NU].kcal, 512, d);
});

test('alleen de laatste 7 dagen, en rommel valt af', () => {
  assert.deepEqual(Object.keys(lees('energie 2026-12-15 100 kcal\nenergie 2026-12-16 200 kcal\nenergie 2026-12-23 300 kcal')), ['2026-12-16']);
  assert.deepEqual(R.leesVoeding('hoi\nhttps://example.com\nenergie morgen 12\nenergie 2026-13-40 12 kcal', NU), { dagen: {}, regels: 0 });
  assert.deepEqual(lees('energie 2026-12-22 99999 kcal'), {});
});

test('plakken: nog een keer verdubbelt niks, en zelf ingevuld blijft staan', () => {
  const dagen = { '2026-12-22': { kcal: 1200, eiwit: null }, '2026-12-21': { kcal: 2800, eiwit: 160 }, '2026-12-20': { kcal: 5, eiwit: 5 } };
  const v = { '2026-12-22': { kcal: 900, eiwit: 60, m: 1 }, '2026-12-20': { kcal: 2700, eiwit: 150, m: 1, zelf: 1 } };
  const r = R.plakVoeding(v, dagen, 9), n = R.plakVoeding(r.voeding, dagen, 9);
  assert.deepEqual([r.bij, r.zelf], [2, 1]); assert.deepEqual(n.voeding, r.voeding);
  assert.deepEqual(r.voeding['2026-12-22'], { kcal: 1200, eiwit: 60, m: 9 }); assert.equal(r.voeding['2026-12-20'].kcal, 2700);
  assert.equal(v['2026-12-22'].kcal, 900, 'het origineel blijft heel, dat is nodig voor Draai terug');
});

test('gemiddelde telt vandaag en lege dagen niet mee', () => {
  const g = R.gemiddeldEten({ '2026-12-22': { kcal: 300, eiwit: 10 }, '2026-12-21': { kcal: 3000, eiwit: null }, '2026-12-15': { kcal: 2000, eiwit: 150 }, '2026-12-14': { kcal: 1, eiwit: 1 }, '2026-12-20': { kcal: null, eiwit: null } }, NU);
  assert.deepEqual(g, { kcal: { gem: 2500, n: 2 }, eiwit: { gem: 150, n: 1 } });
});

test('opslag: back-up, samenvoegen en rommel', () => {
  const a = O.leeg(), b = O.leeg();
  a.voeding[NU] = { kcal: 2900, eiwit: 160, m: 5, zelf: 1 };
  b.voeding = { [NU]: { kcal: 100, eiwit: 1, m: 2 }, '2026-12-21': { kcal: 2700, eiwit: null, m: 1 } };
  assert.deepEqual(O.uitBestand(O.naarBestand(a)).voeding, a.voeding);
  assert.deepEqual(O.voegSamen(a, b).staat.voeding, { [NU]: a.voeding[NU], '2026-12-21': b.voeding['2026-12-21'] });
  assert.deepEqual(O.schoon({ voeding: { nee: { kcal: 1 }, [NU]: { kcal: 'veel', eiwit: 9e9 } } }).voeding, { [NU]: { kcal: null, eiwit: null, m: 0 } });
  assert.deepEqual(O.schoon({ sets: [] }).voeding, {}, 'logs van voor deze versie');
});

test('kaart: doel hangt af van trainingsdag of rustdag', () => {
  const S = O.leeg(), nu = R.vandaag(), U = { tab: 'vandaag', datum: nu, seg: {} };
  S.dag[nu] = 'push'; assert.ok(V.vandaagS(S, U, {}).includes('2.980 kcal'));
  S.dag[nu] = null; assert.ok(V.vandaagS(S, U, {}).includes('2.700 kcal'));
  S.voeding[nu] = { kcal: 2900, eiwit: null, m: 1 };
  const html = V.vandaagS(S, U, {});
  assert.ok(html.includes('200 kcal boven je doel')); assert.ok(html.includes('niet ingevuld')); assert.ok(!/undefined|NaN|null/.test(html));
});
