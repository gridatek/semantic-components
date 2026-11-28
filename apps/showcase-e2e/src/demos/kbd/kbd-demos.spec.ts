import { collectErrors } from '../../interaction';
import { box } from '../../looks';
import { expectRtl } from '../../rtl';
import { expect, test } from '../../test';

const demo = (name: string) => `/demos/kbd/${name}-kbd-demo`;

let errors: string[];

test.beforeEach(({ page }) => {
  errors = collectErrors(page);
});

test.afterEach(() => {
  expect(errors).toEqual([]);
});

test('Usage: keys in groups; a symbol named for screen readers', async ({
  page,
}) => {
  await page.goto('/demos/kbd/kbd-usage-demo');
  await expect(page.locator('[data-slot="kbd-group"]')).toHaveCount(3);
  const command = page.locator('[data-slot="kbd"]').first();
  await expect(command).toHaveText('⌘ Command');
  await expect(command.locator('.sr-only')).toHaveText(' Command');
});

test('Group: the keys inline, in a sentence', async ({ page }) => {
  await page.goto(demo('group'));
  const keys = page.locator('[data-slot="kbd"]');
  const [first, second] = [await box(keys.nth(0)), await box(keys.nth(1))];
  expect(Math.abs(first.y - second.y)).toBeLessThan(2);
  expect(second.x).toBeGreaterThan(first.x);
});

test('Button: the key at its end, the button padded for it', async ({
  page,
}) => {
  await page.goto(demo('button'));
  const button = page.getByRole('button', { name: /^Accept/ });
  const [b, key] = [
    await box(button),
    await box(button.locator('[data-slot="kbd"]')),
  ];
  expect(b.x + b.width - (key.x + key.width)).toBeLessThan(12);
});

test('Tooltip: a key in a tooltip — Save Changes S, Print Document Ctrl + P; the buttons side by side', async ({
  page,
}) => {
  await page.goto(demo('tooltip'));
  const group = page.getByRole('group', { name: 'Document' });
  const [save, print] = [
    group.getByRole('button', { name: 'Save' }),
    group.getByRole('button', { name: 'Print' }),
  ];
  // Joined, as a button group: no gap between them.
  const [a, b] = [await box(save), await box(print)];
  expect(Math.abs(b.x - (a.x + a.width))).toBeLessThan(1.5);
  // Each says its shortcut; its tooltip shows it as keys.
  await expect(save).toHaveAttribute('aria-keyshortcuts', 'S');
  await expect(print).toHaveAttribute('aria-keyshortcuts', 'Control+P');
  // Each tooltip by its name: one may still be fading out as the next shows.
  await save.focus();
  const saveTip = page.getByRole('tooltip', { name: /^Save Changes/ });
  await expect(saveTip.locator('[data-slot="kbd"]')).toHaveText('S');
  await print.focus();
  const printTip = page.getByRole('tooltip', { name: /^Print Document/ });
  await expect(printTip.locator('[data-slot="kbd"]')).toHaveText('Ctrl + P');
});

test('Input group: the shortcut at the field’s end', async ({ page }) => {
  await page.goto(demo('input-group'));
  const [field, key] = [
    await box(page.getByRole('textbox', { name: 'Search' })),
    await box(page.locator('[data-slot="kbd"]').last()),
  ];
  expect(key.x).toBeGreaterThan(field.x);
});

test('RTL: the keys from the right', async ({ page }) => {
  await page.goto(demo('rtl'));
  const keys = page.locator('[data-slot="kbd"]');
  await expectRtl(keys.first());
  const [first, second] = [await box(keys.nth(0)), await box(keys.nth(1))];
  expect(first.x).toBeGreaterThan(second.x);
});
