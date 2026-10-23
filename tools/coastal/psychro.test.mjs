import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {airState, satVapourPressure, standardPressure, dewPoint, grainDepression, vapourPressureDifferential} from './psychro.mjs';

// Reference values: 2017 ASHRAE Handbook - Fundamentals, ch. 1, as used by PsychroLib 2.5.0's own SI test suite.
// Cross-check: PsychroLib 2.5.0 (ASHRAE's reference implementation), vendored unchanged as vendor/psychrolib.cjs.
const relDiff = (actual, expected) => Math.abs(actual - expected) / Math.abs(expected);
const psy = createRequire(import.meta.url)('./vendor/psychrolib.cjs');
psy.SetUnitSystem(psy.SI);

test('vendored PsychroLib is upstream 2.5.0, byte for byte, with its MIT licence', () => {
  const src = readFileSync(new URL('./vendor/psychrolib.cjs', import.meta.url));
  assert.equal(createHash('sha256').update(src).digest('hex'), 'c1622038dfd28fbbf5ad1a197fc30eac43f6bf94f4f85e946913a0ad239f7b59');
  assert.match(readFileSync(new URL('./vendor/PSYCHROLIB-LICENSE.txt', import.meta.url), 'utf8'), /^The MIT License/);
});

test('saturation vapour pressure within 300 ppm of ASHRAE Table 3', () => {
  for (const [t, pa] of [[-20, 103.24], [-5, 401.74], [5, 872.6], [25, 3169.7], [50, 12351.3], [100, 101418.0]])
    assert.ok(relDiff(satVapourPressure(t), pa) < 3e-4, `${t} C`);
});

test('standard atmosphere pressure matches ASHRAE Table 1 within 1 Pa', () => {
  for (const [z, pa] of [[-500, 107478], [0, 101325], [500, 95461], [1000, 89875], [4000, 61640]])
    assert.ok(Math.abs(standardPressure(z) - pa) <= 1, `${z} m`);
});

test('ASHRAE Example 1 (40 C dry bulb, 20 C wet bulb): humidity ratio, enthalpy, volume', () => {
  const [, , rh] = psy.CalcPsychrometricsFromTWetBulb(40, 20, 101325);
  const s = airState(40, rh);
  assert.ok(Math.abs(s.humRatio - 0.0065) <= 1e-4);
  assert.ok(Math.abs(s.enthalpyKJPerKg - 56.7) <= 0.1);
  assert.ok(relDiff(s.specificVolume, 0.896) < 0.01);
});

test('matches PsychroLib across -10..60 C, 5-100 % RH and 0-2000 m', () => {
  let worst = 0;
  for (let t = -10; t <= 60; t += 5) for (let rh = 0.05; rh <= 1.0001; rh += 0.05) for (const z of [0, 600, 2000]) {
    const r = Math.min(rh, 1), p = psy.GetStandardAtmPressure(z), s = airState(t, r, {elevationM: z});
    const checks = [[s.pressurePa, p], [s.satVapourPressurePa, psy.GetSatVapPres(t)], [s.humRatio, psy.GetHumRatioFromRelHum(t, r, p)],
      [s.enthalpyKJPerKg * 1000, psy.GetMoistAirEnthalpy(t, s.humRatio)], [s.specificVolume, psy.GetMoistAirVolume(t, s.humRatio, p)]];
    for (const [a, b] of checks) worst = Math.max(worst, relDiff(a, b));
    assert.ok(Math.abs(s.dewPointC - psy.GetTDewPointFromRelHum(t, r)) < 0.002, `dew point ${t} C ${r}`);
  }
  assert.ok(worst < 1e-6, `worst relative difference ${worst}`);
});

test('restoration quantities: saturated dew point equals dry bulb; grain depression and VPD signs; input guard', () => {
  assert.ok(Math.abs(airState(25, 1).dewPointC - 25) < 1e-4);
  assert.ok(Math.abs(dewPoint(satVapourPressure(-12)) + 12) < 1e-4);
  const room = airState(27, 0.6), outlet = airState(32, 0.25);
  assert.ok(grainDepression(room, outlet) > 0);
  assert.ok(vapourPressureDifferential(airState(30, 0.95), room) > 0);
  assert.equal(airState(20, 0).dewPointC, null);
  assert.throws(() => airState(20, 1.2), RangeError);
});
