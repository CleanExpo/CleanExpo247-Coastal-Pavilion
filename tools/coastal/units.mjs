// Display units. Calculations stay in SI; these convert for display only. Australian metric is the default.
// Exact factors: 1 ft = 0.3048 m; 1 lb = 7000 grains; 1 US pint = 0.473176473 L; 1 inHg (0 °C) = 3.386389 kPa; 1 lb = 0.45359237 kg.
// A missing reading (null) stays missing in every unit, so the page shows '-' rather than a converted zero.
const keep = f => v => v == null ? v : f(v);
const LB = 0.45359237, FT = 0.3048, CFM_M3H = FT ** 3 * 60, PINT_L = 0.473176473, INHG_KPA = 3.386389;

export const SYSTEMS = {
  metric: {
    label: 'Australian (metric)',
    temp: {unit: '°C', from: c => c, to: c => c, dp: 1},
    moisture: {unit: 'g/kg', from: gPerKg => gPerKg, dp: 2},
    depression: {unit: 'g/kg', from: gPerKg => gPerKg, dp: 2},
    pressure: {unit: 'kPa', from: kPa => kPa, dp: 3},
    water: {unit: 'L/day', from: l => l, dp: 1},
    airflow: {unit: 'm³/h', from: m3h => m3h, dp: 0},
    length: {unit: 'm', from: m => m, to: m => m, dp: 0},
    mass: {unit: 'kg', from: kg => kg, dp: 1},
  },
  imperial: {
    label: 'US (imperial)',
    temp: {unit: '°F', from: keep(c => c * 9 / 5 + 32), to: f => (f - 32) * 5 / 9, dp: 1},
    moisture: {unit: 'GPP', from: keep(gPerKg => gPerKg * 7), dp: 1}, // g/kg x 7000 grains/lb / 1000 g/kg
    depression: {unit: 'GPP', from: keep(gPerKg => gPerKg * 7), dp: 1},
    pressure: {unit: 'inHg', from: keep(kPa => kPa / INHG_KPA), dp: 2},
    water: {unit: 'pints/day', from: keep(l => l / PINT_L), dp: 1},
    airflow: {unit: 'CFM', from: keep(m3h => m3h / CFM_M3H), dp: 0},
    length: {unit: 'ft', from: keep(m => m / FT), to: ft => ft * FT, dp: 0},
    mass: {unit: 'lb', from: keep(kg => kg / LB), dp: 1},
  },
};

export const UNIT_KEY = 'tradehall-units-v1';
export function savedSystem(storage) {
  try {return storage?.getItem(UNIT_KEY) === 'imperial' ? 'imperial' : 'metric'} catch {return 'metric'}
}
export function saveSystem(storage, system) {
  try {storage?.setItem(UNIT_KEY, system)} catch {}
}
