import test from 'node:test';
import assert from 'node:assert/strict';
import * as V from '../js/schermen.js';
import { leeg } from '../js/opslag.js';
import * as R from '../js/regels.js';

test('instellingen veranderen de spier van een oefening niet', () => {
  const S = leeg();
  S.inst.back_chest_supported_row = { rust: 165, m: 1766400000000 };
  const o = V.oef(S, 'back_chest_supported_row');
  assert.equal(o.m, 'bovenrug'); assert.equal(o.rust, 165); assert.equal(o.tag, 'Bovenrug');
});

test('tekst van jou komt nooit als code in het scherm', () => {
  const S = leeg(), kwaad = '<img src=x onerror=alert(1)>"\'';
  S.eigen.eigen_1 = { id: 'eigen_1', n: kwaad, m: 'buik', h: [], teken: 5, rust: 75, stap: 1, tag: 'Buik', lo: 8, hi: 12, m2: 1 };
  S.inst.eigen_1 = { stand: kwaad, notitie: kwaad, m: 1 };
  S.extra['2026-12-22'] = ['eigen_1'];
  S.sets.push({ id: 'a', d: '2026-12-22', t: '2026-12-22T10:00:00Z', s: 'pull', e: 'eigen_1', kg: 5, r: 10, rir: 2, m: 1, n: kwaad });
  S.programma.push.push({ e: 'eigen_1', n: 3, lo: 8, hi: 12 });
  const U = { tab: 'training', datum: '2026-12-22', ex: 'eigen_1', zet: 'a', seg: { lichaam: 'Spieren', progressie: 'Oefening' }, spier: 'buik', kaart: 'gedaan', split: 'push', pOpen: 'eigen_1', doel: 'programma', zoekt: kwaad, nieuw: { n: kwaad, m: 'buik', lo: 8, hi: 12, stap: 1 }, dagOpen: '2026-12-22' };
  const alles = () => [V.vandaagS, V.trainingS, V.oefeningS, V.zetS, V.instelS, V.zoekS, V.nieuwS, V.klaarS, V.lichaamS, V.progressieS, V.programmaS, V.basisS].map((f) => f(S, U, {})).join('');
  let html = alles();
  for (const p of ['Records', 'Historie']) { U.seg.progressie = p; html += V.progressieS(S, U, {}); }
  assert.ok(html.includes('&#60;img')); assert.ok(!html.includes('<img src=x')); assert.ok(!/undefined|NaN|\[object/.test(html));
});

test('bij elke andere dag dan vandaag staat de knop Naar vandaag in beeld', () => {
  const nu = R.vandaag(), ma = R.maandag(nu), S = leeg();
  for (let i = 0; i < 7; i++) {
    const d = R.plusDagen(ma, i), U = { tab: 'vandaag', scherm: '', datum: d <= nu ? d : nu, kies: d, seg: {} };
    const html = V.vandaagS(S, U, {}), n = html.split('data-a="vandaag"').length - 1;
    assert.equal(n, d === nu ? 0 : 1, d);
    if (d !== nu) assert.ok(html.includes((d < nu ? 'Je logt voor ' : 'Je bekijkt ') + V.lang(d).toLowerCase()), d);
    assert.ok(html.indexOf('data-a="vandaag"') < 0 || html.indexOf('data-a="vandaag"') > html.indexOf('class="week"'), 'onder de dagen, zodat die niet verspringen');
  }
});
