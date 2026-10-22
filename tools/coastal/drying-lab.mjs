// Drying Lab: read a dehumidifier on site the way restorers do. Inlet (room) and outlet air readings give the
// moisture drop; with the published airflow that gives water removed per day, compared against the unit's rating.
import {airState, grainDepression} from './psychro.mjs';
import {SYSTEMS, savedSystem, saveSystem} from './units.mjs';

// Water removed (L/day) by airflow (m3/h of inlet air) dried from inlet to outlet: dry-air mass flow x humidity-ratio drop.
export function removalLitresPerDay(airflowM3h, inlet, outlet) {
  const dryAirKgPerDay = airflowM3h * 24 / inlet.specificVolume;
  return dryAirKgPerDay * (inlet.humRatio - outlet.humRatio); // 1 kg of water = 1 L
}

// Grain depression (GPP) the published airflow needs to deliver a rating at its test condition.
export function impliedDepression(unit, rating, elevationM = 0) {
  const inlet = airState(rating.tempC, rating.rh, {elevationM});
  const dryAirKgPerDay = unit.airflowM3h * 24 / inlet.specificVolume;
  return rating.litresPerDay / dryAirKgPerDay * 7000;
}

const fmt = (n, d = 1) => Number.isFinite(n) ? n.toLocaleString('en-AU', {minimumFractionDigits: d, maximumFractionDigits: d}) : '-';

// Render the lab into a container. specs: parsed equipment-specs.json; storage: where the unit choice is remembered.
export function renderLab(container, specs, storage = null) {
  const doc = container.ownerDocument, el = (tag, text, cls) => {const e = doc.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e};
  const units = specs.dehumidifiers;
  let system = savedSystem(storage), u = SYSTEMS[system];
  const show = (q, v) => `${fmt(u[q].from(v), u[q].dp)} ${u[q].unit}`;
  // Editable fields keep their value in SI (°C, %, m) in dataset.si; the box shows the chosen unit.
  const field = (key, qty, si, step) => {const wrap = el('label', null, 'lab-field'), name = el('span'), input = el('input'); input.type = 'number'; input.step = step; input.dataset.lab = key; input.dataset.si = si; wrap.append(name, input); return {wrap, name, input, qty}};
  container.append(el('p', 'Take readings at the room and at the dehumidifier outlet with a thermo-hygrometer. The lab works out the moisture in each, the moisture drop across the unit, and the water it is removing. The starting values are example readings: enter your own.', 'muted'));
  const toggle = el('div', null, 'lab-units'); toggle.setAttribute('role', 'group'); toggle.setAttribute('aria-label', 'Units');
  const buttons = Object.entries(SYSTEMS).map(([key, s]) => {const b = el('button', s.label); b.type = 'button'; b.dataset.units = key; b.onclick = () => setSystem(key); toggle.append(b); return b});
  const select = el('select'); select.setAttribute('aria-label', 'Dehumidifier');
  for (const x of units) select.append(Object.assign(el('option', x.name), {value: x.id}));
  const f = {
    roomT: field('room-temp', 'temp', 24, 0.1), roomRH: field('room-rh', null, 65, 1),
    outT: field('outlet-temp', 'temp', 33, 0.1), outRH: field('outlet-rh', null, 28, 1),
    elev: field('elevation', 'length', 0, 10),
  };
  const labels = {roomT: 'Room temperature', roomRH: 'Room relative humidity (%)', outT: 'Outlet temperature', outRH: 'Outlet relative humidity (%)', elev: 'Site elevation'};
  const grid = el('div', null, 'lab-grid'); grid.append(...Object.values(f).map(x => x.wrap));
  const out = el('table', null, 'lab-results'), note = el('p', null, 'muted'), source = el('p', null, 'muted');
  const movers = el('table', null, 'lab-results lab-movers');
  out.setAttribute('aria-live', 'polite');
  container.append(toggle, select, grid, out, note, source);
  if (specs.airMovers?.length) container.append(el('h3', 'Air movers on the CCW stand'), movers);
  const row = (k, ...cells) => {const tr = el('tr'); tr.append(el('th', k), ...cells.map(c => el('td', c))); return tr};
  const si = x => x.qty ? u[x.qty].to(+x.input.value) : +x.input.value;
  function paintFields() {
    for (const [k, x] of Object.entries(f)) {
      x.name.textContent = x.qty ? `${labels[k]} (${u[x.qty].unit})` : labels[k];
      const v = +x.input.dataset.si;
      x.input.value = x.qty ? +u[x.qty].from(v).toFixed(x.qty === 'temp' ? 1 : 0) : v;
    }
    for (const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.units === system));
    out.dataset.units = system;
    paintMovers();
  }
  // Published figures only: a missing airflow reads 'not published', never an estimate.
  function paintMovers() {
    movers.replaceChildren(row('', 'Airflow', 'Electrical', 'Mass'), ...(specs.airMovers || []).map(m => {
      const tr = row(m.name, m.airflowM3h == null ? 'not published' : show('airflow', m.airflowM3h), m.watts ? `${m.watts} W (${m.amps} A at ${m.volts} V)` : `${m.amps} A at ${m.volts} V`, show('mass', m.massKg));
      tr.dataset.mover = m.id; tr.title = `${m.note} Source: ${m.source.url} (retrieved ${m.source.retrievedAt}).`; return tr}));
  }
  function setSystem(key) {system = key; u = SYSTEMS[key]; saveSystem(storage, key); paintFields(); update()}
  function update() {
    const unit = units.find(x => x.id === select.value) || units[0], z = +f.elev.input.dataset.si || 0;
    let room, outlet;
    try {room = airState(+f.roomT.input.dataset.si, +f.roomRH.input.dataset.si / 100, {elevationM: z}); outlet = airState(+f.outT.input.dataset.si, +f.outRH.input.dataset.si / 100, {elevationM: z})}
    catch {note.textContent = 'Relative humidity must be between 1 and 100 %.'; return}
    const depression = grainDepression(room, outlet), dropGPerKg = depression / 7, litres = removalLitresPerDay(unit.airflowM3h, room, outlet), aham = unit.ratings[0];
    out.replaceChildren(
      row('', 'Room', 'Outlet'),
      row('Moisture', show('moisture', room.gPerKg), show('moisture', outlet.gPerKg)),
      row('Dew point', show('temp', room.dewPointC), show('temp', outlet.dewPointC)),
      row('Vapour pressure', show('pressure', room.vapourPressurePa / 1000), show('pressure', outlet.vapourPressurePa / 1000)),
      row('Moisture drop', show('depression', dropGPerKg), ''),
      row('Water removed', show('water', Math.max(litres, 0)), ''));
    out.dataset.depression = depression; out.dataset.litres = litres; // SI and GPP, whatever the display units
    const outside = room.tempC < unit.operatingRangeC[0] || room.tempC > unit.operatingRangeC[1];
    note.textContent = depression <= 0
      ? 'The outlet air is not drier than the room air, so this unit is not removing moisture at these readings.'
      : `At ${show('airflow', unit.airflowM3h)} this unit removes about ${show('water', litres)}. Rated: ${show('water', aham.litresPerDay)} at the US ${aham.label} test condition of ${show('temp', aham.tempC)} and ${Math.round(aham.rh * 100)} % RH, which needs a moisture drop of about ${show('depression', impliedDepression(unit, aham, z) / 7)}. ${unit.airflowNote}${outside ? ` Room temperature is outside the published operating range of ${show('temp', unit.operatingRangeC[0])} to ${show('temp', unit.operatingRangeC[1])}.` : ''}`;
    source.textContent = `Figures from ${unit.source.url} (retrieved ${unit.source.retrievedAt}). Psychrometrics: 2017 ASHRAE Handbook – Fundamentals. Calculated in SI units; the toggle changes display only.`;
  }
  select.addEventListener('input', update);
  for (const x of Object.values(f)) x.input.addEventListener('input', () => {x.input.dataset.si = si(x); update()});
  paintFields(); update();
  return {update, setSystem};
}
