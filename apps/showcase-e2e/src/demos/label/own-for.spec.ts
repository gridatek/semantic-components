import { expect, test } from '../../test';

/**
 * A field's `id` and its label's `for` written by hand: the same as without.
 */
test.beforeEach(({ page }) => page.goto('/demos/label/own-for-label-demo'));

test('An input: the field’s id is the input’s, alone', async ({ page }) => {
  const input = page.getByRole('textbox');
  await expect(input).toHaveAttribute('id', 'email');
  await expect(page.locator('#email')).toHaveCount(1);
  await expect(input).toHaveAccessibleName('Email');
  await page.getByText('Email', { exact: true }).click();
  await expect(input).toBeFocused();
});

for (const [slot, label, name] of [
  ['select-trigger', 'Fruit', 'Fruit'],
  ['combobox-trigger', 'City', 'City Pick'],
])
  test(`${slot}: named by the label, focused by a click on it, not opened`, async ({
    page,
  }) => {
    const trigger = page.locator(`[data-slot="${slot}"]`);
    await expect(trigger).toHaveAccessibleName(name);
    await page.getByText(label, { exact: true }).click();
    await expect(trigger).toBeFocused();
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });
