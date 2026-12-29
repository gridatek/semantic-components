import { type Page } from '@playwright/test';
import { collectErrors, focus, press } from '../../interaction';
import { box } from '../../looks';
import { expectNoHorizontalScroll } from '../../mobile';
import { expectRtl } from '../../rtl';
import { expect, test } from '../../test';

const demo = (name: string) => `/demos/accordion/${name}-accordion-demo`;
const usage = '/demos/accordion/accordion-usage-demo';

const trigger = (page: Page, name: RegExp | string) =>
  page.getByRole('button', { name });
const shown = (page: Page) =>
  page.getByRole('region').filter({ visible: true });

let errors: string[];

test.beforeEach(({ page }) => {
  errors = collectErrors(page);
});

test.afterEach(() => {
  expect(errors).toEqual([]);
});

test('Usage: triggers in headings; the given item open, its panel named by it', async ({
  page,
}) => {
  await page.goto(usage);
  await expect(page.getByRole('heading', { level: 3 })).toHaveCount(3);
  const shipping = trigger(page, /shipping options/);
  await expect(shipping).toHaveAttribute('aria-expanded', 'true');
  await expect(
    page.getByRole('region', { name: /shipping options/ }),
  ).toBeVisible();
  await expect(shown(page)).toHaveCount(1);
  await expect(trigger(page, /return policy/)).toHaveAttribute(
    'aria-expanded',
    'false',
  );
});

test('One at a time: opening an item closes the other; a second click closes it', async ({
  page,
}) => {
  await page.goto(usage);
  const returns = trigger(page, /return policy/);
  await returns.click();
  await expect(returns).toHaveAttribute('aria-expanded', 'true');
  await expect(trigger(page, /shipping options/)).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  await expect(shown(page)).toHaveCount(1);
  await returns.click();
  await expect(returns).toHaveAttribute('aria-expanded', 'false');
  await expect(shown(page)).toHaveCount(0);
});

test('The content is created when its panel first opens, then kept', async ({
  page,
}) => {
  await page.goto(usage);
  // Closed or not: what is in the page.
  const bodies = page.locator('[scAccordionPanelBody]');
  await expect(trigger(page, /shipping options/)).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await expect(bodies).toHaveCount(1);
  const returns = trigger(page, /return policy/);
  await returns.click();
  await expect(bodies).toHaveCount(2);
  await returns.click();
  await expect(shown(page)).toHaveCount(0);
  await expect(bodies).toHaveCount(2);
});

test('Saved on change: nothing saved on load, then once for each change', async ({
  page,
}) => {
  await page.goto(demo('save'));
  const saves = page.getByText('Saves:');
  await expect(trigger(page, 'Returns')).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await expect(saves).toHaveText('Saves: 0');
  // In place of the open one: an item after it, then one before it.
  await trigger(page, 'Warranty').click();
  await expect(shown(page)).toHaveText([/Two years/]);
  await expect(saves).toHaveText('Saves: 1');
  await trigger(page, 'Delivery').click();
  await expect(shown(page)).toHaveText([/Two to four days/]);
  await expect(saves).toHaveText('Saves: 2');
  await trigger(page, 'Delivery').click();
  await expect(shown(page)).toHaveCount(0);
  await expect(saves).toHaveText('Saves: 3');
});

test('Rename: an open item stays open while its trigger is swapped for an input, and back', async ({
  page,
}) => {
  await page.goto(demo('rename'));
  const region = page.locator('[scAccordionPanel]').first();
  const panel = page.getByText('Agree on the goals');
  await expect(trigger(page, /^Kick-off/)).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await expect(panel).toBeVisible();

  await trigger(page, 'Rename Kick-off').click();
  const name = page.getByRole('textbox', { name: 'Name' });
  await expect(name).toBeFocused();
  await expect(trigger(page, /^Kick-off/)).toHaveCount(0);
  await expect(region).not.toHaveAttribute('inert');
  await expect(panel).toBeVisible();
  await name.fill('Start');
  await name.press('Enter');
  await expect(trigger(page, 'Rename Start')).toBeFocused();
  await expect(trigger(page, /^Start/)).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await expect(panel).toBeVisible();

  // The new trigger works as the first one.
  await trigger(page, /^Start/).click();
  await expect(trigger(page, /^Start/)).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  await expect(panel).toBeHidden();
  // A closed one stays closed.
  await trigger(page, 'Rename Design').click();
  await name.press('Escape');
  await expect(trigger(page, /^Design/)).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  await expect(shown(page)).toHaveCount(0);
});

test('Rename: another item opened meanwhile closes it — one at a time', async ({
  page,
}) => {
  // Angular warns when a part that is gone is written to: the old trigger.
  const warnings: string[] = [];
  page.on('console', (message) => {
    if (message.text().includes('NG0953')) warnings.push(message.text());
  });
  await page.goto(demo('rename'));
  await trigger(page, 'Rename Kick-off').click();
  await expect(page.getByRole('textbox', { name: 'Name' })).toBeFocused();
  await trigger(page, /^Design/).click();
  await expect(trigger(page, /^Kick-off/)).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  await expect(trigger(page, /^Design/)).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await expect(shown(page)).toHaveText([/Two rounds/]);
  expect(warnings).toEqual([]);
});

test("Rename: a closed item's trigger, gone and back, changes nothing", async ({
  page,
}) => {
  await page.goto(demo('rename'));
  const byHand = page.getByText('Opened or closed by hand:');
  await expect(byHand).toHaveText('Opened or closed by hand: 0');
  await trigger(page, 'Rename Design').click();
  const name = page.getByRole('textbox', { name: 'Name' });
  await expect(name).toBeFocused();
  await name.press('Escape');
  await expect(trigger(page, /^Design/)).toHaveAttribute(
    'aria-expanded',
    'false',
  );
  // Then opened, by the new trigger: the first change, and the only one.
  await trigger(page, /^Design/).click();
  await expect(shown(page)).toHaveText([/Two rounds/]);
  await expect(byHand).toHaveText('Opened or closed by hand: 1');
});

test('Keyboard: Enter toggles; the arrows move between the triggers', async ({
  page,
}) => {
  await page.goto(usage);
  await focus(trigger(page, /shipping options/));
  await press(page, 'ArrowDown');
  const returns = trigger(page, /return policy/);
  await expect(returns).toBeFocused();
  await press(page, 'Enter');
  await expect(returns).toHaveAttribute('aria-expanded', 'true');
  await press(page, 'End');
  await expect(trigger(page, /contact customer support/)).toBeFocused();
});

test('The panel animates its height as it opens', async ({ page }) => {
  await page.goto(usage);
  await trigger(page, /contact customer support/).click();
  const panel = page.getByRole('region', { name: /contact customer support/ });
  await expect(panel).toBeVisible();
  // Its height grows, then settles.
  await expect(panel).toHaveCSS('animation-name', 'collapsible-down');
  await expect.poll(async () => (await box(panel)).height).toBeGreaterThan(30);

  // Closed, it goes the other way, then is hidden.
  const element = page.locator(`#${await panel.getAttribute('id')}`);
  await trigger(page, /contact customer support/).click();
  await expect(element).toHaveCSS('animation-name', 'collapsible-up');
  await expect(element).toBeHidden();
  await expect(element).toHaveAttribute('hidden');

  // At first render, and with less motion asked for, it doesn't move.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  const shipping = page.getByRole('region', { name: /shipping options/ });
  await expect(shipping).toBeVisible();
  await trigger(page, /contact customer support/).click();
  await expect(panel).toBeVisible();
  await expect(panel).toHaveCSS('animation-name', 'none');
});

test('Multiple: several open at once', async ({ page }) => {
  await page.goto(demo('multiple'));
  await trigger(page, /Privacy/).click();
  await expect(trigger(page, /Notification/)).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await expect(trigger(page, /Privacy/)).toHaveAttribute(
    'aria-expanded',
    'true',
  );
  await expect(shown(page)).toHaveCount(2);
});

test('Multiple: a value set by the app is no change; a click is one', async ({
  page,
}) => {
  await page.goto(demo('multiple'));
  const byHand = page.getByText('Opened or closed by hand:');
  await trigger(page, 'Expand all').click();
  await expect(shown(page)).toHaveCount(3);
  await expect(byHand).toHaveText('Opened or closed by hand: 0');
  await trigger(page, /Billing/).click();
  await expect(shown(page)).toHaveCount(2);
  await expect(byHand).toHaveText('Opened or closed by hand: 1');
  await trigger(page, 'Collapse all').click();
  await expect(shown(page)).toHaveCount(0);
  await expect(byHand).toHaveText('Opened or closed by hand: 1');
});

test('Disabled: reached by the keyboard, not opened', async ({ page }) => {
  await page.goto(demo('disabled'));
  const premium = trigger(page, /Premium/);
  await expect(premium).toHaveAttribute('aria-disabled', 'true');
  await focus(trigger(page, /account history/));
  await press(page, 'ArrowDown');
  await expect(premium).toBeFocused();
  await press(page, 'Enter');
  await expect(premium).toHaveAttribute('aria-expanded', 'false');
});

test('Card: in a card, its first item open', async ({ page }) => {
  await page.goto(demo('card'));
  await expect(trigger(page, /subscription plans/)).toHaveAttribute(
    'aria-expanded',
    'true',
  );
});

test('Card: the panel body has the style’s padding, its class over it', async ({
  page,
}) => {
  await page.goto(demo('card'));
  const body = (name: RegExp) =>
    page.getByRole('region', { name }).locator('[scAccordionPanelBody]');
  await expect(body(/subscription plans/)).toHaveCSS('padding-bottom', '10px');
  await trigger(page, /cancel my subscription/).click();
  await expect(body(/cancel my subscription/)).toHaveCSS(
    'padding-bottom',
    '0px',
  );
});

test('RTL: right to left, the chevron on the left', async ({ page }) => {
  await page.goto(demo('rtl'));
  const first = page.locator('button[scAccordionTrigger]').first();
  await expectRtl(first);
  const [t, icon] = [await box(first), await box(first.locator('svg'))];
  expect(icon.x - t.x).toBeLessThan(30);
});

test('On a phone: the demos fit @mobile', async ({ page }) => {
  for (const name of ['basic', 'borders', 'card', 'rtl']) {
    await page.goto(demo(name));
    await expectNoHorizontalScroll(page);
  }
});
