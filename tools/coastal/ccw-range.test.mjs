import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {searchRange, productUrl, priceText, STORE} from './ccw-range.mjs';

const range = JSON.parse(readFileSync(new URL('./ccw-range.json', import.meta.url), 'utf8'));

test('the snapshot holds the whole storefront, dated, with no prices or stock', () => {
  assert.equal(range.count, range.products.length);
  assert.ok(range.count > 1000, `${range.count} products`);
  assert.match(range.retrievedAt, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(range.fields, ['name', 'brand', 'family', 'handle']);
  for (const p of range.products) assert.equal(p.length, 4);
  assert.doesNotMatch(JSON.stringify(range), /price|available|\$\d/i);
  assert.ok(!('source' in range), 'the served snapshot does not say where it came from');
});

test('live prices read in Australian dollars, and a missing price never shows as $0', () => {
  assert.equal(priceText({cents: 743895, from: false, available: true}), '$7,438.95 · available');
  assert.equal(priceText({cents: 1000, from: true, available: false}), 'from $10.00 · not available online');
  assert.equal(priceText(null), "Price on CCW's site");
});

test('every link stays on the CCW store', () => {
  const families = new Set(range.families.map(([k]) => k));
  for (const [, , fam, handle] of range.products) {
    assert.ok(families.has(fam), fam);
    assert.ok(productUrl(handle).startsWith(STORE));
  }
  assert.throws(() => productUrl('https://evil.example/x'), /INVALID_HANDLE/);
  assert.throws(() => productUrl('../admin'), /INVALID_HANDLE/);
});

test('search matches every word across name and brand, within a family', () => {
  const lgr = searchRange(range, {query: 'LGR 7000'});
  assert.ok(lgr.items.some(p => p.url === STORE + 'dri-eaz-dehumidifier-lgr-7000xl-230volt'), 'finds the LGR 7000XLi');
  const meters = searchRange(range, {query: 'delmhorst', family: 'restoration'});
  assert.ok(meters.total > 0 && meters.items.every(p => p.family === 'restoration' && /delmhorst/i.test(p.name + p.brand)));
  assert.equal(searchRange(range, {query: 'zzqx-no-such-product'}).total, 0);
  assert.equal(searchRange(range, {}).total, range.count);
  assert.equal(searchRange(range, {limit: 5}).items.length, 5);
});
