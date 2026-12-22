import test from 'node:test';
import assert from 'node:assert/strict';

const ls = new Map();
globalThis.localStorage = { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k) };
const O = await import('../js/opslag.js');
const G = await import('../js/sheet.js');

const oud = [
  { id: 'seed_chest_barbell_bench_press', date: '2026-11-10', day: 'Push', exerciseId: 'chest_barbell_bench_press', exercise: 'Barbell Bench Press', category: 'chest', weight: 100, reps: 5, setType: 'working', notes: 'Startgewicht', createdAt: '2026-11-10T08:00:00.000Z' },
  { id: 'set_1_abc', date: '2026-11-11', day: 'Legs (Quad)', exerciseId: 'legs_leg_press', exercise: 'Leg Press', category: 'legs', weight: 180, reps: 12, setType: 'working', notes: 'ging lekker', createdAt: '2026-11-11T18:00:00.000Z' },
  { id: 'set_2_abc', date: '2026-11-11', day: 'Legs (Quad)', exerciseId: 'legs_leg_press', exercise: 'Leg Press', category: 'legs', weight: 90, reps: 10, setType: 'warmup', notes: '', createdAt: '2026-11-11T17:50:00.000Z' },
  { id: 'kapot', date: '2026-13-40', exerciseId: 'x', weight: 1, reps: 1 },
];
const set = (id, x = {}) => ({ id, d: '2026-12-22', t: '2026-12-22T10:00:00Z', s: 'pull', e: 'back_lat_pulldown', kg: 75, r: 10, rir: 2, m: 1, ...x });

test('oude app: sets en gewicht komen mee, startgewichten niet, bron blijft staan', () => {
  ls.clear(); ls.set('ft_sets', JSON.stringify(oud)); ls.set('ft_bodyweight', JSON.stringify([{ date: '2026-11-12', kg: 71.4 }]));
  const s = O.laad();
  assert.deepEqual(s.sets.map((x) => [x.id, x.s, x.kg, x.r, x.rir, x.w || 0, x.n || '']), [['set_1_abc', 'legs', 180, 12, null, 0, 'ging lekker'], ['set_2_abc', 'legs', 90, 10, null, 1, '']]);
  assert.equal(s.gewicht['2026-11-12'].kg, 71.4);
  assert.equal(JSON.parse(ls.get('ft_sets')).length, 4);
  assert.equal(O.laad().sets.length, 2, 'tweede keer openen verdubbelt niks');
  s.sets.pop(); O.bewaar(s);
  assert.equal(O.laad().sets.length, 1, 'een gewiste oude set komt niet terug');
});

test('back-up heen en terug, ook van de oude app', () => {
  const s = O.leeg(); s.sets.push(set('a'), set('b', { w: 1, rir: null })); s.gewicht['2026-12-22'] = { kg: 71.6, m: 5 }; s.inst.back_lat_pulldown = { rust: 165, stand: 'Stoel 4', m: 3 };
  s.eigen.eigen_1 = { id: 'eigen_1', n: 'Ab <b>wheel</b>', m: 'buik', h: [], teken: 5, rust: 60, stap: 1, tag: 'Buik', lo: 8, hi: 15, m2: 1 };
  const t = O.uitBestand(O.naarBestand(s));
  for (const k of ['sets', 'gewicht', 'programma', 'week', 'inst', 'eigen', 'blok']) assert.deepEqual(t[k], s[k], k);
  const o = O.uitBestand(JSON.stringify({ app: O.APP, version: 1, sets: oud, bodyweight: [{ date: '2026-11-12', kg: 71.4 }] }));
  assert.equal(o.sets.length, 2);
  assert.throws(() => O.uitBestand('nee'), /geen back-up/);
  assert.throws(() => O.uitBestand('{"app":"iets"}'), /geen back-up/);
  assert.throws(() => O.uitBestand(JSON.stringify({ app: O.APP })), /beschadigd/);
});

test('rommel van buiten valt af', () => {
  const s = O.schoon({ sets: [set('ok'), set('ok'), set('<img>'), set('x', { kg: 'veel' }), set('y', { d: '<b>' }), set('z', { rir: 9 }), null], gewicht: { '2026-12-22': { kg: 9000 }, nee: { kg: 80 } }, week: ['push'], programma: { push: [{ e: 'a', n: 3, lo: 12, hi: 8 }] }, blok: { start: 'morgen' }, __proto__: { kwaad: 1 } });
  assert.deepEqual(s.sets.map((x) => [x.id, x.rir]), [['ok', 2], ['z', null]]);
  assert.deepEqual(s.gewicht, {}); assert.equal(s.week.length, 7); assert.deepEqual(s.programma.push, []); assert.equal(s.blok.start, '2026-12-21');
});

test('samenvoegen: nieuwste wint en verwijderd blijft weg', () => {
  const a = O.leeg(), b = O.leeg();
  a.sets = [set('1'), set('2', { kg: 80, m: 9 })]; a.weg = { 3: 10 };
  b.sets = [set('2', { kg: 70, m: 5 }), set('3', { m: 4 }), set('4')]; b.weg = { 1: 7 };
  a.gewicht = { '2026-12-22': { kg: 71, m: 1 } }; b.gewicht = { '2026-12-22': { kg: 72, m: 2 }, '2026-12-21': { kg: 70, m: 1 } };
  b.thema = 'licht'; b.ts = { thema: 3 }; a.week = ['pull', null, null, null, null, null, null]; a.ts = { week: 5 };
  const r = O.voegSamen(a, b), l = O.voegSamen(b, a);
  assert.deepEqual(r.staat.sets.map((s) => [s.id, s.kg]), [['2', 80], ['4', 75]]);
  assert.deepEqual(l.staat.sets.map((s) => s.id).sort(), ['2', '4']);
  assert.equal(r.staat.gewicht['2026-12-22'].kg, 72); assert.equal(r.staat.thema, 'licht'); assert.equal(l.staat.week[0], 'pull');
  assert.equal(O.voegSamen(r.staat, b).staat.sets.length, 2, 'twee keer is hetzelfde');
});

test('Google Sheet: schrijven, lezen op een nieuw toestel, en stoppen bij schade', async () => {
  const sheet = { tabs: { Sets: [['oud']] }, weg: false };
  globalThis.fetch = async (url, o = {}) => {
    const u = decodeURIComponent(url), b = o.body && JSON.parse(o.body), ok = (x) => ({ ok: true, status: 200, json: async () => x });
    assert.equal(o.headers.Authorization, 'Bearer tok');
    if (u.includes('drive/v3')) return ok({ files: [{ id: 'SID' }] });
    if (u.endsWith('fields=sheets.properties.title')) return ok({ sheets: Object.keys(sheet.tabs).map((title) => ({ properties: { title } })) });
    if (u.endsWith(':batchUpdate')) { b.requests.forEach((r) => { sheet.tabs[r.addSheet.properties.title] = []; }); return ok({}); }
    const tab = /values\/(\w+)!/.exec(u)[1];
    if (u.endsWith(':clear')) { sheet.tabs[tab] = []; return ok({}); }
    if (o.method === 'PUT' || u.includes(':append')) { sheet.tabs[tab] = b.values.concat(sheet.tabs[tab].slice(b.values.length)); return ok({}); }
    return ok(sheet.tabs[tab].length ? { values: [sheet.tabs[tab].map((r) => r[0])] } : {});
  };
  ls.set('ft_access_token', 'tok'); ls.set('ft_token_expires_at', String(Date.now() + 1e7)); ls.delete('ft_spreadsheet_id');
  const regels = (s) => [['kop'], ...s.sets.map((x) => [x.id])];
  const a = O.leeg(); for (let i = 0; i < 900; i++) a.sets.push(set('n' + i));
  await G.synchroniseer(a, regels);
  assert.ok(sheet.tabs.App.length > 3, 'in stukken geknipt'); assert.ok(sheet.tabs.App.every((r) => r[0].length <= 40000));
  assert.equal(sheet.tabs.Logboek.length, 901); assert.deepEqual(sheet.tabs.Sets, [['oud']], 'je oude tabblad blijft staan');
  const b = O.leeg(); b.sets.push(set('nieuw'));
  const r = await G.synchroniseer(b, regels);
  assert.equal(r.erbij, 900); assert.equal(r.staat.sets.length, 901); assert.equal(sheet.tabs.Logboek.length, 902);
  const voor = JSON.stringify(sheet.tabs.Logboek); sheet.tabs.App.splice(2);
  await assert.rejects(G.synchroniseer(b, regels), /beschadigd/); assert.equal(JSON.stringify(sheet.tabs.Logboek), voor);
});
