import AxeBuilder from '@axe-core/playwright';

import {CALCULATOR, HALL, evidence, expect, openHall, seenWithoutScrolling, test} from './helpers';

const out = (name: string) => `[data-out="${name}"]`;

test('J4 visitor happy: two readings give the right figures and the difference', async ({page}, info) => {
  await openHall(page);
  await page.getByRole('link', {name: /Drying calculator/}).click();
  // Published psychrometric values at 101.325 kPa: 20 °C and 50% is 7.26 g/kg with a dew point of 9.3 °C.
  await page.locator('#temp').fill('30');
  await page.locator('#rh').fill('70');
  await page.locator('#temp2').fill('20');
  await page.locator('#rh2').fill('50');
  await expect(page.locator(out('gpk'))).toHaveText('18.8');
  await expect(page.locator(out('gpp'))).toHaveText('132');
  await expect(page.locator(out('dew'))).toHaveText('23.9');
  await expect(page.locator(out('vp'))).toHaveText('2.97');
  await expect(page.locator(out('gpk2'))).toHaveText('7.3');
  await expect(page.locator(out('dew2'))).toHaveText('9.3');
  await expect(page.locator('#diff')).toHaveText('Difference: 11.5 g/kg (81 GPP) between reading 1 and reading 2.');
  await evidence(page, `J4-visitor-${info.project.name}-happy`, true);
});

test('J4 visitor invalid: an impossible reading is refused beside the box, and no old figure stays', async ({page}, info) => {
  await page.goto(CALCULATOR);
  for (const wrong of ['0.05', '0', '140']) {
    await page.locator('#rh').fill(wrong);
    await expect(page.locator('#e1')).toHaveText('Relative humidity must be between 0.1 and 100%.');
  }
  await seenWithoutScrolling(page.locator('#e1'));
  for (const name of ['gpk', 'gpp', 'dew', 'vp']) await expect(page.locator(out(name))).toHaveText('–');
  await page.locator('#rh').fill('60');
  await page.locator('#temp').fill('99');
  await expect(page.locator('#e1')).toHaveText('Temperature must be between -10 and 60 °C.');
  await evidence(page, `J4-visitor-${info.project.name}-invalid`, true);
});

test('J4 visitor unexpected: a half-typed second reading is not called wrong, and the way back is the hall', async ({page}, info) => {
  await page.goto(CALCULATOR);
  await page.locator('#temp2').fill('20');
  await expect(page.locator('#e2')).toHaveText('Add the relative humidity as well.');
  await page.locator('#temp').fill('');
  await page.locator('#rh').fill('');
  await expect(page.locator('#e1')).toHaveText('Enter the temperature and the relative humidity.');
  await expect(page.locator(out('gpk2'))).toHaveText('–');
  await expect(page.locator('#diff')).toBeEmpty();
  await evidence(page, `J4-visitor-${info.project.name}-unexpected`, true);
  await page.getByRole('link', {name: /Back to the/}).click();
  await expect(page).toHaveURL(new RegExp(`${HALL}$`));
  await expect(page.locator('#stage')).toHaveAttribute('data-startup', 'ready', {timeout: 60_000});
});

test('J4 visitor persistence: after a refresh the figures belong to the readings that are shown', async ({page}, info) => {
  await page.goto(CALCULATOR);
  await page.locator('#temp').fill('30');
  await page.locator('#rh').fill('70');
  await page.reload();
  const shown = [await page.locator('#temp').inputValue(), await page.locator('#rh').inputValue()].join('/');
  const figures: Record<string, string> = {'25/60': '11.9', '30/70': '18.8'};
  await expect(page.locator(out('gpk'))).toHaveText(figures[shown]);
  await evidence(page, `J4-visitor-${info.project.name}-persistence`, true);
});

for (const [name, address] of [['hall', HALL], ['calculator', CALCULATOR]]) {
  test(`no serious accessibility fault on the ${name} page`, async ({page}) => {
    await (address === HALL ? openHall(page) : page.goto(address));
    const {violations} = await new AxeBuilder({page}).analyze();
    const serious = violations.filter(v => ['serious', 'critical'].includes(v.impact ?? ''));
    expect(serious.map(v => `${v.id}: ${v.nodes.map(n => n.target).join(', ')}`)).toEqual([]);
  });
}
