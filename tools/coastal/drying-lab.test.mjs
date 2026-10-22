import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {airState} from './psychro.mjs';
import {removalLitresPerDay, impliedDepression} from './drying-lab.mjs';

const specs = JSON.parse(readFileSync(new URL('./equipment-specs.json', import.meta.url), 'utf8'));
const lgr = specs.dehumidifiers.find(u => u.id === 'ccw-lgr-7000xli');

test('every equipment record names a source page and retrieval date', () => {
  for (const u of specs.dehumidifiers) {
    assert.match(u.source.url, /^https:\/\//);
    assert.match(u.source.retrievedAt, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(u.airflowM3h > 0 && u.ratings.length > 0);
  }
});

test('removal = dry-air mass flow x humidity-ratio drop (hand calculation)', () => {
  const inlet = airState(24, 0.65), outlet = airState(33, 0.28);
  const expected = 513 * 24 / inlet.specificVolume * (inlet.humRatio - outlet.humRatio);
  assert.ok(Math.abs(removalLitresPerDay(513, inlet, outlet) - expected) < 1e-9);
  assert.ok(expected > 40 && expected < 60, `example readings give ${expected.toFixed(1)} L/day`);
});

test('the LGR 7000XLi rating needs about 28.5 GPP of depression at the AHAM condition', () => {
  const d = impliedDepression(lgr, lgr.ratings[0]);
  assert.ok(Math.abs(d - 28.5) < 0.5, `implied depression ${d.toFixed(2)} GPP`);
});

test('round trip: outlet air dried by the implied depression reproduces the rating', () => {
  const r = lgr.ratings[0], inlet = airState(r.tempC, r.rh), dW = impliedDepression(lgr, r) / 7000;
  const outlet = {...inlet, humRatio: inlet.humRatio - dW};
  assert.ok(Math.abs(removalLitresPerDay(lgr.airflowM3h, inlet, outlet) - r.litresPerDay) < 1e-9);
});

test('no depression means no removal', () => {
  const room = airState(24, 0.65);
  assert.equal(removalLitresPerDay(513, room, room), 0);
});
