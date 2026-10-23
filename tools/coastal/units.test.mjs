import test from 'node:test';
import assert from 'node:assert/strict';
import {SYSTEMS, savedSystem, saveSystem} from './units.mjs';

const {metric, imperial} = SYSTEMS;
const near = (a, b, tol, what) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} vs ${b}`);

test('metric is the identity: calculations are already SI', () => {
  for (const q of Object.values(metric).filter(v => v.from)) assert.equal(q.from(12.5), 12.5);
});

test('imperial factors match published definitions', () => {
  near(imperial.temp.from(26.7), 80.06, 1e-9, '26.7 °C in °F'); // AHAM test condition, 80 °F
  near(imperial.temp.to(90), 32.222, 1e-3, '90 °F in °C');
  near(imperial.moisture.from(10), 70, 1e-12, '10 g/kg in GPP');
  near(imperial.airflow.from(1600 * 1.69901079552), 1600, 1e-6, '1600 CFM round trip');
  near(imperial.water.from(58), 122.58, 0.01, '58 L/day in US pints');
  near(imperial.pressure.from(101.325), 29.921, 1e-3, 'standard atmosphere in inHg');
  near(imperial.length.from(1000), 3280.84, 0.01, '1000 m in ft');
  near(imperial.mass.from(15.4), 33.95, 0.01, '15.4 kg in lb'); // listing: 15.4 kg (34 lb)
});

test('to() inverts from() for the editable quantities', () => {
  for (const q of [imperial.temp, imperial.length]) near(q.to(q.from(23.4)), 23.4, 1e-9, q.unit);
});

test('the saved choice defaults to metric and survives a broken store', () => {
  const store = new Map(), storage = {getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v)};
  assert.equal(savedSystem(storage), 'metric');
  saveSystem(storage, 'imperial');
  assert.equal(savedSystem(storage), 'imperial');
  const broken = {getItem() {throw new Error('blocked')}, setItem() {throw new Error('blocked')}};
  assert.equal(savedSystem(broken), 'metric');
  assert.doesNotThrow(() => saveSystem(broken, 'imperial'));
});

test('a missing reading stays missing in every unit, so the page shows - rather than a converted zero', () => {
  for (const sys of [metric, imperial]) for (const [q, d] of Object.entries(sys)) if (d.from) assert.equal(d.from(null), null, q);
});
