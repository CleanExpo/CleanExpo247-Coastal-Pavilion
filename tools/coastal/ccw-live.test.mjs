import test from 'node:test';
import assert from 'node:assert/strict';
import {createCcwLive} from './ccw-live.mjs';

function store({currency = 'AUD', fail = false} = {}) {
  const calls = [];
  const pages = {1: [
    {handle: 'dri-eaz-dehumidifier-lgr-7000xl-230volt', variants: [{price: '7438.95', available: true}]},
    {handle: 'two-sizes', variants: [{price: '10.00', available: false}, {price: '25.50', available: true}]},
    {handle: 'sold-out', variants: [{price: '99.00', available: false}]},
    {handle: 'zero-price', variants: [{price: '0.00', available: true}]}]};
  const fetchImpl = async url => {
    calls.push(url);
    if (fail) return {ok: false, status: 503};
    const u = new URL(url);
    const body = u.pathname === '/meta.json' ? {currency} : {products: pages[u.searchParams.get('page')] || []};
    return {ok: true, json: async () => body};
  };
  return {fetchImpl, calls};
}

test('prices come through in cents with availability, only after AUD is confirmed', async () => {
  const s = store(), lookup = createCcwLive({fetchImpl: s.fetchImpl, origin: 'https://store.test'});
  const r = await lookup(['dri-eaz-dehumidifier-lgr-7000xl-230volt', 'two-sizes', 'sold-out', 'zero-price', 'not-listed']);
  assert.equal(r.ok, true); assert.equal(r.currency, 'AUD');
  assert.deepEqual(r.items['dri-eaz-dehumidifier-lgr-7000xl-230volt'], {cents: 743895, from: false, available: true});
  assert.deepEqual(r.items['two-sizes'], {cents: 1000, from: true, available: true});
  assert.equal(r.items['sold-out'].available, false);
  assert.equal(r.items['zero-price'], null, 'a $0 price is never shown');
  assert.equal(r.items['not-listed'], null);
});

test('a store not confirming AUD, or a store that is down, yields no prices at all', async () => {
  const usd = await createCcwLive({fetchImpl: store({currency: 'USD'}).fetchImpl, origin: 'https://store.test'})(['sold-out']);
  assert.deepEqual(usd, {ok: false, error: 'CURRENCY_UNVERIFIED'});
  const down = await createCcwLive({fetchImpl: store({fail: true}).fetchImpl, origin: 'https://store.test'})(['sold-out']);
  assert.deepEqual(down, {ok: false, error: 'UPSTREAM_UNAVAILABLE'});
});

test('the store is read once per cache window, and bad handles are refused without a request', async () => {
  let t = 0; const s = store(), lookup = createCcwLive({fetchImpl: s.fetchImpl, origin: 'https://store.test', now: () => t});
  await lookup(['sold-out']); await lookup(['two-sizes']);
  assert.equal(s.calls.length, 3, 'meta + page 1 + empty page 2, once');
  t += 11 * 60 * 1000; await lookup(['sold-out']);
  assert.equal(s.calls.length, 6, 'refreshed after ten minutes');
  assert.deepEqual(await lookup(['../admin']), {ok: false, error: 'INVALID_HANDLES'});
  assert.equal(s.calls.length, 6);
});
