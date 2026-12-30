import { expect, test } from '../../test';

/** Missing values bound on the triggers (`undefined`, `null`): the field's. */
for (const [slot, name, description] of [
  ['date-picker-trigger', 'Arrival Tomorrow', 'Your first night.'],
  ['date-range-picker-trigger', 'Stay This week', 'All your nights.'],
])
  test(`${slot}: missing values are none`, async ({ page }) => {
    await page.goto('/demos/date-picker/optional-date-picker-demo');
    const trigger = page.locator(`[data-slot="${slot}"]`);
    await expect(trigger).toHaveAccessibleName(name);
    await expect(trigger).toHaveAccessibleDescription(description);
    await expect(trigger).toHaveAttribute('id', /./);
  });
