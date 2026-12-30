import { expect, test } from '../../test';

/** A field's labels change: its control's name follows. */
test.beforeEach(({ page }) =>
  page.goto('/demos/label/changing-labels-label-demo'),
);

test('A label added before another is read before it', async ({ page }) => {
  const input = page.locator('[data-slot="date-input"]').first();
  const toggle = page.getByRole('button', { name: 'Toggle Birth' });
  await expect(input).toHaveAccessibleName('Birth Date');
  await toggle.click();
  await expect(input).toHaveAccessibleName('Date');
  await toggle.click();
  await expect(input).toHaveAccessibleName('Birth Date');
});

test('A label moved to another control no longer names the combobox', async ({
  page,
}) => {
  const trigger = page.locator('[data-slot="combobox-trigger"]');
  const move = page.getByRole('button', { name: 'Move City' });
  await expect(trigger).toHaveAccessibleName('City Pick');
  await move.click();
  await expect(trigger).toHaveAccessibleName('Pick');
  await move.click();
  await expect(trigger).toHaveAccessibleName('City Pick');
});

test('Two labels that change places are read as they are now', async ({
  page,
}) => {
  const input = page.locator('[data-slot="date-input"]').nth(1);
  await expect(input).toHaveAccessibleName('Return Trip');
  await page.getByRole('button', { name: 'Swap' }).click();
  await expect(input).toHaveAccessibleName('Trip Return');
});
