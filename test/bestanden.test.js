import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { OEFENING } from '../js/gegevens.js';

test('alle bestanden van de app staan in de offline lijst, en de versies zijn gelijk', () => {
  const sw = fs.readFileSync('sw.js', 'utf8'), l = [...sw.match(/BESTANDEN = \[(.*?)\]/s)[1].matchAll(/'([^']+)'/g)].map((x) => x[1]);
  for (const f of l) if (f !== './') assert.ok(fs.existsSync(f), f + ' bestaat niet');
  for (const d of ['js', 'css']) for (const f of fs.readdirSync(d)) assert.ok(l.includes(d + '/' + f), f + ' mist in sw.js');
  assert.equal(sw.match(/VERSIE = 'v([^']+)'/)[1], fs.readFileSync('js/app.js', 'utf8').match(/VERSIE = '([^']+)'/)[1]);
});

test('elke oefening heeft een 3D beeld, en er staan geen losse beelden', () => {
  assert.deepEqual(fs.readdirSync('beeld').sort(), Object.keys(OEFENING).map((id) => id + '.webp').sort());
  for (const f of fs.readdirSync('beeld')) {
    const b = fs.readFileSync('beeld/' + f);
    assert.equal(b.toString('latin1', 0, 4) + b.toString('latin1', 8, 12), 'RIFFWEBP', f);
    assert.ok(b.length > 3000 && b.length < 60000, f + ' is ' + b.length + ' bytes');
  }
});
