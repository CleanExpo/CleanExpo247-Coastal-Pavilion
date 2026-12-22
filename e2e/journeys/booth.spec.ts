import {createServer} from 'node:http';
import {type AddressInfo} from 'node:net';
import {deflateSync} from 'node:zlib';

import {type Page} from '@playwright/test';

import {HALL, SERVER_WORDS, enterHall, evidence, expect, goTo, openHall, placeOnMap, pressTwiceAtOnce, seenWithoutScrolling, test, walkUntil} from './helpers';

const ITEM = 'Dri-Eaz LGR 7000XLi Dehumidifier';
const SUPPLIER = 'Visit the Carpet Cleaners Warehouse booth';

/** The supplier's booth, reached on foot from the middle of the boulevard. Its card sells three products. */
async function openShopCard(page: Page) {
  await enterHall(page);
  await goTo(page, 'Supplier Boulevard');
  await page.locator('#c').focus();
  await page.keyboard.down('w');
  await expect.poll(async () => (await placeOnMap(page)).along, {intervals: [50]}).toBeLessThan(-8.6);
  await page.keyboard.up('w');
  await walkUntil(page, 'a', SUPPLIER);
  await page.keyboard.press('e');
  await expect(page.locator('#card .item')).toHaveCount(3);
}

test('J2 visitor happy: reads a booth card, adds an item, and the checkout link opens that cart', async ({page, shop}, info) => {
  await openShopCard(page);
  const card = page.locator('#card');
  await expect(card.locator('.item').first()).toContainText('A$684.78 · In stock');
  await card.locator('[data-add]').first().click();
  await expect(card.locator('[data-add]').first()).toHaveText('In cart (1) · add one more');
  const checkout = card.locator('[data-checkout]');
  await expect(checkout).toContainText('1 item · A$684.78');
  await expect(checkout).toHaveAttribute('href', /^https:\/\/ccwonline\.com\.au\//);
  expect(shop.count(await checkout.getAttribute('href'))).toBe(1);
  await page.locator('#stage').evaluate(el => el.scrollIntoView({block: 'start'}));
  await seenWithoutScrolling(checkout);
  await evidence(page, `J2-visitor-${info.project.name}-happy`);
});

test('J2 visitor invalid: a demo card offers nothing it cannot do', async ({page}, info) => {
  await enterHall(page);
  await goTo(page, 'Live Demo Area');
  await page.keyboard.press('e');
  const card = page.locator('#card');
  await expect(card).toBeVisible();
  // There is no enquiry service, so a callback cannot be promised. "Noted in your passport" kept nothing.
  await expect(card.getByText(/callback|noted in your passport/i)).toHaveCount(0);
  await expect(card).not.toContainText(/rep runs this demo/i);
  const ask = card.getByRole('link', {name: 'Ask NRPG about this'});
  await expect(ask).toHaveAttribute('href', 'https://nrpg.business/');
  await seenWithoutScrolling(ask);
  await evidence(page, `J2-visitor-${info.project.name}-invalid-demo`);
});

test('J2 visitor unexpected: two items added at the same moment are both in the one cart', async ({page, shop}, info) => {
  shop.delay = 400;
  await openShopCard(page);
  const add = page.locator('#card [data-add]');
  await expect(add).toHaveCount(3);
  await add.evaluateAll(all => all.slice(1).forEach(el => (el as HTMLElement).click()));
  await expect(add).toHaveText(['Add to cart', 'In cart (1) · add one more', 'In cart (1) · add one more']);
  const checkout = page.locator('#card [data-checkout]');
  await expect(checkout).toContainText('2 items');
  expect(shop.count(await checkout.getAttribute('href')), 'what the shop holds').toBe(2);
  await pressTwiceAtOnce(add.first());
  await expect(checkout).toContainText('3 items');
  expect(shop.count(await checkout.getAttribute('href')), 'one press of two counted').toBe(3);
  await evidence(page, `J2-visitor-${info.project.name}-unexpected`);
});

test('J2 visitor unexpected: a refusal is not counted, and a lost reply is not called a failure', async ({page, shop}, info) => {
  await openShopCard(page);
  const add = page.locator('#card [data-add]').first();
  const said = page.locator('#card .store .st');
  const checkout = page.locator('#card [data-checkout]');
  shop.adding = 'refuse';
  await add.click();
  await expect(said).toHaveText(`${ITEM}: Carpet Cleaners Warehouse could not add it. Use the product link instead.`);
  await seenWithoutScrolling(said);
  await expect(checkout).toBeHidden();
  await page.locator('#stage').evaluate(el => el.scrollIntoView({block: 'start'}));
  await evidence(page, `J2-visitor-${info.project.name}-invalid`);
  shop.adding = 'ok';
  await add.click();
  await expect(checkout).toContainText('1 item');
  await expect(said).toBeEmpty();
  // The shop stores it, then the reply is lost: the page cannot know, and must not say that it failed.
  shop.adding = 'lost';
  await add.click();
  await expect(said).toHaveText(`${ITEM}: we could not confirm that it was added. Check the quantity at checkout before you add it again.`);
  // Once the shop can be asked, the page shows what the shop holds.
  await expect(checkout).toContainText('2 items');
  expect(shop.count(await checkout.getAttribute('href'))).toBe(2);
  // While it cannot be asked, no count is shown, and the card opened again does not bring the old one back.
  shop.prices = 'down';
  await add.click();
  await expect(checkout).toContainText('check the quantities there');
  await expect(said).toHaveText(`${ITEM}: the shop did not answer, so nothing was added. Try again, or use the product link.`);
  shop.prices = 'ok';
  expect(await page.locator('#card').innerText()).not.toMatch(SERVER_WORDS);
  // A cart that was paid for is gone from the shop. The next item starts a new one, with only that item in it.
  shop.adding = 'ok';
  shop.carts.clear();
  await add.click();
  await expect(checkout).toContainText('1 item ·');
  await expect(said).toContainText('Your earlier cart at Carpet Cleaners Warehouse has closed');
  expect(shop.count(await checkout.getAttribute('href'))).toBe(1);
  // A message about the closed cart does not outlive it.
  shop.adding = 'lost';
  await add.click();
  await expect(said).toContainText('we could not confirm');
  await expect(checkout).toContainText('2 items');
  shop.carts.clear();
  shop.adding = 'ok';
  await page.locator('#card [data-add]').nth(1).click();
  await expect(checkout).toContainText('1 item ·');
  await expect(said).not.toContainText('we could not confirm');
  // The cart is lost between the look and the add: the old link, count and total all go.
  shop.adding = 'expire';
  await add.click();
  await expect(said).toContainText('could not add it');
  await expect(checkout).toBeHidden();
  await expect(add).toHaveText('Add to cart');
});

test('J2 visitor unexpected: the old figures go the moment more is asked for, and stay away if the shop does not answer', async ({page, shop}) => {
  await openShopCard(page);
  const add = page.locator('#card [data-add]');
  const checkout = page.locator('#card [data-checkout]');
  await add.first().click();
  await expect(checkout).toContainText('1 item ·');
  shop.delay = 1500;
  await add.first().evaluate((el: HTMLElement) => el.click());
  expect(await checkout.textContent()).toContain('check the quantities there');
  expect(await add.first().textContent()).toBe('Add to cart');
  await expect(add.first()).toHaveText('In cart (2) · add one more');
  // Removed on the shop's own page, and the page cannot find out: it must not say the item is in the cart.
  shop.delay = 0;
  shop.carts.get('cart-1')!.length = 0;
  shop.prices = 'down';
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(checkout).toContainText('check the quantities there');
  await expect(add.first()).toHaveText('Add to cart');
});

test('J2 visitor unexpected: an answer that is not whole changes nothing, and never starts a second cart', async ({page, shop}) => {
  await openShopCard(page);
  const add = page.locator('#card [data-add]');
  const checkout = page.locator('#card [data-checkout]');
  await add.first().click();
  await expect(checkout).toContainText('1 item ·');
  const kept = () => page.evaluate(() => sessionStorage.getItem('nrpg-hall-cart-v1'));
  for (const spoil of [() => (shop.prices = 'fault'), () => (shop.prices = 'empty'), () => (shop.currency = 'USD'), () => (shop.price = 'NaN')]) {
    spoil();
    await add.nth(1).click();
    await expect(page.locator('#card .store .st')).toContainText('nothing was added');
    await expect(checkout).toContainText('check the quantities there');
    expect(await kept()).toBe('cart-1');
    expect([...shop.carts.keys()]).toEqual(['cart-1']);
    [shop.prices, shop.currency, shop.price] = ['ok', 'AUD', '684.78'];
  }
  await add.nth(1).click();
  await expect(checkout).toContainText('2 items');
  await expect(page.locator('#card .store .st')).toBeEmpty();
  // A fault is not the shop saying that the cart has closed, nor that it refused the item.
  shop.prices = 'fault';
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(checkout).toContainText('check the quantities there');
  await expect(page.locator('#card .store .st')).not.toContainText('has closed');
  expect(await kept()).toBe('cart-1');
  shop.prices = 'ok';
  shop.adding = 'fault';
  await add.first().click();
  await expect(page.locator('#card .store .st')).toContainText('we could not confirm that it was added');
  expect(await kept()).toBe('cart-1');
});

test('J2 visitor unexpected: the tab has one cart, whichever page of the hall made it', async ({page, shop}) => {
  await openShopCard(page);
  // A later page of the hall, in this tab, has made a cart since this page was opened.
  shop.carts.set('cart-1', [{id: 'variant-xpower-airmover-x400-1-2hp', quantity: 1}, {id: 'variant-xpower-airmover-x400-1-2hp', quantity: 1}]);
  await page.evaluate(() => {
    sessionStorage.setItem('nrpg-hall-cart-v1', 'cart-1');
    window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}));
  });
  const checkout = page.locator('#card [data-checkout]');
  await expect(checkout).toContainText('2 items');
  // Two lines of the same product are counted together.
  await expect(page.locator('#card [data-add]').nth(1)).toHaveText('In cart (2) · add one more');
  await page.locator('#card [data-add]').first().click();
  await expect(checkout).toContainText('3 items');
  expect([...shop.carts.keys()]).toEqual(['cart-1']);
});

test('J2 visitor persistence: an earlier page that comes back forgets a cart the tab no longer has', async ({page, shop}) => {
  await openShopCard(page);
  const add = page.locator('#card [data-add]');
  const checkout = page.locator('#card [data-checkout]');
  const said = page.locator('#card .store .st');
  const comeBack = (cart: string | null) => page.evaluate(cart => {
    if (cart) sessionStorage.setItem('nrpg-hall-cart-v1', cart);
    else sessionStorage.removeItem('nrpg-hall-cart-v1');
    window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}));
  }, cart);
  // A later page saw the cart close, and cleared it.
  await add.first().click();
  await expect(checkout).toContainText('1 item ·');
  shop.carts.clear();
  await comeBack(null);
  await expect(checkout).toBeHidden();
  await expect(add.first()).toHaveText('Add to cart');
  // A later page has another cart, and the shop cannot be asked: no link to the old one, and no message about it.
  shop.adding = 'lost';
  await add.first().click();
  await expect(said).toContainText('we could not confirm');
  shop.adding = 'ok';
  await add.first().click();
  await expect(checkout).toBeVisible();
  const old = await checkout.getAttribute('href');
  shop.adding = 'lost';
  await add.nth(1).click();
  await expect(said).toContainText('we could not confirm');
  await expect(checkout).toContainText('2 items');
  shop.carts.set('cart-9', [{id: 'variant-xpower-airmover-x400-1-2hp', quantity: 1}]);
  shop.prices = 'down';
  await comeBack('cart-9');
  await expect(checkout).toBeHidden();
  await expect(said).not.toContainText('we could not confirm');
  shop.prices = 'ok';
  await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await expect(checkout).toContainText('1 item ·');
  expect(await checkout.getAttribute('href')).not.toBe(old);
});

test('J2 visitor unexpected: a late answer about one cart never touches the cart the tab has moved on to', async ({page, shop}) => {
  await openShopCard(page);
  const add = page.locator('#card [data-add]');
  const checkout = page.locator('#card [data-checkout]');
  const kept = () => page.evaluate(() => sessionStorage.getItem('nrpg-hall-cart-v1'));
  /** Ask something slow; while the shop is answering, another page of this tab moves on to a new cart, then this page comes back. */
  const movedOn = async (ask: () => Promise<unknown>, next: string, meanwhile = () => {}) => {
    shop.delay = 1200;
    await ask();
    await expect.poll(() => shop.holding, {intervals: [20]}).toBe(1);
    shop.delay = 0;
    meanwhile();
    shop.carts.set(next, [{id: 'variant-xpower-airmover-x400-1-2hp', quantity: 4}]);
    await page.evaluate(next => {
      sessionStorage.setItem('nrpg-hall-cart-v1', next);
      window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}));
    }, next);
    await expect(checkout).toContainText('4 items', {timeout: 10_000});
    expect(await kept()).toBe(next);
    expect(await checkout.getAttribute('href')).toBe(`https://ccwonline.com.au/cart/c/${next}`);
  };
  const look = () => page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  // The first add makes a cart, too late. It was sent once, and is not sent again.
  await movedOn(() => add.first().click(), 'cart-7');
  await expect(page.locator('#card .store .st')).toContainText('we could not confirm that it was added');
  expect(shop.count('https://ccwonline.com.au/cart/c/cart-1')).toBe(1);
  // A look at a cart that is still there, then at one that has closed.
  await movedOn(look, 'cart-8');
  await movedOn(look, 'cart-9', () => shop.carts.delete('cart-8'));
  await expect(page.locator('#card .store .st')).not.toContainText('has closed');
  // An add that is overtaken while the page is still looking is never sent.
  await movedOn(() => add.first().click(), 'cart-10');
  await expect(page.locator('#card .store .st')).toContainText('your cart changed on another page of the hall, so nothing was added');
  expect(shop.count('https://ccwonline.com.au/cart/c/cart-9')).toBe(4);
  // An add that was already sent when the tab moved on: once in the old cart, never in the new one.
  await movedOn(async () => {
    shop.delay = 0;
    shop.addDelay = 1200;
    await add.first().click();
  }, 'cart-11');
  await expect.poll(() => shop.count('https://ccwonline.com.au/cart/c/cart-10')).toBe(5);
  expect(shop.count('https://ccwonline.com.au/cart/c/cart-11')).toBe(4);
  // The number counts to its last letter: one that differs only after the question mark is a newer record too.
  await movedOn(look, 'cart-12?rev=1');
  await movedOn(look, 'cart-12?rev=2');
  await movedOn(look, 'cart-12?rev=3', () => shop.carts.delete('cart-12?rev=2'));
  await expect(page.locator('#card .store .st')).not.toContainText('has closed');
  // The question fails instead, and nothing else tells this page that the tab has moved on.
  shop.delay = 1200;
  shop.prices = 'down';
  await look();
  await expect.poll(() => shop.holding, {intervals: [20]}).toBe(1);
  shop.delay = 0;
  shop.prices = 'ok';
  shop.carts.set('cart-13', [{id: 'variant-xpower-airmover-x400-1-2hp', quantity: 2}]);
  await page.evaluate(() => sessionStorage.setItem('nrpg-hall-cart-v1', 'cart-13'));
  await expect(checkout).toContainText('2 items', {timeout: 10_000});
  expect(await checkout.getAttribute('href')).toBe('https://ccwonline.com.au/cart/c/cart-13');
});

test('J2 visitor unexpected: a page the browser refused to store for leaves the tab\u2019s record alone', async ({page}) => {
  await openShopCard(page);
  await page.evaluate(() => {
    const plain = Storage.prototype.setItem;
    Storage.prototype.setItem = function () {
      Storage.prototype.setItem = plain;
      throw new DOMException('full', 'QuotaExceededError');
    };
  });
  await page.locator('#card [data-add]').first().click();
  await expect(page.locator('#card .store .st')).toContainText('This browser will not remember the cart');
  // The browser stores again, and a later page has kept its own cart. This page comes back and adds one more to its own.
  await page.evaluate(() => {
    sessionStorage.setItem('nrpg-hall-cart-v1', 'cart-9');
    window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true}));
  });
  await page.locator('#card [data-add]').first().click();
  await expect(page.locator('#card [data-checkout]')).toContainText('2 items');
  expect(await page.evaluate(() => sessionStorage.getItem('nrpg-hall-cart-v1'))).toBe('cart-9');
});

test('J2 visitor unexpected: a page that cannot read the tab\u2019s record adds nothing to an older cart', async ({page, shop}) => {
  await openShopCard(page);
  const add = page.locator('#card [data-add]');
  const checkout = page.locator('#card [data-checkout]');
  const said = page.locator('#card .store .st');
  const kept = () => page.evaluate(() => sessionStorage.getItem('nrpg-hall-cart-v1'));
  /** Another page of this tab moves on to a new cart, and the browser then refuses this page its next look at the record. */
  const movedOnUnseen = async (next: string) => {
    shop.carts.set(next, [{id: 'variant-xpower-airmover-x400-1-2hp', quantity: 4}]);
    await page.evaluate(next => {
      sessionStorage.setItem('nrpg-hall-cart-v1', next);
      const plain = Storage.prototype.getItem;
      Object.assign(window, {refusedReads: 0});
      Storage.prototype.getItem = function () {
        Storage.prototype.getItem = plain;
        Object.assign(window, {refusedReads: 1});
        throw new DOMException('denied', 'SecurityError');
      };
    }, next);
  };
  const refused = () => page.evaluate(() => (window as unknown as {refusedReads: number}).refusedReads);
  const count = (cart: string) => shop.count(`https://ccwonline.com.au/cart/c/${cart}`);
  await add.first().click();
  await expect(checkout).toContainText('1 item ·');
  expect(await kept()).toBe('cart-1');

  // Refused before the shop is asked anything. Nothing is added, and the page then shows the cart the tab really has.
  await movedOnUnseen('cart-7');
  await add.first().click();
  await expect(said).toContainText('this browser could not read your cart, so nothing was added');
  expect(await refused()).toBe(1);
  await expect(checkout).toContainText('4 items');
  expect(await checkout.getAttribute('href')).toBe('https://ccwonline.com.au/cart/c/cart-7');
  expect([count('cart-1'), count('cart-7'), await kept()]).toEqual([1, 4, 'cart-7']);

  // Refused while the shop is answering the look that comes before an add. The add is never sent.
  shop.delay = 1200;
  await add.first().click();
  await expect.poll(() => shop.holding, {intervals: [20]}).toBe(1);
  shop.delay = 0;
  await movedOnUnseen('cart-8');
  await expect(said).toContainText('this browser could not read your cart, so nothing was added', {timeout: 10_000});
  expect(await refused()).toBe(1);
  await expect.poll(() => checkout.getAttribute('href')).toBe('https://ccwonline.com.au/cart/c/cart-8');
  expect([count('cart-7'), count('cart-8'), await kept()]).toEqual([4, 4, 'cart-8']);

  // Refused after the add was sent: once in the cart it was sent to, never in the newer one, and not called a failure.
  shop.addDelay = 1200;
  await add.first().click();
  await expect.poll(() => shop.holding, {intervals: [20]}).toBe(1);
  shop.addDelay = 0;
  await movedOnUnseen('cart-9');
  await expect(said).toContainText('we could not confirm that it was added', {timeout: 10_000});
  expect(await refused()).toBe(1);
  await expect.poll(() => checkout.getAttribute('href')).toBe('https://ccwonline.com.au/cart/c/cart-9');
  expect([count('cart-8'), count('cart-9'), await kept()]).toEqual([5, 4, 'cart-9']);

  // Refused every time: no checkout to an old cart, no total, and the way out is in words.
  const adds = await page.evaluate(() => {
    const plain = Storage.prototype.getItem;
    Object.assign(window, {readAgain: () => { Storage.prototype.getItem = plain; }});
    Storage.prototype.getItem = () => { throw new DOMException('denied', 'SecurityError'); };
    document.dispatchEvent(new Event('visibilitychange'));
    return document.querySelectorAll('#card [data-add]').length;
  });
  expect(adds).toBe(3);
  await expect(checkout).toBeHidden();
  await expect(said).toContainText('This browser could not read your cart just now. Reload this page to see it.');
  await add.nth(1).click();
  await expect(said).toContainText('so nothing was added');
  expect([count('cart-8'), count('cart-9')]).toEqual([5, 4]);
  await page.evaluate(() => {
    (window as unknown as {readAgain: () => void}).readAgain();
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(checkout).toContainText('4 items');
  await expect(said).not.toContainText('could not read your cart just now');
});

test('J2 visitor invalid: a price that is not a price is not shown, and nothing can be added at it', async ({page, shop}) => {
  shop.currency = 'USD';
  await openShopCard(page);
  await expect(page.locator('#card .item').first()).toContainText('See the price at Carpet Cleaners Warehouse');
  await expect(page.locator('#card [data-add]')).toHaveCount(0);
});

test('J2 visitor unexpected: a browser that refuses storage is told to check out before leaving', async ({page}) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Storage refused', 'QuotaExceededError');
    };
  });
  await openShopCard(page);
  const add = page.locator('#card [data-add]').first();
  await add.click();
  await expect(page.locator('#card .store .st')).toHaveText('This browser will not remember the cart. Open the checkout before you leave or reload this page.');
  await add.click();
  await expect(page.locator('#card [data-checkout]')).toContainText('2 items');
});

test('J2 visitor unexpected: a lost first add is still mentioned after another item is added and the card reopened', async ({page, shop}) => {
  await openShopCard(page);
  const add = page.locator('#card [data-add]');
  await expect(add).toHaveCount(3);
  shop.adding = 'lost';
  await add.first().click();
  const said = page.locator('#card .store .st');
  await expect(said).toHaveText(`${ITEM}: we could not confirm that it was added. Try again, or use the product link.`);
  shop.adding = 'ok';
  await add.nth(1).click();
  await expect(page.locator('#card [data-checkout]')).toContainText('1 item ·');
  await page.locator('#card').getByRole('button', {name: 'Close'}).click();
  await page.locator('#hint').click();
  await expect(said).toContainText(`${ITEM}: we could not confirm`);
  await expect(add).toHaveText(['Add to cart', 'In cart (1) · add one more', 'Add to cart']);
});

test('J2 visitor unexpected: with the shop down or silent, the product links still work', async ({page, shop}) => {
  shop.prices = 'down';
  await openShopCard(page);
  const items = page.locator('#card .item');
  await expect(items.first()).toContainText('Price unavailable here');
  await expect(items.first().getByRole('link').first()).toHaveAttribute('href', /^https:\/\/ccwonline\.com\.au\/products\//);
  await expect(page.locator('#card [data-add]')).toHaveCount(0);
  shop.prices = 'hang';
  await page.locator('#c').focus();
  await page.keyboard.press('e');
  await expect(items.first()).toContainText('Loading price…');
  await expect(items.first()).toContainText('Price unavailable here', {timeout: 25_000});
});

test('J2 visitor persistence: the cart is still there after closing the card and opening it again', async ({page, shop}, info) => {
  await openShopCard(page);
  await page.locator('#card [data-add]').first().click();
  await expect(page.locator('#card [data-checkout]')).toContainText('1 item');
  await page.locator('#card').getByRole('button', {name: 'Close'}).click();
  await expect(page.locator('#card')).toBeHidden();
  // Meanwhile the visitor changed the quantity on the shop's own page. The old figure must not come back, even for a moment.
  shop.carts.get('cart-1')![0].quantity = 2;
  shop.delay = 700;
  await page.locator('#hint').click();
  const checkout = page.locator('#card [data-checkout]');
  expect(await checkout.textContent()).toContain('check the quantities there');
  await expect(checkout).toContainText('2 items · A$1,369.56');
  expect(shop.count(await checkout.getAttribute('href'))).toBe(2);
  await expect(page.locator('#card [data-add]').first()).toHaveText('In cart (2) · add one more');
  // A reload keeps it too, and the next item goes into the same cart.
  shop.delay = 0;
  await openShopCard(page);
  await expect(checkout).toContainText('2 items · A$1,369.56');
  await page.locator('#card [data-add]').nth(1).click();
  await expect(checkout).toContainText('3 items');
  expect([...shop.carts.keys()]).toEqual(['cart-1']);
  await evidence(page, `J2-visitor-${info.project.name}-persistence`);
});

/** From the Live Demo Area up the stairs along the north wall to the Level 2 coffee bar, on foot. */
async function climb(page: Page) {
  await goTo(page, 'Live Demo Area');
  await page.locator('#c').focus();
  const hold = async (key: string, there: () => Promise<boolean>) => {
    await page.keyboard.down(key);
    await expect.poll(there, {intervals: [50], timeout: 30_000}).toBe(true);
    await page.keyboard.up(key);
  };
  await hold('d', async () => (await placeOnMap(page)).across > 28.9);
  await hold('s', async () => (await placeOnMap(page)).along > -41.7);
  await hold('a', async () => /Level 2/.test((await page.locator('#zone b').textContent()) ?? ''));
}

/** A real, small, single-colour PNG. */
function png(width: number, height: number): Buffer {
  const table = Array.from({length: 256}, (_, n) => {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    return c >>> 0;
  });
  const crc = (bytes: Buffer) => (bytes.reduce((c, b) => table[(c ^ b) & 255] ^ (c >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0;
  const chunk = (name: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(name), data]);
    const [size, sum] = [Buffer.alloc(4), Buffer.alloc(4)];
    size.writeUInt32BE(data.length);
    sum.writeUInt32BE(crc(body));
    return Buffer.concat([size, body, sum]);
  };
  const head = Buffer.alloc(13);
  head.writeUInt32BE(width, 0);
  head.writeUInt32BE(height, 4);
  head.set([8, 2, 0, 0, 0], 8);
  const row = Buffer.concat([Buffer.from([0]), Buffer.alloc(width * 3, Buffer.from([200, 30, 120]))]);
  const pixels = deflateSync(Buffer.concat(Array(height).fill(row)));
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', pixels), chunk('IEND', Buffer.alloc(0))]);
}

async function fillBooth(page: Page) {
  await page.locator('#b-slot').selectOption('0');
  await page.getByLabel('Business name').fill('Bayside Drying Pty Ltd');
  await page.getByLabel('One-line description').fill('Structural drying hire');
  await page.getByLabel('What you offer the trade').fill('Dehumidifier hire across Brisbane.');
  for (const [n, product] of ['LGR hire', 'Air movers', 'Site visits'].entries()) await page.getByLabel(`Product ${n + 1}`).fill(product);
}

test('J3 supplier happy: sees their own booth, with their logo and nobody else’s prices', async ({page}, info) => {
  await openHall(page);
  await expect(page.locator('#b-local-status')).toHaveText('Choose a local logo for this pod. Nothing is uploaded or saved.');
  await fillBooth(page);
  await page.getByLabel('Local logo preview').setInputFiles({name: 'logo.png', mimeType: 'image/png', buffer: png(120, 60)});
  await expect(page.locator('#b-local-status')).toContainText('Logo ready');
  await page.getByRole('button', {name: 'Preview in the hall'}).click();
  const card = page.locator('#card');
  await expect(card.locator('h3')).toHaveText('Bayside Drying Pty Ltd');
  await expect(card).toContainText('Structural drying hire. Dehumidifier hire across Brisbane.');
  await expect(card.locator('.prods li')).toHaveText(['LGR hire', 'Air movers', 'Site visits']);
  // The pod's old tenant is gone from the card: its plans, prices and website.
  await expect(card).not.toContainText(/RestoreAssist|A\$/);
  await expect(card.getByRole('button', {name: 'Close'})).toBeInViewport();
  await evidence(page, `J3-supplier-${info.project.name}-happy`);
});

test('J3 supplier invalid: a booth with no name and a file that is not a picture are refused', async ({page}, info) => {
  await openHall(page);
  await fillBooth(page);
  const status = page.locator('#b-name-error');
  await page.getByLabel('Business name').fill('    ');
  await page.getByRole('button', {name: 'Preview in the hall'}).click();
  await expect(status).toHaveText('Add a business name first.');
  await expect(page.getByLabel('Business name')).toBeFocused();
  await expect(page.locator('#card')).toBeHidden();
  await seenWithoutScrolling(status);
  const logo = page.getByLabel('Local logo preview');
  await logo.setInputFiles({name: 'logo.png', mimeType: 'image/png', buffer: Buffer.from('this is not a picture')});
  await expect(page.locator('#b-local-status')).toHaveText('Use a valid static PNG, JPEG or WebP image.');
  await logo.setInputFiles({name: 'big.png', mimeType: 'image/png', buffer: Buffer.alloc(2 * 1024 * 1024 + 1)});
  await expect(page.locator('#b-local-status')).toHaveText('Choose a logo no larger than 2 MB.');
  await evidence(page, `J3-supplier-${info.project.name}-invalid`, true);
});

test('J3 supplier unexpected: the longest answers and markup stay inside the card as plain words', async ({page}, info) => {
  await openHall(page);
  await fillBooth(page);
  await page.getByLabel('Business name').fill('<b>W</b>' + 'W'.repeat(32));
  await page.getByLabel('What you offer the trade').fill('<img src=x onerror=alert(1)>' + 'long'.repeat(48));
  await pressTwiceAtOnce(page.getByRole('button', {name: 'Preview in the hall'}));
  const card = page.locator('#card');
  await expect(card.locator('h3')).toHaveText('<b>W</b>' + 'W'.repeat(32));
  await expect(card.locator('img, b')).toHaveCount(0);
  expect(await card.evaluate(el => el.scrollWidth - el.clientWidth), 'the card scrolls sideways').toBeLessThanOrEqual(0);
  await expect(card).toBeInViewport({ratio: 0.9});
  await evidence(page, `J3-supplier-${info.project.name}-unexpected`);
});

test('J3 supplier unexpected: nothing typed is lost to a slow start, and a preview from upstairs stands at the booth', async ({page, context}) => {
  let release = () => {};
  const held = new Promise<void>(done => (release = done));
  await context.route('**/three.module.js', async route => {
    await held;
    await route.fallback();
  });
  await page.goto(HALL, {waitUntil: 'commit'});
  const name = page.getByLabel('Business name');
  await expect(name).toBeDisabled();
  await expect(page.locator('#b-status')).toHaveText('You can fill this in when the hall has loaded.');
  release();
  await expect(name).toBeEnabled({timeout: 60_000});
  await expect(page.locator('#b-status')).toBeEmpty();
  await page.getByRole('button', {name: 'Enter quietly'}).click();
  // Up the stairs at the back of the lounge corridor, on foot.
  await climb(page);
  await fillBooth(page);
  await page.getByRole('button', {name: 'Preview in the hall'}).click();
  await expect(page.locator('#zone b')).toHaveText('Supplier Boulevard');
  await expect(page.locator('#hint')).toContainText('Visit the Bayside Drying Pty Ltd booth');
});

test('J3 supplier unexpected: nothing can be typed while the page itself is still arriving', async ({page, baseURL}) => {
  // A slow connection: the page stops just after the form, before any of its scripts.
  let release = () => {};
  const held = new Promise<void>(done => (release = done));
  let holding = false;
  const slow = createServer(async (request, response) => {
    const reply = await fetch(baseURL + request.url!);
    const type = reply.headers.get('content-type') ?? '';
    const body = Buffer.from(await reply.arrayBuffer());
    response.writeHead(reply.status, {'content-type': type});
    if (request.url === HALL) {
      const cut = body.indexOf('</form>') + '</form>'.length;
      expect(cut, 'the page has the form').toBeGreaterThan(100);
      expect(body.indexOf('<script'), 'no script comes before the cut').toBeGreaterThan(cut);
      response.write(body.subarray(0, cut));
      holding = true;
      await held;
      return void response.end(body.subarray(cut));
    }
    response.end(body);
  });
  await new Promise<void>(done => slow.listen(0, '127.0.0.1', done));
  try {
    await page.goto(`http://127.0.0.1:${(slow.address() as AddressInfo).port}${HALL}`, {waitUntil: 'commit'});
    const name = page.locator('#b-name');
    await expect(page.locator('#b-status')).toHaveText('You can fill this in when the hall has loaded.');
    expect(holding, 'the rest of the page is held back').toBe(true);
    const open = await page.locator('#builder').evaluate(form => [...form.querySelectorAll('input, select, textarea, button')].map(el => `${el.id}: ${el.matches(':disabled') ? 'closed' : 'open'}`));
    expect(open.length).toBeGreaterThan(10);
    expect(open.filter(line => line.endsWith('open')), 'what can be used too early').toEqual([]);
    await name.click({force: true});
    await page.keyboard.type('Too early');
    await expect(name).toHaveValue('');
    release();
    await expect(name).toBeEnabled({timeout: 60_000});
    await expect(name).toHaveValue('RestoreAssist');
    for (const label of ['Booth colour', 'One-line description', 'What you offer the trade', 'Product 1', 'Product 2', 'Product 3']) await expect(page.getByLabel(label)).toBeEnabled();
    await expect(page.getByRole('button', {name: 'Preview in the hall'})).toBeEnabled();
    // The first words that can be typed are kept.
    await name.fill('Bayside Drying');
    await page.locator('#b-slot').selectOption('1');
    await expect(name).toHaveValue('CARSI');
    await page.locator('#b-slot').selectOption('0');
    await expect(name).toHaveValue('Bayside Drying');
  } finally {
    release();
    await page.goto('about:blank');
    slow.closeAllConnections();
    await new Promise(done => slow.close(done));
  }
});

test('J3 supplier persistence: a draft is as it was typed after looking at another pod', async ({page}) => {
  await openHall(page);
  const offer = page.getByLabel('What you offer the trade');
  const typed = '\n  first\n    second\n';
  await page.locator('#b-slot').selectOption('0');
  await offer.fill(typed);
  await page.locator('#b-slot').selectOption('1');
  await expect(offer).not.toHaveValue(typed);
  await page.locator('#b-slot').selectOption('0');
  await expect(offer).toHaveValue(typed);
});

test('J3 supplier unexpected: other products do not keep the first supplier’s shop', async ({page}) => {
  await openHall(page);
  await page.locator('#b-slot').selectOption('2');
  await expect(page.getByLabel('Business name')).toHaveValue('Carpet Cleaners Warehouse');
  await page.getByLabel('Product 1').fill('Another product');
  await page.getByRole('button', {name: 'Preview in the hall'}).click();
  await expect(page.locator('#card')).toContainText('Another product');
  await expect(page.locator('#card .item')).toHaveCount(0);
});

test('J3 supplier persistence: the preview says it resets on reload, and it does', async ({page}, info) => {
  await openHall(page);
  await fillBooth(page);
  await page.getByRole('button', {name: 'Preview in the hall'}).click();
  await expect(page.locator('#b-status')).toHaveText('This is a preview. It resets when you reload.');
  // Words typed since, a look at another pod, and back: nothing typed is lost until they reload.
  await page.getByLabel('Product 3').fill('After-hours callout');
  await page.locator('#b-slot').selectOption('1');
  await expect(page.getByLabel('Business name')).toHaveValue('CARSI');
  await page.locator('#b-slot').selectOption('0');
  await expect(page.getByLabel('Business name')).toHaveValue('Bayside Drying Pty Ltd');
  await expect(page.getByLabel('Product 3')).toHaveValue('After-hours callout');
  await page.reload();
  await expect(page.locator('#stage')).toHaveAttribute('data-startup', 'ready', {timeout: 60_000});
  await expect(page.getByLabel('Business name')).toHaveValue('RestoreAssist');
  await evidence(page, `J3-supplier-${info.project.name}-persistence`, true);
});
