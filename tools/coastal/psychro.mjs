// Psychrometrics for the Hall, in the units restorers use: g/kg, grains per pound (GPP), dew point, vapour pressure.
// Equations: 2017 ASHRAE Handbook - Fundamentals, ch. 1 (equation numbers in comments). SI: deg C, Pa, kg/kg.
// psychro.test.mjs checks them against the ASHRAE tables and against PsychroLib 2.5.0, ASHRAE's reference implementation.

export const GRAINS_PER_POUND = 7000; // humidity ratio (mass/mass) x 7000 = grains per pound of dry air
const K = 273.15, MW_RATIO = 0.621945; // ratio of molecular masses of water vapour and dry air (eq. 22)

// Standard atmosphere pressure at an elevation in metres (eq. 3).
export const standardPressure = z => 101325 * Math.pow(1 - 2.25577e-5 * z, 5.2559);

// Saturation vapour pressure (Pa): Hyland-Wexler over ice below 0.01 C (eq. 5) and over water above (eq. 6).
export function satVapourPressure(t) {
  const T = t + K;
  const ln = t <= 0.01
    ? -5.6745359e3 / T + 6.3925247 - 9.677843e-3 * T + 6.2215701e-7 * T ** 2 + 2.0747825e-9 * T ** 3 - 9.484024e-13 * T ** 4 + 4.1635019 * Math.log(T)
    : -5.8002206e3 / T + 1.3914993 - 4.8640239e-2 * T + 4.1764768e-5 * T ** 2 - 1.4452093e-8 * T ** 3 + 6.5459673 * Math.log(T);
  return Math.exp(ln);
}

// Dew point (deg C) for a vapour pressure: invert eqs. 5-6 by Newton's method (converges in a few steps, 1e-6 C).
export function dewPoint(pw) {
  let t = 243.04 * Math.log(pw / 610.94) / (17.625 - Math.log(pw / 610.94)); // Magnus start, then refine on Hyland-Wexler
  for (let i = 0; i < 50; i++) {
    const f = satVapourPressure(t) - pw, slope = (satVapourPressure(t + 1e-4) - satVapourPressure(t - 1e-4)) / 2e-4, step = f / slope;
    t -= step;
    if (Math.abs(step) < 1e-6) break;
  }
  return t;
}

// Air state from dry-bulb temperature (deg C) and relative humidity (0-1), at a site elevation (m) or an explicit pressure (Pa).
export function airState(tempC, rh, {elevationM = 0, pressurePa} = {}) {
  if (!(rh >= 0 && rh <= 1)) throw new RangeError('relative humidity must be 0-1');
  const p = pressurePa ?? standardPressure(elevationM), pws = satVapourPressure(tempC), pw = rh * pws; // eq. 12
  const humRatio = MW_RATIO * pw / (p - pw); // eq. 20
  return {
    tempC, rh, pressurePa: p, humRatio,
    gPerKg: humRatio * 1000,
    gpp: humRatio * GRAINS_PER_POUND,
    dewPointC: rh > 0 ? dewPoint(pw) : null,
    vapourPressurePa: pw,
    satVapourPressurePa: pws,
    enthalpyKJPerKg: 1.006 * tempC + humRatio * (2501 + 1.86 * tempC), // eq. 32
    specificVolume: 287.042 * (tempC + K) * (1 + 1.607858 * humRatio) / p, // eq. 26, m3/kg dry air
  };
}

// Grain depression: moisture a dehumidifier removes from each pound of air passing through it.
export const grainDepression = (inlet, outlet) => inlet.gpp - outlet.gpp;

// Vapour pressure differential (Pa): the drying force from a wet surface (warmer, wetter air at the surface) to room air.
export const vapourPressureDifferential = (surface, room) => surface.vapourPressurePa - room.vapourPressurePa;
