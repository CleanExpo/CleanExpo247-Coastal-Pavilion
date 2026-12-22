import path from 'node:path';

import {expect, test as base, type BrowserContext, type Locator, type Page} from '@playwright/test';

export const HALL = '/hall/view/index.html';
export const CALCULATOR = '/hall/view/tools/drying.html';
export {expect};

/** Words a visitor must never be shown: code, server names and log lines. */
export const SERVER_WORDS = /[a-z]_[a-z]|failed to|exception|undefined|\bnull\b|\bNaN\b|\b(http|status|error) [45]\d\d\b/i;

type Line = {id: string; quantity: number};
type Mode = 'ok' | 'down' | 'fault' | 'refuse' | 'lost' | 'hang' | 'expire' | 'empty';

/**
 * A stand-in for the supplier's shop. It keeps carts as the real one does, so a test can compare what the page says with what
 * the shop holds. No request leaves this machine.
 */
export class Shop {
  readonly carts = new Map<string, Line[]>();
  /** 'ok' answers; 'down' is a 503 web page; 'fault' is a 503 whose words look like the shop's own "no such cart"; 'refuse' is the shop's own refusal; 'lost' stores, then drops the reply;
   * 'expire' loses the cart just before the add; 'empty' answers about a cart without the cart. */
  prices: Mode = 'ok';
  adding: Mode = 'ok';
  delay = 0;
  /** As `delay`, for an add only. */
  addDelay = 0;
  /** How many requests are being held back now. The browser reports a request before the shop has it, so wait for this. */
  holding = 0;
  price = '684.78';
  currency = 'AUD';
  private made = 0;

  /** How many of everything is in the cart that this checkout link opens. */
  count(checkout: string | null): number {
    const id = /^https:\/\/ccwonline\.com\.au\/cart\/c\/(cart-\d+)$/.exec(checkout ?? '')?.[1];
    return (this.carts.get(id ?? '') ?? []).reduce((sum, line) => sum + line.quantity, 0);
  }

  async attach(context: BrowserContext) {
    await context.route('https://ccwonline.myshopify.com/**', async route => {
      const headers = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*'};
      if (route.request().method() === 'OPTIONS') return route.fulfill({status: 204, headers});
      const {query, variables} = route.request().postDataJSON();
      const held = (id: string) => (this.carts.get(id) ?? []).reduce((sum, line) => sum + line.quantity, 0);
      const mode = /^mutation/.test(query) ? this.adding : this.prices;
      const json = (data: unknown) => route.fulfill({status: 200, headers, contentType: 'application/json', body: JSON.stringify({data})});
      const wait = Math.max(this.delay, /^mutation/.test(query) ? this.addDelay : 0);
      if (wait) {
        this.holding += 1;
        await new Promise(done => setTimeout(done, wait));
        this.holding -= 1;
      }
      if (mode === 'hang') return;
      if (mode === 'down') return route.fulfill({status: 503, headers, contentType: 'text/html', body: '<h1>Unavailable</h1>'});
      if (mode === 'fault') {
        const none = {cart: null, userErrors: [{message: 'Service unavailable.'}]};
        return route.fulfill({status: 503, headers, contentType: 'application/json', body: JSON.stringify({data: {cart: null, cartCreate: none, cartLinesAdd: none}})});
      }
      const cart = (id: string) => ({
        id,
        checkoutUrl: `https://ccwonline.com.au/cart/c/${id}`,
        totalQuantity: held(id),
        cost: {subtotalAmount: {amount: String(held(id) * Number(this.price)), currencyCode: this.currency}},
        lines: {nodes: (this.carts.get(id) ?? []).map(line => ({quantity: line.quantity, merchandise: {id: line.id}}))},
      });
      if (query.includes('cart(id:') && mode === 'empty') return json({});
      if (query.includes('cart(id:')) return json({cart: this.carts.has(variables.c) ? cart(variables.c) : null});
      if (/^query/.test(query)) {
        const node = {id: `variant-${variables.h}`, availableForSale: true, price: {amount: this.price, currencyCode: this.currency}};
        return json({product: {variants: {nodes: [node]}}});
      }
      const field = query.includes('cartLinesAdd') ? 'cartLinesAdd' : 'cartCreate';
      const id = field === 'cartCreate' ? `cart-${++this.made}` : variables.c;
      const lines = this.carts.get(id) ?? (field === 'cartCreate' ? [] : null);
      if (mode === 'expire') this.carts.delete(id);
      if (!lines || mode === 'expire') return json({[field]: {cart: null, userErrors: [{message: 'The specified cart does not exist.'}]}});
      if (mode === 'refuse') return json({[field]: {cart: this.carts.has(id) ? cart(id) : null, userErrors: [{message: 'The merchandise is sold out.'}]}});
      const good = variables.l?.length && variables.l.every((l: {merchandiseId?: string; quantity?: number}) => /^variant-[a-z0-9-]+$/.test(l.merchandiseId ?? '') && Number.isSafeInteger(l.quantity) && l.quantity! > 0);
      if (!good) return json({[field]: {cart: null, userErrors: [{message: 'The line is not valid.'}]}});
      for (const {merchandiseId, quantity} of variables.l) {
        const line = lines.find(l => l.id === merchandiseId);
        if (line) line.quantity += quantity;
        else lines.push({id: merchandiseId, quantity});
      }
      this.carts.set(id, lines);
      if (mode === 'lost') return route.abort('connectionreset');
      return json({[field]: {cart: cart(id), userErrors: []}});
    });
  }
}

/** Only this machine may be reached from the browser. The 3D library is the same version, from node_modules. */
export async function onlyThisMachine(context: BrowserContext) {
  await context.route(/^https?:\/\/(?!127\.0\.0\.1:)/, route => {
    const file = /^https:\/\/cdn\.jsdelivr\.net\/npm\/three@0\.186\.0\/([\w./-]+)$/.exec(route.request().url())?.[1];
    if (!file || file.includes('..')) return route.abort();
    return route.fulfill({path: path.resolve('node_modules/three', file), contentType: 'text/javascript', headers: {'access-control-allow-origin': '*'}});
  });
}

export const test = base.extend<{shop: Shop}>({
  shop: async ({}, use) => use(new Shop()),
  context: async ({context, shop}, use) => {
    await onlyThisMachine(context);
    await shop.attach(context);
    await use(context);
  },
});

/** The hall has loaded and its buttons work. */
export async function openHall(page: Page) {
  await page.goto(HALL);
  await expect(page.locator('#stage')).toHaveAttribute('data-startup', 'ready', {timeout: 60_000});
}

export async function enterHall(page: Page) {
  await openHall(page);
  await page.getByRole('button', {name: 'Enter quietly'}).click();
  await expect(page.locator('#gate')).toBeHidden();
}

/** Jump with the zone's own button under the hall, and wait until the hall says we are there. */
export async function goTo(page: Page, zone: string) {
  await page.locator('#pass .stamp', {hasText: zone}).click();
  await expect(page.locator('#zone b')).toHaveText(zone);
}

/** Where the visitor's own amber mark stands on the hall map, in metres. */
export async function placeOnMap(page: Page) {
  return page.locator('#map').evaluate((el: HTMLCanvasElement) => {
    const {data} = el.getContext('2d')!.getImageData(0, 0, el.width, el.height);
    let x = 0, y = 0, n = 0;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] < 226 || data[i + 1] < 160 || data[i + 1] > 194 || data[i + 2] > 89) continue;
      x += (i / 4) % el.width;
      y += Math.floor(i / 4 / el.width);
      n += 1;
    }
    return {across: (x / n - 31.5) / 2.38 - 33, along: y / n / 2.38 - 94};
  });
}

/** Hold the walking keys (such as 'wa' for forward and left) until the yellow prompt offers this, then let go. */
export async function walkUntil(page: Page, keys: string, prompt: string | RegExp) {
  await page.locator('#c').focus();
  for (const key of keys) await page.keyboard.down(key);
  try {
    await expect(page.locator('#hint')).toContainText(prompt, {timeout: 30_000});
  } finally {
    for (const key of keys) await page.keyboard.up(key);
  }
}

/** Two presses in the same instant, faster than any button can be greyed out. */
export async function pressTwiceAtOnce(button: Locator) {
  await button.evaluate((el: HTMLElement) => {
    el.click();
    el.click();
  });
}

/** The visitor can see all of it without scrolling: every line is on the screen, and nothing painted lies over it. */
export async function seenWithoutScrolling(target: Locator) {
  await expect(target).toBeVisible();
  const problem = () =>
    target.evaluate(el => {
      const painted = (cover: Element) => {
        for (let box: Element | null = cover; box && !box.contains(el); box = box.parentElement) {
          const style = getComputedStyle(box);
          if (!/^(transparent|rgba\(.*, 0\))$/.test(style.backgroundColor) || style.backgroundImage !== 'none') return true;
          if (box.matches('img, svg, svg *, video, canvas, iframe')) return true;
        }
        return false;
      };
      const range = document.createRange();
      range.selectNodeContents(el);
      const lines = [...range.getClientRects()].filter(line => line.width > 4 && line.height > 4);
      if (!lines.length) return ['no words on the screen'];
      return lines
        .flatMap(line =>
          Array.from({length: Math.ceil(line.width / 24) + 1}, (_, n) => Math.min(line.left + 1 + n * 24, line.right - 1)).flatMap(x =>
            [line.top + 2, line.bottom - 2].map(y => {
              const top = document.elementFromPoint(x, y);
              if (!top) return `off the screen at ${Math.round(x)},${Math.round(y)}`;
              return el.contains(top) || !painted(top) ? '' : `${top.tagName}#${top.id} over it at ${Math.round(x)},${Math.round(y)}`;
            }),
          ),
        )
        .filter(Boolean);
    });
  await expect.poll(problem, {message: 'what hides the words'}).toEqual([]);
}

export async function noSidewaysScroll(page: Page) {
  const extra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(extra, 'page scrolls sideways').toBeLessThanOrEqual(0);
}

/** Saves the picture for one matrix cell when AUDIT_EVIDENCE_DIR is set. */
export async function evidence(page: Page, cell: string, fullPage = false) {
  // The page glides to the hall: a picture taken on the way shows neither place.
  let last = NaN;
  await expect.poll(async () => {
    const now = await page.evaluate(() => new Promise<number>(done => setTimeout(() => done(scrollY), 150)));
    const still = now === last;
    last = now;
    return still;
  }, {message: 'the page has stopped moving'}).toBe(true);
  await noSidewaysScroll(page);
  const dir = process.env.AUDIT_EVIDENCE_DIR;
  if (dir) await page.screenshot({path: path.join(dir, `${cell}.jpg`), type: 'jpeg', quality: 60, animations: 'disabled', fullPage});
}
