import {CALCULATOR, HALL, SERVER_WORDS, enterHall, evidence, expect, goTo, noSidewaysScroll, openHall, placeOnMap, seenWithoutScrolling, test} from './helpers';

const ZONES = ['Arrival Plaza', 'Foyer', 'Supplier Boulevard', 'Demo Theatre', 'Standards Chamber', 'Awards Gallery', 'Member Lounge', 'CARSI Theatre', 'Breakout 1', 'Breakout 2', 'Live Demo Area', 'After Party'];

test('J1 visitor happy: enters, visits all twelve zones and completes the passport', async ({page}, info) => {
  await openHall(page);
  await expect(page.locator('#hall-loading')).toBeHidden();
  // A touch visitor is told how to walk without a keyboard, and everybody else is told the keys.
  const touch = info.project.name !== 'desktop';
  await seenWithoutScrolling(page.locator(touch ? '.keys.touch' : '.keys.typed'));
  await expect(page.locator(touch ? '.keys.typed' : '.keys.touch')).toBeHidden();
  await page.getByRole('button', {name: 'Enter quietly'}).click();
  await expect(page.locator('.pcount')).toHaveText('1 / 12');
  // Without a wristband the lounge button leads to the info desk, which says why, and gives no lounge stamp.
  await page.locator('#pass').getByRole('button', {name: 'Member Lounge'}).click();
  await expect(page.locator('#zone b')).toHaveText('Foyer');
  await expect(page.locator('#card')).toContainText('The lounge opens with a member wristband');
  await expect(page.locator('.pcount')).toHaveText('2 / 12');
  await page.locator('#hint').click();
  await expect(page.locator('#card')).toContainText('You can now enter the Member Lounge');
  for (const zone of ZONES) await goTo(page, zone);
  await expect(page.locator('.pcount')).toHaveText('12 / 12');
  await expect(page.locator('.toast')).toContainText('Passport complete');
  await expect(page.locator('#pass .stamp.on')).toHaveCount(12);
  await page.locator('#pass').scrollIntoViewIfNeeded();
  await seenWithoutScrolling(page.locator('.pcount'));
  await evidence(page, `J1-visitor-${info.project.name}-happy`);
});

test('J1 visitor invalid: a hall button pressed too early does nothing, and says the hall is loading', async ({page, context}, info) => {
  let release = () => {};
  const held = new Promise<void>(done => (release = done));
  await context.route('**/three.module.js', async route => {
    await held;
    await route.fallback();
  });
  await page.goto(HALL, {waitUntil: 'commit'});
  await expect(page.locator('#enter-quiet')).toBeDisabled();
  await seenWithoutScrolling(page.locator('#hall-loading'));
  await expect(page.locator('#hall-loading')).toHaveText('Loading the hall…');
  await page.locator('#enter-quiet').evaluate((el: HTMLElement) => el.click());
  await expect(page.locator('#gate')).toBeVisible();
  await evidence(page, `J1-visitor-${info.project.name}-invalid`);
  release();
  await expect(page.locator('#enter-quiet')).toBeEnabled({timeout: 60_000});
  await expect(page.locator('#hall-loading')).toBeHidden();
});

test('J1 visitor unexpected: a shortcut key does not leave the visitor walking, and the prompt fits the screen', async ({page}, info) => {
  await enterHall(page);
  await goTo(page, 'Live Demo Area');
  const hint = page.locator('#hint');
  await expect(hint).toContainText('See the Sapphire Scientific 370EFI Truckmount');
  await seenWithoutScrolling(hint);
  const box = (await hint.boundingBox())!;
  const width = page.viewportSize()!.width;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(width);
  // The Mac browser never reports the letter's release while Cmd is held: Cmd+S used to walk the visitor away for good.
  await evidence(page, `J1-visitor-${info.project.name}-unexpected`);
  await goTo(page, 'Arrival Plaza');
  await page.locator('#c').focus();
  const walked = async (metaKey: boolean) => {
    const before = (await placeOnMap(page)).along;
    await page.locator('#c').evaluate((el, metaKey) => el.dispatchEvent(new KeyboardEvent('keydown', {key: 'w', metaKey, bubbles: true})), metaKey);
    await page.waitForTimeout(2000);
    await page.locator('#c').evaluate(el => el.dispatchEvent(new KeyboardEvent('keyup', {key: 'w', bubbles: true})));
    return Math.abs((await placeOnMap(page)).along - before);
  };
  expect(await walked(true), 'with Cmd held the visitor stood still').toBeLessThan(0.7);
  expect(await walked(false), 'the letter alone walks').toBeGreaterThan(1.5);
});

test('J1 visitor persistence: the stamps are still there after a refresh, in this tab', async ({page}, info) => {
  await enterHall(page);
  await goTo(page, 'Foyer');
  await goTo(page, 'After Party');
  await expect(page.locator('.pcount')).toHaveText('3 / 12');
  await page.reload();
  await expect(page.locator('#stage')).toHaveAttribute('data-startup', 'ready', {timeout: 60_000});
  await page.getByRole('button', {name: 'Enter quietly'}).click();
  await expect(page.locator('.pcount')).toHaveText('3 / 12');
  await expect(page.locator('#pass .stamp.on')).toHaveText(['Arrival Plaza', 'Foyer', 'After Party']);
  await evidence(page, `J1-visitor-${info.project.name}-persistence`);
});

test('J1 visitor persistence: an earlier page that comes back keeps the stamps a later page collected', async ({page}) => {
  await enterHall(page);
  await goTo(page, 'Foyer');
  const elsewhere = (zone: string) => page.evaluate(zone => {
    const kept = JSON.parse(sessionStorage.getItem('nrpg-hall-stamps-v1')!);
    sessionStorage.setItem('nrpg-hall-stamps-v1', JSON.stringify([...kept, zone]));
  }, zone);
  await elsewhere('standards');
  await page.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted: true})));
  await expect(page.locator('.pcount')).toHaveText('3 / 12');
  // Even with no such signal, the next stamp adds to the tab's list and replaces nothing.
  await elsewhere('awards');
  await goTo(page, 'After Party');
  await expect(page.locator('.pcount')).toHaveText('5 / 12');
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem('nrpg-hall-stamps-v1')!).sort())).toEqual(['awards', 'foyer', 'party', 'plaza', 'standards']);
});

/* J5: no 3D. The hall must say so, and the parts that need no 3D must work. */
const noWebGL = () => {
  const real = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
    return /webgl/.test(kind) ? null : (real as Function).call(this, kind, ...rest);
  } as typeof real;
};

test('J5 visitor happy: with no 3D the page says so and the calculator still opens', async ({page}, info) => {
  await page.addInitScript(noWebGL);
  await page.goto(HALL);
  await expect(page.locator('#stage')).toHaveAttribute('data-startup', 'unavailable', {timeout: 30_000});
  await seenWithoutScrolling(page.locator('#hall-startup-status'));
  await expect(page.locator('#hall-loading')).toBeHidden();
  await evidence(page, `J5-visitor-${info.project.name}-happy`);
  await page.locator('#hall-tools').click();
  await expect(page.getByRole('heading', {name: 'Drying Calculator'})).toBeVisible();
  await expect(page.locator('[data-out="gpk"]')).toHaveText('11.9');
});

test('J5 visitor invalid: an entry the hall did not sign is refused in plain words', async ({page, request}, info) => {
  for (const path of ['index.html', 'tools/drying.html', 'media/first-60-minutes.mp4', 'api/enquiries']) {
    expect((await request.get(`/direct/${path}`)).status(), path).toBe(403);
  }
  const reply = await page.goto('/direct/index.html');
  expect(reply!.status()).toBe(403);
  await expect(page.locator('body')).toHaveText('Access denied.');
  // The public front page is the only page without entry, and it links to the verified way in.
  await page.goto('/direct/');
  await expect(page.getByRole('link', {name: 'Enter through NRPG'})).toHaveAttribute('href', 'https://nrpg.business/hall/view/index.html');
  await evidence(page, `J5-visitor-${info.project.name}-invalid`);
});

for (const [what, blocked] of [['the 3D library', '**/three.module.js'], ['a hall file', '**/hall-music.mjs']]) {
  test(`J5 visitor unexpected: when ${what} does not load, the page says so instead of waiting for ever`, async ({page, context}, info) => {
    await context.route(blocked, route => route.abort());
    await page.goto(HALL);
    await expect(page.locator('#stage')).toHaveAttribute('data-startup', 'unavailable', {timeout: 30_000});
    await seenWithoutScrolling(page.locator('#hall-startup-status'));
    expect(await page.locator('#gate').innerText()).not.toMatch(SERVER_WORDS);
    await evidence(page, `J5-visitor-${info.project.name}-unexpected${blocked.includes('music') ? '-file' : ''}`);
  });
}

test('J1 visitor unexpected: walking round the outside of the hall collects no stamp from inside it', async ({page}) => {
  await enterHall(page);
  await page.locator('#c').focus();
  const hold = async (key: string, there: () => Promise<boolean>) => {
    await page.keyboard.down(key);
    await expect.poll(there, {intervals: [100], timeout: 40_000}).toBe(true);
    await page.keyboard.up(key);
  };
  // Through the gap between the posts (9 across) and the planter (14 across), along the front wall, then past its corner.
  // The first leg is walked, not run: a slow machine that notices late still stops inside the gap.
  await hold('d', async () => (await placeOnMap(page)).across > 10);
  await page.keyboard.down('Shift');
  await hold('w', async () => (await placeOnMap(page)).along < 12);
  await hold('d', async () => (await placeOnMap(page)).across > 31);
  await hold('w', async () => (await placeOnMap(page)).along < -14);
  await page.keyboard.up('Shift');
  await expect(page.locator('#zone b')).toHaveText('Arrival Plaza');
  await expect(page.locator('#pass .stamp.on')).toHaveText(['Arrival Plaza']);
});

test('J5 visitor unexpected: a music file that never arrives does not keep the visitor out', async ({page, context}) => {
  await context.route('**/hall-music.mjs', () => {});
  await openHall(page);
  await page.getByRole('button', {name: 'Enter with sound'}).click();
  await goTo(page, 'After Party');
  const sound = page.locator('#snd');
  await expect(sound).toHaveText('Room sound: on');
  await sound.click();
  await expect(sound).toHaveText('Room sound: off');
  await expect(page.locator('.hall-music')).toHaveCount(0);
  expect((await page.locator('.wrap').innerText()).split('\n')[0]).not.toBe('null');
});

test('J5 visitor persistence: after the fault clears, Reload the hall brings the hall back', async ({page, context}, info) => {
  let down = true;
  await context.route('**/three.module.js', route => (down ? route.abort() : route.fallback()));
  await page.goto(HALL);
  await expect(page.locator('#hall-reload')).toBeVisible({timeout: 30_000});
  down = false;
  await page.getByRole('link', {name: 'Read about the hall'}).click();
  await expect(page.getByRole('heading', {name: 'What\'s in the hall'})).toBeInViewport();
  await page.locator('#hall-reload').click();
  await expect(page.locator('#stage')).toHaveAttribute('data-startup', 'ready', {timeout: 60_000});
  await expect(page.locator('#hall-unavailable')).toBeHidden();
  await evidence(page, `J5-visitor-${info.project.name}-persistence`);
});

test('J5 visitor: every picture, icon and link on the page points at something that is there', async ({page, request}) => {
  // The hall draws its signs from pictures that are nowhere in the page's markup, so watch what it asks for.
  const pictures = new Set<string>();
  const missing: string[] = [];
  page.on('response', answer => {
    if (!answer.url().startsWith('http://127.0.0.1')) return;
    if (answer.status() >= 400) missing.push(answer.url());
    else if (/\.(png|jpe?g|webp|svg)$/.test(answer.url())) pictures.add(answer.url());
  });
  const ready = page.waitForEvent('console', {predicate: line => line.text().startsWith('[models] loaded'), timeout: 60_000});
  await openHall(page);
  await ready;
  expect(missing).toEqual([]);
  expect(pictures.size, 'pictures the hall asked for').toBeGreaterThan(3);
  const files = await page.locator('link[rel*="icon"]').evaluateAll(all => all.map(el => (el as HTMLLinkElement).href));
  expect(files).toHaveLength(3);
  for (const file of files) expect((await request.get(file)).status(), file).toBe(200);
  const links = await page.locator('a[href]').evaluateAll(all => all.map(el => (el as HTMLAnchorElement).href));
  for (const link of links.filter(href => href.startsWith('http://127.0.0.1'))) {
    const [address, part] = link.split('#');
    expect((await request.get(address)).status(), link).toBe(200);
    if (part) await expect(page.locator(`#${part}`)).toHaveCount(1);
  }
  await page.goto(CALCULATOR);
  await noSidewaysScroll(page);
});
