// Industry calendar: trade shows, conferences and training for cleaning and the trades around it, by country and city.
// Every event was confirmed dated before listing; dates not yet published are listed as "not yet announced", never guessed.
// Served data carries no provenance; that stays in internal docs.
import {saveSystem, UNIT_KEY} from './units.mjs';

export const COUNTRY_KEY = 'tradehall-country-v1';
export const COUNTRIES = {AU: {name: 'Australia', units: 'metric'}, NZ: {name: 'New Zealand', units: 'metric'}, US: {name: 'United States', units: 'imperial'},
  GB: {name: 'United Kingdom', units: 'metric'}, CA: {name: 'Canada', units: 'metric'}, DE: {name: 'Germany', units: 'metric'}, NL: {name: 'Netherlands', units: 'metric'},
  AE: {name: 'United Arab Emirates', units: 'metric'}, CN: {name: 'China', units: 'metric'}, FR: {name: 'France', units: 'metric'}, IT: {name: 'Italy', units: 'metric'},
  SG: {name: 'Singapore', units: 'metric'}};
// Owner instruction: this business is never listed, linked or named in any product.
const EXCLUDED = /coach ?8/i;
const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function validateCalendar(cal) {
  if (!ISO.test(cal.checkedAt)) throw new Error('CALENDAR_UNDATED');
  for (const e of cal.events) {
    if (EXCLUDED.test(JSON.stringify(e))) throw new Error('EXCLUDED_BUSINESS');
    if (!COUNTRIES[e.country]) throw new Error('UNKNOWN_COUNTRY ' + e.country);
    if (!ISO.test(e.start) || (e.end && (!ISO.test(e.end) || e.end < e.start))) throw new Error('BAD_DATES ' + e.title);
    if (!/^https:\/\/[^/]+\.[^/]+/.test(e.url)) throw new Error('NO_OFFICIAL_URL ' + e.title);
    if (!['trade-show', 'conference', 'training'].includes(e.type) || !e.title || !e.industry) throw new Error('INCOMPLETE ' + e.title);
  }
  for (const t of [...(cal.notYetAnnounced || []), ...(cal.taxGuides || [])]) {
    if (EXCLUDED.test(JSON.stringify(t))) throw new Error('EXCLUDED_BUSINESS');
    if (!/^https:\/\//.test(t.url)) throw new Error('NO_OFFICIAL_URL ' + t.title);
  }
  return cal;
}

// Countries offered in the chooser: only those with at least one confirmed upcoming event, so no country is an empty page dressed as live.
export function liveCountries(cal, today) {
  const have = new Set(cal.events.filter(e => (e.end || e.start) >= today).map(e => e.country));
  return Object.keys(COUNTRIES).filter(c => have.has(c));
}

export function upcoming(cal, {country, city = '', industry = '', today}) {
  return cal.events.filter(e => e.country === country && (e.end || e.start) >= today && (!city || e.city === city) && (!industry || e.industry === industry))
    .sort((a, b) => a.start.localeCompare(b.start) || a.title.localeCompare(b.title));
}

export function cities(cal, country, today) {
  return [...new Set(upcoming(cal, {country, today}).map(e => e.city).filter(Boolean))].sort();
}
export function industries(cal, country, today) {
  return [...new Set(upcoming(cal, {country, today}).map(e => e.industry))].sort();
}

export function dateRange(start, end) {
  const f = (s, o) => new Date(s + 'T00:00:00').toLocaleDateString('en-AU', o);
  if (!end || end === start) return f(start, {weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'});
  return start.slice(0, 7) === end.slice(0, 7) ? `${f(start, {day: 'numeric'})}–${f(end, {day: 'numeric', month: 'short', year: 'numeric'})}`
    : `${f(start, {day: 'numeric', month: 'short'})} – ${f(end, {day: 'numeric', month: 'short', year: 'numeric'})}`;
}

export function savedCountry(storage, cal, today) {
  const live = liveCountries(cal, today);
  let c = null; try {c = storage?.getItem(COUNTRY_KEY)} catch {}
  return live.includes(c) ? c : (live.includes('AU') ? 'AU' : live[0]);
}

export function chooseCountry(storage, country) {
  try {storage?.setItem(COUNTRY_KEY, country)} catch {}
  // A visitor's own unit choice wins; a first-time visitor gets their country's usual units.
  let chosen = null; try {chosen = storage?.getItem(UNIT_KEY)} catch {}
  if (chosen == null) saveSystem(storage, COUNTRIES[country].units);
}

export function renderCalendar(container, cal, storage, today) {
  validateCalendar(cal);
  const doc = container.ownerDocument, el = (tag, text, cls) => {const e = doc.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e};
  const checked = new Date(cal.checkedAt + 'T00:00:00').toLocaleDateString('en-AU', {day: 'numeric', month: 'long', year: 'numeric'});
  container.append(el('p', `Trade shows, conferences and training for cleaning and the trades around it. Dates checked ${checked}; confirm on the official page before you book.`, 'muted'));
  if (!liveCountries(cal, today).length) {
    container.append(el('p', 'No upcoming events are listed right now.', 'status'));
    return {update() {}};
  }
  const row = el('div', null, 'search-row'), country = el('select'), city = el('select'), industry = el('select');
  country.setAttribute('aria-label', 'Choose your country'); city.setAttribute('aria-label', 'City'); industry.setAttribute('aria-label', 'Industry');
  country.append(...liveCountries(cal, today).map(c => Object.assign(el('option', COUNTRIES[c].name), {value: c})));
  country.value = savedCountry(storage, cal, today);
  row.append(country, city, industry);
  const status = el('p', null, 'status'), list = el('ul', null, 'cal-list'), later = el('div', null, 'cal-later'), tax = el('p', null, 'cal-tax muted');
  status.setAttribute('aria-live', 'polite');
  container.append(row, status, list, later, tax);
  function fill(select, values, all) {
    const keep = select.value;
    select.replaceChildren(Object.assign(el('option', all), {value: ''}), ...values.map(v => Object.assign(el('option', v), {value: v})));
    select.value = values.includes(keep) ? keep : '';
  }
  function update() {
    const c = country.value;
    fill(city, cities(cal, c, today), 'All cities'); fill(industry, industries(cal, c, today), 'All industries');
    const items = upcoming(cal, {country: c, city: city.value, industry: industry.value, today});
    list.replaceChildren(...items.map(e => {
      const li = el('li'), a = el('a', e.title);
      a.href = e.url; a.target = '_blank'; a.rel = 'noopener';
      li.dataset.country = e.country; li.dataset.type = e.type;
      li.append(el('span', dateRange(e.start, e.end), 'cal-date'), a,
        el('span', [e.industry, e.type.replace('-', ' '), [e.city, e.venue].filter(Boolean).join(', ') || 'Location not stated'].join(' · '), 'muted'));
      if (e.note) li.append(el('span', e.note, 'muted cal-note'));
      return li;
    }));
    status.textContent = items.length ? `${items.length} upcoming in ${COUNTRIES[c].name}.` : `No confirmed events match in ${COUNTRIES[c].name}. Try All cities or All industries.`;
    status.dataset.count = items.length;
    const tba = (cal.notYetAnnounced || []).filter(t => t.country === c);
    later.replaceChildren(...(tba.length ? [el('h3', 'Dates not yet announced'), ...tba.map(t => {
      const p = el('p', null, 'muted'), a = el('a', t.title); a.href = t.url; a.target = '_blank'; a.rel = 'noopener';
      p.append(a, doc.createTextNode(' · ' + t.seen)); return p;
    })] : []));
    const guides = (cal.taxGuides || []).filter(t => t.country === c);
    tax.replaceChildren(...(guides.length ? [doc.createTextNode('Travelling for work? What you can claim depends on your own circumstances; ask your tax adviser. Official guidance: '),
      ...guides.flatMap((t, i) => {const a = el('a', t.title); a.href = t.url; a.target = '_blank'; a.rel = 'noopener'; return i ? [doc.createTextNode(' · '), a] : [a]})] : []));
  }
  country.addEventListener('input', () => {chooseCountry(storage, country.value); city.value = ''; industry.value = ''; update()});
  city.addEventListener('input', update); industry.addEventListener('input', update);
  update();
  return {update};
}
