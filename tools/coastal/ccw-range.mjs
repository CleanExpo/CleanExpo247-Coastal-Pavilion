// Full CCW range: a read-only directory of every product in the CCW storefront snapshot, linking to CCW's own pages.
// Names, brands and families only. No prices, stock or basket: the bounded purchase tools in tools/purchases own those.
export const STORE = 'https://ccwonline.com.au/products/';
const HANDLE = /^[a-z0-9][a-z0-9-]*$/;

export function productUrl(handle) {
  if (!HANDLE.test(handle)) throw new Error('INVALID_HANDLE');
  return STORE + handle;
}

// Search by words in the name or brand, optionally inside one family. Every word must match.
export function searchRange(range, {query = '', family = '', limit = 60} = {}) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const hits = range.products.filter(([name, brand, fam]) =>
    (!family || fam === family) && words.every(w => (name + ' ' + brand).toLowerCase().includes(w)));
  return {total: hits.length, items: hits.slice(0, limit).map(([name, brand, fam, handle]) => ({name, brand, family: fam, url: productUrl(handle)}))};
}

export function renderRange(container, range) {
  const doc = container.ownerDocument, el = (tag, text, cls) => {const e = doc.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e};
  const date = new Date(range.retrievedAt + 'T00:00:00').toLocaleDateString('en-AU', {day: 'numeric', month: 'long', year: 'numeric'});
  container.append(el('p', `Every product in the Carpet Cleaners Warehouse online store: ${range.count.toLocaleString('en-AU')} products, as listed on ${date}. Each link opens the product on CCW's own site, where price and stock are current.`, 'muted'));
  const row = el('div', null, 'search-row'), input = el('input'), select = el('select');
  input.type = 'search'; input.placeholder = 'Search names or brands'; input.setAttribute('aria-label', 'Search the CCW range');
  select.setAttribute('aria-label', 'Product family');
  select.append(Object.assign(el('option', 'All families'), {value: ''}), ...range.families.map(([k, label]) => Object.assign(el('option', label), {value: k})));
  row.append(input, select);
  const status = el('p', null, 'status'), list = el('ul', null, 'range-list');
  status.setAttribute('aria-live', 'polite');
  container.append(row, status, list);
  const labels = Object.fromEntries(range.families);
  function update() {
    const {total, items} = searchRange(range, {query: input.value, family: select.value});
    list.replaceChildren(...items.map(p => {
      const li = el('li'), a = el('a', p.name);
      a.href = p.url; a.target = '_blank'; a.rel = 'noopener';
      li.dataset.family = p.family; li.append(a, el('span', `${p.brand} · ${labels[p.family]}`, 'muted'));
      return li;
    }));
    status.textContent = total === 0 ? 'No products match. Try fewer words.' : `Showing ${items.length} of ${total.toLocaleString('en-AU')} products.`;
    status.dataset.total = total;
  }
  input.addEventListener('input', update); select.addEventListener('input', update);
  update();
  return {update};
}
