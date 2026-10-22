// Live price and availability for the CCW range, read on the server and cached; the browser never contacts the store.
// A price is shown only when the store's own settings confirm Australian dollars; any failure shows no price, never a guess or $0.
const HANDLE = /^[a-z0-9][a-z0-9-]*$/;

export function createCcwLive({fetchImpl = fetch, origin = 'https://ccwonline.com.au', ttlMs = 10 * 60 * 1000, retryMs = 60 * 1000, maxPages = 12, now = () => Date.now()} = {}) {
  let cache = null, pending = null;
  async function getJson(path) {
    const r = await fetchImpl(origin + path, {headers: {accept: 'application/json'}, signal: AbortSignal.timeout(15000)});
    if (!r.ok) throw new Error('UPSTREAM_' + r.status);
    return r.json();
  }
  async function load() {
    const meta = await getJson('/meta.json');
    if (meta.currency !== 'AUD') return {ok: false, error: 'CURRENCY_UNVERIFIED', at: now()};
    const items = {};
    for (let page = 1; page <= maxPages; page++) {
      const {products} = await getJson(`/products.json?limit=250&page=${page}`);
      if (!products?.length) break;
      for (const p of products) {
        if (!HANDLE.test(p.handle)) continue;
        const cents = (p.variants || []).map(v => Math.round(Number(v.price) * 100)).filter(c => Number.isFinite(c) && c > 0);
        if (!cents.length) continue;
        const low = Math.min(...cents);
        items[p.handle] = {cents: low, from: Math.max(...cents) > low, available: p.variants.some(v => v.available === true)};
      }
    }
    return {ok: true, currency: 'AUD', checkedAt: new Date(now()).toISOString(), items, at: now()};
  }
  async function current() {
    if (cache && now() - cache.at < (cache.ok ? ttlMs : retryMs)) return cache;
    pending ??= load().catch(() => ({ok: false, error: 'UPSTREAM_UNAVAILABLE', at: now()})).finally(() => {pending = null});
    return cache = await pending;
  }
  return async function lookup(handles) {
    if (!Array.isArray(handles) || handles.length > 100 || !handles.every(h => HANDLE.test(h))) return {ok: false, error: 'INVALID_HANDLES'};
    const s = await current();
    if (!s.ok) return {ok: false, error: s.error};
    return {ok: true, currency: s.currency, checkedAt: s.checkedAt, items: Object.fromEntries(handles.map(h => [h, s.items[h] || null]))};
  };
}
