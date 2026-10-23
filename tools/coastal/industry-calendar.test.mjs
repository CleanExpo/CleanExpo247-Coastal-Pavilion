import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {validateCalendar, liveCountries, upcoming, cities, dateRange, savedCountry, chooseCountry, renderCalendar, COUNTRY_KEY} from './industry-calendar.mjs';
import {UNIT_KEY} from './units.mjs';

const cal = JSON.parse(readFileSync(new URL('./industry-calendar.json', import.meta.url), 'utf8'));
const today = cal.checkedAt;
const store = () => {const m = new Map(); return {getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), m}};

test('the shipped calendar is valid, dated, carries no provenance and names no excluded business', () => {
  validateCalendar(cal);
  assert.ok(cal.events.length >= 20, `${cal.events.length} events`);
  const text = JSON.stringify(cal);
  assert.doesNotMatch(text, /coach ?8/i);
  assert.doesNotMatch(text, /"source"|aggregat|search result|clocate|10times/i);
  assert.ok(!('source' in cal));
  for (const t of cal.notYetAnnounced) assert.ok(!cal.events.some(e => e.country === t.country && e.title.startsWith(t.title)), `${t.title} is both dated and "not yet announced"`);
  for (const e of cal.events) assert.doesNotMatch(e.note,/\b[a-z0-9-]+\.(com|org|net|au|nz|uk)\b|page|listed|taken from|calendar|infer/i, e.title);
});

test('validation refuses an excluded business, a missing official link and backwards dates', () => {
  const base = {checkedAt: '2026-10-23', events: []};
  const ev = {title: 'X', type: 'training', industry: 'Restoration', start: '2026-11-02', end: '2026-11-03', city: 'Sydney', country: 'AU', url: 'https://example.org/x'};
  assert.doesNotThrow(() => validateCalendar({...base, events: [ev]}));
  assert.throws(() => validateCalendar({...base, events: [{...ev, title: 'WRT by Coach8'}]}), /EXCLUDED_BUSINESS/);
  assert.throws(() => validateCalendar({...base, events: [{...ev, url: 'https://www.coach8.com.au/class-list/'}]}), /EXCLUDED_BUSINESS/);
  assert.throws(() => validateCalendar({...base, events: [{...ev, url: ''}]}), /NO_OFFICIAL_URL/);
  assert.throws(() => validateCalendar({...base, events: [{...ev, end: '2026-11-01'}]}), /BAD_DATES/);
  assert.throws(() => validateCalendar({...base, events: [{...ev, country: 'XX'}]}), /UNKNOWN_COUNTRY/);
});

test('only countries with a confirmed upcoming event are offered, and past events drop off', () => {
  const live = liveCountries(cal, today);
  assert.ok(live.includes('AU') && live.includes('NZ'));
  for (const c of live) assert.ok(upcoming(cal, {country: c, today}).length > 0, c);
  const after = '2099-01-01';
  assert.deepEqual(liveCountries(cal, after), []);
  const au = upcoming(cal, {country: 'AU', today});
  assert.ok(au.every((e, i) => e.country === 'AU' && (!i || au[i - 1].start <= e.start)));
  const city = cities(cal, 'AU', today)[0];
  assert.ok(upcoming(cal, {country: 'AU', city, today}).every(e => e.city === city));
});

test('dates read the Australian way', () => {
  assert.equal(dateRange('2026-11-16', '2026-11-19'), '16–19 Nov 2026');
  assert.equal(dateRange('2026-11-30', '2026-12-02'), '30 Nov – 2 Dec 2026');
});

test('country choice is remembered, and sets units only for a first-time visitor', () => {
  const s = store();
  assert.equal(savedCountry(s, cal, today), 'AU');
  chooseCountry(s, 'US');
  assert.equal(s.getItem(COUNTRY_KEY), 'US');
  assert.equal(s.getItem(UNIT_KEY), 'imperial');
  const t = store(); t.setItem(UNIT_KEY, 'metric');
  chooseCountry(t, 'US');
  assert.equal(t.getItem(UNIT_KEY), 'metric');
  const u = store(); u.setItem(COUNTRY_KEY, 'ZZ');
  assert.equal(savedCountry(u, cal, today), 'AU');
});

test('with no upcoming event anywhere the panel shows an empty state instead of crashing', () => {
  const node = () => ({children: [], dataset: {}, textContent: '', value: '', append(...c) {this.children.push(...c)},
    replaceChildren(...c) {this.children = c}, setAttribute() {}, addEventListener() {}});
  const doc = {createElement: node, createTextNode: text => ({textContent: text})};
  const container = Object.assign(node(), {ownerDocument: doc});
  assert.doesNotThrow(() => renderCalendar(container, cal, store(), '2099-01-01'));
  assert.ok(container.children.some(c => /No upcoming events/.test(c.textContent)));
});
